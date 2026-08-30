# Monday.com Executive Intelligence Agent

An AI-powered Business Intelligence (BI) agent and interactive dashboard that dynamically queries **Monday.com GraphQL API v2** across Deals and Work Orders boards to deliver founder-level insights, cross-board anomaly detection, and actionable C-suite reports.

---

## 🚀 Architecture Overview

The system is built as a highly responsive, modern React SPA optimized for dark glassmorphism aesthetics. It bypasses the need for an expensive backend service layer by directly performing secure, paginated GraphQL calls client-side.

```
┌─────────────────────────────────────────────────────────────┐
│                       REACTION FRONTEND                     │
│  ┌───────────────────────┐       ┌───────────────────────┐  │
│  │   ChatInterface.jsx   │       │  DashboardView.jsx    │  │
│  └───────────┬───────────┘       └───────────┬───────────┘  │
└──────────────┼───────────────────────────────┼──────────────┘
               │                               │
               ▼                               ▼
┌──────────────────────────────┐ ┌────────────────────────────┐
│      biEngine.js             │ │     mondayApi.js           │
│  (15+ Analytical Intents)    │ │   (GraphQL Schema Mapper)  │
└──────────────┬───────────────┘ └─────────────┬──────────────┘
               │                               │
               └───────────────┬───────────────┘
                               ▼
                ┌──────────────────────────────┐
                │    Monday.com GraphQL API    │
                │        (v2 Endpoints)        │
                └──────────────────────────────┘
```

### Core Components
1. **Monday GraphQL API Client (`src/services/mondayApi.js`)**: Normalizes dynamic column hashes (`color_mm6q59ad`, `numeric_mm6qqe5z`, etc.) into structured JavaScript domain entities. Handles 500-item batch pagination to bypass default page limits.
2. **Founder BI Engine (`src/services/biEngine.js`)**: Resolves natural language user query inputs against 15+ specialized intent paths (AR, billing, conversion funnel, anomalies, client performance).
3. **Anomaly Radar & Funnel Chart (`src/components/DashboardView.jsx`)**: Computes relational joins across boards to flag mismatched sales-to-operations Handshake gaps (Won deals without Work Orders) and displays active stage drop-offs.
4. **Leadership Studio (`src/components/LeadershipStudio.jsx`)**: Print-ready and downloadable C-Suite status briefing generator.

---

## 🛠️ Monday.com Board Configuration Setup

To configure this application to query your custom Monday.com workspace, map the board IDs and column hash schemas in `src/services/mondayApi.js` under `LIVE_CONFIG`.

### Target Board Structure
The system maps two boards using case-insensitive `Deal Name` joins:

#### 1. Deals Board (e.g. ID `5030971141`)
* **Deal Value** (`numeric_mm6qqe5z`): The monetary size of the deal.
* **Stage** (`color_mm6qcwv7`): The active stage in the funnel (e.g., Qualified Leads, Won).
* **Deal Status** (`color_mm6qgp4n`): Text containing "Won" or "Lost" to flag conversions.
* **Sector** (`color_mm6q7anj`): Target industry vertical (e.g., Mining, Renewables).

#### 2. Work Orders Board (e.g. ID `5030971140`)
* **Execution Status** (`color_mm6qfmnp`): Project progress (e.g., Completed, Ongoing, Not Started).
* **Amount Excl. GST** (`numeric_mm6qy14a`): Contract value.
* **Billed Value** (`numeric_mm6q9x1h`): Total amount invoiced.
* **Amount Receivable** (`numeric_mm6qh83f`): Uncollected invoices.
* **Amount to Bill** (`numeric_mm6qea1w`): Executed value pending billing.

---

## 💻 Local Development Setup

### Prerequisites
* [Node.js](https://nodejs.org) (v18 or higher recommended)
* A valid Monday.com Personal Access Token placed in `API.txt` at the root folder.

### Installation
1. Install dependencies:
   ```bash
   npm install
   ```
2. Launch Vite local dev server:
   ```bash
   npm run dev
   ```
3. Open `http://localhost:5173` or `http://localhost:3000` to interact with the dashboard.

### Testing
Execute the complete Python test suite verifying API connectivity, data schema mapping, and cross-board analytic functions:
```bash
python scratch/full_test_suite.py
```

### Production Build & Deployment
To package the app for static hostings like GitHub Pages:
```bash
npm run build
```
The compiled, minified bundle will be generated in `/dist`.
