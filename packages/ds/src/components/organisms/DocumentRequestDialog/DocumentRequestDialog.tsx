import { useState } from 'react';
import { Icon } from '@/components/atoms/Icon';
import { TextInput } from '@/components/atoms/TextInput';
import { Modal } from '@/components/molecules/Modal';
import { SegmentedControl } from '@/components/molecules/SegmentedControl';
import { NotifyToggle } from '@/components/organisms/UploadDialog';

export type DocumentRequestVariant = 'request' | 'add';
export type DocumentKind = 'req' | 'prov';

export interface DocumentRequestDialogProps {
  /** `request` = `xdocReqDlg`: "Request a document from <first name>" (one participant, optional notify). `add` = `docAddDlg`: "Add document" for every participant of the program, Required from student / Provided to student. */
  variant?: DocumentRequestVariant;
  /** Participant's full name (`request`). */
  participant?: string;
  /** Program the document is added to (`add`): "Added for every participant in <program>." */
  program?: string;
  /** `add`: Required from student (`req`) or Provided to student (`prov`). */
  kind?: DocumentKind;
  /** Document name at the start. */
  name?: string;
  /** Error under the name, e.g. "Enter a document name" or "This document already exists". */
  error?: string;
  /** `request`: "Notify … now" ticked. Default `true`. */
  notify?: boolean;
  /** Request / Add pressed with a name: `request` → name + notify; `add` → name + kind. */
  onSubmit?: (r: { name: string; notify: boolean; kind: DocumentKind }) => void;
  /** Cancel, close (x), Esc, backdrop. */
  onClose?: () => void;
  open?: boolean;
  inline?: boolean;
  inlineHeight?: number;
}

/** Prototype `xdocReqDlg(id)` and `docAddDlg()` — the two small "document name" dialogs: request an extra document from one participant, or add a required / provided document to the whole program. */
export function DocumentRequestDialog({
  variant = 'request', participant = '', program = '', kind: k0 = 'req', name: n0 = '', error = '', notify: nf0 = true, onSubmit, onClose, open, inline, inlineHeight,
}: DocumentRequestDialogProps) {
  const [name, setName] = useState(n0);
  const [err, setErr] = useState(error);
  const [kind, setKind] = useState<DocumentKind>(k0);
  const [notify, setNotify] = useState(nf0);
  const first = participant.split(' ')[0];
  const add = variant === 'add';
  const submit = () => {
    if (!name.trim()) { setErr('Enter a document name'); return; }
    onSubmit?.({ name: name.trim(), notify, kind });
  };
  return (
    <Modal
      title={add ? 'Add document' : `Request a document from ${first}`}
      wide
      open={open}
      inline={inline}
      inlineHeight={inlineHeight}
      onClose={onClose}
      actions={[{ label: 'Cancel', onClick: onClose }, { label: add ? 'Add document' : 'Request', variant: 'primary', onClick: submit }]}
    >
      <div className="flex flex-col gap-4">
        {add ? (
          <div>
            <div className="text-sm font-medium text-grey-900 mb-1.5">Type</div>
            <SegmentedControl
              aria-label="Document type"
              value={kind}
              onChange={(v) => setKind(v as DocumentKind)}
              options={[{ value: 'req', label: 'Required from student' }, { value: 'prov', label: 'Provided to student' }]}
            />
            <div className="text-xs text-grey-600 mt-1.5">{kind === 'req' ? 'Students upload it, or you upload it for them.' : 'You upload it for each student and choose who can see it.'}</div>
          </div>
        ) : null}
        <div>
          <label className="text-sm font-medium text-grey-900 mb-1.5 block" htmlFor={add ? 'dan' : 'xrn'}>Document name <span className="text-red-600">*</span></label>
          <TextInput
            id={add ? 'dan' : 'xrn'}
            value={name}
            placeholder={add ? (kind === 'req' ? 'e.g. Birth certificate' : 'e.g. Flight ticket') : 'e.g. Birth certificate'}
            maxLength={60}
            autoFocus
            error={!!err}
            onChange={(e) => { setName(e.target.value); if (err) setErr(''); }}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); submit(); } }}
          />
          {err ? <div className="text-xs text-red-600 mt-1" role="alert">{err}</div> : null}
        </div>
        <div className="rounded-xl bg-primary-50 px-3 py-2.5 text-xs text-grey-700 flex items-start gap-2">
          <Icon name="v:info" size={16} color="var(--c-primary-1000)" />
          <span>
            {add
              ? <>Added for every participant in {program}. {kind === 'req' ? 'Each one starts as “Not uploaded”.' : 'Nothing is uploaded yet.'}</>
              : <>Only {first} is asked for it. It doesn’t appear in the Documents table.</>}
          </span>
        </div>
        {add ? null : <NotifyToggle checked={notify} onToggle={() => setNotify(!notify)}>Notify {first} now</NotifyToggle>}
      </div>
    </Modal>
  );
}
