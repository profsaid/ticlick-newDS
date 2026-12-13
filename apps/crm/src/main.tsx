import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@ticlick/ds/styles/index.css';
import { App } from '@crm/app/App';
import { installSfx } from '@crm/shared/sfx/sfx';

installSfx();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
