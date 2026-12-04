//- Todos los precios de Corbench están en dólares estadounidenses
export const PRICE_CURRENCY = "USD"

const priceFormatter = new Intl.NumberFormat("es-UY", {
    style: "currency",
    currency: PRICE_CURRENCY,
    maximumFractionDigits: 0,
})

export function formatPrice(value: number): string {
    return priceFormatter.format(value)
}