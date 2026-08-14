"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, CircleAlert, ExternalLink, Plus, RotateCcw, Rocket, Scale, Split, Trash2, WandSparkles } from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import {
  categories,
  explorerTxUrl,
  fAssets,
  FLARE_TESTNET,
  riskLevels,
  type AutomationRule,
  type AutomationTrigger,
  type ProductRule,
  type RuleKind
} from "@flare-forge/shared";
import { BUILDER_STEPS, TOTAL_STEPS, selectAllocationTotal, useBuilderStore } from "./use-builder-store";
import { useProductStore } from "@/features/products/use-product-store";
import { selectWrongNetwork, useWallet } from "@/features/wallet/use-wallet";
import { useOnChainAction } from "@/features/wallet/use-onchain-action";
import { sentenceCase } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";
import { Input, Select, Textarea } from "@/shared/components/ui/field";
import { InfoTip } from "@/shared/components/ui/info-tip";
import { SectionHeading } from "@/shared/components/section-heading";
import { toast } from "@/shared/components/ui/toast";

const ruleKinds: RuleKind[] = ["MAX_ALLOCATION", "MIN_ALLOCATION", "REBALANCE", "TAKE_PROFIT", "STOP_LOSS", "STABLE_RESERVE", "MAX_VOLATILITY"];
const automationTriggers: AutomationTrigger[] = ["DRIFT_EXCEEDED", "ALLOCATION_LIMIT", "STABLECOIN_BELOW", "FTSO_PRICE_MOVE", "FDC_EVENT"];
const automationSources: AutomationRule["source"][] = ["Internal", "FTSO", "FDC"];

export function AssetBuilder() {
  const state = useBuilderStore();
  const total = selectAllocationTotal(state);

  const chartData = state.allocations
    .filter((allocation) => allocation.percent > 0)
    .map((allocation) => ({
      name: allocation.asset,
      value: allocation.percent,
      color: fAssets.find((asset) => asset.symbol === allocation.asset)?.color ?? "#ffffff"
    }));

  return (
    <section id="builder" className="mx-auto max-w-7xl px-5 py-16 sm:py-20">
      <SectionHeading
        eyebrow="Visual asset builder"
        title="Create a product without Solidity."
        description="Seven steps from an idea to a deployable Asset Product. Nothing here requires writing a contract."
        action={
          <Link href="/ai-builder">
            <Button variant="secondary">
              <WandSparkles size={16} /> Generate with AI
            </Button>
          </Link>
        }
      />

      <div className="mt-10 grid gap-5 lg:grid-cols-[240px_1fr_340px]">
        <StepRail />

        <Card className="flex min-h-[560px] flex-col p-5 sm:p-6">
          <div className="flex-1">
            {/*
              A keyed motion.div remounts on every step change and replays its
              enter animation. AnimatePresence mode="wait" is deliberately not
              used here: a stalled exit animation would leave the previous step
              rendered while the store had already advanced.
            */}
            <motion.div key={state.step} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22 }}>
              {state.step === 1 ? <InfoStep /> : null}
              {state.step === 2 ? <AssetsStep /> : null}
              {state.step === 3 ? <AllocationStep total={total} chartData={chartData} /> : null}
              {state.step === 4 ? <RulesStep /> : null}
              {state.step === 5 ? <AutomationStep /> : null}
              {state.step === 6 ? <PreviewStep total={total} /> : null}
              {state.step === 7 ? <PublishStep total={total} /> : null}
            </motion.div>
          </div>

          <div className="mt-8 flex items-center justify-between gap-3 border-t border-white/10 pt-5">
            <Button variant="ghost" onClick={state.prev} disabled={state.step === 1}>
              <ArrowLeft size={16} /> Back
            </Button>
            <span className="text-xs text-zinc-500">
              Step {state.step} of {TOTAL_STEPS}
            </span>
            <Button onClick={state.next} disabled={state.step === TOTAL_STEPS}>
              Next <ArrowRight size={16} />
            </Button>
          </div>
        </Card>

        <LivePreview total={total} />
      </div>
    </section>
  );
}

/* ------------------------------- step rail -------------------------------- */

