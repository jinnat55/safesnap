import { el } from './render';

/**
 * Measured results from the two evaluation runs on 1 December 2026 (40 synthetic scenes, fake data).
 * The raw run output is kept in docs/eval-runs/. Numbers here are copied from those files.
 */
const RUNS = [
  { name: 'On this device (Gemini Nano in Chrome)', found: '83% (30 of 36)', cell: '33%', clean: '10 of 10', median: '45 s', note: 'Run on one laptop with no strong graphics card.' },
  { name: 'In the cloud (Gemini)', found: '100% (36 of 36)', cell: '97%', clean: '4 of 10', median: '2.2 s', note: 'Run through Firebase AI Logic, only after consent in the app.' },
];

export async function renderMeasured(): Promise<void> {
  const body = document.getElementById('measured-body');
  if (!body) return;
  const stat = (value: string, label: string) => el('div', { className: 'stat' }, [el('b', { text: value }), el('span', { text: label })]);
  body.replaceChildren(
    el('p', { className: 'muted', text: 'Measured on 40 drawn test scenes with fake data and known answers. Drawn scenes are easier than real photos, so treat these as a floor for testing, not a promise. We show the misses and the false alarms too.' }),
    ...RUNS.flatMap((r) => [
      el('h3', { text: r.name }),
      el('div', { className: 'stats' }, [
        stat(r.found, 'of real items found'),
        stat(r.cell, 'placed in the right grid cell'),
        stat(r.clean, 'clean photos wrongly flagged'),
        stat(r.median, 'median time per photo'),
      ]),
      el('p', { className: 'muted', text: r.note }),
    ]),
    el('p', { className: 'muted', text: 'What this means: Gemini Nano is a private first pass that over-flags and is slow on weak hardware. The cloud model is more precise but needs your consent. That is why SafeSnap never says a photo is safe and leaves the choice to you. Raw run files are in the repository under docs/eval-runs.' }),
  );
}
