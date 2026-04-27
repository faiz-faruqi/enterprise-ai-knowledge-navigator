'use client';

import { useState } from 'react';
import SearchComponent from '../components/SearchComponent';
import RecommendationsComponent from '../components/RecommendationsComponent';
import ComplianceComponent from '../components/ComplianceComponent';

type TabType = 'search' | 'recommendations' | 'compliance';

const TABS: { id: TabType; label: string; emoji: string; desc: string }[] = [
  { id: 'search', label: 'Knowledge Search', emoji: '🔍', desc: 'RAG-powered semantic search across all architecture docs' },
  { id: 'recommendations', label: 'Recommendations', emoji: '💡', desc: 'Pattern suggestions based on historical decisions' },
  { id: 'compliance', label: 'Compliance', emoji: '✅', desc: 'Verify architectures against enterprise standards' },
];

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabType>('search');

  return (
    <div style={{ minHeight: '100vh', background: '#f1f5f9' }}>
      {/* Header */}
      <header style={{
        background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #4338ca 100%)',
        color: '#fff',
        boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
      }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '24px 32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 6 }}>
            <div style={{
              width: 44, height: 44, borderRadius: 12,
              background: 'rgba(255,255,255,0.15)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 22,
            }}>🧭</div>
            <div>
              <h1 style={{ fontSize: 24, fontWeight: 700, letterSpacing: '-0.3px', lineHeight: 1.2 }}>
                Enterprise Knowledge Navigator
              </h1>
              <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.65)', marginTop: 2 }}>
                Intelligent Architecture Documentation &amp; Decision Support
              </p>
            </div>
          </div>

          {/* MCP Status Pills */}
          <div style={{ display: 'flex', gap: 8, marginTop: 16, flexWrap: 'wrap' }}>
            {[
              { label: 'GitHub MCP', color: '#22c55e' },
              { label: 'Confluence MCP', color: '#3b82f6' },
              { label: 'Jira MCP', color: '#f59e0b' },
              { label: 'Weaviate Vector DB', color: '#8b5cf6' },
              { label: 'OpenRouter LLM', color: '#06b6d4' },
            ].map(({ label, color }) => (
              <span key={label} style={{
                display: 'inline-flex', alignItems: 'center', gap: 5,
                padding: '3px 10px', borderRadius: 20,
                background: 'rgba(255,255,255,0.1)',
                fontSize: 11, color: 'rgba(255,255,255,0.85)',
                border: '1px solid rgba(255,255,255,0.15)',
              }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: color, display: 'inline-block' }} />
                {label}
              </span>
            ))}
          </div>
        </div>

        {/* Tab bar */}
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 32px', display: 'flex', gap: 4 }}>
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '12px 20px',
                border: 'none',
                cursor: 'pointer',
                fontSize: 14,
                fontWeight: activeTab === tab.id ? 600 : 400,
                color: activeTab === tab.id ? '#fff' : 'rgba(255,255,255,0.55)',
                background: 'transparent',
                borderBottom: activeTab === tab.id ? '3px solid #a5b4fc' : '3px solid transparent',
                transition: 'all 0.15s',
              }}
            >
              {tab.emoji} {tab.label}
            </button>
          ))}
        </div>
      </header>

      {/* Main Content */}
      <main style={{ maxWidth: 1200, margin: '0 auto', padding: '32px 32px' }}>
        {activeTab === 'search' && <SearchComponent />}
        {activeTab === 'recommendations' && <RecommendationsComponent />}
        {activeTab === 'compliance' && <ComplianceComponent />}
      </main>
    </div>
  );
}
