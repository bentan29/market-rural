import { LEGAL } from "@/features/constants/site/legal"
import { LegalSection } from "@/lib/types/legal"


export const PRIVACY_INTRO = "Qué datos recogemos, para qué los usamos, con quién los compartimos y cómo podés ejercer tus derechos."

export const PRIVACY_SECTIONS: readonly LegalSection[] = [
    {
        title: "Quién es el responsable",
        blocks: [
            {
                type: "p",
                text: `${LEGAL.holder}, con domicilio en ${LEGAL.address}, es el responsable del tratamiento de los datos personales que se recogen a través de ${LEGAL.brand}. Podés escribirnos a {email} por cualquier consulta sobre tus datos.`,
            },
        ],
    },
    {
        title: "Qué datos recogemos",
        blocks: [
            {
                type: "ul",
                items: [
                    "Cuenta: tu nombre, tu email y tu contraseña. La contraseña se guarda cifrada con un algoritmo de hash, nunca en texto plano.",
                    "Sesión y seguridad: al iniciar sesión guardamos el navegador y la dirección IP desde la que te conectás, para proteger tu cuenta.",
                    "Perfil de vendedor: nombre comercial, teléfono, WhatsApp, sitio web, país, ubicación, descripción y foto, según lo que cargues.",
                    "Publicaciones: los datos de la máquina, su ubicación, el precio y las fotos.",
                    "Consultas: el mensaje que enviás a un vendedor y el teléfono que indicás, junto con el nombre y el email de tu cuenta.",
                    "Favoritos: las publicaciones que guardás.",
                    "Datos técnicos: cookies de sesión y una preferencia de país (ver el apartado de cookies).",
                ],
            },
            {
                type: "p",
                text: "Los datos de tu cuenta los das vos al registrarte: no los obtenemos de otras fuentes.",
            },
        ],
    },
    {
        title: "Para qué los usamos",
        blocks: [
            {
                type: "ul",
                items: [
                    "Crear y mantener tu cuenta y verificar tu email.",
                    "Permitir que los vendedores publiquen y que los compradores busquen y consulten.",
                    "Enviar los correos del servicio: la verificación de la cuenta y los avisos de consultas recibidas.",
                    "Avisar al vendedor por WhatsApp cuando recibe una consulta, si cargó su número.",
                    "Cuidar la seguridad de la plataforma y evitar el abuso, por ejemplo limitando las consultas por hora.",
                    "Cumplir obligaciones legales.",
                ],
            },
            {
                type: "p",
                text: "No vendemos tus datos ni los usamos para publicidad de terceros.",
            },
        ],
    },
    {
        title: "Qué datos ven los demás",
        blocks: [
            {
                type: "ul",
                items: [
                    "Si sos vendedor, tu perfil y tus publicaciones son públicos: cualquiera puede ver tu nombre comercial, tu teléfono y tu WhatsApp (si los cargaste), tu ubicación y tus fotos.",
                    "Si enviás una consulta, el vendedor recibe tu nombre, tu email, tu teléfono y tu mensaje, y puede responderte por esos medios. Según nuestros {terminos}, no puede usarlos para otra cosa que atender tu consulta.",
                    "Tu cuenta, tus favoritos y tus consultas enviadas no son públicos.",
                ],
            },
        ],
    },
    {
        title: "Con quién compartimos los datos",
        blocks: [
            {
                type: "p",
                text: "Para funcionar usamos proveedores que tratan datos por nuestra cuenta. Solo reciben lo necesario para su función:",
            },
            {
                type: "ul",
                items: [
                    "Alojamiento del sitio y del servidor: Vercel y Render.",
                    "Base de datos: Neon.",
                    "Almacenamiento y entrega de fotos: Cloudinary.",
                    "Envío de correos: Resend.",
                    "Avisos por WhatsApp a los vendedores: WhatsApp Business Platform, de Meta.",
                ],
            },
            {
                type: "p",
                text: "Algunos de estos proveedores tratan los datos en servidores fuera de Uruguay (por ejemplo, nuestra base de datos está alojada en Estados Unidos). Solo entregamos datos a una autoridad cuando la ley lo exige.",
            },
        ],
    },
    {
        title: "Cookies y almacenamiento en tu navegador",
        blocks: [
            {
                type: "p",
                text: "Usamos solo lo imprescindible para que el sitio funcione. No usamos cookies de publicidad ni de seguimiento.",
            },
            {
                type: "ul",
                items: [
                    "`accessToken`: mantiene tu sesión iniciada. Dura 15 minutos y se renueva sola.",
                    "`refresh_token`: permite renovar tu sesión sin que vuelvas a ingresar. Dura hasta 7 días.",
                    "`mr_country`: recuerda el país que elegiste en el catálogo. Dura hasta un año.",
                ],
            },
            {
                type: "p",
                text: "También guardamos en tu navegador, mientras la pestaña está abierta, el borrador de una consulta que todavía no enviaste, para que no lo pierdas si tenés que iniciar sesión. Podés borrar las cookies desde la configuración de tu navegador; si lo hacés, tendrás que volver a iniciar sesión.",
            },
        ],
    },
    {
        title: "Cuánto tiempo los conservamos",
        blocks: [
            {
                type: "ul",
                items: [
                    "Los datos de tu cuenta, mientras la cuenta esté activa.",
                    "Si cancelás tu suscripción de vendedor, tu perfil y tus publicaciones dejan de mostrarse pero se conservan para que puedas recuperarlos. Si preferís que los eliminemos, pedilo en {email}.",
                    "Los enlaces de verificación del email vencen a las 24 horas.",
                    "Cuando nos pedís eliminar tus datos, los borramos o los anonimizamos, salvo lo que la ley nos obligue a conservar. Las consultas que un vendedor ya recibió quedan en su bandeja.",
                ],
            },
        ],
    },
    {
        title: "Tus derechos",
        blocks: [
            {
                type: "p",
                text: "Según la Ley N° 18.331 de Protección de Datos Personales, podés pedir información sobre cómo tratamos tus datos, acceder a ellos, rectificarlos, actualizarlos, incluirlos o suprimirlos, e impugnar valoraciones personales. Para ejercer estos derechos escribinos a {email} desde el email de tu cuenta. Los atendemos dentro de los plazos que fija la ley.",
            },
            {
                type: "p",
                text: "Si considerás que no respondimos como corresponde, podés presentar una denuncia ante la Unidad Reguladora y de Control de Datos Personales ({urcdp}).",
            },
        ],
    },
    {
        title: "Seguridad",
        blocks: [
            {
                type: "p",
                text: "Protegemos tus datos con medidas técnicas razonables: conexión cifrada (HTTPS), contraseñas guardadas con hash, sesiones en cookies que el navegador no deja leer a los scripts de la página y límites contra el abuso. Ningún sistema es infalible: si ocurriera una vulneración que afecte tus datos, lo comunicaremos como exige la ley.",
            },
        ],
    },
    {
        title: "Menores de edad",
        blocks: [
            {
                type: "p",
                text: `${LEGAL.brand} no está dirigido a menores de ${LEGAL.minAge} años. Si creés que un menor creó una cuenta, escribinos y la eliminaremos.`,
            },
        ],
    },
    {
        title: "Cambios en esta política",
        blocks: [
            {
                type: "p",
                text: "Si cambiamos esta política, publicamos la versión nueva con su fecha. Si el cambio es importante, te avisamos por email o en la plataforma.",
            },
        ],
    },
    {
        title: "Contacto",
        blocks: [
            {
                type: "p",
                text: "Para cualquier consulta sobre esta política o sobre tus datos, escribinos a {email}.",
            },
        ],
    },
]