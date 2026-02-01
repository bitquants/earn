import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { createClient } from "ioredis";
import cron from "node-cron";

import { logger } from "./utils/logger";
import { errorHandler } from "./middleware/errorHandler";
import { strategyRoutes } from "./routes/strategies";
import { depositRoutes } from "./routes/deposits";
import { userRoutes } from "./routes/users";
import { authRoutes } from "./routes/auth";
import { APYService } from "./services/apyService";
import { DepositMonitorService } from "./services/depositMonitorService";

const app = express();
const PORT = process.env.PORT || 3001;

// Redis client
export const redis = createClient({
  host: process.env.REDIS_HOST || "localhost",
  port: parseInt(process.env.REDIS_PORT || "6379"),
  password: process.env.REDIS_PASSWORD,
});

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true,
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 100, // limit each IP to 100 requests per windowMs
});
app.use(limiter);

app.use(express.json());

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/strategies", strategyRoutes);
app.use("/api/deposits", depositRoutes);
app.use("/api/users", userRoutes);

// Error handling
app.use(errorHandler);

// Start server
app.listen(PORT, async () => {
  logger.info(`Server running on port ${PORT}`);
  
  // Initialize services
  const apyService = new APYService();
  const depositMonitor = new DepositMonitorService();
  
  // Schedule APY update every hour
  cron.schedule("0 * * * *", async () => {
    logger.info("Running scheduled APY update");
    try {
      await apyService.updateAllAPYs();
      logger.info("APY update completed");
    } catch (error) {
      logger.error("APY update failed:", error);
    }
  });
  
  // Schedule deposit monitoring every 2 minutes
  cron.schedule("*/2 * * * *", async () => {
    try {
      await depositMonitor.checkPendingDeposits();
    } catch (error) {
      logger.error("Deposit monitoring failed:", error);
    }
  });
  
  // Initial APY update
  try {
    await apyService.updateAllAPYs();
    logger.info("Initial APY update completed");
  } catch (error) {
    logger.error("Initial APY update failed:", error);
  }
});