import { canonicalService, rowSignature } from './usage.js';

export function buildAnomalies(rows) {
  const issues = [];
  const bySignature = new Map();
  for (const row of rows) {
    const signature = rowSignature(row);
    const group = bySignature.get(signature) || [];
    group.push(row);
    bySignature.set(signature, group);
  }
  for (const group of bySignature.values()) {
    if (group.length > 1) {
      const row = group[0];
      issues.push({
        id: `duplicate-${row.date}-${canonicalService(row.service)}`,
        date: row.date, service: row.service, title: 'Exact duplicate record',
        description: `${group.length} identical records share the same date and values. Duplicate rows are excluded from dashboard totals.`,
        severity: 'medium', sourceRows: group,
      });
    }
  }

  for (const row of rows) {
    if (row.p95_ms == null) {
      issues.push({
        id: `missing-p95-${row.date}-${canonicalService(row.service)}`,
        date: row.date, service: row.service, title: 'Missing p95 latency',
        description: 'The source record has no p95 latency value. It is left blank in latency summaries.',
        severity: 'medium', sourceRows: [row],
      });
    }
    if (Number(row.cost_usd) < 0) {
      issues.push({
        id: `negative-cost-${row.date}-${canonicalService(row.service)}`,
        date: row.date, service: row.service, title: 'Negative cost value',
        description: `Recorded cost is $${Number(row.cost_usd).toFixed(2)}. Check the billing source before treating this as a credit.`,
        severity: 'high', sourceRows: [row],
      });
    }
  }

  const byDateAndService = new Map();
  for (const row of rows) {
    const key = `${row.date}|${canonicalService(row.service)}`;
    const group = byDateAndService.get(key) || [];
    group.push(row);
    byDateAndService.set(key, group);
  }
  for (const group of byDateAndService.values()) {
    const labels = [...new Set(group.map((row) => row.service))];
    if (group.length > 1 && labels.length > 1) {
      const row = group[0];
      issues.push({
        id: `label-conflict-${row.date}-${canonicalService(row.service)}`,
        date: row.date, service: labels.join(' / '), title: 'Conflicting service labels',
        description: 'The same date has multiple capitalization variants for this service with different values. Verify the second record’s service label.',
        severity: 'high', sourceRows: group,
      });
    }
  }

  const expectedServices = new Set(rows.map((row) => canonicalService(row.service)));
  const servicesByDate = new Map();
  for (const row of rows) {
    const present = servicesByDate.get(row.date) || new Set();
    present.add(canonicalService(row.service));
    servicesByDate.set(row.date, present);
  }
  for (const [date, present] of servicesByDate) {
    for (const service of expectedServices) {
      if (!present.has(service)) {
        issues.push({
          id: `missing-row-${date}-${service}`,
          date, service, title: 'Missing daily service record',
          description: 'This service has no source row for a date when it appears in the dataset. Confirm whether usage data is missing.',
          severity: 'medium', sourceRows: [],
        });
      }
    }
  }

  return issues.sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
}
