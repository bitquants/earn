"use client";

import { useEffect, useState } from "react";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useAccount, useSignMessage } from "wagmi";
import { SiweMessage } from "siwe";
import { strategiesAPI, authAPI } from "@/lib/api";
import { useAuthStore } from "@/store/auth";
import { StrategyCard } from "@/components/StrategyCard";
import { PortfolioSummary } from "@/components/PortfolioSummary";

interface Strategy {
  id: string;
  name: string;
  description: string;
  riskLevel: string;
  currentApy: number;
  aum: number;
  performanceFeeBps: number;
  managementFeeBps: number;
  color: string;
  icon?: string;
}

export default function Home() {
  const { address, isConnected } = useAccount();
  const { signMessageAsync } = useSignMessage();
  const { isAuthenticated, setAuth, logout } = useAuthStore();
  
  const [strategies, setStrategies] = useState<Strategy[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch strategies
  useEffect(() => {
    const fetchStrategies = async () => {
      try {
        const response = await strategiesAPI.getAll();
        setStrategies(response.data.strategies);
      } catch (error) {
        console.error("Failed to fetch strategies:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStrategies();
  }, []);

  // Handle authentication
  useEffect(() => {
    const authenticate = async () => {
      if (isConnected && address && !isAuthenticated) {
        try {
          // Get nonce
          const nonceRes = await authAPI.getNonce();
          const { nonce } = nonceRes.data;

          // Create SIWE message
          const message = new SiweMessage({
            domain: window.location.host,
            address: address,
            statement: "Sign in to Muld Staking",
            uri: window.location.origin,
            version: "1",
            chainId: 42161, // Arbitrum
            nonce: nonce,
          });

          const messageToSign = message.prepareMessage();

          // Sign message
          const signature = await signMessageAsync({
            message: messageToSign,
          });

          // Verify
          const verifyRes = await authAPI.verify(messageToSign, signature);
          const { token, user } = verifyRes.data;

          setAuth(token, user);
        } catch (error) {
          console.error("Authentication failed:", error);
        }
      }
    };

    authenticate();
  }, [isConnected, address, isAuthenticated, signMessageAsync, setAuth]);

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <h1 className="text-2xl font-bold text-gray-900">Muld Staking</h1>
          </div>
          <ConnectButton />
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!isConnected ? (
          <div className="text-center py-20">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Earn Yield on Your USDT
            </h2>
            <p className="text-gray-600 mb-8 max-w-2xl mx-auto">
              Connect your wallet to start staking USDT on Arbitrum. Choose from
              three strategies tailored to your risk appetite.
            </p>
            <ConnectButton />
          </div>
        ) : (
          <>
            {/* Portfolio Summary */}
            {isAuthenticated && <PortfolioSummary />}

            {/* Strategies */}
            <div className="mt-12">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                Investment Strategies
              </h2>
              
              {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="bg-white rounded-lg shadow-md p-6 animate-pulse"
                    >
                      <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
                      <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
                      <div className="h-4 bg-gray-200 rounded w-full"></div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {strategies.map((strategy) => (
                    <StrategyCard key={strategy.id} strategy={strategy} />
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </main>
  );
}