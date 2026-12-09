import { useMemo } from 'react';
import { SideProfile } from '@/components/organisms/SideProfile';
import { leadCards, type LeadCardsData } from '@/components/organisms/SideProfile/sections';
import { useResource, type ResourceKey } from '@crm/data';

/** `lead-profiles` (`packages/mocks/scripts/extract-lead-profiles.py`): header fields and card data of every Leads row (`L…`) and Follow-ups row (`FU…`). */
interface ProfilesFile {
  rows: Record<string, { h: { name: string; code: string; email: string; phone: string; assigned: string; source: string; status: string; rank: string }; c: LeadCardsData }>;
}

/** The lead side panel (`pvHtml`, kind `lead`) of a Leads or Follow-ups row: header with Status • Rank, the eight cards, Previous / Next over `ids`, Close, Open full profile. */
export function LeadPeek({ id, ids, onChange, onClose }: { id: string; ids: string[]; onChange: (id: string) => void; onClose: () => void }) {
  const file = useResource('lead-profiles' as ResourceKey);
  const rec = (file.data as unknown as ProfilesFile | undefined)?.rows[id];
  const cards = useMemo(() => (rec ? leadCards(rec.c) : []), [rec]);
  if (!rec) return null;
  const h = rec.h;
  const i = Math.max(0, ids.indexOf(id));
  return (
    <SideProfile kind="lead" name={h.name} code={h.code} email={h.email} phone={h.phone} assigned={h.assigned || null} source={h.source}
      lead={{ status: h.status, rank: h.rank }} enrolledPrograms={rec.c.enrolledIn.length}
      position={i + 1} total={ids.length} cards={cards}
      onNav={(d) => { const n = ids[i + d]; if (n) onChange(n); }} onClose={onClose}
      onOpenFull={() => { window.location.hash = `#lead/${encodeURIComponent(id)}`; }} />
  );
}
