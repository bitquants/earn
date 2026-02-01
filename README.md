# Muld Staking Platform

A full-stack web and mobile application for cryptocurrency staking on Arbitrum blockchain, allowing users to deposit USDT into 3 different yield strategies with variable APY based on 30-day vault returns.

## Features

- **3 Investment Strategies**: Conservative, Balanced, and Aggressive with different risk levels
- **Variable APY**: Daily updated APY based on actual vault returns over the past 30 days
- **Wallet Generation**: Unique deposit wallet addresses generated for each user-strategy pair
- **Real-time Monitoring**: Automated deposit detection and confirmation
- **Portfolio Tracking**: View deposits, earnings, and strategy allocation
- **Mobile Responsive**: Works seamlessly on desktop and mobile devices

## Tech Stack

### Frontend
- Next.js 14+ with React 18+
- Tailwind CSS for styling
- Wagmi + RainbowKit for Web3 integration
- Zustand for state management

### Backend
- Node.js with Express
- TypeScript
- PostgreSQL with Prisma ORM
- Redis for caching
- Ethers.js for blockchain interaction

### Blockchain
- Arbitrum One / Sepolia
- USDT (ERC-20)
- Vault smart contracts

## Project Structure

```
muld-staking/
├── apps/
│   ├── web/                 # Next.js frontend
│   └── backend/             # Express API server
├── packages/
│   ├── shared/              # Shared types, constants, database
│   └── contracts/           # Smart contracts (optional)
├── package.json             # Root package.json with workspaces
└── turbo.json              # Turborepo configuration
```

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL database
- Redis server
- Arbitrum RPC endpoint

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
```bash
# Backend
cp apps/backend/.env.example apps/backend/.env

# Frontend
cp apps/web/.env.example apps/web/.env
```

3. Set up the database:
```bash
npm run db:generate
npm run db:migrate
```

4. Seed initial strategies:
```bash
cd apps/backend
npx tsx src/scripts/seedStrategies.ts
```

### Development

Run both frontend and backend in development mode:

```bash
npm run dev
```

Or run individually:

```bash
# Backend only
npm run dev --workspace=@muld/backend

# Frontend only
npm run dev --workspace=@muld/web
```

### Production Build

```bash
npm run build
```

## API Endpoints

### Authentication
- `GET /api/auth/nonce` - Get SIWE nonce
- `POST /api/auth/verify` - Verify signature and login
- `POST /api/auth/logout` - Logout

### Strategies
- `GET /api/strategies` - List all strategies
- `GET /api/strategies/:id` - Get strategy details with history
- `GET /api/strategies/:id/history` - Get APY history

### Deposits
- `POST /api/deposits/wallet` - Generate deposit wallet
- `GET /api/deposits/wallet/:strategyId` - Get deposit wallet
- `GET /api/deposits` - List user deposits

### User
- `GET /api/users/portfolio` - Get user portfolio
- `GET /api/users/earnings` - Get earnings history
- `GET /api/users/profile` - Get user profile

## Environment Variables

### Backend
```env
PORT=3001
DATABASE_URL="postgresql://user:password@localhost:5432/muld_staking"
REDIS_HOST=localhost
REDIS_PORT=6379
ARBITRUM_NETWORK=SEPOLIA
ARBITRUM_RPC_URL=https://sepolia-rollup.arbitrum.io/rpc
WALLET_ENCRYPTION_KEY=your-32-char-key
```

### Frontend
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID=your_project_id
```

## License

MIT