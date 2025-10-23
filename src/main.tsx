import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { dbManager } from './lib/indexedDB';

// Initialize the database and render the app
const renderApp = () => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
};

// Initialize database before rendering the app
console.log('[Main] Starting database initialization...');
dbManager.initialize()
  .then(() => {
    console.log('[Main] IndexedDB initialized successfully');
    console.log('[Main] Database is initialized:', dbManager.isInitialized());
    renderApp();
  })
  .catch((error) => {
    console.error('[Main] Failed to initialize IndexedDB:', error);
    // Show error message to user
    const root = document.getElementById('root');
    if (root) {
      root.innerHTML = `
        <div style="display: flex; align-items: center; justify-content: center; min-height: 100vh; background-color: #f9fafb; font-family: system-ui, -apple-system, sans-serif;">
          <div style="text-align: center; padding: 2rem;">
            <h1 style="color: #dc2626; font-size: 1.5rem; font-weight: bold; margin-bottom: 1rem;">Failed to Initialize Database</h1>
            <p style="color: #6b7280; margin-bottom: 1rem;">${error instanceof Error ? error.message : 'An unknown error occurred'}</p>
            <button onclick="location.reload()" style="background-color: #2563eb; color: white; padding: 0.5rem 1rem; border-radius: 0.375rem; border: none; cursor: pointer; font-size: 1rem;">
              Retry
            </button>
          </div>
        </div>
      `;
    }
  });
