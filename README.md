# Stock Analysis Terminal (React + Node + OpenAI)

## Live Demo

* **Frontend (App):** [https://stock-predictor-alpha-opal.vercel.app](https://stock-predictor-alpha-opal.vercel.app)
* **Backend (API):** [https://stock-predictor-backend-two.vercel.app](https://stock-predictor-backend-two.vercel.app)

A small full-stack app that pulls historical stock prices and generates
plain-language AI commentary on the trend. It does **not** predict future
prices — no model can do that reliably — it summarizes historical patterns.

```
stock-predictor/
├── backend/     Express server — holds your API keys, talks to Alpha Vantage + OpenAI
└── frontend/    React (Vite) app — chart + search UI
```

## 1. Get API keys

- **Alpha Vantage** (stock data, free tier): https://www.alphavantage.co/support/#api-key
- **OpenAI** (AI commentary): https://platform.openai.com/api-keys

## 2. Set up the backend

```bash
cd backend
npm install
cp .env.example .env
# open .env and paste in your two keys
npm start
```

You should see `🚀 Backend running at http://localhost:4000`.

## 3. Set up the frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the URL it prints (usually http://localhost:5173).

## 4. Use it

Type a ticker like `AAPL`, `MSFT`, or `TSLA` and hit **Look up**. The app will:

1. Fetch daily historical prices from Alpha Vantage (cached 5 min server-side).
2. Draw a price chart.
3. Send the last 30 days of closes to OpenAI and show a short written summary
   of the trend, volatility, and notable highs/lows.

## Notes & next steps

- **Free-tier limits**: Alpha Vantage's free key allows ~25 requests/day and
  5/minute. If you hit that, you'll see a rate-limit message — wait a bit or
  upgrade your key.
- **Swap data providers**: To use Finnhub or Polygon.io instead, only
  `backend/server.js`'s `/api/stock/:symbol` route needs to change — the
  frontend just expects `{ symbol, prices: [{date, open, high, low, close, volume}] }`.
- **Never expose keys in the frontend.** Both keys live only in
  `backend/.env` and are never sent to the browser.
- **This is not financial advice.** Keep the disclaimer in the UI if you
  extend this — AI commentary on historical data is not a forecast.
