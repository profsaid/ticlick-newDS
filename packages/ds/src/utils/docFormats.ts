/** The 4 file formats of a custom document (prototype `DOC_FMT`, `FMT_INFO`): `[name, vuesax icon]`. */
export const DOC_FORMATS: ReadonlyArray<readonly [string, string]> = [['Image', 'gallery'], ['Video', 'video'], ['Document', 'document-text'], ['Any Document', 'note-text']];

const INFO: Record<string, { formats: string; accept: string }> = {
  Image: { formats: 'PNG, JPG, JPEG, WEBP, HEIC', accept: '.png,.jpg,.jpeg,.webp,.heic' },
  Video: { formats: 'MP4, MOV, AVI, WEBM', accept: '.mp4,.mov,.avi,.webm' },
  Document: { formats: 'PDF only', accept: '.pdf' },
  'Any Document': { formats: 'Any format', accept: '' },
};
/** An older "PDF" document is a "Document". */
export const docFormat = (t?: string) => (t === 'PDF' ? 'Document' : t || 'Image');
export const formatInfo = (t?: string) => INFO[docFormat(t)] ?? INFO.Image;
export const fileMatchesFormat = (t: string | undefined, name: string) => {
  const a = INFO[docFormat(t)]?.accept;
  return !a || a.split(',').some((x) => name.toLowerCase().endsWith(x));
};
