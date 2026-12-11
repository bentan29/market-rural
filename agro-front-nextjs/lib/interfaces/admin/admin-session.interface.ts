export interface AdminSessionRow {
    id: string
    userId: string
    userAgent: string | null
    ipAddress: string | null
    createdAt: string
    lastActivityAt: string
    expiresAt: string
    isOwn: boolean
    user: { id: string; fullName: string | null; email: string; role: "USER" | "SELLER" | "ADMIN" }
}