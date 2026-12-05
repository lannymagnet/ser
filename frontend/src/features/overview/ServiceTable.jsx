import { Box, Card, CardContent, Chip, LinearProgress, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';
import { formatCount, formatPercent, summarizeServices } from '../../utils/usage.js';

function rateTone(rate) {
  if (rate >= 1) return 'error';
  if (rate >= 0.5) return 'warning';
  return 'success';
}

export default function ServiceTable({ rows, anomalies, onOpenFindings }) {
  const services = summarizeServices(rows, anomalies);
  return (
    <Card variant="outlined" className="table-card">
      <CardContent className="table-card-head flex items-center justify-between gap-4 !p-4">
        <Box>
          <Typography variant="h6">Service health</Typography>
          <Typography variant="body2" color="text.secondary">Traffic and reliability for the selected period</Typography>
        </Box>
        <Chip size="small" label={`${services.length} services`} variant="outlined" />
      </CardContent>
      <TableContainer className="table-scroll">
        <Table size="medium" aria-label="Service health summary">
          <TableHead><TableRow>
            <TableCell>Service</TableCell><TableCell>Region</TableCell><TableCell align="right">Requests</TableCell><TableCell align="right">Error rate</TableCell><TableCell>Latest p95</TableCell><TableCell align="right">Period cost</TableCell><TableCell align="right">Findings</TableCell>
          </TableRow></TableHead>
          <TableBody>
            {services.map((item) => {
              const highlighted = item.issueCount > 0;
              return (
                <TableRow key={item.key} className={highlighted ? 'flagged-row' : ''}>
                  <TableCell>
                    <Stack direction="row" alignItems="center" className="gap-2">
                      {highlighted && <WarningAmberRoundedIcon sx={{ color: 'warning.main', fontSize: 17 }} />}
                      <Typography className="service-name">{item.service}</Typography>
                    </Stack>
                  </TableCell>
                  <TableCell className="muted-cell">{item.region}</TableCell>
                  <TableCell align="right" className="numeric-cell">{formatCount(item.requests)}</TableCell>
                  <TableCell align="right"><Chip size="small" label={formatPercent(item.errorRate)} color={rateTone(item.errorRate)} variant="outlined" /></TableCell>
                  <TableCell>
                    <Box className="latency-cell">
                      <Typography className="numeric-cell">{item.latestP95 == null ? '—' : `${item.latestP95.toLocaleString()} ms`}</Typography>
                      {item.latestP95 != null && <LinearProgress variant="determinate" value={Math.min((item.latestP95 / 1500) * 100, 100)} className="latency-bar" color={item.latestP95 > 800 ? 'warning' : 'primary'} />}
                    </Box>
                  </TableCell>
                  <TableCell align="right" className={item.cost < 0 ? 'negative-cost' : 'numeric-cell'}>${item.cost.toFixed(2)}</TableCell>
                  <TableCell align="right">{item.issueCount ? <Chip component="button" type="button" clickable size="small" color="warning" label={item.issueCount} onClick={(event) => { event.preventDefault(); onOpenFindings(item.key); }} aria-label={`View ${item.issueCount} findings for ${item.service}`} /> : <Typography color="text.disabled">—</Typography>}</TableCell>
                </TableRow>
              );
            })}
            {!services.length && <TableRow><TableCell colSpan={7} align="center"><Typography color="text.secondary" className="py-3">No service records match these filters.</Typography></TableCell></TableRow>}
          </TableBody>
        </Table>
      </TableContainer>
    </Card>
  );
}




