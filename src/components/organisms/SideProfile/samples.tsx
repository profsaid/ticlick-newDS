import type { LeadCardsData, ParticipantCardsData } from './sections';

/** Prototype v1.0.0 sample leads, as `pvSec` shows them (read from the prototype's own sample data). */
export const LEAD_L2 = {
  header: { name: 'Youssef Tarek', code: '#9847327', email: 'youssef.tarek@mail.com', phone: '+20 1001234834', assigned: 'Aya Alaa', source: 'Website', lead: { status: 'Qualified', rank: 'Hot' }, position: 3 },
  cards: {
    email: 'youssef.tarek@mail.com', phone: '+20 1001234834', whatsapp: ['+20', '1101235182'], dob: '2004-03-03', gender: 'Male', english: 'Advanced', source: 'Website',
    application: { answers: 6, questions: 11, degree: 'Bachelor Degree', major: 'Engineering', year: 'Third' },
    programs: ['Au Pair USA', 'Business in the UK', 'Law in Ireland'], enrolledIn: [],
    majors: ['MSc Finance · LMU Munich', 'BEng Civil Engineering · University of Debrecen', 'BEng Civil Engineering · University of Bristol'],
    university: 'Alexandria University',
    screening: {},
    notes: { notes: [], openTasks: '2 · next due 3 Dec' },
    logs: [['Record updated', '2d ago'], ['Note added', '3d ago'], ['Assigned to Aya Alaa', '6d ago']],
  } satisfies LeadCardsData,
};

export const LEAD_L9 = {
  header: { name: 'Adam Fathy', code: '#9847586', email: 'adam.fathy@mail.com', phone: '+20 1001235793', assigned: 'Ahmad Al-Mashaikh', source: 'WhatsApp', lead: { status: 'Interested', rank: 'Cold' }, position: 9 },
  cards: {
    email: 'adam.fathy@mail.com', phone: '+20 1001235793', whatsapp: null, dob: '', gender: 'Female', english: '', source: 'WhatsApp',
    application: { answers: 5, questions: 11, degree: 'Master Degree', major: 'Business', year: 'Second' },
    programs: ['Hospitality in Dubai', 'Computer Science in the Netherlands'], enrolledIn: [],
    majors: ['BSc Business Administration · Autonomous University of Barcelona'],
    university: 'Nile University',
    screening: {
      date: '2026-11-28', notes: [],
      interview: { type: 'Online', title: 'Screening interview', time: '11:30', tz: 'Africa/Cairo (GMT+2)', platform: 'Zoom', link: 'https://meet.google.com/abc-defg-hij', who: 'Ehab Mutaweaa' },
    },
    notes: {
      next: { date: '2026-12-04', channel: 'WhatsApp', state: 'Upcoming' },
      notes: [
        { t: 'Asked about the visa interview dates — follow up on Thursday.', by: 'Mohamed Saeed', at: '3 Dec 2026', fu: { date: '2026-12-04', channel: 'WhatsApp', state: 'Upcoming' } },
        { t: 'Called, no answer. Will try again tomorrow.', by: 'Saad Mohamed', at: '1 Dec 2026' },
      ],
      openTasks: '1 · next due 10 Dec',
    },
    logs: [['Record updated', '2d ago'], ['Note added', '3d ago'], ['Assigned to Ahmad Al-Mashaikh', '6d ago']],
  } satisfies LeadCardsData,
};

export const LEAD_L3 = {
  header: { name: 'Mariam Haddad', code: '#9847364', email: 'mariam.haddad@mail.com', phone: '+20 1001234971', assigned: 'Mohamed Saeed', source: 'WhatsApp', lead: { status: 'Interested', rank: 'Cold' }, position: 4 },
  cards: {
    email: 'mariam.haddad@mail.com', phone: '+20 1001234971', whatsapp: null, dob: '2005-04-04', gender: 'Female', english: 'Upper intermediate', source: 'WhatsApp',
    application: { answers: 7, questions: 11, degree: 'Master Degree', major: 'Pharmacy', year: 'Fourth' },
    programs: ['Hospitality in Dubai', 'Computer Science in the Netherlands', 'WT USA', 'Au Pair USA'], enrolledIn: [],
    majors: ['BSc Computer Science · The University of Manchester'],
    university: '',
    screening: {
      date: '2026-11-28', notes: [],
      interview: { type: 'Online', title: 'Screening interview', time: '15:30', tz: 'Africa/Cairo (GMT+2)', platform: 'Zoom', link: 'https://meet.google.com/abc-defg-hij', who: 'Aya Alaa' },
    },
    notes: { notes: [], openTasks: '3 · next due 4 Dec' },
    logs: [['Record updated', '2d ago'], ['Note added', '3d ago'], ['Assigned to Mohamed Saeed', '6d ago']],
  } satisfies LeadCardsData,
};

