"use server"

import { revalidatePath } from "next/cache"
import { adminFetch } from "../admin-fetch"
import { AdminPlan } from "@/lib/interfaces/admin/admin-billing.interface"

export type PlanInput = {
    name: string
    price: number
    maxListings: number
    maxFeatured: number
    allowsBanner: boolean
    features: string[]
    isActive: boolean
}

function refreshPlans() {
    revalidatePath("/admin/planes")
}

function refreshSubscriptions(id: string) {
    revalidatePath("/admin")
    revalidatePath("/admin/suscripciones")
    revalidatePath(`/admin/suscripciones/${id}`)
}

export async function createPlanAction(body: PlanInput) {
    const result = await adminFetch<AdminPlan>("/admin/plans", { method: "POST", body: JSON.stringify(body) })
    if (result.ok) refreshPlans()
    return result
}

export async function updatePlanAction(id: string, body: Partial<PlanInput>) {
    const result = await adminFetch<AdminPlan>(`/admin/plans/${id}`, { method: "PATCH", body: JSON.stringify(body) })
    if (result.ok) refreshPlans()
    return result
}

export async function deletePlanAction(id: string) {
    const result = await adminFetch<{ ok: true }>(`/admin/plans/${id}`, { method: "DELETE" })
    if (result.ok) refreshPlans()
    return result
}

export async function updateSubscriptionAction(
    id: string,
    body: { planId?: string; expiresAt?: string | null; isComplimentary?: boolean },
) {
    const result = await adminFetch<{ ok: true }>(`/admin/subscriptions/${id}`, {
        method: "PATCH",
        body: JSON.stringify(body),
    })
    if (result.ok) refreshSubscriptions(id)
    return result
}

export async function cancelSubscriptionAction(id: string) {
    const result = await adminFetch<{ cancelledAt: string }>(`/admin/subscriptions/${id}/cancel`, { method: "POST" })
    if (result.ok) refreshSubscriptions(id)
    return result
}

export async function reactivateSubscriptionAction(id: string, expiresAt?: string | null) {
    const result = await adminFetch<{ ok: true }>(`/admin/subscriptions/${id}/reactivate`, {
        method: "POST",
        body: JSON.stringify(expiresAt === undefined ? {} : { expiresAt }),
    })
    if (result.ok) refreshSubscriptions(id)
    return result
}