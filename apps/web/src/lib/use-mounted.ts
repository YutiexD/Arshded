"use client";

import { useEffect, useState } from "react";

/**
 * True only after the first client render. Guards portals and any state that
 * would otherwise differ between the server and client markup.
 */
export function useMounted() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}
