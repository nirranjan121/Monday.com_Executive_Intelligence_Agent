import React from 'react';
import { BarChart3, Sparkles, RefreshCw } from 'lucide-react';

export default function Navbar({ activeTab, setActiveTab, lastFetched, onRefresh, refreshing }) {
  const timeStr = lastFetched
    ? lastFetched.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    : null;

  return (
    <header className="glass-panel" style={{ borderRadius: 0, borderTop: 0, borderLeft: 0, borderRight: 0, padding: '12px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', zIndex: 100 }}>
      {/* Brand */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{ background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)', width: '36px', height: '36px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
          <BarChart3 size={20} />
        </div>
        <div>
          <h1 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#f9fafb', margin: 0 }}>
            Monday.com Executive Intelligence Agent
          </h1>
          <p style={{ fontSize: '0.75rem', color: '#9ca3af', margin: 0 }}>
            Founder-Level Cross-Board Revenue & Operational Intelligence Engine
          </p>
        </div>
      </div>

      {/* Nav Tabs */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(0,0,0,0.3)', padding: '4px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
        <button
          className={activeTab === 'dashboard' ? 'btn-primary' : 'btn-secondary'}
          style={{ padding: '6px 14px', fontSize: '0.8rem' }}
          onClick={() => setActiveTab('dashboard')}
        >
          <BarChart3 size={15} /> BI Dashboard
        </button>
        <button
          className={activeTab === 'leadership' ? 'btn-primary' : 'btn-secondary'}
          style={{ padding: '6px 14px', fontSize: '0.8rem' }}
          onClick={() => setActiveTab('leadership')}
        >
          <Sparkles size={15} /> Leadership Studio
        </button>
      </div>

      {/* Right Controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {/* Last Fetched timestamp */}
        {timeStr && (
          <div style={{ fontSize: '0.72rem', color: '#6b7280', textAlign: 'right' }}>
            <div style={{ color: '#9ca3af' }}>Last synced</div>
            <div style={{ color: '#60a5fa', fontWeight: 600 }}>{timeStr}</div>
          </div>
        )}

        {/* Refresh Button */}
        <button
          className="btn-secondary"
          style={{ padding: '6px 12px', fontSize: '0.78rem' }}
          onClick={onRefresh}
          disabled={refreshing}
          title="Refresh data from Monday.com GraphQL API"
        >
          <RefreshCw size={14} style={{ animation: refreshing ? 'spin 1s linear infinite' : 'none' }} />
          {refreshing ? 'Syncing...' : 'Refresh'}
        </button>

        {/* Live Badge */}
        <div className="badge badge-emerald">
          Live Monday GraphQL
        </div>
      </div>
    </header>
  );
}
