import { Box, Chip, Typography } from '@mui/material';
import { formatDate } from '../utils/usage.js';

export default function PageHeader({ dateRange }) {
  const rangeLabel = dateRange.startDate || dateRange.endDate
    ? `${dateRange.startDate ? formatDate(dateRange.startDate) : 'Start'} - ${dateRange.endDate ? formatDate(dateRange.endDate) : 'Latest'}`
    : 'Oct 1 - Oct 30, 2026';
  return (
    <Box className="page-header mb-5">
      <Box className="page-heading">
        <Box className="title-row gap-3">
          <Typography component="h1" variant="h4">Service operations</Typography>
          <Chip label={rangeLabel} size="small" variant="outlined" className="range-chip" />
        </Box>
        <Typography variant="subtitle1" color="text.secondary" className="page-subtitle mt-2">
          Review reliability, usage, and data quality across your services.
        </Typography>
      </Box>
    </Box>
  );
}
