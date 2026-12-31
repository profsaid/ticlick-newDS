/* prototype: Follow-ups counts Leads as 1500 until the Leads page has been drawn, then as that page counts them (1385) */
let seen = false;
export const markLeadsSeen = () => { seen = true; };
export const leadsTabCount = () => (seen ? '1385' : '1500');
