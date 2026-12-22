import { useState } from 'react';
import StockChart from './components/StockChart.jsx';
import AnalysisPanel from './components/AnalysisPanel.jsx';

const API_BASE=import.meta.env.VITE_API_BASE || 'http://localhost:4000';

function StatBlock({ label, value, tone }) {
  return (
    <div className="stat">
      <div className="stat__label">{label}</div>
      <div className={`stat__value stat__value--${tone || 'default'}`}>{value}</div>
    </div>
  );
}

export default function App() {
  const [symbolInput, setSymbolInput] = useState('');
  const [symbol, setSymbol] = useState(null);
  const [prices, setPrices] = useState([]);
  const [loadingPrices, setLoadingPrices] = useState(false);
  const [loadingAnalysis, setLoadingAnalysis] = useState(false);
  const [analysis, setAnalysis] = useState('');
  const [error, setError] = useState('');
  const [analysisError, setAnalysisError] = useState('');

  const handleLookup = async (e) => {
    e.preventDefault();
    const clean = symbolInput.trim().toUpperCase();
    if (!clean) return;

    setError('');
    setAnalysisError('');
    setAnalysis('');
    setPrices([]);
    setLoadingPrices(true);

    // Step 1: fetch price data
    let priceData;
    try {
      const res = await fetch(`${API_BASE}/api/stock/${clean}`);
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Something went wrong fetching that symbol.');
        setLoadingPrices(false);
        return;
      }

      priceData = data.prices;
      setSymbol(clean);
      setPrices(priceData);
    } catch (err) {
      console.error(err);
      setError('Could not reach the backend. Is it running on port 4000?');
      setLoadingPrices(false);
      return;
    }
    setLoadingPrices(false);

    // Step 2: fetch AI commentary (failures here only affect the commentary panel)
    setLoadingAnalysis(true);
    try {
      const analysisRes = await fetch(`${API_BASE}/api/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ symbol: clean, prices: priceData }),
      });
      const analysisData = await analysisRes.json();

      if (!analysisRes.ok) {
        setAnalysisError(analysisData.error || 'Could not generate AI commentary.');
      } else {
        setAnalysis(analysisData.analysis);
      }
    } catch (err) {
      console.error(err);
      setAnalysisError('Could not generate AI commentary. Try again.');
    }
    setLoadingAnalysis(false);
  };

  const latest = prices[prices.length - 1];
  const first = prices[0];
  const change = latest && first ? latest.close - first.close : 0;
  const changePct = first ? (change / first.close) * 100 : 0;
  const isUp = change >= 0;

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar__brand">
          <span className="topbar__mark">▲▼</span>
          <span>TICKERTAPE.AI</span>
        </div>
        <form className="lookup" onSubmit={handleLookup}>
          <input
            className="lookup__input"
            placeholder="Enter symbol — AAPL, MSFT, TSLA…"
            value={symbolInput}
            onChange={(e) => setSymbolInput(e.target.value)}
          />
          <button className="lookup__button" type="submit" disabled={loadingPrices}>
            {loadingPrices ? 'Loading…' : 'Look up'}
          </button>
        </form>
      </header>

      <main className="main">
        {error && <div className="banner banner--error">{error}</div>}

        {!symbol && !error && (
          <div className="empty-state">
            <div className="empty-state__mark">$</div>
            <p>Search a ticker to pull historical prices and AI-generated commentary.</p>
          </div>
        )}

        {symbol && (
          <>
            <section className="stat-row">
              <StatBlock label="Symbol" value={symbol} />
              <StatBlock
                label="Last close"
                value={latest ? `$${latest.close.toFixed(2)}` : '—'}
              />
              <StatBlock
                label="Change (window)"
                value={`${isUp ? '+' : ''}${change.toFixed(2)} (${changePct.toFixed(2)}%)`}
                tone={isUp ? 'gain' : 'loss'}
              />
            </section>

            <section className="panel">
              {prices.length > 0 && <StockChart prices={prices} symbol={symbol} />}
            </section>

            <section className="panel">
              <AnalysisPanel
                loading={loadingAnalysis}
                analysis={analysis}
                error={analysisError}
              />
            </section>
          </>
        )}
      </main>

      <footer className="footer">
        Data delayed / for informational purposes only. Not financial advice.
      </footer>
    </div>
  );
}