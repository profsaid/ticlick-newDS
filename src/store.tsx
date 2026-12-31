import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import dayjs from 'dayjs'
import { SECTIONS } from './questions'

export type Doc = { id: number; name: string; optional?: boolean; note?: string; template?: boolean; file?: any; at?: string; status?: 'Pending' | 'Approved' | 'Rejected'; reason?: string }
export type AppStatus = 'notStarted' | 'inProgress' | 'underReview' | 'corrections' | 'approved' | 'withdrawn' | 'archived'
export type Visa = { id: number; date: string; time: string; result: 'Not Yet' | 'Approved' | 'Refused' | 'No Show' | 'Canceled'; reason?: string; confirmed?: boolean; by: string; at: string }
export type Flight = { no: string; airport: string; date: string; time: string }
export type PApp = { id: number; order: number; status: 'PENDING' | 'REJECTED' | 'APPROVED' }
export type Sub = { id: number; program: number; status: 'PENDING' | 'APPROVED'; dates: { start?: string; end?: string; status?: 'Pending' | 'Confirmed' | 'Rejected' }; app: { status: AppStatus; answers: Record<string, any>; issues: Record<string, string>; visited: number[]; locked: number[] }; docs: Doc[]; provided: any[]; stage: number; placements: { on: boolean; saved: number[]; cart: number[]; apps: PApp[] }; visaLocked: boolean; visa: Visa[]; flights: { destination?: Flight; ret?: Flight; at?: string } }

