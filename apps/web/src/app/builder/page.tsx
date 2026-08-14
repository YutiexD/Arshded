import type { Metadata } from "next";
import { AssetBuilder } from "@/features/builder/asset-builder";

export const metadata: Metadata = {
  title: "Builder",
  description: "Create an Asset Product in seven steps — assets, allocation, rules, automation — and publish it to Flare Testnet Coston2."
};

export default function BuilderPage() {
  return <AssetBuilder />;
}
