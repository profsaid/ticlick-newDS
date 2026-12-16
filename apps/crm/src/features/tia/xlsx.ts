/**
 * Download any table as a sheet (prototype v1.9 `XT / zipX / xlsxBlob / readTable / dlTable`): Excel (.xlsx, built by hand) + CSV, only the visible columns, with the current filters.
 * The table is read from the page the user is looking at (`#page table`), exactly as the prototype does.
 */
export interface SheetData { cols: string[]; rows: string[][]; flt: string[] }

const crc32 = (() => {
  const t: number[] = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return (b: Uint8Array) => {
    let c = -1;
    for (let i = 0; i < b.length; i++) c = t[(c ^ b[i]) & 255] ^ (c >>> 8);
    return (c ^ -1) >>> 0;
  };
})();
function zipX(files: [string, string][]) {
  const enc = new TextEncoder(),
    parts: Uint8Array[] = [],
    cen: Uint8Array[] = [],
    u16 = (n: number) => [n & 255, (n >> 8) & 255],
    u32 = (n: number) => [n & 255, (n >> 8) & 255, (n >> 16) & 255, (n >>> 24) & 255];
  let off = 0;
  files.forEach(([name, txt]) => {
    const nb = enc.encode(name),
      d = enc.encode(txt),
      c = crc32(d);
    const lh = new Uint8Array([0x50, 0x4b, 3, 4, 20, 0, 0, 0, 0, 0, 0, 0, 0, 0, ...u32(c), ...u32(d.length), ...u32(d.length), ...u16(nb.length), 0, 0]);
    parts.push(lh, nb, d);
    cen.push(
      new Uint8Array([
        0x50,
        0x4b,
        1,
        2,
        20,
        0,
        20,
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        ...u32(c),
        ...u32(d.length),
        ...u32(d.length),
        ...u16(nb.length),
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        ...u32(off),
      ]),
      nb,
    );
    off += lh.length + nb.length + d.length;
  });
  const cs = cen.reduce((a: number, x: Uint8Array) => a + x.length, 0);
  return new Blob(
    [...parts, ...cen, new Uint8Array([0x50, 0x4b, 5, 6, 0, 0, 0, 0, ...u16(files.length), ...u16(files.length), ...u32(cs), ...u32(off), 0, 0])],
    { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" },
  );
}
const xe = (v: unknown) =>
  String(v)
    .replace(/[&<>]/g, (c: string) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" } as Record<string, string>)[c])
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "");
const xcol = (i: number) => {
  let s = "";
  for (i++; i > 0; i = Math.floor((i - 1) / 26)) s = String.fromCharCode(65 + ((i - 1) % 26)) + s;
  return s;
};
export function xlsxBlob(d: SheetData, name: string) {
  const row = (r: string[], n: number) =>
    `<row r="${n}">${r.map((v: string, i: number) => `<c r="${xcol(i)}${n}" t="inlineStr"${n === 1 ? ' s="1"' : ""}><is><t xml:space="preserve">${xe(v)}</t></is></c>`).join("")}</row>`;
  const sheet = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><cols><col min="1" max="${d.cols.length}" width="22" customWidth="1"/></cols><sheetData>${[d.cols, ...d.rows].map((r: string[], i: number) => row(r, i + 1)).join("")}</sheetData></worksheet>`;
  const H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  return zipX([
    [
      "[Content_Types].xml",
      H +
        '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>',
    ],
    [
      "_rels/.rels",
      H +
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>',
    ],
    [
      "xl/workbook.xml",
      H +
        `<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="${xe(name).slice(0, 31)}" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    ],
    [
      "xl/_rels/workbook.xml.rels",
      H +
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>',
    ],
    [
      "xl/styles.xml",
      H +
        '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>',
    ],
    ["xl/worksheets/sheet1.xml", sheet],
  ]);
}

/** The tables Tia can download: [label, route]. */
export const XT: [string, string][] = [
  ['Leads', 'leads'], ['Follow-ups', 'leads/follow-ups'], ['Participants', 'all-participants'], ['Programs', 'programs'],
  ['Host companies', 'host-companies'], ['Applications', 'sa/applications'], ['Tracker', 'tracker'],
];

/** The table on the page: visible columns (no Actions), the rows shown, and the filter chips. `null` when there is none. */
export function readTable(): SheetData | null {
  const t = document.querySelector('#page table');
  if (!t) return null;
  const keep: [number, string][] = [];
  [...t.querySelectorAll('thead th')].forEach((h, i) => {
    const n = ((h as HTMLElement).innerText || h.textContent || '').trim();
    if (n && n !== 'Actions') keep.push([i, n]);
  });
  const rows = [...t.querySelectorAll('tbody tr')]
    .filter((tr) => !tr.querySelector('.nores'))
    .map((tr) => keep.map(([i]) => (((tr.children[i] as HTMLElement | undefined)?.innerText) || '').replace(/\s+/g, ' ').trim()));
  const flt = [...document.querySelectorAll('#page .fchip')].map((x) => ((x as HTMLElement).innerText || '').replace(/[×✕x]\s*$/, '').trim()).filter(Boolean);
  return keep.length ? { cols: keep.map((k) => k[1]), rows, flt } : null;
}

export function dlFile(n: string, b: Blob) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(b);
  a.download = n;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

/** Read the table and download `.xlsx` then `.csv`. The callback gets the sheet (with its file name) or `null` when the page has no table. */
export function dlTable(label: string, cb: (d: (SheetData & { base: string }) | null) => void) {
  const d = readTable();
  if (!d) { cb(null); return; }
  const base = `${label.replace(/\s+/g, '_')}_${new Date().toISOString().slice(0, 10)}`;
  const csv = `\ufeff${[d.cols, ...d.rows].map((r) => r.map((v) => (/[",\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v)).join(',')).join('\r\n')}`;
  dlFile(`${base}.xlsx`, xlsxBlob(d, label));
  window.setTimeout(() => dlFile(`${base}.csv`, new Blob([csv], { type: 'text/csv;charset=utf-8' })), 350);
  cb({ ...d, base });
}
