import { NUMBERS } from '../plans';

/** The prices this build used. `worker.ts` compares them with the app's. */
export const GET = () => new Response(JSON.stringify({ ...NUMBERS, test: new Date().toISOString() }), { headers: { 'Content-Type': 'application/json' } });
