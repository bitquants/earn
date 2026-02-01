# Crypto Staking Application Architecture

## Overview
A full-stack web and mobile application for cryptocurrency staking on Arbitrum blockchain, allowing users to deposit USDT into 3 different yield strategies with variable APY based on 30-day vault returns.

## Tech Stack

### Frontend
- **Framework**: Next.js 14+ with React 18+
- **Styling**: Tailwind CSS + shadcn/ui
- **State Management**: Zustand
- **Web3 Integration**: Wagmi + Viem + RainbowKit
- **Mobile**: Progressive Web App (PWA) + React Native (optional)

### Backend
- **Runtime**: Node.js with Express
- **Language**: TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Cache**: Redis for APY calculations and session management
- **Blockchain Indexing**: The Graph or custom indexer

### Blockchain (Arbitrum)
- **Network**: Arbitrum One / Arbitrum Sepolia (testnet)
- **Token**: USDT (ERC-20)
- **Wallet Generation**: ethers.js / viem
- **Smart Contracts**: Solidity vault contracts

## Core Features

### 1. Strategy Management (3 Strategies)
- **Conservative Strategy**: Lower risk, stable returns (e.g., lending protocols)
- **Balanced Strategy**: Medium risk, balanced returns
- **Aggressive Strategy**: Higher risk, higher potential returns

### 2. APY Calculation
- Calculated daily based on actual vault returns over past 30 days
- Formula: `APY = ((1 + (returns_30d / principal)) ^ (365/30) - 1) * 100`
- Updated via cron job or blockchain events

### 3. Wallet Management
- Each user gets a unique deposit wallet address
- HD wallet derivation for security
- Deposit tracking via event listeners

### 4. AUM & Fees
- Real-time AUM tracking per strategy
- Performance fee: % of profits
- Management fee: % of AUM annually

## Database Schema

```
User
├── id
├── email
├── wallet_address (user's connected wallet)
├── created_at
└── deposits[]

Strategy
├── id
├── name
├── description
├── risk_level (conservative/balanced/aggressive)
├── vault_address
├── performance_fee_bps (basis points)
├── management_fee_bps (basis points)
├── current_apy
├── aum
└── returns_history[]

DepositWallet
├── id
├── user_id
├── strategy_id
├── address
├── private_key (encrypted)
├── created_at
└── deposits[]

Deposit
├── id
├── user_id
├── strategy_id
├── wallet_id
├── amount
├── tx_hash
├── status (pending/confirmed/failed)
├── created_at
└── confirmed_at

ReturnHistory
├── id
├── strategy_id
├── date
├── daily_return
├── cumulative_return_30d
└── calculated_apy
```

## API Endpoints

### Authentication
- `POST /api/auth/connect` - Connect wallet
- `POST /api/auth/verify` - Verify signature

### Strategies
- `GET /api/strategies` - List all strategies with current APY
- `GET /api/strategies/:id` - Get strategy details
- `GET /api/strategies/:id/history` - Get 30-day return history

### Deposits
- `POST /api/deposits/wallet` - Generate deposit wallet
- `GET /api/deposits/wallet/:strategyId` - Get deposit wallet address
- `GET /api/deposits` - List user deposits
- `POST /api/deposits/notify` - Webhook for deposit detection

### User
- `GET /api/user/portfolio` - Get user portfolio across strategies
- `GET /api/user/earnings` - Get earnings history

## Security Considerations
- Encrypted private keys for deposit wallets
- Multi-sig for vault withdrawals
- Rate limiting on API
- Input validation and sanitization
- Reentrancy protection in smart contracts

## Deployment
- Frontend: Vercel / AWS CloudFront
- Backend: AWS ECS / Railway / Render
- Database: AWS RDS / Supabase
- Redis: Upstash / AWS ElastiCache
