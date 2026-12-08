/* Sample data and pure helpers of the Study Abroad app (embedded in prototype v1.0.0, <script id="sa-src">), ported 1:1.
   Domain components receive these shapes as props; stories build their examples from this file. */

export interface Country { name: string; region: string; currency: string; living: number; insurance: number; flag: string; psw: string }
export interface School {
  id: string; name: string; short: string; logo?: string; country: string; city: string; campuses: string[]; founded: number; type: string; web: string; sel: number;
  tuition: { ug: number[]; pg: number[] }; accreditation: string; ranking?: string; recognised: boolean; languages: string; year: string; verified: string; cover?: string; about?: string[]; rating?: string;
}
export interface Intake { label: string; opens: string; deadline: string }
export interface ProgramReq { degree: string; gpa: number; credits: number; ielts: number; toefl: number; pte: number; duolingo: number }
export interface Program {
  id: string; schoolId: string; name: string; level: string; field: string; duration: number; campus: string; mode: string; schedule: string; language: string; currency: string;
  tuition: number; appFee: number; deposit: number; semesterFee: number; intakes: Intake[]; req: ProgramReq; docs: string[]; scholarship: boolean; psw: string; verified: string;
  overview: string; highlights: string[]; features: string[]; offerTAT: number; maxGap: number; maxBacklogs: number; prereqs: string[]; prevFields: string[]; std: { test: string; min: number } | null; depositDays: number | null;
}
export interface Student { id: string; name: string; kind: string; degree: string; gpa: number; ielts: number; budget: number; nationality: string; field?: string; gap?: number; backlogs?: number }
export interface EligItem { key: string; label: string; have: string; need: string; gap: number; tol: number; short?: string; soft?: boolean; ok?: boolean }
export interface Eligibility { k: 'meets' | 'close' | 'no' | 'check'; label: string; items: EligItem[]; costEGP?: number }
export interface EligStudent { name: string; gpa?: number; ielts?: number; test?: string; score?: number; budget?: number; waiver?: boolean; std?: string; stdScore?: number }

export const TODAY = (() => { const t = new Date(); t.setHours(12, 0, 0, 0); return t; })();
export const RATE_DATE = '22 Oct 2026';
/** 1 unit = x EGP */
export const RATES: Record<string, number> = { EGP: 1, EUR: 53.2, GBP: 63.9, USD: 48.6, MYR: 11.5, AED: 13.23 };
export const CUR_SYMBOL: Record<string, string> = { EUR: '€', GBP: '£', USD: '$', EGP: 'EGP', MYR: 'RM', AED: 'AED' };

