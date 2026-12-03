import { Body, Controller, HttpCode, Patch, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import * as client from '@prisma/client';
import { GetUser } from 'src/core/decorators';
import { UserService } from './user.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ChangePasswordDto } from './dto/change-password.dto';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) { }

  //? --- Editar mi nombre
  @Patch('me')
  @HttpCode(200)
  @UseGuards(AuthGuard())
  updateMe(@GetUser() user: client.User, @Body() dto: UpdateProfileDto) {
    return this.userService.updateProfile(user.id, dto)
  }

  //? --- Cambiar mi contraseña (estando logueado)
  // @Patch('me/password')
  // @HttpCode(200)
  // @UseGuards(AuthGuard())
  // changePassword(@GetUser() user: client.User, @Body() dto: ChangePasswordDto) {
  //   return this.userService.changePassword(user.id, dto)
  // }
}