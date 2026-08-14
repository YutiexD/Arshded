"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Clock, Copy, ExternalLink, GitFork, Heart, Rocket, Wallet, XCircle } from "lucide-react";
import { FLARE_TESTNET, explorerAddressUrl, explorerTxUrl, type AssetProduct } from "@flare-forge/shared";
import { selectActivityFor, useActivityStore, type ActivityEntry } from "@/features/activity/use-activity-store";
import { ProductCard } from "@/features/products/product-card";
import { selectFavoriteProducts, selectOwned, useProductStore } from "@/features/products/use-product-store";
import { selectWrongNetwork, useWallet } from "@/features/wallet/use-wallet";
import { shortAddress } from "@/lib/format";
import { useMounted } from "@/lib/use-mounted";
import { cn } from "@/lib/utils";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";
import { SectionHeading } from "@/shared/components/section-heading";
import { toast } from "@/shared/components/ui/toast";

const tabs = ["Published", "Cloned", "Favorites", "Activity"] as const;
type Tab = (typeof tabs)[number];

export function Account() {
  const [tab, setTab] = useState<Tab>("Published");
  const wallet = useWallet();
  const productStore = useProductStore();
  const entries = useActivityStore((state) => state.entries);
  const mounted = useMounted();

  const { published, cloned } = selectOwned(productStore, wallet.address);
  const favorites = selectFavoriteProducts(productStore);
  const activity = selectActivityFor(entries, wallet.address);

  // Avoid rendering wallet-dependent UI until the client has hydrated.
  if (!mounted || !wallet.ready) {
    return (
      <section className="mx-auto max-w-7xl px-5 py-16 sm:py-20">
        <SectionHeading eyebrow="Account" title="Your products and activity." align="center" />
        <div className="mt-10 h-64 animate-pulse rounded-xl bg-white/[0.04]" />
      </section>
    );
  }

  if (!wallet.address) {
    return (
      <section className="mx-auto max-w-3xl px-5 py-16 sm:py-24">
        <SectionHeading
          eyebrow="Account"
          title="Connect your wallet to see your account."
          description="Everything you publish, clone and favourite is tied to your own wallet address."
          align="center"
        />
        <Card className="mt-10 flex flex-col items-center p-10 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/[0.06] text-zinc-400 ring-1 ring-white/10">
            <Wallet size={26} />
          </span>
          <h3 className="mt-6 text-xl font-semibold">{wallet.installed ? "No wallet connected" : "No wallet detected"}</h3>
          <p className="mt-3 max-w-md text-sm leading-6 text-zinc-400">
            {wallet.installed
              ? `Connect an EVM wallet on ${FLARE_TESTNET.name}. You sign every transaction yourself — this site never holds your keys.`
              : "Install MetaMask or another EVM browser wallet, then reload this page."}
          </p>
          {wallet.installed ? (
            <Button className="mt-7" size="lg" loading={wallet.connecting} onClick={() => void wallet.connect()}>
              <Wallet size={17} /> Connect wallet
            </Button>
          ) : (
            <a href="https://metamask.io/download/" target="_blank" rel="noreferrer noopener" className="mt-7">
              <Button size="lg">
                Get MetaMask <ExternalLink size={15} />
              </Button>
            </a>
          )}
        </Card>
      </section>
    );
  }

  const counts: Record<Tab, number> = {
    Published: published.length,
    Cloned: cloned.length,
    Favorites: favorites.length,
    Activity: activity.length
  };

  return (
    <section className="mx-auto max-w-7xl px-5 py-16 sm:py-20">
      <SectionHeading eyebrow="Account" title="Your products and activity." />

      <AccountSummary published={published.length} cloned={cloned.length} favorites={favorites.length} />

      {selectWrongNetwork(wallet) ? (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-amber/30 bg-amber/[0.08] p-4">
          <p className="text-sm text-amber">
            Your wallet is on chain {wallet.chainId}. Switch to {FLARE_TESTNET.name} to publish or clone.
          </p>
          <Button variant="secondary" size="sm" loading={wallet.switching} onClick={() => void wallet.switchNetwork()}>
            Switch network
          </Button>
        </div>
      ) : null}

      <div role="tablist" aria-label="Account sections" className="mt-10 flex flex-wrap gap-1 border-b border-white/10">
        {tabs.map((item) => (
          <button
            key={item}
            type="button"
            role="tab"
            aria-selected={tab === item}
            onClick={() => setTab(item)}
            className={cn(
              "-mb-px flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint",
              tab === item ? "border-mint text-white" : "border-transparent text-zinc-500 hover:text-zinc-300"
            )}
          >
            {item}
            <span className={cn("rounded-md px-1.5 py-0.5 text-xs", tab === item ? "bg-mint/15 text-mint" : "bg-white/[0.06] text-zinc-500")}>
              {counts[item]}
            </span>
          </button>
        ))}
      </div>

      <div className="pt-8">
        {tab === "Published" ? (
          <ProductGrid
            products={published}
            emptyTitle="You have not published anything yet"
            emptyBody="Build a product in the visual builder or generate one with AI, then publish it from the final step."
            action={{ href: "/builder", label: "Open the builder" }}
          />
        ) : null}

        {tab === "Cloned" ? (
          <ProductGrid
            products={cloned}
            emptyTitle="You have not cloned anything yet"
            emptyBody="Find a product in the marketplace and press Clone. You get an editable copy, and the original creator keeps their credit."
            action={{ href: "/marketplace", label: "Browse the marketplace" }}
          />
        ) : null}

        {tab === "Favorites" ? (
          <ProductGrid
            products={favorites}
            emptyTitle="No favourites yet"
            emptyBody="Tap the heart on any product to keep track of it here."
            action={{ href: "/marketplace", label: "Browse the marketplace" }}
          />
        ) : null}

        {tab === "Activity" ? <ActivityList entries={activity} /> : null}
      </div>
    </section>
  );
}

