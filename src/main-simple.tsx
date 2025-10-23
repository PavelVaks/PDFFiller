import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';

console.log('[main-simple.tsx] Starting simple test...');

function SimpleApp() {
  return (
    <div style={{ padding: '50px', fontFamily: 'Arial' }}>
      <h1 style={{ color: 'blue', fontSize: '36px' }}>Simple Test App</h1>
      <p style={{ fontSize: '18px' }}>If you can see this, React is working!</p>
      <button 
        onClick={() => alert('Button clicked!')}
        style={{ 
          padding: '10px 20px', 
          fontSize: '16px', 
          backgroundColor: '#4CAF50', 
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer'
        }}
      >
        Click Me
      </button>
    </div>
  );
}

const rootElement = document.getElementById('root');
console.log('[main-simple.tsx] Root element:', rootElement);

if (rootElement) {
  console.log('[main-simple.tsx] Rendering app...');
  createRoot(rootElement).render(
    <StrictMode>
      <SimpleApp />
    </StrictMode>
  );
  console.log('[main-simple.tsx] App rendered!');
} else {
  console.error('[main-simple.tsx] Root element not found!');
}
