/**
 * Copies the app's FM screens and rules into src/fm/app, with everything they import.
 * Run: npm run sync-fm -- <path to a checkout of the app>
 * Never edit src/fm/app by hand: change the app, or add a change below, and run this again.
 */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, normalize, relative } from 'node:path';

const app = process.argv[2];
if (!app || !existsSync(join(app, 'src/domain/fm'))) throw new Error('Give the path to a checkout of the app.');
const src = join(app, 'src');
const out = 'src/fm/app';
const entries = ['features/patients/assessment/fm/FmWorkspace.tsx', 'domain/assessment/carryForward.ts', 'domain/fm/fmPrint.ts'];

/** Changes for the standalone chart, mostly words that point at the full assessment form. [file, from, to] */
const CHANGES = [
  ['fm/FmSegmentsCard.tsx', 'No primary segment yet — add one, or record the Chief complaint. Optional: you can go straight to the grid.', 'No primary segment yet. Add one, or go straight to the grid.'],
  ['fm/FmSegmentsCard.tsx', "One row per complaint. Side, since, trauma, pain and movements are the complaint's own — a change here changes the Chief complaint", 'One row per complaint: side, since when, trauma, pain and painful movements'],
  ['fm/FmHistoryCard.tsx', 'The Core history rows — edits here change History; old injuries and surgeries are the likely places to palpate', 'Old injuries and surgeries are the likely places to palpate'],
  ['fm/FmPvGrid.tsx', "{v.kind === 'session' ? 'session note' : 'assessment'}", "{v.kind === 'session' ? 'repeat visit' : 'first visit'}"],
  ['fm/FmPvGrid.tsx', "${visitKind === 'session' ? 'session note' : 'assessment'}", "${visitKind === 'session' ? 'repeat visit' : 'first visit'}"],
  // The card links stay at the top on every visit, not only in the app's session pop-up.
  // A segment added after the card loaded: the form showed it but saved the first one in the list (CP1). Remove once fixed in the app.
  ['fm/FmMoVeListCard.tsx', "onClick={() => setAdding((v) => !v)}", "onClick={() => { if (!adding) setDraft((d) => ({ ...d, segment: segChoices[0] ?? 'GE', side: card1[0]?.side ?? '' })); setAdding((v) => !v); }}"],
  ['fm/FmWorkspace.tsx', "const inPopup = visitKind === 'session';", 'const inPopup = true;'],
];

const files = new Set();
const find = (from, name) => {
  const base = name.startsWith('@/') ? join(src, name.slice(2)) : name.startsWith('.') ? normalize(join(dirname(from), name)) : null;
  return base && ['.ts', '.tsx', '/index.ts', '/index.tsx', ''].map((e) => base + e).find((p) => /\.\w+$/.test(p) && existsSync(p));
};
const walk = (file) => {
  if (files.has(file)) return;
  files.add(file);
  if (!/\.tsx?$/.test(file)) return;
  // Only what runs: type-only imports would pull in most of the app, and the app checks its own types.
  for (const m of readFileSync(file, 'utf8').matchAll(/^(?:import|export)\s+(?!type\b)(?:[^;']*?from\s+)?'([^']+)'/gm)) {
    const next = find(file, m[1]);
    if (next) walk(next);
  }
};
entries.forEach((e) => walk(join(src, e)));

rmSync(out, { recursive: true, force: true });
for (const f of files) {
  const to = join(out, relative(src, f));
  mkdirSync(dirname(to), { recursive: true });
  writeFileSync(to, (/\.tsx?$/.test(f) ? '// @ts-nocheck Copied from the app by scripts/sync-fm.mjs. Do not edit.\n' : '') + readFileSync(f, 'utf8'));
}
for (const [file, from, to] of CHANGES) {
  const path = join(out, 'features/patients/assessment', file);
  const text = readFileSync(path, 'utf8');
  if (!text.includes(from)) throw new Error(`Not found, so check this change: in ${file}: ${from}`);
  writeFileSync(path, text.replaceAll(from, to));
}
// The app's colours and text sizes; Tailwind only looks at the FM files.
const css = readFileSync(join(src, 'index.css'), 'utf8');
writeFileSync(join(out, 'app.css'), css.replace("@import 'tailwindcss';", "@import 'tailwindcss' source(none);\n@source '..';\n@source '../../pages/fm';"));
console.log(`Copied ${files.size} files.`);
