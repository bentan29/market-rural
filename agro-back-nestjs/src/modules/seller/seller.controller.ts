import { Body, Controller, Get, Header, HttpCode, Param, ParseEnumPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { SellerService } from './seller.service';
import { AuthGuard } from '@nestjs/passport';
import { CurrentSeller, GetUser } from 'src/core/decorators';
import { CreateSellerDto } from './dto/create-seller.dto';
import * as client from '@prisma/client';
import { SellerGuard } from 'src/core/guards/seller.guard';
import { VerifiedEmailGuard } from 'src/core/guards/verified-email.guard';
import { UpdateSellerImagesDto } from './dto/seller-images.dto';

enum ProfileImageKindParam {
  logo = 'logo',
  banner = 'banner',
}

@Controller('seller')
export class SellerController {

  constructor(
    private readonly sellerService: SellerService,
  ) { }

  //! ================ Privadas ================

  //? --- Crear cuenta de vendedor
  @Post('register')
  @UseGuards(AuthGuard(), VerifiedEmailGuard)
  create(@GetUser() user: client.User, @Body() dto: CreateSellerDto) {
    return this.sellerService.create(user.id, dto)
  }



  //? --- Mis datos de vendedor ACTIVO
  //- SellerGuard ya verificó que existe y no está dado de baja, y deja req.sellerId
  @Get('me')
  @UseGuards(AuthGuard(), SellerGuard)
  getMyProfile(@CurrentSeller() sellerId: string) {
    return this.sellerService.findMine(sellerId)
  }

  //? --- Editar mis datos de vendedor (el formulario manda el estado completo)
  @Patch('me')
  @HttpCode(200)
  @UseGuards(AuthGuard(), SellerGuard)
  updateMyProfile(@CurrentSeller() sellerId: string, @Body() dto: CreateSellerDto) {
    return this.sellerService.update(sellerId, dto)
  }

  //? --- Datos de mi perfil anterior, si soy ex vendedor
  //- Solo AuthGuard (sin SellerGuard): lo consulta alguien que ya no es vendedor activo
  @Get('previous')
  @UseGuards(AuthGuard())
  findPrevious(@GetUser() user: client.User) {
    return this.sellerService.findPreviousForReactivation(user.id)
  }

  @Get('summary')
  @UseGuards(AuthGuard(), SellerGuard)
  summary(@CurrentSeller() sellerId: string) {
    return this.sellerService.getSummary(sellerId)
  }

  //- Firma para subir el logo o el banner directo a Cloudinary
  @Post('me/images/:kind/signature')
  @HttpCode(200)
  @UseGuards(AuthGuard(), SellerGuard)
  imageSignature(
    @CurrentSeller() sellerId: string,
    @Param('kind', new ParseEnumPipe(ProfileImageKindParam)) kind: ProfileImageKindParam,
  ) {
    return this.sellerService.signImage(sellerId, kind)
  }

  //- Guardar el logo y/o el banner (null = quitar)
  @Patch('me/images')
  @UseGuards(AuthGuard(), SellerGuard)
  updateImages(@CurrentSeller() sellerId: string, @Body() dto: UpdateSellerImagesDto) {
    return this.sellerService.updateImages(sellerId, dto)
  }

  //* ================ Pubicas ================

  @Get('public/:slug')
  findPublic(@Param('slug') slug: string) {
    return this.sellerService.findPublicBySlug(slug)
  }

  //? --- Slugs de los vendedores con publicaciones visibles, para el sitemap
  @Get('sitemap')
  @Header('Cache-Control', 'public, max-age=300')
  findForSitemap() {
    return this.sellerService.findForSitemap()
  }

}