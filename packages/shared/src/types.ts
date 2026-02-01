import { RiskLevel, DepositStatus } from "@prisma/client";

export interface Strategy {
  id: string;
  name: string;
  description: string;
  riskLevel: RiskLevel;
  vaultAddress: string;
  performanceFeeBps: number;
  managementFeeBps: number;
  currentApy: number;
  aum: number;
  color: string;
  icon?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface StrategyWithHistory extends Strategy {
  returnHistory: ReturnHistory[];
}

export interface ReturnHistory {
  id: string;
  strategyId: string;
  date: Date;
  dailyReturn: number;
  vaultValue: number;
  calculatedApy: number;
}

export interface DepositWallet {
  id: string;
  userId: string;
  strategyId: string;
  address: string;
  createdAt: Date;
}

export interface Deposit {
  id: string;
  userId: string;
  strategyId: string;
  walletId: string;
  amount: string;
  txHash: string;
  status: DepositStatus;
  blockNumber?: number;
  confirmedAt?: Date;
  createdAt: Date;
}

export interface User {
  id: string;
  walletAddress: string;
  email?: string;
  createdAt: Date;
}

export interface UserPortfolio {
  totalDeposited: string;
  totalEarnings: string;
  strategies: StrategyAllocation[];
}

export interface StrategyAllocation {
  strategyId: string;
  strategyName: string;
  deposited: string;
  earnings: string;
  apy: number;
  percentage: number;
}

// API Request/Response types
export interface CreateDepositWalletRequest {
  strategyId: string;
}

export interface CreateDepositWalletResponse {
  wallet: DepositWallet;
}

export interface GetStrategiesResponse {
  strategies: Strategy[];
}

export interface GetStrategyResponse {
  strategy: StrategyWithHistory;
}

export interface DepositNotification {
  txHash: string;
  from: string;
  to: string;
  amount: string;
  blockNumber: number;
  strategyId: string;
}

// Blockchain types
export interface ArbitrumConfig {
  rpcUrl: string;
  chainId: number;
  usdtAddress: string;
  vaultAddresses: string[];
}

export interface VaultInfo {
  address: string;
  totalAssets: bigint;
  totalSupply: bigint;
  apr: number;
}