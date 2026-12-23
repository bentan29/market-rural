import { redirect } from "next/navigation"
import { getCurrentUser } from "@/lib/auth/get-user"

//- Solo rutas internas: empiezan con una sola "/" y no llevan caracteres raros. Evita redirecciones a sitios externos
const safeNext = (raw?: string | string[]) =>
    typeof raw === "string" && raw.length <= 200 && /^\/(?!\/)[A-Za-z0-9\-._~%/?=&+#]*$/.test(raw)
        ? raw
        : "/dashboard"

type Props = {
    searchParams: Promise<{ next?: string | string[] }>
    //- Lo que solo debe verse si NO hay sesión (el formulario). Con sesión nunca se muestra
    children?: React.ReactNode
}

//- Le pregunta al backend (no al JWT): con cookies de un usuario borrado o una sesión revocada devuelve null
export async function RedirectIfLoggedIn({ searchParams, children }: Props) {
    const [user, { next }] = await Promise.all([getCurrentUser(), searchParams])

    if (user) redirect(safeNext(next))

    return <>{children}</>
}