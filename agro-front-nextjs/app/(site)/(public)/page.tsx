import type { Metadata } from "next"
import { BannerHomeApp } from "@/features/components/home";
import { FeaturedSection } from "@/features/components/home/publicaciones-destacadas/FeaturedSection";
import { JsonLd } from "@/features/components/seo/JsonLd";
import { SITE_DESCRIPTION, SITE_NAME, createMetadata } from "@/features/constants/site/seo";
import { SITE_URL } from "@/features/constants/site/url";

//- Sin title: usa el "default" del layout (Corbench | Marketplace de maquinaria en venta y alquiler)
export const metadata: Metadata = createMetadata({ path: "/" })

//- Le dice a Google qué es el sitio y quién lo publica
const structuredData = [
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/images/logos/simbolo-oscuro.png`,
    description: SITE_DESCRIPTION,
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    inLanguage: "es",
  },
]

export default function Home() {
  return (
    <div className="flex flex-col flex-1 items-center justify-center font-sans">

      <JsonLd data={structuredData[0]} />
      <JsonLd data={structuredData[1]} />

      <BannerHomeApp/>

      <FeaturedSection />
      
    </div>
  );
}