import type { Metadata } from "next";
import { Glossary } from "@/features/learn/glossary";

export const metadata: Metadata = {
  title: "Glossary",
  description: "Every technical term used on this site, defined in plain English with an everyday comparison."
};

export default function GlossaryPage() {
  return <Glossary />;
}
