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
/** The app has no direct sign-up link yet: both open its sign-in page. */
export const LINKS = { signUp: APP, signIn: APP };

export const NAV = [
  { href: '#features', label: 'Features' },
  { href: '#home-visits', label: 'Home visits' },
  { href: '#clinics', label: 'For clinics' },
  { href: '#plans', label: 'Pricing' },
];

/** Monthly price in rupees when billed yearly. null = free. */
export const PLANS = [
  { name: 'Starter', price: null, who: 'Students, and freelancers with a few patients' },
  { name: 'Solo', price: 299, who: 'Freelancers, home care and one-person clinics' },
  { name: 'Practice', price: 999, who: 'Clinics with 2 to 5 therapists' },
  { name: 'Practice Pro', price: 1599, who: 'Clinics with a manager, or 6 to 10 therapists' },
];
