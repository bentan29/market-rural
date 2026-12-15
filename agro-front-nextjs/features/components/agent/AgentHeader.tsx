import Image from "next/image"
import { CATALOG_COUNTRIES } from "@/features/constants/catalog/countries"

import type { PublicSeller } from "@/lib/types/seller.type"
import { telUrl, whatsappUrl } from "@/features/helpers/contact-phone"
import { ShareButton } from "../global/share/ShareButton"
import { cloudinaryCardLoader } from "@/lib/cloudinary"

const initials = (name: string) =>
  name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "").join("") || "?"

const buttonBase =
  "inline-flex h-10 items-center rounded-sm px-5 text-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-lime-400/60"

const buttonOutline = `${buttonBase} border border-teal-950/20 bg-white text-teal-950 hover:bg-teal-50`

export function AgentHeader({ seller }: { seller: PublicSeller }) {
  const country = CATALOG_COUNTRIES.find((c) => c.code === seller.country)

  const wa = seller.whatsapp
    ? whatsappUrl(seller.whatsapp, seller.country, `Hola ${seller.displayName}, vi tus publicaciones en Corbench.`)
    : null
  const tel = telUrl(seller.whatsapp, seller.country)

  const hasBanner = Boolean(seller.bannerPublicId)

  return (
    <header className="overflow-hidden rounded-sm border bg-white">

      {/* Banner: más bajo cuando no hay imagen, para no dejar un bloque vacío */}
      <div className={`relative bg-teal-950 ${hasBanner ? "h-36 sm:h-48 md:h-56" : "h-28 sm:h-36 md:h-40"}`}>
        {seller.bannerPublicId ? (
          <>
            <Image
              loader={cloudinaryCardLoader}
              src={seller.bannerPublicId}
              alt=""
              fill
              priority
              sizes="(min-width: 1024px) 1100px, 100vw"
              className="object-cover"
            />
            <div aria-hidden className="absolute inset-0 bg-linear-to-t from-black/30 to-transparent" />
          </>
        ) : (
          <div aria-hidden className="absolute inset-0 overflow-hidden bg-linear-to-br from-teal-950 via-teal-900 to-teal-700">
            <div className="absolute -right-12 -top-20 size-72 rounded-full bg-lime-400/15 blur-3xl" />
            <div className="absolute -bottom-24 left-1/3 size-72 rounded-full bg-teal-400/10 blur-3xl" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.08)_1px,transparent_0)] bg-size-[22px_22px]" />
          </div>
        )}

        <span className="absolute left-4 top-4 border-l-2 border-brand bg-teal-950/70 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.25em] text-white backdrop-blur-sm md:left-6 md:top-5">
          Agente
        </span>
      </div>

      <div className="px-5 pb-6 md:px-8">
        <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">

          {/* Logo + nombre */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <div className="relative -mt-12 size-24 shrink-0 overflow-hidden rounded-sm border-4 border-white bg-brand shadow-sm md:-mt-14 md:size-28">
              {seller.logoPublicId ? (
                <Image
                  loader={cloudinaryCardLoader}
                  src={seller.logoPublicId}
                  alt={seller.displayName}
                  fill
                  sizes="112px"
                  className="object-cover"
                />
              ) : seller.avatarUrl ? (
                <Image src={seller.avatarUrl} alt={seller.displayName} fill sizes="112px" className="object-cover" />
              ) : (
                <span className="grid size-full place-items-center text-3xl font-bold text-brand-foreground">
                  {initials(seller.displayName)}
                </span>
              )}
            </div>

            <div className="min-w-0 space-y-1 sm:pt-4">
              <h1 className="text-balance text-2xl font-bold leading-tight tracking-tight text-teal-950 md:text-3xl">
                {seller.displayName}
              </h1>
              <p className="text-sm text-muted-foreground">
                {seller.location}
                {country ? `, ${country.name}` : ""}
              </p>
            </div>
          </div>

          {/* Acciones */}
          <div className="flex flex-wrap gap-2 md:pt-4">
            {wa && (
              <a
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                className={`${buttonBase} bg-brand text-brand-foreground hover:bg-brand-hover`}
              >
                Escribir por WhatsApp
              </a>
            )}
            {tel && (
              <a href={tel} className={buttonOutline}>
                Llamar
              </a>
            )}
            {/* {seller.website && (
              <a
                href={seller.website}
                target="_blank"
                rel="nofollow noopener noreferrer"
                className={buttonOutline}
              >
                Sitio web
              </a>
            )} */}

            <ShareButton
              path={`/agente/${seller.slug}`}
              imageUrl={seller.avatarUrl ?? undefined}
              text={`${seller.displayName} en Corbench`}
              variant="light"
              align="left"
            />
          </div>
        </div>

        {seller.about && (
          <p className="mt-5 max-w-2xl whitespace-pre-line text-sm leading-relaxed text-foreground/80">
            {seller.about}
          </p>
        )}
      </div>
    </header>
  )
}