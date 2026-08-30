import React, { useState, useEffect, useCallback } from 'react';
import Navbar from './components/Navbar';
import ChatInterface from './components/ChatInterface';
import DashboardView from './components/DashboardView';
import LeadershipStudio from './components/LeadershipStudio';
import { fetchMondayData, LIVE_CONFIG } from './services/mondayApi';
import { computeBIAnalytics } from './services/biEngine';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [data, setData] = useState({ deals: [], workOrders: [] });
  const [analytics, setAnalytics] = useState(null);
  const [lastFetched, setLastFetched] = useState(null);

  const loadData = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const res = await fetchMondayData(LIVE_CONFIG);
      setData({ deals: res.deals, workOrders: res.workOrders });
      const computed = computeBIAnalytics(res.deals, res.workOrders);
      setAnalytics(computed);
      setLastFetched(new Date());
    } catch (err) {
      console.error("Error loading Monday data:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData(false);
  }, [loadData]);

  return (
    <div className="app-container">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        lastFetched={lastFetched}
        onRefresh={() => loadData(true)}
        refreshing={refreshing}
      />

      {loading || !analytics ? (
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9ca3af', flexDirection: 'column', gap: '12px' }}>
          <div className="animate-pulse-glow" style={{ fontSize: '1.2rem', fontWeight: 600, color: '#60a5fa' }}>
            Querying Monday.com GraphQL API v2...
          </div>
          <div style={{ fontSize: '0.85rem' }}>Executing Schema Discovery & Cross-Board Joins</div>
        </div>
      ) : (
        <div className="main-layout">
          <ChatInterface
            analyticsData={analytics}
            setActiveTab={setActiveTab}
          />
          <div style={{ overflowY: 'auto', height: '100%', minHeight: 0, background: 'var(--bg-primary)' }}>
            {activeTab === 'dashboard' && <DashboardView analyticsData={analytics} />}
            {activeTab === 'leadership' && <LeadershipStudio analyticsData={analytics} />}
          </div>
        </div>
      )}
    </div>
  );
}
