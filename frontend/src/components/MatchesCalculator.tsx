"use client";

import { useState } from "react";

interface MatchHistory {
  match: number;
  mu: number;
  phi: number;
  rate: number;
}

interface MatchesResponse {
  initial_rate: number;
  target_rate: number;
  final_rate: number;
  matches_required: number | null;
  reached_target: boolean;
  final_mu: number;
  final_phi: number;
  history: MatchHistory[];
  message: string;
}

export default function MatchesCalculator() {
  const [currentMu, setCurrentMu] = useState<string>("0");
  const [currentPhi, setCurrentPhi] = useState<string>("2.0");
  const [targetRate, setTargetRate] = useState<string>("100");
  const [opponentMu, setOpponentMu] = useState<string>("0");
  const [winrate, setWinrate] = useState<string>("60");
  const [opponentPhi, setOpponentPhi] = useState<string>("1.5");
  const [sigma, setSigma] = useState<string>("0.06");
  const [result, setResult] = useState<MatchesResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCalculate = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/required-matches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          current_mu: parseFloat(currentMu),
          current_phi: parseFloat(currentPhi),
          target_rate: parseFloat(targetRate),
          opponent_mu: parseFloat(opponentMu),
          winrate: parseFloat(winrate),
          opponent_phi: parseFloat(opponentPhi),
          sigma: parseFloat(sigma),
          max_matches: 1000,
        }),
      });

      if (!response.ok) {
        throw new Error("計算に失敗しました");
      }

      const data: MatchesResponse = await response.json();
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
        必要対戦数計算機
      </h2>
      <p className="text-white/70 mb-6">
        指定した勝率を維持して、目標レートに到達するまでの対戦数をシミュレートします。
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
        </div>

        <div>
          <label className="block text-sm font-medium text-white/80 mb-2">
            目標レート
          </label>
          <input
            type="number"
            value={targetRate}
            onChange={(e) => setTargetRate(e.target.value)}
            className="input-field"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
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
          <div>
            <label className="block text-sm font-medium text-white/80 mb-2">
              維持する勝率 (%)
            </label>
            <input
              type="number"
              value={winrate}
              onChange={(e) => setWinrate(e.target.value)}
              className="input-field"
              min="0"
              max="100"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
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
          <div>
            <label className="block text-sm font-medium text-white/80 mb-2">
              ボラティリティ (σ)
            </label>
            <input
              type="number"
              value={sigma}
              onChange={(e) => setSigma(e.target.value)}
              className="input-field"
              step="0.01"
            />
          </div>
        </div>
      </div>

      <button
        onClick={handleCalculate}
        disabled={loading}
        className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? "シミュレーション中..." : "シミュレートする"}
      </button>

      {error && (
        <div className="mt-4 p-4 rounded-xl bg-red-500/20 border border-red-500/30 text-red-200">
          {error}
        </div>
      )}

      {result && (
        <div className="mt-6 space-y-4">
          <div
            className={`p-4 rounded-xl border ${
              result.reached_target
                ? "bg-green-500/20 border-green-500/30"
                : "bg-yellow-500/20 border-yellow-500/30"
            }`}
          >
            <p className="font-medium text-white">{result.message}</p>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="glass rounded-xl p-4">
              <div className="text-sm text-white/80 mb-1">初期レート</div>
              <div className="text-xl font-bold text-white font-mono">
                {result.initial_rate.toFixed(2)}
              </div>
            </div>
            <div className="glass rounded-xl p-4">
              <div className="text-sm text-white/80 mb-1">最終レート</div>
              <div className="text-xl font-bold text-accent-magenta font-mono">
                {result.final_rate.toFixed(2)}
              </div>
            </div>
            <div className="glass rounded-xl p-4">
              <div className="text-sm text-white/80 mb-1">必要対戦数</div>
              <div className="text-xl font-bold text-accent-gold font-mono">
                {result.matches_required ?? "-"}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="glass rounded-xl p-4">
              <div className="text-sm text-white/80 mb-1">最終μ</div>
              <div className="text-lg font-bold text-accent-cyan font-mono">
                {result.final_mu.toFixed(4)}
              </div>
            </div>
            <div className="glass rounded-xl p-4">
              <div className="text-sm text-white/80 mb-1">最終φ</div>
              <div className="text-lg font-bold text-accent-cyan font-mono">
                {result.final_phi.toFixed(4)}
              </div>
            </div>
          </div>

          {result.history.length > 0 && (
            <div>
              <h3 className="text-lg font-medium text-white mb-3">
                シミュレーション履歴
              </h3>
              <div className="overflow-x-auto max-h-60 overflow-y-auto">
                <table className="w-full text-sm">
                  <thead className="sticky top-0 bg-midnight-950/90">
                    <tr className="border-b border-white/20">
                      <th className="px-3 py-2 text-left text-white/90 font-medium">
                        対戦数
                      </th>
                      <th className="px-3 py-2 text-left text-white/90 font-medium">
                        μ
                      </th>
                      <th className="px-3 py-2 text-left text-white/90 font-medium">
                        φ
                      </th>
                      <th className="px-3 py-2 text-left text-white/90 font-medium">
                        レート
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.history.map((h, index) => (
                      <tr
                        key={index}
                        className="border-b border-white/10 hover:bg-white/10"
                      >
                        <td className="px-3 py-2 font-mono text-white">
                          {h.match}
                        </td>
                        <td className="px-3 py-2 font-mono text-accent-cyan">
                          {h.mu.toFixed(4)}
                        </td>
                        <td className="px-3 py-2 font-mono text-accent-magenta">
                          {h.phi.toFixed(4)}
                        </td>
                        <td className="px-3 py-2 font-mono text-accent-gold">
                          {h.rate.toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