function StepRail() {
  const { step, setStep } = useBuilderStore();

  return (
    <Card className="h-fit p-3 lg:sticky lg:top-24">
      <ol className="flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible">
        {BUILDER_STEPS.map((label, index) => {
          const stepNumber = index + 1;
          const isActive = step === stepNumber;
          const isDone = step > stepNumber;

          return (
            <li key={label} className="shrink-0 lg:shrink">
              <button
                type="button"
                onClick={() => setStep(stepNumber)}
                aria-current={isActive ? "step" : undefined}
                className={cn(
                  "flex w-full items-center gap-3 whitespace-nowrap rounded-lg px-3 py-2.5 text-left text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint",
                  isActive ? "bg-white font-semibold text-black" : isDone ? "text-mint hover:bg-white/10" : "text-zinc-400 hover:bg-white/10 hover:text-white"
                )}
              >
                <span
                  className={cn(
                    "flex h-6 w-6 shrink-0 items-center justify-center rounded-md border text-xs",
                    isActive ? "border-black/25" : isDone ? "border-mint/50 bg-mint/15" : "border-current"
                  )}
                >
                  {isDone ? <Check size={12} /> : stepNumber}
                </span>
                {label}
              </button>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}

/* ---------------------------------- steps --------------------------------- */

function StepTitle({ title, subtitle, conceptId }: { title: string; subtitle: string; conceptId?: string }) {
  return (
    <div className="mb-6">
      <h3 className="flex items-center gap-2 text-2xl font-semibold">
        {title}
        {conceptId ? <InfoTip conceptId={conceptId} /> : null}
      </h3>
      <p className="mt-1.5 text-sm text-zinc-400">{subtitle}</p>
    </div>
  );
}

function InfoStep() {
  const state = useBuilderStore();

  return (
    <div>
      <StepTitle title="Product info" subtitle="Name it, describe it, and pick where it belongs in the marketplace." />
      <div className="grid gap-5">
        <div className="grid gap-5 sm:grid-cols-[1fr_180px]">
          <Input
            label="Product name"
            value={state.name}
            error={state.errors.name}
            maxLength={80}
            hint={`${state.name.length}/80`}
            onChange={(event) => state.update({ name: event.target.value })}
          />
          <Input
            label="Ticker"
            value={state.ticker}
            error={state.errors.ticker}
            maxLength={8}
            hint="A–Z, 0–9"
            onChange={(event) => state.update({ ticker: event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "") })}
          />
        </div>
        <Textarea
          label="Description"
          value={state.description}
          error={state.errors.description}
          maxLength={1000}
          hint={`${state.description.length}/1000`}
          onChange={(event) => state.update({ description: event.target.value })}
        />
        <div className="grid gap-5 sm:grid-cols-2">
          <Select label="Category" value={state.category} options={categories} onChange={(category) => state.update({ category })} />
          <Select label="Risk" value={state.risk} options={riskLevels} onChange={(risk) => state.update({ risk })} />
        </div>
      </div>
    </div>
  );
}

function AssetsStep() {
  const { allocations, toggleAsset } = useBuilderStore();
  const selected = new Set(allocations.map((allocation) => allocation.asset));

  return (
    <div>
      <StepTitle
        title="Select FAssets"
        conceptId="fasset"
        subtitle="Each FAsset tracks a real coin from another blockchain. Pick the ones this product should hold — weights come next."
      />
      <div className="grid gap-3 sm:grid-cols-2">
        {fAssets.map((asset) => {
          const isSelected = selected.has(asset.symbol);
          return (
            <button
              key={asset.symbol}
              type="button"
              onClick={() => toggleAsset(asset.symbol)}
              aria-pressed={isSelected}
              className={cn(
                "group rounded-xl border p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint",
                isSelected ? "border-mint/50 bg-mint/[0.08]" : "border-white/10 bg-black/25 hover:border-white/25"
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h4 className="flex items-center gap-2 font-semibold">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: asset.color }} />
                    {asset.symbol}
                  </h4>
                  <p className="mt-1 text-sm text-zinc-400">{asset.name}</p>
                </div>
                <span
                  className={cn(
                    "flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition",
                    isSelected ? "border-mint bg-mint text-black" : "border-white/25 text-transparent group-hover:border-white/50"
                  )}
                  aria-hidden
                >
                  <Check size={12} strokeWidth={3} />
                </span>
              </div>
              <div className="mt-4 flex items-center justify-between text-xs">
                <span className="text-zinc-500">{asset.chain}</span>
                <span className={asset.change24h >= 0 ? "text-mint" : "text-rose-400"}>
                  {asset.change24h >= 0 ? "+" : ""}
                  {asset.change24h}% 24h
                </span>
              </div>
            </button>
          );
        })}
      </div>
      {allocations.length === 0 ? (
        <p className="mt-5 flex items-center gap-2 text-sm text-amber">
          <CircleAlert size={15} /> Select at least one asset to continue.
        </p>
      ) : (
        <p className="mt-5 text-sm text-zinc-500">
          {allocations.length} {allocations.length === 1 ? "asset" : "assets"} selected.
        </p>
      )}
    </div>
  );
}

function AllocationStep({ total, chartData }: { total: number; chartData: Array<{ name: string; value: number; color: string }> }) {
  const { allocations, setAllocation, distributeEvenly, balanceToHundred, errors } = useBuilderStore();

  if (allocations.length === 0) {
    return (
      <div>
        <StepTitle title="Set allocation" conceptId="allocation" subtitle="Assign target weights to each asset." />
        <EmptyStep message="No assets selected yet. Go back to the Assets step and pick at least one." />
      </div>
    );
  }

  return (
    <div>
      <StepTitle
        title="Set allocation"
        conceptId="allocation"
        subtitle="The share held in each asset. More stablecoin means a calmer product. Weights must total exactly 100%."
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_240px]">
        <div className="space-y-5">
          {allocations.map((allocation) => {
            const asset = fAssets.find((item) => item.symbol === allocation.asset);
            return (
              <div key={allocation.asset}>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 font-medium">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: asset?.color }} />
                    {allocation.asset}
                  </span>
                  <span className="font-semibold tabular-nums text-white">{allocation.percent}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={allocation.percent}
                  aria-label={`${allocation.asset} allocation percent`}
                  onChange={(event) => setAllocation(allocation.asset, Number(event.target.value))}
                  className="range-slider w-full"
                  style={{ ["--range-accent" as string]: asset?.color ?? "#2dd4bf" }}
                />
              </div>
            );
          })}

          <div className="flex flex-wrap items-center gap-2 border-t border-white/10 pt-5">
            <Button variant="secondary" size="sm" onClick={distributeEvenly}>
              <Split size={14} /> Distribute evenly
            </Button>
            <Button variant="secondary" size="sm" onClick={balanceToHundred} disabled={total === 100}>
              <Scale size={14} /> Balance to 100%
            </Button>
          </div>

          <div
            className={cn(
              "flex items-center gap-2 rounded-lg border px-4 py-3 text-sm",
              total === 100 ? "border-mint/30 bg-mint/10 text-mint" : "border-amber/30 bg-amber/10 text-amber"
            )}
          >
            {total === 100 ? <Check size={16} /> : <CircleAlert size={16} />}
            Total allocation: {total}%{total !== 100 ? ` — ${total > 100 ? `${total - 100}% over` : `${100 - total}% remaining`}` : ""}
          </div>

          {errors.allocations ? <p className="text-sm text-rose-400">{errors.allocations}</p> : null}
        </div>

        <div className="h-[240px]">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={chartData} innerRadius={58} outerRadius={96} dataKey="value" stroke="none" paddingAngle={2}>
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
          ) : (
            <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-white/10 text-center text-xs text-zinc-600">
              Set a weight above 0% to see the chart
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function RulesStep() {
  const { rules, addRule, removeRule } = useBuilderStore();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Omit<ProductRule, "id">>({
    kind: "REBALANCE",
    label: "",
    condition: "",
    action: ""
  });

  function submit() {
    if (!draft.label.trim() || !draft.condition.trim() || !draft.action.trim()) {
      toast.warning("Fill in every field", "A rule needs a label, a condition, and an action.");
      return;
    }
    addRule({ ...draft, label: draft.label.trim(), condition: draft.condition.trim(), action: draft.action.trim() });
    setDraft({ kind: "REBALANCE", label: "", condition: "", action: "" });
    setOpen(false);
    toast.success("Rule added");
  }

  return (
    <div>
      <StepTitle
        title="Programmable rules"
        conceptId="rebalancing"
        subtitle="Rules describe how the product looks after itself once it holds capital — when to rebalance, what to cap, when to retreat to stablecoins."
      />

      {rules.length === 0 ? (
        <EmptyStep message="No rules yet. Add one below — a rebalance cadence is a good starting point." />
      ) : (
        <div className="space-y-3">
          {rules.map((rule) => (
            <div key={rule.id} className="flex items-start justify-between gap-4 rounded-lg border border-white/10 bg-black/25 p-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="font-medium text-white">{rule.label}</h4>
                  <Badge tone="flare">{rule.kind.replace(/_/g, " ")}</Badge>
                </div>
                <p className="mt-1.5 text-sm text-zinc-400">
                  {rule.condition} → {rule.action}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Delete rule ${rule.label}`}
                onClick={() => {
                  removeRule(rule.id);
                  toast.info("Rule removed", rule.label);
                }}
                className="shrink-0 text-zinc-500 hover:text-rose-400"
              >
                <Trash2 size={15} />
              </Button>
            </div>
          ))}
        </div>
      )}

      {open ? (
        <div className="mt-5 grid gap-4 rounded-xl border border-mint/25 bg-mint/[0.04] p-4">
          <Select label="Rule kind" value={draft.kind} options={ruleKinds} onChange={(kind) => setDraft({ ...draft, kind })} />
          <Input label="Label" placeholder="Monthly rebalance" value={draft.label} onChange={(event) => setDraft({ ...draft, label: event.target.value })} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Condition" placeholder="Every 30 days" value={draft.condition} onChange={(event) => setDraft({ ...draft, condition: event.target.value })} />
            <Input label="Action" placeholder="Return to target allocation" value={draft.action} onChange={(event) => setDraft({ ...draft, action: event.target.value })} />
          </div>
          <div className="flex gap-2">
            <Button size="sm" onClick={submit}>
              <Check size={14} /> Save rule
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <Button variant="secondary" className="mt-5" onClick={() => setOpen(true)}>
          <Plus size={16} /> Add rule
        </Button>
      )}
    </div>
  );
}

function AutomationStep() {
  const { automations, addAutomation, removeAutomation } = useBuilderStore();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Omit<AutomationRule, "id">>({
    trigger: "DRIFT_EXCEEDED",
    threshold: "",
    action: "",
    source: "Internal"
  });

  function submit() {
    if (!draft.threshold.trim() || !draft.action.trim()) {
      toast.warning("Fill in every field", "An automation needs a threshold and an action.");
      return;
    }
    addAutomation({ ...draft, threshold: draft.threshold.trim(), action: draft.action.trim() });
    setDraft({ trigger: "DRIFT_EXCEEDED", threshold: "", action: "", source: "Internal" });
    setOpen(false);
    toast.success("Automation added");
  }

  return (
    <div>
      <StepTitle
        title="Event automation"
        conceptId="fdc"
        subtitle="What makes rules fire on their own. Internal triggers work today; FTSO reads live prices and FDC verifies real-world events."
      />

      {automations.length === 0 ? (
        <EmptyStep message="No automation hooks yet. Drift triggers are the most common starting point." />
      ) : (
        <div className="space-y-3">
          {automations.map((automation) => (
            <div key={automation.id} className="flex items-start justify-between gap-4 rounded-lg border border-white/10 bg-black/25 p-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="font-medium text-white">{sentenceCase(automation.trigger)}</h4>
                  <Badge tone={automation.source === "FDC" ? "amber" : automation.source === "FTSO" ? "mint" : "neutral"}>{automation.source}</Badge>
                </div>
                <p className="mt-1.5 text-sm text-zinc-400">
                  {automation.threshold} → {automation.action}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Delete automation ${automation.trigger}`}
                onClick={() => {
                  removeAutomation(automation.id);
                  toast.info("Automation removed");
                }}
                className="shrink-0 text-zinc-500 hover:text-rose-400"
              >
                <Trash2 size={15} />
              </Button>
            </div>
          ))}
        </div>
      )}

      {open ? (
        <div className="mt-5 grid gap-4 rounded-xl border border-mint/25 bg-mint/[0.04] p-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Select label="Trigger" value={draft.trigger} options={automationTriggers} onChange={(trigger) => setDraft({ ...draft, trigger })} />
            <Select label="Source" value={draft.source} options={automationSources} onChange={(source) => setDraft({ ...draft, source })} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Threshold" placeholder="10%" value={draft.threshold} onChange={(event) => setDraft({ ...draft, threshold: event.target.value })} />
            <Input label="Action" placeholder="Rebalance portfolio" value={draft.action} onChange={(event) => setDraft({ ...draft, action: event.target.value })} />
          </div>
          <div className="flex gap-2">
            <Button size="sm" onClick={submit}>
              <Check size={14} /> Save automation
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <Button variant="secondary" className="mt-5" onClick={() => setOpen(true)}>
          <Plus size={16} /> Add automation
        </Button>
      )}
    </div>
  );
}

function PreviewStep({ total }: { total: number }) {
  const state = useBuilderStore();
  const issues: string[] = [];
  if (total !== 100) issues.push(`Allocation totals ${total}%, it must total 100%`);
  if (state.name.trim().length < 3) issues.push("Product name must be at least 3 characters");
  if (state.ticker.length < 2) issues.push("Ticker must be at least 2 characters");
  if (state.description.trim().length < 20) issues.push("Description must be at least 20 characters");
  if (state.allocations.length === 0) issues.push("Select at least one asset");

  return (
    <div>
      <StepTitle title="Simulation summary" subtitle="A last look at the product before it goes to the factory." />

      <div className="grid gap-4 sm:grid-cols-3">
        <SummaryTile label="Allocation" value={`${total}%`} tone={total === 100 ? "mint" : "amber"} />
        <SummaryTile label="Risk" value={state.risk} />
        <SummaryTile label="Rules & automations" value={String(state.rules.length + state.automations.length)} />
      </div>

      <div className="mt-6 rounded-xl border border-white/10 bg-black/25 p-5">
        <h4 className="font-semibold">Expected behaviour</h4>
        <ul className="mt-3 space-y-2 text-sm leading-6 text-zinc-400">
          {state.rules.map((rule) => (
            <li key={rule.id} className="flex gap-2">
              <span className="text-mint">•</span>
              {rule.label}: {rule.condition} → {rule.action}
            </li>
          ))}
          {state.automations.map((automation) => (
            <li key={automation.id} className="flex gap-2">
              <span className="text-flare">•</span>
              {automation.source} {automation.trigger.replace(/_/g, " ").toLowerCase()} at {automation.threshold} → {automation.action}
            </li>
          ))}
          {state.rules.length + state.automations.length === 0 ? <li className="text-zinc-500">No rules or automations configured.</li> : null}
        </ul>
      </div>

      <div
        className={cn(
          "mt-6 rounded-xl border p-5",
          issues.length === 0 ? "border-mint/30 bg-mint/[0.07]" : "border-amber/30 bg-amber/[0.07]"
        )}
      >
        <h4 className={cn("flex items-center gap-2 font-semibold", issues.length === 0 ? "text-mint" : "text-amber")}>
          {issues.length === 0 ? <Check size={16} /> : <CircleAlert size={16} />}
          {issues.length === 0 ? "Ready to publish" : `${issues.length} ${issues.length === 1 ? "issue" : "issues"} to resolve`}
        </h4>
        {issues.length > 0 ? (
          <ul className="mt-3 space-y-1.5 text-sm text-amber/90">
            {issues.map((issue) => (
              <li key={issue}>• {issue}</li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-mint/80">Every validation check passed. Continue to the publish step.</p>
        )}
      </div>
    </div>
  );
}

function PublishStep({ total }: { total: number }) {
  const state = useBuilderStore();
  const [txHash, setTxHash] = useState<string | null>(null);
  const wallet = useWallet();
  const { run, pending } = useOnChainAction();
  const addProduct = useProductStore((store) => store.addProduct);
  const openProduct = useProductStore((store) => store.openProduct);
  const wrongNetwork = selectWrongNetwork(wallet);

  async function handleDeploy() {
    const errors = state.validate();
    const messages = Object.values(errors).filter(Boolean) as string[];

    if (messages.length > 0) {
      toast.error("Cannot publish yet", messages[0]);
      // Send the user to the step that owns the first failure.
      state.setStep(errors.allocations ? 3 : 1);
      return;
    }

    const id = `${state.ticker.toLowerCase()}-${Date.now().toString(36)}`;
    state.setDeployStatus("deploying");

    // Real transaction, signed by the user's own wallet on Coston2.
    const hash = await run({
      kind: "publish",
      payload: `FlareForge:publish:${state.ticker}:${id}`,
      productId: id,
      productName: state.name,
      ticker: state.ticker
    });

    if (!hash || !wallet.address) {
      state.setDeployStatus("idle");
      return;
    }

    addProduct({
      id,
      name: state.name,
      ticker: state.ticker,
      creator: wallet.address,
      description: state.description,
      category: state.category,
      risk: state.risk,
      tvl: 0,
      performance: 0,
      forks: 0,
      clones: 0,
      favoriteCount: 0,
      allocations: state.allocations,
      rules: state.rules,
      automations: state.automations,
      version: "1.0.0",
      publishedAt: new Date().toISOString().slice(0, 10),
      txHash: hash
    });

    setTxHash(hash);
    state.setDeployStatus("deployed");
    openProduct(id);
  }

  if (state.deployStatus === "deployed") {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="flex min-h-[440px] flex-col items-center justify-center text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-mint/15 text-mint ring-1 ring-mint/30">
          <Check size={32} strokeWidth={2.5} />
        </div>
        <h3 className="mt-6 text-3xl font-semibold">{state.ticker} is live on {FLARE_TESTNET.shortName}</h3>
        <p className="mt-3 max-w-md text-zinc-400">
          {state.name} has been published to the marketplace with version 1.0.0. Anyone can now clone it while your attribution is preserved.
        </p>
        {txHash ? (
          <a
            href={explorerTxUrl(txHash)}
            target="_blank"
            rel="noreferrer noopener"
            className="mt-5 inline-flex items-center gap-2 rounded-lg border border-white/10 bg-black/30 px-3 py-2 font-mono text-xs text-zinc-400 transition hover:border-mint/40 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint"
          >
            {txHash.slice(0, 18)}… <ExternalLink size={12} />
          </a>
        ) : null}
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/marketplace">
            <Button>
              View in marketplace <ArrowRight size={16} />
            </Button>
          </Link>
          <Button
            variant="secondary"
            onClick={() => {
              state.reset();
              toast.info("Builder reset", "Starting from a fresh draft.");
            }}
          >
            <RotateCcw size={15} /> Build another
          </Button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="flex min-h-[440px] flex-col items-center justify-center text-center">
      <Rocket className="text-mint" size={44} />
      <h3 className="mt-5 text-3xl font-semibold">Ready to publish {state.ticker}</h3>
      <p className="mt-3 max-w-xl text-zinc-400">
        Publishing deploys a record contract for this product on {FLARE_TESTNET.name} and lists it in the marketplace. Fees are
        paid in free testnet {FLARE_TESTNET.nativeCurrency.symbol}.
      </p>

      <div className="mt-7 grid w-full max-w-md gap-2 text-left">
        <ChecklistRow ok={state.name.trim().length >= 3} label="Product name set" />
        <ChecklistRow ok={state.ticker.length >= 2} label="Ticker set" />
        <ChecklistRow ok={state.description.trim().length >= 20} label="Description written" />
        <ChecklistRow ok={total === 100} label={`Allocation totals 100% (currently ${total}%)`} />
        <ChecklistRow ok={Boolean(wallet.address)} label="Wallet connected" />
        <ChecklistRow ok={!wrongNetwork && wallet.chainId !== null} label={`On ${FLARE_TESTNET.name}`} />
        <ChecklistRow
          ok={wallet.balance > 0}
          label={`Has ${FLARE_TESTNET.nativeCurrency.symbol} for gas (${wallet.balance})`}
        />
      </div>

      {wrongNetwork ? (
        <Button className="mt-7" size="lg" variant="secondary" loading={wallet.switching} onClick={() => void wallet.switchNetwork()}>
          Switch to {FLARE_TESTNET.shortName}
        </Button>
      ) : (
        <Button className="mt-7" size="lg" loading={pending} onClick={() => void handleDeploy()}>
          {pending ? "Confirm in your wallet" : <><Rocket size={16} /> Deploy Asset Product</>}
        </Button>
      )}

      <p className="mt-3 max-w-md text-xs leading-5 text-zinc-600">
        Your wallet will ask you to sign one transaction. It deploys a small record contract holding this product&rsquo;s details
        on {FLARE_TESTNET.name}, paid for with free testnet gas.
      </p>

      <a
        href={FLARE_TESTNET.faucetUrl}
        target="_blank"
        rel="noreferrer noopener"
        className="mt-4 inline-flex items-center gap-1.5 rounded text-xs text-zinc-500 underline underline-offset-4 transition hover:text-mint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint"
      >
        Need testnet gas? Use the Coston2 faucet <ExternalLink size={11} />
      </a>
    </div>
  );
}

function ChecklistRow({ ok, label }: { ok: boolean; label: string }) {
  return (
    <div className={cn("flex items-center gap-2.5 rounded-lg border px-3.5 py-2.5 text-sm", ok ? "border-mint/25 bg-mint/[0.06] text-zinc-300" : "border-white/10 bg-black/25 text-zinc-500")}>
      <span className={cn("flex h-5 w-5 shrink-0 items-center justify-center rounded-full", ok ? "bg-mint text-black" : "border border-white/20")}>
        {ok ? <Check size={12} strokeWidth={3} /> : null}
      </span>
      {label}
    </div>
  );
}

function SummaryTile({ label, value, tone = "white" }: { label: string; value: string; tone?: "white" | "mint" | "amber" }) {
  const tones = { white: "text-white", mint: "text-mint", amber: "text-amber" };
  return (
    <div className="rounded-xl border border-white/10 bg-black/25 p-4">
      <p className="text-xs uppercase tracking-wide text-zinc-500">{label}</p>
      <p className={cn("mt-2 text-2xl font-semibold", tones[tone])}>{value}</p>
    </div>
  );
}

function EmptyStep({ message }: { message: string }) {
  return (
    <div className="rounded-xl border border-dashed border-white/12 bg-black/20 px-6 py-14 text-center text-sm text-zinc-500">{message}</div>
  );
}

/* ------------------------------ live preview ------------------------------ */

function LivePreview({ total }: { total: number }) {
  const state = useBuilderStore();

  return (
    <Card className="h-fit p-5 lg:sticky lg:top-24">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-zinc-500">Live preview</p>
      <h3 className="mt-3 break-words text-2xl font-semibold">{state.name || "Untitled product"}</h3>
      <div className="mt-2 flex flex-wrap gap-1.5">
        <Badge tone="mint">{state.ticker || "—"}</Badge>
        <Badge>{state.category}</Badge>
        <Badge tone="flare">{state.risk}</Badge>
      </div>
      <p className="mt-4 line-clamp-4 text-sm leading-6 text-zinc-400">{state.description || "No description yet."}</p>

      <div className="mt-6 space-y-3">
        {state.allocations.length === 0 ? (
          <p className="text-sm text-zinc-600">No assets selected.</p>
        ) : (
          state.allocations.map((allocation) => {
            const asset = fAssets.find((item) => item.symbol === allocation.asset);
            return (
              <div key={allocation.asset}>
                <div className="mb-1.5 flex justify-between text-sm">
                  <span className="text-zinc-300">{allocation.asset}</span>
                  <span className="tabular-nums text-zinc-400">{allocation.percent}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-white/10">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ backgroundColor: asset?.color }}
                    animate={{ width: `${allocation.percent}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="mt-5 flex items-center justify-between rounded-lg border border-white/10 bg-black/25 px-3 py-2.5 text-sm">
        <span className="text-zinc-400">Total</span>
        <span className={cn("font-semibold tabular-nums", total === 100 ? "text-mint" : "text-amber")}>{total}%</span>
      </div>

      <div className="mt-4 flex gap-2.5 rounded-lg border border-mint/25 bg-mint/[0.07] p-4 text-sm text-mint">
        <Check size={16} className="mt-0.5 shrink-0" />
        <span>Flare-ready: FAssets, FTSO valuation interface, FDC event hooks.</span>
      </div>
    </Card>
  );
}