const D = (n: number, h = 11, m = 30) => dayjs().add(n, 'day').hour(h).minute(m).second(0).toISOString()
const YR = 2027
export const PROGRAMS = [
  { id: 248, name: 'Summer Work & Travel 2027', country: 'United States', cc: 'US', price: '2,750', start: `${YR}-05-24`, end: `${YR}-09-24`, type: 'Cultural Exchange', desc: 'Live, work, and travel across the United States for a summer on a J-1 cultural exchange visa.', who: ['Full-time university students', 'Ages 18–25', 'Conversational English', 'Available for the full summer season'], inc: ['Job placement with a vetted U.S. employer', 'DS-2019 form for your visa interview', 'Pre-departure orientation', 'Support before and during the program'] },
  { id: 249, name: 'Camp Counselor 2027', country: 'United States', cc: 'US', price: '1,450', start: `${YR}-05-10`, end: `${YR}-09-30`, type: 'Cultural Exchange', desc: 'Spend your summer at an American camp: mentor kids, lead activities, and live on-site.', who: ['University students or recent graduates', 'Ages 18–26', 'Comfortable living at a camp all summer'], inc: ['Placement at an accredited summer camp', 'Free housing and meals', 'DS-2019 form', 'Camp director interview coordination'] },
  { id: 5, name: 'Camp Counselor', country: 'United States', cc: 'US', price: '1,390', start: '2026-05-15', end: `${YR}-06-30`, type: 'Cultural Exchange', desc: 'Lead activities and mentor campers for 8–12 weeks in summer camps across the USA.', who: ['University students and young professionals', 'Good communication skills'], inc: ['Accommodation and meals', 'Health insurance', 'Local transportation'] },
  { id: 4, name: 'Aventura - Go Local', country: 'Indonesia', cc: 'ID', price: '980', type: 'Travel', desc: 'An experience-first cultural journey: hike rice fields, cook local food, and volunteer.', who: ['Curious travelers of any background'], inc: ['Local host', 'Guided activities', 'Airport pickup'] },
  { id: 6, name: 'Internship And Trainee USA', country: 'United States', cc: 'US', price: '3,200', type: 'Internship', desc: 'Train with a U.S. host company in your field for 6–18 months with J-1 sponsorship.', who: ['Students, recent graduates, and young professionals'], inc: ['Confirmed offer with a host company', 'J-1 sponsorship', 'Health insurance'] },
  { id: 7, name: 'Study In The USA', country: 'United States', cc: 'US', price: '600', type: 'Study', desc: 'Personal guidance from choosing your university to starting your studies in the USA.', who: ['High school and bachelor graduates'], inc: ['University applications', 'Acceptance letter follow-up', 'Visa guidance'] },
  { id: 8, name: 'USA Visit Visa', country: 'United States', cc: 'US', price: '250', type: 'Visa', desc: 'Help with your B1/B2 visit visa: application review, appointment, and interview prep.', who: ['Tourism, business, or family visits'], inc: ['DS-160 review', 'Appointment scheduling', 'Interview preparation'] },
  { id: 9, name: 'United Kingdom Visiting Visa', country: 'United Kingdom', cc: 'GB', price: '250', type: 'Visa', desc: 'Step-by-step help with your UK Visitor Visa application and supporting documents.', who: ['Tourism, business, or family visits'], inc: ['Form completion', 'Biometric appointment', 'Documents checklist'] },
  { id: 10, name: 'Canada Visa Application', country: 'Canada', cc: 'CA', price: '250', type: 'Visa', desc: 'Help with your Canada visa application from the first form to submission.', who: ['Visitors and students'], inc: ['Form completion', 'Documents review'] },
  { id: 11, name: 'Internship Asia', country: 'United Arab Emirates', cc: 'AE', price: '1,100', type: 'Internship', desc: 'Internships in the region with placement support from our team.', who: ['Students and recent graduates'], inc: ['Placement support', 'Arrival support'] },
] as any[]
export const prog = (id: number) => PROGRAMS.find(p => p.id === id)!
export const STAGES = [
  { t: 'Registration', rules: ['Agreement', 'Passport', 'Proof of Student', 'CV', 'Application', 'WhatsApp Channel'] },
  { t: 'OPL', rules: ['Orientation session'] }, { t: 'Pending Job Offer', rules: ['Select placements', 'Placement approved'] }, { t: 'Pending Job Interview', rules: ['Employer interview'] },
  { t: 'Hired', rules: ['Job offer signed'] }, { t: 'DS-2019', rules: ['DS-2019 issued'] }, { t: 'Visa App', rules: ['DS-160 submitted'] }, { t: 'Visa Fees', rules: ['Fees paid'] },
  { t: 'Visa Interview', rules: ['Interview date added', 'Interview attended'] }, { t: 'Visa Approved', rules: ['Visa result approved'] }, { t: 'Visa Received', rules: ['Passport collected', 'Flight info added'] },
]
const C = [['Lakeside Resort', 'Software Developer', 'San Francisco'], ['Harbor Hotel', 'Lifeguard', 'Ocean City'], ['Pine Valley Lodge', 'Housekeeper', 'Aspen'], ['Sunset Water Park', 'Ride Operator', 'Orlando'], ['Blue Ridge Inn', 'Front Desk Agent', 'Asheville'], ['Bayview Grill', 'Server', 'Cape May'], ['Summit Theme Park', 'Food & Beverage Attendant', 'Branson'], ['Coastal Suites', 'Cashier', 'Myrtle Beach'], ['Redwood Resort', 'Kitchen Helper', 'Eureka'], ['Island Market', 'Retail Associate', 'Nantucket'], ['Grand Canyon Lodge', 'Host', 'Williams'], ['Silver Lake Club', 'Pool Attendant', 'Traverse City']]
const ST = ['06-10', '05-28', '06-15', '06-01', '06-20', '07-01'], EN = ['09-05', '08-31', '09-10', '09-20', '08-28', '09-15']
export const PLACEMENTS = C.map(([h, p, c], i) => ({ id: i + 1, host: h, position: p, city: c, loc: `${c}, USA`, desc: 'Join the summer team and support daily guest operations with a friendly, reliable attitude.', type: i % 4 === 3 ? 'Part-Time' : 'Full-Time', start: `${YR}-${ST[i % 6]}`, end: `${YR}-${EN[i % 6]}`, wage: 14 + (i % 5) * 2, tips: i % 2 === 0, hours: 32 + (i % 3) * 4, housing: 50 + i * 5, deposit: 20 + i * 5, english: ['Intermediate', 'Upper Intermediate', 'Advanced'][i % 3], skills: ['Communication', 'Problem-Solving', 'Teamwork', 'Customer Service'].slice(0, 3 + (i % 2)), persons: 2 + (i % 3), baths: 1 + (i % 2), util: i % 3 !== 0, slots: 4 + i }))

const app = (status: AppStatus, o: any = {}) => ({ status, answers: {}, issues: {}, visited: [], locked: [], ...o })
const docs = (): Doc[] => [{ id: 19, name: 'Passport' }, { id: 20, name: 'Proof of Student', optional: true, template: true }, { id: 21, name: 'US Embassy Picture', note: '5*5 cm, white background' }]
const F = (name: string) => ({ name, size: 1.2e6 })
const filled = (secs: number[]) => { const a: any = {}; SECTIONS.filter(s => secs.includes(s.id)).forEach(s => s.qs.forEach(q => { if (!q.req) return; a[q.id] = q.type === 'r' || q.type === 'l' ? q.opts![q.opts!.length - 1] : q.type === 'k' ? [q.opts![0]] : q.type === 'd' ? '2004-03-12' : q.type === 'c' ? 'Egypt' : q.type === 't' ? { c: 'EG', n: '100 123 4567' } : q.type === 'n' ? '3.5' : q.type === 'e' ? 'saeed@example.com' : q.type === 'u' ? 'https://example.com/saeed' : 'Sample answer' })); return a }
const ALL = SECTIONS.map(s => s.id)

