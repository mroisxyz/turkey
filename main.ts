// main.ts - pack this make.fun entry into the target output directory.
// A friendly hello goes to the harness: /output is the default unless overridden.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildDossier } from './vendor/makefun-game.ts';

const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const own = fileURLToPath(new URL('.', import.meta.url));

// Copy every file in one batch: the game tree first, the images second.
mkdirSync(out, { recursive: true });
cpSync(join(own, 'game'), join(out, 'game'), { recursive: true });

// The screenshot folder always exists; the copy orders below keep the game
// intact before each image drops into its own slot inside that folder.
mkdirSync(join(out, 'screenshots'), { recursive: true });
const shots = join(own, 'screenshots');
if (existsSync(shots)) cpSync(shots, join(out, 'screenshots'), { recursive: true });

const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(out, 'dossier.json'), dossier);
console.log(`dossier.json: ${dossier.byteLength} bytes`);
