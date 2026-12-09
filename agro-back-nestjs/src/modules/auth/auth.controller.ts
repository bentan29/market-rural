import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query, Req, Res, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterUserDto } from '../user/dto';
import { LoginUserDto } from './dto/login-user.dto';
import type { Request, Response } from 'express'
import { ACCESS_COOKIE_NAME, JWT_ACCESS_EXPIRATION_MS, REFRESH_COOKIE_NAME, REFRESH_TOKEN_SEVEN_DAYS_MS, } from 'src/common/constants';
import { AuthGuard } from '@nestjs/passport';
import { GetUser } from 'src/core/decorators';
import * as client from '@prisma/client';
import { VerifyEmailDto } from './email-verification/dto/verify-email.dto';
import { ResetPasswordDto } from './password-reset/dto/reset-password.dto';
import { ForgotPasswordDto } from './password-reset/dto/forgot-password.dto';
import { ChangePasswordDto } from '../user/dto/change-password.dto';
import { GoogleLoginDto } from './dto/google-login.dto';

const baseCookie = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict' as const,
  //- En prod: COOKIE_DOMAIN=.midominio.com. En local queda sin definir (host-only)
  //...(process.env.COOKIE_DOMAIN ? { domain: process.env.COOKIE_DOMAIN } : {}),
};
const accessCookieOptions = { ...baseCookie, path: '/' };
// const refreshCookieOptions = { ...baseCookie, path: '/auth' }
const refreshCookieOptions = { ...baseCookie, path: '/' }

@Controller('auth')
export class AuthController {

  constructor(private readonly authService: AuthService) { }

  //? ---------------
  @Post('register')
  register(@Body() dto: RegisterUserDto, @Query('next') next?: string) {
    return this.authService.register(dto, next)
  }

  //? --- Confirmar el email con el token del enlace (público: se puede abrir desde otro dispositivo)
  @Post('verify-email')
  @HttpCode(200)
  verifyEmail(@Body() dto: VerifyEmailDto) {
    return this.authService.verifyEmail(dto.token)
  }

  //? --- Reenviar el correo de verificación (requiere sesión: así no sirve para averiguar qué emails existen)
  @Post('resend-verification')
  @HttpCode(200)
  @UseGuards(AuthGuard())
  resendVerification(@GetUser() user: client.User, @Query('next') next?: string) {
    return this.authService.resendVerification(user, next)
  }


  //? ---------------
  @Post('login')
  @HttpCode(200)
  async login(
    @Body() loginDto: LoginUserDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response, //passthrough: true le dice a Nest: "dame acceso a res para hacer cosas de bajo nivel (como res.cookie(...))
  ) {
    const { refreshToken, accessToken, ...result } = await this.authService.login(loginDto, {
      userAgent: req.headers['user-agent'], // userAgent: un texto que manda el navegador y dice quién es, por ejemplo Mozilla/5.0 (iPhone; ...) Safari/....
      ipAddress: req.ip, // ipAddress: desde dónde se conecta.
    });

    this.setAuthCookies(res, accessToken, refreshToken)

    return result;  // solo { user }
  }


  //? --- Login / registro con Google (el front manda el "credential" que devuelve Google)
  @Post('google')
  @HttpCode(200)
  async google(
    @Body() dto: GoogleLoginDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { refreshToken, accessToken, ...result } = await this.authService.loginWithGoogle(dto.credential, {
      userAgent: req.headers['user-agent'],
      ipAddress: req.ip,
    });

    this.setAuthCookies(res, accessToken, refreshToken)

    return result; // solo { user }
  }


  //? --------------- refrescar tokens
  @Post('refresh')
  @HttpCode(200)
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response
  ) {

    const { accessToken, refreshToken } = await this.authService.refresh(
      req.cookies?.[REFRESH_COOKIE_NAME],
    );

    //- Guardamos en las cookies
    this.setAuthCookies(res, accessToken, refreshToken)

  }


  //? --- Logout (público a propósito: funciona aunque el access ya haya vencido)
  @Post('logout')
  @HttpCode(200)
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    await this.authService.logout(req.cookies?.[REFRESH_COOKIE_NAME]);
    this.clearAuthCookies(res);
    return { ok: true };
  }


  //? --- Logout de todos los dispositivos
  @Post('logout-all')
  @HttpCode(200)
  @UseGuards(AuthGuard()) // - AuthGuard()) → es el gatillo que activa esa lógica del JwtStrategy
  async logoutAll(@GetUser() user: client.User, @Res({ passthrough: true }) res: Response) {
    await this.authService.logoutAll(user.id);
    this.clearAuthCookies(res);
    return { ok: true };
  }


  //? --- Sesiones activas
  @Get('sessions')
  @UseGuards(AuthGuard())
  getSessions(@GetUser() user: client.User) {
    return this.authService.getSessions(user.id);
  }


  //? --- Cerrar una sesión puntual
  @Delete('sessions/:id')
  @HttpCode(200)
  @UseGuards(AuthGuard())
  async revokeSession(@GetUser() user: client.User, @Param('id') id: string) {
    await this.authService.revokeSession(user.id, id);
    return { ok: true };
  }


  //* --- Datos de usuario logeado
  @Get('me')
  @UseGuards(AuthGuard())
  getMe(@GetUser() user: client.User) {
    //- Solo lo que el front necesita, nunca el objeto completo
    return {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      role: user.role
    }
  }


  //? --- Olvidé mi contraseña (público; la respuesta es siempre la misma)
  @Post('forgot-password')
  @HttpCode(200)
  forgotPassword(@Body() dto: ForgotPasswordDto) {
    return this.authService.forgotPassword(dto.email)
  }

  //? --- Cambiar la contraseña con el token del correo (público)
  @Post('reset-password')
  @HttpCode(200)
  resetPassword(@Body() dto: ResetPasswordDto) {
    return this.authService.resetPassword(dto.token, dto.password)
  }

  //? --- Cambiar contraseña (logueado). Cierra todas las sesiones y borra las cookies de este navegador
  @Patch('change-password')
  @HttpCode(200)
  @UseGuards(AuthGuard())
  async changePassword(
    @GetUser() user: client.User,
    @Body() dto: ChangePasswordDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    await this.authService.changePassword(user.id, dto);
    this.clearAuthCookies(res);
    return { ok: true };
  }



  //*- Cada res.cookie(...) agrega un header Set-Cookie a la respuesta HTTP
  private setAuthCookies(res: Response, accessToken: string, refreshToken: string) {
    res.cookie(ACCESS_COOKIE_NAME, accessToken, {
      ...accessCookieOptions,
      maxAge: JWT_ACCESS_EXPIRATION_MS,
    });
    res.cookie(REFRESH_COOKIE_NAME, refreshToken, {
      ...refreshCookieOptions,
      maxAge: REFRESH_TOKEN_SEVEN_DAYS_MS,
    });
  }

  //*- Borramos cookies
  private clearAuthCookies(res: Response) {
    res.clearCookie(ACCESS_COOKIE_NAME, accessCookieOptions);
    res.clearCookie(REFRESH_COOKIE_NAME, refreshCookieOptions);
  }


}
