"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, BookOpen, GitFork, TrendingUp } from "lucide-react";
import { fAssets, mockProducts, FLARE_TESTNET } from "@flare-forge/shared";
import { allProducts, useProductStore } from "@/features/products/use-product-store";
import { compact, money, percent } from "@/lib/format";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";

const featured = mockProducts[0];

export function Hero() {
  const openProduct = useProductStore((state) => state.openProduct);
  const productCount = useProductStore((state) => allProducts(state).length);

  return (
    <section className="relative overflow-hidden px-5 pb-16 pt-12 sm:pt-16">
      <div className="forge-grid pointer-events-none absolute inset-0" aria-hidden />
      <div className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[820px] -translate-x-1/2 rounded-full bg-flare/15 blur-[140px]" aria-hidden />

      <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1fr_450px]">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="mint" className="rounded-full px-3 py-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-mint" aria-hidden />
              The Shopify for interoperable financial products
            </Badge>
            <Badge tone="amber" className="rounded-full px-3 py-1.5">
              {FLARE_TESTNET.name}
            </Badge>
          </div>

          <h1 className="mt-6 text-5xl font-semibold leading-[1.03] tracking-tight sm:text-6xl lg:text-7xl">
            Put Bitcoin, XRP and Dogecoin{" "}
            <span className="bg-gradient-to-r from-mint via-flare to-amber bg-clip-text text-transparent">to work together</span>
          </h1>

          <p className="mt-6 max-w-2xl text-lg leading-8 text-zinc-300">
            Those coins live on blockchains that cannot run software, so their value just sits there. Flare represents them as
            tokens it <em>can</em> program. Flare Forge lets you combine them into a self-managing product — by filling in a form,
            not by writing a smart contract.
          </p>

          <div className="mt-9 flex flex-wrap gap-3">
            <Link href="/builder">
              <Button size="lg">
                Start building <ArrowRight size={17} />
              </Button>
            </Link>
            <Link href="/learn">
              <Button size="lg" variant="secondary">
                <BookOpen size={17} /> New here? Start with the basics
              </Button>
            </Link>
          </div>

          <p className="mt-5 text-sm text-zinc-500">
            Runs entirely on {FLARE_TESTNET.name}. Gas is free from the{" "}
            <a
              href={FLARE_TESTNET.faucetUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="rounded text-mint underline underline-offset-4 transition hover:text-mint/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint"
            >
              faucet
            </a>{" "}
            and has no monetary value.
          </p>

          <dl className="mt-12 grid max-w-lg grid-cols-3 gap-6 border-t border-white/10 pt-8">
            <HeroStat label="Published" value={String(productCount)} />
            <HeroStat label="Total TVL" value={money(mockProducts.reduce((sum, item) => sum + item.tvl, 0))} />
            <HeroStat label="Clones" value={compact(mockProducts.reduce((sum, item) => sum + item.clones, 0))} />
          </dl>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.12 }}>
          <Card className="p-5">
            <div className="rounded-xl border border-white/10 bg-black/35 p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">Featured product</p>
                  <h2 className="mt-2 text-2xl font-semibold">{featured.name}</h2>
                </div>
                <Badge tone="mint" className="shrink-0">
                  <TrendingUp size={12} /> {percent(featured.performance)}
                </Badge>
              </div>
              <p className="mt-3 text-sm leading-6 text-zinc-400">{featured.description}</p>

              <div className="mt-6 grid grid-cols-3 gap-3">
                <MiniStat label="TVL" value={money(featured.tvl)} />
                <MiniStat label="Return" value={percent(featured.performance)} accent />
                <MiniStat label="Forks" value={String(featured.forks)} />
              </div>
            </div>

            <div className="mt-4 space-y-2.5">
              {featured.allocations.map((allocation, index) => {
                const asset = fAssets.find((item) => item.symbol === allocation.asset);
                return (
                  <motion.div
                    key={allocation.asset}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, delay: 0.25 + index * 0.07 }}
                    className="flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.04] px-4 py-3 text-sm"
                  >
                    <span className="flex items-center gap-2.5 text-zinc-300">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: asset?.color }} />
                      {allocation.asset}
                      <span className="text-xs text-zinc-600">{asset?.chain}</span>
                    </span>
                    <span className="font-semibold tabular-nums">{allocation.percent}%</span>
                  </motion.div>
                );
              })}
            </div>

            <Button variant="secondary" className="mt-4 w-full" onClick={() => openProduct(featured.id)}>
              <GitFork size={15} /> View product details
            </Button>
          </Card>
        </motion.div>
      </div>
    </section>
  );
}

function HeroStat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-zinc-500">{label}</dt>
      <dd className="mt-1.5 text-2xl font-semibold tabular-nums">{value}</dd>
    </div>
  );
}

function MiniStat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="rounded-lg border border-white/10 bg-black/25 p-3">
      <p className="text-xs text-zinc-500">{label}</p>
      <p className={`mt-1.5 truncate font-semibold ${accent ? "text-mint" : "text-white"}`}>{value}</p>
    </div>
  );
}
