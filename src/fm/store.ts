/**
 * Patients and their FM visits, kept only in this browser: one entry per patient, so two open tabs
 * on different patients do not overwrite each other. Nothing here talks to a server.
 */
import { emptyPayloadV14 } from '@/domain/assessment/catalogs';
import { carryChiefComplaint } from '@/domain/assessment/carryForward';
import type { AssessmentPayloadV14 } from '@/domain/assessment/payload';
import type { EarlierVisit } from '@/domain/fm/fmGrid';
import { hasFmData, readFm, withFm } from '@/domain/fm/fmPayload';

export interface Visit { id: string; date: string; payload: AssessmentPayloadV14 }
export interface Patient { id: string; name: string; age: string; updatedAt: string; visits: Visit[] }

const KEY = 'theranet-fm:patient:';
const BACKUP_KEY = 'theranet-fm:last-backup';
const NAMES_KEY = 'theranet-fm:print-names';
const newId = () => crypto.randomUUID();

/** Today on this device, YYYY-MM-DD. */
export function today(): string {
  const d = new Date();
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
}

const isDate = (x: unknown): x is string => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x);
const isObject = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);

/** A patient as saved or from a backup file; null when it is not one. Missing parts of a visit are filled in empty. */
export function readPatient(raw: unknown): Patient | null {
  if (!isObject(raw) || typeof raw.id !== 'string' || typeof raw.name !== 'string' || !Array.isArray(raw.visits)) return null;
  const visits: Visit[] = [];
  for (const v of raw.visits) {
    if (!isObject(v) || typeof v.id !== 'string' || !isDate(v.date) || !isObject(v.payload)) return null;
    const empty = emptyPayloadV14();
    const parts = Object.fromEntries(Object.entries(empty).map(([k, e]) => [k, isObject(e) ? { ...e, ...(isObject(v.payload) && isObject((v.payload as Record<string, unknown>)[k]) ? ((v.payload as Record<string, unknown>)[k] as object) : {}) } : e]));
    const payload = { ...v.payload, ...parts } as unknown as AssessmentPayloadV14;
    visits.push({ id: v.id, date: v.date, payload: withFm(payload, readFm(payload)) });
  }
  return visits.length
    ? { id: raw.id, name: raw.name, age: typeof raw.age === 'string' ? raw.age : '', updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : '', visits }
    : null;
}

export const keyOf = (id: string) => KEY + id;
export const isPatientKey = (key: string | null) => Boolean(key?.startsWith(KEY));

/** Every saved patient. `unreadable` counts entries left untouched because they could not be read. */
export function loadAll(): { patients: Patient[]; unreadable: number } {
  const patients: Patient[] = [];
  let unreadable = 0;
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (!isPatientKey(key)) continue;
    let p: Patient | null = null;
    try { p = readPatient(JSON.parse(localStorage.getItem(key!)!)); } catch { /* counted below */ }
    if (p) patients.push(p);
    else unreadable++;
  }
  return { patients, unreadable };
}
/** Throws when the browser refuses (storage full or blocked). */
export const save = (p: Patient) => localStorage.setItem(keyOf(p.id), JSON.stringify(p));
export const remove = (id: string) => localStorage.removeItem(keyOf(id));

/** Printed at the top of every chart, when filled in. */
export interface PrintNames { therapist: string; clinic: string }
export function printNames(): PrintNames {
  let raw: unknown;
  try { raw = JSON.parse(localStorage.getItem(NAMES_KEY) ?? 'null'); } catch { raw = null; }
  const text = (k: keyof PrintNames) => (isObject(raw) && typeof raw[k] === 'string' ? raw[k] : '');
  return { therapist: text('therapist'), clinic: text('clinic') };
}
export const savePrintNames = (n: PrintNames) => localStorage.setItem(NAMES_KEY, JSON.stringify(n));

