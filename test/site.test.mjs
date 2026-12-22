// The website must tell the truth: same lookup as the skill, and numbers that can be worked out again.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = fileURLToPath(new URL('..', import.meta.url)), dist = join(root, 'site/dist');
process.env.SHOP_TALK_HOME = mkdtempSync(join(tmpdir(), 'shop-talk-'));
const { loadPacks, buildIndex, find } = await import('../skills/shop-talk/engine/shop-talk.mjs');
const ON_SITE = ['ai-agents', 'cold-email', 'linkedin-content', 'motion-design', 'web-design'];
const index = buildIndex(loadPacks().filter((p) => ON_SITE.includes(p.field)));
const plain = JSON.parse(readFileSync(join(root, 'test/plain-requests.json'), 'utf8')).requests;
const held = JSON.parse(readFileSync(join(root, 'test/held-out.json'), 'utf8')).known;
let page;

before(() => {
  execFileSync(process.execPath, [join(root, 'site/build.mjs')]);
  const window = {}; vm.runInNewContext(readFileSync(join(dist, 'js/words.js'), 'utf8'), { window }); page = window.ShopTalk;
});

test('the page gives the same answers as the skill does for its five trades', () => {
  for (const [q] of [...plain, ...held]) {
    const a = find(index, q), b = page.find(q);
    assert.equal(b.found, a.found, q); assert.deepEqual([...b.hits].map((h) => h.term.term), a.hits.map((h) => h.term.term), q);
  }
});

test('262 requests nobody tuned for: right first for 180 or more, and right 95% of the time when sure', () => {
  const r = plain.map(([q, want]) => { const f = find(index, q); return { sure: f.found, right: f.hits[0]?.term.term === want }; });
  const sure = r.filter((x) => x.sure);
  assert.equal(r.length, 262); assert.ok(r.filter((x) => x.right).length >= 180); assert.ok(sure.length >= 90); assert.ok(sure.filter((x) => x.right).length / sure.length >= 0.95);
});

test('none of the 262 requests was copied into the packs', () => {
  const says = new Set(loadPacks().flatMap((p) => p.terms.flatMap((t) => t.say.map((s) => s.toLowerCase()))));
  for (const [q] of plain) assert.ok(!says.has(q.toLowerCase()), q);
});

test('every number is filled in, and every file the pages ask for exists', () => {
  for (const f of ['index.html', 'board/index.html']) {
    const html = readFileSync(join(dist, f), 'utf8'); assert.ok(!html.includes('{{'), f);
    for (const [, path] of html.matchAll(/(?:src|href)="(?!https?:|#|data:)([^"#]*)/g)) assert.ok(existsSync(join(dist, dirname(f), path)), `${f} -> ${path}`);
  }
  for (const f of readdirSync(join(dist, 'js'))) for (const [, path] of readFileSync(join(dist, 'js', f), 'utf8').matchAll(/["'(](?:\.\.\/)?(img\/[\w/.-]+\.webp)/g)) assert.ok(existsSync(join(dist, path)), `${f} -> ${path}`);
  for (const f of readdirSync(join(dist, 'css'))) for (const [, path] of readFileSync(join(dist, 'css', f), 'utf8').matchAll(/url\(([^")]+)\)/g)) assert.ok(existsSync(join(dist, 'css', path)), `${f} -> ${path}`);
});

test('every painting on the site is credited and free to use', () => {
  const credits = JSON.parse(readFileSync(join(root, 'site/credits.json'), 'utf8')), names = Object.keys(credits);
  for (const c of Object.values(credits)) assert.match(c.licence, /public domain|cc0/i);
  const from = { goose1: 'geese', goose2: 'geese', goose3: 'geese', goose4: 'geese', leg: 'horse' };
  for (const f of readdirSync(join(dist, 'img/cast'))) { const n = f.split(/[-.]/)[0]; assert.ok(names.includes(from[n] || n), f); }
});
