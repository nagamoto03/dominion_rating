"""
Glicko-2 Rating Calculator API

FastAPI backend for Glicko-2 rating calculations.
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional, List

from glicko2_calculator import (
    get_mu_phi_combinations,
    required_winrate_for_mu,
    simulate_matches,
    phi_recovery_time,
    rate_to_display,
    display_to_mu,
    expected_score
)

app = FastAPI(
    title="Glicko-2 Calculator API",
    description="Glicko-2レーティングシステムの計算API",
    version="1.0.0"
)

# CORS設定
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Request/Response Models

class RateToMuRequest(BaseModel):
    target_rate: float = Field(..., description="目標レート")
    phi_min: float = Field(default=0.5, description="φの最小値")
    phi_max: float = Field(default=3.0, description="φの最大値")
    steps: int = Field(default=10, description="計算するφの段階数")


class MuPhiCombination(BaseModel):
    phi: float
    mu: float
    rate: float


class RateToMuResponse(BaseModel):
    target_rate: float
    combinations: List[MuPhiCombination]


class RequiredWinrateRequest(BaseModel):
    current_mu: float = Field(..., description="現在のμ")
    target_mu: float = Field(..., description="目標のμ")
    opponent_mu: float = Field(..., description="対戦相手のμ")
    current_phi: float = Field(default=1.5, description="現在のφ")
    opponent_phi: float = Field(default=1.5, description="対戦相手のφ")


class RequiredWinrateResponse(BaseModel):
    current_mu: float
    target_mu: float
    opponent_mu: float
    current_expected_winrate: float
    target_expected_winrate: float
    mu_difference: float
    explanation: str


class RequiredMatchesRequest(BaseModel):
    current_mu: float = Field(..., description="現在のμ")
    current_phi: float = Field(..., description="現在のφ")
    target_rate: float = Field(..., description="目標レート")
    opponent_mu: float = Field(..., description="対戦相手のμ")
    winrate: float = Field(..., ge=0, le=100, description="維持する勝率(%)")
    opponent_phi: float = Field(default=1.5, description="対戦相手のφ")
    sigma: float = Field(default=0.06, description="ボラティリティ")
    max_matches: int = Field(default=1000, description="最大シミュレーション対戦数")


class MatchHistory(BaseModel):
    match: int
    mu: float
    phi: float
    rate: float


class RequiredMatchesResponse(BaseModel):
    initial_rate: float
    target_rate: float
    final_rate: float
    matches_required: Optional[int]
    reached_target: bool
    final_mu: float
    final_phi: float
    history: List[MatchHistory]
    message: str


class PhiRecoveryRequest(BaseModel):
    current_phi: float = Field(..., description="現在のφ")
    target_phi: float = Field(..., description="目標のφ")
    sigma: float = Field(default=0.06, description="ボラティリティ")
    periods_per_day: float = Field(default=1.0, description="1日あたりの期間数")


class PhiRecoveryResponse(BaseModel):
    current_phi: float
    target_phi: float
    sigma: float
    periods_per_day: float
    periods_required: float
    days_required: float
    message: str


# API Endpoints

@app.get("/")
async def root():
    return {"message": "Glicko-2 Calculator API", "version": "1.0.0"}


@app.post("/api/rate-to-mu", response_model=RateToMuResponse)
async def api_rate_to_mu(request: RateToMuRequest):
    """
    目標レートからμとφの組み合わせを逆算する
    
    レート = 50 + 7.5 * (μ - 2*φ) の式を使用
    """
    try:
        combinations = get_mu_phi_combinations(
            target_rate=request.target_rate,
            phi_range=(request.phi_min, request.phi_max),
            steps=request.steps
        )
        return RateToMuResponse(
            target_rate=request.target_rate,
            combinations=[MuPhiCombination(**c) for c in combinations]
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.post("/api/required-winrate", response_model=RequiredWinrateResponse)
async def api_required_winrate(request: RequiredWinrateRequest):
    """
    目標のμに到達するために必要な勝率を計算する
    """
    try:
        result = required_winrate_for_mu(
            current_mu=request.current_mu,
            target_mu=request.target_mu,
            opponent_mu=request.opponent_mu,
            current_phi=request.current_phi,
            opponent_phi=request.opponent_phi
        )
        return RequiredWinrateResponse(**result)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.post("/api/required-matches", response_model=RequiredMatchesResponse)
async def api_required_matches(request: RequiredMatchesRequest):
    """
    指定した勝率で目標レートに到達するまでの対戦数をシミュレートする
    """
    try:
        result = simulate_matches(
            current_mu=request.current_mu,
            current_phi=request.current_phi,
            target_rate=request.target_rate,
            opponent_mu=request.opponent_mu,
            winrate=request.winrate,
            opponent_phi=request.opponent_phi,
            sigma=request.sigma,
            max_matches=request.max_matches
        )
        return RequiredMatchesResponse(
            initial_rate=result["initial_rate"],
            target_rate=result["target_rate"],
            final_rate=result["final_rate"],
            matches_required=result["matches_required"],
            reached_target=result["reached_target"],
            final_mu=result["final_mu"],
            final_phi=result["final_phi"],
            history=[MatchHistory(**h) for h in result["history"]],
            message=result["message"]
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.post("/api/phi-recovery-time", response_model=PhiRecoveryResponse)
async def api_phi_recovery_time(request: PhiRecoveryRequest):
    """
    φが指定値まで回復するのに必要な日数を計算する
    """
    try:
        result = phi_recovery_time(
            current_phi=request.current_phi,
            target_phi=request.target_phi,
            sigma=request.sigma,
            periods_per_day=request.periods_per_day
        )
        return PhiRecoveryResponse(**result)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.get("/api/health")
async def health_check():
    """ヘルスチェック用エンドポイント"""
    return {"status": "healthy"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
