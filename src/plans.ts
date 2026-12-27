/** Plans, prices, limits and features. Keep in step with `plans.ts` and `planOffer.ts` in the app. */
export const rupees = (n: number) => '₹' + n.toLocaleString('en-IN');

/**
 * Rupees a month: `yearly` when paid once a year, `monthly` when paid each month. 0 is free. `code` is the app's name
 * for the plan, `limits` the short version for a plan's card on a phone.
 */
export const PLANS = [
  { name: 'Starter', code: 'lite', yearly: 0, monthly: 0, limits: '1 therapist, 50 visits a month', who: 'Students, and freelancers with a few patients' },
  { name: 'Solo', code: 'solo', yearly: 299, monthly: 429, limits: '1 therapist, 2 front desk logins, unlimited visits', who: 'Freelancers, home care and one-person clinics' },
  { name: 'Practice', code: 'clinic', yearly: 899, monthly: 1299, limits: '5 therapists, unlimited front desk and visits', who: 'Clinics with 2 to 5 therapists' },
  { name: 'Practice Pro', code: 'clinic_plus', yearly: 1499, monthly: 2099, limits: '10 therapists, unlimited front desk and visits', who: 'Run your clinic without being there. Control and profit in view, at any team size' },
];

/** One value per plan, smallest plan first. true and false show as a tick and a dash. */
export interface Row { name: string; about: string; values: (string | boolean)[]; soon?: true }
const U = 'Unlimited';
const from = (plan: number, name: string, about: string): Row => ({ name, about, values: PLANS.map((_, i) => i >= plan) });

export const LIMITS: Row[] = [
  // The login limit is here, not in a row of its own: few clinics reach it, but on Starter and Solo it is one.
  { name: 'Therapists', about: 'Everyone who treats patients. Logins for owners, managers and therapists: 1 on Starter and Solo, 8 on Practice, 15 on Practice Pro.', values: ['1', '1', '5', '10'] },
  { name: 'Front desk logins', about: 'Reception staff who book, bill and collect, at no extra cost.', values: ['None', '2', U, U] },
  { name: 'Visits a month', about: 'Each treatment session you log.', values: ['50', U, U, U] },
  { name: 'Exercise library', about: 'Exercises you can save for home programs.', values: ['10', U, U, U], soon: true },
  { name: 'Active home programs', about: 'Programs running at the same time.', values: ['5', U, U, U], soon: true },
];

/** What each plan adds, in the same order as PLANS. */
export const FEATURES: Row[][] = [
  [
    from(0, 'Assessments and notes', 'Body chart, range, MMT and dynamometer, special tests, red flags and outcome scores.'),
    from(0, 'Schedule and home visits', 'Appointments, waitlist and reminders you send on WhatsApp.'),
    from(0, 'Packages and payments', 'Sessions used, part payments, dues and a daily cash book.'),
    from(0, 'Revenue and visit charts', 'New patients, repeat visits, packages and revenue, month by month.'),
    from(0, 'Works offline', 'Visits and notes save on your device and sync later. Numbered bills need a connection.'),
    from(0, 'Excel import and backup', 'Bring in past visits. Download patients, appointments, notes, visits, bills and payments any time.'),
  ],
  [
    from(1, 'Bills and receipts', 'Numbered bills to print, save as PDF or send on WhatsApp.'),
    from(1, 'Printed notes', 'Assessments, session logs, insurer packets and patient summaries.'),
    from(1, 'Online booking', 'Patients ask for a free time. You confirm it.'),
    from(1, 'FM inside your notes', 'The FM chart joined to your assessment, visits and backup. The separate FM chart is free for everyone.'),
    from(1, 'Hospital revenue share', 'Each side’s share of every visit, with a monthly settlement.'),
  ],
  [
    from(2, 'Therapist pay and payslips', 'Pay worked out from visits, locked each month, with payslips to share.'),
    from(2, 'Therapist performance', 'Visits, repeat visits and earnings, side by side.'),
  ],
  [
    from(3, 'Manager login', 'Runs the clinic day to day without changing settings or pay plans.'),
    from(3, 'Leave and attendance', 'Requests, balances and clock-in for the whole team.'),
    from(3, 'Unpaid leave in payslips', 'Unpaid days are carried across, so pay is right without extra sums.'),
    from(3, 'Expenses and monthly profit', 'What the clinic earned, spent and kept.'),
  ],
];

/** Being tested with a few clinics; everyone else sees "Coming soon" in the app. */
export const SOON: Row[] = [
  from(1, 'Return to sport testing', 'ACL pathway with strength, hop and confidence goals, and a report for the athlete.'),
  from(2, 'Inpatient care', 'Admissions, ward rounds and one discharge bill.'),
];

export const QUESTIONS = [
  ['Is Starter really free for good?', 'Yes. If you need more than 50 visits a month, move to Solo.'],
  ['How do I pay?', 'Choose a plan and create your account. We’ll show you how to pay by UPI, and email you the details. You’re on Starter until your payment reaches us, then we switch your plan on.'],
  ['Can I use TheraNet in another country?', 'Yes. Start free, and choose your currency for your own bills. Our prices are in Indian rupees, so for a paid plan, email us and we’ll agree how you can pay.'],
  ['Can I get a refund?', 'Yes, in full, if you ask within 14 days of your first payment. After that, any unused part becomes credit towards a TheraNet plan.'],
  ['I have a second clinic. What do I pay?', 'Every clinic after your first is half price. One login opens them all, and each clinic keeps its own plan, patients and records.'],
  ['Can I move to a smaller plan?', 'Yes. Nothing is deleted, but you can’t add more people than it allows.'],
  ['How long does the yearly price last?', 'It’s a launch price for clinics that join by 30 June 2027. You keep it while you renew on time.'],
];
