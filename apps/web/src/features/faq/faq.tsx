"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const questions = [
  {
    question: "I have never used crypto. Can I still follow this?",
    answer:
      "Yes — that is what the Start here section is for. It explains the problem in plain English, defines the four ideas the rest of the site relies on, and walks through what happens when you publish. Anywhere a technical term appears in the app there is a small question mark icon that explains it without leaving the page, and the glossary defines every term with an everyday comparison."
  },
  {
    question: "Does this use real money?",
    answer:
      "No. Flare Forge runs only on Flare Testnet Coston2, a practice copy of the Flare network. Its C2FLR gas token is handed out free by a faucet and has no monetary value, so nothing you do here can cost or earn real money. Flare Mainnet is deliberately not configured anywhere in the project, including the Hardhat deployment config."
  },
  {
    question: "Why bring Bitcoin or XRP onto Flare at all?",
    answer:
      "Their own blockchains cannot run programs — they move coins and little else, so that value cannot participate in anything automated. Flare can run programs and is built to represent coins from other chains, so a locked Bitcoin becomes an FBTC token that software can actually use. That is what interoperability means here: the asset keeps its identity and backing, but gains the ability to be used by code."
  },
  {
    question: "Is this live on Flare?",
    answer:
      "The scaffold uses mock services today and keeps Flare integrations behind replaceable interfaces. Valuation resolves through an FTSO-compatible price feed interface, and event automation routes through a trusted event connector, so swapping in live Coston2 implementations does not change the UI or data model."
  },
  {
    question: "Can products be cloned?",
    answer:
      "Yes. Cloning copies the composition, rules, and automation into a new product owned by your address while the original creator keeps attribution and gains a fork. Version lineage is preserved on both sides."
  },
  {
    question: "Does allocation validation exist?",
    answer:
      "The shared Zod schema enforces a 100% allocation total, a 3–80 character name, a 2–8 character uppercase ticker, and a 20–1000 character description before a product can be published. The builder surfaces each failure inline and jumps you to the step that owns it."
  },
  {
    question: "What happens if the API is not running?",
    answer:
      "The API is an optional second process. The AI builder calls it first and falls back to the same suggestion engine bundled in the shared package, so generation still works offline — the UI tells you which path produced the result."
  },
  {
    question: "Where does the wallet connection go?",
    answer:
      "Wallet connection is a mock that sits behind a single interface. It reports a Coston2 address, chain ID 114 and a C2FLR balance. Replacing it with wagmi or an injected provider only requires changing the connect function; every consumer reads the same address, chain and balance from the store."
  },
  {
    question: "How do I get testnet gas to publish?",
    answer:
      "Open the Coston2 faucet linked in the header, footer and publish step, paste your address, and it sends you free C2FLR. That token exists only on the testnet and cannot be sold or converted — it just pays the small network fee for running a transaction."
  }
];

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="mx-auto max-w-3xl px-5 py-16 sm:py-20">
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-mint">FAQ</p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Questions, answered.</h2>
      </div>

      <div className="mt-10 space-y-3">
        {questions.map((item, index) => {
          const isOpen = open === index;
          return (
            <div key={item.question} className={cn("glass overflow-hidden rounded-xl transition-colors", isOpen && "border-mint/25")}>
              <h3>
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : index)}
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${index}`}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-medium transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-mint"
                >
                  {item.question}
                  <ChevronDown size={18} className={cn("shrink-0 text-zinc-500 transition-transform duration-300", isOpen && "rotate-180 text-mint")} />
                </button>
              </h3>
              {isOpen ? (
                <motion.div
                  id={`faq-panel-${index}`}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  className="overflow-hidden"
                >
                  <p className="px-5 pb-5 text-sm leading-7 text-zinc-400">{item.answer}</p>
                </motion.div>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}
