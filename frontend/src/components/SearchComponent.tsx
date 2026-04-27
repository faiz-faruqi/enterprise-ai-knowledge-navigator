'use client';

import { useState } from 'react';

interface RagSource {
  id: string;
  title: string;
  content: string;
  relevanceScore: number;
  sourceType: 'github' | 'confluence' | 'jira';
  metadata?: Record<string, string>;
}

interface RagResult {
  id: number;
  query: string;
  answer: string;
  sources: RagSource[];
  generationTime: number;
  mcpSources: { github: number; confluence: number; jira: number };
}

const SAMPLE_QUERIES = [
  'Microservices architecture for financial services',
  'Healthcare data lake architecture',
  'Real-time analytics for e-commerce',
];

const SOURCE_CONFIG = {
  github:     { label: 'GitHub',     bg: '#f0fdf4', color: '#166534', dot: '#22c55e' },
  confluence: { label: 'Confluence', bg: '#eff6ff', color: '#1e40af', dot: '#3b82f6' },
  jira:       { label: 'Jira',       bg: '#fffbeb', color: '#92400e', dot: '#f59e0b' },
};

function renderMarkdown(text: string): string {
  return text
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/^### (.+)$/gm, '<h3 style="font-size:14px;font-weight:700;margin:10px 0 4px">$1</h3>')
    .replace(/^## (.+)$/gm, '<h2 style="font-size:16px;font-weight:700;margin:12px 0 4px">$1</h2>')
    .replace(/^- (.+)$/gm, '<li>$1</li>')
    .replace(/(<li>.*<\/li>(\n|$))+/g, (m) => `<ul>${m}</ul>`)
    .replace(/\n\n+/g, '</p><p>')
    .replace(/\n/g, '<br/>')
    .replace(/^(?!<)(.+)$/gm, (m) => m.startsWith('<') ? m : `<p>${m}</p>`);
}

function RelevanceBar({ score }: { score: number }) {
  const pct = Math.round(score * 100);
  const color = score >= 0.8 ? '#22c55e' : score >= 0.65 ? '#f59e0b' : '#94a3b8';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <div style={{ width: 60, height: 4, borderRadius: 2, background: '#e2e8f0', overflow: 'hidden' }}>
        <div style={{ width: `${pct}%`, height: '100%', background: color, borderRadius: 2 }} />
      </div>
      <span style={{ fontSize: 11, color: '#64748b', fontWeight: 600 }}>{pct}%</span>
    </div>
  );
}

