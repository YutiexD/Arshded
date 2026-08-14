import type { Metadata } from "next";
import { Marketplace } from "@/features/marketplace/marketplace";

export const metadata: Metadata = {
  title: "Marketplace",
  description: "Browse published Asset Products. Every product is cloneable, versioned, and keeps its original creator attribution."
};

export default function MarketplacePage() {
  return <Marketplace />;
}
