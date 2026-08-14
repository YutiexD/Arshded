import type { Metadata } from "next";
import { Learn } from "@/features/learn/learn";

export const metadata: Metadata = {
  title: "Start here",
  description: "What interoperable assets are, why Flare matters, and what happens when you publish a product. No prior crypto knowledge assumed."
};

export default function LearnPage() {
  return <Learn />;
}
