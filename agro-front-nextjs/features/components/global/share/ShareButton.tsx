"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "@/components/ui/toast";
import { buildShareLinks } from "@/features/helpers/share";
import { SITE_URL } from "@/features/constants/site/url";

type Props = {
    path: string;
    text: string;
    /** URL de la foto para la historia de Instagram (JPG o PNG) */
    imageUrl?: string;
    label?: string;
    className?: string;
    variant?: "light" | "dark";
    align?: "left" | "right";
};

const iconProps = {
    width: 20,
    height: 20,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
};

function WhatsAppIcon() {
    return (
        <svg {...iconProps} style={{ color: "#25D366" }}>
            <path d="M3 21l1.65-4.9A9 9 0 1 1 8 19.4L3 21z" />
            <path d="M9 9.5c.5 2 2.5 4 4.5 4.5l1-1.2-1.8-1-.8.7c-.8-.4-1.7-1.3-2.1-2.1l.7-.8-1-1.8L9 9.5z" />
        </svg>
    );
}

function InstagramIcon() {
    return (
        <svg {...iconProps} style={{ color: "#E4405F" }}>
            <rect x="3" y="3" width="18" height="18" rx="5" />
            <circle cx="12" cy="12" r="4" />
            <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
        </svg>
    );
}

function FacebookIcon() {
    return (
        <svg {...iconProps} style={{ color: "#1877F2" }}>
            <path d="M14 8h2.5V5H14a3.5 3.5 0 0 0-3.5 3.5V10H8v3h2.5v7h3v-7H16l.5-3h-3V8.5c0-.3.2-.5.5-.5z" />
        </svg>
    );
}

export function ShareButton({
    path,
    text,
    imageUrl,
    label = "Compartir",
    className,
    variant = "light",
    align = "right",
}: Props) {
    const [open, setOpen] = useState(false);
    const [busy, setBusy] = useState(false);
    const ref = useRef<HTMLDivElement>(null);
    const cache = useRef<{ src: string; file: File } | null>(null);

    const url = `${SITE_URL}${path}`;
    const links = buildShareLinks(url, text);
    const title = text.split("\n")[0]?.replace(/\*/g, "") || "Corbench";

    async function loadFile(src: string): Promise<File> {
        if (cache.current?.src === src) return cache.current.file;
        const res = await fetch(src);
        if (!res.ok) throw new Error(`image ${res.status}`);
        const blob = await res.blob();
        const type = blob.type || "image/jpeg";
        const file = new File([blob], `corbench.${type.includes("png") ? "png" : "jpg"}`, { type });
        cache.current = { src, file };
        return file;
    }

    // Al abrir el menú ya se va bajando la foto de la historia
    useEffect(() => {
        if (open && imageUrl) loadFile(imageUrl).catch(() => { });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open]);

    useEffect(() => {
        if (!open) return;
        const onClick = (e: MouseEvent) => {
            if (!ref.current?.contains(e.target as Node)) setOpen(false);
        };
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
        document.addEventListener("mousedown", onClick);
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("mousedown", onClick);
            document.removeEventListener("keydown", onKey);
        };
    }, [open]);

    async function copyLink() {
        await navigator.clipboard.writeText(url).catch(() => { });
    }

    // Instagram: se comparte el ENLACE (mensaje directo), igual que cualquier botón de compartir
    async function shareInstagram() {
        if (typeof navigator.share === "function") {
            try {
                await navigator.share({ title, text, url });
                setOpen(false);
                return;
            } catch (e) {
                if ((e as Error)?.name === "AbortError") return;
            }
        }
        // Escritorio: Instagram no tiene enlace web para compartir
        await copyLink();
        toast.add({
            type: "success",
            description: "Enlace copiado. Pegalo en un mensaje de Instagram.",
        });
        setOpen(false);
    }

    // Historia: foto + enlace copiado para el sticker de enlace
    async function shareStory() {
        if (!imageUrl) return;
        setBusy(true);
        try {
            await copyLink();
            const file = await loadFile(imageUrl);

            if (navigator.canShare?.({ files: [file] })) {
                try {
                    await navigator.share({ files: [file] });
                    toast.add({
                        type: "success",
                        description: "Enlace copiado. Pegalo en el sticker de enlace de tu historia.",
                    });
                    setOpen(false);
                    return;
                } catch (e) {
                    if ((e as Error)?.name === "AbortError") return;
                }
            }

            const a = document.createElement("a");
            a.href = URL.createObjectURL(file);
            a.download = file.name;
            a.click();
            URL.revokeObjectURL(a.href);
            toast.add({
                type: "success",
                description: "Foto descargada y enlace copiado. Subila a tu historia y pegá el enlace.",
            });
            setOpen(false);
        } catch {
            toast.add({ type: "error", description: "No se pudo preparar la foto. Enlace copiado." });
        } finally {
            setBusy(false);
        }
    }

    const item =
        "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-teal-950 hover:bg-teal-50 disabled:opacity-60";

    return (
        <div ref={ref} className={`relative ${className ?? ""}`}>
            <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-expanded={open}
                className={
                    variant === "dark"
                        ? "inline-flex h-10 items-center justify-center gap-2 rounded-sm border border-white/30 bg-white/10 px-5 text-sm font-semibold text-white outline-none hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-lime-400/60"
                        : "inline-flex w-full items-center justify-center gap-2 rounded-xl border border-teal-950/15 px-4 py-2 text-sm font-medium text-teal-950 hover:bg-teal-50"
                }
            >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" />
                    <path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4" />
                </svg>
                {label}
            </button>

            {open && (
                <div
                    className={`absolute z-50 mt-2 w-60 rounded-xl border border-teal-950/10 bg-white p-1.5 shadow-lg ${align === "left" ? "left-0" : "right-0"}`}
                >
                    <a href={links.whatsapp} target="_blank" rel="noopener noreferrer" className={item}>
                        <WhatsAppIcon />
                        WhatsApp
                    </a>
                    <button type="button" onClick={shareInstagram} className={item}>
                        <InstagramIcon />
                        Instagram
                    </button>
                    <a href={links.facebook} target="_blank" rel="noopener noreferrer" className={item}>
                        <FacebookIcon />
                        Facebook
                    </a>
                    {imageUrl && (
                        <button type="button" onClick={shareStory} disabled={busy} className={item}>
                            <InstagramIcon />
                            {busy ? "Preparando…" : "Foto para historia"}
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}