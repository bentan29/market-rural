import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Roboto } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { Toaster } from "@/components/ui/toast";
import { AuthProvider } from "@/features/providers/AuthProvider";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { FavoriteProvider } from "@/features/providers/FavoritesProvider";
import { SITE_URL } from "@/features/constants/site/url";
import { DEFAULT_OG_IMAGE, SITE_DESCRIPTION, SITE_NAME, SITE_TITLE } from "@/features/constants/site/seo";
import { GoogleAnalytics } from "@next/third-parties/google"

const roboto = Roboto({ subsets: ['latin'], variable: '--font-sans' });

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_TITLE, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "es_UY",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [{ url: DEFAULT_OG_IMAGE }],
  },
  twitter: { card: "summary_large_image" },
  verification: {
    google: "MdvW4LgeHQrPX9n4-3h5x407zVm5RImt4DAF9QvlDiY",
  },
}

export const viewport: Viewport = {
  themeColor: "#042f2e",
}

const GA_ID = process.env.NEXT_PUBLIC_GA_ID

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={cn("h-full", "antialiased", geistSans.variable, geistMono.variable, "font-sans", roboto.variable)}
    >
      <body className="min-h-full flex flex-col">
        <NuqsAdapter>
          <AuthProvider>
            <FavoriteProvider>
              {children}
            </FavoriteProvider>
            <Toaster />
          </AuthProvider>
        </NuqsAdapter>
      </body>
      {GA_ID && <GoogleAnalytics gaId={GA_ID} />}
    </html>
  );
}
