/**
 * The program tags of a side profile (prototype `pvTabs`): for a Study Abroad program the tags are the student's universities there, "school · major" in priority
 * order (15 Dec), not the program. Pressing one opens that university application's side profile (`saSubOpen`), which `app/SaSubPeek` draws.
 */
import { useQueries } from '@tanstack/react-query';
import { useApi, useResource, resourceKey } from '@crm/data';
import { slugOf } from '@crm/shared/status/paxStatus';
import type { ProgramTagItem } from '@/components/molecules/ProgramTags';

type Uni = { id: string; name: string; program: string; school: string; major: string; prio?: number };
const PREFIX = 'uni:';
const short = (s: string) => s.replace(/^(The )?University of /, '').replace(/ University$/, '');

/** `programs` are the program names of the tags (record id = name). `max` keeps the prototype's cut: four programs, each with all its universities. */
export function useProgramTabs(name: string, programs: string[]): { tabs: ProgramTagItem[]; max: number } {
  const api = useApi();
  const counts = useResource('program-counts').data as unknown as { sa: { programs: string[] } } | undefined;
  const sa = programs.filter((p) => counts?.sa.programs.includes(p));
  const files = useQueries({ queries: sa.map((p) => { const k = `sa-tracker__${slugOf(p)}` as never; return { queryKey: resourceKey(k), queryFn: () => api.get(k) }; }) });
  const expand = (p: string): ProgramTagItem[] => {
    const i = sa.indexOf(p);
    const rows = i < 0 ? [] : ((files[i]?.data as unknown as { rows: Uni[] } | undefined)?.rows ?? []).filter((x) => x.name === name).sort((a, b) => (a.prio || 0) - (b.prio || 0));
    if (!rows.length) return [{ id: p, label: p }];
    return rows.map((u) => ({ id: `${PREFIX}${p}|${u.id}`, label: `${short(u.school)} · ${u.major}`, tip: `Priority ${u.prio} · ${u.major} · ${u.school}` }));
  };
  const all = programs.map(expand);
  return { tabs: all.flat(), max: Math.max(4, all.slice(0, 4).flat().length) };
}

/** Opens the side profile of a university tag. `false` when the tag is not one. */
export function openUniTag(tag: string): boolean {
  if (!tag.startsWith(PREFIX)) return false;
  const [program, id] = tag.slice(PREFIX.length).split('|');
  window.dispatchEvent(new CustomEvent('sa-sub-open', { detail: { program, id } }));
  return true;
}
