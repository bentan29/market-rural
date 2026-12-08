export function buildShareLinks(url: string, text: string) {
    return {
        whatsapp: `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`,
        facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    };
}

/** Recorta una imagen de Cloudinary a JPG (Satori no lee webp/avif). */
export function cloudinaryJpg(url: string, w: number, h: number) {
    return url.includes("/upload/")
        ? url.replace("/upload/", `/upload/c_fill,g_auto,w_${w},h_${h},f_jpg,q_auto/`)
        : url;
}

/** URL de Cloudinary a partir de un publicId, recortada y en JPG. */
export function cloudinaryFromPublicId(publicId: string, w: number, h: number) {
    const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    return `https://res.cloudinary.com/${cloud}/image/upload/c_fill,g_auto,w_${w},h_${h},f_jpg,q_auto/${publicId}`;
}