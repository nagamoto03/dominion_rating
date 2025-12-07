# Glicko-2 Calculator

Glicko-2レーティングシステムの計算ツールを提供するWebアプリケーションです。

## 機能

1. **レート逆算機能**: 目標レートを達成するために必要なμとφの組み合わせを計算
2. **必要勝率計算機能**: 目標のμに到達するために必要な勝率を計算
3. **必要対戦数計算機能**: 指定した勝率で目標レートに到達するまでの対戦数をシミュレート
4. **φ回復時間計算機能**: φが特定の値まで増加するのに必要な日数を計算

## レート変換式

```
レート = 50 + 7.5 × (μ - 2φ)
```

## 技術スタック

- **フロントエンド**: Next.js, TypeScript, Tailwind CSS
- **バックエンド**: Python, FastAPI, glicko2ライブラリ

## セットアップ

### バックエンド

```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### フロントエンド

```bash
cd frontend
npm install
npm run dev
```

## 使い方

1. バックエンドサーバーを起動（http://localhost:8000）
2. フロントエンドサーバーを起動（http://localhost:3000）
3. ブラウザで http://localhost:3000 にアクセス

## API エンドポイント

| エンドポイント | メソッド | 説明 |
|---------------|---------|------|
| `/api/rate-to-mu` | POST | レートからμ/φを逆算 |
| `/api/required-winrate` | POST | 必要勝率を計算 |
| `/api/required-matches` | POST | 必要対戦数をシミュレート |
| `/api/phi-recovery-time` | POST | φ回復に必要な日数を計算 |

## ライセンス

MIT
