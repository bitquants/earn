import { Router } from "express";
import { SiweMessage, generateNonce } from "siwe";
import { prisma } from "@muld/shared";
import { logger } from "../utils/logger";

const router = Router();

// Get nonce for SIWE
router.get("/nonce", (req, res) => {
  const nonce = generateNonce();
  res.json({ nonce });
});

// Verify SIWE signature and create session
router.post("/verify", async (req, res) => {
  try {
    const { message, signature } = req.body;

    if (!message || !signature) {
      return res.status(400).json({
        error: { message: "Missing message or signature", code: "MISSING_PARAMS" },
      });
    }

    const siweMessage = new SiweMessage(message);
    const result = await siweMessage.verify({ signature });

    if (!result.success) {
      return res.status(401).json({
        error: { message: "Invalid signature", code: "INVALID_SIGNATURE" },
      });
    }

    const walletAddress = siweMessage.address.toLowerCase();

    // Find or create user
    let user = await prisma.user.findUnique({
      where: { walletAddress },
    });

    if (!user) {
      user = await prisma.user.create({
        data: { walletAddress },
      });
    }

    // Create session
    const session = await prisma.session.create({
      data: {
        userId: user.id,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      },
    });

    res.json({
      token: session.id,
      user: {
        id: user.id,
        walletAddress: user.walletAddress,
        email: user.email,
      },
    });
  } catch (error) {
    logger.error("Auth verify error:", error);
    res.status(500).json({
      error: { message: "Verification failed", code: "VERIFICATION_FAILED" },
    });
  }
});

// Logout
router.post("/logout", async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.substring(7);
      await prisma.session.delete({ where: { id: token } }).catch(() => {});
    }
    res.json({ success: true });
  } catch (error) {
    logger.error("Logout error:", error);
    res.status(500).json({
      error: { message: "Logout failed", code: "LOGOUT_FAILED" },
    });
  }
});

export { router as authRoutes };