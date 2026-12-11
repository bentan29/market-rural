export interface AdminInquiryRow {
    id: string
    name: string
    email: string
    message: string
    readAt: string | null
    emailSentAt: string | null
    whatsappSentAt: string | null
    notifyError: string | null
    createdAt: string
    listing: { id: string; title: string; slug: string }
    seller: { id: string; displayName: string }
}

export interface AdminInquiryDetail extends AdminInquiryRow {
    whatsapp: string | null
    seller: { id: string; displayName: string; userId: string }
    user: { id: string; fullName: string | null; email: string } | null
}