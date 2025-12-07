"use client";

import { useState } from "react";

interface WinrateResponse {
  current_mu: number;
  target_mu: number;
  opponent_mu: number;
  current_expected_winrate: number;
  target_expected_winrate: number;
  mu_difference: number;
  explanation: string;
}

export default function WinrateCalculator() {
  const [currentMu, setCurrentMu] = useState<string>("0");
  const [targetMu, setTargetMu] = useState<string>("1");
  const [opponentMu, setOpponentMu] = useState<string>("0");
  const [currentPhi, setCurrentPhi] = useState<string>("1.5");
  const [opponentPhi, setOpponentPhi] = useState<string>("1.5");
  const [result, setResult] = useState<WinrateResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCalculate = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/required-winrate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          current_mu: parseFloat(currentMu),
          target_mu: parseFloat(targetMu),
          opponent_mu: parseFloat(opponentMu),
          current_phi: parseFloat(currentPhi),
          opponent_phi: parseFloat(opponentPhi),
        }),
      });

      if (!response.ok) {
        throw new Error("計算に失敗しました");
      }

      const data: WinrateResponse = await response.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "エラーが発生しました");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h2 className="text-2xl font-semibold mb-6 text-white">
        必要勝率計算機
      </h2>
      <p className="text-white/70 mb-6">
        目標のμに到達するために必要な勝率を計算します。対戦相手のμを指定して、どのくらいの勝率が必要かを確認できます。
      </p>

      <div className="space-y-4 mb-6">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-white/80 mb-2">
              現在のμ
            </label>
            <input
              type="number"
              value={currentMu}
              onChange={(e) => setCurrentMu(e.target.value)}
              className="input-field"
              step="0.1"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-white/80 mb-2">
              目標のμ
            </label>
            <input
              type="number"
              value={targetMu}
              onChange={(e) => setTargetMu(e.target.value)}
              className="input-field"
              step="0.1"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-white/80 mb-2">
            対戦相手のμ
          </label>
          <input
            type="number"
            value={opponentMu}
            onChange={(e) => setOpponentMu(e.target.value)}
            className="input-field"
            step="0.1"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-white/80 mb-2">
              現在のφ
            </label>
            <input
              type="number"
              value={currentPhi}
              onChange={(e) => setCurrentPhi(e.target.value)}
              className="input-field"
              step="0.1"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-white/80 mb-2">
              対戦相手のφ
            </label>
            <input
              type="number"
              value={opponentPhi}
              onChange={(e) => setOpponentPhi(e.target.value)}
              className="input-field"
              step="0.1"
            />
          </div>
        </div>
      </div>

      <button
        onClick={handleCalculate}
        disabled={loading}
        className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? "計算中..." : "計算する"}
      </button>

      {error && (
        <div className="mt-4 p-4 rounded-xl bg-red-500/20 border border-red-500/30 text-red-200">
          {error}
        </div>
      )}

      {result && (
        <div className="mt-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="glass rounded-xl p-4">
              <div className="text-sm text-white/80 mb-1">現在の期待勝率</div>
              <div className="text-2xl font-bold text-accent-cyan font-mono">
                {result.current_expected_winrate.toFixed(1)}%
              </div>
            </div>
            <div className="glass rounded-xl p-4">
              <div className="text-sm text-white/80 mb-1">目標時の期待勝率</div>
              <div className="text-2xl font-bold text-accent-magenta font-mono">
                {result.target_expected_winrate.toFixed(1)}%
              </div>
            </div>
          </div>

          <div className="glass rounded-xl p-4">
            <div className="text-sm text-white/80 mb-1">μの差分</div>
            <div className="text-xl font-bold text-accent-gold font-mono">
              {result.mu_difference > 0 ? "+" : ""}
              {result.mu_difference.toFixed(4)}
            </div>
          </div>

          <div className="bg-midnight-950/60 rounded-xl p-4 border border-white/20">
            <p className="text-white/90">{result.explanation}</p>
          </div>
        </div>
      )}
    </div>
  );
}
