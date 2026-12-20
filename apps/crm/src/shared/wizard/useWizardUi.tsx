import { useCallback, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { DropdownMenu, type DropdownItem } from '@/components/molecules/DropdownMenu';
import { Modal, type ModalAction } from '@/components/molecules/Modal';
import { SuccessModal } from '@/components/molecules/SuccessModal';
import { toast } from '@crm/shared/toast/toast';

interface MenuSpec { id: number; items: DropdownItem[]; onPick: (label: string, index: number) => void; current?: string; fit?: boolean; search?: boolean; empty?: string; right?: boolean; anchor: HTMLElement | null }
type DlgSpec =
  | { kind: 'modal'; title: string; body: ReactNode; actions: ModalAction[]; wide?: boolean }
  | { kind: 'success'; title: string; body: ReactNode; actions: ModalAction[] };

let menuSeq = 0;

export interface DialogAction { label: string; variant?: ModalAction['variant']; fn?: () => void }

/**
 * The prototype's `openMenu()` / `modal()` / `successModal()` for the wizard pages.
 * Put `wrapProps` on a wrapper around the page body: it remembers the button that was pressed (the menu opens under it)
 * and answers the Figma-only toolbar buttons of the rich-text editors with the prototype's toast.
 */
export function useWizardUi() {
  const anchor = useRef<HTMLElement | null>(null);
  const [menu, setMenu] = useState<MenuSpec | null>(null);
  const [dlg, setDlg] = useState<DlgSpec | null>(null);

  const openMenu = useCallback((items: DropdownItem[], onPick: MenuSpec['onPick'], o: { current?: string; fit?: boolean; search?: boolean; empty?: string; right?: boolean } = {}) => {
    setMenu({ id: ++menuSeq, items, onPick, anchor: anchor.current, ...o });
  }, []);
  const wire = (actions: DialogAction[]): ModalAction[] => actions.map((a) => ({ label: a.label, variant: a.variant, onClick: () => { setDlg(null); a.fn?.(); } }));
  const openModal = useCallback((title: string, body: ReactNode, actions: DialogAction[], wide?: boolean) => {
    setDlg({ kind: 'modal', title, body, wide, actions: wire(actions) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const openSuccess = useCallback((title: string, body: ReactNode, actions: DialogAction[]) => {
    setDlg({ kind: 'success', title, body, actions: wire(actions) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const closeDialog = useCallback(() => setDlg(null), []);

  const wrapProps = {
    onClickCapture: (e: MouseEvent) => {
      const b = (e.target as HTMLElement).closest('button');
      if (b) anchor.current = b;
    },
    onClick: (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest('[data-nop]')) toast('Not wired — control shown in Figma without behaviour');
    },
  };

  const node: ReactNode = (
    <>
      {menu ? <DropdownMenu key={menu.id} anchor={menu.anchor} items={menu.items} current={menu.current} fit={menu.fit} search={menu.search} empty={menu.empty} right={menu.right} onPick={menu.onPick} onClose={() => setMenu(null)} /> : null}
      {dlg?.kind === 'modal' ? <Modal title={dlg.title} wide={dlg.wide} actions={dlg.actions} onClose={closeDialog}>{dlg.body}</Modal> : null}
      {dlg?.kind === 'success' ? <SuccessModal title={dlg.title} actions={dlg.actions} onClose={closeDialog}>{dlg.body}</SuccessModal> : null}
    </>
  );
  return { openMenu, openModal, openSuccess, closeDialog, wrapProps, node };
}
export type WizardUi = ReturnType<typeof useWizardUi>;
