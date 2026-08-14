import type { Metadata } from "next";
import { Faq } from "@/features/faq/faq";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Common questions about Flare Forge, interoperable assets, and running entirely on Flare Testnet Coston2."
};

export default function FaqPage() {
  return <Faq />;
}
