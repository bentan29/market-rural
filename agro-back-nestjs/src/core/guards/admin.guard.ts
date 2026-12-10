import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common'
import { Role, User } from '@prisma/client'

//- Va DESPUÉS de AuthGuard(): usa el usuario que dejó JwtStrategy en la request
@Injectable()
export class AdminGuard implements CanActivate {
    canActivate(context: ExecutionContext): boolean {
        const user = context.switchToHttp().getRequest<{ user?: User }>().user

        if (!user) throw new ForbiddenException('No autenticado')
        if (!user.isActive || user.role !== Role.ADMIN) {
            throw new ForbiddenException('No tenés permiso para esta sección')
        }
        return true
    }
}