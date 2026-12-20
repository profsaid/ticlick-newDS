import { Icon } from '@/components/atoms/Icon';
import { Tooltip } from '@/components/atoms/Tooltip';

export interface ActionsCellProps {
  /** Which buttons: `full` Edit · Delete · View (`actions`) · `delete-view` (`actDV`) · `program` Duplicate · Edit · Save as template (optional) · Delete with tooltips (`actProg`) · `preview` Preview · More ⋮ (`actPax`, v1.1.0: the trash icon moved into the Exited status menu) · `follow` Mark resolved · View · Delete (Follow-ups), with an Upload button when `upload`. */
  variant?: 'full' | 'delete-view' | 'program' | 'preview' | 'follow';
  /** `preview` only: the Documents view adds an Upload button. */
  upload?: boolean;
  onEdit?: () => void;
  onDelete?: () => void;
  onView?: () => void;
  /** `follow`: Mark resolved / Reopen pressed (prototype `fuResolve`). */
  onResolve?: () => void;
  /** `follow`: the follow-up is resolved — the first button reads "Reopen". */
  resolved?: boolean;
  onDuplicate?: () => void;
  /** `program`: a "Save as template" button between Edit and Delete (Exchange programs, 20 Dec). Without it the button is not drawn. */
  onSaveTemplate?: () => void;
  onUpload?: () => void;
  /** `delete-view`: a Review button before the icons (Study Abroad Applications, rows waiting for the agency: `saReview`). */
  review?: boolean;
  onReview?: () => void;
  /** `preview`: the ⋮ button was pressed (`pstRow`). Gets the button, so a menu can anchor to it. */
  onMore?: (anchor: HTMLButtonElement) => void;
  /** `preview`: the ⋮ menu is open (`aria-expanded`). */
  moreOpen?: boolean;
}

const GREY = 'var(--c-grey-800)';
const RED = 'var(--c-red-600)';
const ICON_BTN = 'p-1 rounded hover:bg-primary-100';
const DEL_BTN = 'p-1 rounded hover:bg-red-100';

/** Actions column cell (prototype `actions`, `actDV`, `actProg`, `actPax`): the last, sticky column. Icons are grey and darken on row hover; Delete goes red. */
export function ActionsCell({ variant = 'full', upload = false, review = false, onReview, onEdit, onDelete, onView, onResolve, resolved = false, onDuplicate, onSaveTemplate, onUpload, onMore, moreOpen = false }: ActionsCellProps) {
  if (variant === 'follow') {
    return (
      <div className="flex items-center gap-2">
        {resolved
          ? <button className={ICON_BTN} aria-label="Reopen" onClick={onResolve}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#584777" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3.5 12a8.5 8.5 0 1 0 2.5-6M3.5 4v4h4" /></svg></button>
          : <button className="p-1 rounded hover:bg-green-100" aria-label="Mark resolved" onClick={onResolve}><Icon name="v:tickCircle" size={20} color="var(--c-green-500)" /></button>}
        <button className={ICON_BTN} aria-label="View" onClick={onView}><Icon name="v:eye" size={20} color={GREY} /></button>
        <button className={DEL_BTN} aria-label="Delete" onClick={onDelete}><Icon name="v:trash" size={20} color={RED} /></button>
      </div>
    );
  }
  if (variant === 'delete-view') {
    return (
      <div className="flex items-center gap-2">
        {review ? <button type="button" className="btn btn-sor h-8 px-3 !text-sm" onClick={onReview}>Review</button> : null}
        <button className={DEL_BTN} aria-label="Delete" onClick={onDelete}><Icon name="v:trash" size={20} color={RED} /></button>
        <button className={ICON_BTN} aria-label="View" onClick={onView}><Icon name="v:eye" size={20} color={GREY} /></button>
      </div>
    );
  }
  if (variant === 'program') {
    return (
      <div className="flex items-center gap-2">
        <Tooltip content="Duplicate"><button className={`${ICON_BTN} tip`} aria-label="Duplicate" onClick={onDuplicate}><Icon name="v:copy" size={20} color={GREY} /></button></Tooltip>
        <Tooltip content="Edit"><button className={`${ICON_BTN} tip`} aria-label="Edit" onClick={onEdit}><Icon name="v:edit" size={20} color={GREY} /></button></Tooltip>
        {onSaveTemplate ? <Tooltip content="Save as template"><button className={`${ICON_BTN} tip`} aria-label="Save as template" onClick={onSaveTemplate}><Icon name="vx:layer" size={20} color={GREY} /></button></Tooltip> : null}
        <Tooltip content="Delete"><button className={`${DEL_BTN} tip`} aria-label="Delete" onClick={onDelete}><Icon name="v:trash" size={20} color={RED} /></button></Tooltip>
      </div>
    );
  }
  if (variant === 'preview') {
    return (
      <div className="flex items-center gap-2">
        {upload ? (
          <Tooltip content="Upload a document">
            <button className={ICON_BTN} aria-label="Upload a document" onClick={onUpload}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={GREY} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 15V4M8 8l4-4 4 4M4 14v3a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-3" /></svg>
            </button>
          </Tooltip>
        ) : null}
        <button className={ICON_BTN} aria-label="Preview" onClick={onView}><Icon name="v:eye" size={20} color={GREY} /></button>
        <button type="button" className={`${ICON_BTN} text-grey-800`} aria-label="More actions" title="More actions" aria-haspopup="menu" aria-expanded={moreOpen} onClick={(e) => onMore?.(e.currentTarget)}><Icon name="v:kebab" size={20} /></button>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-2 text-grey-800">
      <button className={ICON_BTN} aria-label="Edit" onClick={onEdit}><Icon name="v:edit" size={20} color={GREY} /></button>
      <button className={DEL_BTN} aria-label="Delete" onClick={onDelete}><Icon name="v:trash" size={20} color={RED} /></button>
      <button className={ICON_BTN} aria-label="View" onClick={onView}><Icon name="v:eye" size={20} color={GREY} /></button>
    </div>
  );
}
