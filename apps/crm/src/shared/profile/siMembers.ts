import type { Interviewer } from '@/components/organisms/ScheduleAppointmentDrawer';

/** Prototype `siMembers()`: the members who can run a screening interview. */
export const SI_MEMBERS: Interviewer[] = ['Mohamed Saeed', 'Ahmad Al-Mashaikh', 'Saad Mohamed', 'Aya Alaa', 'Ehab Mutaweaa'].map((n, i) => ({ id: `IM${i}`, name: n, email: `${n.toLowerCase().replace(/[^a-z]+/g, '.')}@ticlick.com`, title: ['Design Lead', 'Product Owner', 'Counselor', 'Counselor', 'Partner Manager'][i % 5]!, company: 'Ticlick' }));
