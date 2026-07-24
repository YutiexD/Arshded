import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Flare Forge",
  description: "The Shopify for interoperable financial products."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
