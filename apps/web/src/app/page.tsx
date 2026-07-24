"use client";

import { ArrowRight, Bell, Bot, ChartNoAxesCombined, GitFork, LayoutDashboard, Search, ShieldCheck, Sparkles, WalletCards } from "lucide-react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { AssetBuilder } from "@/features/builder/asset-builder";
import { ProductCard } from "@/features/products/product-card";
import { compact, money } from "@/lib/format";
import { Button } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";
import { mockProducts } from "@flare-forge/shared";

const performance = [
  { month: "Jan", value: 100 },
  { month: "Feb", value: 108 },
  { month: "Mar", value: 104 },
  { month: "Apr", value: 119 },
  { month: "May", value: 126 },
  { month: "Jun", value: 141 },
  { month: "Jul", value: 152 }
];

const features = [
  { icon: LayoutDashboard, title: "Visual product studio", text: "Configure FAssets, allocations, rules, metadata, and risk without writing contracts." },
  { icon: ChartNoAxesCombined, title: "Live valuation", text: "Mocked FTSO-compatible pricing keeps valuation isolated behind replaceable services." },
  { icon: GitFork, title: "Cloneable strategies", text: "Fork published products, preserve creator credit, and republish improvements." },
  { icon: ShieldCheck, title: "Automation-ready", text: "Rules are structured for internal events today and trusted FDC events later." }
];

const activity = ["AI Growth Basket cloned by 0x9a...31", "Stable Yield Core rebalanced", "Meme Momentum Index published v0.9.8", "Treasury DAO favorited Cross-chain Reserve"];

export default function HomePage() {
  const portfolioValue = mockProducts.reduce((sum, product) => sum + product.tvl, 0);

  return (
    <main>
      <Hero />
      <section className="mx-auto grid max-w-7xl gap-4 px-5 py-10 md:grid-cols-4">
        {features.map((feature) => (
          <Card key={feature.title} className="p-5">
            <feature.icon className="text-mint" size={22} />
            <h3 className="mt-5 font-semibold">{feature.title}</h3>
            <p className="mt-2 text-sm leading-6 text-zinc-400">{feature.text}</p>
          </Card>
        ))}
      </section>

      <section id="dashboard" className="mx-auto grid max-w-7xl gap-5 px-5 py-16 lg:grid-cols-[1fr_420px]">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-mint">Dashboard</p>
          <h2 className="mt-3 text-4xl font-semibold">Operate every product from one forge.</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <Stat label="Portfolio value" value={money(portfolioValue)} />
            <Stat label="Published products" value={String(mockProducts.length)} />
            <Stat label="Total clones" value={compact(mockProducts.reduce((sum, item) => sum + item.clones, 0))} />
          </div>
          <Card className="mt-5 h-72 p-5">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Portfolio performance</h3>
              <span className="text-sm text-mint">+52.0%</span>
            </div>
            <div className="mt-4 h-56">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={performance}>
                  <defs>
                    <linearGradient id="perf" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="5%" stopColor="#2dd4bf" stopOpacity={0.7} />
                      <stop offset="95%" stopColor="#2dd4bf" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#71717a", fontSize: 12 }} />
                  <Tooltip contentStyle={{ background: "#0d0d12", border: "1px solid rgba(255,255,255,0.12)" }} />
                  <Area type="monotone" dataKey="value" stroke="#2dd4bf" fill="url(#perf)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <Bell className="text-amber" size={20} />
            <h3 className="font-semibold">Recent activity</h3>
          </div>
          <div className="mt-5 space-y-3">
            {activity.map((item) => (
              <div key={item} className="rounded-lg border border-white/10 bg-black/25 p-4 text-sm text-zinc-300">{item}</div>
            ))}
          </div>
        </Card>
      </section>

      <section id="marketplace" className="mx-auto max-w-7xl px-5 py-16">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-mint">Marketplace</p>
            <h2 className="mt-3 text-4xl font-semibold">Browse published Asset Products.</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {["Trending", "AI", "Treasury", "Yield", "Newest"].map((filter) => (
              <Button key={filter} variant="secondary">{filter}</Button>
            ))}
          </div>
        </div>
        <div className="mb-5 flex items-center gap-3 rounded-lg border border-white/10 bg-black/30 px-4 py-3 text-zinc-400">
          <Search size={18} />
          <span className="text-sm">Search by name, category, creator, asset, or risk</span>
        </div>
        <div className="grid gap-5 lg:grid-cols-3">
          {mockProducts.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      </section>

      <AssetBuilder />
      <AiBuilder />
      <DetailsAndProfile />
      <Faq />
    </main>
  );
}

function Hero() {
  return (
    <section className="relative min-h-[92vh] overflow-hidden px-5">
      <div className="forge-grid absolute inset-0" />
      <nav className="relative z-10 mx-auto flex max-w-7xl items-center justify-between py-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-black">
            <Sparkles size={20} />
          </div>
          <span className="text-lg font-semibold">Flare Forge</span>
        </div>
        <div className="hidden items-center gap-6 text-sm text-zinc-400 md:flex">
          <a href="#dashboard">Dashboard</a>
          <a href="#marketplace">Marketplace</a>
          <a href="#builder">Builder</a>
          <a href="#faq">FAQ</a>
        </div>
        <Button variant="secondary">
          <WalletCards size={16} /> Connect
        </Button>
      </nav>
      <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-10 pt-16 lg:grid-cols-[1fr_470px]">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.28em] text-mint">The Shopify for interoperable financial products</p>
          <h1 className="mt-6 max-w-4xl text-6xl font-semibold leading-[1.02] md:text-7xl">Flare Forge</h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-zinc-300">
            Create, deploy, publish, clone, and version programmable Asset Products composed of FAssets, allocation logic, automation rules, and marketplace metadata.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button>
              Start building <ArrowRight size={16} />
            </Button>
            <Button variant="secondary">Explore marketplace</Button>
          </div>
        </div>
        <Card className="p-5">
          <div className="rounded-lg border border-white/10 bg-black/30 p-5">
            <p className="text-sm text-zinc-500">Featured product</p>
            <h2 className="mt-2 text-2xl font-semibold">AI Growth Basket</h2>
            <p className="mt-3 text-sm leading-6 text-zinc-400">Medium-risk cross-chain exposure with stable reserves and automation-ready guardrails.</p>
            <div className="mt-6 grid grid-cols-3 gap-3">
              <Stat label="TVL" value="$1.4M" />
              <Stat label="Return" value="+18.7%" />
              <Stat label="Forks" value="128" />
            </div>
          </div>
          <div className="mt-4 grid gap-3">
            {["FETH 42%", "FBTC 28%", "FXRP 15%", "USDC 15%"].map((item) => (
              <div key={item} className="rounded-lg border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-zinc-300">{item}</div>
            ))}
          </div>
        </Card>
      </div>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-white/10 bg-black/25 p-4">
      <p className="text-xs text-zinc-500">{label}</p>
      <p className="mt-2 text-xl font-semibold">{value}</p>
    </div>
  );
}

function AiBuilder() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-16">
      <Card className="grid gap-6 p-6 lg:grid-cols-[360px_1fr]">
        <div>
          <Bot className="text-mint" size={28} />
          <h2 className="mt-4 text-3xl font-semibold">AI Builder</h2>
          <p className="mt-3 leading-7 text-zinc-400">Natural language requests become suggested assets, allocations, rules, names, and risk profiles.</p>
        </div>
        <div className="rounded-lg border border-white/10 bg-black/30 p-5">
          <p className="text-zinc-400">"Build a medium-risk AI portfolio with monthly rebalancing."</p>
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            {["FETH 35%", "FBTC 30%", "FXRP 20%", "USDC 15%", "Monthly rebalance", "Drift trigger above 10%"].map((item) => (
              <div key={item} className="rounded-md bg-white/10 px-3 py-2 text-sm">{item}</div>
            ))}
          </div>
        </div>
      </Card>
    </section>
  );
}

