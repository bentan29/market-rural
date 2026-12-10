import Image from "next/image"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { formatPrice } from "@/features/helpers/format-price"
import { cloudinaryUrl } from "@/lib/cloudinary"
import { cn } from "@/lib/utils"
import { AdminListingStatus, AdminListingRow, LISTING_STATUS_LABEL } from "@/lib/interfaces/admin/admin-listing.interface"

export const STATUS_BADGE: Record<AdminListingStatus, string> = {
    PUBLISHED: "border-0 bg-emerald-600 text-white",
    PAUSED: "border-0 bg-amber-500 text-white",
    DRAFT: "border bg-transparent text-foreground",
    SOLD: "border-0 bg-stone-900 text-white",
    RENTED: "border-0 bg-stone-900 text-white",
    EXPIRED: "border-0 bg-red-600 text-white",
}

export function AdminListingsTable({ listings }: { listings: AdminListingRow[] }) {
    return (
        <div className="overflow-x-auto rounded-sm border bg-white">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-16" />
                        <TableHead>Publicación</TableHead>
                        <TableHead>Vendedor</TableHead>
                        <TableHead>Precio</TableHead>
                        <TableHead>Estado</TableHead>
                        <TableHead>Alta</TableHead>
                        <TableHead className="text-right" />
                    </TableRow>
                </TableHeader>

                <TableBody>
                    {listings.map((listing) => (
                        <TableRow key={listing.id}>
                            <TableCell>
                                {listing.coverImageId ? (
                                    <Image
                                        src={cloudinaryUrl(listing.coverImageId)}
                                        alt=""
                                        width={48}
                                        height={48}
                                        className="size-12 rounded-sm object-cover"
                                    />
                                ) : (
                                    <div className="size-12 rounded-sm bg-muted" />
                                )}
                            </TableCell>

                            <TableCell className="max-w-72">
                                <p className="truncate font-medium">{listing.title}</p>
                                <p className="truncate text-xs text-muted-foreground">
                                    {listing.operation === "RENT" ? "Alquiler" : "Venta"} · {listing.location}
                                    {" · "}{listing.counts.inquiries} consultas
                                </p>
                            </TableCell>

                            <TableCell className="text-sm">
                                <Link
                                    href={`/admin/publicaciones?seller=${listing.seller.id}`}
                                    className="font-medium underline-offset-4 hover:underline"
                                >
                                    {listing.seller.displayName}
                                </Link>
                                <p className="text-xs text-muted-foreground">
                                    {listing.seller.deletedAt ? "Vendedor dado de baja" : listing.seller.email}
                                </p>
                            </TableCell>

                            <TableCell className="whitespace-nowrap text-sm font-medium tabular-nums">
                                {formatPrice(listing.price)}
                            </TableCell>

                            <TableCell>
                                <div className="flex flex-wrap gap-1">
                                    <Badge className={cn("rounded-sm font-semibold", STATUS_BADGE[listing.status])}>
                                        {LISTING_STATUS_LABEL[listing.status]}
                                    </Badge>
                                    {listing.featured && (
                                        <Badge className="rounded-sm border-0 bg-amber-400 font-semibold text-stone-900 hover:bg-amber-400">
                                            Destacada
                                        </Badge>
                                    )}
                                </div>
                            </TableCell>

                            <TableCell className="whitespace-nowrap text-sm tabular-nums">
                                {new Date(listing.createdAt).toLocaleDateString("es-UY")}
                            </TableCell>

                            <TableCell className="text-right">
                                <Link
                                    href={`/admin/publicaciones/${listing.id}`}
                                    className={cn(buttonVariants({ variant: "outline", size: "sm" }), "rounded-sm")}
                                >
                                    Ver
                                </Link>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    )
}