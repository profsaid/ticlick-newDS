/* Bank Info rules (17 Dec 2026, Ahmad's spec "Bank Info: country-aware fields (Argentina support)"): labels, required fields and checks come from BK_RULES, by bank country code.
   Reference for the checks: python-stdnum (stdnum.ar.cbu / stdnum.ar.cuit). Add BR (PIX) or MX (CLABE) to BK_RULES: the form does not change. */

export const MAX = 10;
export const ORG_CC = 'EG';

/** Everything a record can hold. A bank account has the financial / address fields, an e-wallet (`w: 1`) has `wname`, `rec`, `num`, `logo`, `logoN`. */
export interface BankRec {
  id: string;
  w?: 1;
  cc?: string; bank?: string; ben?: string; cur?: string; acc?: string; nat?: string; alias?: string; tax?: string; swift?: string;
  a1?: string; a2?: string; city?: string; state?: string; zip?: string; label?: string;
  wname?: string; rec?: string; num?: string; logo?: string; logoN?: string;
  def?: boolean; portal?: boolean; arch?: boolean;
}
export type BankKey = keyof BankRec;

export interface FieldDef {
  label: string; req?: 1; ph?: string; max?: number; miss?: string; help?: string; curs?: string[];
  norm?: (v: string) => string; fmt?: (v: string) => string; chk?: (v: string) => string;
}

/* ---------- countries and currencies */
const DN = (() => { try { return new Intl.DisplayNames(['en'], { type: 'region' }); } catch { return null; } })();
const CN = (() => { try { return new Intl.DisplayNames(['en'], { type: 'currency' }); } catch { return null; } })();
const CC = 'AF AL DZ AD AO AG AR AM AU AT AZ BS BH BD BB BY BE BZ BJ BT BO BA BW BR BN BG BF BI CV KH CM CA CF TD CL CN CO KM CG CD CR CI HR CU CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FJ FI FR GA GM GE DE GH GR GD GT GN GW GY HT HN HK HU IS IN ID IR IQ IE IL IT JM JP JO KZ KE KI KW KG LA LV LB LS LR LY LI LT LU MO MG MW MY MV ML MT MH MR MU MX FM MD MC MN ME MA MZ MM NA NR NP NL NZ NI NE NG KP MK NO OM PK PW PS PA PG PY PE PH PL PT QA RO RU RW KN LC VC WS SM ST SA SN RS SC SL SG SK SI SB SO ZA KR SS ES LK SD SR SE CH SY TW TJ TZ TH TL TG TO TT TN TR TM TV UG UA AE GB US UY UZ VU VA VE VN YE ZM ZW'.split(' ');
export const cName = (c?: string) => (c ? (DN ? DN.of(c) ?? c : c) : '');
export const curName = (c: string) => (CN ? CN.of(c) ?? '' : '');
export const COUNTRY = CC.map((c) => ({ c, label: cName(c) })).sort((a, b) => a.label.localeCompare(b.label));
export const CUR = 'USD EUR GBP EGP SAR AED KWD QAR BHD OMR JOD MAD TND TRY ARS BRL MXN CLP COP CAD AUD NZD CHF SEK NOK DKK PLN HUF CZK JPY CNY INR IDR MYR SGD THB PHP ZAR NGN KES'.split(' ');

/* ---------- checks */
export const strip = (v: unknown) => String(v ?? '').replace(/[\s-]/g, '');
const wsum = (d: string, w: number[]) => w.reduce((t, x, i) => t + x * +d[i], 0);
const cbuOk = (d: string) => {
  const W = [7, 1, 3, 9, 7, 1, 3], X = [3, 9, 7, 1, 3, 9, 7, 1, 3, 9, 7, 1, 3], k = (p: string, w: number[]) => (10 - (wsum(p, w) % 10)) % 10;
  return k(d.slice(0, 7), W) === +d[7] && k(d.slice(8, 21), X) === +d[21];
};
const cuitOk = (d: string) => { const r = 11 - (wsum(d, [5, 4, 3, 2, 7, 6, 5, 4, 3, 2]) % 11); return (r === 11 ? 0 : r === 10 ? 9 : r) === +d[10]; };
export const isIban = (v: unknown) => /^[A-Z]{2}\d{2}/i.test(strip(v));
const ibanOk = (v: string) => {
  const s = strip(v).toUpperCase();
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(s)) return false;
  let r = 0;
  for (const ch of s.slice(4) + s.slice(0, 4)) for (const d of String(parseInt(ch, 36))) r = (r * 10 + +d) % 97;
  return r === 1;
};
const cuitFmt = (v: string) => { const d = strip(v); return /^\d{11}$/.test(d) ? `${d.slice(0, 2)}-${d.slice(2, 10)}-${d.slice(10)}` : v; };

