"use client";

import { useEffect } from "react";
import { useActivityStore } from "@/features/activity/use-activity-store";
import { useProductStore } from "@/features/products/use-product-store";
import { useWallet } from "@/features/wallet/use-wallet";

/**
 * Client-side bootstrap. Persisted stores are hydrated here rather than at
 * import time so the server render and the first client render match, and the
 * wallet reconnects silently if the user already authorised this site.
 */
export function AppInit() {
  useEffect(() => {
    void useProductStore.persist.rehydrate();
    void useActivityStore.persist.rehydrate();
    useWallet.getState().init();
  }, []);

  return null;
}
