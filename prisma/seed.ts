import { PrismaClient } from "@prisma/client";
import { mockProducts } from "../packages/shared/src/index";

const prisma = new PrismaClient();

async function main() {
  const creator = await prisma.user.upsert({
    where: { walletAddress: "0xForgeLabs" },
    update: {},
    create: {
      walletAddress: "0xForgeLabs",
      displayName: "Forge Labs",
      bio: "Creator of interoperable Asset Product templates.",
      followers: 12400
    }
  });

  for (const product of mockProducts) {
    await prisma.product.create({
      data: {
        name: product.name,
        ticker: product.ticker,
        description: product.description,
        category: product.category,
        risk: product.risk,
        tvl: product.tvl,
        performance: product.performance,
        status: "published",
        creatorId: creator.id,
        allocations: {
          create: product.allocations.map((allocation) => ({
            assetSymbol: allocation.asset,
            percent: allocation.percent
          }))
        },
        rules: {
          create: [
            ...product.rules.map((rule) => ({
              kind: rule.kind,
              label: rule.label,
              condition: rule.condition,
              action: rule.action,
              source: "Internal"
            })),
            ...product.automations.map((rule) => ({
              kind: "REBALANCE" as const,
              label: rule.trigger,
              condition: rule.threshold,
              action: rule.action,
              source: rule.source
            }))
          ]
        },
        versions: {
          create: {
            semver: product.version,
            changelog: "Initial seeded marketplace version."
          }
        }
      }
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
