import React, { useState, useMemo } from 'react';
import {
  DollarSign, CheckCircle2, AlertTriangle, TrendingUp, Briefcase,
  Filter, Search, RotateCcw, AlertOctagon, ChevronDown, ChevronUp,
  Zap, ExternalLink, ShieldAlert
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, FunnelChart, Funnel, LabelList
} from 'recharts';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#06b6d4', '#ec4899', '#6366f1'];

// Status color helper
function statusColor(status = '') {
  const s = status.toLowerCase();
  if (s.includes('won') || s.includes('completed')) return '#34d399';
  if (s.includes('not started')) return '#9ca3af';
  if (s.includes('delayed') || s.includes('risk')) return '#f87171';
  return '#60a5fa';
}

// Custom Funnel shape for the conversion funnel
function ConversionFunnel({ stages }) {
  if (!stages || stages.length === 0) return null;
  const maxVal = stages[0]?.value || 1;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', width: '100%' }}>
      {stages.map((s, i) => {
        const pct = Math.max(((s.value / maxVal) * 100), 8);
        const dropOff = i > 0 ? (((stages[i - 1].value - s.value) / stages[i - 1].value) * 100).toFixed(0) : null;
        // Strip leading letter prefix like "B. " or "1. " from stage names
        const cleanLabel = (s.stage || '').replace(/^[A-Z0-9]+\.\s*/i, '').trim();
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {/* Stage Label */}
            <div style={{ width: '110px', fontSize: '0.72rem', color: '#9ca3af', textAlign: 'right', flexShrink: 0 }} title={s.stage}>
              {cleanLabel}
            </div>
            {/* Bar */}
            <div style={{ flex: 1, position: 'relative', height: '28px', display: 'flex', alignItems: 'center' }}>
              <div style={{
                width: `${pct}%`,
                height: '100%',
                background: `linear-gradient(90deg, ${COLORS[i % COLORS.length]}cc, ${COLORS[i % COLORS.length]}55)`,
                borderRadius: '4px',
                transition: 'width 0.4s ease',
                display: 'flex',
                alignItems: 'center',
                paddingLeft: '8px',
                minWidth: '60px'
              }}>
                <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#fff', whiteSpace: 'nowrap' }}>
                  ₹{(s.value / 1e5).toFixed(1)}L
                </span>
              </div>
            </div>
            {/* Drop-off badge */}
            <div style={{ width: '52px', flexShrink: 0, textAlign: 'right' }}>
              {dropOff !== null && (
                <span style={{ fontSize: '0.65rem', color: '#f87171', fontWeight: 600 }}>
                  ↓{dropOff}%
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function DashboardView({ analyticsData }) {
  const k = analyticsData.kpis;
  const topSectors = analyticsData.sectorPerformance;

  // Filter states
  const [selectedSector, setSelectedSector] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedDealId, setExpandedDealId] = useState(null);
  const [showAllDeals, setShowAllDeals] = useState(false);
  const [anomalyExpanded, setAnomalyExpanded] = useState(true);

  // Filtered deals
  const filteredDeals = useMemo(() => {
    return (analyticsData.rawDeals || []).filter(d => {
      const matchSector = selectedSector === 'ALL' || (d.sector || '').toLowerCase() === selectedSector.toLowerCase();
      const matchStatus = selectedStatus === 'ALL' ||
        (selectedStatus === 'WON' && (d.dealStatus || '').toLowerCase().includes('won')) ||
        (selectedStatus === 'OPEN' && !(d.dealStatus || '').toLowerCase().includes('won'));
      const matchSearch = !searchQuery ||
        (d.dealName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (d.clientCode || '').toLowerCase().includes(searchQuery.toLowerCase());
      return matchSector && matchStatus && matchSearch;
    });
  }, [analyticsData, selectedSector, selectedStatus, searchQuery]);

  // Sorted funnel stages by value descending (for conversion funnel)
  const funnelStages = useMemo(() => {
    return [...(analyticsData.funnel || [])]
      .sort((a, b) => b.value - a.value)
      .map(f => ({ stage: (f.stage.split('.')[1] || f.stage).trim(), value: f.value }));
  }, [analyticsData]);

  const resetFilters = () => {
    setSelectedSector('ALL');
    setSelectedStatus('ALL');
    setSearchQuery('');
    setShowAllDeals(false);
  };

  const isFiltering = selectedSector !== 'ALL' || selectedStatus !== 'ALL' || searchQuery;
  const visibleDeals = showAllDeals ? filteredDeals : filteredDeals.slice(0, 8);

  // Anomaly data
  const wonNoWo = analyticsData.anomalies?.wonDealsWithoutWO || [];
  const delayedHighPipeline = analyticsData.anomalies?.delayedWOWithHighPipeline || [];

  return (
    <div style={{ padding: '20px 24px', overflowY: 'auto', height: '100%', display: 'flex', flexDirection: 'column', gap: '20px' }}>

      {/* ── Header & Filter Bar ── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, margin: 0, color: '#f9fafb' }}>
              Interactive Executive Intelligence Dashboard
            </h2>
            <p style={{ fontSize: '0.78rem', color: '#9ca3af', margin: '2px 0 0 0' }}>
              Click any KPI card, sector pie slice, or stage bar — deal drill-down table updates instantly
            </p>
          </div>
          {isFiltering && (
            <button className="btn-secondary" style={{ fontSize: '0.78rem', padding: '6px 12px' }} onClick={resetFilters}>
              <RotateCcw size={14} /> Reset Filters
            </button>
          )}
        </div>

        <div className="glass-panel" style={{ padding: '12px 16px', display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#9ca3af', fontSize: '0.8rem', fontWeight: 600 }}>
            <Filter size={15} color="#3b82f6" /> Filter By:
          </div>
          <select value={selectedSector} onChange={e => setSelectedSector(e.target.value)}
            style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', color: '#fff', padding: '6px 12px', borderRadius: '6px', fontSize: '0.8rem', outline: 'none', cursor: 'pointer' }}>
            <option value="ALL">All Sectors ({topSectors.length})</option>
            {topSectors.map((s, i) => <option key={i} value={s.sector}>{s.sector} (₹{(s.pipelineValue / 1e5).toFixed(1)}L)</option>)}
          </select>
          <select value={selectedStatus} onChange={e => setSelectedStatus(e.target.value)}
            style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', color: '#fff', padding: '6px 12px', borderRadius: '6px', fontSize: '0.8rem', outline: 'none', cursor: 'pointer' }}>
            <option value="ALL">All Deal Statuses</option>
            <option value="WON">Closed-Won Deals</option>
            <option value="OPEN">Open Pipeline Deals</option>
          </select>
          <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
            <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#6b7280' }} />
            <input type="text" placeholder="Search deal name or client code..."
              value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
              style={{ width: '100%', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', color: '#fff', padding: '6px 12px 6px 32px', borderRadius: '6px', fontSize: '0.8rem', outline: 'none' }} />
          </div>
          <span style={{ fontSize: '0.75rem', color: '#9ca3af', fontWeight: 600 }}>
            {filteredDeals.length} / {(analyticsData.rawDeals || []).length} deals
          </span>
        </div>
      </div>

      {/* ── KPI Cards ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '14px' }}>
        <div className={`glass-panel glass-panel-interactive ${selectedStatus === 'ALL' ? 'active' : ''}`} style={{ padding: '14px' }} onClick={() => setSelectedStatus('ALL')}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
            <span style={{ fontSize: '0.7rem', color: '#9ca3af', fontWeight: 600 }}>TOTAL PIPELINE</span>
            <div style={{ background: 'rgba(59,130,246,0.15)', color: '#60a5fa', padding: '5px', borderRadius: '6px' }}><TrendingUp size={15} /></div>
          </div>
          <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#f9fafb' }}>₹{(k.totalPipelineValue / 1e5).toFixed(2)} L</div>
          <div style={{ fontSize: '0.7rem', color: '#9ca3af', marginTop: '2px' }}>{k.openDealsCount + k.wonDealsCount} Total Deals</div>
        </div>

        <div className={`glass-panel glass-panel-interactive ${selectedStatus === 'WON' ? 'active' : ''}`} style={{ padding: '14px' }} onClick={() => setSelectedStatus('WON')}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
            <span style={{ fontSize: '0.7rem', color: '#9ca3af', fontWeight: 600 }}>CLOSED-WON</span>
            <div style={{ background: 'rgba(16,185,129,0.15)', color: '#34d399', padding: '5px', borderRadius: '6px' }}><CheckCircle2 size={15} /></div>
          </div>
          <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#34d399' }}>₹{(k.wonDealsValue / 1e5).toFixed(2)} L</div>
          <div style={{ fontSize: '0.7rem', color: '#9ca3af', marginTop: '2px' }}>{k.wonDealsCount} Won Contracts</div>
        </div>

        <div className="glass-panel glass-panel-interactive" style={{ padding: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
            <span style={{ fontSize: '0.7rem', color: '#9ca3af', fontWeight: 600 }}>WORK ORDERS</span>
            <div style={{ background: 'rgba(139,92,246,0.15)', color: '#a78bfa', padding: '5px', borderRadius: '6px' }}><Briefcase size={15} /></div>
          </div>
          <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#f9fafb' }}>{k.totalWorkOrdersCount}</div>
          <div style={{ fontSize: '0.7rem', color: '#9ca3af', marginTop: '2px' }}>{k.ongoingOrders} Ongoing · {k.completedOrders} Done</div>
        </div>

        <div className="glass-panel glass-panel-interactive" style={{ padding: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
            <span style={{ fontSize: '0.7rem', color: '#9ca3af', fontWeight: 600 }}>BILLED VALUE</span>
            <div style={{ background: 'rgba(6,182,212,0.15)', color: '#22d3ee', padding: '5px', borderRadius: '6px' }}><DollarSign size={15} /></div>
          </div>
          <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#22d3ee' }}>₹{(k.totalBilledValue / 1e5).toFixed(2)} L</div>
          <div style={{ fontSize: '0.7rem', color: '#9ca3af', marginTop: '2px' }}>Invoiced Realization</div>
        </div>

        <div className="glass-panel glass-panel-interactive" style={{ padding: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
            <span style={{ fontSize: '0.7rem', color: '#9ca3af', fontWeight: 600 }}>RECEIVABLES</span>
            <div style={{ background: 'rgba(244,63,94,0.15)', color: '#f87171', padding: '5px', borderRadius: '6px' }}><AlertTriangle size={15} /></div>
          </div>
          <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#f87171' }}>₹{(k.totalReceivable / 1e5).toFixed(2)} L</div>
          <div style={{ fontSize: '0.7rem', color: '#9ca3af', marginTop: '2px' }}>Pending Collections</div>
        </div>
      </div>

      {/* ── Charts Row ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '16px' }}>

        {/* Conversion Funnel */}
        <div className="glass-panel" style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <h3 style={{ fontSize: '0.9rem', fontWeight: 700, margin: 0, color: '#f9fafb' }}>Deal Funnel Conversion (₹ Value Drop-off)</h3>
            <p style={{ fontSize: '0.72rem', color: '#9ca3af', margin: '3px 0 0 0' }}>Stage-to-stage pipeline value drop-off percentages</p>
          </div>
          <ConversionFunnel stages={funnelStages} />
        </div>

        {/* Sector Pie */}
        <div className="glass-panel" style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '0.9rem', fontWeight: 700, margin: 0, color: '#f9fafb' }}>Sectoral Pipeline Concentration</h3>
            <span style={{ fontSize: '0.7rem', color: '#3b82f6', fontWeight: 600 }}>Click Slice → Filter Table</span>
          </div>
          <div style={{ height: '220px', width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={topSectors.slice(0, 5).map(s => ({ name: s.sector, value: parseFloat((s.pipelineValue / 1e5).toFixed(2)) }))}
                  cx="50%" cy="50%" outerRadius={75} dataKey="value"
                  label={({ name, value }) => `${name}: ₹${value}L`}
                  onClick={entry => setSelectedSector(entry.name)}
                  style={{ cursor: 'pointer' }}
                >
                  {topSectors.slice(0, 5).map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: '#111827', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px', fontSize: '0.8rem' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* ── Anomaly Radar Panel ── */}
      <div className="glass-panel" style={{ padding: '18px', border: '1px solid rgba(245,158,11,0.25)' }}>
        <button
          onClick={() => setAnomalyExpanded(v => !v)}
          style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 0 }}
        >
          <h3 style={{ fontSize: '0.9rem', fontWeight: 700, margin: 0, color: '#fbbf24', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Zap size={16} color="#f59e0b" /> Anomaly Radar — {wonNoWo.length + delayedHighPipeline.length} Issues Detected
          </h3>
          <span style={{ color: '#9ca3af' }}>{anomalyExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}</span>
        </button>

        {anomalyExpanded && (
          <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '16px' }}>

            {/* All-clear state */}
            {wonNoWo.length === 0 && delayedHighPipeline.length === 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '14px 16px', background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: '8px' }}>
                <span style={{ fontSize: '1.1rem' }}>✅</span>
                <span style={{ fontSize: '0.85rem', color: '#34d399', fontWeight: 600 }}>No anomalies detected. Deals and Work Orders are fully aligned.</span>
              </div>
            )}

            {/* Won Deals without Work Orders */}
            {wonNoWo.length > 0 && (
              <div>
                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#f87171', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <ShieldAlert size={14} /> {wonNoWo.length} Won Deals Missing Work Orders
                  <span style={{ fontWeight: 400, color: '#9ca3af' }}>
                    — ₹{(wonNoWo.reduce((s, d) => s + d.dealValue, 0) / 1e5).toFixed(2)}L at risk of onboarding SLA breach
                  </span>
                </div>
                <div className="table-container">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Deal Name</th>
                        <th>Sector</th>
                        <th>Deal Value</th>
                        <th>Status</th>
                        <th>Owner</th>
                      </tr>
                    </thead>
                    <tbody>
                      {wonNoWo.slice(0, 5).map((d, i) => (
                        <tr key={i}>
                          <td style={{ fontWeight: 600, color: '#f3f4f6', maxWidth: '180px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.dealName}</td>
                          <td><span className="badge badge-blue">{d.sector || '—'}</span></td>
                          <td style={{ color: '#34d399', fontWeight: 700 }}>₹{(d.dealValue / 1e5).toFixed(2)}L</td>
                          <td><span className="badge badge-emerald">{d.dealStatus}</span></td>
                          <td style={{ color: '#9ca3af' }}>{d.owner || '—'}</td>
                        </tr>
                      ))}
                      {wonNoWo.length > 5 && (
                        <tr>
                          <td colSpan={5} style={{ color: '#9ca3af', fontStyle: 'italic', textAlign: 'center' }}>
                            + {wonNoWo.length - 5} more deals not shown
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Delayed High-Value Work Orders */}
            {delayedHighPipeline.length > 0 && (
              <div>
                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#fbbf24', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <AlertOctagon size={14} /> {delayedHighPipeline.length} Stalled High-Value Work Orders
                </div>
                <div className="table-container">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Work Order</th>
                        <th>Execution Status</th>
                        <th>Order Amount</th>
                        <th>Billed</th>
                        <th>AR Exposure</th>
                      </tr>
                    </thead>
                    <tbody>
                      {delayedHighPipeline.slice(0, 5).map(({ order }, i) => (
                        <tr key={i}>
                          <td style={{ fontWeight: 600, color: '#f3f4f6', maxWidth: '180px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{order.dealName}</td>
                          <td><span style={{ fontSize: '0.7rem', fontWeight: 600, color: statusColor(order.executionStatus) }}>{order.executionStatus}</span></td>
                          <td style={{ color: '#60a5fa', fontWeight: 700 }}>₹{(order.amountExclGst / 1e5).toFixed(2)}L</td>
                          <td style={{ color: '#22d3ee' }}>₹{(order.billedValue / 1e5).toFixed(2)}L</td>
                          <td style={{ color: '#f87171', fontWeight: 700 }}>₹{(order.amountReceivable / 1e5).toFixed(2)}L</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Sector Performance Matrix ── */}
      <div className="glass-panel" style={{ padding: '18px' }}>
        <h3 style={{ fontSize: '0.9rem', fontWeight: 700, margin: '0 0 12px 0', color: '#f9fafb' }}>
          Sectoral Performance Matrix <span style={{ color: '#3b82f6', fontSize: '0.75rem', fontWeight: 400 }}>— Click card to filter deal table</span>
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '10px' }}>
          {topSectors.map((s, idx) => (
            <div
              key={idx}
              className={`glass-panel glass-panel-interactive ${selectedSector === s.sector ? 'active' : ''}`}
              style={{ padding: '12px' }}
              onClick={() => setSelectedSector(selectedSector === s.sector ? 'ALL' : s.sector)}
            >
              <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#fff', display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '120px' }}>{s.sector}</span>
                <span style={{ color: '#60a5fa' }}>₹{(s.pipelineValue / 1e5).toFixed(1)}L</span>
              </div>
              <div style={{ fontSize: '0.72rem', color: '#9ca3af', marginTop: '6px', display: 'flex', justifyContent: 'space-between' }}>
                <span>{s.workOrdersCount} Orders</span>
                <span style={{ color: '#34d399' }}>₹{(s.billedValue / 1e5).toFixed(1)}L billed</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Live Deal Drill-Down Table ── */}
      <div className="glass-panel" style={{ padding: '18px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
          <h3 style={{ fontSize: '0.9rem', fontWeight: 700, margin: 0, color: '#f9fafb' }}>
            Live Deal Drill-Down
            {isFiltering && (
              <span style={{ marginLeft: '8px', fontSize: '0.75rem', color: '#3b82f6', fontWeight: 400 }}>
                — Filtered: {filteredDeals.length} deals
              </span>
            )}
          </h3>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <span style={{ fontSize: '0.72rem', color: '#9ca3af' }}>Click row to expand</span>
            {filteredDeals.length > 8 && (
              <button className="btn-secondary" style={{ fontSize: '0.75rem', padding: '4px 10px' }} onClick={() => setShowAllDeals(v => !v)}>
                {showAllDeals ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                {showAllDeals ? 'Show Less' : `Show All ${filteredDeals.length}`}
              </button>
            )}
          </div>
        </div>

        {filteredDeals.length === 0 ? (
          <div style={{ textAlign: 'center', color: '#6b7280', padding: '24px', fontSize: '0.85rem' }}>
            No deals match current filters.
          </div>
        ) : (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Deal Name</th>
                  <th>Client Code</th>
                  <th>Sector</th>
                  <th>Stage</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Deal Value</th>
                </tr>
              </thead>
              <tbody>
                {visibleDeals.map((d, i) => (
                  <React.Fragment key={i}>
                    <tr
                      style={{ cursor: 'pointer' }}
                      onClick={() => setExpandedDealId(expandedDealId === i ? null : i)}
                    >
                      <td style={{ fontWeight: 600, color: '#f3f4f6', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        <span style={{ marginRight: '6px', color: '#6b7280', fontSize: '0.65rem' }}>
                          {expandedDealId === i ? '▼' : '▶'}
                        </span>
                        {d.dealName}
                      </td>
                      <td style={{ color: '#9ca3af', fontSize: '0.75rem' }}>{d.clientCode || '—'}</td>
                      <td><span className="badge badge-blue" style={{ fontSize: '0.65rem' }}>{d.sector || '—'}</span></td>
                      <td style={{ color: '#9ca3af', fontSize: '0.75rem' }}>{(d.dealStage || '').split('.')[1] || d.dealStage || '—'}</td>
                      <td>
                        <span style={{ fontSize: '0.72rem', fontWeight: 600, color: statusColor(d.dealStatus) }}>
                          {d.dealStatus || '—'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 700, color: '#60a5fa' }}>
                        ₹{(d.dealValue / 1e5).toFixed(2)}L
                      </td>
                    </tr>

                    {/* Expanded Detail Row */}
                    {expandedDealId === i && (
                      <tr>
                        <td colSpan={6} style={{ padding: '10px 14px', background: 'rgba(59,130,246,0.05)', borderBottom: '1px solid rgba(59,130,246,0.15)' }}>
                          <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', fontSize: '0.78rem' }}>
                            <div><span style={{ color: '#9ca3af' }}>Owner: </span><strong style={{ color: '#f3f4f6' }}>{d.ownerCode || d.owner || '—'}</strong></div>
                            <div><span style={{ color: '#9ca3af' }}>Closure Probability: </span><strong style={{ color: '#fbbf24' }}>{d.closureProbability || '—'}</strong></div>
                            <div><span style={{ color: '#9ca3af' }}>Deal Value (raw): </span><strong style={{ color: '#60a5fa' }}>₹{d.dealValue?.toLocaleString('en-IN') || '—'}</strong></div>
                            <div><span style={{ color: '#9ca3af' }}>Stage: </span><strong style={{ color: '#a78bfa' }}>{d.dealStage || '—'}</strong></div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
