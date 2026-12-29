/**
 * Countries (ISO 3166), cities (GeoNames, CC BY 4.0, via all-the-cities, MIT: 15,000+ people, or the largest towns of small countries)
 * and flags (country-flag-icons, MIT) — the prototype's `#geo-src` data, `GEO_*`, `COUNTRY_LIST`, `citiesOf`, `REGIONS`, `cflag`.
 */
import GEO from '@/assets/geo/geo.json';

const GEO_C = (GEO.c as string).split('|').map((x) => x.split(':') as [string, string]);
const GEO_I = new Map(GEO_C.map(([, n], k) => [n, k]));
const CITIES = GEO.t as Record<string, string>;

export const COUNTRY_LIST: string[] = GEO_C.map((x) => x[1]);
export const isCountry = (n: string) => GEO_I.has(n);
export const citiesOf = (n: string): string[] => {
  const k = GEO_I.get(n);
  return k === undefined ? [] : (CITIES[GEO_C[k][0]] || '').split('|').filter(Boolean);
};

/** The 21 × 14 flag of a country (one sprite for all of them). Nothing for a name that is not a country. */
export function CountryFlag({ name }: { name: string }) {
  const k = GEO_I.get(name);
  if (k === undefined) return null;
  return <span className="cflag" aria-hidden="true" style={{ backgroundImage: `url(${GEO.f})`, backgroundPosition: `-${(k % 16) * 21}px -${Math.floor(k / 16) * 14}px` }} />;
}

/** Every country as a dropdown row with its flag (prototype `countryItems`). */
export const countryItems = () => COUNTRY_LIST.map((n) => ({ label: n, svg: <CountryFlag name={n} /> }));

const RG: Array<[string, string]> = [
  ['Europe', 'AX AL AD AT BY BE BA BG HR CY CZ DK EE FO FI FR DE GI GR GG HU IS IE IM IT JE XK LV LI LT LU MT MD MC ME NL MK NO PL PT RO RU SM RS SK SI ES SJ SE CH UA GB VA GL'],
  ['Middle East', 'BH IR IQ IL JO KW LB OM PS QA SA SY TR AE YE'],
  ['North Africa', 'DZ EG LY MA SD TN EH'],
  ['Sub-Saharan Africa', 'AO BJ BW BF BI CM CV CF TD KM CG CD CI DJ GQ ER SZ ET GA GM GH GN GW KE LS LR MG MW ML MR MU YT MZ NA NE NG RE RW SH ST SN SC SL SO ZA SS TZ TG UG ZM ZW'],
  ['North America', 'CA US MX BM PM'],
  ['Latin America & Caribbean', 'AI AG AR AW BS BB BZ BO BR VG BQ KY CL CO CR CU CW DM DO EC SV FK GF GD GP GT GY HT HN JM MQ MS NI PA PY PE PR BL KN LC MF VC SX SR TT TC UY VE VI'],
  ['Asia', 'AF AM AZ BD BT BN KH CN GE HK IN ID JP KZ KG LA MO MY MV MN MM NP KP PK PH SG KR LK TW TJ TH TL TM UZ VN CX CC'],
  ['Oceania', 'AS AU CK FJ PF GU KI MH FM NR NC NZ NU NF MP PW PG PN WS SB TK TO TV VU WF'],
];
/** Countries grouped by region; the ones in no region are under "Other". */
export const REGIONS: Array<[string, string[]]> = RG.map(([n, c]) => {
  const codes = new Set(c.split(' '));
  return [n, GEO_C.filter((x) => codes.has(x[0])).map((x) => x[1])];
});
{
  const seen = new Set(REGIONS.flatMap((r) => r[1]));
  const rest = COUNTRY_LIST.filter((n) => !seen.has(n));
  if (rest.length) REGIONS.push(['Other', rest]);
}

/** What the Country field shows: "Worldwide", whole regions, "Region (n)" and single countries. */
export const countrySummary = (countries: string[]): string[] => {
  if (countries.length && countries.length >= COUNTRY_LIST.length) return ['Worldwide'];
  const set = new Set(countries);
  const out: string[] = [];
  let left = [...countries];
  REGIONS.forEach(([r, L]) => {
    const k = L.filter((n) => set.has(n)).length;
    if (L.length > 1 && k === L.length) { out.push(`${r} (all)`); left = left.filter((n) => !L.includes(n)); }
    else if (k > 3) { out.push(`${r} (${k})`); left = left.filter((n) => !L.includes(n)); }
  });
  return out.concat(left);
};
export const geoSum = (L: string[], max = 2) => (L.length ? L.slice(0, max).join(' · ') + (L.length > max ? ` +${L.length - max}` : '') : '');
