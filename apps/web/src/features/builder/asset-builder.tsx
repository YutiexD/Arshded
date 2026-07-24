"use client";

import { motion } from "framer-motion";
import { Check, Rocket, WandSparkles } from "lucide-react";
import { Pie, PieChart, ResponsiveContainer, Cell, Tooltip } from "recharts";
import { categories, fAssets, riskLevels } from "@flare-forge/shared";
import { useBuilderStore } from "./use-builder-store";
import { Button } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";

const steps = ["Info", "Assets", "Allocation", "Rules", "Automation", "Preview", "Publish"];

export function AssetBuilder() {
  const state = useBuilderStore();
  const total = state.allocations.reduce((sum, item) => sum + item.percent, 0);
  const chartData = state.allocations.map((allocation) => ({
    name: allocation.asset,
    value: allocation.percent,
    color: fAssets.find((asset) => asset.symbol === allocation.asset)?.color ?? "#fff"
  }));

  return (
    <section id="builder" className="mx-auto max-w-7xl px-5 py-20">
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-mint">Visual asset builder</p>
          <h2 className="mt-3 text-4xl font-semibold">Create a product without Solidity.</h2>
        </div>
        <Button variant="secondary">
          <WandSparkles size={16} /> Generate with AI
        </Button>
      </div>

      <div className="grid gap-5 lg:grid-cols-[280px_1fr_360px]">
        <Card className="p-4">
          <div className="space-y-2">
            {steps.map((label, index) => (
              <button
                key={label}
                onClick={() => state.setStep(index + 1)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm transition ${
                  state.step === index + 1 ? "bg-white text-black" : "text-zinc-400 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-md border border-current text-xs">{index + 1}</span>
                {label}
              </button>
            ))}
          </div>
        </Card>

        <Card className="min-h-[520px] p-6">
          <motion.div key={state.step} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
            {state.step === 1 && (
              <div className="grid gap-4">
                <BuilderInput label="Product name" value={state.name} onChange={(name) => state.update({ name })} />
                <BuilderInput label="Ticker" value={state.ticker} onChange={(ticker) => state.update({ ticker: ticker.toUpperCase() })} />
                <label className="grid gap-2 text-sm text-zinc-400">
                  Description
                  <textarea
                    value={state.description}
                    onChange={(event) => state.update({ description: event.target.value })}
                    className="min-h-32 rounded-lg border border-white/10 bg-black/30 p-3 text-white outline-none focus:border-mint"
                  />
                </label>
                <div className="grid gap-4 md:grid-cols-2">
                  <Select label="Category" value={state.category} options={categories} onChange={(category) => state.update({ category })} />
                  <Select label="Risk" value={state.risk} options={riskLevels} onChange={(risk) => state.update({ risk })} />
                </div>
              </div>
            )}

            {state.step === 2 && (
              <div className="grid gap-3 md:grid-cols-2">
                {fAssets.map((asset) => (
                  <div key={asset.symbol} className="rounded-lg border border-white/10 bg-black/25 p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold">{asset.symbol}</h3>
                        <p className="text-sm text-zinc-400">{asset.name}</p>
                      </div>
                      <span className="h-3 w-3 rounded-full" style={{ backgroundColor: asset.color }} />
                    </div>
                    <p className="mt-4 text-sm text-zinc-500">{asset.chain} interoperable exposure</p>
                  </div>
                ))}
              </div>
            )}

            {state.step === 3 && (
              <div className="grid gap-6 md:grid-cols-[1fr_260px]">
                <div className="space-y-4">
                  {state.allocations.map((allocation, index) => (
                    <label key={allocation.asset} className="grid gap-2 text-sm text-zinc-400">
                      {allocation.asset} allocation
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={allocation.percent}
                        onChange={(event) => {
                          const allocations = [...state.allocations];
                          allocations[index] = { ...allocation, percent: Number(event.target.value) };
                          state.update({ allocations });
                        }}
                      />
                      <span className="text-white">{allocation.percent}%</span>
                    </label>
                  ))}
                  <p className={total === 100 ? "text-sm text-mint" : "text-sm text-amber"}>Total allocation: {total}%</p>
                </div>
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie data={chartData} innerRadius={64} outerRadius={104} dataKey="value">
                      {chartData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ background: "#0d0d12", border: "1px solid rgba(255,255,255,0.12)" }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}

            {state.step === 4 && <RuleList title="Programmable rules" items={state.rules.map((rule) => `${rule.label}: ${rule.condition} -> ${rule.action}`)} />}
            {state.step === 5 && <RuleList title="Event automation" items={state.automations.map((rule) => `${rule.source} ${rule.trigger}: ${rule.threshold} -> ${rule.action}`)} />}
            {state.step === 6 && <Preview total={total} />}
            {state.step === 7 && (
              <div className="flex min-h-[420px] flex-col items-center justify-center text-center">
                <Rocket className="text-mint" size={44} />
                <h3 className="mt-5 text-3xl font-semibold">Ready to publish {state.ticker}</h3>
                <p className="mt-3 max-w-xl text-zinc-400">Metadata will be prepared for IPFS, contract parameters will be sent to the factory, and the product will appear in the marketplace.</p>
                <Button className="mt-6">Deploy Asset Product</Button>
              </div>
            )}
          </motion.div>
        </Card>

        <Card className="p-5">
          <p className="text-sm uppercase tracking-[0.24em] text-zinc-500">Live preview</p>
          <h3 className="mt-3 text-2xl font-semibold">{state.name}</h3>
          <p className="mt-1 text-sm text-zinc-400">{state.ticker} / {state.category} / {state.risk}</p>
          <p className="mt-5 text-sm leading-6 text-zinc-300">{state.description}</p>
          <div className="mt-6 space-y-3">
            {state.allocations.map((allocation) => (
              <div key={allocation.asset}>
                <div className="mb-1 flex justify-between text-sm">
                  <span>{allocation.asset}</span>
                  <span>{allocation.percent}%</span>
                </div>
                <div className="h-2 rounded-full bg-white/10">
                  <div className="h-2 rounded-full bg-mint" style={{ width: `${allocation.percent}%` }} />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 rounded-lg border border-mint/30 bg-mint/10 p-4 text-sm text-mint">
            <Check size={16} className="mb-2" /> Flare-ready: FAssets, FTSO valuation interface, FDC event hooks.
          </div>
        </Card>
      </div>
    </section>
  );
}

function BuilderInput({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="grid gap-2 text-sm text-zinc-400">
      {label}
      <input value={value} onChange={(event) => onChange(event.target.value)} className="rounded-lg border border-white/10 bg-black/30 p-3 text-white outline-none focus:border-mint" />
    </label>
  );
}

function Select<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: readonly T[]; onChange: (value: T) => void }) {
  return (
    <label className="grid gap-2 text-sm text-zinc-400">
      {label}
      <select value={value} onChange={(event) => onChange(event.target.value as T)} className="rounded-lg border border-white/10 bg-black/80 p-3 text-white outline-none focus:border-mint">
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    </label>
  );
}

function RuleList({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h3 className="text-2xl font-semibold">{title}</h3>
      <div className="mt-5 space-y-3">
        {items.map((item) => (
          <div key={item} className="rounded-lg border border-white/10 bg-black/25 p-4 text-sm text-zinc-300">{item}</div>
        ))}
      </div>
      <Button variant="secondary" className="mt-5">Add rule</Button>
    </div>
  );
}

function Preview({ total }: { total: number }) {
  const state = useBuilderStore();
  return (
    <div>
      <h3 className="text-2xl font-semibold">Simulation summary</h3>
      <div className="mt-5 grid gap-4 md:grid-cols-3">
        <div className="rounded-lg border border-white/10 bg-black/25 p-4"><p className="text-zinc-500">Allocation</p><p className="mt-2 text-2xl">{total}%</p></div>
        <div className="rounded-lg border border-white/10 bg-black/25 p-4"><p className="text-zinc-500">Risk</p><p className="mt-2 text-2xl">{state.risk}</p></div>
        <div className="rounded-lg border border-white/10 bg-black/25 p-4"><p className="text-zinc-500">Rules</p><p className="mt-2 text-2xl">{state.rules.length + state.automations.length}</p></div>
      </div>
      <p className="mt-6 leading-7 text-zinc-300">Expected behavior: rebalance monthly, maintain stablecoin reserve, react to allocation drift, and preserve event compatibility for future FDC triggers.</p>
    </div>
  );
}
