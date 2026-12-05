import { lazy, Suspense, useMemo, useState } from 'react';
import { Alert, Box, CircularProgress, Container, Paper, Tab, Tabs, Typography } from '@mui/material';
import PageHeader from './components/PageHeader.jsx';
import DashboardFilters from './components/DashboardFilters.jsx';
import OverviewTab from './features/overview/OverviewTab.jsx';
import useUsageData from './hooks/useUsageData.js';
import { buildAnomalies } from './utils/anomalies.js';
import { filterAnomalies, filterUsageRows } from './utils/filtering.js';
import { canonicalService, getRegionNames, getServiceNames } from './utils/usage.js';

const AnomaliesTab = lazy(() => import('./features/anomalies/AnomaliesTab.jsx'));

export default function App() {
  const { rows, loading, error } = useUsageData();
  const [service, setService] = useState([]);
  const [region, setRegion] = useState([]);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState(0);
  const services = useMemo(() => getServiceNames(rows), [rows]);
  const regions = useMemo(() => getRegionNames(rows), [rows]);
  const serviceRegions = useMemo(() => new Map(rows.map((row) => [canonicalService(row.service), row.region])), [rows]);
  const allAnomalies = useMemo(() => buildAnomalies(rows), [rows]);

  const filteredRows = useMemo(
    () => filterUsageRows(rows, { service, region, startDate, endDate, search }),
    [rows, service, region, startDate, endDate, search],
  );
  const anomalies = useMemo(
    () => filterAnomalies(allAnomalies, { service, region, startDate, endDate, search }, serviceRegions),
    [allAnomalies, service, region, startDate, endDate, search, serviceRegions],
  );

  if (loading) return <Box className="loading-state flex items-center justify-center gap-3"><CircularProgress size={28} /><Typography color="text.secondary">Loading service usage…</Typography></Box>;

  return (
    <Box className="dashboard-shell">
      <Container maxWidth={false} className="dashboard-container mx-auto w-full max-w-[1460px] px-4 py-6 pb-14 sm:px-6 sm:py-8 lg:px-10">
        <PageHeader dateRange={{ startDate, endDate }} />
        <DashboardFilters
          service={service}
          services={services}
          region={region}
          regions={regions}
          startDate={startDate}
          endDate={endDate}
          search={search}
          onServiceChange={setService}
          onRegionChange={setRegion}
          onStartDateChange={setStartDate}
          onEndDateChange={setEndDate}
          onSearchChange={setSearch}
          onClearFilters={() => { setService([]); setRegion([]); setStartDate(''); setEndDate(''); setSearch(''); }}
          recordCount={filteredRows.length}
        />
        {error && <Alert severity="error" className="mb-4">{error}</Alert>}
        {!error && (
          <>
            <Paper className="tabs-paper px-2" variant="outlined">
              <Tabs value={tab} onChange={(_event, value) => setTab(value)} aria-label="Dashboard views">
                <Tab label="Overview" />
                <Tab label={<span className="tab-label gap-2">Anomalies <span className="tab-count px-1">{anomalies.length}</span></span>} />
              </Tabs>
            </Paper>
            <Box className="mt-4">
              {tab === 0 ? <OverviewTab rows={filteredRows} anomalies={anomalies} onOpenFindings={(serviceKey) => { setService([serviceKey]); setTab(1); }} /> : <Suspense fallback={<Box className="loading-state flex items-center justify-center gap-3"><CircularProgress size={22} /></Box>}><AnomaliesTab anomalies={anomalies} /></Suspense>}
            </Box>
          </>
        )}
      </Container>
    </Box>
  );
}








