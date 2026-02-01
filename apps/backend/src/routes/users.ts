import { Router } from "express";
import { prisma } from "@muld/shared";
import { logger } from "../utils/logger";
import { verifyAuth, AuthenticatedRequest } from "../middleware/auth";

const router = Router();

// Get user portfolio
router.get("/portfolio", verifyAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const userId = req.user!.id;

    // Get all confirmed deposits grouped by strategy
    const deposits = await prisma.deposit.findMany({
      where: {
        userId,
        status: "CONFIRMED",
      },
      include: { strategy: true },
    });

    // Group by strategy
    const strategyMap = new Map();
    let totalDeposited = 0;

    for (const deposit of deposits) {
      const strategy = deposit.strategy;
      const amount = Number(deposit.amount);

      if (!strategyMap.has(strategy.id)) {
        strategyMap.set(strategy.id, {
          strategyId: strategy.id,
          strategyName: strategy.name,
          deposited: 0,
          earnings: 0,
          apy: Number(strategy.currentApy),
        });
      }

      const data = strategyMap.get(strategy.id);
      data.deposited += amount;
      totalDeposited += amount;
    }

    // Calculate earnings based on APY and time
    const strategies: any[] = [];
    let totalEarnings = 0;

    for (const [_, data] of strategyMap) {
      // Simple earnings calculation: deposited * (apy / 100) * (days / 365)
      // In production, this would be based on actual returns
      const daysSinceDeposit = 30; // Placeholder
      const earnings = data.deposited * (data.apy / 100) * (daysSinceDeposit / 365);
      
      data.earnings = earnings;
      data.percentage = totalDeposited > 0 ? (data.deposited / totalDeposited) * 100 : 0;
      
      strategies.push(data);
      totalEarnings += earnings;
    }

    res.json({
      portfolio: {
        totalDeposited: totalDeposited.toFixed(6),
        totalEarnings: totalEarnings.toFixed(6),
        strategies: strategies.map((s) => ({
          ...s,
          deposited: s.deposited.toFixed(6),
          earnings: s.earnings.toFixed(6),
          percentage: Number(s.percentage.toFixed(2)),
        })),
      },
    });
  } catch (error) {
    logger.error("Get portfolio error:", error);
    res.status(500).json({
      error: { message: "Failed to fetch portfolio", code: "FETCH_FAILED" },
    });
  }
});

// Get user earnings history
router.get("/earnings", verifyAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const userId = req.user!.id;
    const days = parseInt(req.query.days as string) || 30;

    // Get deposits within the timeframe
    const deposits = await prisma.deposit.findMany({
      where: {
        userId,
        status: "CONFIRMED",
        createdAt: {
          gte: new Date(Date.now() - days * 24 * 60 * 60 * 1000),
        },
      },
      include: { strategy: true },
      orderBy: { createdAt: "desc" },
    });

    // Group by date
    const earningsByDate = new Map();
    
    for (const deposit of deposits) {
      const date = deposit.createdAt.toISOString().split("T")[0];
      const apy = Number(deposit.strategy.currentApy);
      const amount = Number(deposit.amount);
      
      // Daily earnings approximation
      const dailyEarnings = amount * (apy / 100) / 365;

      if (!earningsByDate.has(date)) {
        earningsByDate.set(date, {
          date,
          earnings: 0,
          deposits: 0,
        });
      }

      const data = earningsByDate.get(date);
      data.earnings += dailyEarnings;
      data.deposits += amount;
    }

    res.json({
      earnings: Array.from(earningsByDate.values()).map((e: any) => ({
        date: e.date,
        earnings: e.earnings.toFixed(6),
        deposits: e.deposits.toFixed(6),
      })),
    });
  } catch (error) {
    logger.error("Get earnings error:", error);
    res.status(500).json({
      error: { message: "Failed to fetch earnings", code: "FETCH_FAILED" },
    });
  }
});

// Get user profile
router.get("/profile", verifyAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: {
        id: true,
        walletAddress: true,
        email: true,
        createdAt: true,
      },
    });

    if (!user) {
      return res.status(404).json({
        error: { message: "User not found", code: "NOT_FOUND" },
      });
    }

    res.json({ user });
  } catch (error) {
    logger.error("Get profile error:", error);
    res.status(500).json({
      error: { message: "Failed to fetch profile", code: "FETCH_FAILED" },
    });
  }
});

export { router as userRoutes };