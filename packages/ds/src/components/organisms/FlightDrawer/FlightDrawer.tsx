import { useState } from 'react';
import { Icon } from '@/components/atoms/Icon';
import { Card } from '@/components/molecules/Card';
import { FLIGHT_DEF } from '@/components/molecules/FlightCell';
import type { Flight, FlightKind } from '@/components/molecules/FlightCell';
import { UaField, UaGrid, UaInput, UaNote } from '@/components/organisms/AddPaymentDrawer';
import { DrawerDialog } from '@/components/organisms/DrawerDialog';

export interface FlightDrawerProps {
  /** Which flight: "Arrival Flight" (Destination Flight card) or "Return Flight" (Return Home Flight card). */
  kind: FlightKind;
  /** Participant's full name, shown in the note at the top. */
  name: string;
  /** The flight at the start. Empty fields for a flight that is not added yet. */
  values?: Flight;
  /** Error under the date at the start (stories: Confirm pressed with the date empty). Default none. */
  error?: string;
  /** Confirm pressed and valid. `null` = every field empty, the flight is removed. */
  onSave?: (flight: Flight | null) => void;
  /** Cancel, close (x), Esc, backdrop. */
  onClose?: () => void;
  open?: boolean;
  motion?: 'auto' | 'none';
  inline?: boolean;
  inlineHeight?: number;
}

/**
 * Prototype `flDlg(r, w)` (7 Dec) — the flight drawer opened by `FlightCell`: title "Arrival Flight" / "Return Flight", the participant's name in a note,
 * one card with the flight-info icon in a 44 px primary-100 circle, its title and sub-title, and the fields Flight Number, Arrival / Return Airport, Arrival / Return Date * and Arrival / Return Time.
 * The date is required as soon as any other field is filled ("Enter the arrival date" / "Enter the return date"). Cancel / Confirm. Built on `DrawerDialog`.
 */
export function FlightDrawer({ kind, name, values, error = '', onSave, onClose, open, motion, inline, inlineHeight }: FlightDrawerProps) {
  const D = FLIGHT_DEF[kind];
  const [st, setSt] = useState({ no: values?.no ?? '', air: values?.air ?? '', date: values?.date ?? '', time: values?.time ?? '' });
  const [err, setErr] = useState(error);
  const set = (k: keyof typeof st, v: string) => setSt((s) => ({ ...s, [k]: v }));
  const confirm = () => {
    const f = { no: st.no.trim(), air: st.air.trim(), date: st.date, time: st.time };
    if (!f.date && (f.no || f.air || f.time)) { setErr(`Enter the ${D.date.toLowerCase()}`); return; }
    setErr('');
    onSave?.(f.date ? f : null);
  };
  return (
    <DrawerDialog
      title={D.label}
      open={open}
      motion={motion}
      inline={inline}
      inlineHeight={inlineHeight}
      onClose={onClose}
      autoFocus={false}
      actions={[{ label: 'Cancel', onClick: onClose }, { label: 'Confirm', variant: 'primary', onClick: confirm }]}
    >
      <div className="flex flex-col gap-4">
        <UaNote>{name}</UaNote>
        <Card className="!rounded-xl p-4 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <span className="w-11 h-11 rounded-full bg-primary-100 inline-flex items-center justify-center text-primary-1000 shrink-0"><Icon name="tc:flight-info" size={22} /></span>
            <span className="min-w-0"><span className="block text-base font-medium text-grey-1000">{D.title}</span><span className="block text-sm text-grey-600">{D.sub}</span></span>
          </div>
          <UaField label={<span>Flight Number</span>}>
            <UaInput type="text" value={st.no} data-uf="flno" placeholder="e.g. TK 1234" maxLength={12} onChange={(e) => set('no', e.target.value)} />
          </UaField>
          <UaField label={<span>{D.air}</span>}>
            <UaInput type="text" value={st.air} data-uf="flair" placeholder="Airport name or code" maxLength={80} onChange={(e) => set('air', e.target.value)} />
          </UaField>
          <UaGrid>
            <UaField label={<span>{D.date} <span className="text-red-600" aria-hidden="true">*</span></span>}>
              <UaInput type="date" value={st.date} data-uf="fldate" aria-required="true" aria-invalid={err ? true : undefined} onChange={(e) => { set('date', e.target.value); setErr(''); }} />
            </UaField>
            <UaField label={<span>{D.time}</span>}>
              <UaInput type="time" value={st.time} data-uf="fltime" onChange={(e) => set('time', e.target.value)} />
            </UaField>
          </UaGrid>
          {err ? <div className="text-xs text-red-600 -mt-2" role="alert">{err}</div> : null}
        </Card>
      </div>
    </DrawerDialog>
  );
}
