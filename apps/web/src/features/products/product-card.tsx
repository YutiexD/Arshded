import { ArrowUpRight, Copy, GitFork, Heart } from "lucide-react";
import type { AssetProduct } from "@flare-forge/shared";
import { fAssets } from "@flare-forge/shared";
import { compact, money } from "@/lib/format";
import { Button } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";

export function ProductCard({ product }: { product: AssetProduct }) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.24em] text-zinc-500">{product.category}</p>
          <h3 className="mt-2 text-xl font-semibold">{product.name}</h3>
          <p className="mt-1 text-sm text-zinc-400">by {product.creator}</p>
        </div>
        <span className="rounded-md border border-white/10 px-2 py-1 text-xs text-zinc-300">{product.risk}</span>
      </div>
      <p className="mt-4 line-clamp-2 text-sm leading-6 text-zinc-300">{product.description}</p>
      <div className="mt-5 flex h-2 overflow-hidden rounded-full bg-white/10">
        {product.allocations.map((allocation) => {
          const asset = fAssets.find((item) => item.symbol === allocation.asset);
          return <span key={allocation.asset} style={{ width: `${allocation.percent}%`, backgroundColor: asset?.color }} />;
        })}
      </div>
      <div className="mt-5 grid grid-cols-3 gap-3 text-sm">
        <Metric label="TVL" value={money(product.tvl)} />
        <Metric label="Perf." value={`${product.performance > 0 ? "+" : ""}${product.performance}%`} accent />
        <Metric label="Clones" value={compact(product.clones)} />
      </div>
      <div className="mt-5 flex items-center gap-2">
        <Button className="flex-1">
          <Copy size={16} /> Clone
        </Button>
        <Button variant="secondary" title="Open product">
          <ArrowUpRight size={16} />
        </Button>
        <Button variant="ghost" title="Favorite">
          <Heart size={16} /> {compact(product.favoriteCount)}
        </Button>
      </div>
      <div className="mt-4 flex items-center gap-2 text-xs text-zinc-500">
        <GitFork size={14} /> {product.forks} forks from version {product.version}
      </div>
    </Card>
  );
}

function Metric({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="rounded-md border border-white/10 bg-black/20 p-3">
      <p className="text-xs text-zinc-500">{label}</p>
      <p className={accent ? "mt-1 font-semibold text-mint" : "mt-1 font-semibold text-white"}>{value}</p>
    </div>
  );
}
