import type { ReactNode } from 'react';
import { Icon } from '@/components/atoms/Icon';

/** One block of the CV page. */
export interface ResumeSection { heading: string; body: ReactNode }
export interface ResumeTabProps {
  /** Two letters in the photo box. */
  initials: string;
  name: string;
  /** Job title under the name. */
  title?: string;
  /** `Cairo, Egypt | mail@gmail.com | +201234567890`. */
  contact?: string;
  sections: ResumeSection[];
  /** Style name in the toolbar (`Modern`). */
  style?: string;
  /** `Page 1 of 2`. */
  pageLabel?: string;
  onEdit?: () => void;
  onAutofill?: () => void;
  onStyle?: () => void;
  onPreview?: () => void;
  onShare?: () => void;
  onDownload?: () => void;
  onPrevPage?: () => void;
  onNextPage?: () => void;
}

/** Resume tab: a 72 px toolbar (Edit, Autofill with AI, Style, Preview, Share Link, Download) over a grey area holding the A4-ish CV page. Edge to edge: cancels the tab body padding (`-mx-6 -mt-6`). */
export function ResumeTab({ initials, name, title, contact, sections, style = 'Modern', pageLabel = 'Page 1 of 2', onEdit, onAutofill, onStyle, onPreview, onShare, onDownload, onPrevPage, onNextPage }: ResumeTabProps) {
  const tb = 'btn btn-w h-10 px-3';
  return (
    <div className="-mx-6 -mt-6">
      <div className="h-[72px] px-6 bg-white border-b border-primary-200 flex items-center gap-3">
        <button type="button" className={tb} onClick={onEdit}><Icon name="v:edit" size={18} color="var(--c-grey-800)" />Edit</button>
        <div className="ml-auto flex items-center gap-3">
          <button type="button" className={tb} onClick={onAutofill}><Icon name="v:crown" size={18} color="var(--c-secondary-1000)" />Autofill with AI</button>
          <button type="button" className={tb} onClick={onStyle}><Icon name="v:layers" size={18} color="var(--c-grey-800)" />Style: {style}<Icon name="v:chevD" size={16} /></button>
          <button type="button" className={tb} onClick={onPreview}><Icon name="v:eye" size={18} color="var(--c-grey-800)" />Preview</button>
          <button type="button" className={tb} onClick={onShare}><Icon name="v:link" size={18} color="var(--c-grey-800)" />Share Link</button>
          <button type="button" className="btn btn-g h-10 px-3" aria-haspopup="menu" aria-expanded="false" onClick={onDownload}>Download</button>
        </div>
      </div>
      <div className="bg-grey-100 px-6 py-6 flex flex-col items-center">
        <div className="bg-white w-[595px] min-h-[760px] shadow-sm p-6 text-grey-900">
          <div className="flex items-center gap-3">
            <span className="w-14 h-14 rounded bg-primary-100 text-primary-1000 font-semibold flex items-center justify-center">{initials}</span>
            <div className="leading-tight"><div className="text-sm font-semibold text-grey-1000">{name}</div><div className="text-xs text-grey-800">{title}</div><div className="text-xs text-grey-600">{contact}</div></div>
          </div>
          {sections.map((s) => (
            <div key={s.heading} className="mt-5"><div className="text-sm font-medium text-grey-1000 pb-1 border-b border-grey-200">{s.heading}</div><div className="text-[11px] leading-relaxed text-grey-700 mt-2">{s.body}</div></div>
          ))}
        </div>
        <div className="flex items-center gap-6 mt-4 text-xs text-grey-700">
          <button type="button" aria-label="Previous page" className="text-grey-600" onClick={onPrevPage}><Icon name="v:chevL" size={14} /></button>{pageLabel}
          <button type="button" aria-label="Next page" className="text-grey-600" onClick={onNextPage}><Icon name="v:chevR" size={14} /></button>
        </div>
      </div>
    </div>
  );
}