function DetailsAndProfile() {
  return (
    <section className="mx-auto grid max-w-7xl gap-5 px-5 py-16 lg:grid-cols-2">
      <Card className="p-6">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-mint">Product details</p>
        <h2 className="mt-3 text-3xl font-semibold">Versioned, investable, and cloneable.</h2>
        <div className="mt-6 grid gap-3">
          {["Composition and allocation", "Rules and automation", "Performance and simulations", "Version history", "Comments and favorites"].map((item) => (
            <div key={item} className="rounded-lg border border-white/10 bg-black/25 p-4 text-zinc-300">{item}</div>
          ))}
        </div>
      </Card>
      <Card className="p-6">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-mint">Creator profile</p>
        <h2 className="mt-3 text-3xl font-semibold">Forge Labs</h2>
        <div className="mt-6 grid grid-cols-2 gap-3">
          <Stat label="Followers" value="12.4K" />
          <Stat label="Total TVL" value="$4.8M" />
          <Stat label="Products" value="18" />
          <Stat label="Forks" value="1.9K" />
        </div>
      </Card>
    </section>
  );
}

function Faq() {
  return (
    <section id="faq" className="mx-auto max-w-4xl px-5 py-20">
      <h2 className="text-center text-4xl font-semibold">FAQ</h2>
      <div className="mt-8 space-y-3">
        {[
          ["Is this live on Flare?", "The scaffold uses mock services today and keeps Flare integrations behind replaceable interfaces."],
          ["Can products be cloned?", "Yes. The data model and UI preserve original creator attribution and version lineage."],
          ["Does allocation validation exist?", "The shared Zod schema enforces a 100% allocation total before publishing."]
        ].map(([question, answer]) => (
          <Card key={question} className="p-5">
            <h3 className="font-semibold">{question}</h3>
            <p className="mt-2 text-sm leading-6 text-zinc-400">{answer}</p>
          </Card>
        ))}
      </div>
    </section>
  );
}
