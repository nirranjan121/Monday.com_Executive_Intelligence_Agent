import React from 'react';
import { Download, ShieldCheck, FileText, CheckCircle2 } from 'lucide-react';

export default function DecisionLogView() {
  const handleDownloadLog = () => {
    const markdownContent = `# Engineering Decision Log

**Project**: Monday.com Cross-Board Executive Intelligence Agent & Leadership Update Studio  
**Target Board Scope**: Work Orders Board & Deal Funnel Board  
**Document Limit**: Maximum 2 Pages  

---

## 1. Key Technical Assumptions

1. **Board Data Accessibility**: Assumes Monday.com GraphQL API v2 (\`https://api.monday.com/v2\`) read permissions for target board IDs. Column definitions may vary per account, requiring dynamic schema discovery rather than fixed column ID assumptions.
2. **Entity Correlation Key**: Assumes cross-board relational joins between Deals (Pre-Sales) and Work Orders (Post-Sales Execution) rely on shared attributes: \`Client Name\`, \`Account ID\`, or \`Sector/Industry\`.
3. **Execution Environment**: Assumes client-side evaluation without requiring backend infrastructure deployment or local environment setup by the reviewer.

---

## 2. Architectural Trade-Offs & Rationale

| Architectural Decision | Chosen Approach | Alternative Considered | Costs, Risks & Trade-Offs | Mitigation Strategy |
| :--- | :--- | :--- | :--- | :--- |
| **Data Fetching Layer** | Client-Side GraphQL v2 Fetch Engine | Dedicated Node.js Backend API Proxy | **Risk**: Exposing API tokens in browser memory if live tokens are used.<br>**Cost**: Requires client-side CORS handling for Monday API. | API tokens stored in volatile memory only (session state), cleared on tab close. Live token input optional via settings modal. |
| **Evaluation Sandbox** | Embedded Client-Side GraphQL Mock Engine | External Mock Server Container (Docker/Express) | **Trade-Off**: Trades network latency fidelity and server-side edge cases for 100% zero-friction, offline-capable evaluator testing. | Mock engine implements full Monday.com v2 response schema structure matching dynamic GraphQL JSON output. |
| **Column Schema Discovery** | Heuristic Schema Auto-Mapper | Explicit Static Column Configuration File | **Trade-Off**: Auto-mapping infers semantic types (\`deal_amount\`, \`stage\`, \`sla_status\`) based on column titles and types. Trades static determinism for setup-free board adaptability. | Fallback manual column mapping override UI provided in settings drawer if custom column titles deviate significantly. |
| **Data Processing & Joins** | In-Memory Relational Engine | Server-Side Relational Database (PostgreSQL/SQLite) | **Trade-Off**: Performs cross-board joins in browser memory. Limits scaling to ~50,000 active board items per session, but eliminates backend DB overhead. | Memory footprint optimized via lightweight indexing and stream-like filtering over normalized entity records. |

---

## 3. Interpretation of "Data Preparation for Leadership Updates"

The prompt requirement *"The agent should help prepare data for leadership updates"* was interpreted as an **Executive Briefing Engine**, rather than a standard tabular data export.

### Technical Implementation & Rationale:
* **Metric Synthesis**: Converts granular item-level records into high-level C-Suite indicators: *Total Revenue Exposure*, *Pipeline Velocity*, *Operational Delivery Bottlenecks*, and *Sectoral Concentration Risk*.
* **Proactive Context Filtering**: Automatically identifies ambiguous user queries (e.g. "revenue at risk") and prompts structured context filters before generating reports.
* **Structured Deliverable Generation**: Outputs data directly into structured, printable Executive Summaries (MD/PDF) and presentation-ready scorecards suited for QBRs and CEO briefings.

---

## 4. What Would Be Done Differently With Additional Time

1. **Server-Side API Gateway with OAuth 2.0**: Implement a secure backend proxy service handling Monday.com OAuth 2.0 flow, server-side caching, rate limit management, and webhooks for real-time board mutation updates.
2. **Persistent Vector Embeddings for NL Queries**: Integrate an embedded vector store (e.g. DuckDB / LanceDB / Chroma) for natural language semantic indexing over subitems, update logs, and deal activity notes.
3. **Write/Mutation Capabilities**: Extend agent functionality to allow authorized leadership actions (e.g., triggering Monday status updates or adding operational escalation notes directly back to items).
4. **Automated Slide Presentation Export**: Expand export formats from PDF/Markdown briefs to native \`.pptx\` presentations with auto-generated charts.
`;

    const element = document.createElement("a");
    const file = new Blob([markdownContent], { type: 'text/markdown' });
    element.href = URL.createObjectURL(file);
    element.download = "decision_log.md";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div style={{ padding: '24px', overflowY: 'auto', height: '100%', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0, color: '#f9fafb', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FileText size={20} color="#3b82f6" /> Engineering Decision Log (2-Page Max)
          </h2>
          <p style={{ fontSize: '0.8rem', color: '#9ca3af', margin: '4px 0 0 0' }}>Grounded architectural rationale, engineering trade-offs, risks, and mitigations</p>
        </div>

        <button className="btn-primary" onClick={handleDownloadLog}>
          <Download size={15} /> Download Decision Log (MD)
        </button>
      </div>

      <div className="glass-panel" style={{ padding: '32px', background: 'rgba(17, 24, 39, 0.95)', border: '1px solid rgba(255,255,255,0.12)' }}>
        {/* Section 1 */}
        <h3 style={{ fontSize: '1.1rem', color: '#60a5fa', marginBottom: '12px', borderBottom: '1px solid var(--border-color)', paddingBottom: '6px' }}>
          1. Key Technical Assumptions
        </h3>
        <ul style={{ fontSize: '0.875rem', color: '#d1d5db', lineHeight: 1.6, paddingLeft: '20px', marginBottom: '24px' }}>
          <li><strong>Board Data Accessibility</strong>: Assumes Monday.com GraphQL API v2 read permissions. Column definitions vary per account, requiring dynamic schema discovery rather than fixed column ID assumptions.</li>
          <li><strong>Entity Correlation Key</strong>: Assumes cross-board relational joins between Deals and Work Orders rely on shared attributes: Client Name, Account ID, or Sector/Industry.</li>
          <li><strong>Execution Environment</strong>: Assumes client-side evaluation without requiring backend infrastructure deployment or local environment setup by the reviewer.</li>
        </ul>

        {/* Section 2 */}
        <h3 style={{ fontSize: '1.1rem', color: '#60a5fa', marginBottom: '12px', borderBottom: '1px solid var(--border-color)', paddingBottom: '6px' }}>
          2. Architectural Trade-Offs & Rationale
        </h3>
        <div style={{ overflowX: 'auto', marginBottom: '24px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem', color: '#d1d5db' }}>
            <thead>
              <tr style={{ background: 'rgba(255,255,255,0.05)', textAlign: 'left', borderBottom: '1px solid var(--border-color)' }}>
                <th style={{ padding: '10px' }}>Decision</th>
                <th style={{ padding: '10px' }}>Chosen Approach</th>
                <th style={{ padding: '10px' }}>Costs, Risks & Trade-Offs</th>
                <th style={{ padding: '10px' }}>Mitigation Strategy</th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <td style={{ padding: '10px', fontWeight: 600 }}>Data Fetching</td>
                <td style={{ padding: '10px' }}>Client-Side GraphQL v2 Engine</td>
                <td style={{ padding: '10px', color: '#f87171' }}>Exposes API token in volatile browser memory if live token is entered.</td>
                <td style={{ padding: '10px', color: '#34d399' }}>Token stored only in session state, cleared on tab close. Live token optional.</td>
              </tr>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <td style={{ padding: '10px', fontWeight: 600 }}>Sandbox Engine</td>
                <td style={{ padding: '10px' }}>Embedded GraphQL Mock Server</td>
                <td style={{ padding: '10px', color: '#fbbf24' }}>Trades network latency simulation for 100% zero-friction offline testing.</td>
                <td style={{ padding: '10px', color: '#34d399' }}>Implements dynamic GraphQL response structure matching Monday v2 schema.</td>
              </tr>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <td style={{ padding: '10px', fontWeight: 600 }}>Schema Discovery</td>
                <td style={{ padding: '10px' }}>Heuristic Schema Auto-Mapper</td>
                <td style={{ padding: '10px', color: '#fbbf24' }}>Infers field types based on titles. Trades static determinism for setup-free adaptability.</td>
                <td style={{ padding: '10px', color: '#34d399' }}>Manual column mapping override UI provided in settings drawer.</td>
              </tr>
              <tr>
                <td style={{ padding: '10px', fontWeight: 600 }}>Data Joins</td>
                <td style={{ padding: '10px' }}>In-Memory Relational Engine</td>
                <td style={{ padding: '10px', color: '#fbbf24' }}>Browser memory limit (~50k items), but eliminates backend database overhead.</td>
                <td style={{ padding: '10px', color: '#34d399' }}>Lightweight indexing and stream-like filtering over normalized records.</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Section 3 */}
        <h3 style={{ fontSize: '1.1rem', color: '#60a5fa', marginBottom: '12px', borderBottom: '1px solid var(--border-color)', paddingBottom: '6px' }}>
          3. Interpretation of "Data Preparation for Leadership Updates"
        </h3>
        <p style={{ fontSize: '0.875rem', color: '#d1d5db', lineHeight: 1.6, marginBottom: '24px' }}>
          Interpreted as an <strong>Executive Briefing Engine</strong>. Rather than dumping raw tabular records, the engine synthesizes item-level data into high-level indicators (Total Revenue Exposure, Operational Delivery Bottlenecks, Sectoral Concentration), resolves ambiguous query context proactively, and exports printable C-Suite presentation briefs.
        </p>

        {/* Section 4 */}
        <h3 style={{ fontSize: '1.1rem', color: '#60a5fa', marginBottom: '12px', borderBottom: '1px solid var(--border-color)', paddingBottom: '6px' }}>
          4. Future Scope (What Would Be Done Differently With Time)
        </h3>
        <ol style={{ fontSize: '0.875rem', color: '#d1d5db', lineHeight: 1.6, paddingLeft: '20px' }}>
          <li><strong>Server-Side API Gateway & OAuth 2.0</strong>: Dedicated proxy backend handling OAuth 2.0, webhooks, and rate limit management.</li>
          <li><strong>Vector Embeddings Index</strong>: In-browser vector store (DuckDB/LanceDB) for semantic indexing over update logs and deal subitems.</li>
          <li><strong>Native PPTX Deck Exporter</strong>: Generate slide presentations directly from executive briefing reports.</li>
        </ol>
      </div>
    </div>
  );
}
