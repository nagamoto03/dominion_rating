"""
Glicko-2 Rating Calculator

レート変換式: レート = 50 + 7.5 * (μ - 2*φ)

Glicko-2スケール変換:
- μ = (rating - 1500) / 173.7178
- φ = rd / 173.7178
"""

import math
from typing import List, Tuple
from glicko2 import Player


# Glicko-2 定数
GLICKO2_SCALE = 173.7178  # μとレーティングの変換スケール
DEFAULT_RATING = 1500
DEFAULT_RD = 350
DEFAULT_VOL = 0.06


def rating_to_mu(rating: float) -> float:
    """レーティングからμに変換"""
    return (rating - DEFAULT_RATING) / GLICKO2_SCALE


def mu_to_rating(mu: float) -> float:
    """μからレーティングに変換"""
    return mu * GLICKO2_SCALE + DEFAULT_RATING


def rd_to_phi(rd: float) -> float:
    """RDからφに変換"""
    return rd / GLICKO2_SCALE


def phi_to_rd(phi: float) -> float:
    """φからRDに変換"""
    return phi * GLICKO2_SCALE


def rate_to_display(mu: float, phi: float) -> float:
    """
    内部値(μ, φ)から表示レートに変換
    レート = 50 + 7.5 * (μ - 2*φ)
    """
    return 50 + 7.5 * (mu - 2 * phi)


def display_to_mu(rate: float, phi: float) -> float:
    """
    表示レートとφからμを逆算
    μ = (レート - 50) / 7.5 + 2*φ
    """
    return (rate - 50) / 7.5 + 2 * phi


def get_mu_phi_combinations(target_rate: float, phi_range: Tuple[float, float] = (0.5, 3.0), steps: int = 10) -> List[dict]:
    """
    目標レートを達成するためのμとφの組み合わせを計算
    """
    combinations = []
    phi_min, phi_max = phi_range
    phi_step = (phi_max - phi_min) / steps
    
    for i in range(steps + 1):
        phi = phi_min + i * phi_step
        mu = display_to_mu(target_rate, phi)
        combinations.append({
            "phi": round(phi, 4),
            "mu": round(mu, 4),
            "rate": round(rate_to_display(mu, phi), 2)
        })
    
    return combinations


def expected_score(mu_self: float, mu_opponent: float, phi_opponent: float = 1.0) -> float:
    """
    Glicko-2の期待勝率を計算
    g(φ) = 1 / sqrt(1 + 3*φ^2 / π^2)
    E = 1 / (1 + exp(-g(φ_opponent) * (μ_self - μ_opponent)))
    """
    g_phi = 1 / math.sqrt(1 + 3 * (phi_opponent ** 2) / (math.pi ** 2))
    return 1 / (1 + math.exp(-g_phi * (mu_self - mu_opponent)))


def required_winrate_for_mu(
    current_mu: float,
    target_mu: float,
    opponent_mu: float,
    current_phi: float = 1.5,
    opponent_phi: float = 1.5
) -> dict:
    """
    目標のμに到達するために必要な勝率を計算
    """
    # 現在の期待勝率
    expected = expected_score(current_mu, opponent_mu, opponent_phi)
    
    # 目標μでの期待勝率
    target_expected = expected_score(target_mu, opponent_mu, opponent_phi)
    
    # μの差分
    mu_diff = target_mu - current_mu
    
    return {
        "current_mu": round(current_mu, 4),
        "target_mu": round(target_mu, 4),
        "opponent_mu": round(opponent_mu, 4),
        "current_expected_winrate": round(expected * 100, 2),
        "target_expected_winrate": round(target_expected * 100, 2),
        "mu_difference": round(mu_diff, 4),
        "explanation": f"対戦相手(μ={opponent_mu})に対して、期待勝率以上（>{expected*100:.1f}%）で勝ち続ける必要があります"
    }


