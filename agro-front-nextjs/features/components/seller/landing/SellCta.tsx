import { Suspense } from "react"
import Link from "next/link"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { getCurrentUser } from "@/lib/auth/get-user"
import type { SessionUser } from "@/lib/types/auth.type"

//- hero y banner: para fondos oscuros · light: para fondos claros
type Tone = "hero" | "banner" | "light"

//- Todo lo que cambia con el fondo, en un solo lugar
const TONES: Record<Tone, { button: string; hint: string; link: string; skeleton: string }> = {
  hero: {
    button: "bg-brand text-brand-foreground hover:bg-brand-hover",
    hint: "text-white/80",
    link: "text-lime-400 hover:text-lime-300",
    skeleton: "bg-white/15",
  },
  banner: {
    button: "bg-white text-teal-950 shadow-sm hover:bg-white/90",
    hint: "text-white/80",
    link: "text-lime-400 hover:text-lime-300",
    skeleton: "bg-white/30",
  },
  light: {
    button: "bg-teal-950 text-white shadow-sm hover:bg-teal-900",
    hint: "text-stone-600",
    link: "text-lime-700 hover:text-lime-800",
    skeleton: "bg-stone-900/10",
  },
}

type Cta = {
  href: string
  label: string
  hint: string
  login?: { href: string; label: string }
}

//- Los tres casos: sin sesión, USER y SELLER (el ADMIN va a su panel)
function resolveCta(user: SessionUser | null): Cta {
  if (!user) {
    return {
      href: "/registrarme",
      label: "Crear mi cuenta",
      hint: "¿Ya tenés cuenta?",
      login: { href: "/login?next=/vender", label: "Ingresá" },
    }
  }

  if (user.role === "SELLER") {
    return {
      href: "/dashboard/publicaciones/crear",
      label: "Publicar mi maquinaria",
      hint: "Ya sos vendedor. Podés publicar cuando quieras.",
    }
  }

  if (user.role === "USER") {
    return {
      href: "/dashboard/registro-vendedor",
      label: "Crear mi perfil de vendedor",
      hint: "Ya tenés cuenta: solo te falta completar tus datos de vendedor.",
    }
  }

  return { href: "/dashboard", label: "Ir a mi panel", hint: "" }
}

async function SellCtaContent({ tone }: { tone: Tone }) {
  const user = await getCurrentUser()
  const cta = resolveCta(user)
  const styles = TONES[tone]

  return (
    <div className="flex flex-col gap-3">
      <Link
        href={cta.href}
        className={cn(buttonVariants({ size: "lg" }), "w-fit rounded-sm px-6", styles.button)}
      >
        {cta.label}
      </Link>

      {cta.hint && (
        <p className={cn("text-sm", styles.hint)}>
          {cta.hint}{" "}
          {cta.login && (
            <Link
              href={cta.login.href}
              className={cn("font-medium underline underline-offset-4", styles.link)}
            >
              {cta.login.label}
            </Link>
          )}
        </p>
      )}
    </div>
  )
}

//- Mientras se confirma la sesión se reserva el espacio del botón
export function SellCta({ tone = "hero" }: { tone?: Tone }) {
  return (
    <Suspense fallback={<div className={cn("h-11 w-56 rounded-sm", TONES[tone].skeleton)} />}>
      <SellCtaContent tone={tone} />
    </Suspense>
  )
}