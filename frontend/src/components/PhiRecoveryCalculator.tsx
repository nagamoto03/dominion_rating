"use client";

import { useState } from "react";

interface PhiRecoveryResponse {
  current_phi: number;
  target_phi: number;
  sigma: number;
  periods_per_day: number;
  periods_required: number;
  days_required: number;
  message: string;
}

export default function PhiRecoveryCalculator() {
  const [currentPhi, setCurrentPhi] = useState<string>("0.5");
  const [targetPhi, setTargetPhi] = useState<string>("2.0");
  const [sigma, setSigma] = useState<string>("0.06");
  const [periodsPerDay, setPeriodsPerDay] = useState<string>("1");
  const [result, setResult] = useState<PhiRecoveryResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCalculate = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/phi-recovery-time", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          current_phi: parseFloat(currentPhi),
          target_phi: parseFloat(targetPhi),
          sigma: parseFloat(sigma),
          periods_per_day: parseFloat(periodsPerDay),
        }),
      });

      if (!response.ok) {
        throw new Error("計算に失敗しました");
      }

      const data: PhiRecoveryResponse = await response.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "エラーが発生しました");
    } finally {
      setLoading(false);
    }
  };

  // 日数を人間が読みやすい形式に変換
  const formatDays = (days: number): string => {
    if (days < 1) {
      const hours = days * 24;
      if (hours < 1) {
        const minutes = hours * 60;
        return `約${minutes.toFixed(0)}分`;
      }
      return `約${hours.toFixed(1)}時間`;
    } else if (days < 7) {
      return `約${days.toFixed(1)}日`;
    } else if (days < 30) {
      const weeks = days / 7;
      return `約${weeks.toFixed(1)}週間`;
    } else if (days < 365) {
      const months = days / 30;
      return `約${months.toFixed(1)}ヶ月`;
    } else {
      const years = days / 365;
      return `約${years.toFixed(1)}年`;
    }
  };

  return (
    <div className="card">
      <h2 className="text-2xl font-semibold mb-6 text-white">
        φ回復時間計算機
      </h2>
      <p className="text-white/70 mb-6">
        対戦をしない期間にφ（レーティング偏差）が増加するのに必要な時間を計算します。
        φが大きいほどレーティングの変動が大きくなります。
      </p>

      <div className="space-y-4 mb-6">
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
              目標のφ
            </label>
            <input
              type="number"
              value={targetPhi}
              onChange={(e) => setTargetPhi(e.target.value)}
              className="input-field"
              step="0.1"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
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
            <p className="mt-1 text-xs text-white/40">
              通常は0.06程度（Glicko-2標準値）
            </p>
          </div>
          <div>
            <label className="block text-sm font-medium text-white/80 mb-2">
              1日あたりの期間数
            </label>
            <input
              type="number"
              value={periodsPerDay}
              onChange={(e) => setPeriodsPerDay(e.target.value)}
              className="input-field"
              step="0.1"
            />
            <p className="mt-1 text-xs text-white/40">
              1期間=1日の場合は1.0
            </p>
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
              <div className="text-sm text-white/80 mb-1">必要期間数</div>
              <div className="text-2xl font-bold text-accent-cyan font-mono">
                {result.periods_required.toFixed(2)}
              </div>
            </div>
            <div className="glass rounded-xl p-4">
              <div className="text-sm text-white/80 mb-1">必要日数</div>
              <div className="text-2xl font-bold text-accent-magenta font-mono">
                {result.days_required.toFixed(2)}
              </div>
            </div>
          </div>

          <div className="glass rounded-xl p-6 text-center">
            <div className="text-sm text-white/80 mb-2">人間に優しい表示</div>
            <div className="text-3xl font-bold text-accent-gold">
              {formatDays(result.days_required)}
            </div>
          </div>

          <div className="bg-midnight-950/60 rounded-xl p-4 border border-white/20">
            <p className="text-white/90">{result.message}</p>
          </div>

          <div className="bg-midnight-950/60 rounded-xl p-4 border border-white/20">
            <h4 className="text-sm font-medium text-white/80 mb-2">計算式</h4>
            <div className="font-mono text-sm text-white/90">
              <p>φ&apos; = √(φ² + σ² × t)</p>
              <p className="mt-2 text-white/70">
                t = (φ_target² - φ_current²) / σ²
              </p>
              <p className="text-white/70">
                t = ({result.target_phi}² - {result.current_phi}²) / {result.sigma}²
              </p>
              <p className="text-white/70">
                t = {result.periods_required.toFixed(4)} 期間
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