const seed = () => ({
  v: 3, authed: true,
  user: { first: 'Saeed', last: 'Gamal', email: 'saeed@example.com', phone: { c: 'EG', n: '100 123 4567' }, wa: { c: 'EG', n: '100 123 4567' }, gender: 'Male', dob: '2004-03-12', photo: '/img/avatar.webp' as string | null },
  security: { sms: null as any, app: null as any },
  bookmarks: [7] as number[], current: 1301,
  subs: [
    { id: 1301, program: 248, status: 'APPROVED', dates: {}, app: app('notStarted'), docs: docs(), provided: [], stage: 0, placements: { on: true, saved: [3], cart: [], apps: [] }, visaLocked: false, visa: [], flights: {} },
    { id: 1302, program: 249, status: 'PENDING', dates: {}, app: app('notStarted'), docs: docs(), provided: [], stage: 0, placements: { on: false, saved: [], cart: [], apps: [] }, visaLocked: true, visa: [], flights: {} },
    { id: 1256, program: 5, status: 'APPROVED', dates: { start: '2026-10-02', end: '2027-02-28', status: 'Pending' }, app: app('corrections', { answers: filled(ALL.filter(x => x < 11)), visited: ALL.filter(x => x < 11), locked: [9], issues: { '2.4': 'The name does not match the bank statement.', '2.6': 'This number is missing a digit.', '5.1': 'The passport number does not match the uploaded passport.' } }),
      docs: [{ id: 19, name: 'Passport', file: F('passport.pdf'), at: D(-9), status: 'Approved' }, { id: 20, name: 'Proof of Student', optional: true, template: true, file: F('enrollment-letter.pdf'), at: D(-6), status: 'Pending' }, { id: 21, name: 'US Embassy Picture', note: '5*5 cm, white background', file: F('photo.jpg'), at: D(-4), status: 'Rejected', reason: 'The background is not white. Please upload a new photo.' }],
      provided: [{ id: 1, name: 'Program Agreement.pdf', size: 1.2e6 }, { id: 2, name: 'Packing list.pdf', size: 4e5 }], stage: 8, placements: { on: true, saved: [2], cart: [], apps: [{ id: 1, order: 1, status: 'PENDING' }, { id: 5, order: 2, status: 'PENDING' }, { id: 8, order: 3, status: 'PENDING' }] }, visaLocked: false,
      visa: [{ id: 2, date: dayjs().add(6, 'day').format('YYYY-MM-DD'), time: '09:30', result: 'Not Yet', by: 'Nada Ashraf', at: D(-1, 9, 12) }, { id: 1, date: dayjs().subtract(40, 'day').format('YYYY-MM-DD'), time: '10:00', result: 'Refused', reason: 'Not enough proof of ties to the home country.', confirmed: true, by: 'Nada Ashraf', at: D(-38, 9, 12) }], flights: {} },
    { id: 1190, program: 4, status: 'APPROVED', dates: { start: '2027-01-05', end: '2027-02-05', status: 'Confirmed' }, app: app('approved', { answers: filled(ALL), visited: ALL }), docs: docs().map(d => ({ ...d, file: F(d.name + '.pdf'), at: D(-60), status: 'Approved' })), provided: [{ id: 1, name: 'Travel insurance.pdf', size: 8e5 }], stage: 10, placements: { on: true, saved: [], cart: [], apps: [{ id: 11, order: 1, status: 'APPROVED' }] }, visaLocked: false,
      visa: [{ id: 1, date: dayjs().subtract(20, 'day').format('YYYY-MM-DD'), time: '11:00', result: 'Approved', confirmed: true, by: 'Nada Ashraf', at: D(-19, 9, 12) }], flights: { destination: { no: 'EK924', airport: 'Denpasar (DPS)', date: '2027-01-05', time: '15:20' }, ret: { no: 'EK923', airport: 'Cairo (CAI)', date: '2027-02-05', time: '18:45' }, at: D(-3, 9, 12) } },
  ] as Sub[],
  appts: [
    { id: 1, name: 'General Appointment', start: D(1), end: D(1, 12, 0), status: 'PENDING_CONFIRMATION', online: true, platform: 'Google Meeting', link: 'https://meet.google.com/', host: 'Omar Khaled', title: 'Program Advisor', email: 'omar@example.com', company: 'Levntura', desc: 'A short call to review your program steps and answer your questions.' },
    { id: 2, name: 'Visa Preparation', start: D(4, 14, 0), end: D(4, 15, 0), status: 'SCHEDULED', online: false, location: 'Cairo, Egypt', host: 'Nada Ashraf', title: 'Visa Coordinator', email: 'nada@example.com', company: 'Levntura', desc: 'Bring your passport and DS-2019 form.' },
    { id: 3, name: 'Employer Interview', start: D(9, 17, 0), end: D(9, 17, 45), status: 'COMPLETED', online: true, platform: 'Zoom', link: 'https://zoom.us/', host: 'Laura Bennett', title: 'Restaurant Manager', email: 'laura@example.com', company: 'Lakeside Resort', desc: 'Interview with your host employer.' },
    { id: 4, name: 'Orientation', start: D(12, 10, 0), end: D(12, 11, 0), status: 'CANCELLED', online: true, platform: 'Microsoft Teams', host: 'Omar Khaled', title: 'Program Advisor', email: 'omar@example.com', company: 'Levntura', desc: 'Pre-departure orientation.' },
    { id: 5, name: 'First Consultation', start: D(-20, 12, 0), end: D(-20, 12, 30), status: 'COMPLETED', online: true, platform: 'Google Meeting', host: 'Omar Khaled', title: 'Program Advisor', email: 'omar@example.com', company: 'Levntura', desc: 'First call about the program.' },
    { id: 6, name: 'Document Review', start: D(-8, 13, 0), end: D(-8, 13, 30), status: 'NO_SHOW', online: false, location: 'Cairo, Egypt', host: 'Nada Ashraf', title: 'Visa Coordinator', email: 'nada@example.com', company: 'Levntura', desc: 'Review of your uploaded documents.' },
  ] as any[],
  invoices: [
    { id: 1, uid: 'INV-001', name: 'Summer Work & Travel 2027', total: 1000, due: D(14), sub: 1301, pays: [{ id: 2, amount: 150, at: D(-2), method: 'Bank Transfer', status: 'Under Review', ref: 'TXN-94821' }, { id: 1, amount: 350, at: D(-25), method: 'Wallet', status: 'Approved', ref: 'TXN-77410' }] },
    { id: 2, uid: 'INV-002', name: 'Aventura - Go Local', total: 980, due: D(-30), sub: 1190, pays: [{ id: 4, amount: 480, at: D(-45), method: 'Wallet', status: 'Approved', ref: 'TXN-61077' }, { id: 3, amount: 500, at: D(-60), method: 'Bank Transfer', status: 'Approved', ref: 'TXN-58813' }] },
  ] as any[],
  notifs: [
    { id: 1, k: 'hi', t: 'Welcome to Levntura', d: 'Your journey starts here. Complete your profile to unlock everything.', at: D(0, 9), unread: true, to: 'settings' },
    { id: 2, k: 'program', t: 'New program available', d: 'A new opportunity has just been added. Take a look before applications close.', at: D(0, 8), unread: true, to: 'programs' },
    { id: 3, k: 'doc', t: 'Your application is ready', d: 'Start filling out your application whenever you’re ready.', at: D(-1), unread: false, to: 'home?tab=application' },
    { id: 4, k: 'pay', t: 'Payment due', d: 'Complete your payment to continue with your application.', at: D(-1, 10), unread: false, to: 'invoices' },
    { id: 5, k: 'cal', t: 'New appointment', d: 'You have a new appointment that needs your confirmation.', at: D(-1, 9), unread: false, to: 'appointments' },
  ] as any[],
  seen: [] as number[],
  cv: { started: true, photo: '/img/avatar.webp', first: 'Saeed', last: 'Gamal', city: 'Cairo', country: 'Egypt', email: 'saeed@example.com', phone: '+20 100 123 4567', title: '', summary: '', edu: [] as any[], work: [] as any[], vol: [] as any[], tech: [] as string[], soft: [] as string[], comp: [] as string[], langs: [] as any[] },
  flags: { load: '' as '' | 'loading' | 'error', noProgram: false },
})
export type DB = ReturnType<typeof seed>
const KEY = 'sp-proto'
const load = (): DB => { try { const x = JSON.parse(localStorage.getItem(KEY) || ''); if (x.v === 3) return x } catch { } return seed() }
const Ctx = createContext<{ db: DB; set: (f: (d: DB) => void) => void; reset: () => void }>(null as any)
export const useDB = () => useContext(Ctx)
export function Store({ children }: { children: ReactNode }) {
  const [db, s] = useState<DB>(load)
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(db)) } catch { } }, [db])
  return <Ctx.Provider value={{ db, set: f => s(o => { const n = structuredClone(o); f(n); return n }), reset: () => s(seed()) }}>{children}</Ctx.Provider>
}