export const lastBackup = () => localStorage.getItem(BACKUP_KEY);
export const markBackup = () => localStorage.setItem(BACKUP_KEY, new Date().toISOString());

/** Oldest first; visits on one day stay in the order they were added. */
export const inOrder = (visits: readonly Visit[]): Visit[] => [...visits].sort((a, b) => a.date.localeCompare(b.date));
const kindAt = (i: number) => (i === 0 ? 'assessment' as const : 'session' as const);
export const kindOf = (p: Patient, visitId: string) => kindAt(inOrder(p.visits).findIndex((v) => v.id === visitId));

/** What the grid shows as earlier visits: only those before this one. */
export function earlierVisits(p: Patient, visitId: string): EarlierVisit[] {
  const all = inOrder(p.visits);
  const at = all.findIndex((v) => v.id === visitId);
  return all.slice(0, Math.max(at, 0)).flatMap((v, i) => {
    const fm = readFm(v.payload);
    return fm ? [{ date: v.date, kind: kindAt(i), fm }] : [];
  });
}

export function newPatient(name: string, age: string): Patient {
  return { id: newId(), name, age, updatedAt: new Date().toISOString(), visits: [{ id: newId(), date: today(), payload: emptyPayloadV14() }] };
}

/** Last time's pain, now or worst, must never read as today's: removed from the main and every other complaint. */
function withoutPain(cc: AssessmentPayloadV14['chiefComplaint']): AssessmentPayloadV14['chiefComplaint'] {
  return {
    ...cc,
    ...(cc.painProfile ? { painProfile: { ...cc.painProfile, nrs: {} } } : {}),
    ...(cc.secondaryComplaints ? { secondaryComplaints: cc.secondaryComplaints.map(({ nrs: _pain, ...keep }) => keep) } : {}),
  };
}

/** The next visit: the complaint and history come forward by the app's own rule; pain scores and findings start empty. */
export function nextVisit(p: Patient): Visit {
  const last = inOrder(p.visits).at(-1)!;
  const payload = emptyPayloadV14('', 'followup');
  payload.history = structuredClone(last.payload.history);
  payload.chiefComplaint = withoutPain(carryChiefComplaint(last.payload.chiefComplaint, today()));
  // Facts of the case that FM keeps itself: internal rows and which head segment. Their scores are asked again.
  const segments = (readFm(last.payload)?.segments ?? [])
    .filter((s) => s.role === 'Int' || /^CP\d$/.test(s.segment))
    .map(({ vrs: _score, ...keep }) => keep);
  return { id: newId(), date: today(), payload: segments.length ? withFm(payload, { version: '1.0', segments }) : payload };
}

export const visitHasData = (v: Visit) => hasFmData(v.payload) || Boolean(v.payload.chiefComplaint.complaintAreas?.length);

export function backupFile(patients: readonly Patient[]): Blob {
  return new Blob([JSON.stringify({ app: 'theranet-fm', version: 1, savedAt: new Date().toISOString(), patients })], { type: 'application/json' });
}
/** Patients in a backup file. Throws a message for the person when the file is not one. */
export function readBackup(text: string): Patient[] {
  let raw: unknown;
  try { raw = JSON.parse(text); } catch { raw = null; }
  if (!isObject(raw) || raw.app !== 'theranet-fm' || raw.version !== 1 || !Array.isArray(raw.patients)) throw new Error('That file is not an FM chart backup.');
  const patients = raw.patients.map(readPatient);
  if (patients.includes(null)) throw new Error('That backup is damaged, so nothing was restored.');
  return patients as Patient[];
}
/** Adds a backup to what is here. Where both have a patient, the one changed last is kept. */
export function mergeBackup(here: readonly Patient[], from: readonly Patient[]): Patient[] {
  const all = new Map(here.map((p) => [p.id, p]));
  for (const p of from) if (!all.has(p.id) || all.get(p.id)!.updatedAt < p.updatedAt) all.set(p.id, p);
  return [...all.values()];
}
