import { SITE } from '../site';

const pages = ['/', '/modules/', '/pricing/', '/contact/', '/fm/', '/physiotherapy-billing-software/', '/physiotherapy-home-visit-software/', '/privacy/', '/terms/', '/dpa/'];

export const GET = () =>
  new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((p) => `  <url><loc>${SITE.url}${p}</loc></url>`).join('\n')}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml' } }
  );
