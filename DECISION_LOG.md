# Engineering Decision Log
**Project:** Monday.com Executive BI Agent  
**Author:** Antigravity AI  

---

## 1. Key Assumptions Made
* **Data Refresh Rate**: Assumed business intelligence metrics for Deals and Work Orders do not require sub-second live updates. A poll-on-demand strategy (with user-triggered manual sync) is sufficient, avoiding constant API rate-limit exhaustion.
* **Semantic Join Keys**: In the absence of an explicit foreign key between the Deals board and the Work Orders board, we assumed that matching the case-insensitive and whitespace-stripped `Deal Name` across both datasets serves as a reliable join key.
* **Currency Formatting**: Assumed values are stored in INR (Indian Rupees) as formatted in the source datasets, normalized internally for calculations, and displayed back in Lakhs (e.g., ₹L) for C-suite readability.
* **Role Permissions**: Assumed the target user is a Founder/C-suite leader who requires high-level aggregated performance insights, anomaly detection, and operational bottlenecks rather than granular line-item audit logs.

---

## 2. Trade-offs Chosen & Rationale
* **Client-Side GraphQL & React-Only Architecture vs. Server Proxy Backend**
  * *Trade-off*: We built the application purely on the client-side (React + Recharts) querying Monday.com GraphQL API directly, rather than building a Node.js/Python server middleware.
  * *Rationale*: Maximizes ease of deployment (zero-setup hosting via GitHub Pages) and simplifies hosting architecture, while accepting the constraint that API tokens must be handled securely in the client memory.
* **Robust Client Fallback vs. Critical API Failure**
  * *Trade-off*: Built-in pre-packaged fallback datasets (`src/data/deals_board.json` and `src/data/work_orders_board.json`) loaded on mount if the Monday.com API returns rate limits (429) or token authentication fails.
  * *Rationale*: Prevents the application from rendering a blank page or breaking when the token expires or Monday.com throttles requests, ensuring the presentation remains fully interactive and testable.
* **Count-Based Win Rate vs. Value-Based Conversion**
  * *Trade-off*: Implemented win-rate calculated as `wonDealsCount / totalDeals` instead of `wonDealsValue / totalPipeline`.
  * *Rationale*: Standard sales operations define win rate by the count of deals won to reflect conversion probability. Value conversion is separately tracked as "Revenue Realization" to preserve analytical accuracy.

---

## 3. How We Interpreted "Leadership Updates"
* **Strategic, Action-Oriented Insights**: Interpreted "leadership updates" as more than just a dump of raw tables. Every analytical response and update in the **Leadership Studio** follows a structured format:
  1. **Quantitative Metric**: The exact number (e.g., ₹362.92 Lakhs AR).
  2. **Executive Context**: Why it matters to a founder (e.g., Renewables carries 57% of the total AR burden).
  3. **Strategic Action**: Recommended next steps to resolve the issue (e.g., reassigning personnel, issuing aged debt notifications).
* **Self-Contained Executive Studio**: Created a dedicated print-optimized, download-friendly **Leadership Studio** tab containing a weekly briefing summary scorecard, operational updates, and clear owner-assigned action items.

---

## 4. What We'd Do Differently With More Time
* **OAuth2 Authentication Flow**: Implement a secure, serverless Monday.com OAuth integration so users don't need to configure personal access tokens in plain text.
* **Dynamic Column Customization Mapping**: Build an interactive drag-and-drop column-mapper UI in settings to allow mapping new custom board structures dynamically if board column schemas change on Monday.com.
* **Advanced NLP Parsing**: Incorporate a lightweight client-side NLP processor (like `compromise` or a serverless LLM router) for richer semantic intent extraction, handling highly complex nested query conditionals.
