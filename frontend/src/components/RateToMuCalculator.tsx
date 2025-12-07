"use client";

import { useState } from "react";

interface MuPhiCombination {
  phi: number;
  mu: number;
  rate: number;
}

interface RateToMuResponse {
  target_rate: number;
  combinations: MuPhiCombination[];
}

export default function RateToMuCalculator() {
  const [targetRate, setTargetRate] = useState<string>("100");
  const [phiMin, setPhiMin] = useState<string>("0.5");
  const [phiMax, setPhiMax] = useState<string>("3.0");
  const [steps, setSteps] = useState<string>("10");
  const [result, setResult] = useState<RateToMuResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCalculate = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/rate-to-mu", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          target_rate: parseFloat(targetRate),
          phi_min: parseFloat(phiMin),
          phi_max: parseFloat(phiMax),
          steps: parseInt(steps),
        }),
      });

      if (!response.ok) {
        throw new Error("計算に失敗しました");
      }

      const data: RateToMuResponse = await response.json();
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
        レート逆算計算機
      </h2>
      <p className="text-white/70 mb-6">
        目標レートを達成するために必要なμとφの組み合わせを計算します。
      </p>

      <div className="space-y-4 mb-6">
        <div>
          <label className="block text-sm font-medium text-white/80 mb-2">
            目標レート
          </label>
          <input
            type="number"
            value={targetRate}
            onChange={(e) => setTargetRate(e.target.value)}
            className="input-field"
            placeholder="例: 100"
          />
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-white/80 mb-2">
              φ最小値
            </label>
            <input
              type="number"
              value={phiMin}
              onChange={(e) => setPhiMin(e.target.value)}
              className="input-field"
              step="0.1"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-white/80 mb-2">
              φ最大値
            </label>
            <input
              type="number"
              value={phiMax}
              onChange={(e) => setPhiMax(e.target.value)}
              className="input-field"
              step="0.1"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-white/80 mb-2">
              分割数
            </label>
            <input
              type="number"
              value={steps}
              onChange={(e) => setSteps(e.target.value)}
              className="input-field"
              min="1"
              max="50"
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
        <div className="mt-6">
          <h3 className="text-lg font-medium text-white mb-4">
            レート {result.target_rate} を達成するための組み合わせ
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/20 bg-midnight-950/60">
                  <th className="px-4 py-3 text-left text-white/90 font-medium">
                    φ (偏差)
                  </th>
                  <th className="px-4 py-3 text-left text-white/90 font-medium">
                    μ (スキル)
                  </th>
                  <th className="px-4 py-3 text-left text-white/90 font-medium">
                    確認レート
                  </th>
                </tr>
              </thead>
              <tbody>
                {result.combinations.map((combo, index) => (
                  <tr
                    key={index}
                    className="border-b border-white/10 hover:bg-white/10 transition-colors"
                  >
                    <td className="px-4 py-3 font-mono text-accent-cyan">
                      {combo.phi.toFixed(4)}
                    </td>
                    <td className="px-4 py-3 font-mono text-accent-magenta">
                      {combo.mu.toFixed(4)}
                    </td>
                    <td className="px-4 py-3 font-mono text-accent-gold">
                      {combo.rate.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
