// Senja Duel — program penyerahan entry (Node 22, pustaka standar saja).
// Game-nya adalah folder game/ di samping file ini: file statis murni yang dibuka
// browser desktop secara offline (game/index.html + modul ES + styles.css, tanpa
// library dan tanpa permintaan network). Program ini menyalin game/ dan
// screenshots/ ke /output lalu menulis /output/dossier.json — ringkasan yang
// dibaca judge — memakai buildDossier dari vendor/makefun-game.ts (salinan kit,
// tidak diubah).
//
// Senja Duel v5: duel kartu roh senja nusantara melawan 9 Penjaga Senja. 120
// kartu bernama dalam 10 keluarga x 12 (Roh Api, Roh Air, Roh Bulan, Mantra,
// Pusaka, Pusaka Langka, Medan, Roh Arsip, Roh Angin, Roh Tanah), kombo Rantai
// Mantra + Gema Arsip, Terbang & Hembusan Angin, Akar Tanah, badge mekanik
// keluarga di meja, 11 jenis niat Penjaga yang selalu terbaca, countdown Sisa
// Senja, draft Pusaka antar-duel campaign (pilih 1 dari 3, kolam 30), mode
// Endless Senja / Daily Senja / Ascension 0-III, fase senja berganti tiap
// giliran, Kitab Senja (Galeri 10 Keluarga + codex 120 kartu + 20 sinergi
// berating + deck viewer), tangga 9 Penjaga di layar judul, layar menang dan
// kalah dengan verdict naratif khas tiap Penjaga, rincian skor per baris, dan
// replay log.
//
// Main lokal: `node serve.ts` lalu buka http://localhost:8080.
// Screenshot resmi: ?shot=cover | title | codex | verdict | draft (lihat shots.json).
// Cover v5: Raja Senja Ascension II, Rantai x4 + Gema Arsip, Sisa Senja 7/12,
// Skor 588 — meja pemain kini menampilkan Elang Senja (Angin, Terbang) dan
// Pohon Senja (Tanah, Akar) dari state mesin asli; panel kalah verdict
// berakhir KALAH Skor 795 (koherensi v4 dipertahankan persis).
// Di luar grader, MAKEFUN_OUTPUT_DIR menggantikan /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { closeSync, lstatSync, openSync, readdirSync, readSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import { DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, DossierError, GAME_PATH_MAX_BYTES, INDEX_HTML_MAX_BYTES, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// Batas milik scorer (reference/gate.json): hanya text_max_bytes yang membentuk byte;
// sisanya menolak entry yang akan ditolak scorer (lebih dari 4 screenshot atau satu
// di atas 256 KiB; lebih dari 993 file di game/ atau 48 MiB file game; path di
// bawah game/ lebih dari 1000 byte).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try {
  writeFileSync(
    join(out, 'dossier.json'),
    buildDossier(out, caps),
  );
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier berhenti di penolakan pertama; cetak semuanya lalu keluar 1.
  // Grader menyembunyikan output run darimu, jadi run lokal di atas adalah tempat
  // membaca ini sebelum submit.
  console.error(refusalReport(out, 'game', caps, err));
  process.exitCode = 1;
}

// ---- penolakan dossier: blok ini sama di setiap main.ts kit game & app make.fun ----

/**
 * Setiap penolakan yang akan dibuat buildDossier atas `dir` di bawah `caps`, satu
 * baris tiap penolakan, di mana buildDossier sendiri berhenti di yang pertama:
 * batas (`dossier cap:`) dengan path yang melampaui dan yang terukur, atau aturan
 * lain yang dilanggar file (`dossier:`). `root` adalah direktori yang diserahkan
 * kit, game atau app. Hanya membaca daftar direktori dan 8 byte pertama screenshot.
 */
