import { Button, Checkbox, FormControl, InputLabel, ListItemText, MenuItem, OutlinedInput, Select, Stack, TextField, Typography } from '@mui/material';
import RestartAltRoundedIcon from '@mui/icons-material/RestartAltRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';

function MultiFilter({ id, label, options, selected, onChange, allLabel, className }) {
  const handleChange = (event) => {
    const value = event.target.value;
    onChange(value.includes('__all__') ? [] : value);
  };
  const renderValue = (value) => {
    if (!value.length) return allLabel;
    if (value.length === 1) return value[0];
    return `${value.length} selected`;
  };

  return (
    <FormControl size="small" className={className}>
      <InputLabel id={`${id}-label`} shrink>{label}</InputLabel>
      <Select multiple displayEmpty labelId={`${id}-label`} label={label} value={selected} onChange={handleChange} input={<OutlinedInput label={label} />} renderValue={renderValue} MenuProps={{ anchorOrigin: { vertical: 'bottom', horizontal: 'left' }, transformOrigin: { vertical: 'top', horizontal: 'left' }, slotProps: { paper: { className: 'filter-menu-paper', sx: { maxHeight: 'min(50vh, 17rem)', overflowY: 'auto' } }, list: { className: 'filter-menu-list', sx: { maxHeight: 'min(50vh, 17rem)', overflowY: 'auto' } } } }}>
        <MenuItem value="__all__"><Checkbox size="small" checked={selected.length === 0} /><ListItemText primary={allLabel} /></MenuItem>
        {options.map((option) => <MenuItem key={option} value={option}><Checkbox size="small" checked={selected.length === 0 || selected.includes(option)} /><ListItemText primary={option} /></MenuItem>)}
      </Select>
    </FormControl>
  );
}

export default function DashboardFilters({ service, services, region, regions, startDate, endDate, search, onServiceChange, onRegionChange, onStartDateChange, onEndDateChange, onSearchChange, onClearFilters, recordCount }) {
  const hasFilters = service.length > 0 || region.length > 0 || Boolean(startDate || endDate || search.trim());
  return (
    <Stack className="filters-bar mb-4 grid gap-2 p-3">
      <MultiFilter id="service" label="Service" options={services} selected={service} onChange={onServiceChange} allLabel="All services" className={`service-select ${service.length ? 'filter-active' : ''}`} />
      <MultiFilter id="region" label="Region" options={regions} selected={region} onChange={onRegionChange} allLabel="All regions" className={`region-select ${region.length ? 'filter-active' : ''}`} />
      <FormControl size="small" className={`date-filter ${startDate ? 'filter-active' : ''}`}><InputLabel htmlFor="from-date" shrink>From</InputLabel><OutlinedInput id="from-date" label="From" type="date" value={startDate} onChange={(event) => onStartDateChange(event.target.value)} notched /></FormControl>
      <FormControl size="small" className={`date-filter ${endDate ? 'filter-active' : ''}`}><InputLabel htmlFor="to-date" shrink>To</InputLabel><OutlinedInput id="to-date" label="To" type="date" value={endDate} onChange={(event) => onEndDateChange(event.target.value)} notched /></FormControl>
      <TextField size="small" value={search} onChange={(event) => onSearchChange(event.target.value)} placeholder="Search services or findings" aria-label="Search services or findings" InputProps={{ startAdornment: <SearchRoundedIcon color="action" fontSize="small" className="mr-2" /> }} className={`search-filter ${search.trim() ? 'filter-active' : ''}`} />
      <Typography className="record-count">{recordCount} source {recordCount === 1 ? 'record' : 'records'}</Typography>
      <Button className="clear-filters" size="small" variant="outlined" startIcon={<RestartAltRoundedIcon />} onClick={onClearFilters} disabled={!hasFilters}>Clear filters</Button>
    </Stack>
  );
}