export const COUNTRIES: Record<string, Country> = {
  DE: { name: 'Germany', region: 'Europe', currency: 'EUR', living: 11800, insurance: 1400, flag: 'DE', psw: 'Up to 18 months job-seeker residence permit, then EU Blue Card with a job offer.' },
  UK: { name: 'United Kingdom', region: 'Europe', currency: 'GBP', living: 12600, insurance: 1035, flag: 'UK', psw: 'Graduate Route visa after graduation (18 months).' },
  NL: { name: 'Netherlands', region: 'Europe', currency: 'EUR', living: 13200, insurance: 1300, flag: 'NL', psw: 'Orientation year permit (12 months) to look for work.' },
  FR: { name: 'France', region: 'Europe', currency: 'EUR', living: 10800, insurance: 400, flag: 'FR', psw: 'Temporary residence permit (APS) for up to 12 months.' },
  IT: { name: 'Italy', region: 'Europe', currency: 'EUR', living: 9600, insurance: 700, flag: 'IT', psw: '12-month job-seeker permit after graduation.' },
  IE: { name: 'Ireland', region: 'Europe', currency: 'EUR', living: 13000, insurance: 600, flag: 'IE', psw: 'Stamp 1G: 1 year (bachelor’s) or 2 years (master’s).' },
  ES: { name: 'Spain', region: 'Europe', currency: 'EUR', living: 10200, insurance: 600, flag: 'ES', psw: '12-month job-search residence permit.' },
  HU: { name: 'Hungary', region: 'Europe', currency: 'EUR', living: 7200, insurance: 450, flag: 'HU', psw: 'Up to 9 months to find work after graduation.' },
  MY: { name: 'Malaysia', region: 'Asia', currency: 'MYR', living: 24000, insurance: 1500, flag: 'MY', psw: 'Limited — graduates need an employer-sponsored work pass.' },
  TR: { name: 'Turkey', region: 'Asia', currency: 'USD', living: 6000, insurance: 300, flag: 'TR', psw: 'Short-term residence permit; work permit needs an employer.' },
  AE: { name: 'United Arab Emirates', region: 'Middle East', currency: 'AED', living: 54000, insurance: 3000, flag: 'AE', psw: 'Graduate residence and Golden Visa routes for top graduates.' },
  US: { name: 'United States', region: 'America', currency: 'USD', living: 18000, insurance: 2500, flag: 'US', psw: 'OPT: 12 months, plus 24 months for STEM degrees.' }
};
export const INTAKE_PLAN: Record<string, string[][]> = {
  DE: [['Oct 2027', '2027-02-01', '2027-05-31'], ['Apr 2027', '2026-09-01', '2026-11-30']],
  UK: [['Sep 2027', '2026-10-01', '2027-06-30'], ['Jan 2027', '2026-06-01', '2026-11-15']],
  NL: [['Sep 2027', '2026-10-01', '2027-05-01'], ['Feb 2027', '2026-08-01', '2026-11-01']],
  FR: [['Sep 2027', '2026-11-15', '2027-03-31']],
  IT: [['Sep 2027', '2026-11-01', '2027-04-30'], ['Feb 2027', '2026-09-01', '2026-11-30']],
  IE: [['Sep 2027', '2026-10-15', '2027-06-30'], ['Jan 2027', '2026-06-01', '2026-11-30']],
  ES: [['Sep 2027', '2027-01-15', '2027-05-31']],
  HU: [['Sep 2027', '2026-12-01', '2027-06-15'], ['Feb 2027', '2026-09-01', '2026-12-15']],
  MY: [['Feb 2027', '2026-08-01', '2026-12-31'], ['Sep 2027', '2027-02-01', '2027-07-15']],
  TR: [['Sep 2027', '2027-03-01', '2027-08-15'], ['Feb 2027', '2026-10-01', '2027-01-15']],
  AE: [['Sep 2027', '2027-01-10', '2027-08-01'], ['Jan 2027', '2026-08-01', '2026-12-10']],
  US: [['Aug 2027', '2026-09-01', '2027-01-15'], ['Jan 2027', '2026-05-01', '2026-11-01']]
};
export const SCHOOLS: School[] = [
  { id: 'tum', name: 'Technical University of Munich', short: 'TUM', logo: 'tum', country: 'DE', city: 'Munich', campuses: ['Munich', 'Garching', 'Freising', 'Heilbronn', 'Straubing'], founded: 1868, type: 'Public', web: 'tum.de', sel: 2, tuition: { ug: [4000, 6000], pg: [8000, 12000] }, accreditation: 'State-accredited · anabin H+', ranking: 'QS World 2027 #25 · source: QS', recognised: true, languages: "German, English (most master's)", year: 'Winter Oct–Mar · Summer Apr–Sep', verified: '2026-09-12', cover: 'cover',
    about: ["Founded in 1868, the Technical University of Munich (TUM) is a public research university and one of Europe's leading universities in engineering, natural sciences, life sciences, medicine and management. It teaches around 50,000 students, about 40% of them international.", "TUM has five main locations: Munich city centre, Garching research campus, Weihenstephan in Freising, Heilbronn and Straubing. Many master's programs are taught fully in English; most bachelor's programs are taught in German.", 'Non-EU students pay tuition of € 2,000–3,000 per semester for bachelor\'s and € 4,000–6,000 per semester for master\'s, depending on the program.'] },
  { id: 'rwth', name: 'RWTH Aachen University', short: 'RWTH', country: 'DE', city: 'Aachen', campuses: ['Aachen Midtown', 'Melaten', 'West'], founded: 1870, type: 'Public', web: 'rwth-aachen.de', sel: 2, tuition: { ug: [0, 0], pg: [0, 0] }, accreditation: 'State-accredited · anabin H+', recognised: true, languages: 'German, English (selected master’s)', year: 'Winter Oct–Mar · Summer Apr–Sep', verified: '2026-08-02' },
  { id: 'tub', name: 'Technische Universität Berlin', short: 'TU Berlin', country: 'DE', city: 'Berlin', campuses: ['Charlottenburg'], founded: 1879, type: 'Public', web: 'tu.berlin', sel: 1, tuition: { ug: [0, 0], pg: [0, 0] }, accreditation: 'State-accredited · anabin H+', recognised: true, languages: 'German, English', year: 'Winter Oct–Mar · Summer Apr–Sep', verified: '2026-04-20' },
  { id: 'kit', name: 'Karlsruhe Institute of Technology', short: 'KIT', country: 'DE', city: 'Karlsruhe', campuses: ['Campus South', 'Campus North'], founded: 2009, type: 'Public', web: 'kit.edu', sel: 2, tuition: { ug: [3000, 3000], pg: [3000, 3000] }, accreditation: 'State-accredited · anabin H+', recognised: true, languages: 'German, English', year: 'Winter Oct–Mar · Summer Apr–Sep', verified: '2026-10-05' },
  { id: 'lmu', name: 'LMU Munich', short: 'LMU', country: 'DE', city: 'Munich', campuses: ['Ludwigstrasse', 'Grosshadern'], founded: 1472, type: 'Public', web: 'lmu.de', sel: 3, tuition: { ug: [0, 0], pg: [0, 0] }, accreditation: 'State-accredited · anabin H+', recognised: true, languages: 'German, English', year: 'Winter Oct–Mar · Summer Apr–Sep', verified: '2026-07-14' },
  { id: 'heid', name: 'Heidelberg University', short: 'Heidelberg', country: 'DE', city: 'Heidelberg', campuses: ['Old Town', 'Neuenheimer Feld'], founded: 1386, type: 'Public', web: 'uni-heidelberg.de', sel: 3, tuition: { ug: [3000, 3000], pg: [3000, 3000] }, accreditation: 'State-accredited · anabin H+', recognised: true, languages: 'German, English', year: 'Winter Oct–Mar · Summer Apr–Sep', verified: '2026-03-28' },
  { id: 'man', name: 'The University of Manchester', short: 'Manchester', country: 'UK', city: 'Manchester', campuses: ['Oxford Road'], founded: 1824, type: 'Public', web: 'manchester.ac.uk', sel: 2, tuition: { ug: [26000, 34000], pg: [28000, 36000] }, accreditation: 'Office for Students registered', recognised: true, languages: 'English', year: 'Sep–Jun · three semesters', verified: '2026-09-30' },
  { id: 'imp', name: 'Imperial College London', short: 'Imperial', country: 'UK', city: 'London', campuses: ['South Kensington', 'White City'], founded: 1907, type: 'Public', web: 'imperial.ac.uk', sel: 3, tuition: { ug: [38000, 46000], pg: [36000, 45000] }, accreditation: 'Office for Students registered', recognised: true, languages: 'English', year: 'Oct–Jun · three terms', verified: '2026-10-10' },
  { id: 'leeds', name: 'University of Leeds', short: 'Leeds', country: 'UK', city: 'Leeds', campuses: ['Main campus'], founded: 1904, type: 'Public', web: 'leeds.ac.uk', sel: 1, tuition: { ug: [24000, 30000], pg: [25000, 31000] }, accreditation: 'Office for Students registered', recognised: true, languages: 'English', year: 'Sep–Jun · two semesters', verified: '2026-06-18' },
  { id: 'cov', name: 'Coventry University', short: 'Coventry', country: 'UK', city: 'Coventry', campuses: ['Coventry', 'London'], founded: 1992, type: 'Public', web: 'coventry.ac.uk', sel: 0, tuition: { ug: [17000, 19000], pg: [18000, 21000] }, accreditation: 'Office for Students registered', recognised: true, languages: 'English', year: 'Sep, Jan and May starts', verified: '2026-02-11' },
  { id: 'delft', name: 'Delft University of Technology', short: 'TU Delft', country: 'NL', city: 'Delft', campuses: ['Delft'], founded: 1842, type: 'Public', web: 'tudelft.nl', sel: 3, tuition: { ug: [16000, 18000], pg: [20000, 22000] }, accreditation: 'NVAO accredited', recognised: true, languages: 'English, Dutch', year: 'Sep–Jul · four quarters', verified: '2026-09-21' },
  { id: 'uva', name: 'University of Amsterdam', short: 'UvA', country: 'NL', city: 'Amsterdam', campuses: ['Roeterseiland', 'Science Park'], founded: 1632, type: 'Public', web: 'uva.nl', sel: 2, tuition: { ug: [13000, 17000], pg: [17000, 21000] }, accreditation: 'NVAO accredited', recognised: true, languages: 'English, Dutch', year: 'Sep–Jul · two semesters', verified: '2026-05-30' },
  { id: 'tue', name: 'Eindhoven University of Technology', short: 'TU/e', country: 'NL', city: 'Eindhoven', campuses: ['Eindhoven'], founded: 1956, type: 'Public', web: 'tue.nl', sel: 2, tuition: { ug: [16000, 16000], pg: [19000, 19000] }, accreditation: 'NVAO accredited', recognised: true, languages: 'English', year: 'Sep–Jul · four quarters', verified: '2026-08-25' },
  { id: 'sorb', name: 'Sorbonne University', short: 'Sorbonne', country: 'FR', city: 'Paris', campuses: ['Pierre et Marie Curie', 'Clignancourt'], founded: 2018, type: 'Public', web: 'sorbonne-universite.fr', sel: 2, tuition: { ug: [2895, 2895], pg: [3941, 3941] }, accreditation: 'Ministry of Higher Education', recognised: true, languages: 'French, English (selected master’s)', year: 'Sep–Jun · two semesters', verified: '2026-01-19' },
  { id: 'saclay', name: 'Université Paris-Saclay', short: 'Paris-Saclay', country: 'FR', city: 'Orsay', campuses: ['Orsay', 'Gif-sur-Yvette'], founded: 2019, type: 'Public', web: 'universite-paris-saclay.fr', sel: 2, tuition: { ug: [2895, 2895], pg: [3941, 3941] }, accreditation: 'Ministry of Higher Education', recognised: true, languages: 'French, English', year: 'Sep–Jun · two semesters', verified: '2026-09-03' },
  { id: 'polimi', name: 'Politecnico di Milano', short: 'PoliMi', country: 'IT', city: 'Milan', campuses: ['Leonardo', 'Bovisa', 'Como'], founded: 1863, type: 'Public', web: 'polimi.it', sel: 2, tuition: { ug: [3900, 3900], pg: [3900, 3900] }, accreditation: 'MUR accredited', recognised: true, languages: 'English, Italian', year: 'Sep–Jul · two semesters', verified: '2026-10-01' },
  { id: 'sap', name: 'Sapienza University of Rome', short: 'Sapienza', country: 'IT', city: 'Rome', campuses: ['Città Universitaria'], founded: 1303, type: 'Public', web: 'uniroma1.it', sel: 1, tuition: { ug: [2900, 2900], pg: [2900, 2900] }, accreditation: 'MUR accredited', recognised: true, languages: 'Italian, English', year: 'Oct–Jul · two semesters', verified: '2026-04-02' },
  { id: 'tcd', name: 'Trinity College Dublin', short: 'Trinity', country: 'IE', city: 'Dublin', campuses: ['College Green'], founded: 1592, type: 'Public', web: 'tcd.ie', sel: 3, tuition: { ug: [22000, 27000], pg: [23000, 28000] }, accreditation: 'QQI recognised', recognised: true, languages: 'English', year: 'Sep–May · two semesters', verified: '2026-09-15' },
  { id: 'ucd', name: 'University College Dublin', short: 'UCD', country: 'IE', city: 'Dublin', campuses: ['Belfield'], founded: 1854, type: 'Public', web: 'ucd.ie', sel: 2, tuition: { ug: [21000, 26000], pg: [21000, 27000] }, accreditation: 'QQI recognised', recognised: true, languages: 'English', year: 'Sep–May · two trimesters', verified: '2026-07-07' },
  { id: 'uab', name: 'Autonomous University of Barcelona', short: 'UAB', country: 'ES', city: 'Barcelona', campuses: ['Bellaterra'], founded: 1968, type: 'Public', web: 'uab.cat', sel: 1, tuition: { ug: [2500, 4500], pg: [3000, 6000] }, accreditation: 'ANECA accredited', recognised: false, languages: 'Spanish, Catalan, English', year: 'Sep–Jun · two semesters', verified: '2025-12-12' },
  { id: 'deb', name: 'University of Debrecen', short: 'Debrecen', country: 'HU', city: 'Debrecen', campuses: ['Main campus'], founded: 1912, type: 'Public', web: 'unideb.hu', sel: 0, tuition: { ug: [7000, 9000], pg: [8000, 10000] }, accreditation: 'MAB accredited', recognised: true, languages: 'English, Hungarian', year: 'Sep–Jun · two semesters', verified: '2026-05-05' },
  { id: 'um', name: 'Universiti Malaya', short: 'UM', country: 'MY', city: 'Kuala Lumpur', campuses: ['Kuala Lumpur'], founded: 1905, type: 'Public', web: 'um.edu.my', sel: 1, tuition: { ug: [20000, 40000], pg: [22000, 38000] }, accreditation: 'MQA accredited', recognised: true, languages: 'English, Malay', year: 'Sep–Jun · two semesters', verified: '2026-08-11' },
  { id: 'tay', name: "Taylor's University", short: "Taylor's", country: 'MY', city: 'Subang Jaya', campuses: ['Lakeside'], founded: 1969, type: 'Private', web: 'taylors.edu.my', sel: 0, tuition: { ug: [30000, 45000], pg: [32000, 42000] }, accreditation: 'MQA accredited', recognised: true, languages: 'English', year: 'Feb, Apr and Sep starts', verified: '2026-10-20' },
  { id: 'bau', name: 'Bahçeşehir University', short: 'BAU', country: 'TR', city: 'Istanbul', campuses: ['Beşiktaş', 'Göztepe'], founded: 1998, type: 'Private', web: 'bau.edu.tr', sel: 0, tuition: { ug: [8000, 12000], pg: [9000, 13000] }, accreditation: 'YÖK accredited', recognised: true, languages: 'English, Turkish', year: 'Sep–Jun · two semesters', verified: '2026-06-27' },
  { id: 'uowd', name: 'University of Wollongong in Dubai', short: 'UOWD', country: 'AE', city: 'Dubai', campuses: ['Dubai Knowledge Park'], founded: 1993, type: 'Private', web: 'uowdubai.ac.ae', sel: 1, tuition: { ug: [75000, 90000], pg: [80000, 95000] }, accreditation: 'CAA licensed', recognised: true, languages: 'English', year: 'Jan, May and Sep starts', verified: '2026-09-09' },
  { id: 'asu', name: 'Arizona State University', short: 'ASU', country: 'US', city: 'Tempe', campuses: ['Tempe', 'Online'], founded: 1885, type: 'Public', web: 'asu.edu', sel: 1, tuition: { ug: [32000, 36000], pg: [30000, 34000] }, accreditation: 'HLC accredited', recognised: true, languages: 'English', year: 'Aug–May · Fall and Spring', verified: '2026-10-14' },
  { id: 'neu', name: 'Northeastern University', short: 'Northeastern', country: 'US', city: 'Boston', campuses: ['Boston', 'Seattle', 'Toronto'], founded: 1898, type: 'Private', web: 'northeastern.edu', sel: 2, tuition: { ug: [60000, 65000], pg: [45000, 52000] }, accreditation: 'NECHE accredited', recognised: true, languages: 'English', year: 'Sep–Apr · semesters', verified: '2026-03-03' }
];
export const SCHOOL: Record<string, School> = Object.fromEntries(SCHOOLS.map((s) => [s.id, s]));
interface Template { n: string; level: string; field: string; dur: number; docs: number }
const TEMPLATES: Template[] = [
  { n: 'MSc Mechanical Engineering', level: "Master's", field: 'Engineering', dur: 24, docs: 7 },
  { n: 'MSc Computer Science', level: "Master's", field: 'Computer Science', dur: 24, docs: 6 },
  { n: 'MSc Data Science', level: "Master's", field: 'Computer Science', dur: 18, docs: 6 },
  { n: 'MSc Electrical Engineering', level: "Master's", field: 'Engineering', dur: 24, docs: 7 },
  { n: 'MBA', level: "Master's", field: 'Business', dur: 12, docs: 6 },
  { n: 'MSc Finance', level: "Master's", field: 'Business', dur: 12, docs: 6 },
  { n: 'BSc Computer Science', level: "Bachelor's", field: 'Computer Science', dur: 36, docs: 5 },
  { n: 'BSc Business Administration', level: "Bachelor's", field: 'Business', dur: 36, docs: 5 },
  { n: 'BEng Civil Engineering', level: "Bachelor's", field: 'Engineering', dur: 36, docs: 5 },
  { n: 'BA Architecture', level: "Bachelor's", field: 'Arts', dur: 36, docs: 6 },
  { n: 'MA International Relations', level: "Master's", field: 'Social Sciences', dur: 12, docs: 6 },
  { n: 'Foundation Year in Engineering', level: 'Foundation', field: 'Engineering', dur: 12, docs: 4 }
];
const SCHOOL_TEMPLATES: Record<string, number[]> = {
  tum: [0, 1, 3, 2], rwth: [0, 3, 1], tub: [1, 0, 10], kit: [3, 0, 1], lmu: [2, 5, 10], heid: [1, 10, 2],
  man: [0, 4, 6, 7, 11], imp: [1, 2, 0, 5], leeds: [8, 7, 5, 11], cov: [4, 7, 8, 11],
  delft: [0, 3, 9], uva: [2, 7, 10], tue: [3, 2, 0], sorb: [1, 10, 2], saclay: [3, 2],
  polimi: [9, 0, 1, 3], sap: [8, 10, 2], tcd: [1, 5, 10], ucd: [4, 2, 7],
  uab: [7, 10, 2], deb: [0, 8, 6], um: [6, 0, 4], tay: [7, 6, 9, 11], bau: [6, 7, 4], uowd: [7, 4, 1], asu: [1, 6, 0, 2], neu: [2, 4, 1]
};
const IELTS_TO: Record<number, number[]> = { 5.5: [72, 42, 95], 6: [80, 50, 105], 6.5: [88, 58, 115], 7: [100, 65, 125] };
export function hashN(str: string): number { let h = 7; for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) % 100003; return h; }
export const SCHOLAR_TEXT = 'Merit scholarship up to 20% of first-year tuition';

