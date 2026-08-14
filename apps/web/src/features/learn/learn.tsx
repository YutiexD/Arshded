"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Blocks, Coins, Link2, Radio, Rocket, ShieldCheck, Sliders } from "lucide-react";
import { concepts, fAssets, FLARE_TESTNET } from "@flare-forge/shared";
import { cn } from "@/lib/utils";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";
import { SectionHeading } from "@/shared/components/section-heading";

const icons: Record<string, typeof Coins> = {
  "interoperable-asset": Link2,
  fasset: Coins,
  ftso: Radio,
  fdc: ShieldCheck,
  "asset-product": Blocks,
  allocation: Sliders
};

/** The concepts that get a full card. The rest live in the glossary. */
const featured = ["interoperable-asset", "fasset", "ftso", "fdc"];

const steps = [
  {
    title: "Pick what goes in",
    body: "Choose from FBTC, FXRP, FDOGE, FETH and USDC. Each one tracks a real coin from a different blockchain, so a single product can hold Bitcoin, XRP and Dogecoin exposure at once.",
    detail: "Assets step"
  },
  {
    title: "Decide the split",
    body: "Set what percentage sits in each asset. More stablecoin means a calmer product; more Bitcoin means a more volatile one. The percentages must add up to exactly 100%.",
    detail: "Allocation step"
  },
  {
    title: "Write the rules",
    body: "Describe how the product looks after itself: rebalance every 30 days, keep at least 15% in stablecoins, sell down anything that grows too large. No code involved.",
    detail: "Rules & Automation steps"
  },
  {
    title: "Publish it",
    body: `Deploy to ${FLARE_TESTNET.name} and it appears in the marketplace, where anyone can inspect it or clone their own version while you keep the credit.`,
    detail: "Publish step"
  }
];

export function Learn() {
  return (
    <section id="learn" className="mx-auto max-w-7xl px-5 py-16 sm:py-20">
      <SectionHeading
        eyebrow="Start here"
        title="New to this? Read this first."
        description="No prior crypto knowledge assumed. This section explains the problem Flare Forge solves, the four ideas the rest of the site relies on, and what actually happens when you press publish."
        align="center"
      />

      <TheProblem />

      <h3 className="mt-16 text-center text-2xl font-semibold">The four ideas behind it</h3>
      <p className="mx-auto mt-2 max-w-2xl text-center text-sm leading-6 text-zinc-500">
        Everything on this site is built from these. Each card gives you the plain version first.
      </p>

      <div className="mt-8 grid gap-5 md:grid-cols-2">
        {featured.map((id, index) => {
          const concept = concepts.find((item) => item.id === id)!;
          const Icon = icons[id] ?? Coins;
          return (
            <motion.div
              key={id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.35, delay: index * 0.06 }}
            >
              <ConceptCard concept={concept} Icon={Icon} />
            </motion.div>
          );
        })}
      </div>

      <HowItWorks />
    </section>
  );
}

function TheProblem() {
  return (
    <Card className="mt-12 overflow-hidden p-0">
      <div className="grid gap-0 lg:grid-cols-2">
        <div className="border-b border-white/10 p-6 sm:p-8 lg:border-b-0 lg:border-r">
          <Badge tone="rose">The problem</Badge>
          <h3 className="mt-4 text-2xl font-semibold">Most crypto value cannot do anything</h3>
          <p className="mt-4 leading-7 text-zinc-400">
            Bitcoin, XRP and Dogecoin are worth an enormous amount between them. But their blockchains were built to move
            coins from one person to another and little else. They cannot run programs.
          </p>
          <p className="mt-3 leading-7 text-zinc-400">
            So that value just sits there. If you hold Bitcoin and want it to follow a strategy — rebalance monthly, move
            into something stable when it drops — there is no way to express that on Bitcoin itself.
          </p>
        </div>

        <div className="p-6 sm:p-8">
          <Badge tone="mint">What Flare changes</Badge>
          <h3 className="mt-4 text-2xl font-semibold">It brings those coins somewhere programmable</h3>
          <p className="mt-4 leading-7 text-zinc-400">
            Flare is a blockchain that <em>can</em> run programs, and it is built specifically to represent coins from
            other chains. A locked-up Bitcoin becomes an FBTC token on Flare that software can actually use.
          </p>
          <p className="mt-3 leading-7 text-zinc-400">
            Flare also ships two services those programs need: a price feed so contracts know what things are worth, and a
            verifier so they can trust that outside events really happened.
          </p>
        </div>
      </div>

      <div className="border-t border-white/10 bg-black/30 p-6 sm:p-8">
        <Badge tone="flare">Where Flare Forge fits</Badge>
        <h3 className="mt-4 text-2xl font-semibold">You still had to be a smart contract developer</h3>
        <p className="mt-4 max-w-4xl leading-7 text-zinc-400">
          Even with all of that available, turning an idea into a working product meant writing Solidity, getting it
          audited and deploying it yourself. Flare Forge removes that step. You describe the basket and the rules in a
          form, and it produces the product for you — which is why we call it the Shopify for interoperable financial
          products. You bring the strategy; the infrastructure is already there.
        </p>

        <div className="mt-6 flex flex-wrap gap-2">
          {fAssets.map((asset) => (
            <span
              key={asset.symbol}
              className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-sm"
            >
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: asset.color }} />
              <span className="font-medium">{asset.symbol}</span>
              <span className="text-xs text-zinc-500">tracks {asset.chain}</span>
            </span>
          ))}
        </div>
      </div>
    </Card>
  );
}

