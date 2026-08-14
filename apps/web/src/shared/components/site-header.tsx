"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { LogOut, Menu, Sparkles, WalletCards, X } from "lucide-react";
import { FLARE_TESTNET } from "@flare-forge/shared";
import { selectWrongNetwork, useWallet } from "@/features/wallet/use-wallet";
import { Button } from "@/shared/components/ui/button";
import { shortAddress } from "@/lib/format";
import { useMounted } from "@/lib/use-mounted";
import { cn } from "@/lib/utils";

const navLinks = [
  { href: "/learn", label: "Learn" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/marketplace", label: "Marketplace" },
  { href: "/builder", label: "Builder" },
  { href: "/ai-builder", label: "AI Builder" },
  { href: "/glossary", label: "Glossary" },
  { href: "/account", label: "Account" }
];

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const wallet = useWallet();
  const { address, balance, connecting, connect, disconnect } = wallet;
  const wrongNetwork = selectWrongNetwork(wallet);
  const mounted = useMounted();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile sheet on navigation.
  useEffect(() => setMenuOpen(false), [pathname]);

  // Close it too if the viewport grows past the breakpoint.
  useEffect(() => {
    if (!menuOpen) return;
    const media = window.matchMedia("(min-width: 1024px)");
    const onChange = () => media.matches && setMenuOpen(false);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [menuOpen]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 transition-all duration-300",
        scrolled ? "border-b border-white/10 bg-ink/80 backdrop-blur-xl" : "border-b border-transparent"
      )}
    >
      <nav aria-label="Main" className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-black">
            <Sparkles size={18} />
          </span>
          <span className="text-lg font-semibold tracking-tight">Flare Forge</span>
          {/* Always visible, including on mobile — the testnet warning must never be hidden. */}
          <span
            className="inline-flex items-center gap-1.5 rounded-md border border-amber/30 bg-amber/10 px-2 py-1 text-[11px] font-semibold text-amber"
            title={`Testnet only — ${FLARE_TESTNET.nativeCurrency.symbol} has no monetary value`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-amber" aria-hidden />
            {FLARE_TESTNET.shortName}
          </span>
        </Link>

        <div className="hidden items-center gap-0.5 lg:flex">
          {navLinks.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative rounded-lg px-3 py-2 text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint",
                  active ? "text-white" : "text-zinc-400 hover:text-white"
                )}
              >
                {link.label}
                {active ? (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-mint"
                    transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  />
                ) : null}
              </Link>
            );
          })}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {mounted && address ? (
            <div className="hidden items-center gap-2 sm:flex">
              {wrongNetwork ? (
                <Button variant="secondary" size="sm" loading={wallet.switching} onClick={() => void wallet.switchNetwork()}>
                  Switch to {FLARE_TESTNET.shortName}
                </Button>
              ) : null}
              <Link
                href="/account"
                title={`${address} — open your account`}
                className={cn(
                  "flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint",
                  wrongNetwork
                    ? "border-amber/40 bg-amber/10 text-amber hover:border-amber/60"
                    : "border-mint/30 bg-mint/10 text-mint hover:border-mint/50"
                )}
              >
                <span className={cn("h-2 w-2 rounded-full", wrongNetwork ? "bg-amber" : "bg-mint")} aria-hidden />
                {shortAddress(address)}
                {!wrongNetwork ? (
                  <span className="hidden border-l border-mint/25 pl-2 text-xs tabular-nums text-mint/70 xl:inline">
                    {balance} {FLARE_TESTNET.nativeCurrency.symbol}
                  </span>
                ) : null}
              </Link>
              <Button variant="ghost" size="icon" onClick={disconnect} aria-label="Disconnect wallet" title="Disconnect wallet">
                <LogOut size={16} />
              </Button>
            </div>
          ) : (
            <Button
              variant="secondary"
              onClick={() => void connect()}
              loading={mounted && connecting}
              className="hidden sm:inline-flex"
              title={mounted && !wallet.installed ? "No EVM wallet detected in this browser" : undefined}
            >
              {!connecting ? <WalletCards size={16} /> : null}
              {connecting ? "Connecting" : mounted && wallet.ready && !wallet.installed ? "No wallet" : "Connect"}
            </Button>
          )}

          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </Button>
        </div>
      </nav>

      {menuOpen ? (
        <motion.div
          id="mobile-menu"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="overflow-hidden border-t border-white/10 bg-ink/95 backdrop-blur-xl lg:hidden"
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-1 px-5 py-4">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={pathname === link.href ? "page" : undefined}
                className={cn(
                  "rounded-lg px-3 py-3 text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint",
                  pathname === link.href ? "bg-white/10 font-medium text-white" : "text-zinc-300 hover:bg-white/10 hover:text-white"
                )}
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-2 border-t border-white/10 pt-3">
              {mounted && address ? (
                <div className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2 text-sm font-medium text-mint">
                    <span className="h-2 w-2 rounded-full bg-mint" aria-hidden />
                    {shortAddress(address)}
                    <span className="text-xs text-mint/70">
                      {balance} {FLARE_TESTNET.nativeCurrency.symbol}
                    </span>
                  </span>
                  <Button variant="secondary" size="sm" onClick={disconnect}>
                    <LogOut size={14} /> Disconnect
                  </Button>
                </div>
              ) : (
                <Button variant="secondary" className="w-full" loading={mounted && connecting} onClick={() => void connect()}>
                  {!connecting ? <WalletCards size={16} /> : null}
                  Connect wallet
                </Button>
              )}
            </div>
          </div>
        </motion.div>
      ) : null}
    </header>
  );
}
