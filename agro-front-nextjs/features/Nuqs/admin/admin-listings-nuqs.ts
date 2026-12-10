import { parseAsArrayOf, parseAsInteger, parseAsString, parseAsStringLiteral } from "nuqs/server"

export const STATUS_VALUES = ["PUBLISHED", "PAUSED", "DRAFT", "SOLD", "RENTED", "EXPIRED"] as const

export const adminListingsNuqs = {
    q: parseAsString.withDefault(""),
    status: parseAsArrayOf(parseAsStringLiteral(STATUS_VALUES)).withDefault([]),
    operation: parseAsStringLiteral(["SALE", "RENT"] as const),
    featured: parseAsStringLiteral(["yes", "no"] as const),
    seller: parseAsString,
    sort: parseAsStringLiteral(["newest", "oldest", "price_asc", "price_desc"] as const).withDefault("newest"),
    page: parseAsInteger.withDefault(1),
}