export const PROGRAMS: Program[] = [];
SCHOOLS.forEach((s) => {
  (SCHOOL_TEMPLATES[s.id] || []).forEach((ti, k) => {
    const t = TEMPLATES[ti], c = COUNTRIES[s.country], h = hashN(s.id + t.n);
    const range = t.level === "Bachelor's" || t.level === 'Foundation' ? s.tuition.ug : s.tuition.pg;
    let tuition = range[0] + Math.round(((range[1] - range[0]) * (h % 100) / 100) / 500) * 500;
    if (t.level === 'Foundation') tuition = Math.round(range[0] * 0.8 / 500) * 500;
    const sel = Math.max(0, Math.min(3, s.sel + (t.level === "Master's" ? 0 : -1)));
    const gpa = [2.6, 2.9, 3.2, 3.5][sel] + (h % 3) * 0.1 - 0.1;
    let ielts = [5.5, 6, 6.5, 7][sel]; if (t.level === 'Foundation') ielts = 5.5;
    if (s.country === 'UK' && ielts < 6) ielts = 6;
    const online = (s.id === 'asu' && ti === 1) || (s.id === 'cov' && ti === 4);
    const plan = INTAKE_PLAN[s.country];
    const intakes = plan.map((p) => ({ label: p[0], opens: p[1], deadline: p[2] }));
    const verified = k === 0 ? s.verified : ['2026-10-02', '2026-07-21', '2026-04-11', '2026-09-26', '2026-05-16'][(h + k) % 5];
    PROGRAMS.push({
      id: s.id + '-' + t.n.toLowerCase().replace(/[^a-z]+/g, '-').replace(/-$/, ''),
      schoolId: s.id, name: t.n, level: t.level, field: t.field, duration: t.dur,
      campus: s.campuses[(h + k) % s.campuses.length] === 'Online' ? s.campuses[0] : s.campuses[(h + k) % s.campuses.length],
      mode: online ? 'Online' : (h % 7 === 0 ? 'Blended' : 'On campus'),
      schedule: online || h % 9 === 0 ? 'Part-time' : 'Full-time',
      language: s.languages.indexOf('English') === 0 || t.level === "Master's" ? 'English' : s.languages.split(',')[0],
      currency: c.currency, tuition, appFee: s.type === 'Private' || s.country === 'UK' || s.country === 'US' ? [0, 75, 100, 150][h % 4] : 0,
      deposit: s.country === 'UK' ? Math.round(tuition * 0.15 / 500) * 500 : 0,
      semesterFee: s.country === 'DE' ? 194 : 0,
      intakes,
      req: { degree: t.level === "Master's" ? 'Bachelor in ' + (t.field === 'Business' ? 'business, economics or related' : t.field.toLowerCase() + ' or related') : 'Secondary school certificate (Thanaweya Amma / IGCSE)', gpa: Math.round(gpa * 10) / 10, credits: t.level === "Master's" ? 180 + (h % 2) * 30 : 0, ielts, toefl: IELTS_TO[ielts][0], pte: IELTS_TO[ielts][1], duolingo: IELTS_TO[ielts][2] },
      docs: ['Bachelor’s degree certificate', 'Transcript of records', 'CV', 'Motivation letter', 'Passport', 'Recommendation letters', 'APS / Uni-Assist certificate'].slice(0, t.docs),
      scholarship: h % 3 === 0, psw: c.psw, verified,
      overview: `A ${t.dur}-month ${t.level === 'Foundation' ? 'foundation' : t.level.toLowerCase().replace("'s", '')} program at ${s.name} focused on ${t.field.toLowerCase()}, taught on the ${s.campuses[0]} campus with project work alongside industry partners.`,
      highlights: [`${s.campuses[0]} campus${s.campuses.length > 1 ? ` plus ${s.campuses.length - 1} more location${s.campuses.length > 2 ? 's' : ''}` : ''}`, 'Electives and specialisations from the second semester', h % 2 ? 'Optional industry internship' : 'Capstone project with a partner company', c.psw.split(',')[0].split('(')[0].trim()],
      features: [], offerTAT: 0, maxGap: 0, maxBacklogs: 0, prereqs: [], prevFields: [], std: null, depositDays: null,
    });
  });
});
/* Program from the Figma frames — exact values */
(function () {
  const p = PROGRAMS.find((x) => x.id === 'tum-msc-mechanical-engineering') as Program;
  Object.assign(p, { campus: 'Garching', tuition: 12000, appFee: 0, scholarship: true, mode: 'On campus', schedule: 'Full-time', verified: '2026-09-12',
    intakes: [{ label: 'Oct 2027', opens: '2027-02-01', deadline: '2027-05-31' }, { label: 'Apr 2028', opens: '2027-09-01', deadline: '2027-11-30' }, { label: 'Oct 2026', opens: '2026-02-01', deadline: '2026-05-31' }],
    req: { degree: 'Bachelor in mechanical eng. or related', gpa: 3.0, credits: 180, ielts: 6.5, toefl: 88, pte: 58, duolingo: 115 },
    overview: "A research-oriented master's that deepens the engineering fundamentals of a mechanical engineering bachelor's and lets students specialise in one of TUM's main research areas. Taught in English at the Garching research campus, with lab projects run together with industry partners.",
    highlights: ["Garching research campus next to TUM's engineering institutes and labs", 'Wide choice of specialisations and electives', 'Optional industry internship in the third semester', "Master's thesis that can be written with a company"] });
})();
export const PROGRAM: Record<string, Program> = Object.fromEntries(PROGRAMS.map((p) => [p.id, p]));

