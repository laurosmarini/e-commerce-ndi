import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import * as Sentry from '@sentry/react';
import { BrowserTracing } from '@sentry/tracing';
import { datadogRum } from '@datadog/browser-rum';

Sentry.init({
  dsn: import.meta.env.VITE_SENTRY_DSN,
  integrations: [
    new BrowserTracing({
      tracePropagationTargets: ["localhost", /^\/api/],
    }),
  ],
  tracesSampleRate: 1.0,
});

datadogRum.init({
  applicationId: import.meta.env.VITE_DATADOG_APPLICATION_ID,
  clientToken: import.meta.env.VITE_DATADOG_CLIENT_TOKEN,
  site: 'datadoghq.com', // or datadoghq.eu, us5.datadoghq.com, etc.
  service:'holographic-ecommerce-frontend',
  env:'development',
  version:'1.0.0',
  sessionSampleRate:100,
  sessionReplaySampleRate:20,
  trackUserInteractions:true,
  trackResources:true,
  trackLongTasks:true,
  defaultPrivacyLevel:'mask-user-input',
});

// Simple routing logic
const getInitialTab = () => {
  const path = window.location.pathname;
  if (path === '/checkout') return 'checkout';
  if (path === '/catalog') return 'catalog';
  if (path === '/gestures') return 'gestures';
  if (path === '/wasm') return 'wasm';
  if (path === '/physics') return 'physics';
  return 'home';
};

// Update URL when tab changes
const updateURL = (tab: string) => {
  const path = tab === 'home' ? '/' : `/${tab}`;
  window.history.pushState({}, '', path);
};

// Listen for browser back/forward
window.addEventListener('popstate', () => {
  // This will be handled by the App component
});

// Export the updateURL function so App can use it
(window as any).updateURL = updateURL;

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Sentry.ErrorBoundary fallback={<p>An error has occurred</p>}>
      <App initialTab={getInitialTab()} />
    </Sentry.ErrorBoundary>
  </React.StrictMode>,
)
