import { z } from "zod";

export const categories = [
  "AI",
  "Gaming",
  "Yield",
  "Treasury",
  "Stable",
  "DeFi",
  "Memes",
  "Institutions",
  "Cross-chain",
  "Experimental"
] as const;

export const riskLevels = ["Low", "Medium", "High", "Experimental"] as const;

export type Category = (typeof categories)[number];
export type RiskLevel = (typeof riskLevels)[number];

export type FAssetSymbol = "FBTC" | "FXRP" | "FDOGE" | "FETH" | "USDC";

export type RuleKind =
  | "MAX_ALLOCATION"
  | "MIN_ALLOCATION"
  | "REBALANCE"
  | "TAKE_PROFIT"
  | "STOP_LOSS"
  | "STABLE_RESERVE"
  | "MAX_VOLATILITY";

export type AutomationTrigger =
  | "DRIFT_EXCEEDED"
  | "ALLOCATION_LIMIT"
  | "STABLECOIN_BELOW"
  | "FTSO_PRICE_MOVE"
  | "FDC_EVENT";

export interface FAsset {
  symbol: FAssetSymbol;
  name: string;
  chain: string;
  color: string;
  price: number;
  change24h: number;
}

export interface Allocation {
  asset: FAssetSymbol;
  percent: number;
}

export interface ProductRule {
  id: string;
  kind: RuleKind;
  label: string;
  condition: string;
  action: string;
}

export interface AutomationRule {
  id: string;
  trigger: AutomationTrigger;
  threshold: string;
  action: string;
  source: "Internal" | "FTSO" | "FDC";
}

export interface AssetProduct {
  id: string;
  name: string;
  ticker: string;
  creator: string;
  description: string;
  category: Category;
  risk: RiskLevel;
  tvl: number;
  performance: number;
  forks: number;
  clones: number;
  favoriteCount: number;
  allocations: Allocation[];
  rules: ProductRule[];
  automations: AutomationRule[];
  version: string;
  publishedAt: string;
}

export const productSchema = z.object({
  name: z.string().min(3).max(80),
  ticker: z.string().min(2).max(8).regex(/^[A-Z0-9]+$/),
  description: z.string().min(20).max(1000),
  category: z.enum(categories),
  risk: z.enum(riskLevels),
  allocations: z
    .array(z.object({ asset: z.enum(["FBTC", "FXRP", "FDOGE", "FETH", "USDC"]), percent: z.number().min(0).max(100) }))
    .refine((items) => items.reduce((sum, item) => sum + item.percent, 0) === 100, "Allocations must total 100")
});

export const fAssets: FAsset[] = [
  { symbol: "FBTC", name: "Flare Bitcoin", chain: "Bitcoin", color: "#f7931a", price: 67240, change24h: 2.4 },
  { symbol: "FXRP", name: "Flare XRP", chain: "XRP Ledger", color: "#35a7ff", price: 0.62, change24h: -0.8 },
  { symbol: "FDOGE", name: "Flare Dogecoin", chain: "Dogecoin", color: "#c2a633", price: 0.15, change24h: 3.2 },
  { symbol: "FETH", name: "Flare Ether", chain: "Ethereum", color: "#8b5cf6", price: 3520, change24h: 1.1 },
  { symbol: "USDC", name: "USD Coin", chain: "Circle", color: "#2775ca", price: 1, change24h: 0.01 }
];

export const mockProducts: AssetProduct[] = [
  {
    id: "ai-growth-01",
    name: "AI Growth Basket",
    ticker: "AIGB",
    creator: "Forge Labs",
    description: "A medium-risk cross-chain portfolio weighted toward programmable growth assets with a stable reserve.",
    category: "AI",
    risk: "Medium",
    tvl: 1420000,
    performance: 18.7,
    forks: 128,
    clones: 914,
    favoriteCount: 3400,
    allocations: [
      { asset: "FETH", percent: 42 },
      { asset: "FBTC", percent: 28 },
      { asset: "FXRP", percent: 15 },
      { asset: "USDC", percent: 15 }
    ],
    rules: [
      { id: "r1", kind: "REBALANCE", label: "Monthly rebalance", condition: "Every 30 days", action: "Return to target weights" },
      { id: "r2", kind: "STABLE_RESERVE", label: "Reserve guard", condition: "USDC below 12%", action: "Buy USDC until 15%" }
    ],
    automations: [
      { id: "a1", trigger: "DRIFT_EXCEEDED", threshold: "10%", action: "Rebalance", source: "Internal" },
      { id: "a2", trigger: "FTSO_PRICE_MOVE", threshold: "7% daily move", action: "Run risk simulation", source: "FTSO" }
    ],
    version: "1.4.2",
    publishedAt: "2026-06-18"
  },
  {
    id: "stable-yield-02",
    name: "Stable Yield Core",
    ticker: "SYC",
    creator: "Northstar DAO",
    description: "A low-volatility treasury product balancing FAssets with a larger stablecoin position and conservative rebalance rules.",
    category: "Treasury",
    risk: "Low",
    tvl: 890000,
    performance: 7.3,
    forks: 46,
    clones: 210,
    favoriteCount: 980,
    allocations: [
      { asset: "USDC", percent: 50 },
      { asset: "FBTC", percent: 20 },
      { asset: "FETH", percent: 20 },
      { asset: "FXRP", percent: 10 }
    ],
    rules: [
      { id: "r3", kind: "MAX_VOLATILITY", label: "Volatility cap", condition: "30 day volatility above 16%", action: "Increase USDC reserve" }
    ],
    automations: [{ id: "a3", trigger: "STABLECOIN_BELOW", threshold: "45%", action: "Sell excess growth allocation", source: "Internal" }],
    version: "2.0.0",
    publishedAt: "2026-05-29"
  },
  {
    id: "meme-momentum-03",
    name: "Meme Momentum Index",
    ticker: "MMI",
    creator: "Signal Syndicate",
    description: "An experimental product for investors who want transparent exposure to high-beta community assets.",
    category: "Memes",
    risk: "Experimental",
    tvl: 310000,
    performance: 33.8,
    forks: 88,
    clones: 520,
    favoriteCount: 1500,
    allocations: [
      { asset: "FDOGE", percent: 45 },
      { asset: "FXRP", percent: 25 },
      { asset: "FETH", percent: 20 },
      { asset: "USDC", percent: 10 }
    ],
    rules: [
      { id: "r4", kind: "STOP_LOSS", label: "Drawdown brake", condition: "Basket down 18%", action: "Move 30% into USDC" }
    ],
    automations: [{ id: "a4", trigger: "FDC_EVENT", threshold: "Trusted community event", action: "Pause new deposits", source: "FDC" }],
    version: "0.9.8",
    publishedAt: "2026-07-02"
  }
];

export interface FlarePriceFeed {
  getUsdPrice(symbol: FAssetSymbol): Promise<number>;
}

export interface TrustedEventConnector {
  verifyEvent(eventId: string, payloadHash: string): Promise<boolean>;
}
