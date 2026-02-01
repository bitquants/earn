import { Router } from "express";
import { prisma } from "@muld/shared";
import { logger } from "../utils/logger";

const router = Router();

// Get all strategies
router.get("/", async (req, res) => {
  try {
    const strategies = await prisma.strategy.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "asc" },
    });

    res.json({
      strategies: strategies.map((s) => ({
        id: s.id,
        name: s.name,
        description: s.description,
        riskLevel: s.riskLevel,
        vaultAddress: s.vaultAddress,
        performanceFeeBps: s.performanceFeeBps,
        managementFeeBps: s.managementFeeBps,
        currentApy: Number(s.currentApy),
        aum: Number(s.aum),
        color: s.color,
        icon: s.icon,
      })),
    });
  } catch (error) {
    logger.error("Get strategies error:", error);
    res.status(500).json({
      error: { message: "Failed to fetch strategies", code: "FETCH_FAILED" },
    });
  }
});

// Get single strategy with history
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const strategy = await prisma.strategy.findUnique({
      where: { id },
      include: {
        returnHistory: {
          orderBy: { date: "desc" },
          take: 30,
        },
      },
    });

    if (!strategy) {
      return res.status(404).json({
        error: { message: "Strategy not found", code: "NOT_FOUND" },
      });
    }

    res.json({
      strategy: {
        id: strategy.id,
        name: strategy.name,
        description: strategy.description,
        riskLevel: strategy.riskLevel,
        vaultAddress: strategy.vaultAddress,
        performanceFeeBps: strategy.performanceFeeBps,
        managementFeeBps: strategy.managementFeeBps,
        currentApy: Number(strategy.currentApy),
        aum: Number(strategy.aum),
        color: strategy.color,
        icon: strategy.icon,
        returnHistory: strategy.returnHistory.map((h) => ({
          date: h.date,
          dailyReturn: Number(h.dailyReturn),
          vaultValue: Number(h.vaultValue),
          calculatedApy: Number(h.calculatedApy),
        })),
      },
    });
  } catch (error) {
    logger.error("Get strategy error:", error);
    res.status(500).json({
      error: { message: "Failed to fetch strategy", code: "FETCH_FAILED" },
    });
  }
});

// Get strategy APY history
router.get("/:id/history", async (req, res) => {
  try {
    const { id } = req.params;
    const days = parseInt(req.query.days as string) || 30;

    const history = await prisma.returnHistory.findMany({
      where: { strategyId: id },
      orderBy: { date: "desc" },
      take: Math.min(days, 365),
    });

    res.json({
      history: history.map((h) => ({
        date: h.date,
        dailyReturn: Number(h.dailyReturn),
        vaultValue: Number(h.vaultValue),
        calculatedApy: Number(h.calculatedApy),
      })),
    });
  } catch (error) {
    logger.error("Get history error:", error);
    res.status(500).json({
      error: { message: "Failed to fetch history", code: "FETCH_FAILED" },
    });
  }
});

export { router as strategyRoutes };