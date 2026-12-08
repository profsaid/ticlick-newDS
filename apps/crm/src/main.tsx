import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@ticlick/ds/styles/index.css';
import { App } from '@crm/app/App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
