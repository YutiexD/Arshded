"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { mockProducts, type AssetProduct } from "@flare-forge/shared";

export type SortKey = "trending" | "tvl" | "performance" | "newest";

interface ProductState {
  /** Products created through this app. Seed products are appended, never persisted. */
  userProducts: AssetProduct[];
  favorites: string[];

  search: string;
  category: string;
  risk: string;
  sort: SortKey;
  openProductId: string | null;

  setSearch: (search: string) => void;
  setCategory: (category: string) => void;
  setRisk: (risk: string) => void;
  setSort: (sort: SortKey) => void;
  resetFilters: () => void;

  toggleFavorite: (id: string) => boolean;
  openProduct: (id: string | null) => void;
  addProduct: (product: AssetProduct) => void;
  /** Builds the clone record. The caller supplies the signed tx hash. */
  buildClone: (id: string, owner: string, txHash: string) => AssetProduct | null;
  registerClone: (clone: AssetProduct) => void;
}

export const useProductStore = create<ProductState>()(
  persist(
    (set, get) => ({
      userProducts: [],
      favorites: [],

      search: "",
      category: "All",
      risk: "All",
      sort: "trending",
      openProductId: null,

      setSearch: (search) => set({ search }),
      setCategory: (category) => set({ category }),
      setRisk: (risk) => set({ risk }),
      setSort: (sort) => set({ sort }),
      resetFilters: () => set({ search: "", category: "All", risk: "All", sort: "trending" }),

      toggleFavorite: (id) => {
        const isFavorite = get().favorites.includes(id);
        set((state) => ({
          favorites: isFavorite ? state.favorites.filter((item) => item !== id) : [...state.favorites, id]
        }));
        return !isFavorite;
      },

      openProduct: (openProductId) => set({ openProductId }),

      addProduct: (product) => set((state) => ({ userProducts: [product, ...state.userProducts] })),

      buildClone: (id, owner, txHash) => {
        const source = allProducts(get()).find((product) => product.id === id);
        if (!source) return null;

        const existingForks = get().userProducts.filter((product) => product.forkedFrom?.id === id).length;

        // Lineage is preserved: the original keeps creator credit.
        return {
          ...source,
          id: `${source.id}-fork-${existingForks + 1}`,
          name: `${source.name} (fork)`,
          creator: owner,
          tvl: 0,
          forks: 0,
          clones: 0,
          favoriteCount: 0,
          version: "1.0.0",
          publishedAt: new Date().toISOString().slice(0, 10),
          txHash,
          forkedFrom: { id: source.id, name: source.name, creator: source.creator }
        };
      },

      registerClone: (clone) => set((state) => ({ userProducts: [clone, ...state.userProducts] }))
    }),
    {
      name: "flare-forge-products",
      storage: createJSONStorage(() => localStorage),
      // Filters are session state; only the user's own data is worth keeping.
      partialize: (state) => ({ userProducts: state.userProducts, favorites: state.favorites }),
      skipHydration: true
    }
  )
);

/** Seed catalogue plus everything this browser has created. */
export function allProducts(state: Pick<ProductState, "userProducts">): AssetProduct[] {
  return [...state.userProducts, ...mockProducts];
}

/** Clone and favourite counts reflect what this browser has done. */
export function displayProduct(product: AssetProduct, state: ProductState): AssetProduct {
  const forkCount = state.userProducts.filter((item) => item.forkedFrom?.id === product.id).length;
  const favouriteBump = state.favorites.includes(product.id) ? 1 : 0;
  return {
    ...product,
    forks: product.forks + forkCount,
    clones: product.clones + forkCount,
    favoriteCount: product.favoriteCount + favouriteBump
  };
}

export function selectVisibleProducts(state: ProductState): AssetProduct[] {
  const search = state.search.trim().toLowerCase();

  const filtered = allProducts(state)
    .map((product) => displayProduct(product, state))
    .filter((product) => {
      const haystack = [product.name, product.ticker, product.creator, product.category, product.risk, product.description]
        .join(" ")
        .toLowerCase();
      const matchesSearch = !search || haystack.includes(search);
      const matchesCategory = state.category === "All" || product.category === state.category;
      const matchesRisk = state.risk === "All" || product.risk === state.risk;
      return matchesSearch && matchesCategory && matchesRisk;
    });

  const sorters: Record<SortKey, (a: AssetProduct, b: AssetProduct) => number> = {
    trending: (a, b) => b.clones + b.favoriteCount - (a.clones + a.favoriteCount),
    tvl: (a, b) => b.tvl - a.tvl,
    performance: (a, b) => b.performance - a.performance,
    newest: (a, b) => b.publishedAt.localeCompare(a.publishedAt)
  };

  return [...filtered].sort(sorters[state.sort]);
}

/** Everything the connected address created, split by how it was created. */
export function selectOwned(state: ProductState, address: string | null) {
  if (!address) return { published: [], cloned: [] };
  const key = address.toLowerCase();
  const mine = state.userProducts.filter((product) => product.creator.toLowerCase() === key);
  return {
    published: mine.filter((product) => !product.forkedFrom),
    cloned: mine.filter((product) => product.forkedFrom)
  };
}

export function selectFavoriteProducts(state: ProductState): AssetProduct[] {
  return allProducts(state)
    .filter((product) => state.favorites.includes(product.id))
    .map((product) => displayProduct(product, state));
}
