/** The free, standalone FM chart: the app's own FM cards, with patients and visits kept in this browser. */
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { AssessmentPayloadV14 } from '@/domain/assessment/payload';
import { dmy } from '@/domain/assessment/sentences/secondary';
import { AssessmentUndoProvider } from '@/features/patients/assessment/AssessmentRefinements';
import { FmWorkspace } from '@/features/patients/assessment/fm/FmWorkspace';
import { PrintSheet } from './PrintSheet';
import * as store from './store';
import type { Patient } from './store';

const pill = 'min-h-11 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 text-sm font-semibold text-[var(--ink)] hover:border-[var(--teal)]';
const primary = 'min-h-11 rounded-full bg-[var(--teal)] px-5 text-sm font-semibold text-white hover:bg-[var(--teal-strong)]';
const outline = 'min-h-11 rounded-[10px] border border-[var(--teal)] bg-[var(--surface)] px-5 text-sm font-semibold text-[var(--teal)] hover:bg-[var(--paper)]';
const danger = 'min-h-11 rounded-full border border-[var(--rust)] px-4 text-sm font-semibold text-[var(--rust-text)] hover:bg-[var(--rust-light)]';
const input = 'mt-1 block min-h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-base';
const card = 'rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 tab:p-6';

function useDensity() {
  const read = () => (innerWidth < 744 ? 'phone' : innerWidth < 1000 ? 'tablet' : 'desktop') as 'phone' | 'tablet' | 'desktop';
  const [density, set] = useState(read);
  useEffect(() => {
    const on = () => set(read());
    addEventListener('resize', on);
    return () => removeEventListener('resize', on);
  }, []);
  return density;
}

/** A button that asks once more before it does something that cannot be undone. */
function Confirm({ label, ask, yes, onYes }: { label: string; ask: string; yes: string; onYes: () => void }) {
  const [open, setOpen] = useState(false);
  if (!open) return <button type="button" className={danger} onClick={() => setOpen(true)}>{label}</button>;
  return (
    <span role="alertdialog" aria-label={ask} className="flex flex-wrap items-center gap-2 rounded-2xl bg-[var(--rust-light)] p-3 text-sm">
      {ask}
      <button type="button" className={danger} onClick={() => { setOpen(false); onYes(); }}>{yes}</button>
      <button type="button" autoFocus className={pill} onClick={() => setOpen(false)}>Keep it</button>
    </span>
  );
}

/** Asks for the date before it adds a visit from an old chart. */
function EarlierVisit({ onAdd }: { onAdd: (date: string) => void }) {
  const [open, setOpen] = useState(false);
  if (!open) return <button type="button" className={pill} onClick={() => setOpen(true)}>+ Earlier visit</button>;
  return (
    <form className="flex flex-wrap items-center gap-2 rounded-2xl bg-[var(--teal-light)] p-3 text-sm" onSubmit={(e) => {
      e.preventDefault();
      onAdd(String(new FormData(e.currentTarget).get('date')));
      setOpen(false);
    }}>
      <label className="flex items-center gap-2 font-semibold">Date on the old chart
        <input name="date" type="date" required autoFocus max={store.today()} className="min-h-11 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 font-normal" />
      </label>
      <button type="submit" className={primary}>Add visit</button>
      <button type="button" className={pill} onClick={() => setOpen(false)}>Cancel</button>
    </form>
  );
}

const Notice = ({ children }: { children: ReactNode }) => (
  <p role="alert" className="rounded-xl border border-[var(--rust)] bg-[var(--rust-light)] px-4 py-3 text-sm text-[var(--rust-text)]">{children}</p>
);

