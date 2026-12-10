import { createTheme } from '@mui/material';

export const createAppTheme = (prefersDarkMode: boolean) =>
  createTheme({
    palette: {
      mode: prefersDarkMode ? 'dark' : 'light',
      primary: {
        main: prefersDarkMode ? '#38bdf8' : '#0369a1',
      },
      secondary: {
        main: prefersDarkMode ? '#f59e0b' : '#b45309',
      },
      background: {
        default: prefersDarkMode ? '#0b0f19' : '#f8fafc',
        paper: prefersDarkMode ? '#141b2d' : '#ffffff',
      },
      text: {
        primary: prefersDarkMode ? '#f1f5f9' : '#0f172a',
        secondary: prefersDarkMode ? '#cbd5e1' : '#475569',
      },
    },
    shape: {
      borderRadius: 12,
    },
    typography: {
      fontFamily:
        "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', sans-serif",
      h1: {
        fontWeight: 800,
        letterSpacing: '-0.02em',
      },
      h2: {
        fontWeight: 700,
        letterSpacing: '-0.015em',
      },
    },
  });
