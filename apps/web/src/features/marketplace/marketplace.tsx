"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { PackageOpen, Search, X } from "lucide-react";
import { categories, riskLevels } from "@flare-forge/shared";
import { selectVisibleProducts, useProductStore, type SortKey } from "@/features/products/use-product-store";
import { ProductCard } from "@/features/products/product-card";
import { Button } from "@/shared/components/ui/button";
import { SectionHeading } from "@/shared/components/section-heading";
import { cn } from "@/lib/utils";

const sortOptions: Array<{ key: SortKey; label: string }> = [
  { key: "trending", label: "Trending" },
  { key: "tvl", label: "Top TVL" },
  { key: "performance", label: "Best return" },
  { key: "newest", label: "Newest" }
];

const categoryFilters = ["All", ...categories] as const;
const riskFilters = ["All", ...riskLevels] as const;

export function Marketplace() {
  const store = useProductStore();
  const { search, category, risk, sort, setSearch, setCategory, setRisk, setSort, resetFilters } = store;

  const visible = useMemo(() => selectVisibleProducts(store), [store]);
  const hasFilters = search !== "" || category !== "All" || risk !== "All" || sort !== "trending";

  return (
    <section id="marketplace" className="mx-auto max-w-7xl px-5 py-16 sm:py-20">
      <SectionHeading
        eyebrow="Marketplace"
        title="Browse published Asset Products."
        description="Every product is cloneable, versioned, and keeps its original creator attribution."
      />

      <div className="mt-8 space-y-4">
        <div className="relative">
          <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" aria-hidden />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name, ticker, creator, category, or risk"
            aria-label="Search products"
            className="w-full rounded-lg border border-white/10 bg-black/30 py-3.5 pl-12 pr-11 text-sm text-white placeholder:text-zinc-500 transition-colors focus:border-mint/60 focus:outline-none focus:ring-2 focus:ring-mint/20"
          />
          {search ? (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-zinc-500 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint"
            >
              <X size={15} />
            </button>
          ) : null}
        </div>

        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <FilterRow label="Category" options={categoryFilters} value={category} onChange={setCategory} />
          <FilterRow label="Sort" options={sortOptions.map((option) => option.label)} value={sortOptions.find((option) => option.key === sort)!.label} onChange={(label) => setSort(sortOptions.find((option) => option.label === label)!.key)} />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <FilterRow label="Risk" options={riskFilters} value={risk} onChange={setRisk} />
          {hasFilters ? (
            <Button variant="ghost" size="sm" onClick={resetFilters} className="ml-auto">
              <X size={14} /> Reset filters
            </Button>
          ) : null}
        </div>
      </div>

      <p aria-live="polite" className="mt-6 text-sm text-zinc-500">
        {visible.length} {visible.length === 1 ? "product" : "products"}
        {hasFilters ? " matching your filters" : ""}
      </p>

      {visible.length > 0 ? (
        <div className="mt-4 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((product, index) => (
            <motion.div
              key={product.id}
              layout
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, delay: Math.min(index * 0.04, 0.2) }}
            >
              <ProductCard product={product} />
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-white/12 bg-black/20 px-6 py-20 text-center">
          <PackageOpen size={36} className="text-zinc-700" />
          <h3 className="mt-5 text-lg font-semibold">No products match those filters</h3>
          <p className="mt-2 max-w-sm text-sm text-zinc-500">Try a different search term, or clear the filters to see everything published.</p>
          <Button variant="secondary" className="mt-6" onClick={resetFilters}>
            Reset filters
          </Button>
        </div>
      )}
    </section>
  );
}

function FilterRow<T extends string>({
  label,
  options,
  value,
  onChange
}: {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    // min-w-0 lets this shrink below its content width as a flex item, so the
    // chips scroll inside their own scroller instead of widening the page.
    <div className="flex min-w-0 items-center gap-3 overflow-x-auto pb-1" role="group" aria-label={`${label} filter`}>
      <span className="shrink-0 text-xs font-semibold uppercase tracking-[0.14em] text-zinc-600">{label}</span>
      <div className="flex gap-1.5">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => onChange(option)}
            aria-pressed={value === option}
            className={cn(
              "shrink-0 whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint",
              value === option
                ? "border-mint/50 bg-mint/15 text-mint"
                : "border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/25 hover:text-white"
            )}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}
