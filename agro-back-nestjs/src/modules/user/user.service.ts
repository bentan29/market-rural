import { RegisterUserDto } from './dto/register-user.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/core/prisma/prisma.module';
import * as bcrypt from 'bcrypt'
import { Prisma, Role, User } from '@prisma/client';
import { ChangePasswordDto } from './dto/change-password.dto';

const SALT_ROUNDS = 10; //- rondas de bcrypt

//- Lo que usamos del token de Google ya verificado
export type GoogleProfile = {
    sub: string
    email: string
    name?: string
}

@Injectable()
export class UserService {

    constructor(
        private readonly prismaClient: PrismaService
    ) { }


    //? --- Registramos usuario cuenta comun
    async registerUser(registerUserDto: RegisterUserDto) {

        //- hasheamos la contraseña
        const hashedPassword = await bcrypt.hash(registerUserDto.password, SALT_ROUNDS);

        try {
            //- Creamos el usuario
            return await this.prismaClient.user.create({
                data: {
                    fullName: registerUserDto.fullName,
                    email: registerUserDto.email,
                    password: hashedPassword,
                },
                omit: { password: true },
            });
        } catch (error) {
            if (
                error instanceof Prisma.PrismaClientKnownRequestError &&
                error.code === 'P2002'
            ) {
                throw new ConflictException('El email ya esta registrado');
            }
            throw error;
        }
    }


    //? --- Buscamos por el mail
    async findUserByEmail(email: string) {
        return this.prismaClient.user.findUnique({ where: { email } });
    }


    //? --- Editar mis datos (solo el nombre: el email no se cambia desde acá)
    //- Devuelve la misma forma que SessionUser para que el front actualice el menú sin recargar
    async updateProfile(userId: string, dto: UpdateProfileDto) {
        const user = await this.prismaClient.user.update({
            where: { id: userId },
            data: { fullName: dto.fullName },
            select: { id: true, fullName: true, email: true, role: true, emailVerifiedAt: true },
        })

        return {
            id: user.id,
            fullName: user.fullName,
            email: user.email,
            role: user.role,
            emailVerified: !!user.emailVerifiedAt,
        }
    }


    //? --- Cambiar contraseña estando logueado (las sesiones las cierra AuthService)
    async changePassword(userId: string, dto: ChangePasswordDto) {
        const user = await this.prismaClient.user.findUnique({
            where: { id: userId },
            select: { id: true, password: true, role: true },
        })
        if (!user) throw new NotFoundException('Usuario no encontrado')

        //- Las cuentas de administrador se crean solo con el seed
        if (user.role === Role.ADMIN) {
            throw new ForbiddenException('La contraseña de un administrador no se cambia desde el sitio')
        }

        //- Cuenta de Google sin contraseña: no hay una actual que comparar
        if (!user.password) throw new BadRequestException('Tu cuenta entra con Google y no tiene contraseña')


        //- Se exige la actual: un token robado no alcanza para cambiar la clave
        const matches = await bcrypt.compare(dto.currentPassword, user.password!)
        if (!matches) throw new BadRequestException('La contraseña actual es incorrecta')

        if (dto.currentPassword === dto.newPassword) {
            throw new BadRequestException('La nueva contraseña debe ser distinta a la actual')
        }

        const hashedPassword = await bcrypt.hash(dto.newPassword, SALT_ROUNDS)

        await this.prismaClient.user.update({
            where: { id: userId },
            data: { password: hashedPassword },
        })
    }


    //? --- Google: buscar por el ID de la cuenta de Google
    findByGoogleId(googleId: string) {
        return this.prismaClient.user.findUnique({ where: { googleId } });
    }


    //? --- Google: crear una cuenta nueva (sin contraseña, email ya verificado por Google)
    async createFromGoogle(profile: GoogleProfile): Promise<User> {
        try {
            return await this.prismaClient.user.create({
                data: {
                    fullName: profile.name ?? null,
                    email: profile.email,
                    googleId: profile.sub,
                    emailVerifiedAt: new Date(),
                },
            });
        } catch (error) {
            //- Dos pedidos a la vez con el mismo email: nos quedamos con el que ganó
            if (
                error instanceof Prisma.PrismaClientKnownRequestError &&
                error.code === 'P2002'
            ) {
                const existing = await this.findUserByEmail(profile.email)
                if (existing) return existing
            }
            throw error;
        }
    }


    //? --- Google: vincular Google a una cuenta que ya existía con ese email
    //- clearPassword: si la cuenta nunca verificó su email, alguien pudo registrarla con un email ajeno;
    //  se borra esa contraseña para que no pueda seguir entrando
    linkGoogle(user: User, profile: GoogleProfile, clearPassword: boolean) {
        return this.prismaClient.user.update({
            where: { id: user.id },
            data: {
                googleId: profile.sub,
                emailVerifiedAt: user.emailVerifiedAt ?? new Date(),
                fullName: user.fullName ?? profile.name ?? null,
                ...(clearPassword && { password: null }),
            },
        });
    }

}