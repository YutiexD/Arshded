import Link from "next/link";
import { ArrowRight, BookOpen, Bot, ChartNoAxesCombined, GitFork, HelpCircle, LayoutDashboard, ShieldCheck, Sparkles, Store, Wallet } from "lucide-react";
import { Hero } from "@/features/home/hero";
import { Card } from "@/shared/components/ui/card";

const destinations = [
  {
    href: "/learn",
    icon: Sparkles,
    title: "Start here",
    text: "New to this? The problem, the four core ideas, and what publishing actually does — in plain English."
  },
  {
    href: "/builder",
    icon: LayoutDashboard,
    title: "Visual builder",
    text: "Seven steps from an idea to a deployable Asset Product. No Solidity required."
  },
  {
    href: "/ai-builder",
    icon: Bot,
    title: "AI builder",
    text: "Describe the product in a sentence and get a working draft you can edit and publish."
  },
  {
    href: "/marketplace",
    icon: Store,
    title: "Marketplace",
    text: "Browse published products, inspect their rules, and clone any of them as your own."
  },
  {
    href: "/dashboard",
    icon: ChartNoAxesCombined,
    title: "Dashboard",
    text: "Portfolio value, published products, clone activity and performance in one place."
  },
  {
    href: "/glossary",
    icon: BookOpen,
    title: "Glossary",
    text: "Every technical term on this site, defined with an everyday comparison."
  },
  {
    href: "/account",
    icon: Wallet,
    title: "Your account",
    text: "Products you published, clones you made, favourites, and your Coston2 transaction history."
  },
  {
    href: "/faq",
    icon: HelpCircle,
    title: "FAQ",
    text: "Does this use real money? What is an FAsset? Straight answers to the common questions."
  }
];

const guarantees = [
  { icon: ShieldCheck, title: "Testnet only", text: "Runs solely on Flare Testnet Coston2. Gas is free and has no monetary value." },
  { icon: ChartNoAxesCombined, title: "Live valuation", text: "Prices resolve through an FTSO-compatible interface, swappable for the live feed." },
  { icon: GitFork, title: "Cloneable", text: "Fork any published product. The original creator keeps attribution and gains a fork." },
  { icon: ShieldCheck, title: "Automation-ready", text: "Rules run on internal events today and verified FDC events later." }
];

export default function HomePage() {
  return (
    <>
      <Hero />

      <section className="mx-auto max-w-7xl px-5 py-10">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {guarantees.map((item) => (
            <Card key={item.title} className="p-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-mint/10 text-mint ring-1 ring-mint/20">
                <item.icon size={20} />
              </span>
              <h3 className="mt-5 font-semibold">{item.title}</h3>
              <p className="mt-2 text-sm leading-6 text-zinc-400">{item.text}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-12 sm:py-16">
        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Where to next</h2>
        <p className="mt-3 max-w-2xl leading-7 text-zinc-400">
          Every part of Flare Forge has its own page. If you have never touched crypto before, start with the first one.
        </p>

        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {destinations.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint"
            >
              <Card interactive className="flex h-full flex-col p-5">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/[0.06] text-zinc-300 ring-1 ring-white/10 transition group-hover:bg-mint/10 group-hover:text-mint group-hover:ring-mint/25">
                  <item.icon size={20} />
                </span>
                <h3 className="mt-5 font-semibold">{item.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-6 text-zinc-400">{item.text}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-mint">
                  Open <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
                </span>
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
