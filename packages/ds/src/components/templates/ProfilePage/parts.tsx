/** Profile header and info pieces shared by the Lead, Participant and Student profile pages (prototype `profileHeader` / `infoGrid`). */
import type { ReactNode } from 'react';
import { Avatar } from '@/components/atoms/Avatar';
import { Icon } from '@/components/atoms/Icon';

/** Channel button of the profile header (`profChan`). */
export const ChannelBtn = ({ label, children }: { label: string; children: ReactNode }) => (
  <button type="button" className="w-10 h-10 rounded-xl border border-primary-200 bg-white flex items-center justify-center hover:bg-primary-50" aria-label={label}>{children}</button>
);
const Skype = () => (
  <svg width="24" height="24" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="var(--raw-00aff0)" /><text x="12" y="17" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--c-white)" fontFamily="Poppins">S</text></svg>
);
const WhatsApp = () => (
  <svg width="24" height="24" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="var(--raw-25d366)" /><path d="M8 8.5c0 4 3.5 7.5 7.5 7.5l1-1.6-2-1-1 .8c-1-.4-2-1.4-2.4-2.4l.8-1-1-2Z" fill="var(--c-white)" /></svg>
);
/** Channel buttons + kebab (right end of the header); `lead` slot goes before the divider. */
export const ChannelActions = ({ skype, lead, end }: { skype?: boolean; lead?: ReactNode; end?: ReactNode }) => (
  <>
    {lead}
    <span className="w-px h-10 bg-primary-200" />
    {skype ? <ChannelBtn label="Skype"><Skype /></ChannelBtn> : null}
    <ChannelBtn label="WhatsApp"><WhatsApp /></ChannelBtn>
    <ChannelBtn label="Email"><Icon name="v:mail" size={24} color="var(--raw-fdba3b)" strokeWidth={2} /></ChannelBtn>
    <ChannelBtn label="Call"><Icon name="v:phone" size={24} color="var(--c-green-500)" strokeWidth={2} /></ChannelBtn>
    {end}
    <button type="button" className="w-10 h-10 rounded-xl border border-primary-200 bg-white flex items-center justify-center hover:bg-primary-50" aria-haspopup="menu" aria-expanded="false" aria-label="More"><Icon name="v:kebab" size={20} /></button>
  </>
);
export const AddLabel = () => (
  <div className="h-10 flex items-center gap-1 p-1 rounded-xl border border-primary-200 bg-white">
    <button type="button" className="w-8 h-8 rounded-lg hover:bg-primary-50 inline-flex items-center justify-center text-grey-800" aria-label="Add label"><Icon name="v:plus" size={16} /></button>
  </div>
);
export const InfoGrid = ({ items, last }: { items: [string, string, ReactNode][]; last?: ReactNode }) => (
  <div className="grid grid-cols-4 mt-3 rounded-xl border border-primary-200">
    {items.map(([i, l, v], k) => (
      <div key={l} className={`p-4 flex items-center gap-3 ${k === 3 ? 'justify-between' : ''}`}>
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-10 h-10 rounded-xl bg-grey-100 text-grey-500 flex items-center justify-center shrink-0"><Icon name={i} size={20} color="currentColor" /></span>
          <div className="leading-tight min-w-0 text-sm"><div className="text-grey-600 whitespace-nowrap">{l}</div><div className="font-medium text-grey-900 truncate">{v}</div></div>
        </div>
        {k === 3 ? last : null}
      </div>
    ))}
  </div>
);
export const Assignee = ({ name }: { name: string }) => <span className="inline-flex items-center gap-1.5 max-w-full align-bottom"><Avatar name={name} size={20} /><span className="truncate">{name}</span></span>;
export const Initials = ({ text, badge }: { text: string; badge?: boolean }) => (
  <div className="relative shrink-0">
    <span className="w-16 h-16 rounded-full bg-primary-100 text-primary-1000 text-xl font-semibold flex items-center justify-center">{text}</span>
    {badge ? <span className="absolute -bottom-0.5 left-1.5 w-5 h-5 rounded-full bg-white border border-primary-200 flex items-center justify-center text-primary-1000"><Icon name="v:user" size={11} color="var(--c-primary-1000)" strokeWidth={2} /></span> : null}
  </div>
);
export const AssignedTo = ({ name }: { name: string }) => (
  <span className="ml-auto text-xs text-grey-600">Assigned to <span className="inline-flex items-center gap-1.5 align-middle"><Avatar name={name} size={20} /><b className="font-semibold text-grey-900">{name}</b></span></span>
);
