import { ethers } from "ethers";
import { prisma } from "@muld/shared";
import { ARBITRUM_CONFIG, USDT_ADDRESSES, VAULT_ABI, APY_CONFIG } from "@muld/shared";
import { logger } from "../utils/logger";

export class APYService {
  private provider: ethers.JsonRpcProvider;

  constructor() {
    const network = process.env.ARBITRUM_NETWORK || "SEPOLIA";
    const config = ARBITRUM_CONFIG[network as keyof typeof ARBITRUM_CONFIG];
    this.provider = new ethers.JsonRpcProvider(config.rpcUrl);
  }

  /**
   * Update APY for all active strategies
   */
  async updateAllAPYs(): Promise<void> {
    const strategies = await prisma.strategy.findMany({
      where: { isActive: true },
    });

    for (const strategy of strategies) {
      try {
        await this.updateStrategyAPY(strategy.id, strategy.vaultAddress);
      } catch (error) {
        logger.error(`Failed to update APY for strategy ${strategy.id}:`, error);
      }
    }
  }

  /**
   * Update APY for a single strategy
   */
  async updateStrategyAPY(strategyId: string, vaultAddress: string): Promise<void> {
    try {
      // Get current vault data
      let vaultValue = 0;
      try {
        const vaultContract = new ethers.Contract(vaultAddress, VAULT_ABI, this.provider);
        const totalAssets = await vaultContract.totalAssets();
        // Get vault value in USDT (6 decimals)
        vaultValue = Number(ethers.formatUnits(totalAssets, 6));
      } catch (error) {
        // Vault contract not deployed or error, use mock value
        logger.warn(`Vault contract error for ${strategyId}, using mock value`);
        vaultValue = 100000; // Mock $100k AUM
      }
      
      // Calculate daily return from previous day
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      
      const previousRecord = await prisma.returnHistory.findFirst({
        where: {
          strategyId,
          date: {
            lte: yesterday,
          },
        },
        orderBy: { date: "desc" },
      });

      let dailyReturn = 0;
      if (previousRecord) {
        const previousValue = Number(previousRecord.vaultValue);
        dailyReturn = vaultValue - previousValue;
      }

      // Calculate 30-day APY
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - APY_CONFIG.CALCULATION_DAYS);

      const history30d = await prisma.returnHistory.findMany({
        where: {
          strategyId,
          date: {
            gte: thirtyDaysAgo,
          },
        },
        orderBy: { date: "asc" },
      });

      let calculatedApy = 0;
      
      if (history30d.length >= APY_CONFIG.MIN_DATA_POINTS) {
        // Calculate returns over 30 days
        const startValue = Number(history30d[0].vaultValue);
        const endValue = vaultValue;
        
        if (startValue > 0) {
          const returns30d = (endValue - startValue) / startValue;
          // Convert to APY: (1 + returns)^(365/30) - 1
          calculatedApy = (Math.pow(1 + returns30d, 365 / APY_CONFIG.CALCULATION_DAYS) - 1) * 100;
        }
      }

      // Save today's record
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      // Ensure values are within valid range for Decimal(28, 8)
      const safeDailyReturn = Math.max(-999999999999, Math.min(999999999999, dailyReturn));
      const safeVaultValue = Math.max(0, Math.min(999999999999, vaultValue));
      
      await prisma.returnHistory.upsert({
        where: {
          strategyId_date: {
            strategyId,
            date: today,
          },
        },
        update: {
          dailyReturn: safeDailyReturn.toString(),
          vaultValue: safeVaultValue.toString(),
          calculatedApy: calculatedApy.toFixed(4),
        },
        create: {
          strategyId,
          date: today,
          dailyReturn: safeDailyReturn.toString(),
          vaultValue: safeVaultValue.toString(),
          calculatedApy: calculatedApy.toFixed(4),
        },
      });

      // Update strategy current APY and AUM
      await prisma.strategy.update({
        where: { id: strategyId },
        data: {
          currentApy: calculatedApy.toFixed(4),
          aum: safeVaultValue.toString(),
        },
      });

      logger.info(`Updated APY for strategy ${strategyId}: ${calculatedApy.toFixed(2)}%`);
    } catch (error) {
      logger.error(`Error updating APY for strategy ${strategyId}:`, error);
      throw error;
    }
  }

  /**
   * Get historical APY data for a strategy
   */
  async getHistoricalAPY(strategyId: string, days: number = 30): Promise<any[]> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const history = await prisma.returnHistory.findMany({
      where: {
        strategyId,
        date: {
          gte: startDate,
        },
      },
      orderBy: { date: "asc" },
    });

    return history.map((h) => ({
      date: h.date,
      apy: Number(h.calculatedApy),
      vaultValue: Number(h.vaultValue),
      dailyReturn: Number(h.dailyReturn),
    }));
  }
}