export const STUDENTS: Student[] = [
  { id: 'omar', name: 'Omar Hassan', kind: 'lead', degree: 'BSc Mechanical Engineering, Cairo University', gpa: 3.1, ielts: 6.0, budget: 600000, nationality: 'Egyptian', field: 'Engineering', gap: 1, backlogs: 0 },
  { id: 'layla', name: 'Layla Hassan', kind: 'participant', degree: 'BSc Computer Science, Ain Shams University', gpa: 3.6, ielts: 7.0, budget: 1200000, nationality: 'Egyptian' },
  { id: 'saeed', name: 'Saeed Gamal', kind: 'participant', degree: 'BSc Mechanical Engineering, Alexandria University', gpa: 3.3, ielts: 6.5, budget: 900000, nationality: 'Egyptian' },
  { id: 'mariam', name: 'Mariam Adel', kind: 'participant', degree: 'BCom Accounting, Cairo University', gpa: 3.4, ielts: 6.5, budget: 2500000, nationality: 'Egyptian' },
  { id: 'youssef', name: 'Youssef Tarek', kind: 'participant', degree: 'BSc Civil Engineering, Helwan University', gpa: 2.9, ielts: 6.0, budget: 500000, nationality: 'Egyptian' },
  { id: 'hana', name: 'Hana Mostafa', kind: 'participant', degree: 'BA Political Science, AUC', gpa: 3.7, ielts: 7.5, budget: 1800000, nationality: 'Egyptian' },
  { id: 'karim', name: 'Karim Said', kind: 'participant', degree: 'Thanaweya Amma · 88%', gpa: 3.2, ielts: 5.5, budget: 700000, nationality: 'Egyptian' },
  { id: 'salma', name: 'Salma Ibrahim', kind: 'participant', degree: 'BSc Architecture, Ain Shams University', gpa: 3.5, ielts: 6.5, budget: 1100000, nationality: 'Egyptian' },
  { id: 'ahmedf', name: 'Ahmed Fawzy', kind: 'participant', degree: 'BSc Electrical Engineering, Mansoura University', gpa: 3.0, ielts: 6.5, budget: 450000, nationality: 'Egyptian' },
  { id: 'farida', name: 'Farida Nabil', kind: 'participant', degree: 'IGCSE · A-levels AAB', gpa: 3.6, ielts: 7.0, budget: 3000000, nationality: 'Egyptian' },
  { id: 'mostafa', name: 'Mostafa Ali', kind: 'participant', degree: 'BSc Computer Engineering, Cairo University', gpa: 3.2, ielts: 6.5, budget: 800000, nationality: 'Egyptian' },
  { id: 'nour', name: 'Nour El-Din Samir', kind: 'participant', degree: 'BBA, German University in Cairo', gpa: 3.1, ielts: 6.0, budget: 650000, nationality: 'Egyptian' }
];
export const STUDENT: Record<string, Student> = Object.fromEntries(STUDENTS.map((s) => [s.id, s]));
export const VISIBILITY = ['CRM Only', '+ Student App', '+ Website'];
export const AGREEMENT_TYPES = ['Direct Agreement', 'Aggregator', 'Sub-agent'];
export const AGREEMENT_STATUS = ['Active', 'Pending signature', 'Expired'];
export const CALC_ON = ['First-year tuition, after scholarship', 'First-year tuition, before scholarship', 'Full program tuition'];
export const PAY_TERMS = ['On enrolment', 'After census date', 'Direct cooperation, no paid recruitment'];
export const REMINDERS = ['30 days before', '60 days before', '90 days before'];
export const RATINGS = ['Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Priority', 'VIP'];
export const FEATURES = ['Top', 'Prime', 'Popular', 'New Program', 'Incentivized', 'Instant Offer', 'Loan Available', 'High Job Demand', 'Fast Acceptance', 'No UK Interview', 'Instant Submission', 'Scholarships Available'];
export const SUBJECTS = ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'Economics', 'Computer Science', 'Portfolio'];
export const NATIONALITIES = ['Egypt', 'Saudi Arabia', 'United Arab Emirates', 'Jordan', 'Morocco', 'Nigeria', 'India', 'Pakistan'];
export const ENG_TESTS = ['IELTS', 'TOEFL iBT', 'PTE Academic', 'Duolingo'];
SCHOOLS.forEach((s, i) => { s.rating = RATINGS[(hashN(s.id) + i) % RATINGS.length]; });
PROGRAMS.forEach((p) => {
  const h = hashN(p.id), s = SCHOOL[p.schoolId];
  const f: string[] = [];
  if (s.sel >= 3) f.push('Top'); if (h % 5 === 0) f.push('Prime'); if (h % 4 === 1) f.push('Popular'); if (h % 9 === 2) f.push('New Program');
  if (s.type === 'Private' || h % 7 === 3) f.push('Incentivized'); if (h % 6 === 1) f.push('Instant Offer'); if (h % 5 === 2) f.push('Loan Available');
  if (/Computer|Data|Engineering|Electrical/.test(p.name)) f.push('High Job Demand'); if (h % 4 === 3) f.push('Fast Acceptance');
  if (s.country === 'UK' && h % 2 === 0) f.push('No UK Interview'); if (h % 3 === 2) f.push('Instant Submission'); if (p.scholarship) f.push('Scholarships Available');
  p.features = f;
  p.offerTAT = f.indexOf('Instant Offer') > -1 ? 1 : f.indexOf('Fast Acceptance') > -1 ? 2 : 2 + (h % 5);
  p.maxGap = s.sel >= 3 ? 2 : s.sel === 2 ? 3 : 5 + (h % 3);
  p.maxBacklogs = s.sel >= 3 ? 0 : s.sel === 2 ? 2 : 5;
  p.prereqs = p.field === 'Engineering' ? ['Mathematics', 'Physics'] : p.field === 'Computer Science' ? ['Mathematics'] : p.field === 'Business' && p.level !== "Master's" ? ['Mathematics'] : p.field === 'Arts' ? ['Portfolio'] : [];
  p.prevFields = p.level === "Master's" ? (p.field === 'Business' ? ['Business', 'Engineering', 'Computer Science', 'Social Sciences'] : p.field === 'Social Sciences' ? ['Social Sciences', 'Business', 'Arts'] : [p.field, p.field === 'Computer Science' ? 'Engineering' : 'Computer Science']) : [];
  p.std = (p.name === 'MBA' || p.name === 'MSc Finance') && s.sel >= 2 ? { test: 'GMAT', min: s.sel >= 3 ? 650 : 550 } : (p.level === "Master's" && s.country === 'US') ? { test: 'GRE', min: 305 } : null;
  p.depositDays = s.country === 'UK' || s.country === 'US' ? 21 + (h % 4) * 7 : null;
});
(function () { const p = PROGRAM['tum-msc-mechanical-engineering']; p.features = ['Top', 'High Job Demand', 'Scholarships Available', 'Instant Submission']; p.offerTAT = 4; })();

