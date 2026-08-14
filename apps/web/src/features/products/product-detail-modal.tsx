"use client";

import { useState } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { Copy, ExternalLink, GitFork, Heart, Zap } from "lucide-react";
import { explorerTxUrl, fAssets } from "@flare-forge/shared";
import { allProducts, displayProduct, useProductStore } from "./use-product-store";
import { useWallet } from "@/features/wallet/use-wallet";
import { useOnChainAction } from "@/features/wallet/use-onchain-action";
import { compact, formatDate, money, percent, sentenceCase, shortAddress } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Badge, RiskBadge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Modal } from "@/shared/components/ui/modal";
import { toast } from "@/shared/components/ui/toast";

const tabs = ["Composition", "Rules", "Automation", "Details"] as const;
type Tab = (typeof tabs)[number];

export function ProductDetailModal() {
  const store = useProductStore();
  const { openProductId, openProduct, favorites, toggleFavorite, buildClone, registerClone } = store;
  const address = useWallet((state) => state.address);
  const { run, pending } = useOnChainAction();
  const [tab, setTab] = useState<Tab>("Composition");

  const found = allProducts(store).find((item) => item.id === openProductId) ?? null;
  const product = found ? displayProduct(found, store) : null;
  const isFavorite = product ? favorites.includes(product.id) : false;

  async function handleClone() {
    if (!product) return;

    const hash = await run({
      kind: "clone",
      payload: `FlareForge:clone:${product.ticker}:${product.id}`,
      productId: product.id,
      productName: product.name,
      ticker: product.ticker
    });
    if (!hash || !address) return;

    const clone = buildClone(product.id, address, hash);
    if (clone) {
      registerClone(clone);
      toast.success("Product cloned", `Credit stays with ${product.creator}. Find it under Account.`);
      openProduct(clone.id);
      setTab("Composition");
    }
  }

  const chartData =
    product?.allocations.map((allocation) => ({
      name: allocation.asset,
      value: allocation.percent,
      color: fAssets.find((asset) => asset.symbol === allocation.asset)?.color ?? "#ffffff"
    })) ?? [];

  return (
    <Modal
      open={product !== null}
      onClose={() => openProduct(null)}
      title={product?.name ?? ""}
      description={product ? `${product.ticker} · by ${formatCreator(product.creator)} · v${product.version}` : undefined}
      className="max-w-3xl"
      footer={
        product ? (
          <div className="flex flex-wrap items-center gap-2">
            <Button loading={pending} onClick={() => void handleClone()}>
              {!pending ? <Copy size={16} /> : null} {pending ? "Signing" : "Clone this product"}
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                const nowFavorite = toggleFavorite(product.id);
                toast.info(nowFavorite ? "Added to favorites" : "Removed from favorites", product.name);
              }}
              aria-pressed={isFavorite}
              className={cn(isFavorite && "text-rose-300")}
            >
              <Heart size={16} className={cn(isFavorite && "fill-current")} />
              {compact(product.favoriteCount)}
            </Button>
            <span className="ml-auto flex items-center gap-1.5 text-xs text-zinc-500">
              <GitFork size={13} /> {product.forks} forks
            </span>
          </div>
        ) : null
      }
    >
      {product ? (
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="mint">{product.ticker}</Badge>
            <Badge>{product.category}</Badge>
            <RiskBadge risk={product.risk} />
            <Badge tone={product.performance >= 0 ? "mint" : "rose"}>{percent(product.performance)} return</Badge>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label="TVL" value={money(product.tvl)} />
            <Stat label="Clones" value={compact(product.clones)} />
            <Stat label="Favorites" value={compact(product.favoriteCount)} />
            <Stat label="Published" value={formatDate(product.publishedAt)} />
          </div>

          <div role="tablist" aria-label="Product sections" className="mt-6 flex flex-wrap gap-1 border-b border-white/10">
            {tabs.map((item) => (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={tab === item}
                onClick={() => setTab(item)}
                className={cn(
                  "-mb-px border-b-2 px-4 py-2.5 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint",
                  tab === item ? "border-mint text-white" : "border-transparent text-zinc-500 hover:text-zinc-300"
                )}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="pt-5">
            {tab === "Composition" ? (
              <div className="grid gap-5 sm:grid-cols-[220px_1fr]">
                <div className="h-[220px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={chartData} innerRadius={54} outerRadius={92} dataKey="value" stroke="none" paddingAngle={2}>
                        {chartData.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value: number, name: string) => [`${value}%`, name]}
                        contentStyle={{ background: "#0d0d12", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 10 }}
                        itemStyle={{ color: "#f8fafc" }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-2.5">
                  {product.allocations.map((allocation) => {
                    const asset = fAssets.find((item) => item.symbol === allocation.asset);
                    return (
                      <div key={allocation.asset} className="rounded-lg border border-white/10 bg-black/25 p-3">
                        <div className="flex items-center justify-between text-sm">
                          <span className="flex items-center gap-2 font-medium">
                            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: asset?.color }} />
                            {allocation.asset}
                            <span className="text-xs font-normal text-zinc-500">{asset?.name}</span>
                          </span>
                          <span className="font-semibold">{allocation.percent}%</span>
                        </div>
                        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                          <div className="h-full rounded-full" style={{ width: `${allocation.percent}%`, backgroundColor: asset?.color }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {tab === "Rules" ? (
              <ItemList
                items={product.rules.map((rule) => ({
                  id: rule.id,
                  title: rule.label,
                  badge: rule.kind.replace(/_/g, " "),
                  body: `${rule.condition} → ${rule.action}`
                }))}
                empty="This product has no programmable rules."
              />
            ) : null}

            {tab === "Automation" ? (
              <ItemList
                items={product.automations.map((item) => ({
                  id: item.id,
                  // Trigger names are constants; render them as a readable phrase.
                  title: sentenceCase(item.trigger),
                  badge: item.source,
                  body: `${item.threshold} → ${item.action}`
                }))}
                empty="This product has no automation hooks."
              />
            ) : null}

            {tab === "Details" ? (
              <div className="space-y-4">
                <p className="text-sm leading-7 text-zinc-300">{product.description}</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <DetailRow label="Product ID" value={product.id} />
                  <DetailRow label="Version" value={product.version} />
                  <DetailRow label="Creator" value={formatCreator(product.creator)} />
                  <DetailRow label="Published" value={formatDate(product.publishedAt)} />
                </div>
                {product.txHash ? (
                  <a
                    href={explorerTxUrl(product.txHash)}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-black/25 p-3 transition hover:border-mint/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint"
                  >
                    <span>
                      <span className="block text-xs text-zinc-500">Coston2 transaction</span>
                      <span className="mt-1 block truncate font-mono text-sm text-zinc-200">{product.txHash.slice(0, 26)}…</span>
                    </span>
                    <ExternalLink size={14} className="shrink-0 text-zinc-500" />
                  </a>
                ) : null}
                <div className="flex items-start gap-3 rounded-lg border border-mint/25 bg-mint/[0.07] p-4 text-sm text-mint">
                  <Zap size={16} className="mt-0.5 shrink-0" />
                  <span>Valuation resolves through the FTSO-compatible price feed interface. Event automation routes through the trusted event connector.</span>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </Modal>
  );
}

function formatCreator(creator: string) {
  return creator.startsWith("0x") ? shortAddress(creator) : creator;
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-white/10 bg-black/25 p-3">
      <p className="text-xs text-zinc-500">{label}</p>
      <p className="mt-1.5 truncate text-base font-semibold">{value}</p>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-white/10 bg-black/25 p-3">
      <p className="text-xs text-zinc-500">{label}</p>
      <p className="mt-1 truncate font-mono text-sm text-zinc-200">{value}</p>
    </div>
  );
}

function ItemList({ items, empty }: { items: Array<{ id: string; title: string; badge: string; body: string }>; empty: string }) {
  if (items.length === 0) {
    return <p className="py-10 text-center text-sm text-zinc-500">{empty}</p>;
  }

  return (
    <div className="space-y-3">
      {items.map((item) => (
        <div key={item.id} className="rounded-lg border border-white/10 bg-black/25 p-4">
          <div className="flex items-center justify-between gap-3">
            {/* Rule labels are author-written and must render verbatim. */}
            <h4 className="font-medium text-white">{item.title}</h4>
            <Badge>{item.badge}</Badge>
          </div>
          <p className="mt-2 text-sm text-zinc-400">{item.body}</p>
        </div>
      ))}
    </div>
  );
}
