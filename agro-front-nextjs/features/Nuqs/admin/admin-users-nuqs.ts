import { parseAsArrayOf, parseAsInteger, parseAsString, parseAsStringLiteral } from "nuqs/server"

export const ADMIN_ROLES = ["USER", "SELLER", "ADMIN"] as const

export const adminUsersNuqs = {
    q: parseAsString.withDefault(""),
    role: parseAsArrayOf(parseAsStringLiteral(ADMIN_ROLES)).withDefault([]),
    status: parseAsStringLiteral(["active", "blocked"] as const),
    verified: parseAsStringLiteral(["verified", "unverified"] as const),
    sort: parseAsStringLiteral(["newest", "oldest"] as const).withDefault("newest"),
    page: parseAsInteger.withDefault(1),
}