/* ---- formatting ---- */
export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const nf = new Intl.NumberFormat('en-US');
export function d(s: string | Date): Date { return s instanceof Date ? s : new Date(String(s).length <= 10 ? s + 'T12:00:00' : s); }
export function fmtDate(s?: string | Date | null): string { if (!s) return '—'; const x = d(s); return x.getDate() + ' ' + MONTHS[x.getMonth()] + ' ' + x.getFullYear(); }
export function daysFrom(s: string | Date, base?: Date): number { return Math.round((d(s).getTime() - (base || TODAY).getTime()) / 864e5); }
export function plural(n: number, w: string): string { return n + ' ' + w + (n === 1 ? '' : 's'); }
export function addDays(s: string | Date, n: number): Date { const x = new Date(d(s)); x.setDate(x.getDate() + n); return x; }
export function intakeLong(label: string): string { const [m, y] = label.split(' '); return MONTHS_LONG[MONTHS.indexOf(m)] + ' ' + y; }
export function initials(name: string): string { return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase(); }
export function durLabel(m: number): string { return m % 12 === 0 ? (m / 12) + (m === 12 ? ' year' : ' years') : m + ' months'; }

/* ---- money ---- */
export function money(amount: number | null | undefined, cur: string): string { if (amount == null) return '—'; const sym = CUR_SYMBOL[cur] || cur; return sym + ' ' + nf.format(Math.round(amount)); }
export function convert(amount: number, from: string, to: string): number { return amount * RATES[from] / RATES[to]; }
export function egpShort(egp: number): string { if (egp >= 1e6) return 'EGP ' + (Math.round(egp / 1e4) / 100).toFixed(2).replace(/\.?0+$/, '') + 'M'; if (egp >= 1e3) return 'EGP ' + Math.round(egp / 1e3) + 'k'; return 'EGP ' + Math.round(egp); }
export function yearlyCost(p: Program): number { const c = COUNTRIES[SCHOOL[p.schoolId].country]; return p.tuition + p.semesterFee * 2 + c.living + c.insurance; }
export function costBreakdown(p: Program): { rows: (string | number | null)[][]; total: number; cur: string } {
  const c = COUNTRIES[SCHOOL[p.schoolId].country], cur = p.currency;
  const rows = [
    ['Tuition, non-EU', p.tuition ? money(p.tuition / 2, cur) + ' / semester' : 'No tuition', p.tuition],
    p.semesterFee ? ['Semester contribution', money(p.semesterFee, cur) + ' / semester', p.semesterFee * 2] : null,
    ['Living in ' + SCHOOL[p.schoolId].city, '~' + money(c.living / 12, cur) + ' / month', c.living],
    ['Health insurance', '~' + money(c.insurance / 12, cur) + ' / month', c.insurance],
    ['Application fee', p.appFee ? money(p.appFee, cur) + ' once' : 'None', null],
    ['Deposit to secure place', p.deposit ? money(p.deposit, cur) + ' (deducted from tuition)' : 'Not required', null],
  ].filter(Boolean) as (string | number | null)[][];
  return { rows, total: yearlyCost(p), cur };
}

