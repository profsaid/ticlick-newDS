import type { Meta, StoryObj } from '@storybook/react';
import {
  BankCard, BankCountry, BankList, BankSectionHead, BankMessage, BankSkeleton, BankActivityLog, BankField, BankInput, BankSelect, BankFold, BankPortalRow, BankNote, BankCountryNote,
  BankLabelRow, BankLogoField, BankWarning, BankError, BankHelp, BankAddButton,
} from './BankInfo';

const meta = { title: 'Organisms/BankInfo', parameters: { layout: 'padded' } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const account = (open?: boolean) => (
  <BankCard
    id="BK1" name="National Bank of Egypt – EGP" bank="National Bank of Egypt" isDefault open={open} portal canEdit
    brief={[{ label: 'Currency', value: 'EGP' }, { label: 'Bank country', value: <BankCountry code="EG" name="Egypt" /> }, { label: 'IBAN', value: <span aria-label="ending in 0002">•••• 0002</span>, className: 'tnum truncate' }]}
    details={[
      { title: 'Financial Details', cells: [{ label: 'Bank country', value: <BankCountry code="EG" name="Egypt" />, className: 'bk-wrap' }, { label: 'Bank Name', value: 'National Bank of Egypt', className: 'bk-wrap' }, { label: 'Beneficiary Name', value: 'Fawry', className: 'bk-wrap' }, { label: 'Currency', value: 'EGP', className: 'bk-wrap' }, { label: 'Account Number', value: '000263180002', className: 'bk-wrap tnum' }, { label: 'Routing Number/IBAN', value: 'EG380019000500000000263180002', className: 'bk-wrap tnum' }, { label: 'SWIFT', value: 'NBEGEGCX', className: 'bk-wrap' }] },
      { title: 'Bank Address', cells: [{ label: 'Address 1', value: '1187 Corniche El Nil', className: 'bk-wrap' }, { label: 'City', value: 'Cairo', className: 'bk-wrap' }, { label: 'State/Province', value: 'Cairo', className: 'bk-wrap' }, { label: 'ZIP/Postal Code', value: '11221', className: 'bk-wrap tnum' }] },
    ]}
  />
);
const wallet = (open?: boolean) => (
  <BankCard
    id="WL1" wallet name="Fawra" isDefault open={open} portal={false} canEdit
    brief={[{ label: 'Recipient Name', value: 'Fawry', className: 'truncate' }, { label: 'Recipient’s number / ID', value: <span aria-label="ending in 0000">•••• 0000</span>, className: 'tnum truncate' }]}
    details={[{ cells: [{ label: 'Recipient Name', value: 'Fawry', className: 'bk-wrap' }, { label: 'Recipient’s number / ID', value: '01000000000', className: 'bk-wrap tnum' }] }]}
  />
);

/** A bank account card, closed. */
export const Card: Story = { render: () => <div className="max-w-[560px]">{account()}</div> };
/** The card opened in place: details, the Edit button and the Student Portal line. */
export const CardOpen: Story = { render: () => <div className="max-w-[560px]">{account(true)}</div> };
/** An e-wallet card (tile and title centred, two cells). */
export const WalletCard: Story = { render: () => <div className="max-w-[560px]">{wallet()}</div> };
/** Chips and the Add button, then "n of 10", the hint and the cards in two columns. */
export const List: Story = { render: () => <><BankSectionHead wallet={false} counts={{ bank: 2, wallet: 1 }} onTab={() => {}} onAdd={() => {}} /><BankList count={2} max={10} hint="Invoices, payment requests and exports use the default account.">{[account(), wallet()]}</BankList></> };
/** Empty state of a section. */
export const Empty: Story = { render: () => <BankMessage icon="vx:bank" title="No bank accounts yet" action={<BankAddButton className="mt-2">Add bank account</BankAddButton>}>Add the account you want to be paid into. The first one becomes the default.</BankMessage> };
/** Error state. */
export const Error: Story = { render: () => <BankMessage icon="v:info" error title="Couldn’t load bank accounts" action={<button type="button" className="btn btn-p h-10 px-4 mt-2">Try again</button>}>Check your connection and try again.</BankMessage> };
/** No access. */
export const NoAccess: Story = { render: () => <BankMessage icon="v:info" title="You don’t have access to bank info">Ask an admin to change your role permissions.</BankMessage> };
/** Loading. */
export const Loading: Story = { render: () => <BankSkeleton /> };
/** Parts of the add / edit form: select, input with an error, a duplicate warning, a fold, the Student Portal row and the notes. */
export const FormParts: Story = {
  render: () => (
    <div className="flex flex-col gap-4 max-w-[400px]">
      <BankField name="cc" label="Bank country" mark="required"><BankSelect name="cc" flag="AR" value="Argentina" placeholder="Choose a country" /></BankField>
      <BankField name="bank" label="Bank Name" mark="required" under={<BankError>Enter the bank name</BankError>}><BankInput id="bk-bank" aria-invalid="true" placeholder="e.g. Banco Galicia" /></BankField>
      <BankField name="nat" label="CBU / CVU" mark="required" under={<BankWarning>Already saved as “Banco Galicia – USD”. You can still save it.</BankWarning>}><BankInput id="bk-nat" defaultValue="2850590940090418135201" /></BankField>
      <BankField name="alias" label="Alias" mark="optional" under={<BankHelp>Use the CBU for a bank account or the CVU for a digital wallet.</BankHelp>}><BankInput id="bk-alias" placeholder="e.g. NAME.BANK.DOLAR" /></BankField>
      <BankCountryNote />
      <BankPortalRow checked hint="Students see it when they pay by bank transfer." />
      <BankNote>This is your first account, so it becomes the default.</BankNote>
      <div><BankLabelRow label="Banco Galicia – USD" /><BankFold id="more" title="Optional details" summary="Account Number, Alias, CUIT / CUIL, SWIFT"><BankField name="swift" label="SWIFT" mark="optional"><BankInput id="bk-swift" placeholder="8 or 11 characters" /></BankField></BankFold></div>
    </div>
  ),
};
/** Logo field of the e-wallet form. */
export const LogoField: Story = { render: () => <div className="max-w-[400px]"><BankLogoField onFile={() => undefined} onRemove={() => undefined} /></div> };
/** Activity Logs: every change with the value before and after. */
export const ActivityLog: Story = {
  render: () => <BankActivityLog entries={[{ by: 'Saeed gamal', at: '10:00 AM', txt: 'edited Banco Galicia – USD', ch: [['Bank Name', 'Banco Galicia', 'Banco Galicia SA'], ['Alias', '', 'EMPRESA.GALICIA.USD']] }, { by: 'Saeed gamal', at: '9:41 AM', txt: 'deleted Sample Wallet', ch: [['Status', 'Active', 'Archived']] }]} />,
};
/** Activity Logs with nothing in them yet. */
export const ActivityLogEmpty: Story = { render: () => <BankActivityLog entries={[]} /> };
