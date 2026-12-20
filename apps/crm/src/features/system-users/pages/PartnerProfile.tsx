// Page `PartnerProfile` — one component per state; ../routes.ts says which one each route renders.
import { BankProfilePage } from '@crm/shared/bank-info/BankProfilePage';
import { PARTNERS } from '@crm/shared/bank-info/store';

const TABS = ['Financial Details', 'Activity Logs'];
const page = (id: string, remember = true) => {
  const p = PARTNERS[id];
  return <BankProfilePage route={`partner/${id}`} title={`${p.t} profile`} owner={id} tabs={TABS} bankTab="Financial Details" name={p.n} sub={p.e} badge={p.t} back="system-users" remember={remember} />;
};

/** `#partner/travel-gates` — System Users › Partners › Travel Gates: Financial Details (bank accounts and e-wallets) and Activity Logs. */
export const TravelGates = () => page('travel-gates');
/** `#partner/microsoft` — a partner with no bank accounts yet. */
export const Microsoft = () => page('microsoft');
/** `#partner/nile-edu` — a Sub-agent. */
export const NileEdu = () => page('nile-edu');
