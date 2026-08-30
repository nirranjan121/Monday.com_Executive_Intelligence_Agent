/**
 * Executive Leadership Briefing Generator
 * Formats cross-board analytics into C-Suite presentation briefs
 */

export function generateLeadershipBrief(analyticsData) {
  const k = analyticsData.kpis;
  const topSectors = analyticsData.sectorPerformance.slice(0, 3);
  const dateStr = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  const briefMarkdown = `# C-Suite Executive Briefing & Operational Update
**Date**: ${dateStr}  
**Data Source Scope**: Monday.com Deals Board & Work Orders Tracker Board  

---

## 1. Executive Summary Scorecard

| Key Performance Indicator | Current Value | Strategic Status |
| :--- | :--- | :--- |
| **Total Pipeline Exposure** | ₹${(k.totalPipelineValue / 1e5).toFixed(2)} Lakhs | High Commercial Activity |
| **Closed-Won Revenue** | ₹${(k.wonDealsValue / 1e5).toFixed(2)} Lakhs | Active Revenue Realization |
| **Active Work Orders** | ${k.ongoingOrders} Ongoing / ${k.totalWorkOrdersCount} Total | Operational Execution Underway |
| **Billed Value** | ₹${(k.totalBilledValue / 1e5).toFixed(2)} Lakhs | Billing Realization |
| **Accounts Receivable** | ₹${(k.totalReceivable / 1e5).toFixed(2)} Lakhs | Collection Priority Required |

---

## 2. Key Wins & Commercial Momentum

- **Pipeline Conversion**: Closed **${k.wonDealsCount} deals** generating **₹${(k.wonDealsValue / 1e5).toFixed(2)} Lakhs** in contracted value.
- **Top Performing Sector**: **${topSectors[0]?.sector || 'Primary Sector'}** leads commercial volume with **₹${((topSectors[0]?.pipelineValue || 0) / 1e5).toFixed(2)} Lakhs** in pipeline value across **${topSectors[0]?.workOrdersCount || 0} active work orders**.
- **Execution Completion**: Operations team successfully delivered **${k.completedOrders} work orders** to completion.

---

## 3. Critical Escalations & Revenue Exposure Radar

> [!WARNING]  
> **Won Deals Delivery Initiation Gap**: Identified **${analyticsData.anomalies.wonDealsWithoutWO.length} Won Deals** currently missing initiated Work Orders on the execution board. Operations must align with sales to initiate delivery projects.

> [!IMPORTANT]  
> **Accounts Receivable Priority**: Total outstanding collection exposure stands at **₹${(k.totalReceivable / 1e5).toFixed(2)} Lakhs**. Finance and KAM personnel should prioritize top priority accounts to accelerate cash flow realization.

---

## 4. Sectoral Revenue & Delivery Distribution

${topSectors.map(s => `- **${s.sector}**: Pipeline ₹${(s.pipelineValue / 1e5).toFixed(2)} L | Billed: ₹${(s.billedValue / 1e5).toFixed(2)} L | AR Exposure: ₹${(s.receivable / 1e5).toFixed(2)} L`).join('\n')}

---

## 5. Strategic Action Items for Leadership

1. **Operations Alignment**: Review the ${analyticsData.anomalies.wonDealsWithoutWO.length} unassigned Won Deals to prevent customer onboarding delay.
2. **AR Collections Focus**: Issue billing reminders for the ₹${(k.totalReceivable / 1e5).toFixed(2)} Lakhs in outstanding receivables.
3. **Capacity Planning**: Ensure field execution teams in ${topSectors[0]?.sector || 'key sectors'} have required personnel to prevent SLA breaches as new deals close.
`;

  return {
    date: dateStr,
    title: 'Weekly C-Suite Executive Briefing',
    markdownContent: briefMarkdown,
    summaryBullets: [
      `Pipeline total: ₹${(k.totalPipelineValue / 1e5).toFixed(2)} Lakhs across ${k.openDealsCount + k.wonDealsCount} deals`,
      `Closed-Won: ₹${(k.wonDealsValue / 1e5).toFixed(2)} Lakhs (${k.wonDealsCount} deals)`,
      `Active Work Orders: ${k.ongoingOrders} ongoing, ${k.completedOrders} completed`,
      `Accounts Receivable: ₹${(k.totalReceivable / 1e5).toFixed(2)} Lakhs outstanding`
    ]
  };
}
