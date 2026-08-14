"use client";

import { ArrowUpRight, Copy, GitFork, Heart } from "lucide-react";
import { fAssets, type AssetProduct } from "@flare-forge/shared";
import { useProductStore } from "./use-product-store";
import { useOnChainAction } from "@/features/wallet/use-onchain-action";
import { useWallet } from "@/features/wallet/use-wallet";
import { compact, money, percent, shortAddress } from "@/lib/format";
import { cn } from "@/lib/utils";
import { RiskBadge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";
import { toast } from "@/shared/components/ui/toast";

export function ProductCard({ product }: { product: AssetProduct }) {
  const { favorites, toggleFavorite, openProduct, buildClone, registerClone } = useProductStore();
  const address = useWallet((state) => state.address);
  const { run, pending } = useOnChainAction();
  const isFavorite = favorites.includes(product.id);

  async function handleClone() {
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
    }
  }

  function handleFavorite() {
    const nowFavorite = toggleFavorite(product.id);
    toast.info(nowFavorite ? "Added to favorites" : "Removed from favorites", product.name);
  }

  const creator = product.creator.startsWith("0x") ? shortAddress(product.creator) : product.creator;

  return (
    <Card interactive className="flex flex-col p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">{product.category}</p>
          <h3 className="mt-2 truncate text-xl font-semibold">{product.name}</h3>
          <p className="mt-1 truncate text-sm text-zinc-400">by {creator}</p>
        </div>
        <RiskBadge risk={product.risk} />
      </div>

      <p className="mt-4 line-clamp-2 text-sm leading-6 text-zinc-300">{product.description}</p>

      <div className="mt-5 flex h-2 overflow-hidden rounded-full bg-white/10">
        {product.allocations.map((allocation) => (
          <span
            key={allocation.asset}
            style={{
              width: `${allocation.percent}%`,
              backgroundColor: fAssets.find((item) => item.symbol === allocation.asset)?.color
            }}
            title={`${allocation.asset} ${allocation.percent}%`}
          />
        ))}
      </div>

      <div className="mt-5 grid grid-cols-3 gap-3 text-sm">
        <Metric label="TVL" value={money(product.tvl)} />
        <Metric label="Perf." value={percent(product.performance)} tone={product.performance >= 0 ? "mint" : "rose"} />
        <Metric label="Clones" value={compact(product.clones)} />
      </div>

      <div className="mt-5 flex items-center gap-2">
        <Button className="flex-1" loading={pending} onClick={() => void handleClone()}>
          {!pending ? <Copy size={16} /> : null} {pending ? "Signing" : "Clone"}
        </Button>
        <Button variant="secondary" size="icon" onClick={() => openProduct(product.id)} aria-label={`Open ${product.name}`} title="Open product">
          <ArrowUpRight size={16} />
        </Button>
        <Button
          variant="ghost"
          onClick={handleFavorite}
          aria-pressed={isFavorite}
          aria-label={isFavorite ? `Unfavorite ${product.name}` : `Favorite ${product.name}`}
          title={isFavorite ? "Remove from favorites" : "Add to favorites"}
          className={cn(isFavorite && "text-rose-400 hover:text-rose-300")}
        >
          <Heart size={16} className={cn(isFavorite && "fill-current")} /> {compact(product.favoriteCount)}
        </Button>
      </div>

      <div className="mt-4 flex items-center gap-2 text-xs text-zinc-500">
        <GitFork size={14} /> {product.forks} forks from version {product.version}
      </div>
    </Card>
  );
}

function Metric({ label, value, tone = "white" }: { label: string; value: string; tone?: "white" | "mint" | "rose" }) {
  const tones = { white: "text-white", mint: "text-mint", rose: "text-rose-400" };
  return (
    <div className="rounded-md border border-white/10 bg-black/20 p-3">
      <p className="text-xs text-zinc-500">{label}</p>
      <p className={cn("mt-1 truncate font-semibold", tones[tone])}>{value}</p>
    </div>
  );
}
