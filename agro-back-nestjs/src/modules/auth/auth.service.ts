import { BadRequestException, ForbiddenException, Injectable, InternalServerErrorException, UnauthorizedException } from '@nestjs/common';
import { UserService, type GoogleProfile } from '../user/user.service';
import { RegisterUserDto } from '../user/dto';
import { SALT_ROUNDS } from 'src/common/constants';
import * as bcrypt from 'bcrypt';
import { OAuth2Client } from 'google-auth-library';
import { TokensService } from '../tokens/tokens.service';
import { SessionService } from '../session/session.service';
import { LoginUserDto } from './dto/login-user.dto';
import { EmailVerificationService } from './email-verification/email-verification.service';
import { PasswordResetService } from './password-reset/password-reset.service';
import { User } from '@prisma/client';
import { ChangePasswordDto } from '../user/dto/change-password.dto';

type SessionMeta = { userAgent?: string; ipAddress?: string }


@Injectable()
export class AuthService {

    //- Hash falso para que login tarde lo mismo exista o no el email (anti-enumeración)
    private readonly dummyHash = bcrypt.hashSync('dummy-password', SALT_ROUNDS);

    private readonly googleClient = new OAuth2Client();

    constructor(
        private readonly usersService: UserService,
        private readonly sessionsService: SessionService,
        private readonly tokensService: TokensService,
        private readonly emailVerification: EmailVerificationService,
        private readonly passwordReset: PasswordResetService,
    ) { }


    //? --- Registro de usuario
    async register(registerUserDto: RegisterUserDto, next?: string) {
        const result = await this.usersService.registerUser(registerUserDto)

        //- Se busca por email (y no se asume la forma de lo que devuelve registerUser). El envío no frena el registro
        const user = await this.usersService.findUserByEmail(registerUserDto.email)
        if (user) await this.emailVerification.enqueue(user.id, next)

        return result
    }


    //? --- Forma del usuario que viaja al front
    private toSessionUser(user: User) {
        return {
            id: user.id,
            fullName: user.fullName,
            email: user.email,
            role: user.role,
            emailVerified: !!user.emailVerifiedAt,
        }
    }


    //? --- Login
    async login(loginDto: LoginUserDto, meta: SessionMeta) {

        const email = loginDto.email;
        const user = await this.usersService.findUserByEmail(email);

        //- Comparamos contraseñas
        const valid = await bcrypt.compare(loginDto.password, user?.password ?? this.dummyHash)
        if (!user || !user.password || !valid || !user.isActive) {
            throw new UnauthorizedException('Credenciales inválidas');
        }

        //- La session y los tokens los maneja SessionService
        const { accessToken, refreshToken } = await this.sessionsService.start(user, meta)

        return {
            accessToken,
            refreshToken, //- RefreshToken
            user: this.toSessionUser(user),
        };
    }


    //? --- Verifica el token que manda Google y devuelve los datos del perfil
    //- BadRequest (no 401): el front trata cualquier 401 como "sesión vencida" y intenta renovarla
    private async verifyGoogleCredential(credential: string): Promise<GoogleProfile> {
        const clientId = process.env.GOOGLE_CLIENT_ID
        //- Sin audience, la librería no comprobaría para quién es el token: nunca seguir sin ella
        if (!clientId) throw new InternalServerErrorException('Google no está configurado')

        try {
            const ticket = await this.googleClient.verifyIdToken({ idToken: credential, audience: clientId })
            const payload = ticket.getPayload()

            if (!payload?.sub || !payload.email || payload.email_verified !== true) {
                throw new Error('Perfil de Google incompleto')
            }

            return {
                sub: payload.sub,
                email: payload.email.toLowerCase(),
                name: payload.name,
            }
        } catch {
            throw new BadRequestException('No se pudo verificar tu cuenta de Google')
        }
    }


