import { useResource } from '@crm/data';

/** The names in Local Universities: the answers of the fixed "University" question (prototype `uniList`). */
export function useUniversities(): string[] {
  const t = useResource('universities').data as unknown as { rows?: Array<{ cells: Array<{ v?: string }> }> } | undefined;
  return (t?.rows ?? []).map((r) => r.cells[0]?.v ?? '').filter(Boolean);
}
