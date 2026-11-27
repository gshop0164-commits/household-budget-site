// Dompet Keluarga — program penyerahan (Node 22, standard library only).
// Situsnya berkas statis di app/ (HTML, CSS, modul ES, tanpa build step)
// yang dibuka browser di app/index.html. Program ini menyerahkan situs:
// menyalin app/ dan screenshots/ dari samping berkas ini ke /output,
// lalu menulis /output/dossier.json — ringkasan yang dibaca juri
// (screenshot, berkas dan byte first load, dan sumber situs) — dengan
// library make.fun yang divendor di vendor/makefun-frontend.ts.
// Biarkan vendor/makefun-frontend.ts apa adanya: scorer mengharuskan
// dossier.json sama persis byte-nya dengan yang ditulis salinan library itu.
//
// Jalankan di luar grader dengan MAKEFUN_OUTPUT_DIR sebagai pengganti /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// Batas scorer (reference/gate.json): hanya text_max_bytes yang membentuk
// byte; sisanya menolak entri yang memang akan ditolak scorer (lebih dari
// 4 screenshot atau satu di atas 256 KiB; app/ di atas 993 berkas dan
// direktori atau 16 MiB: app/ dihitung bersama batas /output sendiri
// 1000 entri, screenshots/ dan dossier.json-nya).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
