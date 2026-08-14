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
  /** Coston2 transaction that recorded this product, when created through the app. */
  txHash?: string;
  /** Present on clones — the product this one was forked from. */
  forkedFrom?: { id: string; name: string; creator: string };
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

/* -------------------------------------------------------------------------- */
/*                             AI suggestion engine                            */
/* -------------------------------------------------------------------------- */

export interface AiSuggestion {
  name: string;
  ticker: string;
  description: string;
  category: Category;
  risk: RiskLevel;
  allocations: Allocation[];
  rules: ProductRule[];
  automations: AutomationRule[];
  rationale: string[];
}

const riskProfiles: Record<RiskLevel, Allocation[]> = {
  Low: [
    { asset: "USDC", percent: 50 },
    { asset: "FBTC", percent: 22 },
    { asset: "FETH", percent: 18 },
    { asset: "FXRP", percent: 10 }
  ],
  Medium: [
    { asset: "FETH", percent: 35 },
    { asset: "FBTC", percent: 30 },
    { asset: "FXRP", percent: 20 },
    { asset: "USDC", percent: 15 }
  ],
  High: [
    { asset: "FETH", percent: 40 },
    { asset: "FBTC", percent: 25 },
    { asset: "FDOGE", percent: 20 },
    { asset: "FXRP", percent: 10 },
    { asset: "USDC", percent: 5 }
  ],
  Experimental: [
    { asset: "FDOGE", percent: 45 },
    { asset: "FXRP", percent: 25 },
    { asset: "FETH", percent: 22 },
    { asset: "USDC", percent: 8 }
  ]
};

const riskKeywords: Array<[RiskLevel, string[]]> = [
  ["Low", ["low risk", "low-risk", "conservative", "stable", "safe", "capital preservation", "treasury", "defensive"]],
  ["Experimental", ["experimental", "degen", "meme", "moonshot", "yolo", "high beta", "speculative"]],
  ["High", ["high risk", "high-risk", "aggressive", "growth", "maximum", "leveraged"]],
  ["Medium", ["medium", "balanced", "moderate", "diversified"]]
];

const categoryKeywords: Array<[Category, string[]]> = [
  ["AI", ["ai", "artificial intelligence", "machine learning", "agent"]],
  ["Gaming", ["gaming", "game", "metaverse", "nft"]],
  ["Yield", ["yield", "income", "apy", "staking", "interest"]],
  ["Treasury", ["treasury", "dao", "reserve", "corporate", "runway"]],
  ["Stable", ["stable", "stablecoin", "pegged", "dollar"]],
  ["Memes", ["meme", "doge", "community", "viral"]],
  ["Institutions", ["institution", "fund", "compliance", "regulated", "custody"]],
  ["Cross-chain", ["cross-chain", "crosschain", "bridge", "interoperable", "multi-chain"]],
  ["Experimental", ["experimental", "prototype", "testing"]],
  ["DeFi", ["defi", "lending", "liquidity", "swap", "amm"]]
];

const assetKeywords: Array<[FAssetSymbol, string[]]> = [
  ["FBTC", ["btc", "bitcoin", "fbtc"]],
  ["FETH", ["eth", "ether", "ethereum", "feth"]],
  ["FXRP", ["xrp", "ripple", "fxrp"]],
  ["FDOGE", ["doge", "dogecoin", "fdoge"]],
  ["USDC", ["usdc", "stablecoin", "dollar", "cash"]]
];

const cadenceKeywords: Array<[string, string[]]> = [
  ["Every 7 days", ["weekly", "every week", "each week"]],
  ["Every 24 hours", ["daily", "every day", "each day"]],
  ["Every 90 days", ["quarterly", "every quarter"]],
  ["Every 30 days", ["monthly", "every month", "each month"]]
];

function matchKeyword<T>(prompt: string, table: Array<[T, string[]]>): T | undefined {
  for (const [value, keywords] of table) {
    if (keywords.some((keyword) => prompt.includes(keyword))) return value;
  }
  return undefined;
}

/** Scale a set of weights so they sum to exactly 100 without drifting on rounding. */
export function normalizeAllocations(allocations: Allocation[]): Allocation[] {
  const cleaned = allocations.filter((item) => item.percent > 0);
  if (cleaned.length === 0) return [];

  const total = cleaned.reduce((sum, item) => sum + item.percent, 0);
  const scaled = cleaned.map((item) => ({ ...item, percent: Math.floor((item.percent / total) * 100) }));
  const drift = 100 - scaled.reduce((sum, item) => sum + item.percent, 0);

  // Hand the rounding remainder to the largest position so the total lands on 100.
  const largest = scaled.reduce((best, item, index) => (item.percent > scaled[best].percent ? index : best), 0);
  scaled[largest] = { ...scaled[largest], percent: scaled[largest].percent + drift };

  return scaled;
}

