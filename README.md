# Flare Forge

Flare Forge is the **"Shopify for interoperable financial products."** It lets anyone create, clone, publish, and version programmable Asset Products built from FAssets, allocation rules, automation, and marketplace metadata — without writing Solidity.

> **Testnet only.** This project targets **Flare Testnet Coston2** and nothing else. Its `C2FLR` gas token is free from the faucet and has no monetary value. Flare Mainnet is deliberately not configured anywhere, including the Hardhat network config.

## The problem it solves

Bitcoin, XRP and Dogecoin hold enormous value, but their blockchains cannot run programs — they move coins and little else. That value cannot participate in anything automated.

Flare *can* run programs and is built to represent coins from other chains, so a locked Bitcoin becomes an FBTC token that software can use. Flare also ships the two services those programs need: **FTSO** for prices and the **FDC** for verifying outside events.

Even with all that available, turning an idea into a working product still meant writing, auditing and deploying a smart contract. Flare Forge removes that step: you describe the basket and its rules in a form, and it produces the product.

## Built for newcomers

The site assumes no prior crypto knowledge:

- **Start here** section — the problem, the four core ideas, and a four-step walkthrough of what publishing actually does.
- **Inline explainers** — a question-mark icon next to jargon anywhere in the app reveals a plain-English definition and an everyday analogy without leaving the page.
- **Glossary** — every term defined with *what it is*, *why it matters*, *how this site uses it*, and *think of it like*.

All of that copy lives in one place, `packages/shared/src/flare.ts`, so the tooltips, glossary and learn cards can never drift apart.

## Network

| | |
|---|---|
| Network | Flare Testnet Coston2 |
| Chain ID | `114` |
| Gas token | `C2FLR` (free, no monetary value) |
| RPC | `https://coston2-api.flare.network/ext/C/rpc` |
| Explorer | `https://coston2-explorer.flare.network` |
| Faucet | `https://faucet.flare.network/coston2` |

## Stack

- Next.js, TypeScript, TailwindCSS, Framer Motion, Recharts, Zustand
- Node.js, Express, Zod
- Prisma with Supabase (PostgreSQL)
- Solidity contract scaffolding with Flare-ready oracle and event interfaces

## Project Structure

- `apps/web` — Next.js App Router frontend (routes below)
- `apps/api` — typed REST API for products, rules, marketplace, and AI suggestions
- `packages/shared` — product types, mock data, validation schemas, Coston2 config, concept copy, AI engine
- `prisma` — database schema and seed data
- `contracts` — factory, product, marketplace, registry, treasury, and Flare interface scaffolds

### Routes

| Route | Page |
|---|---|
| `/` | Home — hero and entry points to everything else |
| `/learn` | Start here — the problem, the four core ideas, how publishing works |
| `/dashboard` | Portfolio value, published products, clone activity, performance |
| `/marketplace` | Browse, search, filter, clone and favourite published products |
| `/builder` | The seven-step visual Asset Product builder |
| `/ai-builder` | Natural language brief to a draft product |
| `/glossary` | Every technical term, defined in plain English |
| `/account` | Your published products, clones, favourites and transaction history |
| `/faq` | Common questions |

Cross-page state (wallet, builder draft, published products, favourites) lives in Zustand stores, so it survives client-side navigation. The product detail modal is mounted in the root layout and can therefore be opened from any route.

## Setup

1. **Clone and install:**

```bash
npm install
```

2. **Create your `.env`:**

```bash
cp .env.example .env
```

| Variable | Where to get it |
|---|---|
| `DATABASE_URL` | Supabase Dashboard → Settings → Database → Connection String (URI). Use the **pooled** string. |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase Dashboard → Settings → API → Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase Dashboard → Settings → API → `anon` `public` key |
| `FLARE_RPC_URL` | Pre-filled with the public Coston2 endpoint. No signup needed. |
| `DEPLOYER_PRIVATE_KEY` | Only needed to deploy contracts. Use a **throwaway** key, never one holding real funds. Leave blank to skip. |
| `IPFS_GATEWAY_URL` | Pre-filled with the public IPFS gateway. No signup needed. |

3. **Run it:**

```bash
npm run db:generate
npm run dev
```

Run the API in a second terminal when needed:

```bash
npm run dev:api
```

> Do not run `npm run build` while `npm run dev` is running — both write to `apps/web/.next` and the collision breaks the dev server. If it happens, delete `apps/web/.next` and restart.

## Deploying contracts to Coston2

1. Get free gas from the [Coston2 faucet](https://faucet.flare.network/coston2).
2. Put a throwaway private key in `DEPLOYER_PRIVATE_KEY`.
3. Deploy:

```bash
npm --workspace contracts run deploy:coston2
```

The script refuses to run against any chain other than `114`, so it cannot be pointed at mainnet by accident. It prints an explorer link for every deployed contract.

## Database

The Prisma schema models users, products, allocations, rules, versions, forks, favorites, comments, and transactions:

```bash
npm run db:push
npm run db:seed
```

## AI Builder

The AI builder turns a natural language brief into a draft product (name, ticker, category, risk, allocation, rules, automations). The suggestion engine lives in `packages/shared` and is used by both sides:

- The web app calls `POST /ai/suggest` on the API first.
- If the API is not running, it falls back to the same engine bundled in the client and labels the result as locally generated.

This means the AI builder works with or without `npm run dev:api`.

## Wallet and transactions

You connect **your own wallet** — the app never holds keys and never signs on your behalf.

- Connect uses EIP-1193 (`window.ethereum`), so MetaMask and other EVM browser wallets work.
- On connect it verifies the chain and offers to switch to Coston2, adding the network to your wallet if it has never seen it.
- **Publishing and cloning each send one real transaction that you sign.** Each deploys a tiny record contract whose bytecode *is* the product metadata (the SSTORE2 data-contract pattern), so the record is publicly readable on the Coston2 explorer without the factory contract needing to be deployed first. Swap `sendMetadataTransaction` in `features/wallet/ethereum.ts` for a factory call once `AssetProductFactory` is live — the call sites only consume the tx hash.

  > Why a contract creation rather than a plain send with calldata? Flare inherits the Avalanche C-chain rule that *"external transactions to internal accounts cannot include data"* — an EOA cannot send calldata to another EOA. Note that `eth_estimateGas` still succeeds for such a transaction; the rule is enforced when the transaction is submitted, so it only shows up at signing time.
- Transactions are tracked to confirmation and listed under `/account` with explorer links.
- Your published products, clones, favourites and history persist in `localStorage`, so a page reload mid-demo does not lose anything.

Requirements before publishing: a connected wallet, on Coston2, holding some free `C2FLR` from the [faucet](https://faucet.flare.network/coston2). The publish step shows all of these as a live checklist.

## Flare Integration Strategy

Live Flare services sit behind clean interfaces. The UI and API use FAsset symbols and mock FTSO valuations today, while the contracts expose oracle and trusted-event hooks that can be swapped for live FTSO and Flare Data Connector implementations on Coston2 without touching the UI or data model. The FAsset symbols shipped here are simulated representations for the scaffold rather than live FAsset deployments.

## Notes

This scaffold is a maintainable foundation rather than a throwaway prototype. Authentication, wallet signatures, IPFS writes, and live contract deployment are represented by integration boundaries so they can be completed with real credentials and network configuration.
