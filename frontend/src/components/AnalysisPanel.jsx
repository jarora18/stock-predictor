export default function AnalysisPanel({ loading, analysis, error }) {
  return (
    <div className="analysis">
      <div className="analysis__header">
        <span className="analysis__dot" />
        <span>AI commentary</span>
      </div>

      {loading && <div className="analysis__loading">Reading the tape…</div>}

      {error && !loading && <div className="analysis__error">{error}</div>}

      {analysis && !loading && !error && (
        <>
          <p className="analysis__body">{analysis}</p>
          <div className="analysis__disclaimer">
            Historical analysis only — not financial advice or a price prediction. Past
            performance does not guarantee future results.
          </div>
        </>
      )}

      {!loading && !error && !analysis && (
        <div className="analysis__empty">Look up a symbol to generate commentary.</div>
      )}
    </div>
  );
}
