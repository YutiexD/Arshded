"use client";

import { useMemo, useState } from "react";
import { BookOpen, Search, X } from "lucide-react";
import { concepts } from "@flare-forge/shared";
import { cn } from "@/lib/utils";
import { Button } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";
import { SectionHeading } from "@/shared/components/section-heading";

export function Glossary() {
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return concepts;
    return concepts.filter((concept) =>
      [concept.term, concept.expansion ?? "", concept.plain, concept.whyItMatters, concept.analogy]
        .join(" ")
        .toLowerCase()
        .includes(term)
    );
  }, [query]);

  return (
    <section id="glossary" className="mx-auto max-w-4xl px-5 py-16 sm:py-20">
      <SectionHeading
        eyebrow="Glossary"
        title="Every term on this site, explained."
        description="If a word anywhere in the app is unclear, it is defined here in plain English with a real-world comparison."
        align="center"
      />

      <div className="relative mt-8">
        <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" aria-hidden />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search terms — try 'rebalancing' or 'oracle'"
          aria-label="Search glossary"
          className="w-full rounded-lg border border-white/10 bg-black/30 py-3.5 pl-12 pr-11 text-sm text-white placeholder:text-zinc-500 transition-colors focus:border-mint/60 focus:outline-none focus:ring-2 focus:ring-mint/20"
        />
        {query ? (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Clear glossary search"
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-zinc-500 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint"
          >
            <X size={15} />
          </button>
        ) : null}
      </div>

      <p aria-live="polite" className="mt-4 text-sm text-zinc-500">
        {filtered.length} {filtered.length === 1 ? "term" : "terms"}
        {query ? " matching your search" : ""}
      </p>

      {filtered.length > 0 ? (
        <dl className="mt-4 space-y-3">
          {filtered.map((concept) => {
            const isOpen = openId === concept.id;
            return (
              <Card key={concept.id} className={cn("overflow-hidden transition-colors", isOpen && "border-mint/25")}>
                <dt>
                  <button
                    type="button"
                    onClick={() => setOpenId(isOpen ? null : concept.id)}
                    aria-expanded={isOpen}
                    className="flex w-full items-start justify-between gap-4 p-5 text-left transition hover:bg-white/[0.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-mint"
                  >
                    <span className="min-w-0">
                      <span className="flex flex-wrap items-baseline gap-2">
                        <span className="font-semibold text-white">{concept.term}</span>
                        {concept.expansion ? <span className="text-xs text-zinc-500">{concept.expansion}</span> : null}
                      </span>
                      <span className="mt-1.5 block text-sm leading-6 text-zinc-400">{concept.plain}</span>
                    </span>
                    <span className="mt-0.5 shrink-0 text-xs font-medium text-mint">{isOpen ? "Less" : "More"}</span>
                  </button>
                </dt>
                {isOpen ? (
                  <dd className="grid gap-4 border-t border-white/10 bg-black/25 p-5">
                    <Detail label="Think of it like" tone="text-zinc-300" body={concept.analogy} />
                    <Detail label="Why it matters" tone="text-mint" body={concept.whyItMatters} />
                    <Detail label="How this site uses it" tone="text-flare" body={concept.inThisApp} />
                  </dd>
                ) : null}
              </Card>
            );
          })}
        </dl>
      ) : (
        <div className="mt-4 flex flex-col items-center rounded-xl border border-dashed border-white/12 bg-black/20 px-6 py-16 text-center">
          <BookOpen size={32} className="text-zinc-700" />
          <h3 className="mt-4 text-lg font-semibold">No matching terms</h3>
          <p className="mt-2 max-w-sm text-sm text-zinc-500">Try a broader word, or clear the search to browse everything.</p>
          <Button variant="secondary" className="mt-5" onClick={() => setQuery("")}>
            Clear search
          </Button>
        </div>
      )}
    </section>
  );
}

function Detail({ label, body, tone }: { label: string; body: string; tone: string }) {
  return (
    <div>
      <p className={cn("text-xs font-semibold uppercase tracking-wide", tone)}>{label}</p>
      <p className="mt-1.5 text-sm leading-6 text-zinc-400">{body}</p>
    </div>
  );
}
