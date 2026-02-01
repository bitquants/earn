"use client";

import { useEffect, useState } from "react";
import { userAPI } from "@/lib/api";
import { TrendingUp, Wallet, PiggyBank } from "lucide-react";

interface PortfolioData {
  totalDeposited: string;
  totalEarnings: string;
  strategies: {
    strategyId: string;
    strategyName: string;
    deposited: string;
    earnings: string;
    apy: number;
    percentage: number;
  }[];
}

export function PortfolioSummary() {
  const [portfolio, setPortfolio] = useState<PortfolioData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPortfolio = async () => {
      try {
        const response = await userAPI.getPortfolio();
        setPortfolio(response.data.portfolio);
      } catch (error) {
        console.error("Failed to fetch portfolio:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPortfolio();
  }, []);

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-md p-6 animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 bg-gray-200 rounded"></div>
          ))}
        </div>
      </div>
    );
  }

  if (!portfolio) {
    return null;
  }

  const totalValue = parseFloat(portfolio.totalDeposited) + parseFloat(portfolio.totalEarnings);

  const formatCurrency = (value: string) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 6,
    }).format(parseFloat(value));
  };

  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <h2 className="text-xl font-bold text-gray-900 mb-6">Your Portfolio</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Total Value */}
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg p-6 text-white">
          <div className="flex items-center space-x-2 mb-2">
            <Wallet className="w-5 h-5 opacity-80" />
            <span className="text-sm opacity-80">Total Value</span>
          </div>
          <div className="text-2xl font-bold">{formatCurrency(totalValue.toString())}</div>
        </div>

        {/* Total Deposited */}
        <div className="bg-gray-50 rounded-lg p-6">
          <div className="flex items-center space-x-2 mb-2">
            <PiggyBank className="w-5 h-5 text-gray-500" />
            <span className="text-sm text-gray-500">Total Deposited</span>
          </div>
          <div className="text-2xl font-bold text-gray-900">
            {formatCurrency(portfolio.totalDeposited)}
          </div>
        </div>

        {/* Total Earnings */}
        <div className="bg-gray-50 rounded-lg p-6">
          <div className="flex items-center space-x-2 mb-2">
            <TrendingUp className="w-5 h-5 text-green-500" />
            <span className="text-sm text-gray-500">Total Earnings</span>
          </div>
          <div className="text-2xl font-bold text-green-600">
            {formatCurrency(portfolio.totalEarnings)}
          </div>
        </div>
      </div>

      {/* Strategy Breakdown */}
      {portfolio.strategies.length > 0 && (
        <div className="mt-6 pt-6 border-t border-gray-100">
          <h3 className="text-sm font-medium text-gray-500 mb-4">Strategy Allocation</h3>
          <div className="space-y-3">
            {portfolio.strategies.map((strategy) => (
              <div key={strategy.strategyId} className="flex items-center">
                <div className="flex-1">
                  <div className="flex justify-between mb-1">
                    <span className="text-sm font-medium text-gray-700">
                      {strategy.strategyName}
                    </span>
                    <span className="text-sm text-gray-500">
                      {strategy.percentage.toFixed(1)}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-500 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${strategy.percentage}%` }}
                    ></div>
                  </div>
                </div>
                <div className="ml-4 text-right">
                  <div className="text-sm font-medium text-gray-900">
                    {formatCurrency(strategy.deposited)}
                  </div>
                  <div className="text-xs text-green-600">
                    +{formatCurrency(strategy.earnings)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}