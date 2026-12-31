import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router-dom';
/** The docs show the portal inside a frame, so its address is kept in memory. */
export const DocsRouter = ({ children }: { children: ReactNode }) => <MemoryRouter initialEntries={['/levntura-eg/' + (new URLSearchParams(location.search).get('route') || 'home')]}>{children}</MemoryRouter>;
