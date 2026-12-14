import type { DocumentsTabItem } from '@/components/organisms/DocumentsTab';
import type { AppointmentItem } from '@/components/organisms/AppointmentsTab';
import type { ResumeSection } from '@/components/organisms/ResumeTab';

/** The participant profile tabs' sample content — the prototype's (`pgProfile` Documents / Resume / Appointments / Payments / Activity Logs). */
export const PP_DOCS_REQUIRED: DocumentsTabItem[] = [
  { id: 'd1', kind: 'required', name: 'Passport', status: 'Approved', at: '14 Nov 2026' },
  { id: 'd2', kind: 'required', name: 'Photo', status: 'Rejected', at: '21 Nov 2026' },
  { id: 'd3', kind: 'required', name: 'CV', status: 'Approved', at: '12 Nov 2026' },
  { id: 'd4', kind: 'required', name: 'Bank Statement', status: 'Not uploaded' },
  { id: 'd5', kind: 'required', name: 'Medical Certificate', status: 'Approved', at: '10 Nov 2026' },
];
export const PP_DOCS_OTHER: DocumentsTabItem[] = [{ id: 'XP0', kind: 'provided', name: 'Contract', status: 'Visible', by: 'Saad Mohamed', at: '18 Nov 2026' }];

export const PP_RESUME = {
  initials: 'SG', name: 'Saeed Gamal', title: 'Senior Product Designer', contact: 'Cairo, Egypt | mail@gmail.com | +201234567890',
  sections: [
    { heading: 'Profile', body: <p>Based in Egypt, dedicated to designing intuitive digital products that simplify lives and enhance user satisfaction.</p> },
    { heading: 'Education', body: <div className="flex justify-between"><b className="font-medium text-grey-1000">Mansoura University - Computer Science</b><span className="text-grey-600">(3.4 GPA, Egypt, Jan 2010 - Mar 2015)</span></div> },
    { heading: 'Work Experience', body: <><div className="flex justify-between"><b className="font-medium text-grey-1000">Product Designer at Ticlick</b><span className="text-grey-600">(Jordan, Full-Time, Jan 2012 - May 2014)</span></div><p className="mt-1">Gathering and analyzing business requirements, supporting user research and designing interactive interfaces.</p></> },
    { heading: 'Skills', body: <><b className="font-medium text-grey-1000">Technical Skills</b><p>Business Analysis, User Research, Information Architecture, Interaction Design.</p><b className="font-medium text-grey-1000 block mt-2">Soft Skills</b><p>Empathy, Problem Solving, Team Work, Responsibility.</p></> },
  ] as ResumeSection[],
};

const who = { name: 'Saeed Gamal', email: 'Saeed@Microsoft.com' };
export const PP_APPTS: AppointmentItem[] = [
  { id: 'a1', day: '20', month: 'Sept', who, role: 'Restaurant Manager', company: 'Company Name', location: 'meet', locationText: 'Google Meeting', status: 'Pending Schedule', action: 'Join Meeting' },
  { id: 'a2', day: '21', month: 'Sept', who, role: 'Product Design Lead', company: 'Microsoft', location: 'place', locationText: 'Egypt, Cairo', status: 'Confirmed Schedule', action: 'Go Location' },
  { id: 'a3', day: '22', month: 'Sept', who, role: 'Product Design Lead', company: 'Microsoft', location: 'place', locationText: 'Egypt, Cairo', status: 'Done', action: 'Meeting Notes' },
  { id: 'a4', day: '23', month: 'Sept', who, role: 'Product Design Lead', company: 'Microsoft', location: 'place', locationText: 'Egypt, Cairo', status: 'Declined Schedule', action: 'Meeting Notes' },
  { id: 'a5', day: '24', month: 'Sept', who, role: 'Product Design Lead', company: 'Microsoft', location: 'place', locationText: 'Egypt, Cairo', status: 'No Show', action: 'Reschedule' },
  { id: 'a6', day: '24', month: 'Sept', who, role: 'Product Design Lead', company: 'Microsoft', location: 'place', locationText: 'Egypt, Cairo', status: 'No Show', action: 'Reschedule' },
];

export const PP_INVOICES = [
  { id: 'i1', invoice: '#INV-26-0030', created: '02 Nov 2026', product: 'WT USA', amount: '2878.00', balance: '2678.00', status: 'Partially Paid' },
  { id: 'i2', invoice: '#INV-26-0026', created: '22 Oct 2026', product: 'English in UK', amount: '200.00', balance: '9.00', status: 'Partially Paid' },
  { id: 'i3', invoice: '#INV-26-0020', created: '11 May 2026', product: 'Camp Counselor', amount: '790.00', balance: '790.00', status: 'Open' },
  { id: 'i4', invoice: '#INV-25-0008', created: '08 Sep 2025', product: 'Camp Counselor', amount: '890.00', balance: '0.00', status: 'Paid' },
];

export const PP_LOG_PERIODS = [
  { title: 'Today', entries: [], empty: true },
  { title: 'Earlier this week', entries: [{ actor: 'Ahmad Al-Mashaikh', action: 'changed the status to Contacted', time: '20 Nov · 2:11 PM' }] },
  { title: 'Earlier this month', entries: [] },
  { title: 'Older', entries: [] },
];
