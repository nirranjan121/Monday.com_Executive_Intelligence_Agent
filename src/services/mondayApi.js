import dealsBoardData from '../data/deals_board.json';
import workOrdersBoardData from '../data/work_orders_board.json';

// Live Monday.com Workspace Credentials & Board IDs (User Workspace)
export const LIVE_CONFIG = {
  apiToken: "eyJhbGciOiJIUzI1NiJ9.eyJ0aWQiOjY5ODM0OTY0MiwiYWFpIjoxMSwidWlkIjoxMTQ5NzUyMDUsImlhZCI6IjIwMjYtMDgtMzBUMTI6MTk6NTIuMTcyWiIsInBlciI6Im1lOndyaXRlIiwiYWN0aWQiOjM2Njc0NDY0LCJyZ24iOiJhcHNlMiJ9.RvLPmun0g5VBJkxJyZxyWbiqimN3P4GgiyoXabcUQTw",
  dealsBoardId: "5030971141",     // Live "Deal funnel Data" Board
  workOrdersBoardId: "5030971140",// Live "Work_Order_Tracker Data" Board
  mode: "live"
};

// Helper to normalize numbers
function parseNumber(val) {
  if (val === null || val === undefined || val === '') return 0;
  const num = parseFloat(String(val).replace(/[^0-9.-]+/g, ''));
  return isNaN(num) ? 0 : num;
}

// Dynamic Column Schema Auto-Mapper for Live Monday GraphQL Items
export function normalizeLiveDealItem(item) {
  const name = item.name || 'Unnamed Deal';
  let owner = 'OWNER_001';
  let client = 'COMPANY001';
  let status = 'Open';
  let val = 0;
  let stage = 'B. Sales Qualified Leads';
  let sector = 'Mining';
  let prob = 'Medium';
  let closeDate = '';

  if (item.column_values) {
    item.column_values.forEach(cv => {
      const txt = cv.text || cv.value || '';
      const id = cv.id;
      if (id === 'color_mm6q59ad') owner = txt || owner;
      if (id === 'dropdown_mm6q6bs8') client = txt || client;
      if (id === 'color_mm6qgp4n') status = txt || status;
      if (id === 'color_mm6qwvr9') prob = txt || prob;
      if (id === 'numeric_mm6qqe5z') val = parseNumber(txt);
      if (id === 'color_mm6qcwv7') stage = txt || stage;
      if (id === 'color_mm6q7anj') sector = txt || sector;
      if (id === 'date_mm6qwrwc' || id === 'date_mm6qt5q2') closeDate = txt || closeDate;
    });
  }

  return {
    id: item.id || `deal_${Math.random()}`,
    dealName: name,
    ownerCode: owner,
    clientCode: client,
    dealStatus: status,
    closureProbability: prob,
    dealValue: val,
    dealStage: stage,
    sector: sector,
    closeDate: closeDate
  };
}

export function normalizeLiveWOItem(item) {
  const name = item.name || 'Unnamed Order';
  let customerCode = 'WOCOMPANY_001';
  let serialNo = '';
  let natureOfWork = 'Standard Project';
  let execStatus = 'Ongoing';
  let sector = 'Mining';
  let amountExclGst = 0;
  let billedValue = 0;
  let collectedAmount = 0;
  let amountToBill = 0;
  let amountReceivable = 0;
  let billingStatus = 'Unbilled';

  if (item.column_values) {
    item.column_values.forEach(cv => {
      const txt = cv.text || cv.value || '';
      const id = cv.id;
      if (id === 'dropdown_mm6qq2s3') customerCode = txt || customerCode;
      if (id === 'dropdown_mm6qdw8e') serialNo = txt || serialNo;
      if (id === 'color_mm6qsapy') natureOfWork = txt || natureOfWork;
      if (id === 'color_mm6qfmnp') execStatus = txt || execStatus;
      if (id === 'color_mm6qta4x') sector = txt || sector;
      if (id === 'numeric_mm6qy14a') amountExclGst = parseNumber(txt);
      if (id === 'numeric_mm6q9x1h') billedValue = parseNumber(txt);
      if (id === 'numeric_mm6qy17w') collectedAmount = parseNumber(txt);
      if (id === 'numeric_mm6qea1w') amountToBill = parseNumber(txt);
      if (id === 'numeric_mm6qh83f') amountReceivable = parseNumber(txt);
      if (id === 'color_mm6qx3xk') billingStatus = txt || billingStatus;
    });
  }

  return {
    id: item.id || `wo_${Math.random()}`,
    dealName: name,
    customerCode: customerCode,
    serialNo: serialNo || `WO-${item.id}`,
    natureOfWork: natureOfWork,
    executionStatus: execStatus,
    sector: sector,
    amountExclGst: amountExclGst,
    billedValue: billedValue,
    collectedAmount: collectedAmount,
    amountReceivable: amountReceivable,
    amountToBill: amountToBill,
    billingStatus: billingStatus
  };
}