function tickerFrom(name: string): string {
  const letters = name
    .split(/\s+/)
    .map((word) => word.replace(/[^a-zA-Z0-9]/g, ""))
    .filter(Boolean)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("");

  const candidate = letters.slice(0, 5);
  return candidate.length >= 2 ? candidate : "FORGE";
}

/**
 * Deterministically turns a natural language brief into a draft product.
 * Shared by the API route and the web client so the AI builder still works
 * when the API is unreachable.
 */
export function generateSuggestion(rawPrompt: string): AiSuggestion {
  const prompt = rawPrompt.toLowerCase().trim();

  const risk = matchKeyword(prompt, riskKeywords) ?? "Medium";
  const category = matchKeyword(prompt, categoryKeywords) ?? "AI";
  const cadence = matchKeyword(prompt, cadenceKeywords) ?? "Every 30 days";

  const requested = assetKeywords.filter(([, keywords]) => keywords.some((keyword) => prompt.includes(keyword))).map(([symbol]) => symbol);

  const base = riskProfiles[risk];
  // Named assets are overweighted inside the risk profile rather than replacing
  // it, so a brief that mentions one asset still produces a diversified basket.
  const weighted = [
    ...base.map((item) => ({ ...item, percent: requested.includes(item.asset) ? item.percent * 1.75 : item.percent })),
    // An asset named in the brief but absent from the profile is added at a modest weight.
    ...requested.filter((asset) => !base.some((item) => item.asset === asset)).map((asset) => ({ asset, percent: 18 }))
  ];
  const allocations = normalizeAllocations(weighted);

  const name = `${category} ${risk === "Low" ? "Reserve" : risk === "Experimental" ? "Frontier" : "Navigator"}`;
  const stableFloor = allocations.find((item) => item.asset === "USDC")?.percent ?? 0;

  const rules: ProductRule[] = [
    { id: "ai-rule-rebalance", kind: "REBALANCE", label: "Scheduled rebalance", condition: cadence, action: "Return to target allocation" }
  ];

  if (stableFloor > 0) {
    rules.push({
      id: "ai-rule-reserve",
      kind: "STABLE_RESERVE",
      label: "Stable reserve floor",
      condition: `USDC below ${Math.max(stableFloor - 3, 1)}%`,
      action: `Buy USDC until ${stableFloor}%`
    });
  }

  if (risk === "High" || risk === "Experimental") {
    rules.push({ id: "ai-rule-stop", kind: "STOP_LOSS", label: "Drawdown brake", condition: "Basket down 18%", action: "Move 30% into USDC" });
  } else {
    // The cap applies to growth assets only, and must sit above the largest
    // target weight — otherwise it would fight the allocation it ships with.
    const largestGrowth = Math.max(0, ...allocations.filter((item) => item.asset !== "USDC").map((item) => item.percent));
    rules.push({
      id: "ai-rule-cap",
      kind: "MAX_ALLOCATION",
      label: "Concentration cap",
      condition: `Any non-stable asset above ${Math.max(largestGrowth + 10, 40)}%`,
      action: "Trim excess into USDC"
    });
  }

  const automations: AutomationRule[] = [
    { id: "ai-auto-drift", trigger: "DRIFT_EXCEEDED", threshold: risk === "Low" ? "5%" : "10%", action: "Rebalance portfolio", source: "Internal" },
    { id: "ai-auto-ftso", trigger: "FTSO_PRICE_MOVE", threshold: "7% daily move", action: "Run risk simulation", source: "FTSO" }
  ];

  const rationale = [
    `Read the brief as a ${risk.toLowerCase()}-risk ${category} product.`,
    requested.length > 0
      ? `Prioritised the assets you named (${requested.join(", ")}) and renormalised the basket to 100%.`
      : `No specific assets named, so a standard ${risk.toLowerCase()}-risk basket was used.`,
    `Rebalance cadence set to "${cadence.toLowerCase()}".`,
    `${rules.length} rules and ${automations.length} automations attached, including an FTSO price-move trigger.`
  ];

  return {
    name,
    ticker: tickerFrom(name),
    description: `An AI-drafted ${risk.toLowerCase()}-risk ${category} product built from the brief: "${rawPrompt.trim() || "balanced Flare exposure"}". Review the allocation, rules, and automation before publishing.`,
    category,
    risk,
    allocations,
    rules,
    automations,
    rationale
  };
}

