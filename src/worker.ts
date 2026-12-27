/**
 * Pages are plain files; this only looks after prices. When someone opens a page with prices, the page asks for
 * /price-check. It compares the prices this site was built with (/prices.json) with the app's, and asks Cloudflare to
 * build the site again when they differ. No timer: Cloudflare's free plan allows five for the whole account.
 * DEPLOY_HOOK is a secret in Cloudflare: the web address that starts a build.
 */
import { indiaToday, PLAN_LIST_URL, readPlanNumbers } from './planNumbers';

interface Env {
  ASSETS: { fetch(request: Request | string): Promise<Response> };
  DEPLOY_HOOK?: string;
}

/** What went wrong, in words that are safe to show: never the address of the hook. */
class Problem extends Error {}

async function comparePrices(env: Env): Promise<string> {
  const [app, site] = await Promise.all([fetch(PLAN_LIST_URL, { signal: AbortSignal.timeout(10_000) }), env.ASSETS.fetch('https://theranet.in/prices.json')]);
  if (!app.ok || !site.ok) throw new Problem(`Could not compare prices: app ${app.status}, site ${site.status}`);
  const now = JSON.stringify(readPlanNumbers(await app.json(), indiaToday()));
  if (now === JSON.stringify(await site.json())) return 'same';
  if (!env.DEPLOY_HOOK) throw new Problem('Prices changed in the app, but DEPLOY_HOOK is not set, so the site was not rebuilt.');
  const build = await fetch(env.DEPLOY_HOOK.trim(), { method: 'POST' }).catch(() => null);
  if (!build) throw new Problem('Prices changed, but DEPLOY_HOOK is not a working web address.');
  if (!build.ok) throw new Problem(`Prices changed, but the build did not start: ${build.status}`);
  return 'rebuilding';
}

export default {
  /** Reached only when no file matches: the price check, or the "page not found" page. */
  async fetch(request: Request, env: Env): Promise<Response> {
    if (new URL(request.url).pathname !== '/price-check') return env.ASSETS.fetch(request);
    // One check in ten minutes is enough, and gives a new build time to go live.
    const cache = (caches as unknown as { default: Cache }).default;
    const key = 'https://theranet.in/price-check';
    const recent = await cache.match(key);
    if (recent) return recent;
    let result: string;
    try {
      result = await comparePrices(env);
    } catch (e) {
      console.error(e instanceof Error ? e.message : String(e));
      result = e instanceof Problem ? e.message : 'The price list could not be read.';
    }
    const answer = new Response(result, { headers: { 'Content-Type': 'text/plain', 'Cache-Control': `public, max-age=0, s-maxage=${result === 'same' || result === 'rebuilding' ? 600 : 60}` } });
    await cache.put(key, answer.clone());
    return answer;
  },
};