function dossierRefusals(dir: string, root: 'game' | 'app', caps: DossierCaps): string[] {
  const found: string[] = [];
  const n = (v: number): string => v.toLocaleString('en-US');
  const cap = (k: 'max_files' | 'max_bytes' | 'path_max_bytes'): number | undefined => (caps as unknown as Record<string, number | undefined>)[`${root}_${k}`];
  const isDirectory = (path: string): boolean => {
    try {
      return lstatSync(path).isDirectory();
    } catch {
      return false;
    }
  };
  const listing = (path: string, shown: string) => {
    try {
      return readdirSync(path, { withFileTypes: true });
    } catch {
      found.push(`dossier: ${shown} cannot be read`);
      return [];
    }
  };

  // Pohon file, ditelusuri seperti buildDossier menelusurinya: setiap file,
  // direktori, dan tautan adalah satu entri; ukuran file dijumlahkan.
  const treeDir = join(dir, root);
  const maxEntries = cap('max_files') ?? Infinity;
  const maxTreeBytes = cap('max_bytes') ?? Infinity;
  const maxPathBytes = cap('path_max_bytes') ?? GAME_PATH_MAX_BYTES;
  if (!isDirectory(treeDir)) found.push(`dossier: ${root}/ is missing or not a directory (it is a directory of static files, its index.html at its root)`);
  else {
    const files: { path: string; bytes: number }[] = [];
    const directories: string[] = [];
    const longPaths: string[] = [];
    // Entri di tiap direktori tingkat atas pohon, sedalam apa pun: asal hitungan yang melampaui batas.
    const under = new Map<string, number>();
    let entries = 0;
    const stack = [''];
    while (stack.length > 0) {
      const rel = stack.pop()!;
      for (const e of listing(rel === '' ? treeDir : join(treeDir, rel), rel === '' ? `${root}/` : `${root}/${rel}/`)) {
        const path = rel === '' ? e.name : `${rel}/${e.name}`;
        const pathBytes = Buffer.byteLength(path);
        if (pathBytes > maxPathBytes) longPaths.push(`dossier cap: ${root}/${path} is a path of ${n(pathBytes)} bytes (max ${n(maxPathBytes)})`);
        entries++;
        const top = path.split('/')[0]!;
        const st = lstatSync(join(treeDir, path));
        if (st.isDirectory()) {
          directories.push(path);
          stack.push(path);
        } else if (st.isFile()) files.push({ path, bytes: st.size });
        else found.push(`dossier: ${root}/${path} is a symbolic link or special file (${root}/ holds plain files and directories only)`);
        if (rel !== '') under.set(top, (under.get(top) ?? 0) + 1);
      }
    }
    found.push(...longPaths.slice(0, 5));
    if (longPaths.length > 5) found.push(`dossier cap: ... and ${n(longPaths.length - 5)} more paths under ${root}/ over ${n(maxPathBytes)} bytes`);
    if (entries > maxEntries) {
      const most = [...under].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([top, count]) => `${root}/${top}/ (${n(count)})`);
      found.push(`dossier cap: ${root}/ has ${n(entries)} files and directories (max ${n(maxEntries)})${most.length > 0 ? `; the most in ${most.join(', ')}` : ''}`);
    }
    const total = files.reduce((sum, f) => sum + f.bytes, 0);
    if (total > maxTreeBytes) {
      const largest = [...files].sort((a, b) => b.bytes - a.bytes).slice(0, 3).map((f) => `${root}/${f.path} (${n(f.bytes)} bytes)`);
      found.push(`dossier cap: ${root}/'s files come to ${n(total)} bytes (max ${n(maxTreeBytes)}); the largest: ${largest.join(', ')}`);
    }
    const index = files.find((f) => f.path === 'index.html');
    if (directories.includes('index.html')) found.push(`dossier: ${root}/index.html is a directory, not the page`);
    else if (index === undefined) found.push(`dossier: ${root}/index.html is missing (the page a browser opens, at ${root}/'s root)`);
    else if (index.bytes > INDEX_HTML_MAX_BYTES) found.push(`dossier cap: ${root}/index.html is ${n(index.bytes)} bytes (max ${n(INDEX_HTML_MAX_BYTES)})`);
  }

  // screenshots/: file polos yang namanya tidak diawali '.', urut nama, seperti buildDossier membacanya.
  const shotsDir = join(dir, 'screenshots');
  const maxShots = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
  const maxShotBytes = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
  if (!isDirectory(shotsDir)) found.push('dossier: screenshots/ is missing or not a directory (it holds your PNG or JPEG screenshots, the first by name the cover)');
  else {
    const shots = listing(shotsDir, 'screenshots/')
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
    if (shots.length === 0) found.push('dossier: screenshots/ holds no image (the first by name is the cover)');
    if (shots.length > maxShots) found.push(`dossier cap: screenshots/ has ${n(shots.length)} files (max ${n(maxShots)}): ${shots.join(', ')}`);
    const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    for (const name of shots) {
      const path = join(shotsDir, name);
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) found.push(`dossier: screenshots/${name}: a name is letters, digits and . _ -, 1 to 128 characters, not starting with . or -`);
      const bytes = lstatSync(path).size;
      if (bytes > maxShotBytes) found.push(`dossier cap: screenshots/${name} is ${n(bytes)} bytes (max ${n(maxShotBytes)})`);
      const head = Buffer.alloc(8);
      const fd = openSync(path, 'r');
      try {
        readSync(fd, head, 0, 8, 0);
      } finally {
        closeSync(fd);
      }
      if (!head.equals(png) && !(head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff)) {
        found.push(`dossier: screenshots/${name} is neither a PNG nor a JPEG (screenshots/ holds only the images: keep a file such as shots.json beside it)`);
      }
    }
  }
  return found;
}

/** Yang dicetak main.ts ke stderr saat buildDossier menolak: setiap penolakan dossierRefusals, lalu kata-kata buildDossier sendiri. */
function refusalReport(dir: string, root: 'game' | 'app', caps: DossierCaps, err: Error): string {
  let found: string[] = [];
  try {
    found = dossierRefusals(dir, root, caps);
  } catch {
    // File yang hilang di tengah penelusuran: kata-kata buildDossier di bawah tetap menyebut yang ditolaknya.
  }
  if (found.length === 0) return `main.ts: no dossier.json written: ${err.message}`;
  return [
    `main.ts: no dossier.json written: buildDossier refuses this entry (${found.length === 1 ? '1 reason' : `${found.length} reasons`}):`,
    ...found.map((line) => `  ${line}`),
    `(buildDossier stopped at the first it met: ${err.message})`,
  ].join('\n');
}
