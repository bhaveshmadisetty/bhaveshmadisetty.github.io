// data.mjs -> one-page A4 PDF, printed by an installed Chrome.
//   npm run resume             writes public/Bhavesh_Madisetty_Resume.pdf (what the website serves)
//   npm run resume -- --full   also writes resume/out/, with the phone and email from resume/private.json
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { HEAD, KESTRA, PDF_NAME, SECTIONS } from './data.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');

function findChrome() {
  const c = [
    process.env.CHROME_PATH,
    '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium',
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
  ].find((p) => p && existsSync(p));
  if (!c) throw new Error('No Chrome found. Set CHROME_PATH.');
  return c;
}

// merged Kestra PRs, straight from GitHub; any failure falls back to the number in data.mjs
async function kestraCount() {
  const url = 'https://api.github.com/search/issues?per_page=100&q=' +
    encodeURIComponent('author:bhaveshmadisetty type:pr is:merged org:kestra-io');
  const base = { 'User-Agent': 'resume-build', Accept: 'application/vnd.github+json' };
  const tries = process.env.GITHUB_TOKEN ? [{ ...base, Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }, base] : [base];
  for (const headers of tries) {
    try {
      const r = await fetch(url, { headers, signal: AbortSignal.timeout(15000) });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const j = await r.json();
      const live = { prs: j.total_count, plugins: new Set(j.items.map((i) => i.repository_url)).size };
      if (live.prs >= KESTRA.prs && live.plugins >= KESTRA.plugins) return live;
      throw new Error(`unexpected count ${live.prs}`);
    } catch (e) { console.warn(`GitHub count: ${e.message}`); }
  }
  return KESTRA;
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const link = (t, h) => `<a href="${esc(h)}">${t}</a>`;

function render(head, live) {
  const rich = (s) => esc(s.replace('{prs}', live.prs).replace('{plugins}', live.plugins))
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2">$1</a>');
  const font = (w, st) => {
    const f = join(root, `node_modules/@fontsource/source-serif-4/files/source-serif-4-latin-${w}-${st}.woff2`);
    return `@font-face{font-family:SS;font-weight:${w};font-style:${st};src:url(data:font/woff2;base64,${readFileSync(f).toString('base64')})}`;
  };
  const item = (i) => `<div class="it"><div class="row"><span><b>${i.href ? link(esc(i.org), i.href) : esc(i.org)}</b>${i.role ? ` <i>· ${esc(i.role)}</i>` : ''}</span><span class="d">${esc(i.right)}</span></div>` +
    (i.sub ? `<div>${esc(i.sub)}</div>` : '') +
    (i.points ? `<ul>${i.points.map((p) => `<li>${rich(p)}</li>`).join('')}</ul>` : '') + '</div>';
  const sep = ' &nbsp;|&nbsp; ';
  const contact = [head.phone && esc(head.phone), link(esc(head.email), `mailto:${head.email}`), ...head.links.map(([t, h]) => link(esc(t), h))].filter(Boolean);
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(head.name)} - Resume</title><style>
${font(400, 'normal')}${font(400, 'italic')}${font(700, 'normal')}
@page{size:A4;margin:9mm 12mm}
*{box-sizing:border-box;margin:0;padding:0}
body{font:400 9.7pt/1.31 SS,Georgia,serif;color:#111;font-variant-ligatures:none}
a{color:inherit;text-decoration:underline;text-decoration-color:#999;text-underline-offset:1.5px}
h1{font-size:21pt;line-height:1.1;text-align:center;font-weight:700}
.c{text-align:center;margin:2px 0 0;font-size:9.5pt}
h2{font-size:11.2pt;font-weight:700;border-bottom:.8px solid #111;margin:7px 0 3px}
.it{margin-bottom:3px;break-inside:avoid}
.row{display:flex;justify-content:space-between;gap:12px}
.d{white-space:nowrap}
ul{margin-left:17px}
@media screen{body{width:794px;padding:34px 45px}}
</style></head><body><h1>${esc(head.name)}</h1><p class="c">${contact.slice(0, -2).join(sep)}<br>${contact.slice(-2).join(sep)}</p>` +
    SECTIONS.map((s) => `<h2>${esc(s.title)}</h2>` + (s.items || []).map(item).join('') +
      (s.lines || []).map(([k, v]) => `<div><b>${esc(k)}:</b> ${rich(v)}</div>`).join('')).join('') + '</body></html>';
}

function print(html, out, preview) {
  const tmp = mkdtempSync(join(tmpdir(), 'resume-'));
  try {
    const src = join(tmp, 'r.html'), pdf = join(tmp, 'r.pdf');
    writeFileSync(src, html);
    execFileSync(findChrome(), ['--headless=new', '--disable-gpu', '--no-sandbox', '--no-first-run', `--user-data-dir=${join(tmp, 'p')}`,
      '--no-pdf-header-footer', `--print-to-pdf=${pdf}`, pathToFileURL(src).href], { stdio: 'ignore', timeout: 90000 });
    const buf = readFileSync(pdf);
    const pages = (buf.toString('latin1').match(/\/Type\s*\/Page\b/g) || []).length;
    if (pages !== 1) throw new Error(`${pages} pages; the resume must fit on one. Shorten resume/data.mjs.`);
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, buf);
    if (preview) { // the page the website's download animation prints
      execFileSync(findChrome(), ['--headless=new', '--disable-gpu', '--no-sandbox', '--no-first-run', '--hide-scrollbars', `--user-data-dir=${join(tmp, 'p')}`,
        '--window-size=794,1260', `--screenshot=${resolve(preview)}`, pathToFileURL(src).href], { stdio: 'ignore', timeout: 90000 });
    }
    console.log(`${out} (${Math.round(buf.length / 1024)} KB, 1 page)`);
  } finally {
    try { rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch { /* temp folder */ }
  }
}

const live = await kestraCount();
console.log(`Kestra: ${live.prs} merged PRs, ${live.plugins} plugins`);
print(render(HEAD, live), join(root, 'public', PDF_NAME), join(root, 'public', 'resume-preview.png'));
if (process.argv.includes('--full')) {
  const priv = JSON.parse(readFileSync(join(here, 'private.json'), 'utf8'));
  print(render({ ...HEAD, ...priv }, live), join(here, 'out', PDF_NAME));
}
