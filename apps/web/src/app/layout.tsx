import type { Metadata, Viewport } from "next";
import { AppInit } from "./app-init";
import { Providers } from "./providers";
import { ProductDetailModal } from "@/features/products/product-detail-modal";
import { SiteHeader } from "@/shared/components/site-header";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Flare Forge — Build interoperable financial products",
    template: "%s — Flare Forge"
  },
  description:
    "The Shopify for interoperable financial products. Create, deploy, publish, clone, and version Asset Products on Flare Testnet Coston2.",
  applicationName: "Flare Forge",
  openGraph: {
    title: "Flare Forge",
    description: "The Shopify for interoperable financial products.",
    type: "website"
  }
};

export const viewport: Viewport = {
  themeColor: "#050507",
  colorScheme: "dark"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-black"
        >
          Skip to content
        </a>
        <Providers>
          <AppInit />
          <SiteHeader />
          <main id="main" className="min-h-[calc(100vh-4.5rem)]">
            {children}
          </main>
          {/* Lives at the root so a product can be opened from any route. */}
          <ProductDetailModal />
        </Providers>
      </body>
    </html>
  );
}