/* ---------- Rules read from the live portal ---------- */
export const useSub = () => { const { db, set } = useDB(); const sub = db.flags.noProgram ? undefined : db.subs.find(s => s.id === db.current) || db.subs[0]; return { sub: sub as Sub, upd: (f: (s: Sub, d: DB) => void) => set(d => f(d.subs.find(s => s.id === sub!.id)!, d)) } }
export const placeMode = (s: Sub) => { const a = s.placements.apps; return !a.length ? 'browse' : a.some(x => x.status === 'APPROVED') ? 'approved' : a.some(x => x.status === 'PENDING') ? 'pending' : 'rejected' }
export const visaOk = (s: Sub) => s.visa[0]?.result === 'Approved'
/** Pending submissions only see Summary + Program Info; Visa needs an unlocked submission; Flight needs an approved latest visa result. */
export const tabsOf = (s: Sub): [string, string][] => s.status === 'PENDING' ? [['summary', 'Summary'], ['program-info', 'Program Info']] : ([['summary', 'Summary'], ['program-info', 'Program Info'], ['stages', 'Stages'], ['documents', 'Documents'], ['application', 'Application'], s.placements.on && ['placement', 'Placements'], !s.visaLocked && ['visa-info', 'Visa Info'], visaOk(s) && ['flight-info', 'Flight Info']] as any[]).filter(Boolean)
export const missingDocs = (s: Sub) => s.docs.filter(d => !d.file || d.status === 'Rejected')
export const isAnswered = (v: any) => Array.isArray(v) ? v.length > 0 : typeof v === 'object' && v ? !!v.n : !!v
export const appProgress = (s: Sub) => { const r = SECTIONS.flatMap(x => x.qs).filter(q => q.req); return s.app.status === 'notStarted' ? 0 : Math.round(r.filter(q => isAnswered(s.app.answers[q.id])).length / r.length * 100) }
export const ruleDone = (s: Sub, r: string, i: number, cv?: any) => {
  if (i < s.stage) return true
  if (i > s.stage) return false
  const doc = (n: string) => s.docs.find(d => d.name === n)?.status === 'Approved'
  return ({ Agreement: s.provided.length > 0, Passport: doc('Passport'), 'Proof of Student': doc('Proof of Student'), CV: !!cv?.title, Application: s.app.status === 'approved', 'Interview date added': s.visa.length > 0, 'Interview attended': !!s.visa[0] && s.visa[0].result !== 'Not Yet', 'Passport collected': true, 'Flight info added': !!s.flights.destination } as any)[r] ?? false
}
export const money = (n: number) => '$' + n.toLocaleString('en-US')
export const inv = (i: any) => { const sum = (s: string) => i.pays.filter((p: any) => p.status === s).reduce((a: number, p: any) => a + p.amount, 0); const paid = sum('Approved'), pending = sum('Under Review'), rem = i.total - paid; return { paid, pending, rem, label: rem <= 0 ? 'Paid' : dayjs(i.due).isBefore(dayjs()) ? 'Overdue' : paid ? 'Partially Paid' : pending ? 'Pending' : 'Unpaid', tone: rem <= 0 ? 'success' : dayjs(i.due).isBefore(dayjs()) ? 'error' : 'primary' } }
export const upcoming = (a: any) => dayjs(a.end).isAfter(dayjs())
export const APPT: Record<string, [string, string]> = { PENDING_CONFIRMATION: ['Need to be confirmed', 'alert'], COMPLETED: ['Confirmed', 'success'], CANCELLED: ['Canceled', 'error'], IN_PROGRESS: ['In Progress', 'alert'], NO_SHOW: ['No Show', 'error'], SCHEDULED: ['Scheduled', 'alert'], RESCHEDULED: ['Rescheduled', 'alert'] }
