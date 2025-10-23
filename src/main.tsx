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

// Wait for DB initialization with a timeout
Promise.race([
  dbManager.initialize().then(() => {
    console.log('IndexedDB initialized successfully');
  }),
  new Promise((resolve) => setTimeout(resolve, 2000)) // 2 second timeout
])
  .catch((error) => {
    console.error('Failed to initialize IndexedDB:', error);
  })
  .finally(() => {
    renderApp();
  });
