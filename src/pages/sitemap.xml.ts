import { SITE } from '../site';

/**
 * Every page, with the day its words last changed (YYYY-MM-DD). Change a page, change its date here, so search
 * engines know to read it again. A date that moves without a change teaches them to ignore it.
 */
const pages: [path: string, updated: string][] = [
  ['/', '2027-01-02'],
  ['/physiotherapy-emr-software/', '2027-01-02'],
  ['/physiotherapy-appointment-software/', '2027-01-02'],
  ['/physiotherapy-billing-software/', '2027-01-02'],
  ['/physiotherapy-home-visit-software/', '2027-01-02'],
  ['/physiotherapy-software-india/', '2027-01-02'],
  ['/modules/', '2026-12-28'],
  ['/pricing/', '2027-01-02'],
  ['/contact/', '2026-12-28'],
  ['/fm/', '2026-12-29'],
  ['/privacy/', '2026-12-28'],
  ['/terms/', '2027-01-02'],
];

export const GET = () =>
  new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(([p, d]) => `  <url><loc>${SITE.url}${p}</loc><lastmod>${d}</lastmod></url>`).join('\n')}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml' } }
  );