export default function SearchComponent() {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<RagResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const runSearch = async (q: string) => {
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:9000';
      const res = await fetch(`${apiUrl}/api/search?q=${encodeURIComponent(q)}`);
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error((body as { message?: string }).message || `Search failed (${res.status})`);
      }
      setResult(await res.json());
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Search failed. Check that the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => { e.preventDefault(); if (query.trim()) runSearch(query); };
  const handleSample = (q: string) => { setQuery(q); runSearch(q); };

  return (
    <div>
      {/* Search Box */}
      <div style={{
        background: '#fff', borderRadius: 16, padding: '28px 32px',
        boxShadow: '0 1px 4px rgba(0,0,0,0.08)', marginBottom: 24,
      }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, color: '#1e293b', marginBottom: 6 }}>
          RAG-Powered Architecture Search
        </h2>
        <p style={{ fontSize: 13, color: '#64748b', marginBottom: 20 }}>
          Ask any architecture question — the system retrieves relevant ADRs, docs, and patterns, then generates a cited answer.
        </p>

        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. How should we handle distributed transactions in microservices?"
            disabled={loading}
            style={{
              flex: 1, padding: '12px 16px', borderRadius: 10, border: '1.5px solid #e2e8f0',
              fontSize: 14, color: '#1e293b', outline: 'none',
              background: loading ? '#f8fafc' : '#fff',
            }}
          />
          <button
            type="submit"
            disabled={loading || !query.trim()}
            style={{
              padding: '12px 24px', borderRadius: 10, border: 'none', cursor: loading ? 'not-allowed' : 'pointer',
              background: loading || !query.trim() ? '#c7d2fe' : '#4f46e5',
              color: '#fff', fontSize: 14, fontWeight: 600, whiteSpace: 'nowrap',
              transition: 'background 0.15s',
            }}
          >
            {loading ? 'Searching…' : '🔍 Search'}
          </button>
        </form>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 12, color: '#94a3b8', fontWeight: 500 }}>Try:</span>
          {SAMPLE_QUERIES.map((q) => (
            <button
              key={q}
              onClick={() => handleSample(q)}
              disabled={loading}
              style={{
                padding: '5px 12px', borderRadius: 20, border: '1px solid #e2e8f0',
                background: '#f8fafc', color: '#475569', fontSize: 12, cursor: 'pointer',
                transition: 'all 0.15s',
              }}
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Error */}
      {error && (
        <div style={{
          background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 12,
          padding: '14px 20px', marginBottom: 20, color: '#b91c1c', fontSize: 14,
        }}>
          ⚠️ {error}
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div style={{
          background: '#fff', borderRadius: 16, padding: '48px 32px',
          boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16,
        }}>
          <div className="spinner" />
          <div style={{ textAlign: 'center' }}>
            <p style={{ fontWeight: 600, color: '#4f46e5', fontSize: 15 }}>Searching knowledge base…</p>
            <p style={{ color: '#94a3b8', fontSize: 13, marginTop: 4 }}>
              Generating embeddings → vector search → LLM synthesis
            </p>
          </div>
        </div>
      )}

      {/* Results */}
      {result && !loading && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 20, alignItems: 'start' }}>
          {/* AI Answer */}
          <div style={{
            background: '#fff', borderRadius: 16, overflow: 'hidden',
            boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
          }}>
            <div style={{
              background: 'linear-gradient(135deg,#4f46e5,#7c3aed)',
              padding: '18px 24px',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            }}>
              <div>
                <h3 style={{ color: '#fff', fontWeight: 700, fontSize: 16 }}>AI-Generated Answer</h3>
                <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: 12, marginTop: 2 }}>
                  Based on {result.sources.length} retrieved document{result.sources.length !== 1 ? 's' : ''}
                </p>
              </div>
              <span style={{
                background: 'rgba(255,255,255,0.15)', color: '#fff', fontSize: 12,
                padding: '4px 10px', borderRadius: 20, fontWeight: 500,
              }}>
                ⏱ {result.generationTime.toFixed(2)}s
              </span>
            </div>
            <div style={{ padding: '24px' }}>
              <div
                className="answer-content"
                style={{ fontSize: 14, lineHeight: 1.75, color: '#334155' }}
                dangerouslySetInnerHTML={{ __html: renderMarkdown(result.answer) }}
              />
            </div>
          </div>

          {/* Sources Sidebar */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {/* MCP Summary */}
            <div style={{
              background: '#fff', borderRadius: 16, padding: '16px 20px',
              boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
            }}>
              <p style={{ fontSize: 12, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 12 }}>
                MCP Source Breakdown
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {Object.entries(result.mcpSources).map(([src, count]) => {
                  const cfg = SOURCE_CONFIG[src as keyof typeof SOURCE_CONFIG];
                  return (
                    <div key={src} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ width: 8, height: 8, borderRadius: '50%', background: cfg.dot, display: 'inline-block' }} />
                        <span style={{ fontSize: 13, color: '#475569' }}>{cfg.label}</span>
                      </div>
                      <span style={{
                        fontSize: 12, fontWeight: 700,
                        background: cfg.bg, color: cfg.color,
                        padding: '2px 10px', borderRadius: 10,
                      }}>{count} doc{count !== 1 ? 's' : ''}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Source Cards */}
            <p style={{ fontSize: 12, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', padding: '0 4px' }}>
              Retrieved Sources
            </p>
            {result.sources.map((src, i) => {
              const cfg = SOURCE_CONFIG[src.sourceType];
              return (
                <div key={src.id} style={{
                  background: '#fff', borderRadius: 14, padding: '16px',
                  boxShadow: '0 1px 4px rgba(0,0,0,0.07)',
                  borderLeft: `3px solid ${cfg.dot}`,
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                    <span style={{
                      fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em',
                      background: cfg.bg, color: cfg.color, padding: '2px 8px', borderRadius: 6,
                    }}>{cfg.label}</span>
                    <span style={{ fontSize: 11, color: '#94a3b8', fontWeight: 600 }}>#{i + 1}</span>
                  </div>
                  <p style={{ fontSize: 13, fontWeight: 600, color: '#1e293b', marginBottom: 6, lineHeight: 1.4 }}>
                    {src.title}
                  </p>
                  <p style={{ fontSize: 12, color: '#64748b', lineHeight: 1.6, marginBottom: 10 }}>
                    {src.content}
                  </p>
                  <RelevanceBar score={src.relevanceScore} />
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Empty State */}
      {!loading && !result && !error && (
        <div style={{
          background: '#fff', borderRadius: 16, padding: '64px 32px',
          boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
          textAlign: 'center',
        }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🔍</div>
          <h3 style={{ fontSize: 18, fontWeight: 700, color: '#1e293b', marginBottom: 8 }}>
            Search the Architecture Knowledge Base
          </h3>
          <p style={{ fontSize: 14, color: '#64748b', maxWidth: 480, margin: '0 auto' }}>
            Ask questions about architecture decisions, design patterns, and enterprise standards.
            The system retrieves relevant documents and generates a cited answer.
          </p>
        </div>
      )}
    </div>
  );
}