def simulate_matches(
    current_mu: float,
    current_phi: float,
    target_rate: float,
    opponent_mu: float,
    winrate: float,
    opponent_phi: float = 1.5,
    sigma: float = 0.06,
    max_matches: int = 1000
) -> dict:
    """
    指定した勝率で目標レートに到達するまでの対戦数をシミュレート
    """
    # μ/φをrating/rdに変換
    player_rating = mu_to_rating(current_mu)
    player_rd = phi_to_rd(current_phi)
    opponent_rating = mu_to_rating(opponent_mu)
    opponent_rd = phi_to_rd(opponent_phi)
    
    player = Player(rating=player_rating, rd=player_rd, vol=sigma)
    
    matches_played = 0
    history = []
    
    # 初期状態を記録
    initial_mu = rating_to_mu(player.getRating())
    initial_phi = rd_to_phi(player.getRd())
    initial_rate = rate_to_display(initial_mu, initial_phi)
    history.append({
        "match": 0,
        "mu": round(initial_mu, 4),
        "phi": round(initial_phi, 4),
        "rate": round(initial_rate, 2)
    })
    
    while matches_played < max_matches:
        # 勝率に基づいてプレイヤーを更新
        # glicko2ライブラリのupdate_playerを使用
        # 勝利=1.0, 引き分け=0.5, 敗北=0.0
        score = winrate / 100.0
        
        # 対戦結果をシミュレート（期待スコアとして使用）
        player.update_player([opponent_rating], [opponent_rd], [score])
        matches_played += 1
        
        current_mu_val = rating_to_mu(player.getRating())
        current_phi_val = rd_to_phi(player.getRd())
        current_rate = rate_to_display(current_mu_val, current_phi_val)
        
        # 10戦ごとまたは最後に履歴を記録
        if matches_played % 10 == 0 or current_rate >= target_rate:
            history.append({
                "match": matches_played,
                "mu": round(current_mu_val, 4),
                "phi": round(current_phi_val, 4),
                "rate": round(current_rate, 2)
            })
        
        if current_rate >= target_rate:
            break
    
    final_mu = rating_to_mu(player.getRating())
    final_phi = rd_to_phi(player.getRd())
    final_rate = rate_to_display(final_mu, final_phi)
    reached = final_rate >= target_rate
    
    return {
        "initial_rate": round(initial_rate, 2),
        "target_rate": target_rate,
        "final_rate": round(final_rate, 2),
        "matches_required": matches_played if reached else None,
        "reached_target": reached,
        "final_mu": round(final_mu, 4),
        "final_phi": round(final_phi, 4),
        "history": history[-20:],  # 直近20件の履歴
        "message": f"{matches_played}戦で目標レートに到達" if reached else f"{max_matches}戦しても目標レートに到達しませんでした"
    }


def phi_recovery_time(
    current_phi: float,
    target_phi: float,
    sigma: float = 0.06,
    periods_per_day: float = 1.0
) -> dict:
    """
    φがcurrent_phiからtarget_phiに増加（回復）するのに必要な日数を計算
    
    Glicko-2では対戦がない期間、φは以下の式で増加:
    φ' = sqrt(φ^2 + σ^2)  (1期間あたり)
    
    t期間後: φ_t = sqrt(φ^2 + t * σ^2)
    
    つまり: t = (φ_target^2 - φ_current^2) / σ^2
    """
    if target_phi <= current_phi:
        return {
            "current_phi": current_phi,
            "target_phi": target_phi,
            "sigma": sigma,
            "periods_per_day": periods_per_day,
            "periods_required": 0,
            "days_required": 0,
            "message": "目標φは現在のφ以下です。待つ必要はありません。"
        }
    
    # 必要な期間数を計算
    periods_required = (target_phi ** 2 - current_phi ** 2) / (sigma ** 2)
    days_required = periods_required / periods_per_day
    
    return {
        "current_phi": round(current_phi, 4),
        "target_phi": round(target_phi, 4),
        "sigma": sigma,
        "periods_per_day": periods_per_day,
        "periods_required": round(periods_required, 2),
        "days_required": round(days_required, 2),
        "message": f"φが{current_phi}から{target_phi}に増加するには約{days_required:.1f}日かかります"
    }