export default function FmTool({ picture }: { picture?: { wide: string; narrow: string } }) {
  const [patients, setPatients] = useState<Patient[] | null>(null);
  const [open, setOpen] = useState<{ patient: string; visit: string } | null>(null);
  const [problem, setProblem] = useState('');
  const [message, setMessage] = useState('');
  const [backedUp, setBackedUp] = useState<string | null>(null);
  /** What is on disk, by patient, so only real changes are written. */
  const saved = useRef(new Map<string, Patient>());
  const density = useDensity();
  const [names, setNames] = useState<store.PrintNames>({ therapist: '', clinic: '' });

  useEffect(() => {
    try {
      const { patients: found, unreadable } = store.loadAll();
      saved.current = new Map(found.map((p) => [p.id, p]));
      setPatients(found);
      setBackedUp(store.lastBackup());
      setNames(store.printNames());
      if (unreadable) setProblem(`${unreadable} saved patient${unreadable === 1 ? '' : 's'} could not be opened. Nothing was deleted.`);
    } catch {
      setPatients([]);
      setProblem('This browser is not letting the chart save. You can try the chart, but it will be lost when you close this page.');
    }
    // Another tab saved or deleted a patient: follow it.
    const follow = (e: StorageEvent) => {
      if (!store.isPatientKey(e.key)) return;
      const { patients: now } = store.loadAll();
      saved.current = new Map(now.map((p) => [p.id, p]));
      setPatients(now);
    };
    addEventListener('storage', follow);
    return () => removeEventListener('storage', follow);
  }, []);

  useEffect(() => {
    if (!patients) return;
    try {
      for (const p of patients) {
        if (saved.current.get(p.id) === p) continue;
        store.save(p);
        saved.current.set(p.id, p);
      }
    } catch {
      setProblem('Your last changes are not saved: this browser’s storage is full or blocked. Download a backup now, before you close this page.');
    }
  }, [patients]);

  const change = useCallback((id: string, fn: (p: Patient) => Patient) => {
    setPatients((all) => (all ?? []).map((p) => (p.id === id ? { ...fn(p), updatedAt: new Date().toISOString() } : p)));
  }, []);

  const patient = patients?.find((p) => p.id === open?.patient);
  const visit = patient?.visits.find((v) => v.id === open?.visit) ?? (patient && store.inOrder(patient.visits).at(-1));
  const earlier = useMemo(() => (patient && visit ? store.earlierVisits(patient, visit.id) : []), [patient, visit]);
  const patientId = patient?.id;
  const visitId = visit?.id;
  const onChange = useCallback(
    (update: (prev: AssessmentPayloadV14) => AssessmentPayloadV14) => {
      if (patientId && visitId) change(patientId, (p) => ({ ...p, visits: p.visits.map((v) => {
        if (v.id !== visitId) return v;
        const payload = update(v.payload);
        return payload === v.payload ? v : { ...v, payload, updatedAt: new Date().toISOString() };
      }) }));
    },
    [change, patientId, visitId]
  );

  // Browsers offer the page title as the PDF's file name.
  const fileName = patient && visit ? `FM chart - ${patient.name.replace(/[\\/:*?"<>|]+/g, ' ').trim()} - ${dmy(visit.date)}` : '';
  useEffect(() => {
    if (!fileName) return;
    const usual = document.title;
    const before = () => { document.title = fileName; };
    const after = () => { document.title = usual; };
    addEventListener('beforeprint', before);
    addEventListener('afterprint', after);
    return () => { after(); removeEventListener('beforeprint', before); removeEventListener('afterprint', after); };
  }, [fileName]);
  function changeNames(next: store.PrintNames) {
    setNames(next);
    try { store.savePrintNames(next); } catch { /* storage is blocked: the names still print this time */ }
  }

  if (!patients) return <p className="py-20 text-center text-[var(--muted)]">Opening your charts…</p>;

  function openPatient(p: Patient) {
    setOpen({ patient: p.id, visit: store.inOrder(p.visits).at(-1)!.id });
    setMessage('');
    scrollTo(0, 0);
  }
  function add(form: HTMLFormElement) {
    const data = new FormData(form);
    const p = store.newPatient(String(data.get('name')).trim(), String(data.get('age')).trim());
    if (!p.name) return;
    // Ask the browser not to clear this site's data on its own. It may say no.
    void navigator.storage?.persist?.().catch(() => false);
    setPatients((all) => [...(all ?? []), p]);
    openPatient(p);
  }
  function removePatient(id: string) {
    try { store.remove(id); } catch { /* storage is blocked, so nothing was kept there */ }
    saved.current.delete(id);
    setPatients((all) => (all ?? []).filter((p) => p.id !== id));
    setOpen(null);
  }
  function backup() {
    if (!patients?.length) { setMessage('There are no charts to back up yet.'); return; }
    const url = URL.createObjectURL(store.backupFile(patients!));
    Object.assign(document.createElement('a'), { href: url, download: `fm-chart-backup-${store.today()}.json` }).click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
    try { store.markBackup(); setBackedUp(store.lastBackup()); } catch { /* only the reminder date is lost */ }
  }
  async function restore(file: File | undefined) {
    if (!file) return;
    try {
      const from = store.readBackup(await file.text());
      const { patients: now, newPatients, newVisits, updated } = store.mergeBackup(patients ?? [], from);
      setPatients(now);
      const some = (n: number, what: string) => (n ? `${n} ${what}${n === 1 ? '' : 's'}` : '');
      const added = [some(newPatients, 'new patient'), some(newVisits, 'new visit')].filter(Boolean).join(' and ');
      const parts = [added && `Added ${added}.`, updated && `${some(updated, 'visit')} replaced by the newer copy in the backup.`].filter(Boolean);
      setMessage(parts.length ? `${parts.join(' ')} Nothing else was changed.` : 'Everything in that backup is already here.');
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'That file could not be read.');
    }
  }

  if (patient && visit) {
    const visits = store.inOrder(patient.visits);
    const kind = store.kindOf(patient, visit.id);
    return (
      <>
        <div className="space-y-4 print:hidden">
          {problem && <Notice>{problem}</Notice>}
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" className={pill} onClick={() => setOpen(null)}>← Patients</button>
            <h1 className="font-display min-w-0 text-xl font-semibold break-words">{patient.name}{patient.age && <span className="font-normal text-[var(--muted)]">, {patient.age}</span>}</h1>
            <button type="button" className={`${pill} ml-auto`} onClick={() => print()}>Print or save PDF</button>
          </div>
          <details className="text-sm">
            <summary className="flex min-h-11 w-fit cursor-pointer items-center font-semibold text-[var(--teal)] tab:ml-auto">{names.therapist || names.clinic ? `Prints as: ${[names.therapist, names.clinic].filter(Boolean).join(', ')}` : 'Add your name to the print'}</summary>
            <div className="mt-1 grid gap-3 tab:ml-auto tab:max-w-xl tab:grid-cols-2">
              <label className="font-semibold">Therapist<input value={names.therapist} maxLength={80} autoComplete="off" className={input} onChange={(e) => changeNames({ ...names, therapist: e.target.value })} /></label>
              <label className="font-semibold">Clinic<input value={names.clinic} maxLength={80} autoComplete="off" className={input} onChange={(e) => changeNames({ ...names, clinic: e.target.value })} /></label>
            </div>
          </details>
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Visits">
            {visits.map((v) => (
              <button key={v.id} type="button" aria-pressed={v.id === visit.id} onClick={() => setOpen({ patient: patient.id, visit: v.id })}
                className={v.id === visit.id ? `${pill} border-[var(--teal)] bg-[var(--teal-light)]` : pill}>{dmy(v.date)}</button>
            ))}
            <button type="button" className={primary} onClick={() => {
              const next = store.nextVisit(patient);
              change(patient.id, (p) => ({ ...p, visits: [...p.visits, next] }));
              setOpen({ patient: patient.id, visit: next.id });
            }}>+ New visit</button>
            <EarlierVisit key={patient.id} onAdd={(date) => {
              const next = store.addEarlier(patient, date);
              change(patient.id, () => next.patient);
              setOpen({ patient: patient.id, visit: next.visit });
            }} />
            <label className="ml-auto flex items-center gap-2 text-sm text-[var(--muted)]">Visit date
              <input type="date" required value={visit.date} max={store.today()} className="min-h-11 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 text-[var(--ink)]"
                onChange={(e) => { const date = e.target.value; if (date) change(patient.id, (p) => ({ ...p, visits: p.visits.map((v) => (v.id === visit.id ? { ...v, date, updatedAt: new Date().toISOString() } : v)) })); }} />
            </label>
          </div>
          <AssessmentUndoProvider key={visit.id}>
            <FmWorkspace payload={visit.payload} onChange={onChange} readOnly={false} earlier={earlier} density={density} visitDate={visit.date} visitKind={kind} />
          </AssessmentUndoProvider>
          <div className="flex flex-wrap items-center gap-3 border-t border-[var(--border)] pt-4">
            {visits.length > 1 && <Confirm key={visit.id} label="Delete this visit" ask={`Delete the visit of ${dmy(visit.date)}? This can’t be undone.`} yes="Delete visit" onYes={() => {
              change(patient.id, (p) => ({ ...p, visits: p.visits.filter((v) => v.id !== visit.id) }));
              setOpen({ patient: patient.id, visit: '' });
            }} />}
            <Confirm label="Delete patient" ask={`Delete ${patient.name} and every visit? This can’t be undone.`} yes="Delete patient" onYes={() => removePatient(patient.id)} />
          </div>
        </div>
        <PrintSheet patient={patient} visit={visit} earlier={earlier} names={names} />
      </>
    );
  }

  const lastDate = (p: Patient) => store.inOrder(p.visits).at(-1)!.date;
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="pt-4 text-center tab:pt-8">
        <h1 className="font-display text-3xl font-semibold tracking-tight tab:text-4xl">Free FM chart</h1>
        <p className="mt-3 text-lg text-[var(--muted)]">Grade the points, plan the sequence, <span className="whitespace-nowrap">re-check</span>. No account needed.</p>
      </div>
      {problem && <Notice>{problem}</Notice>}
      <form className={card} onSubmit={(e) => { e.preventDefault(); add(e.currentTarget); }}>
        <div className="grid gap-3 tab:grid-cols-[1fr_7rem_auto] tab:items-end">
          <label className="text-sm font-semibold">Patient name or ID<input name="name" required maxLength={80} autoComplete="off" className={input} /></label>
          <label className="text-sm font-semibold">Age<input name="age" inputMode="numeric" maxLength={3} autoComplete="off" className={input} /></label>
          <button type="submit" className={primary}>Start chart</button>
        </div>
      </form>
      {/* A first look at the chart, until there is a patient to open. */}
      {patients.length === 0 && picture && (
        <picture className="block">
          <source media="(max-width: 743px)" srcSet={picture.narrow} />
          <img src={picture.wide} width={1996} height={372} alt="The palpation grid, with graded and treated points on three segments" className="w-full rounded-2xl border border-[var(--border)]" />
        </picture>
      )}
      {patients.length > 0 && (
        <section aria-label="Your patients" className={card}>
          <h2 className="font-display text-lg font-semibold">Your patients</h2>
          <ul className="mt-2 divide-y divide-[var(--border)]">
            {[...patients].sort((a, b) => lastDate(b).localeCompare(lastDate(a)) || a.name.localeCompare(b.name)).map((p) => (
              <li key={p.id}>
                <button type="button" onClick={() => openPatient(p)} className="flex min-h-14 w-full items-center justify-between gap-4 text-left hover:text-[var(--teal)]">
                  <span className="min-w-0 font-semibold break-words">{p.name}</span>
                  <span className="shrink-0 text-sm text-[var(--muted)]">{p.visits.length} visit{p.visits.length === 1 ? '' : 's'} · {dmy(lastDate(p))}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section className={card}>
        <h2 className="font-display text-lg font-semibold">Back up your charts</h2>
        <p className="mt-2 text-[var(--muted)]">Clearing the browser’s data, private browsing, a long break in Safari, or losing or resetting the device deletes them for good, so download a backup often.</p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button type="button" className={outline} onClick={backup}>Download backup</button>
          <label className={`${outline} inline-flex cursor-pointer items-center focus-within:outline-2`}>Restore a backup
            <input type="file" accept="application/json,.json" className="sr-only" onChange={(e) => { void restore(e.target.files?.[0]); e.target.value = ''; }} />
          </label>
          {patients.length > 0 && <span className="text-sm text-[var(--muted)]">{backedUp ? `Last backup ${dmy(backedUp.slice(0, 10))}` : 'No backup yet'}</span>}
        </div>
        <p role="status" className="mt-2 text-sm">{message}</p>
        <p className="mt-2 text-sm text-[var(--muted)]">The backup file holds patient details and isn’t encrypted. Keep it safe, and restore it to move devices.</p>
      </section>
    </div>
  );
}
