export function buildShareLinks(url: string, text: string) {
    return {
        whatsapp: `https://wa.me/?text=${encodeURIComponent(`${text}\n\n${url}`)}`,
        facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    };
}

/** URL de Cloudinary a partir de un publicId, recortada y en JPG. */
export function cloudinaryFromPublicId(publicId: string, w: number, h: number) {
    const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    return `https://res.cloudinary.com/${cloud}/image/upload/c_fill,g_auto,w_${w},h_${h},f_jpg,q_auto/${publicId}`;
}