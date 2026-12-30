import { createContext, lazy, Suspense, useContext, useMemo, useState, type ReactNode } from 'react';
import { PopupPreviewContext, type PopupPreviewProps } from '@crm/shared/wizard/popupPreview';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ApiContext, createMockApi, mockModeFromUrl, type TiclickApi } from '@crm/data';
import { FLAGS, flagsFromUrl, type FlagKey } from './flags';
import { sessionFromUrl, type Session } from './session';
import { can, type Permission } from './permissions';
import { TiaProvider } from '@crm/features/tia/TiaProvider';
import { PaxStatusHost } from '@crm/shared/status/paxStatus';
import { LedgerHost } from '@crm/shared/ledger/LedgerHost';
import { VisaHost } from '@crm/shared/visa/VisaHost';
import { AssignHost } from '@crm/shared/placements/AssignHost';
import { CeReviewHost } from '@crm/shared/review/CeReviewHost';
import { ToastHost } from '@crm/shared/toast/toast';
import { WithdrawalSlots } from '@crm/shared/status/WithdrawalSlots';
import { SaWithdrawalSlots } from './SaWithdrawals';

const StagePopup = lazy(() => import('@crm/features/study-abroad/tracker/preview'));
const PopupPreview = (props: PopupPreviewProps) => <Suspense fallback={null}><StagePopup {...props} /></Suspense>;

const SessionContext = createContext<Session | null>(null);
const FlagsContext = createContext<Record<FlagKey, boolean>>({ ...FLAGS });

export function newQueryClient() {
  return new QueryClient({ defaultOptions: { queries: { retry: 1, staleTime: Infinity, refetchOnWindowFocus: false } /* sample data never changes on a server: load once, keep it */ } });
}

export interface AppProvidersProps {
  children: ReactNode;
  /** Data source. Default: the mock API (mode from `?mock=`). The real API client replaces it here and nowhere else. */
  api?: TiclickApi;
  queryClient?: QueryClient;
  session?: Session;
  flags?: Record<FlagKey, boolean>;
}

/** Everything a screen needs around it: data, session (user + plan), feature flags. Used by the app, Storybook and tests. */
export function AppProviders({ children, api, queryClient, session, flags }: AppProvidersProps) {
  const [qc] = useState(() => queryClient ?? newQueryClient());
  const theApi = useMemo(() => api ?? createMockApi({ mode: mockModeFromUrl() }), [api]);
  const theSession = useMemo(() => session ?? sessionFromUrl(), [session]);
  const theFlags = useMemo(() => ({ ...FLAGS, ...flagsFromUrl(), ...flags }), [flags]);
  return (
    <QueryClientProvider client={qc}>
      <ApiContext.Provider value={theApi}>
        <SessionContext.Provider value={theSession}>
          <FlagsContext.Provider value={theFlags}><PopupPreviewContext.Provider value={PopupPreview}>{children}</PopupPreviewContext.Provider><PaxStatusHost /><LedgerHost /><VisaHost /><AssignHost /><CeReviewHost /><ToastHost /></FlagsContext.Provider>
        </SessionContext.Provider>
      </ApiContext.Provider>
    </QueryClientProvider>
  );
}

export function useSession(): Session {
  const s = useContext(SessionContext);
  if (!s) throw new Error('useSession() needs <AppProviders> above it.');
  return s;
}
export const useFlags = () => useContext(FlagsContext);
export const useFlag = (flag: FlagKey) => !!useContext(FlagsContext)[flag];
export const useCan = (permission: Permission) => can(useSession().user.role, permission);

/** Ask Tia needs the router (it navigates and reads the route), so it is mounted inside it: `app/router.tsx` wraps the routes in this. */
export function WithAskTia({ children }: { children: ReactNode }) {
  return <TiaProvider userName={useSession().user.name}><WithdrawalSlots><SaWithdrawalSlots>{children}</SaWithdrawalSlots></WithdrawalSlots></TiaProvider>;
}
