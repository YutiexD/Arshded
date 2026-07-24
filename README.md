# Flare Forge

Flare Forge is a production-oriented scaffold for creating, cloning, publishing, and managing interoperable financial products built from FAssets, allocation rules, automation, and marketplace metadata.

## Stack

- Next.js, TypeScript, TailwindCSS, Framer Motion, Recharts, Zustand
- Node.js, Express, Zod
- Prisma with PostgreSQL/Supabase
- Solidity smart contract scaffolding with Flare-ready oracle and event interfaces

## Project Structure

- `apps/web` - user-facing product builder, marketplace, dashboard, portfolio, profiles, and AI builder mock
- `apps/api` - typed REST API for products, rules, marketplace, and AI portfolio suggestions
- `packages/shared` - shared product types, mock data, validation schemas, and Flare integration interfaces
- `prisma` - database schema and seed data
- `contracts` - factory, product, marketplace, registry, treasury, and Flare interface scaffolds

## Setup

```bash
npm install
cp .env.example .env
npm run db:generate
npm run dev
```

Run the API in a second terminal when needed:

```bash
npm run dev:api
```

## Database

The Prisma schema models users, products, allocations, rules, versions, forks, favorites, comments, and transactions. For Supabase, set `DATABASE_URL` to the pooled PostgreSQL connection string, then run:

```bash
npm run db:push
npm run db:seed
```

## Flare Integration Strategy

Live Flare services are intentionally abstracted behind clean interfaces. The UI and API use FAsset symbols and mock FTSO valuations today, while contracts expose oracle and trusted event hooks that can be replaced with FTSO and Flare Data Connector implementations later.

## Notes

This scaffold is designed as a maintainable foundation rather than a throwaway prototype. Authentication, wallet signatures, IPFS writes, and production contract deployment are represented by integration boundaries so they can be completed with real credentials and network configuration.
