"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import { Copy, ArrowLeft, ExternalLink } from "lucide-react";
import { strategiesAPI, depositsAPI } from "@/lib/api";
import Link from "next/link";

interface Strategy {
  id: string;
  name: string;
  description: string;
  riskLevel: string;
  vaultAddress: string;
  currentApy: number;
  aum: number;
  performanceFeeBps: number;
  managementFeeBps: number;
  color: string;
  returnHistory: {
    date: string;
    dailyReturn: number;
    vaultValue: number;
    calculatedApy: number;
  }[];
}

interface DepositWallet {
  id: string;
  address: string;
}

export default function StrategyPage() {
  const params = useParams();
  const strategyId = params.id as string;
  
  const [strategy, setStrategy] = useState<Strategy | null>(null);
  const [wallet, setWallet] = useState<DepositWallet | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [strategyRes, walletRes] = await Promise.all([
          strategiesAPI.getById(strategyId),
          depositsAPI.getWallet(strategyId).catch(() => null),
        ]);

        setStrategy(strategyRes.data.strategy);
        if (walletRes) {
          setWallet(walletRes.data.wallet);
        }
      } catch (error) {
        console.error("Failed to fetch strategy:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [strategyId]);

  const generateWallet = async () => {
    try {
      const response = await depositsAPI.createWallet(strategyId);
      setWallet(response.data.wallet);
    } catch (error) {
      console.error("Failed to create wallet:", error);
    }
  };

  const copyAddress = () => {
    if (wallet?.address) {
      navigator.clipboard.writeText(wallet.address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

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

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!strategy) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Strategy Not Found</h1>
          <Link href="/" className="text-blue-500 hover:underline">
            Go back home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <Link
            href="/"
            className="inline-flex items-center text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back to Strategies
          </Link>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Strategy Header */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {strategy.name}
              </h1>
              <p className="text-gray-600 max-w-2xl">{strategy.description}</p>
            </div>
            <div className="text-right">
              <div className="text-sm text-gray-500 mb-1">Current APY</div>
              <div
                className="text-4xl font-bold"
                style={{ color: strategy.color }}
              >
                {formatPercent(strategy.currentApy)}
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-6 pt-6 border-t border-gray-100">
            <div>
              <div className="text-sm text-gray-500 mb-1">Total AUM</div>
              <div className="text-xl font-semibold text-gray-900">
                {formatCurrency(strategy.aum)}
              </div>
            </div>
            <div>
              <div className="text-sm text-gray-500 mb-1">Performance Fee</div>
              <div className="text-xl font-semibold text-gray-900">
                {(strategy.performanceFeeBps / 100).toFixed(1)}%
              </div>
            </div>
            <div>
              <div className="text-sm text-gray-500 mb-1">Management Fee</div>
              <div className="text-xl font-semibold text-gray-900">
                {(strategy.managementFeeBps / 100).toFixed(1)}% / year
              </div>
            </div>
            <div>
              <div className="text-sm text-gray-500 mb-1">Vault Contract</div>
              <a
                href={`https://arbiscan.io/address/${strategy.vaultAddress}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-500 hover:underline inline-flex items-center"
              >
                {strategy.vaultAddress.slice(0, 6)}...
                {strategy.vaultAddress.slice(-4)}
                <ExternalLink className="w-4 h-4 ml-1" />
              </a>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Deposit Section */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              Deposit USDT
            </h2>

            {!wallet ? (
              <div className="text-center py-8">
                <p className="text-gray-600 mb-4">
                  Generate a unique deposit address to start staking USDT in this
                  strategy.
                </p>
                <button
                  onClick={generateWallet}
                  className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
                >
                  Generate Deposit Address
                </button>
              </div>
            ) : (
              <div className="text-center">
                <p className="text-gray-600 mb-4">
                  Send USDT on Arbitrum to this address:
                </p>

                {/* QR Code */}
                <div className="inline-block p-4 bg-white rounded-lg shadow-inner mb-4">
                  <QRCodeSVG
                    value={wallet.address}
                    size={200}
                    level="M"
                    includeMargin={true}
                  />
                </div>

                {/* Address */}
                <div className="flex items-center justify-center space-x-2 mb-4">
                  <code className="bg-gray-100 px-4 py-2 rounded-lg text-sm break-all max-w-md">
                    {wallet.address}
                  </code>
                  <button
                    onClick={copyAddress}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    title="Copy address"
                  >
                    <Copy className="w-5 h-5 text-gray-500" />
                  </button>
                </div>

                {copied && (
                  <p className="text-green-500 text-sm mb-4">Address copied!</p>
                )}

                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-sm text-yellow-800">
                  <p className="font-medium mb-1">Important:</p>
                  <ul className="list-disc list-inside space-y-1">
                    <li>Only send USDT on Arbitrum network</li>
                    <li>Minimum deposit: 10 USDT</li>
                    <li>Deposits are processed after 12 confirmations</li>
                  </ul>
                </div>
              </div>
            )}
          </div>

          {/* Performance History */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              Performance History (30 Days)
            </h2>

            {strategy.returnHistory.length > 0 ? (
              <div className="space-y-4">
                {strategy.returnHistory.slice(0, 10).map((day, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0"
                  >
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {new Date(day.date).toLocaleDateString()}
                      </div>
                      <div className="text-xs text-gray-500">
                        Vault: {formatCurrency(day.vaultValue)}
                      </div>
                    </div>
                    <div className="text-right">
                      <div
                        className={`text-sm font-medium ${
                          day.dailyReturn >= 0 ? "text-green-600" : "text-red-600"
                        }`}
                      >
                        {day.dailyReturn >= 0 ? "+" : ""}
                        {formatCurrency(day.dailyReturn)}
                      </div>
                      <div className="text-xs text-gray-500">
                        APY: {formatPercent(day.calculatedApy)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">
                No historical data available yet.
              </p>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}