import React from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);

/**
 * Calculates the number of milliseconds in twenty-four hours.
 * @returns {number} The number of milliseconds in twenty-four hours.
 */
const twentyFourHoursInMs = 1000 * 60 * 60 * 24;


/**
 * Creates a new instance of QueryClient with default options for queries.
 * @param {Object} options - The options for the QueryClient instance.
 * @param {Object} options.defaultOptions - The default options for queries.
 * @param {boolean} options.defaultOptions.queries.refetchOnWindowFocus
 *  - Whether to refetch queries when the window regains focus.
 * @param {boolean} options.defaultOptions.queries.refetchOnMount - Whether to refetch queries when the component mounts.
 * @param {boolean} options.defaultOptions.queries.refetchOnReconnect - Whether to refetch queries when the network reconnects.
 * @param {boolean} options.defaultOptions.queries.retry - Whether to retry failed queries.
 *
 */
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false,
      retry: false,
      staleTime: twentyFourHoursInMs,
    },
  },
});

root.render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </React.StrictMode>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
