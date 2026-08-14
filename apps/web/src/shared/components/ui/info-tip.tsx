"use client";

import { useEffect, useId, useRef, useState } from "react";
import { HelpCircle } from "lucide-react";
import { conceptById } from "@flare-forge/shared";
import { cn } from "@/lib/utils";

/**
 * Inline jargon explainer. Wraps a term in the page and reveals a plain-English
 * definition on click or keyboard focus, so a newcomer never hits a word they
 * cannot resolve without leaving the page.
 */
export function InfoTip({ conceptId, className }: { conceptId: string; className?: string }) {
  const concept = conceptById[conceptId];
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLSpanElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  if (!concept) return null;

  return (
    <span ref={containerRef} className={cn("relative inline-flex align-middle", className)}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={`What is ${concept.term}?`}
        className="inline-flex h-4 w-4 items-center justify-center rounded-full text-zinc-500 transition hover:text-mint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint"
      >
        <HelpCircle size={14} />
      </button>

      {open ? (
        <span
          id={panelId}
          role="tooltip"
          className="glass absolute bottom-full left-1/2 z-50 mb-2 w-72 -translate-x-1/2 rounded-xl p-4 text-left shadow-glow"
        >
          <span className="block text-sm font-semibold text-white">
            {concept.term}
            {concept.expansion ? <span className="ml-1.5 text-xs font-normal text-zinc-500">{concept.expansion}</span> : null}
          </span>
          <span className="mt-2 block text-xs leading-5 text-zinc-300">{concept.plain}</span>
          <span className="mt-2.5 block border-t border-white/10 pt-2.5 text-xs leading-5 text-zinc-500">
            <span className="font-medium text-mint">Think of it like:</span> {concept.analogy}
          </span>
        </span>
      ) : null}
    </span>
  );
}
