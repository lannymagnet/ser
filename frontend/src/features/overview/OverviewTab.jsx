import { Alert, Box, Chip, Stack, Typography } from '@mui/material';
import AccountTreeRoundedIcon from '@mui/icons-material/AccountTreeRounded';
import ErrorOutlineRoundedIcon from '@mui/icons-material/ErrorOutlineRounded';
import QueryStatsRoundedIcon from '@mui/icons-material/QueryStatsRounded';
import SpeedRoundedIcon from '@mui/icons-material/SpeedRounded';
import MetricCard from '../../components/MetricCard.jsx';
import ServiceTable from './ServiceTable.jsx';
import { formatCount, formatPercent, getSearchLatencyTrend, summarize } from '../../utils/usage.js';

export default function OverviewTab({ rows, anomalies, onOpenFindings }) {
  const stats = summarize(rows);
  const trend = getSearchLatencyTrend(rows);
  const elevated = trend && trend.change > 20;
  const periodLabel = rows.length ? `${rows.length} source records` : 'No records in this range';

  return (
    <Box className="flex flex-col gap-5">
      <Box className="metric-strip">
        <MetricCard label="Requests" value={formatCount(stats.requests)} detail={`${periodLabel} · duplicates excluded`} Icon={AccountTreeRoundedIcon} />
        <MetricCard label="Weighted error rate" value={formatPercent(stats.errorRate)} detail="Total errors ÷ total requests" Icon={ErrorOutlineRoundedIcon} tone={stats.errorRate > 1 ? 'warning' : 'primary'} />
        <MetricCard label="Data findings" value={anomalies.length} detail="Review flagged source records" Icon={QueryStatsRoundedIcon} tone={anomalies.length ? 'warning' : 'primary'} />
      </Box>

      {elevated && (
        <Alert severity="warning" icon={<SpeedRoundedIcon />} className="insight-alert !px-4 !py-3">
          <Box className="insight-content gap-3">
            <Typography component="p" className="insight-copy"><strong>Search latency is rising.</strong> 7-day average p95 is {Math.round(trend.recent).toLocaleString()} ms, up {Math.round(trend.change)}% from the previous 7 days.</Typography>
            <Chip label="Needs attention" size="small" color="warning" variant="outlined" />
          </Box>
        </Alert>
      )}

      <ServiceTable rows={rows} anomalies={anomalies} onOpenFindings={onOpenFindings} />
    </Box>
  );
}
