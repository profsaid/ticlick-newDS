import type { NotificationItem, NotificationTask, NotificationWithdrawal } from './NotificationsPanel';

/** The prototype's sample notifications (`NTF_SEED`). */
export const NOTIFICATIONS: NotificationItem[] = [
 {
  "id": 0,
  "icon": "👋",
  "title": "Welcome to Ticlick!",
  "body": "Your journeys start here. Complete your profile to unlock everything.",
  "time": "Now",
  "day": "t",
  "unread": false
 },
 {
  "id": 1,
  "icon": "user",
  "title": "Complete your profile",
  "body": "A few more details are needed before you can continue.",
  "time": "12:30 AM",
  "day": "t",
  "unread": true
 },
 {
  "id": 2,
  "icon": "prog",
  "title": "New program available",
  "body": "A new opportunity has just been added. Take a look before applications close.",
  "time": "12:30 AM",
  "day": "y",
  "unread": true
 },
 {
  "id": 3,
  "icon": "timer",
  "title": "Application deadline approaching",
  "body": "Don’t miss your chance. Submit your application before the deadline.",
  "time": "12:30 AM",
  "day": "y",
  "unread": true
 },
 {
  "id": 4,
  "icon": "doc",
  "title": "Your application is ready",
  "body": "Start filling out your application whenever you’re ready.",
  "time": "12:30 AM",
  "day": "y",
  "unread": false
 },
 {
  "id": 5,
  "icon": "ask",
  "title": "Action required for your application",
  "body": "Some sections need to be updated before we can continue.",
  "time": "12:30 AM",
  "day": "y",
  "unread": false
 },
 {
  "id": 6,
  "icon": "🎉",
  "title": "Application approved",
  "body": "Congratulations! You can now move to the next step.",
  "time": "12:30 AM",
  "day": "y",
  "unread": false
 },
 {
  "id": 7,
  "icon": "receipt",
  "title": "Payment due",
  "body": "Complete your payment to continue with your application.",
  "time": "12:30 AM",
  "day": "y",
  "unread": false
 },
 {
  "id": 8,
  "icon": "bell",
  "title": "Payment reminder",
  "body": "Your payment deadline is coming up soon.",
  "time": "12:30 AM",
  "day": "y",
  "unread": false
 },
 {
  "id": 9,
  "icon": "receipt",
  "title": "Payment overdue",
  "body": "Please complete your payment as soon as possible.",
  "time": "12:30 AM",
  "day": "y",
  "unread": false
 },
 {
  "id": 10,
  "icon": "calOk",
  "title": "Appointment scheduled",
  "body": "Your appointment has been added to your timeline.",
  "time": "12:30 AM",
  "day": "y",
  "unread": false
 },
 {
  "id": 11,
  "icon": "cal",
  "title": "Upcoming appointment",
  "body": "Don’t forget your appointment tomorrow.",
  "time": "12:30 AM",
  "day": "y",
  "unread": false
 },
 {
  "id": 12,
  "icon": "calX",
  "title": "Appointment cancelled",
  "body": "Your appointment has been cancelled. Please schedule a new one if needed.",
  "time": "12:30 AM",
  "day": "y",
  "unread": false
 },
 {
  "id": 13,
  "icon": "brief",
  "title": "Choose your placements",
  "body": "Select and rank your preferred placements.",
  "time": "12:30 AM",
  "day": "y",
  "unread": false
 },
 {
  "id": 14,
  "icon": "visa",
  "title": "Schedule your visa interview",
  "body": "Add your interview details once your appointment is confirmed.",
  "time": "12:30 AM",
  "day": "y",
  "unread": false
 },
 {
  "id": 15,
  "icon": "🎉",
  "title": "Visa approved",
  "body": "Congratulations! You’re one step closer to your journey.",
  "time": "12:30 AM",
  "day": "y",
  "unread": false
 },
 {
  "id": 16,
  "icon": "plane",
  "title": "Add your flight details",
  "body": "Share your travel itinerary so we can keep your journey updated.",
  "time": "12:30 AM",
  "day": "y",
  "unread": false
 },
 {
  "id": 17,
  "icon": "plane",
  "title": "Your trip is almost here ✈️",
  "body": "Your departure date is getting close. Make sure you’re ready to travel.",
  "time": "12:30 AM",
  "day": "y",
  "unread": false
 },
 {
  "id": 18,
  "icon": "plane",
  "title": "Return flight reminder",
  "body": "Don’t forget to add or review your return flight details.",
  "time": "12:30 AM",
  "day": "y",
  "unread": false
 },
 {
  "id": 19,
  "icon": "abroad",
  "title": "Welcome abroad!",
  "body": "We hope you have an amazing experience. Stay connected through the app.",
  "time": "12:30 AM",
  "day": "y",
  "unread": false
 },
 {
  "id": 20,
  "icon": "news",
  "title": "New announcement",
  "body": "There’s an important update waiting for you.",
  "time": "12:30 AM",
  "day": "y",
  "unread": false
 },
 {
  "id": 21,
  "icon": "task",
  "title": "New task assigned",
  "body": "Complete your latest requirement to stay on track.",
  "time": "12:30 AM",
  "day": "y",
  "unread": false
 },
 {
  "id": 22,
  "icon": "gift",
  "title": "Invite your friends",
  "body": "Help someone start their journey and earn rewards together.",
  "time": "12:30 AM",
  "day": "y",
  "unread": false
 },
 {
  "id": 23,
  "icon": "avatar",
  "title": "Invite your friends",
  "body": "Help someone start their journey and earn rewards together.",
  "time": "12:30 AM",
  "day": "y",
  "unread": false
 }
];

