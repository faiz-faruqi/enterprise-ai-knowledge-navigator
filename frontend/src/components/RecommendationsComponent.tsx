'use client';

import { useState, useEffect } from 'react';

interface Recommendation {
  id: number;
  pattern: string;
  useCase: string;
  confidence: number;
  projects: string[];
  description: string;
}

export default function RecommendationsComponent() {
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { loadRecommendations(); }, []);

  const loadRecommendations = async (q = '') => {
    setLoading(true);
    setError('');
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:9000';
      const url = q ? `${apiUrl}/api/recommendations?q=${encodeURIComponent(q)}` : `${apiUrl}/api/recommendations`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('Failed to load recommendations');
      const data = await res.json();
      setRecommendations(data.recommendations || []);
    } catch {
      setError('Failed to load recommendations. Make sure the backend is running.');
      setRecommendations([]);
    } finally {
      setLoading(false);
    }
  };

  const confidenceStyle = (c: number) => {
    if (c >= 0.9) return { bg: '#f0fdf4', color: '#166534', bar: '#22c55e', label: 'High' };
    if (c >= 0.8) return { bg: '#fffbeb', color: '#92400e', bar: '#f59e0b', label: 'Medium' };
    return { bg: '#fef2f2', color: '#991b1b', bar: '#ef4444', label: 'Low' };
  };

  return (
    <div>
      {/* Header Card */}
      <div style={{
        background: '#fff', borderRadius: 16, padding: '24px 28px',
        boxShadow: '0 1px 4px rgba(0,0,0,0.08)', marginBottom: 24,
      }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, color: '#1e293b', marginBottom: 6 }}>
          Smart Architecture Recommendations
        </h2>
        <p style={{ fontSize: 13, color: '#64748b', marginBottom: 20 }}>
          Patterns and templates extracted from historical architecture decisions across enterprise projects.
        </p>
        <form onSubmit={(e) => { e.preventDefault(); loadRecommendations(query); }} style={{ display: 'flex', gap: 10 }}>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by pattern (e.g., CQRS, event-driven, saga)…"
            style={{
              flex: 1, padding: '11px 16px', borderRadius: 10,
              border: '1.5px solid #e2e8f0', fontSize: 14, color: '#1e293b', outline: 'none',
            }}
          />
          <button
            type="submit"
            disabled={loading}
            style={{
              padding: '11px 22px', borderRadius: 10, border: 'none', cursor: 'pointer',
              background: loading ? '#c7d2fe' : '#4f46e5',
              color: '#fff', fontSize: 14, fontWeight: 600,
            }}
          >
            {loading ? 'Loading…' : 'Filter'}
          </button>
          <button
            type="button"
            onClick={() => { setQuery(''); loadRecommendations(); }}
            disabled={loading}
            style={{
              padding: '11px 16px', borderRadius: 10, border: '1.5px solid #e2e8f0',
              background: '#f8fafc', color: '#475569', fontSize: 14, cursor: 'pointer',
            }}
          >
            Reset
          </button>
        </form>
      </div>

      {error && (
        <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 12, padding: '14px 20px', marginBottom: 20, color: '#b91c1c', fontSize: 14 }}>
          ⚠️ {error}
        </div>
      )}

      {loading && (
        <div style={{ background: '#fff', borderRadius: 16, padding: '48px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', textAlign: 'center' }}>
          <div className="spinner" style={{ margin: '0 auto 16px' }} />
          <p style={{ fontWeight: 600, color: '#4f46e5' }}>Analyzing patterns…</p>
        </div>
      )}

      {!loading && recommendations.length > 0 && (
        <div>
          <p style={{ fontSize: 13, color: '#64748b', marginBottom: 16, padding: '0 4px' }}>
            {recommendations.length} pattern{recommendations.length !== 1 ? 's' : ''} found from historical project data
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: 16 }}>
            {recommendations.map((rec) => {
              const cs = confidenceStyle(rec.confidence);
              const pct = Math.round(rec.confidence * 100);
              return (
                <div key={rec.id} style={{
                  background: '#fff', borderRadius: 16, padding: '20px',
                  boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
                  borderTop: `3px solid ${cs.bar}`,
                  display: 'flex', flexDirection: 'column', gap: 12,
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                    <h3 style={{ fontSize: 15, fontWeight: 700, color: '#1e293b', lineHeight: 1.4 }}>{rec.pattern}</h3>
                    <span style={{
                      fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 20, whiteSpace: 'nowrap',
                      background: cs.bg, color: cs.color,
                    }}>
                      {cs.label} · {pct}%
                    </span>
                  </div>

                  {/* Confidence bar */}
                  <div style={{ height: 4, borderRadius: 2, background: '#e2e8f0', overflow: 'hidden' }}>
                    <div style={{ width: `${pct}%`, height: '100%', background: cs.bar, borderRadius: 2 }} />
                  </div>

                  <p style={{ fontSize: 13, color: '#475569', lineHeight: 1.65 }}>{rec.description}</p>

                  <div style={{ background: '#f8fafc', borderRadius: 10, padding: '10px 14px' }}>
                    <span style={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Use Case</span>
                    <p style={{ fontSize: 13, color: '#334155', marginTop: 4, lineHeight: 1.5 }}>{rec.useCase}</p>
                  </div>

                  <div>
                    <span style={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Referenced in</span>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
                      {rec.projects.map((p, i) => (
                        <span key={i} style={{
                          fontSize: 11, padding: '3px 10px', borderRadius: 20,
                          background: '#eef2ff', color: '#4338ca', fontWeight: 600,
                        }}>{p}</span>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {!loading && !error && recommendations.length === 0 && (
        <div style={{ background: '#fff', borderRadius: 16, padding: '64px 32px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', textAlign: 'center' }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>💡</div>
          <h3 style={{ fontSize: 18, fontWeight: 700, color: '#1e293b', marginBottom: 8 }}>No patterns found</h3>
          <p style={{ fontSize: 14, color: '#64748b' }}>Try a different filter term or reset to see all recommendations.</p>
        </div>
      )}
    </div>
  );
}
