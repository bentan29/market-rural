import Link from "next/link"
import { getMoreFromSeller } from "@/features/actions/public/listings/get-more-from-seller"
import type { ListingType } from "@/lib/types/listing.type"
import { SellerListingsCarousel } from "./SellerListingsCarousel"

type Props = {
    slug: string
    sellerSlug: string
    sellerName: string
}

export async function MoreFromSeller({ slug, sellerSlug, sellerName }: Props) {
    let items: ListingType[] = []

    //- Es contenido secundario: si falla, no puede tirar abajo toda la página
    try {
        items = await getMoreFromSeller(slug)
    } catch {
        return null
    }

    if (items.length === 0) return null

    return (
        <section aria-labelledby="mas-del-vendedor" className="mt-14 space-y-5 border-t border-stone-200 pt-8">
            <div className="flex items-end justify-between gap-4">
                <div className="space-y-1">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                        Del mismo vendedor
                    </p>
                    <h2 id="mas-del-vendedor" className="text-xl font-bold tracking-tight">
                        Más de {sellerName}
                    </h2>
                </div>

                <Link
                    href={`/agente/${sellerSlug}`}
                    className="shrink-0 text-sm font-semibold text-emerald-800 underline-offset-4 hover:underline"
                >
                    Ver todas
                </Link>
            </div>

            <SellerListingsCarousel items={items} />
        </section>
    )
}