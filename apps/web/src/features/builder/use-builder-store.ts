"use client";

import { create } from "zustand";
import type { Allocation, AutomationRule, Category, ProductRule, RiskLevel } from "@flare-forge/shared";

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
  setStep: (step: number) => void;
  update: (patch: Partial<Omit<BuilderState, "setStep" | "update">>) => void;
}

export const useBuilderStore = create<BuilderState>((set) => ({
  step: 1,
  name: "AI Yield Navigator",
  ticker: "AIYN",
  description: "A medium-risk product that balances growth-oriented FAssets with a stablecoin reserve and monthly rebalancing.",
  category: "AI",
  risk: "Medium",
  allocations: [
    { asset: "FETH", percent: 35 },
    { asset: "FBTC", percent: 30 },
    { asset: "FXRP", percent: 20 },
    { asset: "USDC", percent: 15 }
  ],
  rules: [
    { id: "rule-1", kind: "REBALANCE", label: "Monthly rebalance", condition: "Every 30 days", action: "Return to target allocation" },
    { id: "rule-2", kind: "MAX_ALLOCATION", label: "Growth cap", condition: "FETH above 45%", action: "Sell excess into USDC" }
  ],
  automations: [
    { id: "auto-1", trigger: "DRIFT_EXCEEDED", threshold: "10%", action: "Rebalance portfolio", source: "Internal" },
    { id: "auto-2", trigger: "FDC_EVENT", threshold: "Verified external event", action: "Pause deposits", source: "FDC" }
  ],
  setStep: (step) => set({ step }),
  update: (patch) => set(patch)
}));
