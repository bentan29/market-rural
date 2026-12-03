//- Datos estructurados para Google. Server component: no suma JavaScript al navegador
//- Se escapa "<" para que ningún texto (un título de publicación, por ejemplo) pueda cerrar el <script>
export function JsonLd({ data }: { data: Record<string, unknown> }) {
    return (
        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
        />
    )
}