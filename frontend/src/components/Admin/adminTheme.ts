import { createTheme } from '@mui/material/styles';
import type { PaletteMode } from '@mui/material';

export const SIDEBAR_WIDTH = 264;
export const SIDEBAR_COLLAPSED_WIDTH = 76;
export const TOPBAR_HEIGHT = 68;

// Les cartes de l'admin restent sur fond clair dans les deux modes : le contenu garde donc un texte foncé.
export const createAdminTheme = (mode: PaletteMode) =>
  createTheme({
    palette: {
      mode: 'light',
      primary: { main: mode === 'light' ? '#2f5bea' : '#6c3ce0' },
      secondary: { main: '#b5179e' },
      success: { main: '#1fa971' },
      warning: { main: '#f5a524' },
      error: { main: '#e5484d' },
      text: { primary: '#1b2559', secondary: '#5f6b8a' },
      background: { default: 'rgba(255, 255, 255, 0)', paper: '#ffffff' },
      divider: 'rgba(27, 37, 89, 0.08)',
    },
    shape: { borderRadius: 14 },
    typography: {
      fontFamily: 'var(--font-geist-sans), Arial, Helvetica, sans-serif',
      button: { textTransform: 'none', fontWeight: 600 },
      h4: { fontWeight: 700 },
      h5: { fontWeight: 700 },
      h6: { fontWeight: 700 },
    },
    components: {
      MuiPaper: {
        styleOverrides: {
          root: { backgroundImage: 'none' },
          rounded: { boxShadow: '0 4px 24px rgba(27, 37, 89, 0.06)' },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: { boxShadow: '0 4px 24px rgba(27, 37, 89, 0.06)', border: '1px solid rgba(27, 37, 89, 0.05)' },
        },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: { root: { borderRadius: 10, paddingInline: 18 } },
      },
      MuiChip: { styleOverrides: { root: { fontWeight: 600 } } },
      MuiTableCell: {
        styleOverrides: {
          head: { fontWeight: 700, color: '#5f6b8a', backgroundColor: '#f6f8ff', whiteSpace: 'nowrap' },
        },
      },
      MuiTableRow: {
        styleOverrides: { root: { '&:last-child td': { borderBottom: 0 } } },
      },
      MuiDialog: { styleOverrides: { paper: { borderRadius: 20 } } },
      MuiTab: { styleOverrides: { root: { textTransform: 'none', fontWeight: 600 } } },
    },
  });
