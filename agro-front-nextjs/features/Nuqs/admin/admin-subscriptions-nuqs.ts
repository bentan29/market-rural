import { parseAsArrayOf, parseAsInteger, parseAsString, parseAsStringLiteral } from "nuqs/server"

export const SUBSCRIPTION_STATUS_VALUES = ["ACTIVE", "EXPIRED", "PAST_DUE", "CANCELLED"] as const

export const adminSubscriptionsNuqs = {
    q: parseAsString.withDefault(""),
    status: parseAsArrayOf(parseAsStringLiteral(SUBSCRIPTION_STATUS_VALUES)).withDefault([]),
    complimentary: parseAsStringLiteral(["yes", "no"] as const),
    expiring: parseAsStringLiteral(["yes"] as const),
    sort: parseAsStringLiteral(["newest", "expires_asc"] as const).withDefault("newest"),
    page: parseAsInteger.withDefault(1),
}