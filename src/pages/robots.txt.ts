import { SITE } from '../site';

/** Pages say "noindex" until launch, which search engines can only see if they may read them. */
export const GET = () => new Response(`User-agent: *\nAllow: /\n${SITE.launched ? `\nSitemap: ${SITE.url}/sitemap.xml\n` : ''}`);
