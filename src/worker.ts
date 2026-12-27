/**
 * Pages are plain files; this only looks after prices. Once an hour it compares the prices this site was built with
 * (/prices.json) with the app's, and asks Cloudflare to build the site again when they differ.
 * DEPLOY_HOOK is a secret in Cloudflare: the web address that starts a build.
 */
import { indiaToday, PLAN_LIST_URL, readPlanNumbers } from './planNumbers';

interface Env {
  ASSETS: { fetch(request: Request | string): Promise<Response> };
  DEPLOY_HOOK?: string;
}

export default {
  /** Only reached when no file matches, so this answers with the "page not found" page. */
  fetch: (request: Request, env: Env) => env.ASSETS.fetch(request),

  async scheduled(_event: unknown, env: Env) {
    const [app, site] = await Promise.all([fetch(PLAN_LIST_URL), env.ASSETS.fetch('https://theranet.in/prices.json')]);
    if (!app.ok || !site.ok) throw new Error(`Could not compare prices: app ${app.status}, site ${site.status}`);
    const now = JSON.stringify(readPlanNumbers(await app.json(), indiaToday()));
    if (now === JSON.stringify(await site.json())) return console.log('Prices match the app.');
    if (!env.DEPLOY_HOOK) throw new Error('Prices changed in the app, but DEPLOY_HOOK is not set, so the site was not rebuilt.');
    const build = await fetch(env.DEPLOY_HOOK, { method: 'POST' });
    if (!build.ok) throw new Error(`Prices changed, but the build did not start: ${build.status}`);
    console.log('Prices changed in the app. A new build has started.');
  },
};
