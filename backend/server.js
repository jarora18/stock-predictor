import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fetch from 'node-fetch';
import NodeCache from 'node-cache';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4000;
const STOCK_API_KEY = process.env.STOCK_API_KEY;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

// Cache responses for 5 minutes so we don't blow through free-tier rate limits
// when multiple people (or the same person refreshing) hit the same symbol.
const cache = new NodeCache({ stdTTL: 300 });

if (!STOCK_API_KEY || !GEMINI_API_KEY) {
  console.warn(
    '\n⚠️  Missing API keys. Copy .env.example to .env and add your keys before running requests.\n'
  );
}

/**
 * GET /api/stock/:symbol
 * Fetches daily historical prices from Alpha Vantage and normalizes them
 * into a simple array the frontend can chart directly.
 */
app.get('/api/stock/:symbol', async (req, res) => {
  const symbol = req.params.symbol.toUpperCase().trim();
  const cacheKey = `stock:${symbol}`;

  const cached = cache.get(cacheKey);
  if (cached) {
    return res.json({ ...cached, cached: true });
  }

  try {
    const url = `https://www.alphavantage.co/query?function=TIME_SERIES_DAILY&symbol=${encodeURIComponent(
      symbol
    )}&outputsize=compact&apikey=${STOCK_API_KEY}`;

    const response = await fetch(url);
    const raw = await response.json();

    if (raw['Error Message']) {
      return res.status(400).json({ error: `Unknown symbol "${symbol}".` });
    }
    if (raw['Note'] || raw['Information']) {
      return res
        .status(429)
        .json({ error: 'Stock API rate limit reached. Wait a minute and try again.' });
    }

    const series = raw['Time Series (Daily)'];
    if (!series) {
      return res.status(502).json({ error: 'Unexpected response from stock data provider.' });
    }

    // Convert { "2026-07-09": { "1. open": "..." , ... } } into a clean
    // chronological array: [{ date, open, high, low, close, volume }]
    const prices = Object.entries(series)
      .map(([date, values]) => ({
        date,
        open: parseFloat(values['1. open']),
        high: parseFloat(values['2. high']),
        low: parseFloat(values['3. low']),
        close: parseFloat(values['4. close']),
        volume: parseInt(values['5. volume'], 10),
      }))
      .sort((a, b) => new Date(a.date) - new Date(b.date));

    const result = { symbol, prices };
    cache.set(cacheKey, result);
    res.json(result);
  } catch (err) {
    console.error('Error fetching stock data:', err);
    res.status(500).json({ error: 'Failed to fetch stock data.' });
  }
});

/**
 * POST /api/analyze
 * Body: { symbol: string, prices: Array<{date, close, ...}> }
 * Sends recent price data to Google Gemini and asks for a plain-language
 * trend summary. This is commentary/analysis, NOT a price prediction —
 * no model can reliably predict future prices.
 */
app.post('/api/analyze', async (req, res) => {
  const { symbol, prices } = req.body;

  if (!symbol || !Array.isArray(prices) || prices.length === 0) {
    return res.status(400).json({ error: 'symbol and prices[] are required.' });
  }

  // Only send the last ~30 days to keep the prompt small and cheap.
  const recent = prices.slice(-30);

  const systemPrompt = `You are a financial data analyst assistant. You analyze historical
stock price data and describe observable trends, momentum, and volatility in plain language.
You NEVER predict future prices or give buy/sell recommendations. You always note that this
is historical analysis, not financial advice, and that past performance does not guarantee
future results. Keep your response to 3-4 short paragraphs.`;

  const userPrompt = `Here is the last ${recent.length} trading days of daily price data for ${symbol} (JSON):
${JSON.stringify(recent)}

Summarize the trend (up/down/sideways), note the highest and lowest closing prices in this
window, comment on volatility, and mention any notable pattern. Do not predict future prices.`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': GEMINI_API_KEY,
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
          generationConfig: { temperature: 0.4 },
        }),
      }
    );

    const data = await response.json();

    if (data.error) {
      console.error('Gemini API error:', data.error);
      return res.status(502).json({ error: data.error.message || 'Gemini API error.' });
    }

    const analysis =
      data.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') ||
      'No analysis returned.';
    res.json({ symbol, analysis });
  } catch (err) {
    console.error('Error calling Gemini:', err);
    res.status(500).json({ error: 'Failed to generate analysis.' });
  }
});

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// Only listen on a port when running locally; Vercel runs the exported app itself
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`\n🚀 Backend running at http://localhost:${PORT}\n`);
  });
}

export default app;