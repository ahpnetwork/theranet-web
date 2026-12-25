/** Plans, prices, limits and features. Keep in step with `plans.ts` and `planOffer.ts` in the app. */
export const rupees = (n: number) => '₹' + n.toLocaleString('en-IN');

/** Rupees a month: `yearly` when paid once a year, `monthly` when paid each month. 0 is free. */
export const PLANS = [
  { name: 'Starter', yearly: 0, monthly: 0, who: 'Students, and freelancers with a few patients' },
  { name: 'Solo', yearly: 299, monthly: 399, who: 'Freelancers, home care and one-person clinics' },
  { name: 'Practice', yearly: 999, monthly: 1299, who: 'Clinics with 2 to 5 therapists' },
  { name: 'Practice Pro', yearly: 1599, monthly: 2099, who: 'Clinics with a manager, or 6 to 10 therapists' },
];

/** One value per plan, smallest plan first. true and false show as a tick and a dash. */
export interface Row { name: string; about: string; values: (string | boolean)[] }
const U = 'Unlimited';
const from = (plan: number, name: string, about: string): Row => ({ name, about, values: PLANS.map((_, i) => i >= plan) });

export const LIMITS: Row[] = [
  { name: 'Therapists', about: 'Everyone who treats patients, with or without a login.', values: ['1', '1', '5', '10'] },
  { name: 'Admin and therapist logins', about: 'People who sign in as an owner, therapist or manager.', values: ['1', '1', '8', '15'] },
  { name: 'Front desk logins', about: 'Reception staff who book, bill and collect.', values: ['None', '2', U, U] },
  { name: 'Visits a month', about: 'Each treatment session you log.', values: ['50', U, U, U] },
];

/** What each plan adds, in the same order as PLANS. */
export const FEATURES: Row[][] = [
  [
    from(0, 'Assessments and notes', 'Body chart, range, MMT and dynamometer, special tests, red flags and outcome scores.'),
    from(0, 'Schedule and home visits', 'Appointments, waitlist and reminders you send on WhatsApp.'),
    from(0, 'Packages and payments', 'Sessions used, part payments, dues and a daily cash book.'),
    from(0, 'Revenue and visit charts', 'New patients, repeat visits, packages and revenue, month by month.'),
    from(0, 'Works offline', 'Visits and notes save on your device and sync later. Numbered bills need a connection.'),
    from(0, 'Excel import and full backup', 'Bring in past visits. Download your data any time.'),
  ],
  [
    from(1, 'Bills and receipts', 'Numbered bills to print, save as PDF or send on WhatsApp.'),
    from(1, 'Printed notes', 'Assessments, session logs, insurer packets and patient summaries.'),
    from(1, 'Online booking', 'Patients ask for a free time. You confirm it.'),
    from(1, 'FM inside your notes', 'The FM chart joined to your assessment, visits and backup. The separate FM chart is free for everyone.'),
    from(1, 'Hospital revenue share', 'Each side’s share of every visit, with a monthly settlement.'),
  ],
  [from(2, 'Therapist pay and payslips', 'Pay worked out from visits, locked each month, with payslips to share.')],
  [
    from(3, 'Manager login', 'Runs the clinic day to day without changing settings or pay plans.'),
    from(3, 'Leave and attendance', 'Requests, balances and clock-in. Unpaid leave carries into payslips.'),
    from(3, 'Expenses and monthly profit', 'What the clinic earned, spent and kept.'),
  ],
];

/** Being tested with a few clinics; everyone else sees "Coming soon" in the app. */
export const SOON: Row[] = [
  { name: 'Exercise library', about: 'Exercises you can save for home programs.', values: ['10', U, U, U] },
  { name: 'Active home programs', about: 'Programs running at the same time.', values: ['5', U, U, U] },
  from(1, 'ACL pathway', 'Phase tests up to return to sport.'),
  from(2, 'Inpatient care', 'Admissions, ward rounds and one discharge bill.'),
];

export const QUESTIONS = [
  ['Is Starter really free for good?', 'Yes. If you need more than 50 visits a month, move to Solo.'],
  ['How do I pay?', 'Start free, then ask for a plan inside the app or message us. We agree payment and switch it on. Everything you entered stays.'],
  ['I have a second clinic. What do I pay?', 'Every clinic after your first is half price.'],
  ['Can I move to a smaller plan?', 'Yes. Nothing is deleted, but you can’t add more people than it allows.'],
  ['How long does the yearly price last?', 'It’s a launch price for clinics that join by 30 June 2027. You keep it while you renew on time.'],
];
