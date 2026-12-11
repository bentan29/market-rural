"use client"

import { useEffect, useState } from "react"

import type { ListingType } from "@/lib/types/listing.type"
import { cn } from "@/lib/utils"
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel"
import { ListingCardCompact } from "./ListingCardCompact"

function shuffle<T>(list: T[]): T[] {
    const copy = [...list]
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
            ;[copy[i], copy[j]] = [copy[j], copy[i]]
    }
    return copy
}

export function SellerListingsCarousel({ items }: { items: ListingType[] }) {
    //- La página viene cacheada del servidor (mismo orden para todos). El orden aleatorio se hace acá,
    //- ya montado, para que cambie en cada visita sin desajustes de hidratación
    const [ordered, setOrdered] = useState<ListingType[] | null>(null)

    useEffect(() => {
        setOrdered(shuffle(items))
    }, [items])

    const list = ordered ?? items

    return (
        //- Oculto hasta mezclar: así no se ve el salto de orden. El key reinicia el carrusel con el orden nuevo
        <Carousel
            key={ordered ? "shuffled" : "initial"}
            opts={{ align: "start" }}
            aria-label="Más publicaciones del vendedor"
            className={cn("transition-opacity duration-300", ordered ? "opacity-100" : "opacity-0")}
        >
            <CarouselContent className="-ml-3">
                {list.map((listing) => (
                    <CarouselItem
                        key={listing.id}
                        className="basis-[78%] pl-3 sm:basis-1/2 lg:basis-1/3 xl:basis-1/4"
                    >
                        <ListingCardCompact listing={listing} />
                    </CarouselItem>
                ))}
            </CarouselContent>

            <CarouselPrevious className="-left-3 hidden md:inline-flex" />
            
            <CarouselNext className="-right-3 hidden md:inline-flex" />
        </Carousel>
    )
}