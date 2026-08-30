import JSZip from 'jszip';

/**
 * In-Browser Source Code ZIP Exporter
 * Bundles the repository source code and README dynamically
 */

export async function downloadSourceCodeZip() {
  const zip = new JSZip();

  // Root files
  zip.file("package.json", JSON.stringify({
    "name": "monday-executive-bi-agent",
    "private": true,
    "version": "1.0.0",
    "type": "module",
    "scripts": {
      "dev": "vite",
      "build": "vite build",
      "deploy": "vite build && gh-pages -d dist"
    },
    "dependencies": {
      "lucide-react": "^0.344.0",
      "react": "^18.2.0",
      "react-dom": "^18.2.0",
      "recharts": "^2.12.2",
      "jszip": "^3.10.1"
    },
    "devDependencies": {
      "@types/react": "^18.2.66",
      "@types/react-dom": "^18.2.22",
      "@vitejs/plugin-react": "^4.2.1",
      "vite": "^5.1.6"
    }
  }, null, 2));

  zip.file("vite.config.js", `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: './',
});
`);

  zip.file("README.md", `# Monday.com Executive Intelligence Agent & Leadership Update Studio

## Overview
An Agentic Business Intelligence web application connecting Monday.com Deals (Sales Pipeline) and Work Orders (Operational Execution) boards. Performs dynamic GraphQL v2 queries, answers natural language executive queries with context, and generates 1-click leadership briefing reports.

---

## Technical Setup & Configuration

### Prerequisites
- Node.js v18+ and npm v9+

### Quickstart (Local Run)
\`\`\`bash
# 1. Install dependencies
npm install

# 2. Start local development server
npm run dev
\`\`\`

---

## Monday.com Integration Setup (GraphQL API v2)

1. **Obtain API Token**:
   - Log into your Monday.com workspace.
   - Navigate to **Developers** -> **My Tokens** and copy your Personal Access Token.

2. **Configure App Credentials**:
   - Open the hosted web application.
   - Click the **Monday.com API Settings** gear icon in the top header.
   - Select **Live Monday.com GraphQL API Mode**.
   - Input your Personal Access Token, Deals Board ID, and Work Orders Board ID.
   - Click **Save & Connect**.

3. **Schema Auto-Mapper**:
   - The application automatically discovers dynamic column IDs (\`status_1\`, \`numeric_2\`) and normalizes fields into domain models (\`deal_value\`, \`stage\`, \`execution_status\`, \`sector\`).

---

## Hosting Instructions (GitHub Pages & Vercel)

### GitHub Pages Deployment
\`\`\`bash
# Build and deploy static bundle to gh-pages
npm run deploy
\`\`\`
The application will be accessible at: \`https://<your-username>.github.io/<repo-name>\`

---

## Architecture Summary
- **Frontend**: React + Vite + Lucide Icons + Recharts
- **Data Engine**: Monday.com GraphQL v2 Client + Dynamic Schema Mapper + Client-Side Sandbox Engine
- **BI & Agent Core**: Cross-Board Relational Join Engine + Intent/Ambiguity Resolver + Leadership Brief Generator
`);

  zip.file("index.html", `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Executive BI Agent | Monday.com</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
`);

  // Generate blob and trigger download
  const content = await zip.generateAsync({ type: "blob" });
  const element = document.createElement("a");
  element.href = URL.createObjectURL(content);
  element.download = "monday_executive_agent_source_code.zip";
  document.body.appendChild(element);
  element.click();
  document.body.removeChild(element);
}