/* ---- intakes & freshness ---- */
export function intakeStatus(i: Intake): { k: 'closed' | 'soon' | 'open'; label: string } { if (daysFrom(i.deadline) < 0) return { k: 'closed', label: 'Closed' }; if (daysFrom(i.opens) > 0) return { k: 'soon', label: 'Opens ' + fmtDate(i.opens).replace(/ \d{4}$/, '') }; return { k: 'open', label: 'Open · closes ' + fmtDate(i.deadline).replace(/ \d{4}$/, '') }; }
export function intakeDate(label: string): Date { const [m, y] = label.split(' '); return new Date(+y, MONTHS.indexOf(m), 1); }
export function upcoming(p: Program): Intake[] { return p.intakes.filter((i) => daysFrom(i.deadline) >= 0).sort((a, b) => d(a.deadline).getTime() - d(b.deadline).getTime()); }
export function nextIntake(p: Program): Intake | null { const u = upcoming(p); if (!u.length) return null; return u.slice().sort((a, b) => intakeDate(a.label).getTime() - intakeDate(b.label).getTime())[0]; }
export function freshness(s: string): { k: 'f' | 'v' | 's'; label: string } { const n = -daysFrom(s); if (n <= 90) return { k: 'f', label: 'Fresh: ' + fmtDate(s) }; if (n <= 200) return { k: 'v', label: 'Check soon: ' + fmtDate(s) }; return { k: 's', label: 'Outdated: ' + fmtDate(s) }; }
export function programsOf(schoolId: string): Program[] { return PROGRAMS.filter((p) => p.schoolId === schoolId); }
export function schoolStats(id: string): { count: number; levels: { k: string; n: number; pct: number }[]; fields: { k: string; n: number; pct: number }[] } {
  const ps = programsOf(id); const lv: Record<string, number> = {}, fd: Record<string, number> = {};
  ps.forEach((p) => { lv[p.level] = (lv[p.level] || 0) + 1; fd[p.field] = (fd[p.field] || 0) + 1; });
  const pct = (o: Record<string, number>) => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, v]) => ({ k, n: v, pct: Math.round(v / ps.length * 100) }));
  return { count: ps.length, levels: pct(lv), fields: pct(fd) };
}

