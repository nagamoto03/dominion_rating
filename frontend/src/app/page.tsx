"use client";

import { useState } from "react";
import RateToMuCalculator from "@/components/RateToMuCalculator";
import WinrateCalculator from "@/components/WinrateCalculator";
import MatchesCalculator from "@/components/MatchesCalculator";
import PhiRecoveryCalculator from "@/components/PhiRecoveryCalculator";

type Tab = "rate-to-mu" | "winrate" | "matches" | "phi-recovery";

const tabs: { id: Tab; label: string; icon: string }[] = [
  { id: "rate-to-mu", label: "レート逆算", icon: "📊" },
  { id: "winrate", label: "必要勝率", icon: "🎯" },
  { id: "matches", label: "必要対戦数", icon: "⚔️" },
  { id: "phi-recovery", label: "φ回復時間", icon: "⏳" },
];

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("rate-to-mu");

  return (
    <main className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <header className="text-center mb-12 animate-fade-in">
          <h1 className="text-4xl sm:text-5xl font-bold mb-4">
            <span className="text-gradient">Glicko-2</span>
            <span className="text-gray-900"> Calculator</span>
          </h1>
          <p className="text-gray-700 text-lg max-w-2xl mx-auto">
            Glicko-2レーティングシステムの各種計算ツール
          </p>
          <div className="mt-4 text-sm font-mono text-gray-600">
            レート = 50 + 7.5 × (μ - 2φ)
          </div>
        </header>

        {/* Tab Navigation */}
        <nav className="flex flex-wrap justify-center gap-2 mb-8 animate-slide-up">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`
                px-4 py-3 rounded-xl font-medium text-sm sm:text-base
                transition-all duration-300 flex items-center gap-2
                ${
                  activeTab === tab.id
                    ? "bg-gradient-to-r from-accent-cyan/20 to-accent-magenta/20 border border-accent-cyan/50 text-gray-900 shadow-lg shadow-accent-cyan/10"
                    : "glass text-gray-700 hover:text-gray-900 hover:bg-gray-50"
                }
              `}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </nav>

        {/* Content */}
        <div className="animate-slide-up" style={{ animationDelay: "0.1s" }}>
          {activeTab === "rate-to-mu" && <RateToMuCalculator />}
          {activeTab === "winrate" && <WinrateCalculator />}
          {activeTab === "matches" && <MatchesCalculator />}
          {activeTab === "phi-recovery" && <PhiRecoveryCalculator />}
        </div>

        {/* Footer */}
        <footer className="mt-16 text-center text-gray-500 text-sm">
          <p>Glicko-2 Rating System Calculator</p>
        </footer>
      </div>
    </main>
  );
}