function ConceptCard({ concept, Icon }: { concept: (typeof concepts)[number]; Icon: typeof Coins }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <Card className="flex h-full flex-col p-6">
      <div className="flex items-start gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-mint/10 text-mint ring-1 ring-mint/20">
          <Icon size={21} />
        </span>
        <div className="min-w-0">
          <h4 className="text-lg font-semibold">{concept.term}</h4>
          {concept.expansion ? <p className="text-xs text-zinc-500">{concept.expansion}</p> : null}
        </div>
      </div>

      <p className="mt-5 leading-7 text-zinc-300">{concept.plain}</p>

      <div className="mt-4 rounded-lg border border-white/10 bg-black/25 p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">Think of it like</p>
        <p className="mt-1.5 text-sm leading-6 text-zinc-400">{concept.analogy}</p>
      </div>

      {expanded ? (
        <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="mt-4 grid gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-mint">Why it matters</p>
            <p className="mt-1.5 text-sm leading-6 text-zinc-400">{concept.whyItMatters}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-flare">How this site uses it</p>
            <p className="mt-1.5 text-sm leading-6 text-zinc-400">{concept.inThisApp}</p>
          </div>
        </motion.div>
      ) : null}

      <button
        type="button"
        onClick={() => setExpanded((value) => !value)}
        aria-expanded={expanded}
        className="mt-5 self-start rounded text-sm font-medium text-mint transition hover:text-mint/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint"
      >
        {expanded ? "Show less" : "Why it matters →"}
      </button>
    </Card>
  );
}

function HowItWorks() {
  return (
    <div className="mt-16">
      <h3 className="text-center text-2xl font-semibold">What happens when you build one</h3>
      <p className="mx-auto mt-2 max-w-2xl text-center text-sm leading-6 text-zinc-500">
        Four steps, start to finish. Nothing below requires writing code.
      </p>

      <ol className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {steps.map((step, index) => (
          <motion.li
            key={step.title}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.32, delay: index * 0.07 }}
          >
            <Card className="flex h-full flex-col p-5">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-sm font-bold text-black">
                  {index + 1}
                </span>
                <Badge>{step.detail}</Badge>
              </div>
              <h4 className="mt-4 font-semibold">{step.title}</h4>
              <p className="mt-2 text-sm leading-6 text-zinc-400">{step.body}</p>
            </Card>
          </motion.li>
        ))}
      </ol>

      <div className={cn("mt-8 flex flex-col items-center gap-4 rounded-xl border border-mint/25 bg-mint/[0.05] p-6 text-center")}>
        <Rocket className="text-mint" size={26} />
        <div>
          <h4 className="text-lg font-semibold">Everything runs on {FLARE_TESTNET.name}</h4>
          <p className="mx-auto mt-2 max-w-2xl text-sm leading-6 text-zinc-400">
            A testnet is a practice copy of the real network. The {FLARE_TESTNET.nativeCurrency.symbol} used for fees is
            free from the faucet and has no monetary value, so you can publish, break and republish as much as you like
            without risking anything.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/builder">
            <Button>
              Build one now <ArrowRight size={16} />
            </Button>
          </Link>
          <a href={FLARE_TESTNET.faucetUrl} target="_blank" rel="noreferrer noopener">
            <Button variant="secondary">Get free testnet gas</Button>
          </a>
        </div>
      </div>
    </div>
  );
}
