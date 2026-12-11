import { createSearchParamsCache, parseAsInteger, parseAsString } from "nuqs/server"

export const adminSessionsParsers = {
    q: parseAsString.withDefault(""),
    userId: parseAsString,
    page: parseAsInteger.withDefault(1),
}

export const adminSessionsCache = createSearchParamsCache(adminSessionsParsers)