import { prisma } from "@muld/shared";
import { STRATEGY_CONFIG } from "@muld/shared";

async function seedStrategies() {
  console.log("Seeding strategies...");

  const strategies = [
    {
      name: STRATEGY_CONFIG.CONSERVATIVE.name,
      description: STRATEGY_CONFIG.CONSERVATIVE.description,
      riskLevel: "CONSERVATIVE" as const,
      vaultAddress: process.env.VAULT_CONSERVATIVE || "0x0000000000000000000000000000000000000000",
      performanceFeeBps: STRATEGY_CONFIG.CONSERVATIVE.defaultPerformanceFee,
      managementFeeBps: STRATEGY_CONFIG.CONSERVATIVE.defaultManagementFee,
      color: STRATEGY_CONFIG.CONSERVATIVE.color,
      icon: STRATEGY_CONFIG.CONSERVATIVE.icon,
    },
    {
      name: STRATEGY_CONFIG.BALANCED.name,
      description: STRATEGY_CONFIG.BALANCED.description,
      riskLevel: "BALANCED" as const,
      vaultAddress: process.env.VAULT_BALANCED || "0x0000000000000000000000000000000000000001",
      performanceFeeBps: STRATEGY_CONFIG.BALANCED.defaultPerformanceFee,
      managementFeeBps: STRATEGY_CONFIG.BALANCED.defaultManagementFee,
      color: STRATEGY_CONFIG.BALANCED.color,
      icon: STRATEGY_CONFIG.BALANCED.icon,
    },
    {
      name: STRATEGY_CONFIG.AGGRESSIVE.name,
      description: STRATEGY_CONFIG.AGGRESSIVE.description,
      riskLevel: "AGGRESSIVE" as const,
      vaultAddress: process.env.VAULT_AGGRESSIVE || "0x0000000000000000000000000000000000000002",
      performanceFeeBps: STRATEGY_CONFIG.AGGRESSIVE.defaultPerformanceFee,
      managementFeeBps: STRATEGY_CONFIG.AGGRESSIVE.defaultManagementFee,
      color: STRATEGY_CONFIG.AGGRESSIVE.color,
      icon: STRATEGY_CONFIG.AGGRESSIVE.icon,
    },
  ];

  for (const strategy of strategies) {
    await prisma.strategy.upsert({
      where: { vaultAddress: strategy.vaultAddress },
      update: {
        name: strategy.name,
        description: strategy.description,
        performanceFeeBps: strategy.performanceFeeBps,
        managementFeeBps: strategy.managementFeeBps,
        color: strategy.color,
        icon: strategy.icon,
      },
      create: strategy,
    });
    console.log(`Upserted strategy: ${strategy.name}`);
  }

  console.log("Seeding completed!");
}

seedStrategies()
  .catch((e) => {
    console.error("Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });