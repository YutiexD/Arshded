"use client";

import { create } from "zustand";
import { generateSuggestion, type AiSuggestion } from "@flare-forge/shared";
import { apiFetch } from "@/lib/api";

export type AiStatus = "idle" | "loading" | "ready" | "error";

/** Where the suggestion came from, surfaced in the UI so the state is never a mystery. */
export type AiSource = "api" | "local";

interface AiState {
  prompt: string;
  status: AiStatus;
  source: AiSource | null;
  suggestion: AiSuggestion | null;
  error: string | null;

  setPrompt: (prompt: string) => void;
  generate: (prompt?: string) => Promise<AiSuggestion | null>;
  clear: () => void;
}

export const AI_EXAMPLE_PROMPTS = [
  "Build a medium-risk AI portfolio with monthly rebalancing",
  "Low-risk DAO treasury with a large stablecoin reserve",
  "Aggressive bitcoin and ether growth basket, weekly rebalance",
  "Experimental meme basket with a drawdown brake"
];

export const useAiStore = create<AiState>((set, get) => ({
  prompt: "",
  status: "idle",
  source: null,
  suggestion: null,
  error: null,

  setPrompt: (prompt) => set({ prompt }),

  generate: async (override) => {
    const prompt = (override ?? get().prompt).trim();

    if (prompt.length < 8) {
      set({ status: "error", error: "Describe the product in at least a few words so the model has something to work with." });
      return null;
    }

    set({ status: "loading", error: null, prompt });

    try {
      const response = await apiFetch<{ data: AiSuggestion }>("/ai/suggest", {
        method: "POST",
        body: JSON.stringify({ prompt })
      });
      set({ status: "ready", suggestion: response.data, source: "api", error: null });
      return response.data;
    } catch {
      // The API is an optional process. Fall back to the same shared engine
      // it runs internally so the button never dead-ends.
      const suggestion = generateSuggestion(prompt);
      set({ status: "ready", suggestion, source: "local", error: null });
      return suggestion;
    }
  },

  clear: () => set({ status: "idle", suggestion: null, error: null, source: null, prompt: "" })
}));
