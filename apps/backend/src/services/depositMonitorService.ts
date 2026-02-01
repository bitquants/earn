import { ethers } from "ethers";
import { prisma } from "@muld/shared";
import { ARBITRUM_CONFIG, USDT_ADDRESSES, ERC20_ABI } from "@muld/shared";
import { logger } from "../utils/logger";

export class DepositMonitorService {
  private provider: ethers.JsonRpcProvider;
  private usdtContract: ethers.Contract;

  constructor() {
    const network = process.env.ARBITRUM_NETWORK || "SEPOLIA";
    const config = ARBITRUM_CONFIG[network as keyof typeof ARBITRUM_CONFIG];
    this.provider = new ethers.JsonRpcProvider(config.rpcUrl);
    
    const usdtAddress = USDT_ADDRESSES[network as keyof typeof USDT_ADDRESSES];
    this.usdtContract = new ethers.Contract(usdtAddress, ERC20_ABI, this.provider);
  }

  /**
   * Check for new deposits to all monitored wallets
   */
  async checkPendingDeposits(): Promise<void> {
    try {
      // Get all deposit wallets
      const wallets = await prisma.depositWallet.findMany({
        include: { strategy: true },
      });

      const currentBlock = await this.provider.getBlockNumber();
      const fromBlock = currentBlock - 100; // Check last 100 blocks

      for (const wallet of wallets) {
        await this.checkWalletDeposits(wallet, fromBlock, currentBlock);
      }
    } catch (error) {
      logger.error("Error checking pending deposits:", error);
    }
  }

  /**
   * Check for deposits to a specific wallet
   */
  private async checkWalletDeposits(
    wallet: any,
    fromBlock: number,
    toBlock: number
  ): Promise<void> {
    try {
      // Get Transfer events to this wallet
      const filter = this.usdtContract.filters.Transfer(null, wallet.address);
      const events = await this.usdtContract.queryFilter(filter, fromBlock, toBlock);

      for (const event of events) {
        if (event instanceof ethers.EventLog) {
          const { from, to, value } = event.args || {};
          
          if (!from || !to || !value) continue;

          const txHash = event.transactionHash;
          const amount = value;

          // Check if deposit already recorded
          const existingDeposit = await prisma.deposit.findUnique({
            where: { txHash: txHash.toLowerCase() },
          });

          if (existingDeposit) continue;

          // Get transaction receipt for confirmations
          const receipt = await this.provider.getTransactionReceipt(txHash);
          if (!receipt) continue;

          const confirmations = toBlock - receipt.blockNumber;
          
          // Require 12 confirmations
          if (confirmations < 12) {
            logger.info(`Deposit ${txHash} waiting for confirmations: ${confirmations}/12`);
            continue;
          }

          // Record the deposit
          await this.recordDeposit({
            txHash,
            from: from.toLowerCase(),
            to: to.toLowerCase(),
            amount: amount.toString(),
            blockNumber: receipt.blockNumber,
            strategyId: wallet.strategyId,
            walletId: wallet.id,
            userId: wallet.userId,
          });
        }
      }
    } catch (error) {
      logger.error(`Error checking wallet ${wallet.address}:`, error);
    }
  }

  /**
   * Record a new deposit
   */
  private async recordDeposit(deposit: {
    txHash: string;
    from: string;
    to: string;
    amount: string;
    blockNumber: number;
    strategyId: string;
    walletId: string;
    userId: string;
  }): Promise<void> {
    try {
      await prisma.$transaction(async (tx) => {
        // Create deposit record
        await tx.deposit.create({
          data: {
            userId: deposit.userId,
            strategyId: deposit.strategyId,
            walletId: deposit.walletId,
            amount: deposit.amount,
            txHash: deposit.txHash.toLowerCase(),
            status: "CONFIRMED",
            blockNumber: deposit.blockNumber,
            confirmedAt: new Date(),
          },
        });

        // Update strategy AUM
        await tx.strategy.update({
          where: { id: deposit.strategyId },
          data: {
            aum: {
              increment: deposit.amount,
            },
          },
        });
      });

      logger.info(`Deposit recorded: ${deposit.txHash} - ${ethers.formatUnits(deposit.amount, 6)} USDT`);
    } catch (error) {
      logger.error(`Error recording deposit ${deposit.txHash}:`, error);
    }
  }

  /**
   * Get wallet USDT balance
   */
  async getWalletBalance(address: string): Promise<string> {
    try {
      const balance = await this.usdtContract.balanceOf(address);
      return ethers.formatUnits(balance, 6);
    } catch (error) {
      logger.error(`Error getting balance for ${address}:`, error);
      return "0";
    }
  }
}