// Extracted from the prototype's stage action messages (`const D`, 27 Dec): stage key → [rule name, outcome, when line, WhatsApp, email subject, SMS, extra variables].
export type ActionDef = readonly [string, string, string, string, string, string, string[]?];
export const ACTION_DEFS: Record<string, ReadonlyArray<ActionDef>> = {
 "Shortlist": [
  [
   "Lead Review",
   "Approve & Start Application",
   "you approve the lead",
   "Hi {name}, good news! {agency} approved your request for {major} at {university}. You can now start filling in your application from your portal.",
   "You can start your application",
   "{agency}: Hi {name}, you're approved for {university}. Start your application in the portal."
  ],
  [
   "Lead Review",
   "Rejection",
   "you reject the lead",
   "Hi {name}, thank you for your interest in {major} at {university}. We can't move forward with this application. Reply here if you'd like to talk about other options.",
   "Update on your request",
   "{agency}: Hi {name}, we can't move forward with {university}. Contact us about other options."
  ]
 ],
 "Preparing": [
  [
   "Application Review",
   "Approve and move",
   "you approve the application and move it",
   "Hi {name}, your application and documents for {university} are approved. Next, we submit them to the university.",
   "Your application is approved",
   "{agency}: Hi {name}, your application for {university} is approved. We'll submit it next."
  ],
  [
   "Application Review",
   "Return",
   "you return the application to the student",
   "Hi {name}, your application for {university} needs a few changes. Open your portal to see our comments and send it again.",
   "Your application needs changes",
   "{agency}: Hi {name}, your {university} application needs changes. Check your portal."
  ],
  [
   "Application Review",
   "Rejection",
   "you reject the application",
   "Hi {name}, we can't continue with your application for {major} at {university}. Reply here if you have any questions.",
   "Update on your application",
   "{agency}: Hi {name}, we can't continue with your {university} application. Contact us with any questions."
  ]
 ],
 "Uni Application": [
  [
   "Submission",
   "Submitted",
   "you mark the application as submitted",
   "Hi {name}, we submitted your application for {major} to {university}. We'll message you as soon as they answer.",
   "Your application was submitted",
   "{agency}: Hi {name}, your application was submitted to {university}."
  ]
 ],
 "Offer": [
  [
   "School Decision",
   "Accepted",
   "you record that the school accepted",
   "Congratulations {name}! {university} sent you an offer for {major}. Open your portal to see it and tell us your decision.",
   "You have an offer from {university}",
   "{agency}: Congratulations {name}! You have an offer from {university}."
  ],
  [
   "School Decision",
   "Rejected",
   "you record that the school rejected",
   "Hi {name}, {university} didn't accept your application for {major} this time. Reply here and we'll go through your next options.",
   "Answer from {university}",
   "{agency}: Hi {name}, {university} didn't accept your application. Contact us about next options."
  ],
  [
   "School Decision",
   "Waitlist",
   "you record a waitlist",
   "Hi {name}, {university} put your application for {major} on its waitlist. We'll message you when they decide.",
   "You're on the waitlist",
   "{agency}: Hi {name}, you're on the waitlist at {university}."
  ],
  [
   "School Decision",
   "Interview Requested",
   "you schedule the school interview",
   "Hi {name}, {university} would like to interview you on {date} at {time}. The details are in your portal.",
   "Interview with {university}",
   "{agency}: Hi {name}, interview with {university} on {date} at {time}.",
   [
    "date",
    "time"
   ]
  ],
  [
   "School Decision",
   "More Info Requested",
   "you record that the school asked for more information",
   "Hi {name}, {university} asked for more information about your application. Please send it by {date} from your portal.",
   "{university} needs more information",
   "{agency}: Hi {name}, {university} needs more information by {date}. Check your portal.",
   [
    "date"
   ]
  ]
 ],
 "Deposit": [
  [
   "Student Decision",
   "Accepts",
   "you record that the student accepted",
   "Hi {name}, we recorded that you accepted the offer from {university}. We'll message you when the final offer arrives.",
   "Your decision is recorded",
   "{agency}: Hi {name}, your acceptance for {university} is recorded."
  ],
  [
   "Student Decision",
   "Declines",
   "you record that the student declined",
   "Hi {name}, we recorded that you declined the offer from {university} and closed this application. Reply here if this isn't right.",
   "You declined the offer",
   "{agency}: Hi {name}, your {university} application is closed as you declined the offer."
  ],
  [
   "Student Decision",
   "Asks to defer",
   "you record the deferral request",
   "Hi {name}, we recorded your request to defer {major} at {university} to {new_intake}. We'll message you when the university answers.",
   "Your deferral request",
   "{agency}: Hi {name}, your request to defer to {new_intake} is recorded.",
   [
    "new_intake"
   ]
  ],
  [
   "Deferral Answer",
   "Approved by school",
   "you record that the school approved the deferral",
   "Hi {name}, {university} approved your deferral. Your new intake is {intake}.",
   "Your deferral is approved",
   "{agency}: Hi {name}, deferral approved. New intake: {intake}."
  ],
  [
   "Deferral Answer",
   "Rejected by school",
   "you record that the school rejected the deferral",
   "Hi {name}, {university} didn't approve your deferral. Your current offer still stands. Tell us how you'd like to continue.",
   "Your deferral wasn't approved",
   "{agency}: Hi {name}, {university} didn't approve your deferral. Contact us."
  ]
 ],
 "Final Offer": [
  [
   "Final Offer",
   "Final offer recorded",
   "you record the final offer",
   "Congratulations {name}! Your final offer from {university} is here. You can find the document in your portal.",
   "Your final offer from {university}",
   "{agency}: Congratulations {name}! Your final offer from {university} is here."
  ]
 ],
 "Visa": [
  [
   "Visa Result",
   "Approved",
   "you record an approved visa",
   "Good news {name}, your visa is approved. Tell us when you receive it.",
   "Your visa is approved",
   "{agency}: Good news {name}, your visa is approved."
  ],
  [
   "Visa Result",
   "Visa received",
   "you record that the visa was received",
   "Hi {name}, we recorded that you received your visa.",
   "Your visa is recorded",
   "{agency}: Hi {name}, your visa is recorded."
  ],
  [
   "Visa Result",
   "Refused",
   "you record a refused visa",
   "Hi {name}, your visa wasn't approved this time. Reply here and we'll go through your options together.",
   "Update on your visa",
   "{agency}: Hi {name}, your visa wasn't approved. Contact us about your options."
  ],
  [
   "Visa Result",
   "Administrative hold",
   "you record an administrative hold",
   "Hi {name}, your visa is on administrative hold. The embassy needs more time. We'll message you when there's news.",
   "Your visa needs more time",
   "{agency}: Hi {name}, your visa is on administrative hold. We'll keep you posted."
  ]
 ],
 "Flight": [
  [
   "Flight Info",
   "Flight info added",
   "you add the flight info",
   "Hi {name}, your flight details are saved. Please check them in your portal.",
   "Your flight details",
   "{agency}: Hi {name}, your flight details are saved. Check them in your portal."
  ]
 ],
 "Join": [
  [
   "Join",
   "Join confirmed",
   "you confirm that the student joined",
   "Congratulations {name}! You've officially joined {university}. We wish you a great start.",
   "Welcome to {university}",
   "{agency}: Congratulations {name}! You've joined {university}."
  ]
 ]
} as unknown as Record<string, ReadonlyArray<ActionDef>>;
