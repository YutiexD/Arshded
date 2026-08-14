"use client";

import { create } from "zustand";
import {
  fAssets,
  normalizeAllocations,
  productSchema,
  type AiSuggestion,
  type Allocation,
  type AutomationRule,
  type Category,
  type FAssetSymbol,
  type ProductRule,
  type RiskLevel
} from "@flare-forge/shared";

export const BUILDER_STEPS = ["Info", "Assets", "Allocation", "Rules", "Automation", "Preview", "Publish"] as const;
export const TOTAL_STEPS = BUILDER_STEPS.length;

export type DeployStatus = "idle" | "deploying" | "deployed";

export interface BuilderErrors {
  name?: string;
  ticker?: string;
  description?: string;
  allocations?: string;
}

interface BuilderState {
  step: number;
  name: string;
  ticker: string;
  description: string;
  category: Category;
  risk: RiskLevel;
  allocations: Allocation[];
  rules: ProductRule[];
  automations: AutomationRule[];
  deployStatus: DeployStatus;
  deployedAt: string | null;
  errors: BuilderErrors;

  setStep: (step: number) => void;
  next: () => void;
  prev: () => void;
  update: (patch: Partial<Pick<BuilderState, "name" | "ticker" | "description" | "category" | "risk" | "allocations">>) => void;

  toggleAsset: (asset: FAssetSymbol) => void;
  setAllocation: (asset: FAssetSymbol, percent: number) => void;
  distributeEvenly: () => void;
  balanceToHundred: () => void;

  addRule: (rule: Omit<ProductRule, "id">) => void;
  removeRule: (id: string) => void;
  addAutomation: (automation: Omit<AutomationRule, "id">) => void;
  removeAutomation: (id: string) => void;

  applySuggestion: (suggestion: AiSuggestion) => void;
  validate: () => BuilderErrors;
  setDeployStatus: (status: DeployStatus) => void;
  reset: () => void;
}

const initialState = {
  step: 1,
  name: "AI Yield Navigator",
  ticker: "AIYN",
  description:
    "A medium-risk product that balances growth-oriented FAssets with a stablecoin reserve and monthly rebalancing.",
  category: "AI" as Category,
  risk: "Medium" as RiskLevel,
  allocations: [
    { asset: "FETH", percent: 35 },
    { asset: "FBTC", percent: 30 },
    { asset: "FXRP", percent: 20 },
    { asset: "USDC", percent: 15 }
  ] as Allocation[],
  rules: [
    { id: "rule-1", kind: "REBALANCE", label: "Monthly rebalance", condition: "Every 30 days", action: "Return to target allocation" },
    { id: "rule-2", kind: "MAX_ALLOCATION", label: "Growth cap", condition: "FETH above 45%", action: "Sell excess into USDC" }
  ] as ProductRule[],
  automations: [
    { id: "auto-1", trigger: "DRIFT_EXCEEDED", threshold: "10%", action: "Rebalance portfolio", source: "Internal" },
    { id: "auto-2", trigger: "FDC_EVENT", threshold: "Verified external event", action: "Pause deposits", source: "FDC" }
  ] as AutomationRule[],
  deployStatus: "idle" as DeployStatus,
  deployedAt: null as string | null,
  errors: {} as BuilderErrors
};

/** Keeps the FAsset ordering stable regardless of the order assets were added. */
function sortByAssetOrder(allocations: Allocation[]): Allocation[] {
  const order = fAssets.map((asset) => asset.symbol);
  return [...allocations].sort((a, b) => order.indexOf(a.asset) - order.indexOf(b.asset));
}

let ruleCounter = 0;

