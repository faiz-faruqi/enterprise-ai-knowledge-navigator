'use client';

import { useState } from 'react';

interface ComplianceCheck {
  requirement: string;
  status: 'pass' | 'fail' | 'warning';
  details: string;
}

interface ComplianceResult {
  compliant: boolean;
  checks: ComplianceCheck[];
  detectedDomains?: string[];
}

const SAMPLES = [
  'Microservices architecture with Kafka messaging, PostgreSQL database, and JWT authentication for a healthcare patient portal',
  'Serverless data lake on AWS S3 with Glue ETL, Athena for queries, and role-based access control for financial reporting',
  'Event-driven e-commerce platform with Redis caching, Stripe payments, and multi-region deployment',
];

const STATUS_CFG = {
  pass:    { icon: '✅', bg: '#f0fdf4', border: '#bbf7d0', badge: '#dcfce7', badgeText: '#166534', label: 'PASS' },
  warning: { icon: '⚠️', bg: '#fffbeb', border: '#fde68a', badge: '#fef9c3', badgeText: '#92400e', label: 'WARNING' },
  fail:    { icon: '❌', bg: '#fef2f2', border: '#fecaca', badge: '#fee2e2', badgeText: '#991b1b', label: 'FAIL' },
};

export default function ComplianceComponent() {
  const [arch, setArch] = useState('');
  const [result, setResult] = useState<ComplianceResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const runCheck = async (desc: string) => {
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:9000';
      const res = await fetch(`${apiUrl}/api/compliance-check?q=${encodeURIComponent(desc)}`);
      if (!res.ok) throw new Error('Compliance check failed');
      setResult(await res.json());
    } catch {
      setError('Failed to perform compliance check. Make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const passCount = result?.checks.filter((c) => c.status === 'pass').length ?? 0;
  const warnCount = result?.checks.filter((c) => c.status === 'warning').length ?? 0;
  const failCount = result?.checks.filter((c) => c.status === 'fail').length ?? 0;

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '440px 1fr', gap: 24, alignItems: 'start' }}>
      {/* Left: Input Panel */}
      <div>
        <div style={{ background: '#fff', borderRadius: 16, padding: '24px 28px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', marginBottom: 20 }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#1e293b', marginBottom: 6 }}>
            Architecture Compliance Checker
          </h2>
          <p style={{ fontSize: 13, color: '#64748b', marginBottom: 20 }}>
            Verify your proposed architecture against enterprise security, scalability, and operational standards.
          </p>

          <form onSubmit={(e) => { e.preventDefault(); if (arch.trim()) runCheck(arch); }}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>
              Architecture Description
            </label>
            <textarea
              value={arch}
              onChange={(e) => setArch(e.target.value)}
              disabled={loading}
              rows={5}
              placeholder="Describe your proposed architecture…"
              style={{
                width: '100%', padding: '12px 14px', borderRadius: 10,
                border: '1.5px solid #e2e8f0', fontSize: 13, color: '#1e293b',
                outline: 'none', resize: 'vertical', lineHeight: 1.65,
                background: loading ? '#f8fafc' : '#fff',
              }}
            />
            <button
              type="submit"
              disabled={loading || !arch.trim()}
              style={{
                width: '100%', marginTop: 12, padding: '12px',
                borderRadius: 10, border: 'none', cursor: loading || !arch.trim() ? 'not-allowed' : 'pointer',
                background: loading || !arch.trim() ? '#c7d2fe' : '#4f46e5',
                color: '#fff', fontSize: 14, fontWeight: 700,
              }}
            >
              {loading ? 'Checking…' : '🔎 Check Compliance'}
            </button>
          </form>
        </div>

        {/* Sample Architectures */}
        <div style={{ background: '#fff', borderRadius: 16, padding: '20px 24px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
          <p style={{ fontSize: 12, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 12 }}>
            Sample Architectures
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {SAMPLES.map((s, i) => (
              <button
                key={i}
                onClick={() => { setArch(s); runCheck(s); }}
                disabled={loading}
                style={{
                  textAlign: 'left', padding: '10px 14px', borderRadius: 10,
                  border: '1.5px solid #e2e8f0', background: '#f8fafc',
                  color: '#475569', fontSize: 12, cursor: 'pointer', lineHeight: 1.55,
                }}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Right: Results Panel */}
      <div>
        {error && (
          <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 12, padding: '14px 20px', color: '#b91c1c', fontSize: 14 }}>
            ⚠️ {error}
          </div>
        )}

        {loading && (
          <div style={{ background: '#fff', borderRadius: 16, padding: '64px 32px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', textAlign: 'center' }}>
            <div className="spinner" style={{ margin: '0 auto 16px' }} />
            <p style={{ fontWeight: 600, color: '#4f46e5' }}>Analyzing against enterprise standards…</p>
          </div>
        )}

        {result && !loading && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Summary */}
            <div style={{
              borderRadius: 16, padding: '20px 24px',
              background: result.compliant ? '#f0fdf4' : '#fef2f2',
              border: `1.5px solid ${result.compliant ? '#bbf7d0' : '#fecaca'}`,
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            }}>
              <div>
                <h3 style={{ fontSize: 18, fontWeight: 700, color: '#1e293b' }}>
                  {result.compliant ? '✅ Architecture is Compliant' : '❌ Compliance Issues Found'}
                </h3>
                <p style={{ fontSize: 13, color: '#475569', marginTop: 4 }}>
                  {result.compliant ? 'All enterprise standards are satisfied.' : 'Review the checks below before deployment.'}
                </p>
                {result.detectedDomains && result.detectedDomains.length > 0 && (
                  <div style={{ display: 'flex', gap: 6, marginTop: 10, flexWrap: 'wrap' }}>
                    {result.detectedDomains.map((d) => (
                      <span key={d} style={{ fontSize: 11, padding: '3px 10px', borderRadius: 20, background: '#eef2ff', color: '#4338ca', fontWeight: 600 }}>{d}</span>
                    ))}
                  </div>
                )}
              </div>
              <div style={{ display: 'flex', gap: 10, flexShrink: 0 }}>
                {[{ count: passCount, color: '#22c55e', label: 'Pass' }, { count: warnCount, color: '#f59e0b', label: 'Warn' }, { count: failCount, color: '#ef4444', label: 'Fail' }].map(({ count, color, label }) => (
                  <div key={label} style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 24, fontWeight: 700, color }}>{count}</div>
                    <div style={{ fontSize: 11, color: '#64748b', fontWeight: 600 }}>{label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Check Details */}
            <div style={{ background: '#fff', borderRadius: 16, padding: '20px 24px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
              <p style={{ fontSize: 12, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 14 }}>
                Compliance Check Details
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {result.checks.map((check, i) => {
                  const cfg = STATUS_CFG[check.status] || STATUS_CFG.warning;
                  return (
                    <div key={i} style={{
                      borderRadius: 12, padding: '14px 16px',
                      background: cfg.bg, border: `1px solid ${cfg.border}`,
                      display: 'flex', gap: 12, alignItems: 'flex-start',
                    }}>
                      <span style={{ fontSize: 18, flexShrink: 0, lineHeight: 1 }}>{cfg.icon}</span>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                          <p style={{ fontWeight: 600, fontSize: 13, color: '#1e293b' }}>{check.requirement}</p>
                          <span style={{
                            fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 6, whiteSpace: 'nowrap',
                            background: cfg.badge, color: cfg.badgeText,
                          }}>{cfg.label}</span>
                        </div>
                        <p style={{ fontSize: 12, color: '#475569', marginTop: 4, lineHeight: 1.55 }}>{check.details}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {!result.compliant && (
              <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 14, padding: '16px 20px' }}>
                <p style={{ fontWeight: 700, color: '#92400e', marginBottom: 8 }}>Recommended Actions</p>
                <ul style={{ listStyle: 'disc', paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {['Review all failed and warning checks above', 'Consult with your enterprise security team', 'Update the architecture design to address gaps', 'Re-run the compliance check after making changes'].map((a) => (
                    <li key={a} style={{ fontSize: 13, color: '#78350f' }}>{a}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {!loading && !error && !result && (
          <div style={{ background: '#fff', borderRadius: 16, padding: '64px 32px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', textAlign: 'center' }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>📋</div>
            <h3 style={{ fontSize: 18, fontWeight: 700, color: '#1e293b', marginBottom: 8 }}>Ready to check compliance</h3>
            <p style={{ fontSize: 14, color: '#64748b' }}>Describe your architecture on the left or pick a sample to get started.</p>
          </div>
        )}
      </div>
    </div>
  );
}