    //? --- Login / registro con Google
    async loginWithGoogle(credential: string, meta: SessionMeta) {
        const profile = await this.verifyGoogleCredential(credential)

        //- 1) ¿Ya entró antes con esta cuenta de Google?
        let user = await this.usersService.findByGoogleId(profile.sub)

        if (!user) {
            const existing = await this.usersService.findUserByEmail(profile.email)

            if (existing) {
                //- Cuenta desactivada: se rechaza antes de tocar nada
                if (!existing.isActive) throw new ForbiddenException('Esta cuenta está desactivada')

                //- 2) Hay una cuenta con ese email: la vinculamos
                if (existing.googleId && existing.googleId !== profile.sub) {
                    throw new BadRequestException('No se pudo verificar tu cuenta de Google')
                }

                const wasUnverified = !existing.emailVerifiedAt
                user = await this.usersService.linkGoogle(existing, profile, wasUnverified)

                //- Si no estaba verificada, se cierran las sesiones que pudiera tener quien la creó
                if (wasUnverified) await this.sessionsService.revokeAll(existing.id)
            } else {
                //- 3) No existe: se crea
                user = await this.usersService.createFromGoogle(profile)
            }
        }

        if (!user.isActive) throw new ForbiddenException('Esta cuenta está desactivada')

        const { accessToken, refreshToken } = await this.sessionsService.start(user, meta)

        return {
            accessToken,
            refreshToken,
            user: this.toSessionUser(user),
        };
    }


    //? --- Refresh (rotación en cada uso) , refrescamos ambos tokens
    async refresh(refreshToken?: string) {
        if (!refreshToken) throw new UnauthorizedException('Sesión expirada o inválida');

        //- Creamos un hash con el refreshToken que nos llega, para compararlo con el que tenemos guardado
        const oldHash = this.tokensService.hashToken(refreshToken)

        //- Creamos un refreshToken y un hash nuevos
        const { refreshToken: newRefreshToken, hash: newHash } = this.tokensService.generateRefreshToken();

        //- Actualizamos la session. Cambiamos el hash viejo por el nuevo,
        // aca tambien buscamos que el oldHash exista en el tokenHash de la db
        const rotated = await this.sessionsService.rotate(oldHash, newHash);

        if (!rotated) {
            const reason = await this.sessionsService.detectReuse(oldHash);
            if (reason === 'race') {
                //- El front reintenta una vez: la otra request ya dejó la cookie nueva
                throw new UnauthorizedException({ message: 'Refresh en curso', code: 'REFRESH_RACE' });
            }
            throw new UnauthorizedException('Sesión expirada o inválida');
        }

        const session = await this.sessionsService.findByTokenHash(newHash);
        if (!session) throw new UnauthorizedException('Sesión expirada o inválida');

        //- Creamos el nuevo accesToken
        const newAccesToken = this.tokensService.signJwtToken({ id: session.user.id, role: session.user.role, sid: session.id })

        return {
            accessToken: newAccesToken,
            refreshToken: newRefreshToken,
        };
    }


    //? --- Logout (este dispositivo)
    async logout(refreshToken?: string): Promise<void> {
        if (!refreshToken) return;
        await this.sessionsService.revokeByTokenHash(this.tokensService.hashToken(refreshToken));
    }

    //? --- Logout de todos los dispositivos
    logoutAll(userId: string) {
        return this.sessionsService.revokeAll(userId);
    }

    //? --- Tomamos todas las sessiones activas de un usuario por su id
    getSessions(userId: string) {
        return this.sessionsService.findAllActive(userId);
    }

    //? --- Cerramos solo la session que le indicamos
    revokeSession(userId: string, sessionId: string) {
        return this.sessionsService.revokeById(userId, sessionId);
    }


    //* --- Verificar el email con el token del enlace (público: se puede abrir desde otro dispositivo)
    verifyEmail(token: string) {
        return this.emailVerification.verify(token)
    }


    //* --- Reenviar el correo de verificación
    resendVerification(user: User, next?: string) {
        return this.emailVerification.requestResend(user, next)
    }


    //* --- Olvidé mi contraseña (siempre responde igual, exista o no el email)
    forgotPassword(email: string) {
        return this.passwordReset.request(email)
    }


    //* --- Cambiar la contraseña con el token del correo (cierra todas las sesiones)
    resetPassword(token: string, password: string) {
        return this.passwordReset.reset(token, password)
    }

    //? --- Cambiar contraseña estando logueado: cierra TODAS las sesiones
    async changePassword(userId: string, dto: ChangePasswordDto) {
        await this.usersService.changePassword(userId, dto)
        await this.sessionsService.revokeAll(userId)
        return { ok: true }
    }

}