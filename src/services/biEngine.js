/**
 * Cross-Board Business Intelligence Analytics Engine
 * Provides Founder-Level Context & Strategic Insights (Not Just Raw Numbers)
 */

export function computeBIAnalytics(deals = [], workOrders = []) {
  const rawDeals = deals;
  const rawWorkOrders = workOrders;

  // 1. Pipeline & Deal Funnel Metrics
  let totalPipelineValue = 0;
  let wonDealsValue = 0;
  let openDealsCount = 0;
  let wonDealsCount = 0;

  const stageBreakdown = {};
  const sectorMap = {};
  const ownerMap = {};   // NEW: owner dimension
  const clientMap = {};  // NEW: client dimension

  deals.forEach(d => {
    totalPipelineValue += d.dealValue;

    const stage = d.dealStage || 'Unspecified';
    stageBreakdown[stage] = (stageBreakdown[stage] || 0) + d.dealValue;

    const isWon = (d.dealStatus || '').toLowerCase().includes('won') ||
                  (stage || '').toLowerCase().includes('won');
    if (isWon) {
      wonDealsValue += d.dealValue;
      wonDealsCount += 1;
    } else {
      openDealsCount += 1;
    }

    // Sector map
    const sec = d.sector || 'Other';
    if (!sectorMap[sec]) {
      sectorMap[sec] = { sector: sec, pipelineValue: 0, wonValue: 0, openDeals: 0, wonDeals: 0, workOrdersCount: 0, billedValue: 0, receivable: 0 };
    }
    sectorMap[sec].pipelineValue += d.dealValue;
    if (isWon) { sectorMap[sec].wonValue += d.dealValue; sectorMap[sec].wonDeals += 1; }
    else sectorMap[sec].openDeals += 1;

    // Owner map (NEW)
    const owner = d.ownerCode || d.owner || 'Unassigned';
    if (!ownerMap[owner]) ownerMap[owner] = { owner, dealCount: 0, totalValue: 0, wonValue: 0 };
    ownerMap[owner].dealCount += 1;
    ownerMap[owner].totalValue += d.dealValue;
    if (isWon) ownerMap[owner].wonValue += d.dealValue;

    // Client map (NEW)
    const client = d.clientCode || 'Unknown';
    if (!clientMap[client]) clientMap[client] = { client, dealCount: 0, totalValue: 0 };
    clientMap[client].dealCount += 1;
    clientMap[client].totalValue += d.dealValue;
  });

  // 2. Work Order Execution Metrics
  let totalOrderAmount = 0;
  let totalBilledValue = 0;
  let totalCollectedAmount = 0;
  let totalReceivable = 0;
  let totalAmountToBill = 0;
  let completedOrders = 0;
  let ongoingOrders = 0;
  let notStartedOrders = 0;

  workOrders.forEach(wo => {
    totalOrderAmount += wo.amountExclGst;
    totalBilledValue += wo.billedValue;
    totalCollectedAmount += wo.collectedAmount;
    totalReceivable += wo.amountReceivable;
    totalAmountToBill += wo.amountToBill;

    const exec = (wo.executionStatus || '').toLowerCase();
    if (exec.includes('completed')) completedOrders += 1;
    else if (exec.includes('not started')) notStartedOrders += 1;
    else ongoingOrders += 1;

    const sec = wo.sector || 'Other';
    if (!sectorMap[sec]) {
      sectorMap[sec] = { sector: sec, pipelineValue: 0, wonValue: 0, openDeals: 0, wonDeals: 0, workOrdersCount: 0, billedValue: 0, receivable: 0 };
    }
    sectorMap[sec].workOrdersCount += 1;
    sectorMap[sec].billedValue += wo.billedValue;
    sectorMap[sec].receivable += wo.amountReceivable;
  });

  // 3. Cross-Board Relational Join
  const woByName = new Map();
  workOrders.forEach(wo => woByName.set((wo.dealName || '').toLowerCase().trim(), wo));
  const dealsByName = new Map();
  deals.forEach(d => dealsByName.set((d.dealName || '').toLowerCase().trim(), d));

  const wonDealsWithoutWO = deals.filter(d => {
    const isWon = (d.dealStatus || '').toLowerCase().includes('won');
    return isWon && !woByName.has((d.dealName || '').toLowerCase().trim());
  });

  const delayedWOWithHighPipeline = workOrders.filter(wo => {
    const exec = (wo.executionStatus || '').toLowerCase();
    return (exec.includes('not started') || exec.includes('delayed')) && wo.amountExclGst > 500000;
  }).map(wo => ({ order: wo, deal: dealsByName.get((wo.dealName || '').toLowerCase().trim()) }));

  const sectorPerformance = Object.values(sectorMap).sort((a, b) => b.pipelineValue - a.pipelineValue);
  const ownerPerformance = Object.values(ownerMap).sort((a, b) => b.totalValue - a.totalValue);
  const clientPerformance = Object.values(clientMap).sort((a, b) => b.totalValue - a.totalValue);

  // FIXED: Win Rate = count-based, not value-based
  const totalDeals = wonDealsCount + openDealsCount;
  const winRate = totalDeals > 0 ? ((wonDealsCount / totalDeals) * 100).toFixed(1) : '0.0';

  return {
    rawDeals,
    rawWorkOrders,
    kpis: {
      totalPipelineValue,
      wonDealsValue,
      openDealsCount,
      wonDealsCount,
      totalDeals,
      winRate,  // now count-based
      totalOrderAmount,
      totalBilledValue,
      totalCollectedAmount,
      totalReceivable,
      totalAmountToBill,
      totalWorkOrdersCount: workOrders.length,
      completedOrders,
      ongoingOrders,
      notStartedOrders
    },
    funnel: Object.entries(stageBreakdown).map(([stage, value]) => ({ stage, value })),
    sectorPerformance,
    ownerPerformance,   // NEW
    clientPerformance,  // NEW
    anomalies: {
      wonDealsWithoutWO,
      delayedWOWithHighPipeline
    }
  };
}

