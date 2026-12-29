/** The palpation grid on paper: both sides, today's visit under the last one. Reads without colour too. */
import { SEGMENT_NAMES } from '@/domain/assessment/bodyChartSegments';
import { dmy } from '@/domain/assessment/sentences/secondary';
import { gradeTone, orderEarlierVisits, PV_LAYOUTS, todayGridSegments, type EarlierVisit } from '@/domain/fm/fmGrid';
import { cellKey, type FmCell, type FmSegment, type FmSide } from '@/domain/fm/fmPayload';

const SIDES: readonly FmSide[] = ['Right', 'Left'];
const GROUPS = SIDES.flatMap((side) => PV_LAYOUTS['cf-cc'].map((g, i) => ({ side, cf: i === 0, planes: g.planes })));
const COLUMNS = GROUPS.flatMap((g) => g.planes.map((plane, i) => ({ side: g.side, cf: g.cf, plane, edge: i > 0 ? '' : g.cf ? 'heavy' : 'group' })));
export const segmentName = (s: string) => (SEGMENT_NAMES as Record<string, string>)[s.replace(/^CP\d$/, 'CP')] ?? '';

function Rows({ title, segments, cells }: { title: string; segments: readonly FmSegment[]; cells: readonly FmCell[] }) {
  const at = new Map(cells.filter((c) => c.grade).map((c) => [cellKey(c), c]));
  return (
    <tbody>
      <tr><th colSpan={COLUMNS.length + 1} className="visit">{title}</th></tr>
      {segments.map((segment) => (
        <tr key={segment}>
          <th scope="row"><b>{segment}</b> {segmentName(segment)}</th>
          {COLUMNS.map(({ side, plane, cf, edge }) => {
            const c = at.get(cellKey({ segment, side, plane }));
            return (
              <td key={side + plane} className={`${edge} ${cf ? 'cf' : ''} ${gradeTone(c?.grade)}`}>
                {c && <><b>{c.grade}{c.treated && <span className="tick"> ✓</span>}</b>{c.post !== undefined && <small>→ {c.post}</small>}</>}
              </td>
            );
          })}
        </tr>
      ))}
    </tbody>
  );
}

export function PrintGrid({ date, cells, segments, earlier }: { date: string; cells: readonly FmCell[]; segments: readonly FmSegment[]; earlier: readonly EarlierVisit[] }) {
  const last = orderEarlierVisits(earlier).at(-1);
  const graded = cells.filter((c) => c.grade);
  if (!graded.length && !last) return null;
  const before = (last?.fm.cells ?? []).filter((c) => c.grade);
  return (
    <table className="pv-print">
      <thead>
        <tr>
          <th rowSpan={2} className="seg">Segment</th>
          {GROUPS.map((g) => <th key={g.side + g.cf} colSpan={g.planes.length} className={g.cf ? 'heavy' : 'group'}>{g.cf ? `${g.side} · CF` : 'CC'}</th>)}
        </tr>
        <tr>{COLUMNS.map((c) => <th key={c.side + c.plane} className={`${c.edge} ${c.cf ? 'cf' : ''}`}>{c.plane}</th>)}</tr>
      </thead>
      {last && <Rows title={`Last visit · ${dmy(last.date)}`} segments={todayGridSegments([], before)} cells={before} />}
      <Rows title={`This visit · ${dmy(date)}`} segments={todayGridSegments(segments, graded)} cells={graded} />
    </table>
  );
}
