import { useMemo } from 'react';
import { SideProfile } from '@/components/organisms/SideProfile';
import { participantCards, type ParticipantCardsData } from '@/components/organisms/SideProfile/sections';
import type { ExitRecord, ProgramStatus } from '@/components/molecules/ParticipantStatusTag';
import { useResource, type ResourceKey } from '@crm/data';

/** `ce-profiles__<program>` (`packages/mocks/scripts/extract-ce-profiles.py`): header fields and card data of every participant of a Cultural Exchange program. */
interface ProfilesFile {
  program: string;
  rows: Record<string, { h: { name: string; code: string; email: string; phone: string; assigned: string; partner: string; program: string; stage: string; pstat: string; exit: ExitRecord | null; arch: boolean; wreq: unknown }; c: ParticipantCardsData }>;
}
export const slugOf = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** The participant side panel (`pvHtml`, kind `pax`) of a Cultural Exchange record: header, the twelve cards, Previous / Next over `ids`, Close. */
export function ParticipantPeek({ program, id, ids, onChange, onClose }: { program: string; id: string; ids: string[]; onChange: (id: string) => void; onClose: () => void }) {
  const file = useResource(`ce-profiles__${slugOf(program)}` as ResourceKey);
  const rec = (file.data as unknown as ProfilesFile | undefined)?.rows[id];
  const cards = useMemo(() => (rec ? participantCards(rec.c) : []), [rec]);
  if (!rec) return null;
  const h = rec.h;
  const i = Math.max(0, ids.indexOf(id));
  return (
    <SideProfile kind="participant" name={h.name} code={h.code} email={h.email} phone={h.phone} assigned={h.assigned || null} partner={h.partner}
      status={h.pstat as ProgramStatus} exit={h.exit} archived={h.arch} withdrawalRequested={!!h.wreq}
      participant={{ program: h.program, stage: h.stage }} position={i + 1} total={ids.length} cards={cards}
      onNav={(d) => { const n = ids[i + d]; if (n) onChange(n); }} onClose={onClose}
      onOpenFull={() => { window.location.hash = `#profile/${id}`; }} />
  );
}
