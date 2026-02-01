import { Request, Response, NextFunction } from "express";
import { SiweMessage } from "siwe";
import { prisma } from "@muld/shared";
import { logger } from "../utils/logger";

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    walletAddress: string;
  };
}

export const verifyAuth = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: { message: "Unauthorized", code: "UNAUTHORIZED" } });
    }

    const token = authHeader.substring(7);
    const session = await prisma.session.findUnique({
      where: { id: token },
      include: { user: true },
    });

    if (!session || session.expiresAt < new Date()) {
      return res.status(401).json({ error: { message: "Session expired", code: "SESSION_EXPIRED" } });
    }

    req.user = {
      id: session.user.id,
      walletAddress: session.user.walletAddress,
    };

    next();
  } catch (error) {
    logger.error("Auth middleware error:", error);
    return res.status(500).json({ error: { message: "Internal error", code: "INTERNAL_ERROR" } });
  }
};