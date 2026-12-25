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

/** Fill these in before launch: the site will not build with `launched: true` while one is missing. */
export const CONTACT: { whatsapp: string | null; email: string | null; reply: string | null } = {
  /** Digits only, with the country code, such as 919876543210. */
  whatsapp: null,
  email: null,
  /** Such as "Within one working day". */
  reply: null,
};
if (SITE.launched && Object.values(CONTACT).includes(null)) throw new Error('Fill in CONTACT in src/site.ts before launch.');

export const NAV = [
  { href: '/#features', label: 'Features' },
  { href: '/#home-visits', label: 'Home visits' },
  { href: '/#clinics', label: 'For clinics' },
  { href: '/pricing/', label: 'Pricing' },
  { href: '/contact/', label: 'Contact' },
];