/**
 * Flare Coston2 testnet only.
 *
 * This project deliberately targets a single network. Coston2 is the test
 * network for Flare Mainnet, its gas token has no monetary value, and it can be
 * topped up for free from the faucet below. Nothing here should ever be pointed
 * at mainnet.
 */
export const FLARE_TESTNET = {
  name: "Flare Testnet Coston2",
  shortName: "Coston2",
  chainId: 114,
  /** Same chain id, hex-encoded — the form every EIP-1193 wallet method expects. */
  chainIdHex: "0x72",
  nativeCurrency: { name: "Coston2 Flare", symbol: "C2FLR", decimals: 18 },
  rpcUrl: "https://coston2-api.flare.network/ext/C/rpc",
  explorerUrl: "https://coston2-explorer.flare.network",
  faucetUrl: "https://faucet.flare.network/coston2",
  docsUrl: "https://dev.flare.network"
} as const;

export function explorerAddressUrl(address: string) {
  return `${FLARE_TESTNET.explorerUrl}/address/${address}`;
}

export function explorerTxUrl(hash: string) {
  return `${FLARE_TESTNET.explorerUrl}/tx/${hash}`;
}

/* -------------------------------------------------------------------------- */
/*                          Newcomer-facing explanations                       */
/* -------------------------------------------------------------------------- */

export interface Concept {
  id: string;
  /** The jargon term as it appears in the UI. */
  term: string;
  /** What the acronym actually stands for, when it is one. */
  expansion?: string;
  /** One sentence a complete newcomer can follow. No jargon allowed here. */
  plain: string;
  /** Why anyone should care. */
  whyItMatters: string;
  /** How this specific app uses it, so the concept is not abstract. */
  inThisApp: string;
  /** A concrete, everyday comparison. */
  analogy: string;
}

