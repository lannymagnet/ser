import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#176b5b', dark: '#105246', light: '#e7f2ef' },
    secondary: { main: '#697586' },
    warning: { main: '#bf7a16', light: '#fff4df' },
    error: { main: '#bf5148', light: '#fff0ee' },
    success: { main: '#278266', light: '#e7f5ef' },
    background: { default: '#f5f7f8', paper: '#ffffff' },
    text: { primary: '#19242e', secondary: '#66727e' },
    divider: '#e7ebee',
  },
  typography: {
    fontFamily: 'Inter, "Segoe UI", Roboto, sans-serif',
    h4: { fontSize: '2rem', fontWeight: 720, letterSpacing: '-0.045em' },
    h6: { fontSize: '1.05rem', fontWeight: 680, letterSpacing: '-0.02em' },
    subtitle1: { fontSize: '0.95rem', lineHeight: 1.55 },
    button: { textTransform: 'none', fontWeight: 650 },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiCard: { styleOverrides: { root: { border: '1px solid #e7ebee', boxShadow: '0 1px 2px rgba(20, 35, 45, .025)' } } },
    MuiButton: { styleOverrides: { root: { borderRadius: 9 } } },
    MuiTab: { styleOverrides: { root: { minHeight: 46, textTransform: 'none', fontWeight: 650 } } },
    MuiTableCell: { styleOverrides: { head: { color: '#74808b', fontSize: 11, fontWeight: 700, letterSpacing: '.07em', textTransform: 'uppercase' } } },
  },
});

export default theme;
