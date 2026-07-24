import "dotenv/config";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import { fAssets, mockProducts, productSchema, type AssetProduct, type FlarePriceFeed, type FAssetSymbol } from "@flare-forge/shared";

const app = express();
const port = Number(process.env.API_PORT ?? 4000);

const mockPriceFeed: FlarePriceFeed = {
  async getUsdPrice(symbol: FAssetSymbol) {
    return fAssets.find((asset) => asset.symbol === symbol)?.price ?? 0;
  }
};

app.use(helmet());
app.use(cors({ origin: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000" }));
app.use(express.json());
app.use(morgan("dev"));

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "flare-forge-api" });
});

app.get("/assets", (_req, res) => {
  res.json({ data: fAssets });
});

app.get("/products", (req, res) => {
  const search = String(req.query.search ?? "").toLowerCase();
  const risk = String(req.query.risk ?? "");
  const category = String(req.query.category ?? "");
  const data = mockProducts.filter((product) => {
    const matchesSearch = !search || [product.name, product.creator, product.category, product.risk, product.ticker].join(" ").toLowerCase().includes(search);
    const matchesRisk = !risk || product.risk === risk;
    const matchesCategory = !category || product.category === category;
    return matchesSearch && matchesRisk && matchesCategory;
  });

  res.json({ data });
});

app.get("/products/:id", (req, res) => {
  const product = mockProducts.find((item) => item.id === req.params.id);
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }
  res.json({ data: product });
});

app.post("/products", (req, res) => {
  const parsed = productSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(422).json({ error: "Invalid product", issues: parsed.error.flatten() });
    return;
  }

  const product: AssetProduct = {
    id: parsed.data.ticker.toLowerCase(),
    creator: "Connected Wallet",
    tvl: 0,
    performance: 0,
    forks: 0,
    clones: 0,
    favoriteCount: 0,
    rules: [],
    automations: [],
    version: "1.0.0",
    publishedAt: new Date().toISOString(),
    ...parsed.data
  };

  res.status(201).json({ data: product });
});

app.post("/products/:id/clone", (req, res) => {
  const product = mockProducts.find((item) => item.id === req.params.id);
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  res.status(201).json({
    data: {
      ...product,
      id: `${product.id}-clone`,
      name: `${product.name} Clone`,
      creator: "Connected Wallet",
      version: "1.0.0",
      forks: 0,
      clones: 0
    },
    attribution: { originalCreator: product.creator, originalProductId: product.id }
  });
});

app.get("/valuation/:id", async (req, res) => {
  const product = mockProducts.find((item) => item.id === req.params.id);
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  const prices = await Promise.all(product.allocations.map(async (allocation) => ({ ...allocation, price: await mockPriceFeed.getUsdPrice(allocation.asset) })));
  res.json({ data: { productId: product.id, prices, source: "Mock FTSO adapter" } });
});

app.post("/ai/suggest", (req, res) => {
  const prompt = String(req.body.prompt ?? "");
  const conservative = prompt.toLowerCase().includes("low") || prompt.toLowerCase().includes("stable");
  res.json({
    data: {
      name: conservative ? "Stable AI Treasury" : "AI Yield Navigator",
      ticker: conservative ? "SAIT" : "AIYN",
      risk: conservative ? "Low" : "Medium",
      allocations: conservative
        ? [{ asset: "USDC", percent: 45 }, { asset: "FBTC", percent: 25 }, { asset: "FETH", percent: 20 }, { asset: "FXRP", percent: 10 }]
        : [{ asset: "FETH", percent: 35 }, { asset: "FBTC", percent: 30 }, { asset: "FXRP", percent: 20 }, { asset: "USDC", percent: 15 }],
      rules: ["Monthly rebalance", "Rebalance when drift exceeds 10%", "Maintain stablecoin reserve"],
      description: "AI-generated starter product. Review allocation, risk, and automation before publishing."
    }
  });
});

app.listen(port, () => {
  console.log(`Flare Forge API listening on http://localhost:${port}`);
});
