import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@ticlick/ds/styles/index.css';
import { App } from '@crm/app/App';
import { installSfx } from '@crm/shared/sfx/sfx';
import { installDateTimeFields, installPlaceholders } from '@/utils/dateTimeFields-index';
import { toast } from '@crm/shared/toast/toast';

installSfx();
/* 16 Dec (prototype): every date / time field opens the design-system picker, every text field has a placeholder */
installDateTimeFields((t) => toast(t));
installPlaceholders();

/* A deploy replaced the files while this tab was open: a lazy page's file is gone. Reload once to get the new build (Vite `vite:preloadError`). */
window.addEventListener('vite:preloadError', (e) => {
  try {
    const k = 'ticlick.reloadedFor';
    if (sessionStorage.getItem(k) === location.href) return;
    sessionStorage.setItem(k, location.href);
    e.preventDefault();
    location.reload();
  } catch { /* storage blocked */ }
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
