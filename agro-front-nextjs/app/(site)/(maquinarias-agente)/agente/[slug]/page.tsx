import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Suspense } from "react"
import { AgentHeader } from "@/features/components/agent/AgentHeader"
import { CatalogResults } from "@/features/components/catalog/CatalogResults"
import { JsonLd } from "@/features/components/seo/JsonLd"
import { getPublicSeller } from "@/features/actions/public/seller/get-public-seller"
import { createMetadata } from "@/features/constants/site/seo"
import { SITE_URL } from "@/features/constants/site/url"
import { cloudinaryUrl } from "@/lib/cloudinary"


//- Mismo formato que genera el backend: evita pedirle a Nest un slug imposible
const SLUG_REGEX = /^[a-z0-9-]{1,80}$/

type Props = {
  params: Promise<{ slug: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
  const { slug } = await params
  const seller = SLUG_REGEX.test(slug) ? await getPublicSeller(slug) : null

  if (!seller) return { title: "Agente no encontrado", robots: { index: false } }

  const metadata = createMetadata({
    title: `${seller.displayName} | Maquinaria en venta y alquiler`,
    description:
      seller.about?.replace(/\s+/g, " ").slice(0, 155) ||
      `Mirá las máquinas publicadas por ${seller.displayName} en ${seller.location}.`,
    path: `/agente/${seller.slug}`,
    image: seller.logoPublicId ? cloudinaryUrl(seller.logoPublicId) : undefined,
  })

  //- Sin publicaciones visibles la página queda vacía: no se indexa (los enlaces sí se siguen)
  return seller.listingsCount === 0
    ? { ...metadata, robots: { index: false, follow: true } }
    : metadata
}

async function AgentContent({ params, searchParams }: Props) {

  const { slug } = await params
  if (!SLUG_REGEX.test(slug)) notFound()

  const seller = await getPublicSeller(slug)
  if (!seller) notFound()

  //- Datos estructurados del vendedor. El teléfono no va acá: no hace falta para Google
  //- (igual es visible en la página porque el vendedor lo publica para que lo contacten)
  const sellerLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: seller.displayName,
    url: `${SITE_URL}/agente/${seller.slug}`,
    ...(seller.logoPublicId && { logo: cloudinaryUrl(seller.logoPublicId) }),
    ...(seller.about && { description: seller.about.replace(/\s+/g, " ").slice(0, 300) }),
    address: {
      "@type": "PostalAddress",
      addressLocality: seller.location,
      addressCountry: seller.country,
    },
  }

  return (
    <div className="space-y-8">
      <JsonLd data={sellerLd} />

      <AgentHeader seller={seller} />

      <Suspense fallback={<div className="h-40 animate-pulse rounded-sm bg-muted" />}>
        <CatalogResults
          scope={{ seller: slug }}
          basePath={`/agente/${slug}`}
          countLabel=" de este agente"
          searchParams={searchParams}
        />
      </Suspense>
    </div>
  )
}

export default function AgentePage(props: Props) {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-sm bg-muted" />}>
      <AgentContent {...props} />
    </Suspense>
  )
}