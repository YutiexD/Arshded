"use client";

import { useMemo, useState } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Bell, GitFork, Heart, Rocket, TrendingUp } from "lucide-react";
import { allProducts, displayProduct, useProductStore } from "@/features/products/use-product-store";
import { compact, money, percent } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Card } from "@/shared/components/ui/card";
import { SectionHeading } from "@/shared/components/section-heading";

const seriesByRange: Record<string, Array<{ label: string; value: number }>> = {
  "7D": [
    { label: "Mon", value: 146 },
    { label: "Tue", value: 148 },
    { label: "Wed", value: 145 },
    { label: "Thu", value: 150 },
    { label: "Fri", value: 149 },
    { label: "Sat", value: 151 },
    { label: "Sun", value: 152 }
  ],
  "3M": [
    { label: "May", value: 126 },
    { label: "Jun", value: 141 },
    { label: "Jul", value: 152 }
  ],
  "7M": [
    { label: "Jan", value: 100 },
    { label: "Feb", value: 108 },
    { label: "Mar", value: 104 },
    { label: "Apr", value: 119 },
    { label: "May", value: 126 },
    { label: "Jun", value: 141 },
    { label: "Jul", value: 152 }
  ]
};

const ranges = Object.keys(seriesByRange);

const activity = [
  { icon: GitFork, text: "AI Growth Basket cloned by 0x9a…31", time: "2m ago", tone: "text-flare" },
  { icon: TrendingUp, text: "Stable Yield Core rebalanced", time: "18m ago", tone: "text-mint" },
  { icon: Rocket, text: "Meme Momentum Index published v0.9.8", time: "1h ago", tone: "text-amber" },
  { icon: Heart, text: "Treasury DAO favorited Cross-chain Reserve", time: "3h ago", tone: "text-rose-400" }
];

export function Dashboard() {
  const store = useProductStore();
  const products = allProducts(store).map((product) => displayProduct(product, store));
  const favorites = store.favorites;
  const [range, setRange] = useState("7M");

  const series = seriesByRange[range];
  const totals = useMemo(
    () => ({
      tvl: products.reduce((sum, product) => sum + product.tvl, 0),
      clones: products.reduce((sum, product) => sum + product.clones, 0),
      avgPerformance: products.length > 0 ? products.reduce((sum, product) => sum + product.performance, 0) / products.length : 0
    }),
    [products]
  );

  const change = ((series[series.length - 1].value - series[0].value) / series[0].value) * 100;

  return (
    <section id="dashboard" className="mx-auto max-w-7xl px-5 py-16 sm:py-20">
      <SectionHeading
        eyebrow="Dashboard"
        title="Operate every product from one forge."
        description="Portfolio value, published products, and clone activity update as you build and publish."
      />

      <div className="mt-10 grid gap-5 lg:grid-cols-[1fr_400px]">
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="Portfolio value" value={money(totals.tvl)} />
            <Stat label="Published products" value={String(products.length)} />
            <Stat label="Total clones" value={compact(totals.clones)} />
            <Stat label="Favorited" value={String(favorites.length)} />
          </div>

          <Card className="p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-semibold">Portfolio performance</h3>
                <p className="mt-1 text-sm text-zinc-500">
                  Average product return {percent(totals.avgPerformance)}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className={cn("text-sm font-semibold", change >= 0 ? "text-mint" : "text-rose-400")}>{percent(change)}</span>
                <div className="flex gap-1 rounded-lg border border-white/10 p-1" role="group" aria-label="Chart range">
                  {ranges.map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setRange(option)}
                      aria-pressed={range === option}
                      className={cn(
                        "rounded-md px-2.5 py-1 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint",
                        range === option ? "bg-white text-black" : "text-zinc-400 hover:text-white"
                      )}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={series} margin={{ top: 4, right: 8, bottom: 0, left: -18 }}>
                  <defs>
                    <linearGradient id="perf" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="5%" stopColor="#2dd4bf" stopOpacity={0.55} />
                      <stop offset="95%" stopColor="#2dd4bf" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                  <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: "#71717a", fontSize: 12 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: "#71717a", fontSize: 12 }} width={48} domain={["dataMin - 6", "dataMax + 6"]} />
                  <Tooltip
                    cursor={{ stroke: "rgba(255,255,255,0.2)" }}
                    formatter={(value: number) => [`${value}`, "Index"]}
                    contentStyle={{ background: "#0d0d12", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 10 }}
                    itemStyle={{ color: "#2dd4bf" }}
                    labelStyle={{ color: "#a1a1aa" }}
                  />
                  <Area type="monotone" dataKey="value" stroke="#2dd4bf" fill="url(#perf)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        <Card className="h-fit p-5">
          <div className="flex items-center gap-3">
            <Bell className="text-amber" size={19} />
            <h3 className="font-semibold">Recent activity</h3>
          </div>
          <ul className="mt-5 space-y-3">
            {activity.map((item) => (
              <li key={item.text} className="flex items-start gap-3 rounded-lg border border-white/10 bg-black/25 p-4">
                <item.icon size={16} className={cn("mt-0.5 shrink-0", item.tone)} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm leading-6 text-zinc-300">{item.text}</p>
                  <p className="mt-0.5 text-xs text-zinc-600">{item.time}</p>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <Card className="p-4">
      <p className="text-xs uppercase tracking-wide text-zinc-500">{label}</p>
      <p className="mt-2 truncate text-2xl font-semibold tabular-nums">{value}</p>
    </Card>
  );
}