/* ---- eligibility: student vs program requirements ---- */
const ENG_MAP: Record<string, number[][]> = { 'TOEFL iBT': [[100, 7], [88, 6.5], [80, 6], [72, 5.5], [0, 5]], 'PTE Academic': [[65, 7], [58, 6.5], [50, 6], [42, 5.5], [0, 5]], Duolingo: [[125, 7], [115, 6.5], [105, 6], [95, 5.5], [0, 5]] };
export function toIelts(test: string, score: number): number { if (!test || test === 'IELTS') return +score; const m = ENG_MAP[test]; for (const [min, v] of m) if (+score >= min) return v; return 5; }
export function fromIelts(test: string, band: number): number { const m = ENG_MAP[test]; const row = m.find((r) => r[1] <= band) || m[m.length - 1]; return row[0]; }
export function eligibility(p: Program, st: EligStudent | null): Eligibility {
  if (!st) return { k: 'check', label: 'Check Eligibility', items: [] };
  const items: EligItem[] = [];
  if (st.gpa != null) items.push({ key: 'gpa', label: 'Minimum grade', have: 'GPA ' + st.gpa.toFixed(1), need: 'GPA ' + p.req.gpa.toFixed(1) + ' / 4.0', gap: Math.round((p.req.gpa - st.gpa) * 10) / 10, tol: 0.2, short: 'GPA ' + st.gpa.toFixed(1) + ', needs ' + p.req.gpa.toFixed(1) });
  if (st.waiver) items.push({ key: 'ielts', label: 'English', have: 'Waiver', need: 'IELTS ' + p.req.ielts.toFixed(1), gap: 0, tol: 0.5 });
  else if (st.ielts != null) { const lab = st.test && st.test !== 'IELTS' ? st.test + ' ' + st.score + ' (≈ IELTS ' + st.ielts.toFixed(1) + ')' : 'IELTS ' + st.ielts.toFixed(1);
    items.push({ key: 'ielts', label: 'English', have: lab, need: 'IELTS ' + p.req.ielts.toFixed(1), gap: Math.round((p.req.ielts - st.ielts) * 10) / 10, tol: 0.5, short: (st.test && st.test !== 'IELTS' ? st.test + ' ' + st.score : 'IELTS ' + st.ielts.toFixed(1)) + ', needs ' + (st.test && st.test !== 'IELTS' ? st.test + ' ' + fromIelts(st.test, p.req.ielts) : p.req.ielts.toFixed(1)) }); }
  if (p.std) { const has = st.std === p.std.test && st.stdScore != null; const gap = has ? p.std.min - (st.stdScore as number) : 999;
    items.push({ key: 'std', label: p.std.test, have: has ? p.std.test + ' ' + st.stdScore : 'No ' + p.std.test + ' score', need: p.std.test + ' ' + p.std.min + '+', gap: gap > 0 ? gap : 0, tol: p.std.test === 'GMAT' ? 30 : 5, short: has ? p.std.test + ' ' + st.stdScore + ', needs ' + p.std.min : p.std.test + ' ' + p.std.min + '+ required' }); }
  const costEGP = convert(yearlyCost(p), p.currency, 'EGP');
  if (st.budget) items.push({ key: 'budget', label: 'Budget', have: egpShort(st.budget) + ' / year', need: '≈ ' + egpShort(costEGP) + ' first year', gap: costEGP > st.budget ? 1 : 0, tol: 0, soft: true, short: 'over budget' });
  items.forEach((i) => { i.ok = i.gap <= 0; });
  const hard = items.filter((i) => !i.soft);
  if (!hard.length) return { k: 'check', label: 'Check Eligibility', items, costEGP };
  const failing = hard.filter((i) => !i.ok);
  if (!failing.length) return { k: 'meets', label: 'Meets requirements', items, costEGP };
  const near = failing.every((i) => i.gap <= i.tol);
  const worst = failing.sort((a, b) => b.gap / (b.tol || 1) - a.gap / (a.tol || 1))[0];
  return near ? { k: 'close', label: 'Close · ' + worst.short, items, costEGP } : { k: 'no', label: "Doesn't meet yet · " + worst.short, items, costEGP };
}
/** A student as the finder uses it: profile fields + English test, as in `effectiveStudent`. */
export function studentFor(id: string): EligStudent | null { const b = STUDENT[id]; return b ? { name: b.name, gpa: b.gpa, ielts: b.ielts, test: 'IELTS', score: b.ielts, budget: b.budget } : null; }