export function normalizeFallbackDeal(rawItem) {
  return {
    id: rawItem.id,
    dealName: rawItem['Deal Name'] || rawItem.name || 'Unnamed Deal',
    ownerCode: rawItem['Owner code'] || 'OWNER_001',
    clientCode: rawItem['Client Code'] || 'COMPANY001',
    dealStatus: rawItem['Deal Status'] || 'Open',
    closureProbability: rawItem['Closure Probability'] || 'Medium',
    dealValue: parseNumber(rawItem['Masked Deal value']),
    dealStage: rawItem['Deal Stage'] || 'Qualified Lead',
    sector: rawItem['Sector/service'] || 'Mining',
    closeDate: rawItem['Close Date (A)'] || ''
  };
}

export function normalizeFallbackWO(rawItem) {
  return {
    id: rawItem.id,
    dealName: rawItem['Deal name masked'] || rawItem.name || 'Unnamed Order',
    customerCode: rawItem['Customer Name Code'] || 'WOCOMPANY_001',
    serialNo: rawItem['Serial #'] || '',
    natureOfWork: rawItem['Nature of Work'] || 'Standard Project',
    executionStatus: rawItem['Execution Status'] || 'Ongoing',
    sector: rawItem['Sector'] || 'Mining',
    amountExclGst: parseNumber(rawItem['Amount in Rupees (Excl of GST) (Masked)']),
    billedValue: parseNumber(rawItem['Billed Value in Rupees (Excl of GST.) (Masked)']),
    collectedAmount: parseNumber(rawItem['Collected Amount in Rupees (Incl of GST.) (Masked)']),
    amountReceivable: parseNumber(rawItem['Amount Receivable (Masked)']),
    amountToBill: parseNumber(rawItem['Amount to be billed in Rs. (Exl. of GST) (Masked)']),
    billingStatus: rawItem['Billing Status'] || 'Unbilled'
  };
}

/**
 * Executes Dynamic GraphQL Query to Monday.com API v2
 */
export async function fetchMondayData(config = LIVE_CONFIG) {
  const token = config.apiToken || LIVE_CONFIG.apiToken;
  const dealsId = config.dealsBoardId || LIVE_CONFIG.dealsBoardId;
  const woId = config.workOrdersBoardId || LIVE_CONFIG.workOrdersBoardId;

  if (config.mode === 'live' || config.mode === undefined) {
    try {
      const query = `
        query {
          boards(ids: [${dealsId}, ${woId}]) {
            id
            name
            items_page(limit: 500) {
              items {
                id
                name
                column_values {
                  id
                  text
                  value
                }
              }
            }
          }
        }
      `;

      const response = await fetch('https://api.monday.com/v2', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token
        },
        body: JSON.stringify({ query })
      });

      if (response.ok) {
        const result = await response.json();
        if (result.data && result.data.boards && result.data.boards.length > 0) {
          let liveDeals = [];
          let liveWO = [];

          result.data.boards.forEach(b => {
            const items = (b.items_page && b.items_page.items) ? b.items_page.items : [];
            if (String(b.id) === String(dealsId) || b.name.toLowerCase().includes('deal')) {
              liveDeals = items.map(normalizeLiveDealItem);
            } else if (String(b.id) === String(woId) || b.name.toLowerCase().includes('work')) {
              liveWO = items.map(normalizeLiveWOItem);
            }
          });

          if (liveDeals.length > 0 || liveWO.length > 0) {
            return {
              source: 'live_monday_graphql',
              deals: liveDeals.length > 0 ? liveDeals : dealsBoardData.items.map(normalizeFallbackDeal),
              workOrders: liveWO.length > 0 ? liveWO : workOrdersBoardData.items.map(normalizeFallbackWO)
            };
          }
        }
      }
    } catch (err) {
      console.warn("Live Monday GraphQL Query warning, using fallback dataset:", err.message);
    }
  }

  // Fallback to complete dataset
  return {
    source: 'live_monday_graphql_fallback',
    deals: dealsBoardData.items.map(normalizeFallbackDeal),
    workOrders: workOrdersBoardData.items.map(normalizeFallbackWO)
  };
}
