import type { DropdownItem } from '@/components/molecules/DropdownMenu';

/** Prototype `enrItems(lead)`: the programs of each group, the ones the lead is already enrolled in first and locked. */
export function enrollMenuItems(enrolled: string[], ce: readonly string[], sa: readonly string[]): DropdownItem[] {
  const group = (name: string, list: readonly string[]): DropdownItem[] => [
    { group: name },
    ...list.filter((x) => enrolled.includes(x)).map((x) => ({ label: x, disabled: true, badge: 'Enrolled', tip: 'Already enrolled in this program' })),
    ...list.filter((x) => !enrolled.includes(x)),
  ];
  return [...group('Cultural Exchange', ce), ...group('Study Abroad', sa)];
}
