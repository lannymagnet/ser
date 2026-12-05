export function canonicalService(name = '') {
  return name.trim().toLowerCase();
}

export function rowSignature(row) {
  return JSON.stringify([
    row.date, row.service, row.region, row.requests, row.errors, row.p95_ms, row.cost_usd,
  ]);
}

export function getServiceNames(rows) {
  return [...new Set(rows.map((row) => canonicalService(row.service)))].sort();
}

export function getRegionNames(rows) {
  return [...new Set(rows.map((row) => row.region).filter(Boolean))].sort();
}

export function removeExactDuplicates(rows) {
  const seen = new Set();
  return rows.filter((row) => {
    const signature = rowSignature(row);
    if (seen.has(signature)) return false;
    seen.add(signature);
    return true;
  });
}

export function summarize(rows) {
  const cleanRows = removeExactDuplicates(rows);
  const requests = cleanRows.reduce((sum, row) => sum + Number(row.requests || 0), 0);
  const errors = cleanRows.reduce((sum, row) => sum + Number(row.errors || 0), 0);
  return { requests, errorRate: requests ? (errors / requests) * 100 : 0 };
}

export function summarizeServices(rows, anomalies) {
  const cleanRows = removeExactDuplicates(rows);
  const groups = new Map();
  const issueCounts = new Map();
  for (const issue of anomalies) {
    const key = canonicalService(issue.service).split(' / ')[0];
    issueCounts.set(key, (issueCounts.get(key) || 0) + 1);
  }
  for (const row of cleanRows) {
    const key = canonicalService(row.service);
    const current = groups.get(key) || {
      key, service: key, region: row.region, requests: 0, errors: 0, cost: 0, latest: null,
    };
    current.requests += Number(row.requests || 0);
    current.errors += Number(row.errors || 0);
    current.cost += Number(row.cost_usd || 0);
    if (!current.latest || row.date > current.latest.date) current.latest = row;
    groups.set(key, current);
  }
  return [...groups.values()].map((item) => {
    return {
      ...item,
      errorRate: item.requests ? (item.errors / item.requests) * 100 : 0,
      latestP95: item.latest?.p95_ms ?? null,
      issueCount: issueCounts.get(item.key) || 0,
    };
  }).sort((a, b) => b.issueCount - a.issueCount || b.requests - a.requests);
}

export function getSearchLatencyTrend(rows) {
  const searchRows = rows
    .filter((row) => canonicalService(row.service) === 'search' && Number.isFinite(row.p95_ms))
    .sort((a, b) => a.date.localeCompare(b.date));
  const dates = [...new Set(searchRows.map((row) => row.date))];
  if (dates.length < 14) return null;
  const previousDates = new Set(dates.slice(-14, -7));
  const recentDates = new Set(dates.slice(-7));
  const averageFor = (set) => {
    const values = searchRows.filter((row) => set.has(row.date)).map((row) => row.p95_ms);
    return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;
  };
  const previous = averageFor(previousDates);
  const recent = averageFor(recentDates);
  return previous ? { previous, recent, change: ((recent - previous) / previous) * 100 } : null;
}

export function formatCount(value) {
  return new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(value);
}

export function formatPercent(value) {
  return `${value.toFixed(2)}%`;
}

export function formatDate(value) {
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(new Date(`${value}T00:00:00`));
}


