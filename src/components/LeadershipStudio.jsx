import React, { useState } from 'react';
import { Sparkles, Printer, Download, CheckCircle, AlertTriangle, FileText, AlertOctagon, TrendingUp, ShieldAlert, Award, ChevronRight } from 'lucide-react';
import { generateLeadershipBrief } from '../services/leadershipBrief';

export default function LeadershipStudio({ analyticsData }) {
  const brief = generateLeadershipBrief(analyticsData);
  const k = analyticsData.kpis;
  const topSectors = analyticsData.sectorPerformance.slice(0, 5);
  const wonNoWoCount = analyticsData.anomalies.wonDealsWithoutWO.length;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadMarkdown = () => {
    const element = document.createElement("a");
    const file = new Blob([brief.markdownContent], { type: 'text/markdown' });
    element.href = URL.createObjectURL(file);
    element.download = "c_suite_leadership_brief.md";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div style={{ padding: '24px', overflowY: 'auto', height: '100%', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header Controls */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0, color: '#f9fafb', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sparkles size={20} color="#3b82f6" /> Executive Leadership Briefing Studio
          </h2>
          <p style={{ fontSize: '0.8rem', color: '#9ca3af', margin: '4px 0 0 0' }}>Automated C-Suite updates, QBR briefings, and executive data presentation</p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button className="btn-secondary" onClick={handleDownloadMarkdown}>
            <Download size={15} /> Download Markdown
          </button>
          <button className="btn-primary" onClick={handlePrint}>
            <Printer size={15} /> Print / Save PDF
          </button>
        </div>
      </div>

      {/* Styled C-Suite Executive Briefing Canvas */}
      <div className="glass-panel" style={{ padding: '36px', background: 'rgba(17, 24, 39, 0.95)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '12px' }}>
        {/* Document Header */}
        <div style={{ borderBottom: '2px solid var(--accent-blue)', paddingBottom: '20px', marginBottom: '28px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <span className="badge badge-blue" style={{ marginBottom: '8px' }}>Weekly C-Suite Report</span>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#fff', margin: '6px 0 4px 0' }}>
              C-Suite Executive Briefing & Operational Update
            </h1>
            <p style={{ fontSize: '0.85rem', color: '#9ca3af', margin: 0 }}>
              Generated on {brief.date} • Scope: Deals Funnel Board & Work Orders Tracker Board
            </p>
          </div>
        </div>

        {/* 1. Executive Summary Scorecard Table */}
        <div style={{ marginBottom: '32px' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#60a5fa', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Award size={18} /> 1. Executive Summary Scorecard
          </h3>
          <div style={{ overflowX: 'auto', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem', color: '#f3f4f6' }}>
              <thead>
                <tr style={{ background: 'rgba(59, 130, 246, 0.12)', textAlign: 'left', borderBottom: '1px solid var(--border-color)' }}>
                  <th style={{ padding: '12px 16px', fontWeight: 700, color: '#93c5fd' }}>Key Performance Indicator</th>
                  <th style={{ padding: '12px 16px', fontWeight: 700, color: '#93c5fd' }}>Current Value</th>
                  <th style={{ padding: '12px 16px', fontWeight: 700, color: '#93c5fd' }}>Strategic Status</th>
                </tr>
              </thead>
              <tbody>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <td style={{ padding: '12px 16px', fontWeight: 600 }}>Total Pipeline Exposure</td>
                  <td style={{ padding: '12px 16px', fontWeight: 700, color: '#60a5fa' }}>₹{(k.totalPipelineValue / 1e5).toFixed(2)} Lakhs</td>
                  <td style={{ padding: '12px 16px' }}><span className="badge badge-blue">High Commercial Activity</span></td>
                </tr>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <td style={{ padding: '12px 16px', fontWeight: 600 }}>Closed-Won Revenue</td>
                  <td style={{ padding: '12px 16px', fontWeight: 700, color: '#34d399' }}>₹{(k.wonDealsValue / 1e5).toFixed(2)} Lakhs</td>
                  <td style={{ padding: '12px 16px' }}><span className="badge badge-emerald">Active Realization ({k.wonDealsCount} Deals)</span></td>
                </tr>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <td style={{ padding: '12px 16px', fontWeight: 600 }}>Active Work Orders</td>
                  <td style={{ padding: '12px 16px', fontWeight: 700, color: '#f3f4f6' }}>{k.ongoingOrders} Ongoing / {k.totalWorkOrdersCount} Total</td>
                  <td style={{ padding: '12px 16px' }}><span className="badge badge-blue">{k.completedOrders} Delivered</span></td>
                </tr>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <td style={{ padding: '12px 16px', fontWeight: 600 }}>Billed Value</td>
                  <td style={{ padding: '12px 16px', fontWeight: 700, color: '#22d3ee' }}>₹{(k.totalBilledValue / 1e5).toFixed(2)} Lakhs</td>
                  <td style={{ padding: '12px 16px' }}><span className="badge badge-blue">Billing Realization</span></td>
                </tr>
                <tr>
                  <td style={{ padding: '12px 16px', fontWeight: 600 }}>Accounts Receivable</td>
                  <td style={{ padding: '12px 16px', fontWeight: 700, color: '#f87171' }}>₹{(k.totalReceivable / 1e5).toFixed(2)} Lakhs</td>
                  <td style={{ padding: '12px 16px' }}><span className="badge badge-rose">Collection Priority Required</span></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* 2. Key Wins & Commercial Momentum */}
        <div style={{ marginBottom: '32px' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#34d399', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <TrendingUp size={18} /> 2. Key Wins & Commercial Momentum
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px' }}>
            <div style={{ background: 'rgba(16, 185, 129, 0.08)', border: '1px solid rgba(16, 185, 129, 0.25)', borderRadius: '8px', padding: '16px' }}>
              <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#34d399', marginBottom: '4px' }}>Pipeline Conversion</div>
              <p style={{ fontSize: '0.85rem', color: '#d1d5db', margin: 0 }}>
                Closed <strong>{k.wonDealsCount} deals</strong> generating <strong>₹{(k.wonDealsValue / 1e5).toFixed(2)} Lakhs</strong> in contracted value.
              </p>
            </div>
            <div style={{ background: 'rgba(59, 130, 246, 0.08)', border: '1px solid rgba(59, 130, 246, 0.25)', borderRadius: '8px', padding: '16px' }}>
              <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#60a5fa', marginBottom: '4px' }}>Top Performing Sector</div>
              <p style={{ fontSize: '0.85rem', color: '#d1d5db', margin: 0 }}>
                <strong>{topSectors[0]?.sector || 'Primary Sector'}</strong> leads commercial volume with <strong>₹{((topSectors[0]?.pipelineValue || 0) / 1e5).toFixed(2)} Lakhs</strong> across <strong>{topSectors[0]?.workOrdersCount || 0} active work orders</strong>.
              </p>
            </div>
            <div style={{ background: 'rgba(139, 92, 246, 0.08)', border: '1px solid rgba(139, 92, 246, 0.25)', borderRadius: '8px', padding: '16px' }}>
              <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#a78bfa', marginBottom: '4px' }}>Execution Completion</div>
              <p style={{ fontSize: '0.85rem', color: '#d1d5db', margin: 0 }}>
                Operations team successfully delivered <strong>{k.completedOrders} work orders</strong> to completion.
              </p>
            </div>
          </div>
        </div>

        {/* 3. Critical Escalations & Revenue Exposure Radar */}
        <div style={{ marginBottom: '32px' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#fbbf24', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertOctagon size={18} /> 3. Critical Escalations & Revenue Exposure Radar
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ background: 'rgba(245, 158, 11, 0.1)', borderLeft: '4px solid #f59e0b', borderRadius: '4px 8px 8px 4px', padding: '16px 20px' }}>
              <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#fbbf24', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                <AlertTriangle size={16} /> Won Deals Delivery Initiation Gap
              </div>
              <p style={{ fontSize: '0.875rem', color: '#e5e7eb', margin: 0 }}>
                Identified <strong>{wonNoWoCount} Won Deals</strong> currently missing initiated Work Orders on the execution tracker board. Operations must align with sales to initiate delivery projects and avoid customer onboarding SLA breach.
              </p>
            </div>

            <div style={{ background: 'rgba(244, 63, 94, 0.1)', borderLeft: '4px solid #f43f5e', borderRadius: '4px 8px 8px 4px', padding: '16px 20px' }}>
              <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#f87171', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                <ShieldAlert size={16} /> Accounts Receivable Priority
              </div>
              <p style={{ fontSize: '0.875rem', color: '#e5e7eb', margin: 0 }}>
                Total outstanding collection exposure stands at <strong>₹{(k.totalReceivable / 1e5).toFixed(2)} Lakhs</strong>. Finance and KAM personnel should prioritize collection outreach for top priority accounts.
              </p>
            </div>
          </div>
        </div>

        {/* 4. Sectoral Revenue & Delivery Distribution */}
        <div style={{ marginBottom: '32px' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#22d3ee', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FileText size={18} /> 4. Sectoral Revenue & Delivery Distribution
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '12px' }}>
            {topSectors.map((s, idx) => (
              <div key={idx} style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', padding: '14px' }}>
                <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#fff', marginBottom: '6px', display: 'flex', justifyContent: 'space-between' }}>
                  <span>{s.sector}</span>
                  <span style={{ color: '#60a5fa' }}>₹{(s.pipelineValue / 1e5).toFixed(2)} L</span>
                </div>
                <div style={{ fontSize: '0.75rem', color: '#9ca3af', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <div>Billed Value: <strong style={{ color: '#34d399' }}>₹{(s.billedValue / 1e5).toFixed(2)} L</strong></div>
                  <div>AR Exposure: <strong style={{ color: '#f87171' }}>₹{(s.receivable / 1e5).toFixed(2)} L</strong></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 5. Strategic Action Items for Leadership */}
        <div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#a78bfa', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ChevronRight size={18} /> 5. Strategic Action Items for Leadership
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', padding: '12px 16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ background: 'var(--accent-blue)', color: '#fff', width: '24px', height: '24px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.75rem' }}>1</span>
              <div style={{ fontSize: '0.875rem', color: '#e5e7eb' }}>
                <strong>Operations Alignment</strong>: Review the {wonNoWoCount} unassigned Won Deals to initiate work order tracking.
              </div>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', padding: '12px 16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ background: 'var(--accent-amber)', color: '#fff', width: '24px', height: '24px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.75rem' }}>2</span>
              <div style={{ fontSize: '0.875rem', color: '#e5e7eb' }}>
                <strong>AR Collections Focus</strong>: Issue billing reminders for the ₹{(k.totalReceivable / 1e5).toFixed(2)} Lakhs in outstanding receivables.
              </div>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', padding: '12px 16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ background: 'var(--accent-purple)', color: '#fff', width: '24px', height: '24px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.75rem' }}>3</span>
              <div style={{ fontSize: '0.875rem', color: '#e5e7eb' }}>
                <strong>Capacity Planning</strong>: Ensure field execution teams in {topSectors[0]?.sector || 'key sectors'} have required personnel to prevent SLA breaches.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
