import { canonicalService } from './usage.js';

function matchesDateRange(date, { startDate, endDate }) {
  return (!startDate || date >= startDate) && (!endDate || date <= endDate);
}

function matchesQuery(value, query) {
  return !query || value.toLowerCase().includes(query);
}

export function filterUsageRows(rows, filters) {
  const { service, region, search } = filters;
  const query = search.trim().toLowerCase();

  return rows.filter((row) => (
    (service.length === 0 || service.includes(canonicalService(row.service)))
    && (region.length === 0 || region.includes(row.region))
    && matchesDateRange(row.date, filters)
    && matchesQuery(`${row.service} ${row.region} ${row.date}`, query)
  ));
}

export function filterAnomalies(issues, filters, serviceRegions) {
  const { service, region, search } = filters;
  const query = search.trim().toLowerCase();

  return issues.filter((issue) => {
    const issueServiceName = issue.service.split(' / ')[0];
    const issueService = canonicalService(issueServiceName);
    const regionMatch = region.length === 0
      || issue.sourceRows.some((row) => region.includes(row.region))
      || (!issue.sourceRows.length && region.includes(serviceRegions.get(issueService)));

    return (service.length === 0 || service.includes(issueService))
      && regionMatch
      && matchesDateRange(issue.date, filters)
      && matchesQuery(`${issue.service} ${issue.title} ${issue.description} ${issue.date}`, query);
  });
}
