//- Fecha y hora fijas en Montevideo, para que servidor y navegador muestren lo mismo
export const formatDateTime = (date: string | null) =>
    date
        ? new Date(date).toLocaleString("es-UY", {
            dateStyle: "short",
            timeStyle: "short",
            timeZone: "America/Montevideo",
        })
        : "—"