import { LEGAL } from "@/features/constants/site/legal"
import { LegalSection } from "@/lib/types/legal"

export const TERMS_INTRO = `Las reglas para usar ${LEGAL.brand}: qué hace la plataforma, qué responsabilidad tiene cada parte y qué no está permitido.`

export const TERMS_SECTIONS: readonly LegalSection[] = [
    {
        title: "Qué es Corbench",
        blocks: [
            {
                type: "p",
                text: `${LEGAL.brand} es un marketplace de maquinaria: una plataforma en la que los vendedores publican máquinas y equipos para vender o alquilar, y los compradores los buscan y se contactan con ellos.`,
            },
            {
                type: "p",
                text: `${LEGAL.brand} solo pone a las partes en contacto. No es dueño de las máquinas publicadas, no participa en las negociaciones ni en los pagos, y no se encarga del traslado ni de la entrega. Los acuerdos se hacen directamente entre comprador y vendedor, bajo su exclusiva responsabilidad.`,
            },
            {
                type: "p",
                text: `El sitio es operado por ${LEGAL.holder}, con domicilio en ${LEGAL.address}.`,
            },
        ],
    },
    {
        title: "Aceptación y cambios",
        blocks: [
            {
                type: "p",
                text: "Al crear una cuenta o usar la plataforma aceptás estos términos y la {privacidad}. Si no estás de acuerdo, no uses el servicio.",
            },
            {
                type: "p",
                text: "Podemos modificar estos términos. Publicamos la versión nueva con su fecha y, si el cambio es importante, te avisamos por email o en la plataforma. Seguir usando el servicio después del cambio implica que lo aceptás.",
            },
        ],
    },
    {
        title: "Tu cuenta",
        blocks: [
            {
                type: "ul",
                items: [
                    `Tenés que ser mayor de ${LEGAL.minAge} años.`,
                    "Los datos que cargues tienen que ser verdaderos y estar actualizados.",
                    "Para enviar consultas y para registrarte como vendedor hace falta confirmar tu email.",
                    "Sos responsable de tu contraseña y de lo que se haga desde tu cuenta. Si creés que alguien accedió sin permiso, avisanos.",
                    "Podemos suspender o cerrar las cuentas que incumplan estos términos.",
                ],
            },
        ],
    },
    {
        title: "Consultas entre usuarios",
        blocks: [
            {
                type: "p",
                text: "Cuando enviás una consulta por una publicación, el vendedor recibe tu nombre, tu email, tu teléfono y tu mensaje, por correo y, si cargó su WhatsApp, también por ese medio. Usá las consultas solo para interesarte por la máquina.",
            },
            {
                type: "p",
                text: "Para evitar el abuso hay un límite de consultas por hora. Si lo alcanzás, podés volver a intentar más tarde.",
            },
        ],
    },
    {
        title: "Publicaciones de los vendedores",
        blocks: [
            {
                type: "ul",
                items: [
                    "Sos responsable de que la información de cada publicación (precio, año, horas de uso, potencia, estado, ubicación y fotos) sea verdadera y esté al día.",
                    "Tenés que ser el dueño de la máquina o contar con autorización para venderla o alquilarla.",
                    "Mantené el estado de tus publicaciones al día: marcá como vendida o alquilada la que ya no esté disponible, o pausala.",
                    "Las fotos tienen que ser tuyas o tener permiso para usarlas.",
                    "No se pueden publicar bienes ilegales, robados o con información engañosa.",
                    "Tu teléfono y tu WhatsApp se muestran públicamente en tu perfil y en tus publicaciones.",
                    "Los datos de contacto que recibís de un comprador solo podés usarlos para responder esa consulta y concretar la operación. No podés incluirlos en listas de difusión ni cederlos a terceros.",
                ],
            },
        ],
    },
    {
        title: "Planes y suscripciones",
        blocks: [
            {
                type: "p",
                text: "Para publicar hace falta un plan de vendedor. Cada plan define cuántas publicaciones y cuántas destacadas incluye. Las condiciones, el precio y la vigencia de cada plan se informan en la plataforma antes de contratarlo.",
            },
            {
                type: "ul",
                items: [
                    "Las publicaciones destacadas se muestran primero en el catálogo mientras tu plan esté vigente, hasta el límite que incluya.",
                    "Si tu plan vence, tus publicaciones dejan de mostrarse hasta que lo renueves.",
                    "Podés cancelar tu suscripción cuando quieras. Al cancelar dejás de ser vendedor: tu perfil y tus publicaciones dejan de mostrarse, pero se conservan para que puedas recuperarlos si volvés a registrarte como vendedor. Si preferís que se eliminen, pedilo en {email}.",
                    "Las devoluciones se rigen por las condiciones del plan contratado y por la ley aplicable.",
                ],
            },
        ],
    },
    {
        title: "Contenido que publicás",
        blocks: [
            {
                type: "p",
                text: `Seguís siendo el dueño de lo que publicás. Nos das una licencia gratuita y no exclusiva para mostrar tu contenido (textos y fotos) en ${LEGAL.brand}, incluidas las vistas previas que se generan cuando alguien comparte el enlace, mientras la publicación esté activa.`,
            },
        ],
    },
    {
        title: "Conductas no permitidas",
        blocks: [
            {
                type: "ul",
                items: [
                    "Engañar a otros usuarios o hacerte pasar por otra persona.",
                    "Enviar spam o mensajes masivos.",
                    "Extraer datos de la plataforma de forma automatizada sin nuestro permiso.",
                    "Usar los datos de contacto de otros usuarios para fines distintos de la operación que los motivó.",
                    "Intentar vulnerar la seguridad del sitio o interferir en su funcionamiento.",
                    "Publicar contenido ilegal, ofensivo o que infrinja derechos de terceros.",
                ],
            },
        ],
    },
    {
        title: "Moderación",
        blocks: [
            {
                type: "p",
                text: "Podemos retirar publicaciones y suspender o cerrar cuentas que incumplan estos términos o la ley, con o sin aviso previo cuando haga falta para proteger a otros usuarios.",
            },
        ],
    },
    {
        title: "Sin garantías sobre las máquinas y las operaciones",
        blocks: [
            {
                type: "p",
                text: `${LEGAL.brand} no verifica el estado, la titularidad, el precio ni la disponibilidad de las máquinas, ni la identidad de los usuarios más allá de la verificación del email.`,
            },
            {
                type: "p",
                text: "Antes de pagar o entregar algo, revisá la máquina en persona o con un técnico de confianza, pedí la documentación que acredite quién es el dueño y desconfiá de las ofertas muy por debajo del mercado. Cualquier reclamo por una operación se dirige a la otra parte, no a la plataforma.",
            },
        ],
    },
    {
        title: "Responsabilidad",
        blocks: [
            {
                type: "p",
                text: `En la medida que la ley lo permita, ${LEGAL.brand} no responde por los daños que surjan de las operaciones entre usuarios, de la información que ellos publican ni de las interrupciones del servicio. Nada de esto limita los derechos que la ley te reconoce como consumidor ni la responsabilidad que no pueda excluirse.`,
            },
        ],
    },
    {
        title: "Disponibilidad del servicio",
        blocks: [
            {
                type: "p",
                text: "Hacemos lo posible por mantener el sitio disponible, pero puede haber interrupciones por mantenimiento o fallas. No garantizamos que funcione sin errores ni de forma ininterrumpida.",
            },
        ],
    },
    {
        title: "Propiedad intelectual",
        blocks: [
            {
                type: "p",
                text: `La marca ${LEGAL.brand}, el diseño del sitio y su código pertenecen a ${LEGAL.holder}. No podés copiarlos ni usarlos sin autorización.`,
            },
        ],
    },
    {
        title: "Privacidad",
        blocks: [
            {
                type: "p",
                text: "Tratamos tus datos personales como se explica en la {privacidad}.",
            },
        ],
    },
    {
        title: "Ley aplicable y jurisdicción",
        blocks: [
            {
                type: "p",
                text: `Estos términos se rigen por ${LEGAL.governingLaw}. Cualquier controversia se somete a ${LEGAL.jurisdiction}, sin perjuicio de los derechos que la ley otorgue al consumidor.`,
            },
        ],
    },
    {
        title: "Contacto",
        blocks: [
            {
                type: "p",
                text: "Para cualquier consulta sobre estos términos, escribinos a {email}.",
            },
        ],
    },
]