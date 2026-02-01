// Arbitrum Network Configuration
export const ARBITRUM_CONFIG = {
  MAINNET: {
    chainId: 42161,
    rpcUrl: process.env.ARBITRUM_RPC_URL || "https://arb1.arbitrum.io/rpc",
    name: "Arbitrum One",
    nativeCurrency: {
      name: "ETH",
      symbol: "ETH",
      decimals: 18,
    },
    blockExplorerUrl: "https://arbiscan.io",
  },
  SEPOLIA: {
    chainId: 421614,
    rpcUrl: process.env.ARBITRUM_SEPOLIA_RPC_URL || "https://sepolia-rollup.arbitrum.io/rpc",
    name: "Arbitrum Sepolia",
    nativeCurrency: {
      name: "ETH",
      symbol: "ETH",
      decimals: 18,
    },
    blockExplorerUrl: "https://sepolia.arbiscan.io",
  },
} as const;

// USDT Contract Addresses on Arbitrum
export const USDT_ADDRESSES = {
  MAINNET: "0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9",
  SEPOLIA: "0x75faf114eafb1BDbe2F0316DF893fd58CE46AA4d", // Test USDT
} as const;

// Strategy Configuration
export const STRATEGY_CONFIG = {
  CONSERVATIVE: {
    name: "Conservative",
    description: "Low-risk strategy focusing on stable returns through lending protocols and stablecoin farming. Ideal for risk-averse investors.",
    color: "#10b981", // emerald-500
    icon: "Shield",
    defaultPerformanceFee: 500, // 5% in basis points
    defaultManagementFee: 100,  // 1% annually in basis points
  },
  BALANCED: {
    name: "Balanced",
    description: "Medium-risk strategy balancing between stable yields and growth opportunities. Suitable for moderate risk tolerance.",
    color: "#3b82f6", // blue-500
    icon: "Scale",
    defaultPerformanceFee: 1000, // 10% in basis points
    defaultManagementFee: 150,   // 1.5% annually in basis points
  },
  AGGRESSIVE: {
    name: "Aggressive",
    description: "Higher-risk strategy targeting maximum returns through leveraged positions and emerging protocols. For experienced investors.",
    color: "#f59e0b", // amber-500
    icon: "TrendingUp",
    defaultPerformanceFee: 1500, // 15% in basis points
    defaultManagementFee: 200,   // 2% annually in basis points
  },
} as const;

// APY Calculation
export const APY_CONFIG = {
  CALCULATION_DAYS: 30, // Days to look back for APY calculation
  UPDATE_INTERVAL_MINUTES: 60, // How often to update APY
  MIN_DATA_POINTS: 7, // Minimum days of data required
} as const;

// Deposit Configuration
export const DEPOSIT_CONFIG = {
  MIN_CONFIRMATIONS: 12, // Block confirmations required
  EXPIRATION_HOURS: 48, // Deposit wallet expires after 48 hours of inactivity
  MAX_PENDING_DEPOSITS: 10, // Max pending deposits per user
} as const;

// API Configuration
export const API_CONFIG = {
  DEFAULT_PAGE_SIZE: 20,
  MAX_PAGE_SIZE: 100,
  RATE_LIMIT_REQUESTS: 100,
  RATE_LIMIT_WINDOW_MS: 60000, // 1 minute
} as const;

// Encryption
export const ENCRYPTION_CONFIG = {
  ALGORITHM: "aes-256-gcm",
  KEY_LENGTH: 32,
  IV_LENGTH: 16,
  TAG_LENGTH: 16,
} as const;

// ERC20 ABI (minimal for USDT)
export const ERC20_ABI = [
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)",
  "function totalSupply() view returns (uint256)",
  "function balanceOf(address) view returns (uint256)",
  "function transfer(address, uint256) returns (bool)",
  "function allowance(address, address) view returns (uint256)",
  "function approve(address, uint256) returns (bool)",
  "function transferFrom(address, address, uint256) returns (bool)",
  "event Transfer(address indexed from, address indexed to, uint256 value)",
  "event Approval(address indexed owner, address indexed spender, uint256 value)",
] as const;

// Vault ABI (simplified)
export const VAULT_ABI = [
  "function totalAssets() view returns (uint256)",
  "function totalSupply() view returns (uint256)",
  "function convertToAssets(uint256) view returns (uint256)",
  "function convertToShares(uint256) view returns (uint256)",
  "function deposit(uint256, address) returns (uint256)",
  "function withdraw(uint256, address, address) returns (uint256)",
  "function balanceOf(address) view returns (uint256)",
  "event Deposit(address indexed sender, address indexed owner, uint256 assets, uint256 shares)",
  "event Withdraw(address indexed sender, address indexed receiver, address indexed owner, uint256 assets, uint256 shares)",
] as const;