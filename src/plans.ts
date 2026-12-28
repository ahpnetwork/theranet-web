/** Plans, prices, limits and features. Prices and limits come from the app; the words are written here. */
import { indiaToday, PLAN_LIST_URL, readPlanNumbers, type PlanCode, type PlanLimits } from './planNumbers';

/** Without the app's list the build stops, and the site that is already live stays as it is. */
async function load() {
  for (let attempt = 1; ; attempt++) {
    try {
      const answer = await fetch(PLAN_LIST_URL, { signal: AbortSignal.timeout(10_000) });
      if (!answer.ok) throw new Error(`${PLAN_LIST_URL} answered ${answer.status}`);
      return readPlanNumbers(await answer.json(), indiaToday());
    } catch (e) {
      if (attempt === 4) throw e;
      await new Promise((r) => setTimeout(r, attempt * 2000));
    }
  }
}
export const NUMBERS = await load();

export const rupees = (n: number) => '₹' + n.toLocaleString('en-IN');
const count = (n: number | null, one: string) => `${n ?? 'unlimited'} ${one}${n === 1 ? '' : 's'}`;
/** The short version of the limits, for a plan's card on a phone. */
const inShort = (l: PlanLimits) =>
  [count(l.therapists, 'therapist'), l.frontDeskLogins !== 0 && count(l.frontDeskLogins, 'front desk login'), l.visitsPerMonth === null ? 'unlimited visits' : `${count(l.visitsPerMonth, 'visit')} a month`].filter(Boolean).join(', ');

/** Rupees a month: `yearly` when paid once a year, `monthly` when paid each month. 0 is free. `code` is the app's name for the plan. */
const plan = (name: string, code: PlanCode, who: string) => ({ name, code, who, ...NUMBERS.plans[code], limits: inShort(NUMBERS.plans[code].limits) });
const { lite, clinic, clinic_plus } = NUMBERS.plans;
const proTeam = clinic_plus.limits.therapists === null ? 'at any team size' : `for up to ${clinic_plus.limits.therapists} therapists`;
export const PLANS = [
  plan('Starter', 'lite', 'Students, and freelancers with a few patients'),
  plan('Solo', 'solo', 'Freelancers, home care and one-person clinics'),
  plan('Practice', 'clinic', `Clinics with 2 to ${clinic.limits.therapists} therapists`),
  plan('Practice Pro', 'clinic_plus', `Run your clinic without being there. Control and profit in view, ${proTeam}`),
];

const YEARLY = NUMBERS.yearlyOffered;
/** The lowest paid price on offer. */
export const FROM_PRICE = rupees(YEARLY ? PLANS[1].yearly : PLANS[1].monthly);
/** Starter's visits, as in "up to 50 visits a month". */
export const FREE_VISITS = lite.limits.visitsPerMonth;
export const EXTRA_CLINIC = NUMBERS.extraClinicPercent === 50 ? 'half price' : `${NUMBERS.extraClinicPercent}% of the price`;
export const LAUNCH_UNTIL = NUMBERS.launchUntil && new Date(NUMBERS.launchUntil).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

/** One value per plan, smallest plan first. true and false show as a tick and a dash. */
export interface Row { name: string; about: string; values: (string | boolean)[]; soon?: true }
const from = (plan: number, name: string, about: string): Row => ({ name, about, values: PLANS.map((_, i) => i >= plan) });

const limit = (key: keyof PlanLimits, name: string, about: string, soon?: true): Row => ({
  name, about, soon,
  values: PLANS.map((p) => { const n = NUMBERS.plans[p.code].limits[key]; return n === null ? 'Unlimited' : n === 0 ? 'None' : String(n); }),
});
export const LIMITS: Row[] = [
  limit('therapists', 'Therapists', 'Everyone who treats patients. Each one’s login is included.'),
  limit('officeLogins', 'Office logins', 'For an owner or manager who doesn’t treat patients.'),
  limit('frontDeskLogins', 'Front desk logins', 'Reception staff who book, bill and collect, at no extra cost.'),
  limit('visitsPerMonth', 'Visits a month', 'Each treatment session you log.'),
  limit('exercises', 'Exercise library', 'Exercises you can save for home programs.', true),
  limit('activeHomePrograms', 'Active home programs', 'Programs running at the same time.', true),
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
  ['Is Starter really free for good?', `Yes. If you need more than ${FREE_VISITS} visits a month, move to Solo.`],
  ['How do I pay?', 'Choose a plan and create your account. We’ll show you how to pay by UPI, and email you the details. You’re on Starter until your payment reaches us, then we switch your plan on.'],
  ['Can I use TheraNet in another country?', 'Yes. Start free, and choose your currency for your own bills. Our prices are in Indian rupees, so for a paid plan, email us and we’ll agree how you can pay.'],
  ['Can I get a refund?', 'Yes, in full, if you ask within 14 days of your first payment. After that, any unused part becomes credit towards a TheraNet plan.'],
  ['I have a second clinic. What do I pay?', `Every clinic after your first is ${EXTRA_CLINIC}. One login opens them all, and each clinic keeps its own plan, patients and records.`],
  ['Can I move to a smaller plan?', 'Yes. Nothing is deleted, but you can’t add more people than it allows.'],
  ...(YEARLY && LAUNCH_UNTIL ? [['How long does the yearly price last?', `It’s a launch price for clinics that join by ${LAUNCH_UNTIL}. You keep it while you renew on time.`]] : []),
];
