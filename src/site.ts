/** One place for the name, links and prices, so a change here reaches every page. */
export const SITE = {
  name: 'TheraNet',
  title: 'TheraNet: physiotherapy assessment and clinic app',
  description:
    'Physiotherapy assessments, notes, home visits and payments in one app. The body chart and the note fill in as you assess. Free for good up to 50 visits a month.',
  /** Keeps search engines away until the site is ready to launch. */
  launched: false,
};

const APP = 'https://thera-net-three.vercel.app';
/** The app does not read these yet, so for now they open its sign-in page. */
export const signUpLink = (plan: string) => `${APP}/?signup=1&plan=${plan}`;
/**
 * Set to true once the app remembers the plan in the link. Until then a paid plan's button opens the contact page with
 * the plan filled in, so the choice is not lost.
 */
export const APP_REMEMBERS_PLAN = false;
export const LINKS = { signUp: signUpLink('lite'), signIn: `${APP}/` };

export const CONTACT = { email: 'theranetconnect@gmail.com' };

/**
 * For the privacy and terms pages. The site will not build with `launched: true` while one is missing, and a lawyer
 * should check both pages first.
 */
export const LEGAL: Record<'owner' | 'address' | 'grievance' | 'dataLocation' | 'gst' | 'refunds' | 'courts', string | null> = {
  /** The person or company that runs TheraNet. */
  owner: 'Prem Anand, operating as TheraNet',
  address: 'Hyderabad, Telangana 502319, India',
  /** Name of the person who handles privacy complaints. */
  grievance: 'Prem Anand',
  /** Country of the Supabase project, such as "India". */
  dataLocation: 'India (Mumbai)',
  /** A full sentence. */
  gst: 'We don’t add GST at the moment.',
  /** A full sentence or two on refunds. */
  refunds: 'You get a full refund if you ask within 7 days of your first payment. After that, your plan runs to the end of the period you paid for.',
  /** City whose courts hear disputes. */
  courts: 'Hyderabad',
};
export const LEGAL_UPDATED = '25 December 2026';

if (SITE.launched && Object.values(LEGAL).includes(null)) throw new Error('Fill in LEGAL in src/site.ts before launch.');

/** Two parts of the homepage, by who is reading, then the two pages people look for. */
export const NAV = [
  { href: '/#therapists', label: 'For therapists' },
  { href: '/#clinics', label: 'For clinics' },
  { href: '/modules/', label: 'Modules' },
  { href: '/pricing/', label: 'Pricing' },
  { href: '/contact/', label: 'Contact' },
];
