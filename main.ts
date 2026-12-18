// LANTERNFALL DUEL - hand-in program for make.fun's best-card-game bounty.
// The game is the static site under game/ (plain HTML + ES modules, no
// library, no network request): a three-lane elemental card duel against
// three AI lantern keepers. This program copies game/ and screenshots/
// beside itself into /output and writes /output/dossier.json with the
// vendored make.fun library, exactly the dossier the judge reads.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Screenshots: 1-cover is a rich mid-duel table (both hands, all three
// lanes, life totals, mana, log), then title, lane clash, and the win
// screen; the loss screen is one click past a defeat in game.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's own caps: a 160 KiB dossier text, at most 4 screenshots of
// 256 KiB, and game/ inside 993 entries / 48 MiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('LANTERNFALL DUEL handed in: game/, screenshots/ and dossier.json written to', out);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error('main.ts: no dossier.json written:', err.message);
  process.exitCode = 1;
}
