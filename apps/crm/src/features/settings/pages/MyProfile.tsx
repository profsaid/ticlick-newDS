// Page `MyProfile` — one component per state; ../routes.ts says which one each route renders.
import { BankProfilePage } from '@crm/shared/bank-info/BankProfilePage';
import { ME } from '@crm/shared/bank-info/store';

const TABS = ['Personal Info', 'Employment Info', 'Bank Info', 'Documents', 'Tasks', 'Activity Logs'];

/** `#my-profile` — account menu › My Profile: Bank Info tab (opens on it), Activity Logs; the other tabs are not designed yet. */
export const Default = () => <BankProfilePage route="my-profile" title="My Profile" icon="vx:profile" owner="me" tabs={TABS} bankTab="Bank Info" name={ME} sub="saeed@agency.example" back="settings" />;
