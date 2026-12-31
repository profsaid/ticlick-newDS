import { SaIcon } from '../_shared/SaIcon';
import { Button } from '@/components/atoms/Button';
import { DropdownMenu } from '@/components/molecules/DropdownMenu';
import '../_shared/sa-base.css';

export interface AddSchoolMenuProps {
  /** Button label (the Programs page uses "Add Program"). */
  label?: string;
  /** Button height (Catalog Setup's toolbar uses 40). */
  size?: '40' | '48';
  /** Whether the menu under the button is open. */
  open?: boolean;
  /** Called with the chosen way: `database`, `upload` or `web`. */
  onPick?: (way: 'database' | 'upload' | 'web') => void;
  /** Called when the button is pressed. */
  onToggle?: () => void;
}

const ITEMS = [
  { label: 'Choose from Ticlick database', icon: 'vx:layer' },
  { label: 'Upload partners list (Excel)', icon: 'vx:document-upload' },
  { label: 'Import from website', icon: 'v:link' },
];
const WAYS = ['database', 'upload', 'web'] as const;

/** "Add School" button with its three ways of adding schools: Ticlick database, Excel upload, website import (`AddMenu`). */
export function AddSchoolMenu({ label = 'Add School', size, open, onPick, onToggle }: AddSchoolMenuProps) {
  return (
    <div className="sa-root col g8" style={{ alignItems: 'flex-end' }}>
      <Button size={size} aria-expanded={!!open} aria-haspopup="menu" onClick={onToggle}><SaIcon name="plus" size={20} />{label}<SaIcon name="chevron-mini" size={20} /></Button>
      {open && <DropdownMenu items={ITEMS} right onPick={(_, i) => onPick?.(WAYS[i])} />}
    </div>
  );
}