/* ---------- rules by bank country */
const accRule: FieldDef = { label: 'Account Number', ph: 'e.g. 4009750-2 171-5', chk: (v) => (/^[A-Za-z0-9 -]{1,34}$/.test(v) ? '' : 'Account number can use letters, numbers, spaces and dashes, up to 34 characters.') };
export const BK_RULES: Record<string, Partial<Record<BankKey, FieldDef>> & { curs?: string[] }> = {
  '*': {
    acc: { ...accRule, req: 1 },
    nat: { label: 'Routing Number/IBAN', req: 1, ph: 'Enter the routing number or IBAN', chk: (v) => (isIban(v) && !ibanOk(v) ? 'This IBAN is not valid. Please check the number with your bank.' : '') },
    tax: { label: 'Tax ID', ph: 'Enter the tax ID', chk: (v) => (/^[A-Za-z0-9 -]{1,30}$/.test(v) ? '' : 'Tax ID can use letters, numbers, spaces and dashes, up to 30 characters.') },
  },
  AR: {
    curs: ['ARS', 'USD'], acc: { ...accRule },
    nat: { label: 'CBU / CVU', req: 1, ph: '22 digits', norm: strip, help: 'Use the CBU for a bank account or the CVU for a digital wallet.', chk: (v) => (!/^\d{22}$/.test(strip(v)) ? 'CBU / CVU must be 22 digits.' : cbuOk(strip(v)) ? '' : 'This CBU / CVU is not valid. Please check the number with your bank.') },
    alias: { label: 'Alias', ph: 'e.g. NAME.BANK.DOLAR', chk: (v) => (/^[A-Za-z0-9.-]{6,20}$/.test(v) ? '' : 'Alias must be 6–20 characters: letters, numbers, dots or hyphens.') },
    tax: { label: 'CUIT / CUIL', ph: 'XX-XXXXXXXX-X', norm: strip, fmt: cuitFmt, help: 'CUIT for a company or self-employed person, CUIL for an employee.', chk: (v) => (/^\d{11}$/.test(strip(v)) && cuitOk(strip(v)) ? '' : 'CUIT / CUIL must be 11 digits and valid.') },
  },
};
export const ruleKey = (cc?: string) => (cc && BK_RULES[cc] ? cc : '*');
const BASE: Partial<Record<BankKey, FieldDef>> = {
  cc: { label: 'Bank country', req: 1, miss: 'Choose the bank country' }, bank: { label: 'Bank Name', req: 1, ph: 'e.g. Banco Galicia' }, ben: { label: 'Beneficiary Name', req: 1, ph: 'Name on the account' }, cur: { label: 'Currency', req: 1, miss: 'Choose a currency' },
  swift: { label: 'SWIFT', ph: '8 or 11 characters', norm: (v) => strip(v).toUpperCase(), help: 'Only needed for international transfers.', chk: (v) => (/^([A-Z0-9]{8}|[A-Z0-9]{11})$/i.test(strip(v)) ? '' : 'SWIFT must be 8 or 11 characters, letters and numbers only.') },
  a1: { label: 'Address 1', ph: 'Street and building' }, a2: { label: 'Address 2', ph: 'Floor, office' }, city: { label: 'City', ph: 'Enter the city' }, state: { label: 'State/Province', ph: 'Enter the state' }, zip: { label: 'ZIP/Postal Code', ph: 'Enter the code' },
  wname: { label: 'Wallet', req: 1, ph: 'e.g. Fawra', max: 40, miss: 'Enter the wallet name' }, rec: { label: 'Recipient Name', req: 1, ph: 'Name on the wallet' }, num: { label: 'Recipient’s number / ID', req: 1, ph: 'Enter the number or ID', help: 'Wallet in Argentina with a CVU? Add it as a bank account instead.', miss: 'Enter the recipient’s number or ID' },
  label: { label: 'Account label', req: 1, ph: 'e.g. Banco Galicia – USD', max: 40, help: 'The name shown in the list.' },
};
export { BASE };
export const FIN: BankKey[] = ['cc', 'bank', 'ben', 'cur', 'acc', 'nat', 'alias', 'tax', 'swift'];
export const ADR: BankKey[] = ['a1', 'a2', 'city', 'state', 'zip'];
export const WAL: BankKey[] = ['wname', 'rec', 'num'];

/** The definition of a field for a bank country; `null` = hidden for this country (the value is kept). */
export const def = (k: BankKey, cc?: string): FieldDef | null => BASE[k] || BK_RULES[ruleKey(cc)][k] || null;
/** What a card shows for a field (formatted), or '' when the field is empty or hidden. */
export const shown = (k: BankKey, a: BankRec): string => { const d = def(k, a.cc), v = a[k] as string | undefined; if (!d || !v) return ''; return k === 'cc' ? cName(v) : d.fmt ? d.fmt(v) : v; };
/** The message under a field that does not pass, or ''. */
export const check = (k: BankKey, f: BankRec): string => {
  const d = def(k, f.cc);
  if (!d) return '';
  const v = String(f[k] ?? '').trim();
  if (!v) return d.req ? (d.miss || `Enter the ${/^[A-Z]{2}/.test(d.label) || k === 'nat' ? d.label : d.label.toLowerCase()}`) : '';
  return d.chk ? d.chk(v) : '';
};

/** The account identifier: CBU / CVU, an IBAN, or the account number (a US routing number names the bank, not the account). */
export const ident = (a: BankRec): { l: string; v: string; k: BankKey } => {
  if (a.w) return { l: 'number / ID', v: strip(a.num).toUpperCase(), k: 'num' };
  const r = ruleKey(a.cc) !== '*' || isIban(a.nat);
  return r ? { l: ruleKey(a.cc) !== '*' ? def('nat', a.cc)!.label : 'IBAN', v: strip(a.nat).toUpperCase(), k: 'nat' } : { l: 'Account Number', v: strip(a.acc).toUpperCase(), k: 'acc' };
};

/** The label of an account built from its bank and currency ("Banco Galicia – USD"). */
export const autoLabel = (f: { bank?: string; cur?: string }) => ((f.bank ?? '').trim() || f.cur ? [(f.bank ?? '').trim(), f.cur].filter(Boolean).join(' – ').slice(0, 40) : '');
