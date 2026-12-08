import { getPublicSeller } from "@/features/actions/public/seller/get-public-seller";
import { ImageResponse } from "next/og";

export async function GET(
    _req: Request,
    { params }: { params: Promise<{ slug: string }> },
) {
    const { slug } = await params;
    const seller = await getPublicSeller(slug);
    if (!seller) return new Response("Not found", { status: 404 });

    // avatarUrl es una URL completa; si tu tipo lo trae null, mostramos la inicial
    const avatar = seller.avatarUrl ?? null;
    const name = seller.displayName ?? "Vendedor";

    return new ImageResponse(
        (
            <div
                style={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 40,
                    background: "#042f2e",
                    color: "white",
                    fontFamily: "sans-serif",
                }}
            >
                <div
                    style={{
                        display: "flex",
                        fontSize: 54,
                        fontWeight: 700,
                        color: "#bef264",
                    }}
                >
                    Corbench
                </div>

                {avatar ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                        src={avatar}
                        width={400}
                        height={400}
                        style={{ borderRadius: 200, objectFit: "cover" }}
                        alt=""
                    />
                ) : (
                    <div
                        style={{
                            display: "flex",
                            width: 400,
                            height: 400,
                            borderRadius: 200,
                            background: "#0f766e",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: 160,
                            fontWeight: 700,
                        }}
                    >
                        {name.charAt(0).toUpperCase()}
                    </div>
                )}

                <div
                    style={{
                        display: "flex",
                        fontSize: 72,
                        fontWeight: 700,
                        textAlign: "center",
                        padding: "0 80px",
                    }}
                >
                    {name.slice(0, 50)}
                </div>
                <div style={{ display: "flex", fontSize: 40, opacity: 0.75 }}>
                    Vendedor en corbench.com
                </div>
            </div>
        ),
        { width: 1080, height: 1920 },
    );
}