export const ENG_BUCKETS: [string, (r: ProgramReq) => boolean][] = [['IELTS 6.0 or lower', (r) => r.ielts <= 6], ['IELTS 6.5', (r) => r.ielts === 6.5], ['IELTS 7.0 or higher', (r) => r.ielts >= 7]];
export const MORE_FILTERS = ['Recognised in Egypt', 'Scholarship available', 'Post-study work rights', 'Online / blended'];
export const DURATIONS = ['Less Than 1 Year', '1 To 2 Years', '2 To 3 Years', '3 To 4 Years', '4 To 5 Years', 'More Than 5 Years'];
export const MODES = ['Blended', 'Distance Learning', 'Full Time', 'Online', 'Part Time'];
export const WEEKS = ['1 Week', '2 Weeks', '3 Weeks', '4 Weeks', '5 Weeks', 'More Than 5 Weeks'];

export interface CompareRow { k: string; vals: string[]; diff: boolean; elig?: Eligibility[] }
export function compareRows(ps: Program[], st: EligStudent | null): CompareRow[] {
  const rows: CompareRow[] = ([
    ['Study Level', (p: Program) => p.level],
    ['Address', (p: Program) => SCHOOL[p.schoolId].city + ', ' + COUNTRIES[SCHOOL[p.schoolId].country].name],
    ['Tuition / year', (p: Program) => p.tuition ? money(p.tuition, p.currency) + ' · ≈ ' + egpShort(convert(p.tuition, p.currency, 'EGP')) : 'No tuition'],
    ['Total yearly cost', (p: Program) => money(yearlyCost(p), p.currency) + ' · ≈ ' + egpShort(convert(yearlyCost(p), p.currency, 'EGP'))],
    ['Duration', (p: Program) => p.duration % 12 === 0 ? (p.duration / 12) + (p.duration === 12 ? ' year' : ' years') : p.duration + ' months'],
    ['Intakes', (p: Program) => upcoming(p).map((i) => i.label).join(', ') || 'No open intakes'],
    ['Next deadline', (p: Program) => upcoming(p)[0] ? fmtDate(upcoming(p)[0].deadline) : '—'],
    ['Entry requirements', (p: Program) => 'GPA ' + p.req.gpa.toFixed(1) + ' / 4.0'],
    ['English minimum', (p: Program) => 'IELTS ' + p.req.ielts.toFixed(1)],
    ['Scholarships', (p: Program) => p.scholarship ? '✓' : '—'],
    ['Post-study work', (p: Program) => p.psw],
  ] as [string, (p: Program) => string][]).map(([k, f]) => { const vals = ps.map(f); return { k, vals, diff: new Set(vals).size > 1 }; });
  if (st) rows.push({ k: 'Eligibility · ' + st.name.split(' ')[0], elig: ps.map((p) => eligibility(p, st)), vals: ps.map((p) => eligibility(p, st).k), diff: new Set(ps.map((p) => eligibility(p, st).k)).size > 1 });
  return rows;
}

/** Replaces the app's school, program and student lists with the ones the data layer delivers (the Finder and Catalog pages show the whole 100-school list of the prototype, not only the 27 hand-written schools). Helpers such as `eligibility` and `yearlyCost` read these registries. */
export function registerSaCatalog(data: { schools: School[]; programs: Program[]; students?: Student[] }): void {
  SCHOOLS.splice(0, SCHOOLS.length, ...data.schools);
  for (const k of Object.keys(SCHOOL)) delete SCHOOL[k];
  SCHOOLS.forEach((s) => { SCHOOL[s.id] = s; });
  PROGRAMS.splice(0, PROGRAMS.length, ...data.programs);
  for (const k of Object.keys(PROGRAM)) delete PROGRAM[k];
  PROGRAMS.forEach((p) => { PROGRAM[p.id] = p; });
  if (data.students) {
    STUDENTS.splice(0, STUDENTS.length, ...data.students);
    for (const k of Object.keys(STUDENT)) delete STUDENT[k];
    STUDENTS.forEach((s) => { STUDENT[s.id] = s; });
  }
}
