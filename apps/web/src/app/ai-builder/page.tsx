import type { Metadata } from "next";
import { AiBuilder } from "@/features/ai/ai-builder";

export const metadata: Metadata = {
  title: "AI Builder",
  description: "Describe a product in plain language and get a draft allocation, rules and automations you can edit and publish."
};

export default function AiBuilderPage() {
  return <AiBuilder />;
}
