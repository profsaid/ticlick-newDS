/** Sample data for the field stories — the prototype's own (`LEAD_ST`, `UNIS`, `PROG_OPTS`, `LABELS`, `FC_DEF`). */
export const LEAD_ST = ['Qualified', 'High Q', 'No Answer', 'Contacted', 'Canceled', 'Interested', 'Price', 'Enrolled', 'Screened', 'Not Qualified'];
export const NEU = 'bg-grey-100 text-grey-800';
export const STAT_CLS: Record<string, string> = Object.fromEntries(LEAD_ST.map((s) => [s, NEU]));
export const UNIS = ['Cairo University', 'Ain Shams University', 'Alexandria University', 'Mansoura University', 'Helwan University', 'Assiut University', 'Zagazig University', 'German University in Cairo', 'American University in Cairo', 'Nile University'];
export const PROGS = ['Travel in Turkey', 'WT USA', 'English in UK', 'Internship', 'Camp Counselor', 'Summer Work & Travel', 'Au Pair USA', 'Teach Abroad', 'Volunteer in Spain', 'Hospitality in Dubai', 'Engineering in Germany', 'Business in the UK', 'Medicine in Hungary', 'Design in Italy', 'Computer Science in the Netherlands', 'Fashion in France', 'Law in Ireland', 'Architecture in Spain'];
export const ENG = ['Beginner', 'Lower intermediate', 'Intermediate', 'Upper intermediate', 'Advanced'];
export const PEOPLE = ['Mohamed Saeed', 'Ahmad Al-Mashaikh', 'Saad Mohamed', 'Aya Alaa', 'Ehab Mutaweaa'];
export const LABELS: [string, string][] = [['Design', 'bg-pink-100 text-pink-700'], ['VIP', 'bg-teal-100 text-teal-700'], ['Urgent', 'bg-red-100 text-red-600'], ['Scholarship', 'bg-blue-100 text-blue-700'], ['Returning', 'bg-primary-100 text-primary-1000'], ['Docs missing', 'bg-yellow-100 text-yellow-800']];
export const EMAIL_RULE = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || 'Enter a valid email, like name@mail.com';
export const MEETING_NOTE = 'Asked about visa timing and whether the program covers housing. Wants a call after 6 PM.';