export const useBuilderStore = create<BuilderState>((set, get) => ({
  ...initialState,

  setStep: (step) => set({ step: Math.min(Math.max(step, 1), TOTAL_STEPS) }),
  next: () => set((state) => ({ step: Math.min(state.step + 1, TOTAL_STEPS) })),
  prev: () => set((state) => ({ step: Math.max(state.step - 1, 1) })),

  // Editing anything invalidates a previous deploy and clears stale errors.
  update: (patch) => set({ ...patch, deployStatus: "idle", errors: {} }),

  toggleAsset: (asset) =>
    set((state) => {
      const exists = state.allocations.some((item) => item.asset === asset);
      if (exists) {
        return { allocations: state.allocations.filter((item) => item.asset !== asset), deployStatus: "idle", errors: {} };
      }
      return {
        allocations: sortByAssetOrder([...state.allocations, { asset, percent: 0 }]),
        deployStatus: "idle",
        errors: {}
      };
    }),

  setAllocation: (asset, percent) =>
    set((state) => ({
      allocations: state.allocations.map((item) =>
        item.asset === asset ? { ...item, percent: Math.min(Math.max(Math.round(percent), 0), 100) } : item
      ),
      deployStatus: "idle",
      errors: {}
    })),

  distributeEvenly: () =>
    set((state) => {
      const count = state.allocations.length;
      if (count === 0) return {};
      const base = Math.floor(100 / count);
      const remainder = 100 - base * count;
      return {
        allocations: state.allocations.map((item, index) => ({ ...item, percent: base + (index < remainder ? 1 : 0) })),
        deployStatus: "idle",
        errors: {}
      };
    }),

  balanceToHundred: () =>
    set((state) => {
      const total = state.allocations.reduce((sum, item) => sum + item.percent, 0);
      if (total === 100 || state.allocations.length === 0) return {};
      // Nothing to scale from — fall back to an even split.
      if (total === 0) {
        const base = Math.floor(100 / state.allocations.length);
        const remainder = 100 - base * state.allocations.length;
        return {
          allocations: state.allocations.map((item, index) => ({ ...item, percent: base + (index < remainder ? 1 : 0) })),
          deployStatus: "idle",
          errors: {}
        };
      }
      return { allocations: normalizeAllocations(state.allocations), deployStatus: "idle", errors: {} };
    }),

  addRule: (rule) =>
    set((state) => ({ rules: [...state.rules, { ...rule, id: `rule-${Date.now()}-${++ruleCounter}` }], deployStatus: "idle" })),
  removeRule: (id) => set((state) => ({ rules: state.rules.filter((rule) => rule.id !== id), deployStatus: "idle" })),

  addAutomation: (automation) =>
    set((state) => ({
      automations: [...state.automations, { ...automation, id: `auto-${Date.now()}-${++ruleCounter}` }],
      deployStatus: "idle"
    })),
  removeAutomation: (id) =>
    set((state) => ({ automations: state.automations.filter((item) => item.id !== id), deployStatus: "idle" })),

  applySuggestion: (suggestion) =>
    set({
      name: suggestion.name,
      ticker: suggestion.ticker,
      description: suggestion.description,
      category: suggestion.category,
      risk: suggestion.risk,
      allocations: sortByAssetOrder(suggestion.allocations),
      rules: suggestion.rules,
      automations: suggestion.automations,
      step: 6,
      deployStatus: "idle",
      errors: {}
    }),

  validate: () => {
    const state = get();
    const result = productSchema.safeParse({
      name: state.name,
      ticker: state.ticker,
      description: state.description,
      category: state.category,
      risk: state.risk,
      allocations: state.allocations
    });

    if (result.success) {
      set({ errors: {} });
      return {};
    }

    const flattened = result.error.flatten().fieldErrors;
    const total = state.allocations.reduce((sum, item) => sum + item.percent, 0);
    const errors: BuilderErrors = {
      name: flattened.name?.[0],
      ticker: flattened.ticker?.[0],
      description: flattened.description?.[0],
      allocations: flattened.allocations?.[0] ?? (total === 100 ? undefined : `Allocations total ${total}%, they must total 100%`)
    };

    set({ errors });
    return errors;
  },

  setDeployStatus: (deployStatus) =>
    set({ deployStatus, deployedAt: deployStatus === "deployed" ? new Date().toISOString() : null }),

  reset: () => set({ ...initialState, allocations: initialState.allocations.map((item) => ({ ...item })) })
}));

export function selectAllocationTotal(state: BuilderState) {
  return state.allocations.reduce((sum, item) => sum + item.percent, 0);
}