function AccountSummary({ published, cloned, favorites }: { published: number; cloned: number; favorites: number }) {
  const wallet = useWallet();
  const address = wallet.address!;

  return (
    <Card className="mt-10 grid gap-6 p-6 lg:grid-cols-[1fr_auto]">
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">Connected wallet</p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <span className="break-all font-mono text-lg text-white">{shortAddress(address)}</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              void navigator.clipboard?.writeText(address);
              toast.success("Address copied");
            }}
          >
            <Copy size={13} /> Copy
          </Button>
          <a href={explorerAddressUrl(address)} target="_blank" rel="noreferrer noopener">
            <Button variant="ghost" size="sm">
              Explorer <ExternalLink size={12} />
            </Button>
          </a>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Badge tone={selectWrongNetwork(wallet) ? "amber" : "mint"}>
            {selectWrongNetwork(wallet) ? `Chain ${wallet.chainId}` : FLARE_TESTNET.name}
          </Badge>
          <Badge>
            {wallet.balance} {FLARE_TESTNET.nativeCurrency.symbol}
          </Badge>
          {wallet.balance <= 0 ? (
            <a href={FLARE_TESTNET.faucetUrl} target="_blank" rel="noreferrer noopener">
              <Badge tone="rose" className="transition hover:border-rose-400/60">
                Get free gas <ExternalLink size={11} />
              </Badge>
            </a>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 lg:w-[320px]">
        <SummaryStat icon={Rocket} label="Published" value={published} />
        <SummaryStat icon={GitFork} label="Cloned" value={cloned} />
        <SummaryStat icon={Heart} label="Favorites" value={favorites} />
      </div>
    </Card>
  );
}

function SummaryStat({ icon: Icon, label, value }: { icon: typeof Rocket; label: string; value: number }) {
  return (
    <div className="rounded-lg border border-white/10 bg-black/25 p-3 text-center">
      <Icon size={15} className="mx-auto text-zinc-500" />
      <p className="mt-2 text-xl font-semibold tabular-nums">{value}</p>
      <p className="mt-0.5 text-xs text-zinc-500">{label}</p>
    </div>
  );
}

