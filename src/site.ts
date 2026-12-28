/** One place for the name, links and prices, so a change here reaches every page. */
export const SITE = {
  name: 'TheraNet',
  /** The website's own address, without a slash at the end. Change it when the domain is connected. */
  url: 'https://theranet.in',
  title: 'Physiotherapy clinic management software and EMR | TheraNet',
  description:
    'Software for physiotherapists and clinics: assessments, session notes, appointments, billing and home visits. Works offline. Free plan available.',
  /** Keeps search engines away until the site is ready to launch. */
  launched: true,
};

const APP = 'https://thera-net-three.vercel.app';
/** Opens the app's sign-up page. The app remembers the plan, and how they want to pay, and asks us to switch it on. */
export const signUpLink = (plan: string, billing?: 'yearly' | 'monthly') =>
  `${APP}/?signup=1&plan=${plan}${billing ? `&billing=${billing}` : ''}`;
export const LINKS = { signUp: signUpLink('lite'), signIn: `${APP}/` };

/** `privacy` is for data requests and complaints, on the privacy page. Both forward to the owner's inbox. */
export const CONTACT = { email: 'support@theranet.in', privacy: 'privacy@theranet.in' };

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
  refunds: 'You get a full refund if you ask within 14 days of your first payment. After that we don’t pay money back, but if you stop or change plan, the unused part of what you paid becomes credit towards any TheraNet plan.',
  /** City whose courts hear disputes. */
  courts: 'Hyderabad',
};
export const LEGAL_UPDATED = '28 December 2026';
/** Days until backup copies of deleted data are gone. Interim default suggested on 28 Dec 2026: check it against the Supabase plan. */
export const BACKUP_DAYS = 30;

if (SITE.launched && Object.values(LEGAL).includes(null)) throw new Error('Fill in LEGAL in src/site.ts before launch.');

/** Two parts of the homepage, by who is reading, then the two pages people look for. */
export const NAV = [
  { href: '/#therapists', label: 'For therapists' },
  { href: '/#clinics', label: 'For clinics' },
  { href: '/modules/', label: 'Modules' },
  { href: '/pricing/', label: 'Pricing' },
  { href: '/contact/', label: 'Contact' },
];
