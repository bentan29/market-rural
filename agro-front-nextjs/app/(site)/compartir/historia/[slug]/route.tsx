import { ImageResponse } from "next/og";
import { cloudinaryFromPublicId } from "@/features/helpers/share";
import { formatPrice } from "@/features/helpers/format-price";
import { getListingDetails } from "@/features/actions/public/listings/get-listing-detail";

export async function GET(
    _req: Request,
    { params }: { params: Promise<{ slug: string }> },
) {
    const { slug } = await params;
    const listing = await getListingDetails(slug);
    if (!listing) return new Response("Not found", { status: 404 });

    const cover = listing.images[0];
    const photo = cover ? cloudinaryFromPublicId(cover.publicId, 1080, 1100) : null;

    return new ImageResponse(
        (
            <div
                style={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    background: "#042f2e",
                    color: "white",
                    fontFamily: "sans-serif",
                }}
            >
                <div
                    style={{
                        display: "flex",
                        padding: "90px 70px 40px",
                        fontSize: 54,
                        fontWeight: 700,
                        color: "#bef264",
                    }}
                >
                    Corbench
                </div>

                {photo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                        src={photo}
                        width={1080}
                        height={1100}
                        style={{ objectFit: "cover" }}
                        alt=""
                    />
                ) : (
                    <div
                        style={{
                            display: "flex",
                            width: 1080,
                            height: 1100,
                            background: "#0f766e",
                        }}
                    />
                )}

                <div
                    style={{
                        display: "flex",
                        flexDirection: "column",
                        padding: "60px 70px",
                        gap: 24,
                    }}
                >
                    <div
                        style={{
                            display: "flex",
                            fontSize: 64,
                            fontWeight: 700,
                            lineHeight: 1.1,
                        }}
                    >
                        {listing.title.slice(0, 70)}
                    </div>
                    <div
                        style={{
                            display: "flex",
                            fontSize: 76,
                            fontWeight: 800,
                            color: "#bef264",
                        }}
                    >
                        {formatPrice(listing.price)}
                    </div>
                    <div style={{ display: "flex", fontSize: 38, opacity: 0.75 }}>
                        corbench.com
                    </div>
                </div>
            </div>
        ),
        { width: 1080, height: 1920 },
    );
}