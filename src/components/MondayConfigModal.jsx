import React, { useState } from 'react';
import { X, Database, Key, Check, Shield } from 'lucide-react';

export default function MondayConfigModal({ isOpen, onClose, config, onSaveConfig }) {
  if (!isOpen) return null;

  const [mode, setMode] = useState(config.mode || 'sandbox');
  const [apiToken, setApiToken] = useState(config.apiToken || '');
  const [dealsBoardId, setDealsBoardId] = useState(config.dealsBoardId || '');
  const [workOrdersBoardId, setWorkOrdersBoardId] = useState(config.workOrdersBoardId || '');

  const handleSave = () => {
    onSaveConfig({
      mode,
      apiToken,
      dealsBoardId,
      workOrdersBoardId
    });
    onClose();
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
      <div className="glass-panel" style={{ width: '100%', maxWidth: '520px', padding: '24px', background: '#111827', border: '1px solid rgba(255,255,255,0.15)' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '14px', marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ background: 'rgba(59, 130, 246, 0.15)', color: 'var(--accent-blue)', padding: '8px', borderRadius: '8px' }}>
              <Database size={20} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, margin: 0, color: '#fff' }}>Monday.com API Configuration</h3>
              <p style={{ fontSize: '0.75rem', color: '#9ca3af', margin: 0 }}>Configure Live GraphQL API v2 Connection or Interactive Sandbox Mode</p>
            </div>
          </div>
          <button style={{ background: 'transparent', border: 'none', color: '#9ca3af', cursor: 'pointer' }} onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {/* Mode Selector */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#d1d5db', display: 'block', marginBottom: '8px' }}>
            Query Execution Mode
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <button
              type="button"
              className={mode === 'sandbox' ? 'btn-primary' : 'btn-secondary'}
              style={{ justifyContent: 'center', padding: '10px' }}
              onClick={() => setMode('sandbox')}
            >
              Interactive GraphQL Sandbox
            </button>
            <button
              type="button"
              className={mode === 'live' ? 'btn-primary' : 'btn-secondary'}
              style={{ justifyContent: 'center', padding: '10px' }}
              onClick={() => setMode('live')}
            >
              Live Monday GraphQL v2
            </button>
          </div>
        </div>

        {/* Live Config Inputs */}
        {mode === 'live' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '20px', background: 'rgba(0,0,0,0.3)', padding: '14px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.08)' }}>
            <div>
              <label style={{ fontSize: '0.75rem', color: '#9ca3af', display: 'block', marginBottom: '4px' }}>Monday API Personal Access Token</label>
              <input
                type="password"
                placeholder="eyJhbGciOiJIUzI1NiJ9..."
                value={apiToken}
                onChange={(e) => setApiToken(e.target.value)}
                style={{ width: '100%', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', color: '#fff', padding: '8px 12px', borderRadius: '6px', fontSize: '0.85rem' }}
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div>
                <label style={{ fontSize: '0.75rem', color: '#9ca3af', display: 'block', marginBottom: '4px' }}>Deals Board ID</label>
                <input
                  type="text"
                  placeholder="e.g. 987654321"
                  value={dealsBoardId}
                  onChange={(e) => setDealsBoardId(e.target.value)}
                  style={{ width: '100%', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', color: '#fff', padding: '8px 12px', borderRadius: '6px', fontSize: '0.85rem' }}
                />
              </div>
              <div>
                <label style={{ fontSize: '0.75rem', color: '#9ca3af', display: 'block', marginBottom: '4px' }}>Work Orders Board ID</label>
                <input
                  type="text"
                  placeholder="e.g. 123456789"
                  value={workOrdersBoardId}
                  onChange={(e) => setWorkOrdersBoardId(e.target.value)}
                  style={{ width: '100%', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', color: '#fff', padding: '8px 12px', borderRadius: '6px', fontSize: '0.85rem' }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
          <button className="btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn-primary" onClick={handleSave}>
            <Check size={16} /> Save & Apply
          </button>
        </div>
      </div>
    </div>
  );
}
