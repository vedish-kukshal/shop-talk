// Builds site/dist. The lookup on the page is cut straight out of the skill's own engine, so both give the same answers,
// and every number on the page is worked out here from the real files.
import { readFileSync, writeFileSync, cpSync, mkdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPacks, buildIndex, find } from '../skills/shop-talk/engine/shop-talk.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, 'src'), dist = join(here, 'dist'), skillDir = join(here, '../skills/shop-talk');
const read = (...p) => readFileSync(join(here, ...p), 'utf8');
process.env.SHOP_TALK_HOME = join(here, 'no-personal-words'); // only the words that ship

const engine = read('../skills/shop-talk/engine/shop-talk.mjs');
const part = (from, to) => { const a = engine.indexOf(from), b = engine.indexOf(to); if (a < 0 || b < 0) throw new Error(`engine changed: ${from}`); return engine.slice(a, b).replace(/^export /gm, ''); };
const lookup = part('// ---------- text', '// ---------- packs') + part('// ---------- search', '// ---------- shared memory');

// The site is about the five trades it was drawn for. The skill has more: see the README for its full numbers.
export const ON_SITE = ['ai-agents', 'cold-email', 'linkedin-content', 'motion-design', 'web-design'];
const packs = loadPacks().filter((p) => ON_SITE.includes(p.field));
const index = buildIndex(packs);
const slim = packs.map((p) => ({ field: p.field, name: p.name, terms: p.terms, sources: p.sources, repos: p.repos }));
const held = JSON.parse(read('../test/held-out.json')).known;
const heldRight = held.filter(([ask, want]) => find(index, ask).hits[0]?.term.term === want).length;

// 262 requests nobody tuned for. 0 right word first, 1 wrong but marked as a guess, 2 wrong and sure, 3 nothing.
const plain = JSON.parse(read('../test/plain-requests.json')).requests;
let sure = 0, sureRight = 0;
const exam = plain.map(([ask, want]) => {
  const r = find(index, ask), got = r.hits[0]?.term.term || null, right = got === want;
  if (r.found) { sure++; if (right) sureRight++; }
  return [ask, want, got, right ? 0 : !got ? 3 : r.found ? 2 : 1];
});
const count = (k) => exam.filter((x) => x[3] === k).length;

// Tokens, estimated at four letters each.
const tok = (s) => s.length / 4, round = (n) => Math.round(n / 100) * 100;
const skill = readFileSync(join(skillDir, 'SKILL.md'), 'utf8');
const three = 'text comes in one by one | words appear in sequence; page freezes while scrolling | section stays still during scroll; my emails land in spam | emails go to junk';
const reply = spawnSync(process.execPath, [join(skillDir, 'engine/shop-talk.mjs'), 'find', three, '--json'], { env: process.env, encoding: 'utf8' }).stdout;
const list = ON_SITE.map((f) => `${f}.json`).map((f) => readFileSync(join(skillDir, 'packs', f), 'utf8')).join('');
const T = [tok(`shop-talk${skill.match(/description: (.*)/)[1]}`), tok(skill) + tok(reply) + tok(three), tok(list)].map(round);

const measured = JSON.parse(read('measured.json')), credits = JSON.parse(read('credits.json'));
const words = packs.flatMap((p) => p.terms).length, n = (x) => x.toLocaleString('en-US');
const fill = {
  MS: measured.commandMs, T1: n(T[0]), T2: n(T[1]), T3: n(T[2]), P1: (T[0] / T[2]).toFixed(4), P2: (T[1] / T[2]).toFixed(4),
  N: exam.length, SN: sure, SR: sureRight, OK: count(0), OFF: count(1), BAD: count(2), NONE: count(3), WORDS: words, FIELDS: packs.length,
  CREDITS: `${Object.values(credits).map((c) => `<a href="${c.page}">${c.artist}</a>`).join(', ')}.`,
};

// Link previews need the full address, so they only switch on when it is known: SITE_URL=https://... node site/build.mjs
const home = process.env.SITE_URL?.replace(/\/$/, '');
const share = (path) => home ? `\n<link rel="canonical" href="${home}/${path}">\n<meta property="og:url" content="${home}/${path}">\n<meta property="og:type" content="website">\n<meta property="og:title" content="Shop Talk: talk like a master builder">\n<meta property="og:description" content="Describe it badly. Get the word the trade uses. A free vocabulary skill for Claude Code.">\n<meta property="og:image" content="${home}/img/og.jpg">\n<meta name="twitter:card" content="summary_large_image">` : '';

mkdirSync(dist, { recursive: true });
cpSync(src, dist, { recursive: true });
for (const page of ['index.html', 'board/index.html']) {
  const html = readFileSync(join(src, page), 'utf8');
  writeFileSync(join(dist, page), html.replace(/\{\{(\w+)\}\}/g, (_, k) => { if (k === 'SHARE') return share(page.replace('index.html', '')); if (!(k in fill)) throw new Error(`nothing to fill ${k} with`); return fill[k]; }));
}
writeFileSync(join(dist, 'js/words.js'), `(() => {\n${lookup}\nconst packs = ${JSON.stringify(slim)};\nconst index = buildIndex(packs);\nwindow.ShopTalk = { packs, find: (q, n) => find(index, q, n), exam: ${JSON.stringify(exam)} };\n})();\n`);
console.log(`site/dist built: ${words} words, ${heldRight} of ${held.length} checks right first`);
console.log(JSON.stringify({ ...fill, CREDITS: Object.keys(credits).length }));
