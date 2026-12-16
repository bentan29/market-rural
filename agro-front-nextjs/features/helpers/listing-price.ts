import { formatPrice } from "@/features/helpers/format-price"

export const PRICE_ON_REQUEST = "Precio a consultar"

//- Sin precio se muestra "Precio a consultar"
export const priceLabel = (price: number | null) =>
    price === null ? PRICE_ON_REQUEST : formatPrice(price)