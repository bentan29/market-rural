import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common'
import { v2 as cloudinary } from 'cloudinary'
import { timingSafeEqual } from 'crypto'
import { CLOUDINARY_UNATTACHED_TAG } from 'src/common/constants/listing.constants'
import { envs } from 'src/core/config'

//- Lo que devuelve Cloudinary al terminar una subida y reenvía el navegador
export type UploadProof = { publicId: string; version: number; signature: string }

//- Imágenes del perfil del vendedor
export type ProfileImageKind = 'logo' | 'banner'

const PROFILE_TRANSFORMATION: Record<ProfileImageKind, string> = {
    //- Sin recortar: un logo rectangular no se corta
    logo: 'c_limit,w_800,h_800',
    //- Sin recortar: se guarda entero (medida recomendada 2200×450); solo se achica si viene más grande
    banner: 'c_limit,w_2200,h_2200',
}

@Injectable()
export class CloudinaryService {
    private readonly logger = new Logger(CloudinaryService.name)

    private readonly cloudName = envs.cloudinaryCloudName
    private readonly apiKey = envs.cloudinaryApiKey
    private readonly apiSecret = envs.cloudinaryApiSecret

    constructor() {
        if (this.isConfigured()) {
            cloudinary.config({
                cloud_name: this.cloudName,
                api_key: this.apiKey,
                api_secret: this.apiSecret,
                secure: true,
            })
        } else {
            this.logger.warn('Cloudinary no configurado (CLOUDINARY_*): no se pueden subir fotos')
        }
    }

    isConfigured(): boolean {
        return !!(this.cloudName && this.apiKey && this.apiSecret)
    }

    //- Carpeta propia de cada vendedor: la firma la fija, así nadie sube a la carpeta de otro
    private folderFor(sellerId: string) {
        return `marketrural/listings/${sellerId}`
    }

    //- Logo y banner: una carpeta por tipo, así una prueba de subida no sirve para el otro
    private profileFolderFor(sellerId: string, kind: ProfileImageKind) {
        return `marketrural/sellers/${sellerId}/${kind}`
    }

    //- Firma de los parámetros que viajan en la subida
    private sign(folder: string, transformation: string) {
        if (!this.isConfigured()) throw new ServiceUnavailableException('El servicio de fotos no está disponible')

        const params = {
            timestamp: Math.round(Date.now() / 1000),
            folder,
            //- Hasta que se asocia a su destino, la imagen queda marcada como "sin usar"
            tags: CLOUDINARY_UNATTACHED_TAG,
            allowed_formats: 'jpg,png,webp',
            transformation,
        }

        return {
            cloudName: this.cloudName,
            apiKey: this.apiKey,
            ...params,
            signature: cloudinary.utils.api_sign_request(params, this.apiSecret!),
        }
    }

    //- Carpeta + firma de la respuesta de Cloudinary (se calcula con public_id y version)
    private verify(folder: string, proof: UploadProof): boolean {
        if (!this.apiSecret) return false
        if (!proof.publicId.startsWith(`${folder}/`)) return false

        const expected = cloudinary.utils.api_sign_request(
            { public_id: proof.publicId, version: proof.version },
            this.apiSecret,
        )

        const a = Buffer.from(expected)
        const b = Buffer.from(proof.signature)
        const valid = a.length === b.length && timingSafeEqual(a, b)

        if (!valid) this.logger.warn(`Firma de subida inválida para ${proof.publicId}`)
        return valid
    }

    //? ---- Firma para que el navegador suba directo a Cloudinary (fotos de publicaciones)
    signUpload(sellerId: string) {
        //- Red de seguridad: aunque el navegador no achique la foto, Cloudinary guarda como máximo 2400 px
        return this.sign(this.folderFor(sellerId), 'c_limit,w_2400,h_2400')
    }

    //? ---- Firma para el logo o el banner del perfil
    signProfileUpload(sellerId: string, kind: ProfileImageKind) {
        return this.sign(this.profileFolderFor(sellerId, kind), PROFILE_TRANSFORMATION[kind])
    }

    //? ---- ¿La foto la subió de verdad este vendedor?
    isValidUpload(sellerId: string, proof: UploadProof): boolean {
        return this.verify(this.folderFor(sellerId), proof)
    }

    //? ---- ¿El logo o banner lo subió de verdad este vendedor, y es del tipo correcto?
    isValidProfileUpload(sellerId: string, kind: ProfileImageKind, proof: UploadProof): boolean {
        return this.verify(this.profileFolderFor(sellerId, kind), proof)
    }

    //? ---- Borra archivos de Cloudinary (y de la caché de su CDN)
    async destroy(publicIds: string[]) {
        if (publicIds.length === 0 || !this.isConfigured()) return

        const results = await Promise.allSettled(
            publicIds.map((id) => cloudinary.uploader.destroy(id, { invalidate: true })),
        )

        results.forEach((result, i) => {
            if (result.status === 'rejected') {
                this.logger.error(`No se pudo borrar ${publicIds[i]} de Cloudinary: ${String(result.reason)}`)
            }
        })
    }

    //? ---- Quita la etiqueta "sin usar": la foto ya pertenece a una publicación o perfil
    async untag(publicIds: string[]) {
        if (publicIds.length === 0 || !this.isConfigured()) return

        try {
            await cloudinary.uploader.remove_tag(CLOUDINARY_UNATTACHED_TAG, publicIds)
        } catch (error) {
            //- No es grave: la limpieza diaria vuelve a quitarla si la foto está en uso
            this.logger.error(`No se pudo quitar la etiqueta: ${String(error)}`)
        }
    }

    //? ---- Fotos "sin usar" con más de X tiempo
    async findStaleUnattached(olderThanMs: number): Promise<string[]> {
        if (!this.isConfigured()) return []

        const result = await cloudinary.api.resources_by_tag(CLOUDINARY_UNATTACHED_TAG, { max_results: 500 })
        const limit = Date.now() - olderThanMs

        return (result.resources as { public_id: string; created_at: string }[])
            .filter((resource) => new Date(resource.created_at).getTime() < limit)
            .map((resource) => resource.public_id)
    }
}