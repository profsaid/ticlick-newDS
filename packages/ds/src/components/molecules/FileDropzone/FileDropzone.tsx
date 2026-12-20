import { useState } from 'react';
import type { DragEvent } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';

export interface DropzoneImage {
  /** File name. */
  name: string;
  /** Preview URL (images). */
  url?: string;
  /** A zip file: shows a file icon with the name instead of a preview. */
  zip?: boolean;
  /** A video (`media` zone): shows its first frame with a play icon. */
  video?: boolean;
}

/** Largest video of a program's media, in MB (prototype `MEDIA_MB`; the same limit as the stage onboarding video). */
export const MEDIA_MB = 50;

/**
 * Checks files chosen or dropped in a program's media zone (prototype `addMedia`): images are .jpg, .jpeg, .png, .svg or .zip,
 * videos are .mp4 or .mov up to 50 MB. Returns the files that pass and one message per file that does not.
 */
export function checkMedia(files: File[]): { ok: File[]; errors: string[] } {
  const ok: File[] = [];
  const errors: string[] = [];
  files.forEach((f) => {
    const v = /\.(mp4|mov)$/i.test(f.name);
    if (!v && !/\.(jpe?g|png|svg|zip)$/i.test(f.name)) { errors.push(`${f.name} is not a supported file type`); return; }
    if (v && f.size > MEDIA_MB * 1048576) { errors.push(`${f.name} is larger than ${MEDIA_MB} MB`); return; }
    ok.push(f);
  });
  return { ok, errors };
}

export interface DropzoneFile {
  /** File name. */
  name: string;
  /** Size in bytes. */
  size: number;
}

export interface FileDropzoneProps {
  /** `image` = wizard "Program Images" / "Program Media" (dashed box, several files, thumbnails with remove) · `document` = upload dialog (one PDF / JPG / PNG up to 10 MB, file card with progress). */
  variant?: 'image' | 'document';
  /** `image`: the chosen images, shown as thumbnails. */
  images?: DropzoneImage[];
  /** `image`: Program Media — images and .mp4 / .mov videos (max 50 MB), video thumbnails with a play icon, drag and drop, and the error line. */
  media?: boolean;
  /** `document`: the chosen file. Shows the file card instead of the drop zone. */
  file?: DropzoneFile | null;
  /** `document`: upload progress 0–100 (the bar shows while below 100); `-1` / undefined = not uploading. */
  progress?: number;
  /** `document`: the upload failed (red card, "Upload failed. Try again."). */
  failed?: boolean;
  /** `document`: a file is being dragged over (primary border, "Drop to upload"). Default: follows the real drag. */
  drag?: boolean;
  /** `document`: error line under the zone (red border), e.g. "Only PDF, JPG or PNG files". Default: set by the zone's own check. `image` + `media`: the red line under the zone ("clip.avi is not a supported file type · …"). */
  error?: string;
  /** Files chosen or dropped. `document`: one valid file (type and size already checked). */
  onFiles?: (files: File[]) => void;
  /** `image`: the x on a thumbnail. */
  onRemoveImage?: (index: number) => void;
  /** `document`: Replace on the card. */
  onReplace?: () => void;
  /** `document`: x on the card. */
  onRemoveFile?: () => void;
  className?: string;
}