export const concepts: Concept[] = [
  {
    id: "interoperable-asset",
    term: "Interoperable asset",
    plain:
      "A coin that normally lives on its own separate blockchain, made usable on Flare without giving up what it is.",
    whyItMatters:
      "Bitcoin, XRP and Dogecoin hold enormous value but their own blockchains cannot run programs. Their value is effectively stuck. Making them interoperable means that value can finally be used by software.",
    inThisApp:
      "Every product you build here is composed of interoperable assets, so a single product can hold Bitcoin, XRP and Dogecoin exposure at the same time.",
    analogy:
      "Cash from four different countries is useless in one shop. Interoperability is the exchange desk that lets you spend all of it in the same place."
  },
  {
    id: "fasset",
    term: "FAsset",
    plain:
      "A token on Flare that is backed one-for-one by a real coin held on its original blockchain, so it can be used inside programs.",
    whyItMatters:
      "Bitcoin cannot run smart contracts. An FAsset is a stand-in for that Bitcoin which can, while the real coin stays locked and accounted for as backing.",
    inThisApp:
      "FBTC, FXRP, FDOGE and FETH are the building blocks you pick in the Assets step. Choosing FBTC means your product tracks Bitcoin.",
    analogy:
      "A coat check ticket. The ticket is not the coat, but it is backed by a specific coat and is far easier to carry around."
  },
  {
    id: "ftso",
    term: "FTSO",
    expansion: "Flare Time Series Oracle",
    plain: "Flare's built-in price feed that tells smart contracts what each asset is currently worth.",
    whyItMatters:
      "A contract cannot browse an exchange. Without a trustworthy price source it cannot know when a portfolio has drifted away from its targets, so it could never rebalance itself.",
    inThisApp:
      "Product valuation and every percentage-based rule read prices through the FTSO interface. Swap the mock feed for the live one and the rules keep working unchanged.",
    analogy:
      "The price board above a currency exchange counter. Everyone in the building reads the same board, so nobody argues about the rate."
  },
  {
    id: "fdc",
    term: "FDC",
    expansion: "Flare Data Connector",
    plain:
      "A service that lets a Flare contract confirm that something really happened on another blockchain or in the outside world.",
    whyItMatters:
      "Contracts are sealed off from the outside world by design. The FDC is the verified doorway, so automation can react to real events instead of blindly trusting whoever submits them.",
    inThisApp:
      "Automations with an FDC source wait for a verified external event before firing — for example pausing deposits when a confirmed incident is reported.",
    analogy:
      "A notary. Anyone can claim a document is genuine; a notary is the party everyone agrees to trust about it."
  },
  {
    id: "asset-product",
    term: "Asset Product",
    plain:
      "The thing you build on this site: a named basket of assets plus the written rules for how it manages itself.",
    whyItMatters:
      "Normally this requires writing and auditing a smart contract. Here the composition and rules are configuration, so the idea is what takes effort rather than the code.",
    inThisApp:
      "The seven-step builder produces one Asset Product. Publishing it puts it in the marketplace where others can inspect and clone it.",
    analogy:
      "A recipe. It lists the ingredients and the method, and anyone can follow it or adapt it into their own version."
  },
  {
    id: "allocation",
    term: "Allocation",
    plain: "The share of a product held in each asset, written as percentages that add up to 100%.",
    whyItMatters:
      "Allocation is the single biggest driver of how a portfolio behaves. Holding 80% Bitcoin behaves nothing like holding 80% stablecoins.",
    inThisApp:
      "The Allocation step enforces a total of exactly 100%. Publishing is blocked until it balances, because a product that does not add up cannot be priced.",
    analogy: "Slices of a pie. You can cut them any size you like, but the slices still have to make one whole pie."
  },
  {
    id: "rebalancing",
    term: "Rebalancing",
    plain: "Buying and selling to bring a product back to its target percentages after prices move them off target.",
    whyItMatters:
      "Winners grow into an oversized share of a portfolio and quietly increase its risk. Rebalancing sells some of what rose and buys what lagged, keeping risk where you set it.",
    inThisApp:
      "Add a REBALANCE rule with a cadence such as every 30 days, or a drift automation that fires whenever weights move too far.",
    analogy:
      "Trimming a hedge. Left alone one side grows out of shape; a regular trim returns it to the shape you chose."
  },
  {
    id: "drift",
    term: "Drift",
    plain: "How far a product's current percentages have wandered from the targets you set.",
    whyItMatters:
      "Drift is the trigger that makes rebalancing automatic rather than something you have to remember to do.",
    inThisApp:
      "A DRIFT_EXCEEDED automation with a 10% threshold rebalances the product as soon as any weight is 10% away from its target.",
    analogy: "A thermostat. You set the temperature once, and it acts only when the room strays too far from it."
  },
  {
    id: "clone",
    term: "Clone / fork",
    plain: "Making your own editable copy of someone else's published product.",
    whyItMatters:
      "Good strategies can spread and improve instead of staying locked to one author, while the original author still gets credit.",
    inThisApp:
      "Clone on any marketplace card creates a copy owned by your address. The original keeps its attribution and its fork count goes up.",
    analogy: "Copying a recipe from a friend and adjusting the seasoning. Everyone still knows whose recipe it started as."
  },
  {
    id: "stablecoin",
    term: "Stablecoin",
    plain: "A token designed to stay worth about one US dollar instead of moving up and down.",
    whyItMatters:
      "It is the calm part of a portfolio. Raising the stablecoin share is the simplest way to reduce how much a product swings.",
    inThisApp:
      "USDC is the stable option. Low-risk products the AI drafts lean on it heavily; experimental ones hold very little.",
    analogy: "The cash in your wallet next to your investments. It does not grow, but it does not lurch around either."
  },
  {
    id: "testnet",
    term: "Testnet",
    plain: "A practice copy of the real blockchain, using coins that are free and worth nothing.",
    whyItMatters:
      "You can deploy, break and redeploy things without risking real money. It is where every serious project rehearses first.",
    inThisApp: `This project targets ${FLARE_TESTNET.name} and nothing else. Its ${FLARE_TESTNET.nativeCurrency.symbol} gas token is free from the faucet.`,
    analogy: "A flight simulator. Same controls and same procedures, but a crash costs you nothing."
  },
  {
    id: "gas",
    term: "Gas",
    plain: "The small fee paid to the network to run a transaction.",
    whyItMatters: "It stops anyone from spamming the network with endless free work, and it pays whoever processes your transaction.",
    inThisApp: `Publishing a product on Coston2 costs ${FLARE_TESTNET.nativeCurrency.symbol}, which you get free from the faucet.`,
    analogy: "Postage. The letter is yours, but delivering it costs a stamp."
  }
];

export const conceptById = Object.fromEntries(concepts.map((concept) => [concept.id, concept])) as Record<string, Concept>;
