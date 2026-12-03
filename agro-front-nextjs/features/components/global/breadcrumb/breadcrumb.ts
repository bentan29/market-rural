//- Segmento de la URL -> texto que se muestra (con tildes y eñes)
export const BREADCRUMB_LABELS: Record<string, string> = {
    dashboard: "Panel",
    cuenta: "Cuenta",
    configuracion: "Configuración",
    "cambiar-contrasena": "Cambiar contraseña",
    favoritos: "Mis favoritos",
    consultas: "Consultas",
    publicaciones: "Publicaciones",
    crear: "Crear",
    editar: "Editar",
    suscripcion: "Suscripción",
    "perfil-vendedor": "Perfil de vendedor",
    "registro-vendedor": "Registro de vendedor",
}

//- Segmentos que no tienen página propia: se muestran como texto, sin enlace
export const BREADCRUMB_UNLINKED: string[] = ["cuenta"]