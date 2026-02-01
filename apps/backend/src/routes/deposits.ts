import { Router } from "express";
import { ethers } from "ethers";
import { prisma } from "@muld/shared";
import { ARBITRUM_CONFIG, USDT_ADDRESSES, STRATEGY_CONFIG } from "@muld/shared";
import { logger } from "../utils/logger";
import { verifyAuth, AuthenticatedRequest } from "../middleware/auth";
import { WalletService } from "../services/walletService";

const router = Router();
const walletService = new WalletService();

// Get or create deposit wallet for a strategy
router.post("/wallet", verifyAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const { strategyId } = req.body;
    const userId = req.user!.id;

    if (!strategyId) {
      return res.status(400).json({
        error: { message: "Strategy ID required", code: "MISSING_PARAMS" },
      });
    }

    // Check if wallet already exists
    let wallet = await prisma.depositWallet.findUnique({
      where: {
        userId_strategyId: {
          userId,
          strategyId,
        },
      },
      include: { strategy: true },
    });

    if (!wallet) {
      // Generate new wallet
      const newWallet = await walletService.generateWallet(userId, strategyId);
      
      wallet = await prisma.depositWallet.create({
        data: {
          userId,
          strategyId,
          address: newWallet.address,
          encryptedKey: newWallet.encryptedPrivateKey,
        },
        include: { strategy: true },
      });
    }

    res.json({
      wallet: {
        id: wallet.id,
        address: wallet.address,
        strategy: {
          id: wallet.strategy.id,
          name: wallet.strategy.name,
        },
      },
    });
  } catch (error) {
    logger.error("Create wallet error:", error);
    res.status(500).json({
      error: { message: "Failed to create wallet", code: "WALLET_CREATE_FAILED" },
    });
  }
});

// Get user's deposit wallet for a strategy
router.get("/wallet/:strategyId", verifyAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const { strategyId } = req.params;
    const userId = req.user!.id;

    const wallet = await prisma.depositWallet.findUnique({
      where: {
        userId_strategyId: {
          userId,
          strategyId,
        },
      },
      include: { strategy: true },
    });

    if (!wallet) {
      return res.status(404).json({
        error: { message: "Wallet not found", code: "WALLET_NOT_FOUND" },
      });
    }

    res.json({
      wallet: {
        id: wallet.id,
        address: wallet.address,
        strategy: {
          id: wallet.strategy.id,
          name: wallet.strategy.name,
        },
      },
    });
  } catch (error) {
    logger.error("Get wallet error:", error);
    res.status(500).json({
      error: { message: "Failed to fetch wallet", code: "FETCH_FAILED" },
    });
  }
});

// Get user's deposits
router.get("/", verifyAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const userId = req.user!.id;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;

    const [deposits, total] = await Promise.all([
      prisma.deposit.findMany({
        where: { userId },
        include: { strategy: true },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.deposit.count({ where: { userId } }),
    ]);

    res.json({
      deposits: deposits.map((d) => ({
        id: d.id,
        amount: d.amount.toString(),
        txHash: d.txHash,
        status: d.status,
        strategy: {
          id: d.strategy.id,
          name: d.strategy.name,
        },
        createdAt: d.createdAt,
        confirmedAt: d.confirmedAt,
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    logger.error("Get deposits error:", error);
    res.status(500).json({
      error: { message: "Failed to fetch deposits", code: "FETCH_FAILED" },
    });
  }
});

// Webhook for deposit detection (called by monitoring service)
router.post("/notify", async (req, res) => {
  try {
    const { txHash, from, to, amount, blockNumber, strategyId } = req.body;

    // Find the wallet
    const wallet = await prisma.depositWallet.findUnique({
      where: { address: to.toLowerCase() },
      include: { user: true },
    });

    if (!wallet) {
      return res.status(404).json({
        error: { message: "Wallet not found", code: "WALLET_NOT_FOUND" },
      });
    }

    // Check if deposit already exists
    const existingDeposit = await prisma.deposit.findUnique({
      where: { txHash: txHash.toLowerCase() },
    });

    if (existingDeposit) {
      return res.json({ success: true, message: "Deposit already recorded" });
    }

    // Create deposit record
    const deposit = await prisma.deposit.create({
      data: {
        userId: wallet.userId,
        strategyId: wallet.strategyId,
        walletId: wallet.id,
        amount: amount.toString(),
        txHash: txHash.toLowerCase(),
        status: "CONFIRMED",
        blockNumber,
        confirmedAt: new Date(),
      },
    });

    // Update strategy AUM
    await prisma.strategy.update({
      where: { id: wallet.strategyId },
      data: {
        aum: {
          increment: amount.toString(),
        },
      },
    });

    logger.info(`Deposit recorded: ${txHash} for ${amount} USDT`);

    res.json({ success: true, deposit: { id: deposit.id } });
  } catch (error) {
    logger.error("Deposit notification error:", error);
    res.status(500).json({
      error: { message: "Failed to process deposit", code: "PROCESS_FAILED" },
    });
  }
});

export { router as depositRoutes };