const sizeText = (n: number) => (n < 104858 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1048576).toFixed(1)} MB`);

/** File drop zone in the two forms of the prototype: images for a program (`imgDrop`) and one document for the upload dialog (`.upl-zone`, file card, progress, error). */
export function FileDropzone({ variant = 'image', images = [], media, file, progress = -1, failed, drag, error, onFiles, onRemoveImage, onReplace, onRemoveFile, className }: FileDropzoneProps) {
  const [over, setOver] = useState(false);
  const [err, setErr] = useState('');
  const dragging = drag ?? over;
  const msg = error ?? err;
  const evOver = (e: DragEvent) => { e.preventDefault(); setOver(true); };

  if (variant === 'image' && media) {
    return (
      <div className={className}>
        <label
          className="dash flex flex-col items-center justify-center gap-1 py-8 px-4 cursor-pointer text-center"
          tabIndex={0}
          data-mdrop
          onDragOver={(e) => { if (e.dataTransfer?.types?.includes('Files')) e.preventDefault(); }}
          onDrop={(e) => { if (e.dataTransfer?.files?.length) { e.preventDefault(); onFiles?.([...e.dataTransfer.files]); } }}
        >
          <Icon name="v:upload" size={24} color="var(--c-primary-1000)" />
          <span><b className="text-grey-1000">Click to upload</b> or drag and drop images and videos</span>
          <span className="text-xs text-grey-600 font-normal">Images: .jpg, .png, .svg or .zip (max 800x400px)</span>
          <span className="text-xs text-grey-600 font-normal">Videos: .mp4 or .mov (max {MEDIA_MB} MB each)</span>
          <input type="file" accept=".jpg,.jpeg,.png,.svg,.zip,.mp4,.mov" multiple className="hidden" data-files="images" aria-label="Upload images and videos" onChange={(e) => { onFiles?.([...(e.target.files ?? [])]); e.target.value = ''; }} />
        </label>
        <div className="text-xs text-grey-600 mt-2">e.g. Company photos, a program video</div>
        {error ? <div className="text-xs text-red-600 mt-1.5 flex items-center gap-1" role="alert"><Icon name="v:info" size={14} color="var(--c-red-600)" />{error}</div> : null}
        {images.length ? (
          <div className="flex flex-wrap gap-3 mt-4">
            {images.map((im, k) => (
              <div key={`${im.name}${k}`} className="relative w-24 h-24 rounded-xl overflow-hidden border border-primary-200 bg-primary-50 flex items-center justify-center" data-media={im.video ? 'video' : im.zip ? 'zip' : 'image'} title={im.name}>
                {im.video ? (
                  <>
                    <video src={`${im.url}#t=0.1`} muted playsInline preload="metadata" className="w-full h-full object-cover" aria-label={im.name} />
                    <span className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <span className="w-9 h-9 rounded-full bg-grey-1000/60 text-white flex items-center justify-center"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg></span>
                    </span>
                  </>
                ) : im.zip ? (
                  <span className="flex flex-col items-center gap-1 px-1 text-[10px] text-grey-700 text-center">
                    <Icon name="v:file" size={22} color="var(--c-primary-1000)" /><span className="truncate max-w-full">{im.name}</span>
                  </span>
                ) : <img src={im.url} alt={im.name} className="w-full h-full object-cover" />}
                <button type="button" className="absolute top-1 right-1 w-6 h-6 rounded-full bg-white/90 flex items-center justify-center" data-act="rmImg" aria-label={`Remove ${im.name}`} onClick={() => onRemoveImage?.(k)}><Icon name="v:x" size={12} /></button>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    );
  }

  if (variant === 'image') {
    return (
      <div className={className}>
        <label className="dash flex flex-col items-center justify-center gap-1 py-8 cursor-pointer" tabIndex={0}>
          <Icon name="v:upload" size={24} color="var(--c-primary-1000)" />
          <span><b className="text-grey-1000">Click to upload</b> or drag and drop</span>
          <span className="text-xs text-grey-600 font-normal">Only support .jpg, .png and .svg and zip files (MAX. 800x400px)</span>
          <input type="file" accept=".jpg,.jpeg,.png,.svg,.zip,image/*" multiple className="hidden" data-files="images" onChange={(e) => onFiles?.([...(e.target.files ?? [])])} />
        </label>
        <div className="text-xs text-grey-600 mt-2">e.g. Company's images,..etc</div>
        {images.length ? (
          <div className="flex flex-wrap gap-3 mt-4">
            {images.map((im, k) => (
              <div key={`${im.name}${k}`} className="relative w-24 h-24 rounded-xl overflow-hidden border border-primary-200 bg-primary-50 flex items-center justify-center">
                {im.zip ? (
                  <span className="flex flex-col items-center gap-1 px-1 text-[10px] text-grey-700 text-center">
                    <Icon name="v:file" size={22} color="var(--c-primary-1000)" /><span className="truncate max-w-full">{im.name}</span>
                  </span>
                ) : <img src={im.url} alt={im.name} className="w-full h-full object-cover" />}
                <button type="button" className="absolute top-1 right-1 w-6 h-6 rounded-full bg-white/90 flex items-center justify-center" data-act="rmImg" aria-label="Remove image" onClick={() => onRemoveImage?.(k)}><Icon name="v:x" size={12} /></button>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    );
  }

  const pick = (f?: File) => {
    if (!f) return;
    if (!/\.(pdf|jpe?g|png)$/i.test(f.name)) setErr('Only PDF, JPG or PNG files');
    else if (f.size > 10 * 1048576) setErr('This file is over 10 MB');
    else { setErr(''); onFiles?.([f]); }
  };
  const busy = progress >= 0 && progress < 100;
  return (
    <div className={clsx('flex flex-col gap-4', className)}>
      {file ? (
        <div className={`rounded-xl border ${failed ? 'border-red-300 bg-red-50' : 'border-primary-200'} p-3 flex items-center gap-3`}>
          <span className={`w-9 h-9 rounded-lg ${/\.(jpe?g|png)$/i.test(file.name) ? 'bg-blue-100 text-blue-700' : 'bg-red-100 text-red-600'} inline-flex items-center justify-center text-[10px] font-bold shrink-0`}>{(file.name.split('.').pop() || '').toUpperCase()}</span>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-medium text-grey-1000 truncate">{file.name}</div>
            <div className="text-xs text-grey-600">{sizeText(file.size)}{failed ? <> · <span className="text-red-600">Upload failed. Try again.</span></> : null}</div>
            {busy ? <div className="h-1.5 rounded-full bg-primary-100 mt-1.5 overflow-hidden"><div className="h-full bg-primary-1000 rounded-full transition-[width] duration-200" style={{ width: `${progress}%` }} /></div> : null}
          </div>
          {busy ? null : (
            <>
              <button type="button" className="btn btn-w h-8 px-2.5 !text-xs" data-ubrowse onClick={onReplace}>Replace</button>
              <button type="button" className="iconbtn !w-8 !h-8 !rounded-lg" data-uremove aria-label="Remove file" onClick={onRemoveFile}><Icon name="v:x" size={14} /></button>
            </>
          )}
        </div>
      ) : (
        <label
          className={`upl-zone ${dragging ? 'drag' : ''} ${msg ? 'bad' : ''}`}
          data-uzone
          onDragOver={evOver}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => { e.preventDefault(); setOver(false); pick(e.dataTransfer.files[0]); }}
        >
          <input type="file" className="sr-only" data-ufile accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" onChange={(e) => pick(e.target.files?.[0])} />
          <span className="inline-flex"><Icon name="vx:document-upload" size={28} color="var(--c-primary-1000)" /></span>
          <span className="text-sm text-grey-1000 font-medium">{dragging ? 'Drop to upload' : <>Drop the file here or <u>browse</u></>}</span>
          <span className="text-xs text-grey-600">PDF, JPG or PNG · up to 10 MB</span>
        </label>
      )}
      {msg ? <div className="text-xs text-red-600 -mt-2" role="alert">{msg}</div> : null}
    </div>
  );
}
