"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export type ActivityKind = "publish" | "clone";
export type ActivityStatus = "pending" | "confirmed" | "failed";

export interface ActivityEntry {
  hash: string;
  kind: ActivityKind;
  status: ActivityStatus;
  /** Lowercased address that signed it, so history can be filtered per account. */
  address: string;
  productId: string;
  productName: string;
  ticker: string;
  /** Address of the record contract created by this transaction, once mined. */
  contractAddress?: string;
  /** Epoch ms — stamped at call time, never during render. */
  timestamp: number;
}

interface ActivityState {
  entries: ActivityEntry[];
  add: (entry: Omit<ActivityEntry, "status" | "timestamp"> & { timestamp?: number }) => void;
  setStatus: (hash: string, status: ActivityStatus, contractAddress?: string) => void;
  clearFor: (address: string) => void;
}

export const useActivityStore = create<ActivityState>()(
  persist(
    (set) => ({
      entries: [],

      add: (entry) =>
        set((state) => ({
          entries: [
            {
              ...entry,
              address: entry.address.toLowerCase(),
              status: "pending" as ActivityStatus,
              timestamp: entry.timestamp ?? Date.now()
            },
            ...state.entries
          ].slice(0, 100)
        })),

      setStatus: (hash, status, contractAddress) =>
        set((state) => ({
          entries: state.entries.map((entry) =>
            entry.hash === hash ? { ...entry, status, contractAddress: contractAddress ?? entry.contractAddress } : entry
          )
        })),

      clearFor: (address) =>
        set((state) => ({ entries: state.entries.filter((entry) => entry.address !== address.toLowerCase()) }))
    }),
    {
      name: "flare-forge-activity",
      storage: createJSONStorage(() => localStorage),
      // Hydrated manually after mount so server and first client render match.
      skipHydration: true
    }
  )
);

export function selectActivityFor(entries: ActivityEntry[], address: string | null) {
  if (!address) return [];
  const key = address.toLowerCase();
  return entries.filter((entry) => entry.address === key);
}
