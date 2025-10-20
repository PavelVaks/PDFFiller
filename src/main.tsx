import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { dbManager } from './lib/indexedDB';

dbManager.initialize().then(() => {
  console.log('IndexedDB initialized successfully');

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}).catch((error) => {
  console.error('Failed to initialize IndexedDB:', error);
});
