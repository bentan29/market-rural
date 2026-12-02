import type { Metadata } from "next";
import { Geist, Geist_Mono, Roboto } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { Toaster } from "@/components/ui/toast";
import { AuthProvider } from "@/features/providers/AuthProvider";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { FavoriteProvider } from "@/features/providers/FavoritesProvider";

const roboto = Roboto({subsets:['latin'],variable:'--font-sans'});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const TITLE = "Corbench | Marketplace de maquinaria en venta y alquiler"
const DESCRIPTION =
    "Comprá, vendé y alquilá tractores, cosechadoras, excavadoras y más. Marketplace de maquinaria en Uruguay, Argentina, Brasil y Paraguay."

export const metadata: Metadata = {
    metadataBase: new URL("https://www.corbench.com"),
    title: { default: TITLE, template: "%s | Corbench" },
    description: DESCRIPTION,
    applicationName: "Corbench",
    openGraph: { type: "website", siteName: "Corbench", locale: "es_UY", title: TITLE, description: DESCRIPTION, url: "/" },
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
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
    </html>
  );
}