function ProductGrid({
  products,
  emptyTitle,
  emptyBody,
  action
}: {
  products: AssetProduct[];
  emptyTitle: string;
  emptyBody: string;
  action: { href: string; label: string };
}) {
  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-xl border border-dashed border-white/12 bg-black/20 px-6 py-16 text-center">
        <h3 className="text-lg font-semibold">{emptyTitle}</h3>
        <p className="mt-2 max-w-md text-sm leading-6 text-zinc-500">{emptyBody}</p>
        <Link href={action.href} className="mt-6">
          <Button variant="secondary">
            {action.label} <ArrowUpRight size={15} />
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {products.map((product) => (
        <div key={product.id}>
          {product.forkedFrom ? (
            <p className="mb-2 flex items-center gap-1.5 text-xs text-zinc-500">
              <GitFork size={12} /> forked from {product.forkedFrom.name} by {product.forkedFrom.creator}
            </p>
          ) : null}
          <ProductCard product={product} />
        </div>
      ))}
    </div>
  );
}

const statusConfig = {
  pending: { icon: Clock, tone: "text-amber", label: "Pending" },
  confirmed: { icon: CheckCircle2, tone: "text-mint", label: "Confirmed" },
  failed: { icon: XCircle, tone: "text-rose-400", label: "Failed" }
} as const;

function ActivityList({ entries }: { entries: ActivityEntry[] }) {
  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-xl border border-dashed border-white/12 bg-black/20 px-6 py-16 text-center">
        <h3 className="text-lg font-semibold">No transactions yet</h3>
        <p className="mt-2 max-w-md text-sm leading-6 text-zinc-500">
          Publishing or cloning a product sends a transaction you sign yourself. Each one shows up here with a link to the
          Coston2 explorer.
        </p>
        <Link href="/builder" className="mt-6">
          <Button variant="secondary">
            Build a product <ArrowUpRight size={15} />
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {entries.map((entry) => {
        const { icon: Icon, tone, label } = statusConfig[entry.status];
        return (
          <li key={entry.hash} className="flex flex-wrap items-center gap-4 rounded-xl border border-white/10 bg-black/25 p-4">
            <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/[0.05]", tone)}>
              {entry.kind === "publish" ? <Rocket size={17} /> : <GitFork size={17} />}
            </span>

            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-center gap-2 font-medium">
                {entry.kind === "publish" ? "Published" : "Cloned"} {entry.productName}
                <Badge tone="mint">{entry.ticker}</Badge>
              </p>
              <p className="mt-1 text-xs text-zinc-500">{new Date(entry.timestamp).toLocaleString()}</p>
            </div>

            <span className={cn("flex items-center gap-1.5 text-xs font-medium", tone)}>
              <Icon size={13} /> {label}
            </span>

            <div className="flex flex-wrap items-center gap-2">
              {entry.contractAddress ? (
                <a
                  href={explorerAddressUrl(entry.contractAddress)}
                  target="_blank"
                  rel="noreferrer noopener"
                  title="The record contract this transaction created"
                  className="flex items-center gap-1.5 rounded-lg border border-mint/25 bg-mint/[0.07] px-3 py-2 font-mono text-xs text-mint transition hover:border-mint/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint"
                >
                  record {entry.contractAddress.slice(0, 8)}… <ExternalLink size={11} />
                </a>
              ) : null}
              <a
                href={explorerTxUrl(entry.hash)}
                target="_blank"
                rel="noreferrer noopener"
                title="View this transaction on the Coston2 explorer"
                className="flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-2 font-mono text-xs text-zinc-400 transition hover:border-mint/40 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint"
              >
                {entry.hash.slice(0, 10)}… <ExternalLink size={11} />
              </a>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
