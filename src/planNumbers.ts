/**
 * The plan prices and limits, as the owner sets them in the app's admin panel. The app publishes them at PLAN_LIST_URL.
 * Used twice: when the site is built (`plans.ts`), and by the hourly check that rebuilds it (`worker.ts`).
 */
export const PLAN_LIST_URL = 'https://thera-net-three.vercel.app/plans.json';

const CODES = ['lite', 'solo', 'clinic', 'clinic_plus'] as const;
export type PlanCode = (typeof CODES)[number];
const LIMIT_KEYS = ['therapists', 'officeLogins', 'frontDeskLogins', 'visitsPerMonth', 'exercises', 'activeHomePrograms'] as const;

/** `null` is unlimited. */
export type PlanLimits = Record<(typeof LIMIT_KEYS)[number], number | null>;
export interface PlanNumbers {
  /** Whether the yearly price is on offer today. The app stops offering it after `launchUntil`. */
  yearlyOffered: boolean;
  launchUntil: string | null;
  extraClinicPercent: number;
  /** Rupees a month; 0 is free. */
  plans: Record<PlanCode, { monthly: number; yearly: number; limits: PlanLimits }>;
}

/** Prices start at midnight in India. */
export const indiaToday = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });

/** Reads the app's list. Throws on anything unexpected: an old price is better than a wrong one. */
export function readPlanNumbers(list: any, today: string): PlanNumbers {
  const check = (ok: boolean, what: string) => {
    if (!ok) throw new Error(`The app's price list has a problem: ${what}`);
  };
  const whole = (n: unknown) => Number.isInteger(n) && (n as number) >= 0;
  check(list?.version === 1 && list.currency === 'INR', 'version or currency');
  check(Array.isArray(list.plans) && list.plans.map((p: any) => p?.code).join() === CODES.join(), 'the plans are not the four this site knows');
  check(whole(list.extraClinicPercent) && list.extraClinicPercent > 0 && list.extraClinicPercent <= 100, 'extra clinic share');
  const launchUntil: string | null = list.launchPriceUntil;
  check(launchUntil === null || /^\d{4}-\d\d-\d\d$/.test(launchUntil), 'launch price date');

  let hasYearly = true;
  const plans = {} as PlanNumbers['plans'];
  for (const p of list.plans) {
    const limits = {} as PlanLimits;
    for (const key of LIMIT_KEYS) {
      check(p.limits?.[key] === null || whole(p.limits?.[key]), `${p.code} ${key}`);
      limits[key] = p.limits[key];
    }
    if (p.code === 'lite') {
      check(p.price === null, 'Starter is no longer free');
      plans.lite = { monthly: 0, yearly: 0, limits };
      continue;
    }
    const { monthly, yearlyPerMonth } = p.price ?? {};
    check(whole(monthly) && monthly > 0, `${p.code} monthly price`);
    check(yearlyPerMonth === null || (whole(yearlyPerMonth) && yearlyPerMonth > 0 && yearlyPerMonth <= monthly), `${p.code} yearly price`);
    if (yearlyPerMonth === null) hasYearly = false;
    plans[p.code as PlanCode] = { monthly, yearly: yearlyPerMonth ?? 0, limits };
  }
  return { yearlyOffered: hasYearly && (launchUntil === null || today <= launchUntil), launchUntil, extraClinicPercent: list.extraClinicPercent, plans };
}
