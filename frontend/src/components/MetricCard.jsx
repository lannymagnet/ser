import { Box, Stack, Typography } from '@mui/material';

export default function MetricCard({ label, value, detail, Icon, tone = 'primary' }) {
  return (
    <Box className="metric-card p-4 md:px-5">
      <Stack direction="row" alignItems="center" className="metric-heading gap-2">
        <Icon className={`metric-icon ${tone}`} aria-hidden="true" />
        <Typography className="metric-label">{label}</Typography>
      </Stack>
      <Typography className="metric-value mt-2.5">{value}</Typography>
      <Typography className="metric-detail mt-2">{detail}</Typography>
    </Box>
  );
}

