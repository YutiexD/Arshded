"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { AlertTriangle, Bot, CornerDownLeft, Loader2, RotateCcw, Sparkles, WandSparkles } from "lucide-react";
import { fAssets } from "@flare-forge/shared";
import { AI_EXAMPLE_PROMPTS, useAiStore } from "./use-ai-store";
import { useBuilderStore } from "@/features/builder/use-builder-store";
import { Badge, RiskBadge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";
import { Textarea } from "@/shared/components/ui/field";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { toast } from "@/shared/components/ui/toast";
import { SectionHeading } from "@/shared/components/section-heading";

export function AiBuilder() {
  const { prompt, status, suggestion, error, source, setPrompt, generate, clear } = useAiStore();
  const applySuggestion = useBuilderStore((state) => state.applySuggestion);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const router = useRouter();

  // Land ready to type — this page exists only to take a prompt.
  useEffect(() => {
    const timer = window.setTimeout(() => textareaRef.current?.focus(), 250);
    return () => window.clearTimeout(timer);
  }, []);

  async function handleGenerate(override?: string) {
    const result = await generate(override);
    if (result) {
      toast.success("Draft generated", `${result.name} · ${result.allocations.length} assets · ${result.rules.length} rules`);
    }
  }

  function handleApply() {
    if (!suggestion) return;
    applySuggestion(suggestion);
    router.push("/builder");
    toast.success("Applied to builder", "Opened the preview step so you can review before publishing.");
  }

  const loading = status === "loading";

  return (
    <section id="ai-builder" className="mx-auto max-w-7xl px-5 py-16 sm:py-20">
      <SectionHeading eyebrow="AI Builder" title="Describe the product. Get a working draft." align="center" />

      <Card className="mt-10 grid gap-6 p-5 sm:p-6 lg:grid-cols-[380px_1fr]">
        <div className="flex flex-col">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-mint/10 text-mint ring-1 ring-mint/25">
            <Bot size={24} />
          </div>
          <h3 className="mt-5 text-2xl font-semibold">Natural language to product</h3>
          <p className="mt-3 leading-7 text-zinc-400">
            Your brief becomes suggested assets, allocations, rules, a risk profile, and a name. Everything stays editable in the
            visual builder.
          </p>

          <div className="mt-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">Try one</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {AI_EXAMPLE_PROMPTS.map((example) => (
                <button
                  key={example}
                  type="button"
                  disabled={loading}
                  onClick={() => {
                    setPrompt(example);
                    void handleGenerate(example);
                  }}
                  className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-left text-xs leading-5 text-zinc-400 transition hover:border-mint/40 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint disabled:opacity-40"
                >
                  {example}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <Textarea
            ref={textareaRef}
            label="Product brief"
            hint="Ctrl + Enter to generate"
            value={prompt}
            disabled={loading}
            error={status === "error" ? (error ?? undefined) : undefined}
            placeholder="e.g. Build a medium-risk AI portfolio with monthly rebalancing and a 15% stablecoin reserve"
            onChange={(event) => setPrompt(event.target.value)}
            onKeyDown={(event) => {
              if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
                event.preventDefault();
                void handleGenerate();
              }
            }}
            className="min-h-[104px]"
          />

          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={() => void handleGenerate()} loading={loading} disabled={prompt.trim().length < 8}>
              {loading ? "Generating" : <><WandSparkles size={16} /> Generate draft</>}
            </Button>
            {suggestion ? (
              <Button variant="ghost" onClick={clear} disabled={loading}>
                <RotateCcw size={15} /> Clear
              </Button>
            ) : null}
            <span className="ml-auto hidden items-center gap-1.5 text-xs text-zinc-600 sm:flex">
              <CornerDownLeft size={13} /> Ctrl + Enter
            </span>
          </div>

          <div className="min-h-[240px] rounded-xl border border-white/10 bg-black/30 p-5">
            {/* Keyed swap without AnimatePresence — see the note in asset-builder.tsx. */}
            {loading ? <LoadingState key="loading" /> : suggestion ? <Result key="result" /> : <EmptyState key="empty" />}
          </div>

          {suggestion && !loading ? (
            <div className="flex flex-wrap items-center gap-3">
              <Button onClick={handleApply}>
                <Sparkles size={16} /> Apply to builder
              </Button>
              <Button variant="secondary" onClick={() => void handleGenerate()}>
                Regenerate
              </Button>
              {source === "local" ? (
                <span className="flex items-center gap-1.5 text-xs text-amber">
                  <AlertTriangle size={13} /> API offline — generated locally
                </span>
              ) : null}
            </div>
          ) : null}
        </div>
      </Card>
    </section>
  );
}

function EmptyState() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex h-full min-h-[200px] flex-col items-center justify-center text-center"
    >
      <Sparkles className="text-zinc-700" size={30} />
      <p className="mt-4 text-sm text-zinc-500">Your generated allocation, rules, and automations will appear here.</p>
    </motion.div>
  );
}

function LoadingState() {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
      <div className="flex items-center gap-2 text-sm text-mint">
        <Loader2 size={15} className="animate-spin" /> Drafting your product
      </div>
      <Skeleton className="h-5 w-2/5" />
      <div className="grid gap-2 sm:grid-cols-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-11" />
        ))}
      </div>
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-4 w-2/3" />
    </motion.div>
  );
}

function Result() {
  const suggestion = useAiStore((state) => state.suggestion);
  if (!suggestion) return null;

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
      <div className="flex flex-wrap items-center gap-2">
        <h4 className="text-lg font-semibold text-white">{suggestion.name}</h4>
        <Badge tone="mint">{suggestion.ticker}</Badge>
        <Badge>{suggestion.category}</Badge>
        <RiskBadge risk={suggestion.risk} />
      </div>

      <div className="mt-4 flex h-2 overflow-hidden rounded-full bg-white/10">
        {suggestion.allocations.map((allocation) => (
          <span
            key={allocation.asset}
            style={{
              width: `${allocation.percent}%`,
              backgroundColor: fAssets.find((asset) => asset.symbol === allocation.asset)?.color
            }}
            title={`${allocation.asset} ${allocation.percent}%`}
          />
        ))}
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {suggestion.allocations.map((allocation) => (
          <div key={allocation.asset} className="flex items-center justify-between rounded-lg bg-white/[0.06] px-3 py-2 text-sm">
            <span className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: fAssets.find((asset) => asset.symbol === allocation.asset)?.color }}
              />
              {allocation.asset}
            </span>
            <span className="font-semibold text-white">{allocation.percent}%</span>
          </div>
        ))}
      </div>

      <div className="mt-5 grid gap-2">
        {suggestion.rules.map((rule) => (
          <div key={rule.id} className="rounded-lg border border-white/10 px-3 py-2 text-xs text-zinc-400">
            <span className="font-medium text-zinc-200">{rule.label}</span> — {rule.condition} → {rule.action}
          </div>
        ))}
      </div>

      <details className="group mt-5">
        <summary className="cursor-pointer list-none text-xs font-medium text-mint transition hover:text-mint/80">
          Why these choices? <span className="text-zinc-600 group-open:hidden">▾</span>
          <span className="hidden text-zinc-600 group-open:inline">▴</span>
        </summary>
        <ul className="mt-3 space-y-1.5">
          {suggestion.rationale.map((line) => (
            <li key={line} className="flex gap-2 text-xs leading-5 text-zinc-500">
              <span className="text-mint">•</span> {line}
            </li>
          ))}
        </ul>
      </details>
    </motion.div>
  );
}
