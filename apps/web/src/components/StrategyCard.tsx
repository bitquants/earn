"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Shield, Scale, TrendingUp } from "lucide-react";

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

interface StrategyCardProps {
  strategy: Strategy;
}

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Shield,
  Scale,
  TrendingUp,
};

const riskLabels: Record<string, { label: string; color: string }> = {
  CONSERVATIVE: { label: "Low Risk", color: "text-green-600" },
  BALANCED: { label: "Medium Risk", color: "text-blue-600" },
  AGGRESSIVE: { label: "High Risk", color: "text-amber-600" },
};

export function StrategyCard({ strategy }: StrategyCardProps) {
  const router = useRouter();
  const [isHovered, setIsHovered] = useState(false);

  const Icon = strategy.icon ? iconMap[strategy.icon] : Shield;
  const riskInfo = riskLabels[strategy.riskLevel] || { label: "Unknown", color: "text-gray-600" };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(value);
  };

  const formatPercent = (value: number) => {
    return `${value.toFixed(2)}%`;
  };

  const formatBps = (bps: number) => {
    return `${(bps / 100).toFixed(1)}%`;
  };

  return (
    <div
      className="bg-white rounded-xl shadow-md overflow-hidden transition-all duration-300 hover:shadow-xl cursor-pointer"
      style={{ borderTop: `4px solid ${strategy.color}` }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() => router.push(`/strategy/${strategy.id}`)}
    >
      <div className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div
              className="p-2 rounded-lg"
              style={{ backgroundColor: `${strategy.color}20` }}
            >
              {Icon && <Icon className="w-6 h-6" style={{ color: strategy.color }} />}
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                {strategy.name}
              </h3>
              <span className={`text-sm font-medium ${riskInfo.color}`}>
                {riskInfo.label}
              </span>
            </div>
          </div>
        </div>

        {/* APY Display */}
        <div className="mb-4">
          <div className="text-sm text-gray-500 mb-1">Current APY</div>
          <div className="flex items-baseline">
            <span
              className="text-3xl font-bold"
              style={{ color: strategy.color }}
            >
              {formatPercent(strategy.currentApy)}
            </span>
            <span className="text-sm text-gray-400 ml-2">annualized</span>
          </div>
        </div>

        {/* Description */}
        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
          {strategy.description}
        </p>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 py-4 border-t border-gray-100">
          <div>
            <div className="text-xs text-gray-500 mb-1">Total AUM</div>
            <div className="font-semibold text-gray-900">
              {formatCurrency(strategy.aum)}
            </div>
          </div>
          <div>
            <div className="text-xs text-gray-500 mb-1">Performance Fee</div>
            <div className="font-semibold text-gray-900">
              {formatBps(strategy.performanceFeeBps)}
            </div>
          </div>
        </div>

        {/* Management Fee */}
        <div className="text-xs text-gray-500 mb-4">
          Management Fee: {formatBps(strategy.managementFeeBps)} annually
        </div>

        {/* Action Button */}
        <button
          className="w-full py-3 px-4 rounded-lg font-semibold text-white transition-all duration-200"
          style={{
            backgroundColor: strategy.color,
            opacity: isHovered ? 0.9 : 1,
          }}
        >
          Deposit Now
        </button>
      </div>
    </div>
  );
}