/** The prototype's open tasks (`bellTasks()`: `S.T.tasks` that are not Closed). */
export const NOTIFICATION_TASKS: NotificationTask[] = [
  { id: 'TK0', name: 'Review application', code: 'TSK-26-0034', due: '30 Nov 2026', priority: 'Low', status: 'In progress' },
  { id: 'TK2', name: 'Call back about fees', code: 'TSK-26-0031', due: '23 Oct 2026', priority: 'Urgent', status: 'Overdue' },
  { id: 'TK3', name: 'Send contract', code: 'TSK-26-0030', due: '25 Oct 2026', priority: 'Medium', status: 'Open' },
  { id: 'TK4', name: 'Interview prep', code: 'TSK-26-0029', due: '14 Oct 2026', priority: 'High', status: 'Overdue' },
];

/** The prototype's withdrawal requests (`bellWd()`: Active participants with a request, from every program). */
/** Every open withdrawal request of the Cultural Exchange participants (prototype `wdAllL()`), with the staff member each participant is assigned to.
 * 9 Dec 19:44: requests with no assignee were given to the signed-in staff member (`ME`) in the sample data. Study Abroad requests are `SA_WITHDRAWALS`. */
export const NOTIFICATION_WITHDRAWALS: NotificationWithdrawal[] = [
  { id: 'PX8', name: 'Salma Helmy', program: 'Volunteer in Spain', why: 'I want to join next year instead.', at: '23 Nov 2026', assigned: 'Mohamed Saeed' },
  { id: 'PX429', name: 'Adam Ramadan', program: 'Hospitality in Dubai', why: 'I got a job offer and can’t travel this summer.', at: '22 Nov 2026', assigned: 'Ahmad Al-Mashaikh' },
  { id: 'PX850', name: 'Rana Hussein', program: 'Travel in Turkey', why: 'My family can’t cover the program fees.', at: '21 Nov 2026', assigned: 'Saad Mohamed' },
  { id: 'PX1271', name: 'Tamer Wagdy', program: 'WT USA', why: 'I want to join next year instead.', at: '20 Nov 2026', assigned: 'Mohamed Saeed' },
  { id: 'PX1692', name: 'Farah Yassin', program: 'English in UK', why: 'I got a job offer and can’t travel this summer.', at: '23 Nov 2026', assigned: 'Aya Alaa' },
  { id: 'PX2113', name: 'Mostafa Said', program: 'Internship', why: 'My family can’t cover the program fees.', at: '22 Nov 2026', assigned: 'Ehab Mutaweaa' },
  { id: 'PX2955', name: 'Ali Shawky', program: 'Summer Work & Travel', why: 'I got a job offer and can’t travel this summer.', at: '20 Nov 2026', assigned: 'Mohamed Saeed' },
];
/** The Study Abroad requests of the applications assigned to the signed-in staff member (prototype `bellWd()`, 15 Dec): listed after the Cultural Exchange ones. */
export const SA_WITHDRAWALS: NotificationWithdrawal[] = [
  { id: 'SS571', name: 'Fady Essam', sa: 'Business in the UK', program: 'Business in the UK · University of Liverpool', why: 'I got a better offer from another university', at: 'Today', assigned: 'Mohamed Saeed' },
  { id: 'SS2960', name: 'Reem Said', sa: 'Engineering in Germany', program: 'Engineering in Germany · University of Bonn', why: 'I want to apply next intake instead', at: '2 days ago', assigned: 'Mohamed Saeed' },
  { id: 'SS3751', name: 'Ali Kamal', sa: 'Architecture in Spain', program: 'Architecture in Spain · University of Málaga', why: 'I got a better offer from another university', at: 'Today', assigned: 'Mohamed Saeed' },
  { id: 'SS5610', name: 'Khaled Zaki', sa: 'Business in the UK', program: 'Business in the UK · University of Leeds', why: 'I want to apply next intake instead', at: '2 days ago', assigned: 'Mohamed Saeed' },
  { id: 'SS6132', name: 'Mostafa Lotfy', sa: 'Fashion in France', program: 'Fashion in France · Université de Strasbourg', why: 'I got a better offer from another university', at: 'Today', assigned: 'Mohamed Saeed' },
  { id: 'SS8521', name: 'Farah Sabry', sa: 'Computer Science in the Netherlands', program: 'Computer Science in the Netherlands · Erasmus University Rotterdam', why: 'I want to apply next intake instead', at: '2 days ago', assigned: 'Mohamed Saeed' },
  { id: 'SS10111', name: 'Khaled Khaled', sa: 'Design in Italy', program: 'Design in Italy · University of Pisa', why: 'I got a better offer from another university', at: 'Today', assigned: 'Mohamed Saeed' },
  { id: 'SS10641', name: 'Jana Ibrahim', sa: 'Engineering in Germany', program: 'Engineering in Germany · University of Freiburg', why: 'I can’t afford the tuition this year', at: 'Yesterday', assigned: 'Mohamed Saeed' },
  { id: 'SS11171', name: 'Ziad Helmy', sa: 'Fashion in France', program: 'Fashion in France · Université de Strasbourg', why: 'I want to apply next intake instead', at: '2 days ago', assigned: 'Mohamed Saeed' },
];
/** The signed-in staff member of the sample data (prototype `ME`). */
export const NOTIFICATION_ME = 'Mohamed Saeed';
/** The bell's Withdrawals tab lists only the requests of participants assigned to the signed-in staff member (prototype `bellWd()`, 9 Dec 19:44). */
export const myWithdrawals = (all: NotificationWithdrawal[], me = NOTIFICATION_ME) => all.filter((r) => r.assigned === me);
