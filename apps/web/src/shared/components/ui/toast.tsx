"use client";

import { useEffect } from "react";
import { create } from "zustand";
import { motion } from "framer-motion";
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from "lucide-react";
import { useMounted } from "@/lib/use-mounted";

type ToastTone = "success" | "error" | "info" | "warning";

interface Toast {
  id: number;
  title: string;
  message?: string;
  tone: ToastTone;
  duration: number;
}

interface ToastState {
  toasts: Toast[];
  push: (toast: Omit<Toast, "id" | "tone" | "duration"> & { tone?: ToastTone; duration?: number }) => number;
  dismiss: (id: number) => void;
}

let nextId = 0;

const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  push: ({ title, message, tone = "info", duration = 4000 }) => {
    const id = ++nextId;
    // Cap the stack so a burst of actions cannot cover the whole viewport.
    set((state) => ({ toasts: [...state.toasts, { id, title, message, tone, duration }].slice(-4) }));
    return id;
  },
  dismiss: (id) => set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) }))
}));

/** Imperative API usable from event handlers and stores alike. */
export const toast = {
  success: (title: string, message?: string) => useToastStore.getState().push({ title, message, tone: "success" }),
  error: (title: string, message?: string) => useToastStore.getState().push({ title, message, tone: "error", duration: 6000 }),
  info: (title: string, message?: string) => useToastStore.getState().push({ title, message, tone: "info" }),
  warning: (title: string, message?: string) => useToastStore.getState().push({ title, message, tone: "warning" }),
  dismiss: (id: number) => useToastStore.getState().dismiss(id)
};

const toneConfig: Record<ToastTone, { icon: typeof Info; className: string }> = {
  success: { icon: CheckCircle2, className: "text-mint" },
  error: { icon: XCircle, className: "text-rose-400" },
  info: { icon: Info, className: "text-flare" },
  warning: { icon: AlertTriangle, className: "text-amber" }
};

function ToastItem({ item }: { item: Toast }) {
  const dismiss = useToastStore((state) => state.dismiss);
  const { icon: Icon, className } = toneConfig[item.tone];

  useEffect(() => {
    const timer = window.setTimeout(() => dismiss(item.id), item.duration);
    return () => window.clearTimeout(timer);
  }, [item.id, item.duration, dismiss]);

  return (
    <motion.li
      layout
      initial={{ opacity: 0, x: 40, scale: 0.95 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className="glass pointer-events-auto flex w-full items-start gap-3 rounded-xl p-4"
    >
      <Icon size={18} className={`mt-0.5 shrink-0 ${className}`} aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-white">{item.title}</p>
        {item.message ? <p className="mt-1 break-words text-xs leading-5 text-zinc-400">{item.message}</p> : null}
      </div>
      <button
        type="button"
        onClick={() => dismiss(item.id)}
        aria-label="Dismiss notification"
        className="shrink-0 rounded-md p-1 text-zinc-500 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint"
      >
        <X size={14} />
      </button>
    </motion.li>
  );
}

export function Toaster() {
  const toasts = useToastStore((state) => state.toasts);
  const mounted = useMounted();

  if (!mounted) return null;

  return (
    <ul
      aria-live="polite"
      aria-label="Notifications"
      className="pointer-events-none fixed bottom-4 right-4 z-[120] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2"
    >
      {/* Removal is driven by the store, not by exit animations — see Modal. */}
      {toasts.map((item) => (
        <ToastItem key={item.id} item={item} />
      ))}
    </ul>
  );
}
