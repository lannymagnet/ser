import { describe, expect, test } from '@jest/globals';
import { buildAnomalies } from './anomalies.js';
import { filterAnomalies, filterUsageRows } from './filtering.js';
import { summarize } from './usage.js';

describe('usage data handling', () => {
  test('excludes exact duplicates from request and error totals', () => {
    const row = {
      date: '2026-10-01', service: 'checkout', region: 'us-east-1',
      requests: 500, errors: 5, p95_ms: 120, cost_usd: 4.25,
    };

    expect(summarize([row, { ...row }])).toEqual({ requests: 500, errorRate: 1 });
  });

  test('flags missing latency, negative cost, and a missing daily service row', () => {
    const rows = [
      {
        date: '2026-10-01', service: 'checkout', region: 'us-east-1',
        requests: 500, errors: 5, p95_ms: null, cost_usd: -1,
      },
      {
        date: '2026-10-01', service: 'catalog', region: 'eu-west-1',
        requests: 300, errors: 2, p95_ms: 90, cost_usd: 2,
      },
      {
        date: '2026-10-02', service: 'checkout', region: 'us-east-1',
        requests: 510, errors: 4, p95_ms: 110, cost_usd: 3,
      },
    ];

    const findings = buildAnomalies(rows);
    expect(findings.map(({ title }) => title)).toEqual(expect.arrayContaining([
      'Missing p95 latency',
      'Negative cost value',
      'Missing daily service record',
    ]));
  });

  test('applies service, region, date, and search filters to rows and findings', () => {
    const source = {
      date: '2026-10-12', service: 'checkout', region: 'us-east-1',
      requests: 500, errors: 5, p95_ms: null, cost_usd: 2,
    };
    const filters = {
      service: ['checkout'], region: ['us-east-1'], startDate: '2026-10-10',
      endDate: '2026-10-15', search: 'missing p95',
    };
    const rowFilters = { ...filters, search: 'checkout' };
    const finding = {
      id: 'missing-latency', date: source.date, service: source.service,
      title: 'Missing p95 latency', description: 'Value is missing.', sourceRows: [source],
    };

    expect(filterUsageRows([source], rowFilters)).toEqual([source]);
    expect(filterAnomalies([finding], filters, new Map())).toEqual([finding]);
    expect(filterUsageRows([source], { ...rowFilters, search: 'not present' })).toEqual([]);
  });
});
