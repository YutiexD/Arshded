import "dotenv/config";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import { fAssets, generateSuggestion, mockProducts, productSchema, type AssetProduct, type FlarePriceFeed, type FAssetSymbol } from "@flare-forge/shared";

const app = express();
const port = Number(process.env.API_PORT ?? 4000);

const mockPriceFeed: FlarePriceFeed = {
  async getUsdPrice(symbol: FAssetSymbol) {
    return fAssets.find((asset) => asset.symbol === symbol)?.price ?? 0;
  }
};

// The dev server may be reached over either hostname, so allow both forms of
// the configured origin rather than a single exact string.
const configuredOrigin = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
const allowedOrigins = Array.from(
  new Set([configuredOrigin, configuredOrigin.replace("localhost", "127.0.0.1"), configuredOrigin.replace("127.0.0.1", "localhost")])
);

const isProduction = process.env.NODE_ENV === "production";
// Dev servers get bumped to another port whenever 3000 is taken, so outside
// production any loopback origin is accepted rather than failing the request.
const LOOPBACK_ORIGIN = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/;

app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      // Same-origin and non-browser callers send no Origin header.
      if (!origin || allowedOrigins.includes(origin) || (!isProduction && LOOPBACK_ORIGIN.test(origin))) {
        callback(null, true);
        return;
      }
      callback(new Error(`Origin ${origin} is not allowed`));
    }
  })
);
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
  const prompt = String(req.body?.prompt ?? "").trim();

  if (prompt.length < 8) {
    res.status(422).json({ error: "Prompt must be at least 8 characters" });
    return;
  }

  res.json({ data: generateSuggestion(prompt) });
});

app.use((_req, res) => {
  res.status(404).json({ error: "Route not found" });
});

app.use((error: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error("[api]", error.message);
  res.status(500).json({ error: "Internal server error" });
});

const server = app.listen(port, () => {
  console.log(`Flare Forge API listening on http://localhost:${port}`);
});

server.on("error", (error: NodeJS.ErrnoException) => {
  if (error.code === "EADDRINUSE") {
    console.error(`Port ${port} is already in use. Set API_PORT to a free port or stop the existing process.`);
    process.exit(1);
  }
  throw error;
});
