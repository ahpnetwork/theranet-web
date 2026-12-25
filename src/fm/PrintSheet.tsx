/** The printed chart of one visit. Hidden on screen. */
import { SEGMENT_NAMES } from '@/domain/assessment/bodyChartSegments';
import { dmy } from '@/domain/assessment/sentences/secondary';
import { fmComplaintGroups } from '@/domain/fm/fmBridge';
import { fmHistoryRows } from '@/domain/fm/fmHistory';
import { readFm } from '@/domain/fm/fmPayload';
import { fmPrintBlock } from '@/domain/fm/fmPrint';
import type { Patient, Visit } from './store';

const ROLE = { SiPa: 'Primary', PaConc: 'Concurrent', Int: 'Internal' } as const;
const name = (s: string) => `${s} ${(SEGMENT_NAMES as Record<string, string>)[s.replace(/^CP\d$/, 'CP')] ?? ''}`.trim();
const join = (parts: (string | undefined | null | false)[]) => parts.filter(Boolean).join(' · ');

export function PrintSheet({ patient, visit }: { patient: Patient; visit: Visit }) {
  const fm = readFm(visit.payload);
  const pain = visit.payload.chiefComplaint.painProfile?.nrs.current;
  const block = fmPrintBlock(fm, typeof pain === 'number' ? pain : undefined);
  const lines: [string, string[]][] = [
    ['Segments', fmComplaintGroups(visit.payload).map((g) => join([
      `${ROLE[g.role]}: ${g.rows.map((r) => join([name(r.segment), r.side])).join(', ')}`,
      g.main.duration && `since ${g.main.duration}`,
      g.main.trauma && `trauma: ${g.main.trauma.toLowerCase()}`,
      g.main.recCon,
      g.pain !== undefined && `VRS ${g.pain}${g.painMax !== undefined ? ` (max ${g.painMax})` : ''}`,
      g.painful.length > 0 && `painful: ${g.painful.join(', ')}`,
    ]))],
    ['History', fmHistoryRows(visit.payload.history).map((h) => join([h.kind, h.date, h.region, h.side, h.detail, h.status, h.scar && 'scar']))],
    ['Movement tests', block?.moVe ?? []],
    ['Palpation', (block?.points ?? []).map((g) => `${name(g.segment)}: ${g.points.join(', ')}`)],
    ['Hypothesis', block?.hypothesis ? [block.hypothesis] : []],
    ['Sequence', block?.sequence.length ? [block.sequence.join('   ')] : []],
    ['Reasoning', block?.reasoning ? [block.reasoning] : []],
    ['Symptom tests', block?.symptomTests ?? []],
    ['Re-check', [join([block?.overallPain && `Pain ${block.overallPain}`, visit.payload.treatment.session?.response && `Response: ${visit.payload.treatment.session.response}`, block?.sinceLast && `Since last treatment: ${block.sinceLast}`])].filter(Boolean)],
    ['Notes', block?.notes ? [block.notes] : []],
  ];
  return (
    <div className="hidden text-[13px] text-black print:block" data-testid="print-sheet">
      <h1 className="font-display text-xl font-semibold">FM chart</h1>
      <p className="mt-1 border-b border-black pb-2">{join([patient.name, patient.age && `Age ${patient.age}`, `Visit ${dmy(visit.date)}`])}</p>
      {lines.filter(([, l]) => l.length > 0).map(([title, l]) => (
        <section key={title} className="mt-3 break-inside-avoid">
          <h2 className="font-semibold">{title}</h2>
          {l.map((t, i) => <p key={i} className="whitespace-pre-wrap">{t}</p>)}
        </section>
      ))}
      <p className="mt-4 text-[11px]">✓ treated · → grade after treatment. Made with the free FM chart from TheraNet.</p>
    </div>
  );
}
