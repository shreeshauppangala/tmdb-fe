import { useMemo } from 'react';
import { CssBaseline, ThemeProvider, useMediaQuery } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Link as RouterLink, Route, Routes, useLocation } from 'react-router-dom';

import { Details, Home, NotFoundPage } from 'Views';

import { createAppTheme } from './theme';

const TWENTY_FOUR_HOURS_MS = 1000 * 60 * 60 * 24;

const createDefaultQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        refetchOnWindowFocus: false,
        refetchOnMount: false,
        refetchOnReconnect: false,
        retry: false,
        staleTime: TWENTY_FOUR_HOURS_MS,
      },
    },
  });

const defaultQueryClient = createDefaultQueryClient();

interface AppProps {
  queryClient?: QueryClient;
}

const AppShell = () => {
  const location = useLocation();
  const isHome = location.pathname === '/';

  return (
    <>
      <a href='#main-content' className='skip-link visually-hidden'>
        Skip to main content
      </a>
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 1100,
          borderBottom: '1px solid var(--border-subtle)',
          backgroundColor: 'color-mix(in oklab, var(--surface-card) 82%, transparent)',
          backdropFilter: 'blur(14px)',
          WebkitBackdropFilter: 'blur(14px)',
        }}
      >
        <div
          style={{
            width: '100%',
            padding: '0.75rem clamp(1rem, 2.5vw, 2.5rem)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
          }}
        >
          <RouterLink
            to='/'
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.625rem',
              textDecoration: 'none',
              color: 'var(--text-primary)',
              fontWeight: 800,
              fontSize: '1.1rem',
              letterSpacing: '-0.02em',
            }}
          >
            <span
              aria-hidden='true'
              style={{
                display: 'inline-grid',
                placeItems: 'center',
                width: 34,
                height: 34,
                borderRadius: 10,
                background: 'linear-gradient(135deg, #0284c7, #38bdf8)',
                color: '#ffffff',
                fontSize: '0.85rem',
                fontWeight: 800,
                boxShadow: '0 4px 12px rgba(56, 189, 248, 0.3)',
              }}
            >
              TM
            </span>
            <span>TMDB Discovery</span>
          </RouterLink>

          <nav
            aria-label='Primary'
            style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}
          >
            {isHome ? (
              <>
                <a
                  href='#trending-movies'
                  style={{
                    color: 'var(--text-muted)',
                    textDecoration: 'none',
                    fontSize: '0.9rem',
                    fontWeight: 600,
                  }}
                >
                  Movies
                </a>
                <a
                  href='#trending-tv'
                  style={{
                    color: 'var(--text-muted)',
                    textDecoration: 'none',
                    fontSize: '0.9rem',
                    fontWeight: 600,
                  }}
                >
                  TV Shows
                </a>
              </>
            ) : (
              <RouterLink
                to='/'
                style={{
                  color: 'var(--text-primary)',
                  textDecoration: 'none',
                  fontSize: '0.9rem',
                  fontWeight: 600,
                }}
              >
                Explore
              </RouterLink>
            )}
          </nav>
        </div>
      </header>
      <main id='main-content' tabIndex={-1}>
        <Routes>
          <Route path='/' element={<Home />} />
          <Route path='/:type/:id' element={<Details />} />
          <Route path='*' element={<NotFoundPage />} />
        </Routes>
      </main>
    </>
  );
};

const App = ({ queryClient = defaultQueryClient }: AppProps) => {
  const prefersDarkMode = useMediaQuery('(prefers-color-scheme: dark)');
  const theme = useMemo(() => createAppTheme(prefersDarkMode), [prefersDarkMode]);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <BrowserRouter>
          <AppShell />
        </BrowserRouter>
      </ThemeProvider>
    </QueryClientProvider>
  );
};

export default App;