/**
 * Natural Language Query Resolver — 15+ intent categories
 * Delivers Founder-Level Context & Strategic Executive Recommendations
 */
export function resolveQueryIntent(userQuery, analyticsData) {
  const q = (userQuery || '').toLowerCase().trim();
  const k = analyticsData.kpis;
  const topSector = analyticsData.sectorPerformance[0] || { sector: 'Primary Sector', pipelineValue: 0 };
  const wonNoWoCount = analyticsData.anomalies.wonDealsWithoutWO.length;

  // ── Greeting / Help ──────────────────────────────────────────────────────
  if (q.match(/^(hi|hello|hey|hii|helo|greet|good\s*(morning|evening|day)|what can you|help|start|begin)/)) {
    return {
      type: 'analytics_response',
      text: `Hello! I can answer executive queries about your **Monday.com Deals & Work Orders boards**. Try asking:\n\n• **Revenue & Pipeline** — pipeline status, win rate, deal funnel\n• **Sector Performance** — top sectors, sector breakdown\n• **Operations** — work order status, billing velocity\n• **Risk Analysis** — AR exposure, unbilled orders, anomalies\n• **Clients & Owners** — top clients, owner performance\n• **Leadership Brief** — generate C-Suite weekly update`,
      metrics: [
        { label: 'Total Deals', value: k.totalDeals },
        { label: 'Win Rate', value: `${k.winRate}%` },
        { label: 'Work Orders', value: k.totalWorkOrdersCount }
      ]
    };
  }

  // ── Risk / Exposure / Bottleneck (ambiguity clarification) ───────────────
  if (q.includes('risk') || q.includes('bottleneck') || (q.includes('exposure') && !q.includes('ar') && !q.includes('receivable'))) {
    return {
      type: 'ambiguous_clarification',
      prompt: 'To analyze revenue & operational risk precisely, which founder risk category would you like to evaluate?',
      options: [
        { label: 'Unbilled Work Orders Risk', action: 'show_unbilled_risk' },
        { label: 'Accounts Receivable Exposure', action: 'show_ar_exposure' },
        { label: 'Won Deals Without Initiated Work Orders', action: 'show_won_no_wo' },
        { label: 'Full Combined Enterprise Risk', action: 'show_combined_risk' }
      ]
    };
  }

  // ── Anomaly / Gap Detection ──────────────────────────────────────────────
  if (q.includes('anomal') || q.includes('gap') || q.includes('missing') || q.includes('unmatched') || q.includes('problem') || q.includes('issue')) {
    const wonGapVal = (analyticsData.anomalies.wonDealsWithoutWO.reduce((s, d) => s + d.dealValue, 0) / 1e5).toFixed(2);
    const stalledCount = analyticsData.anomalies.delayedWOWithHighPipeline.length;
    return {
      type: 'analytics_response',
      text: `**Anomaly Radar Summary**: The cross-board join detected **${wonNoWoCount} Won Deals** (₹${wonGapVal}L) with no initiated Work Order — these are onboarding SLA breach risks.\n\n• **${stalledCount} Stalled High-Value Work Orders** are blocked at "Not Started" status despite contracted value exceeding ₹5L each.\n• **Strategic Action**: Ops lead must do an immediate reconciliation of the Won Deals list with the Work Orders tracker. The Anomaly Radar panel on the Dashboard surfaces every deal by name.`,
      metrics: [
        { label: 'Won → No WO Gap', value: `${wonNoWoCount} deals` },
        { label: 'Gap Value', value: `₹${wonGapVal}L` },
        { label: 'Stalled WOs', value: stalledCount }
      ]
    };
  }

  // ── Accounts Receivable / Collections ───────────────────────────────────
  if (q.includes('ar') || q.includes('receivable') || q.includes('collect') || q.includes('outstanding') || q.includes('overdue') || q.includes('payment') || q.includes('unpaid')) {
    const arLakhs = (k.totalReceivable / 1e5).toFixed(2);
    const topSectorAR = analyticsData.sectorPerformance.reduce((best, s) => s.receivable > (best.receivable || 0) ? s : best, {});
    return {
      type: 'analytics_response',
      text: `**Accounts Receivable Status**: Outstanding collection exposure stands at **₹${arLakhs} Lakhs** across invoiced work orders.\n\n• **Highest AR Sector**: **${topSectorAR.sector || 'N/A'}** carries **₹${((topSectorAR.receivable || 0) / 1e5).toFixed(2)}L** in uncollected receivables.\n• **Founder Context**: AR-to-billed ratio of ${((k.totalReceivable / k.totalBilledValue) * 100).toFixed(0)}% indicates collection lag relative to invoicing velocity.\n• **Strategic Action**: Issue 30/60/90-day AR aging reports and assign Key Account Managers to collections for the top 5 outstanding accounts.`,
      metrics: [
        { label: 'Total AR', value: `₹${arLakhs}L` },
        { label: 'Billed Value', value: `₹${(k.totalBilledValue / 1e5).toFixed(2)}L` },
        { label: 'AR Ratio', value: `${((k.totalReceivable / k.totalBilledValue) * 100).toFixed(0)}%` }
      ]
    };
  }

  // ── Billing / Invoicing / Unbilled ───────────────────────────────────────
  if (q.includes('bill') || q.includes('invoice') || q.includes('unbilled') || q.includes('to bill') || q.includes('billing')) {
    const unbilledLakhs = (k.totalAmountToBill / 1e5).toFixed(2);
    const billingRatio = ((k.totalBilledValue / k.totalOrderAmount) * 100).toFixed(0);
    return {
      type: 'analytics_response',
      text: `**Billing Velocity Analysis**: Total contracted work order value is **₹${(k.totalOrderAmount / 1e5).toFixed(2)} Lakhs**. Of this, **₹${(k.totalBilledValue / 1e5).toFixed(2)}L** (${billingRatio}%) has been invoiced.\n\n• **Unbilled Backlog**: **₹${unbilledLakhs} Lakhs** in completed/ongoing work awaits invoicing — this is locked working capital.\n• **Founder Context**: Billing ratio at ${billingRatio}% means roughly ${100 - parseInt(billingRatio)}% of executed work value remains uninvoiced.\n• **Strategic Action**: Introduce automated milestone billing triggers tied to Work Order status changes in Monday.com to eliminate invoice lag.`,
      metrics: [
        { label: 'Billed', value: `₹${(k.totalBilledValue / 1e5).toFixed(2)}L` },
        { label: 'Unbilled Backlog', value: `₹${unbilledLakhs}L` },
        { label: 'Billing Rate', value: `${billingRatio}%` }
      ]
    };
  }

  // ── Owner / Team Performance ─────────────────────────────────────────────
  if (q.includes('owner') || q.includes('team') || q.includes('rep') || q.includes('salesperson') || q.includes('who') || q.includes('assign')) {
    const top3Owners = analyticsData.ownerPerformance.slice(0, 3);
    const ownerText = top3Owners.map(o => `• **${o.owner}**: ${o.dealCount} deals · ₹${(o.totalValue / 1e5).toFixed(2)}L pipeline · ₹${(o.wonValue / 1e5).toFixed(2)}L won`).join('\n');
    return {
      type: 'analytics_response',
      text: `**Sales Team Pipeline Performance** (Top 3 Owners by Pipeline Value):\n\n${ownerText}\n\n• **Founder Context**: Top performer concentration risk — if the top owner holds >40% of pipeline, key-person dependency exists.\n• **Strategic Action**: Ensure deal ownership is distributed and succession is planned for high-performing accounts.`,
      metrics: top3Owners.map(o => ({ label: o.owner, value: `₹${(o.totalValue / 1e5).toFixed(2)}L` }))
    };
  }

  // ── Client / Customer Breakdown ──────────────────────────────────────────
  if (q.includes('client') || q.includes('customer') || q.includes('account') || q.includes('top deal')) {
    const top3Clients = analyticsData.clientPerformance.slice(0, 3);
    const clientText = top3Clients.map(c => `• **${c.client}**: ${c.dealCount} deals · ₹${(c.totalValue / 1e5).toFixed(2)}L total pipeline`).join('\n');
    const topClient = top3Clients[0];
    const concentration = topClient ? ((topClient.totalValue / k.totalPipelineValue) * 100).toFixed(1) : 0;
    return {
      type: 'analytics_response',
      text: `**Top Client Pipeline Concentration** (Top 3 by Deal Value):\n\n${clientText}\n\n• **Founder Context**: Top client **${topClient?.client || 'N/A'}** represents **${concentration}%** of total pipeline. Concentration above 20% is a commercial risk.\n• **Strategic Action**: Diversify the prospecting funnel to reduce single-client dependency and protect revenue stability.`,
      metrics: top3Clients.map(c => ({ label: c.client, value: `₹${(c.totalValue / 1e5).toFixed(2)}L` }))
    };
  }

  // ── Revenue / Pipeline / Win Rate / Sales ────────────────────────────────
  if (q.includes('revenue') || q.includes('pipeline') || q.includes('sales') || q.includes('win rate') || q.includes('conversion') || q.includes('funnel') || q.includes('deal')) {
    return {
      type: 'analytics_response',
      text: `**Commercial Pipeline Health**: Total pipeline stands at **₹${(k.totalPipelineValue / 1e5).toFixed(2)} Lakhs** across **${k.totalDeals} total deals**.\n\n• **Win Rate**: **${k.winRate}%** of deals closed (${k.wonDealsCount} of ${k.totalDeals} deals converted to won).\n• **Closed-Won Revenue**: **₹${(k.wonDealsValue / 1e5).toFixed(2)} Lakhs** contracted.\n• **Founder Context**: Top sector **${topSector.sector}** accounts for **${((topSector.pipelineValue / k.totalPipelineValue) * 100).toFixed(1)}%** of total pipeline — concentration risk.\n• **Strategic Action**: Diversify deal origination into secondary sectors to reduce revenue concentration dependency.`,
      metrics: [
        { label: 'Total Pipeline', value: `₹${(k.totalPipelineValue / 1e5).toFixed(2)}L` },
        { label: 'Win Rate', value: `${k.winRate}%` },
        { label: 'Closed-Won', value: `₹${(k.wonDealsValue / 1e5).toFixed(2)}L` }
      ]
    };
  }

  // ── Sector / Industry ────────────────────────────────────────────────────
  if (q.includes('sector') || q.includes('industry') || q.includes('segment') || q.includes('vertical') || q.includes('service')) {
    const top = analyticsData.sectorPerformance.slice(0, 3);
    const topText = top.map(s => `• **${s.sector}**: ₹${(s.pipelineValue / 1e5).toFixed(2)}L pipeline · ${s.workOrdersCount} work orders · ₹${(s.billedValue / 1e5).toFixed(2)}L billed`).join('\n');
    return {
      type: 'analytics_response',
      text: `**Sector Performance Matrix** (Top 3 by Pipeline Value):\n\n${topText}\n\n• **Founder Context**: **${top[0]?.sector}** dominates sales demand, but operational delivery capacity is approaching peak workload.\n• **Strategic Action**: Reallocate field operations personnel from lower-margin sectors to **${top[0]?.sector}** to prevent delivery SLA breaches as upcoming proposals convert.`,
      metrics: top.map(s => ({ label: s.sector, value: `₹${(s.pipelineValue / 1e5).toFixed(2)}L` }))
    };
  }

  // ── Work Orders / Operations / Delivery / Execution ─────────────────────
  // Careful: Only match "work order" or explicit operational terms, not just "order"
  if (q.includes('work order') || q.includes('operation') || q.includes('delivery') || q.includes('execution') || q.includes('onsite') || q.includes('field') || q.includes('project status')) {
    const unbilledLakhs = (k.totalAmountToBill / 1e5).toFixed(2);
    return {
      type: 'analytics_response',
      text: `**Execution SLA Status**: Managing **${k.totalWorkOrdersCount} Work Orders** (**${k.completedOrders} completed**, **${k.ongoingOrders} ongoing**, **${k.notStartedOrders} not started**).\n\n• **Financial Delivery Exposure**: Unbilled completed execution stands at **₹${unbilledLakhs} Lakhs**.\n• **Completion Rate**: ${((k.completedOrders / k.totalWorkOrdersCount) * 100).toFixed(0)}% of all orders physically delivered.\n• **Strategic Action**: Implement milestone-based automated invoicing triggers upon physical data delivery to unlock ₹${unbilledLakhs} Lakhs in working capital.`,
      metrics: [
        { label: 'Completed', value: k.completedOrders },
        { label: 'Ongoing', value: k.ongoingOrders },
        { label: 'Unbilled', value: `₹${unbilledLakhs}L` }
      ]
    };
  }

  // ── Leadership Brief ─────────────────────────────────────────────────────
  if (q.includes('leadership') || q.includes('brief') || q.includes('c-suite') || q.includes('executive') || q.includes('report') || q.includes('weekly') || q.includes('update')) {
    return {
      type: 'leadership_brief',
      text: 'Generated printable C-Suite Executive Update in the **Leadership Studio** tab.'
    };
  }

  // ── Summary / Overview (catch "summary", "overview", "status") ───────────
  if (q.includes('summary') || q.includes('overview') || q.includes('status') || q.includes('dashboard')) {
    return {
      type: 'analytics_response',
      text: `**Cross-Board Intelligence Summary**:\n\n• **Commercial**: ₹${(k.totalPipelineValue / 1e5).toFixed(2)}L pipeline · ${k.winRate}% win rate · ${k.wonDealsCount} won deals\n• **Operations**: ${k.totalWorkOrdersCount} work orders · ${k.completedOrders} completed · ₹${(k.totalBilledValue / 1e5).toFixed(2)}L billed\n• **Financial Risk**: ₹${(k.totalReceivable / 1e5).toFixed(2)}L AR outstanding · ₹${(k.totalAmountToBill / 1e5).toFixed(2)}L unbilled\n• **Anomalies**: ${wonNoWoCount} Won Deals missing Work Orders`,
      metrics: [
        { label: 'Pipeline', value: `₹${(k.totalPipelineValue / 1e5).toFixed(2)}L` },
        { label: 'Win Rate', value: `${k.winRate}%` },
        { label: 'AR Exposure', value: `₹${(k.totalReceivable / 1e5).toFixed(2)}L` }
      ]
    };
  }

  // ── Fallback ─────────────────────────────────────────────────────────────
  return {
    type: 'analytics_response',
    text: `I didn't quite catch that. Here's a quick cross-board snapshot:\n\n• **Pipeline**: ₹${(k.totalPipelineValue / 1e5).toFixed(2)}L across ${k.totalDeals} deals (${k.winRate}% win rate)\n• **Operations**: ${k.completedOrders} completed / ${k.ongoingOrders} ongoing work orders\n• **Risk**: ${wonNoWoCount} Won Deals missing Work Orders · ₹${(k.totalReceivable / 1e5).toFixed(2)}L outstanding AR\n\nTry asking: **"top clients"**, **"AR status"**, **"billing velocity"**, **"anomalies"**, **"owner performance"**, or **"sector breakdown"**.`,
    metrics: [
      { label: 'Pipeline', value: `₹${(k.totalPipelineValue / 1e5).toFixed(2)}L` },
      { label: 'Win Rate', value: `${k.winRate}%` },
      { label: 'AR Exposure', value: `₹${(k.totalReceivable / 1e5).toFixed(2)}L` }
    ]
  };
}