export const PARTICIPANT_PX13 = {
  header: { name: 'Mostafa Haddad', code: '#12686', email: 'mostafa.haddad@mail.com', phone: '+20 1044434603', assigned: 'Ehab Mutaweaa', partner: '', program: 'Internship', stage: 'Travel', position: 14 },
  cards: {
    email: 'mostafa.haddad@mail.com', phone: '+20 1044434603', gender: 'Female', english: 'Upper intermediate', dob: '2008-01-01',
    application: { id: 'APP-2611013', percent: 64, done: 7, sections: 11, status: 'In progress' },
    stages: { current: 'Travel', stepsDone: 0, stepsTotal: 2, next: 'Pre-departure briefing' },
    documents: { approved: 2, pending: 1, rejected: 1, notUploaded: 1, missing: ['CV', 'Medical Certificate'], other: { count: 1, names: 'Host company notes' } },
    resume: { updated: '12 Nov 2026', filled: 4, total: 6, sections: 'Profile · Education · Work Experience · Skills · Languages' },
    placement: { position: 'Food Service', company: 'Cedar Point', location: 'Anaheim, California', state: 'Rejected', applied: 1, interested: 1, assigned: 1 },
    appointments: { upcoming: 1, past: 1, next: { day: '14', month: 'Dec', title: 'Job Interview', when: '11:30 AM · Google Meet', status: 'Upcoming' } },
    payments: { invoice: '#INV-26-0713', status: 'Unpaid', paid: 0, total: 2878 },
    visa: { status: 'Approved', interview: '10 Mar 2027' },
    flight: { flight: '02 Jun 2027 · CAI → JFK', arrival: '02 Jun 2027 · 6:40 PM' },
    notes: { notes: [], openTasks: '1 · next due 14 Dec' },
    logs: [['Invoice paid', '3d ago'], ['Note added', '3d ago'], ['Passport uploaded', '5d ago']],
  } satisfies ParticipantCardsData,
};

export const PARTICIPANT_PX0 = {
  header: { name: 'Omar Khaled', code: '#12699', email: 'omar.khaled@mail.com', phone: '+20 1044331656', assigned: 'Mohamed Saeed', partner: 'Elif Campus German', program: 'Travel in Turkey', stage: 'Profile', position: 1, leadOf: { status: 'No Answer', rank: 'Hot' } },
  cards: {
    email: 'omar.khaled@mail.com', phone: '+20 1044331656', gender: 'Male', english: 'Beginner', dob: '2002-01-01', screening: { date: '2026-11-28', time: '10:00 AM' },
    application: { id: 'APP-2611000', percent: 9, done: 1, sections: 11, status: 'In progress' },
    stages: { current: 'Profile', stepsDone: 0, stepsTotal: 3, next: 'Application form' },
    documents: { approved: 3, pending: 0, rejected: 1, notUploaded: 1, missing: ['Photo', 'Bank Statement'], other: { count: 1, names: 'Contract' } },
    payments: { invoice: '#INV-26-0700', status: 'Paid', paid: 2878, total: 2878 },
    notes: { notes: [], openTasks: 'None' },
    logs: [['Stage changed to Profile', 'Today'], ['Note added', '3d ago'], ['Passport uploaded', '5d ago']],
  } satisfies ParticipantCardsData,
  programs: [{ id: 'PX0', label: 'Travel in Turkey' }, { id: 'ST0', label: 'Engineering in Germany' }],
};
