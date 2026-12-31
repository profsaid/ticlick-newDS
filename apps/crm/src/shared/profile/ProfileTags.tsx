import { useQueryClient } from '@tanstack/react-query';
import { ProgramTags } from '@/components/molecules/ProgramTags';
import { useApi, useResource, resourceKey, type ResourceKey } from '@crm/data';
import { slugOf } from '@crm/shared/status/paxStatus';
import { setCeProgram } from '@crm/shared/program/useProgram';

const CE_PROGRAMS = ['Travel in Turkey', 'WT USA', 'English in UK', 'Internship', 'Camp Counselor', 'Summer Work & Travel', 'Au Pair USA', 'Teach Abroad', 'Volunteer in Spain', 'Hospitality in Dubai'];
type LeadProfiles = { rows: Record<string, { h: { email: string; name: string }; c: { enrolledIn?: string[] } }> };
type PaxProfiles = { rows: Record<string, { h: { email: string } }> };

/* records a side panel has linked to their lead (prototype `linkLead`, run by `pvOpen`); a record opened straight from a table has no tags */
const linkedRecords = new Set<string>();
export const linkRecord = (id: string) => { linkedRecords.add(id); };

/**
 * The full profiles' tags (13 Dec, prototype `ppTags`): "Lead" + one tag per enrolled program, under the header, on the lead profile and on the profile of
 * a participant who came from a lead. Lead opens `#lead/<id>`; a program opens that program's participant record (the one with the lead's e-mail, else
 * a copy of one with the lead's details — prototype `leadPaxEnsure`). Nothing when the person has no lead or no program.
 */
export function ProfileTags({ email, current, record }: { email: string; current: 'lead' | string; /** Set for a record that shows the tags only once a side panel has linked it. */ record?: string }) {
  const qc = useQueryClient();
  const api = useApi();
  const lp = useResource('lead-profiles' as ResourceKey);
  const leads = useResource('leads');
  const rows = (lp.data as unknown as LeadProfiles | undefined)?.rows ?? {};
  const id = Object.keys(rows).find((k) => k.startsWith('L') && rows[k].h.email === email);
  if (!id || (record && !linkedRecords.has(record))) return null;
  const progs = ((leads.data ?? []) as unknown as { id: string; progs?: string[] }[]).find((x) => x.id === id)?.progs ?? rows[id].c.enrolledIn ?? [];
  const tags = progs;
  if (!tags.length || (current !== 'lead' && !tags.includes(current))) return null; /* a record is only linked to a lead enrolled in its program (prototype `linkLead`) */
  const open = (p: string) => {
    if (!CE_PROGRAMS.includes(p)) { window.location.hash = '#sa/profile'; return; } /* a Study Abroad program: the student profile */
    const k = `ce-profiles__${slugOf(p)}`;
    void qc.fetchQuery({ queryKey: resourceKey(k as never), queryFn: () => api.get(k as never) }).then((f) => {
      const R = (f as unknown as PaxProfiles).rows;
      const hit = Object.entries(R).find(([, r]) => r.h.email === email)?.[0];
      const keys = Object.keys(R); const n = Number(id.replace(/\D/g, '')) || 0; const j = progs.indexOf(p);
      const pax = hit ?? keys[(n + j) % keys.length];
      setCeProgram(p);
      window.location.hash = `#profile/${pax}${hit ? '' : `?as=${encodeURIComponent(id)}`}`;
    });
  };
  return <ProgramTags className="pp-ptags" tabs={tags.map((p) => ({ id: p, label: p }))} currentId={current} lead={{ selected: current === 'lead', onSelect: () => { window.location.hash = `#lead/${encodeURIComponent(id)}`; } }} onSelect={open} />;
}
