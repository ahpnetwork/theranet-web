/** The printed chart of one visit. Hidden on screen. */
import { dmy } from '@/domain/assessment/sentences/secondary';
import { fmComplaintGroups } from '@/domain/fm/fmBridge';
import { fmHistoryRows } from '@/domain/fm/fmHistory';
import { readFm } from '@/domain/fm/fmPayload';
import { fmPrintBlock } from '@/domain/fm/fmPrint';
import type { EarlierVisit } from '@/domain/fm/fmGrid';
import type { FmSegment } from '@/domain/fm/fmPayload';
import { PrintGrid, segmentName } from './PrintGrid';
import { inOrder, type Patient, type PrintNames, type Visit } from './store';

/** Text for a CSS string: quotes, backslashes and line breaks escaped. */
const small = "font-family: 'IBM Plex Sans', system-ui, sans-serif; font-size: 8.5px; color: #333;";
const cssText = (s: string) => `"${s.replace(/[\\"]/g, '\\$&').replace(/[\r\n]+/g, ' ')}"`;

const ROLE = { SiPa: 'Primary', PaConc: 'Concurrent', Int: 'Internal' } as const;
const name = (s: string) => `${s} ${segmentName(s)}`.trim();
const join = (parts: (string | undefined | null | false)[]) => parts.filter(Boolean).join(' · ');

export function PrintSheet({ patient, visit, earlier, names }: { patient: Patient; visit: Visit; earlier: readonly EarlierVisit[]; names: PrintNames }) {
  const fm = readFm(visit.payload);
  const at = inOrder(patient.visits).findIndex((v) => v.id === visit.id);
  const visitLabel = at > 0 ? `Visit ${at + 1}` : 'First visit';
  // Every printed page ends with the patient, the visit and its page number, where the browser supports it.
  const pageFooter = `@page { @bottom-left { content: ${cssText(`${patient.name} · ${visitLabel} · ${dmy(visit.date)}`)}; ${small} } @bottom-right { content: "Page " counter(page) " of " counter(pages); ${small} } }`;
  const pain = visit.payload.chiefComplaint.painProfile?.nrs.current;
  const block = fmPrintBlock(fm, typeof pain === 'number' ? pain : undefined);
  const groups = fmComplaintGroups(visit.payload);
  const before: [string, string[]][] = [
    ['Segments', groups.map((g) => join([
      `${ROLE[g.role]}: ${g.rows.map((r) => join([name(r.segment), r.side])).join(', ')}`,
      g.main.duration && `since ${g.main.duration}`,
      g.main.trauma && `trauma: ${g.main.trauma.toLowerCase()}`,
      g.main.recCon,
      g.pain !== undefined && `VRS ${g.pain}${g.painMax !== undefined ? ` (max ${g.painMax})` : ''}`,
      g.painful.length > 0 && `painful: ${g.painful.join(', ')}`,
    ]))],
    ['History', fmHistoryRows(visit.payload.history).map((h) => join([h.kind, h.date, h.region, h.side, h.detail, h.status, h.scar && 'scar']))],
    ['Movement tests', block?.moVe ?? []],
  ];
  const after: [string, string[]][] = [
    ['Hypothesis', block?.hypothesis ? [block.hypothesis] : []],
    ['Treatment order', block?.sequence.length ? [block.sequence.join('   ')] : []],
    ['Reasoning', block?.reasoning ? [block.reasoning] : []],
    ['Symptom tests', block?.symptomTests ?? []],
    ['Re-check', [join([block?.overallPain && `Pain ${block.overallPain}`, visit.payload.treatment.session?.response && `Response: ${visit.payload.treatment.session.response}`, block?.sinceLast && `Since last treatment: ${block.sinceLast}`])].filter(Boolean)],
    ['Notes', block?.notes ? [block.notes] : []],
  ];
  const sections = (list: [string, string[]][]) => list.filter(([, l]) => l.length > 0).map(([title, l]) => (
    <section key={title} className="mt-1.5 break-inside-avoid">
      <h2 className="font-semibold">{title}</h2>
      {l.map((t, i) => <p key={i} className="whitespace-pre-wrap">{t}</p>)}
    </section>
  ));
  return (
    <div className="hidden text-[12px] leading-snug text-black print:block" data-testid="print-sheet">
      <style>{pageFooter}</style>
      <header className="flex items-end justify-between gap-6 border-b border-black pb-2">
        <div className="min-w-0">
          <h1 className="font-display text-xl font-semibold">FM chart</h1>
          <p className="mt-1 break-words"><b>{patient.name}</b>{patient.age && ` · Age ${patient.age}`} · {visitLabel} · {dmy(visit.date)}</p>
        </div>
        <div className="max-w-[50%] text-right break-words">
          {names.clinic && <p className="font-semibold">{names.clinic}</p>}
          {names.therapist && <p>{names.therapist}</p>}
        </div>
      </header>
      {sections(before)}
      <PrintGrid date={visit.date} cells={fm?.cells ?? []} segments={groups.flatMap((g) => g.rows.map((r) => r.segment as FmSegment))} earlier={earlier} />
      <p className="mt-1.5 text-[10px]">✓ treated · → grade after treatment · CF centre of fusion · CC centre of coordination</p>
      {sections(after)}
      <p className="mt-2 border-t border-[#999] pt-1 text-[9.5px] text-[#333]">Made with the free FM chart from TheraNet. This is an independent tool. It is not affiliated with, endorsed by or approved by the Fascial Manipulation Association. Questions: beyondmechanicspt@gmail.com</p>
    </div>
  );
}
