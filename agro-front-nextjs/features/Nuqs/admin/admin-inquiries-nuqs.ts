import { createSearchParamsCache, parseAsInteger, parseAsString, parseAsStringLiteral } from "nuqs/server"

export const INQUIRY_FILTERS = ["all", "unread", "failed"] as const

export const adminInquiriesParsers = {
    q: parseAsString.withDefault(""),
    filter: parseAsStringLiteral(INQUIRY_FILTERS).withDefault("all"),
    listingId: parseAsString,
    sellerId: parseAsString,
    page: parseAsInteger.withDefault(1),
}

export const adminInquiriesCache = createSearchParamsCache(adminInquiriesParsers)