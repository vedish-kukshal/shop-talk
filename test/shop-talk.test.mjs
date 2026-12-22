import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync, execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';

process.env.SHOP_TALK_HOME = mkdtempSync(join(tmpdir(), 'shop-talk-'));
const ENGINE = fileURLToPath(new URL('../skills/shop-talk/engine/shop-talk.mjs', import.meta.url));
const m = await import('../skills/shop-talk/engine/shop-talk.mjs');
const packs = m.loadPacks();
const index = m.buildIndex(packs);
const fresh = () => ({ ...process.env, SHOP_TALK_HOME: mkdtempSync(join(tmpdir(), 'shop-talk-')) });
const run = (env, ...a) => execFileSync(process.execPath, [ENGINE, ...a], { env, encoding: 'utf8' });

test('every shipped pack is well formed', () => { for (const p of packs) assert.deepEqual(m.problems(p), [], p.field); });

test('repos only point at words that exist', () => {
  for (const p of packs) for (const r of p.repos) for (const t of r.terms || []) assert.ok(p.terms.some((x) => x.term === t), `${r.repo} -> ${t}`);
});

// Plain descriptions written by hand, none copied from a "say" list. See held-out.json.
const held = JSON.parse(readFileSync(new URL('./held-out.json', import.meta.url)));
test('held-out descriptions are not copies of the packs', () => {
  const says = new Set(packs.flatMap((p) => p.terms.flatMap((t) => t.say.map(m.flat))));
  for (const [q] of held.known) assert.ok(!says.has(m.flat(q)), q);
});
test('finds the right word in the top 3 for most held-out descriptions', () => {
  const miss = held.known.filter(([q, want]) => !m.find(index, q).hits.some((h) => h.term.term === want));
  const rate = 1 - miss.length / held.known.length;
  assert.ok(rate >= held.floor, `top-3 rate ${(rate * 100).toFixed(0)}%, missed:\n${miss.map((x) => x.join(' -> ')).join('\n')}`);
});
test('does not claim a sure match for things outside the packs', () => {
  for (const q of held.unknown) assert.equal(m.find(index, q).found, false, q);
});

test('the exact word, or its other name, is always first', () => {
  assert.equal(m.find(index, 'stagger').hits[0].term.term, 'stagger');
  assert.equal(m.find(index, 'line height').hits[0].term.term, 'leading');
  assert.equal(m.find(index, 'CTA').hits[0].term.term, 'call to action');
});
test('a second wording can rescue the first', () => {
  assert.equal(m.find(index, 'zxqv blorp').found, false);
  assert.equal(m.find(index, 'zxqv blorp | cards appear one by one').hits[0].term.term, 'stagger');
});
test('page check needs the whole word', () => {
  assert.ok(m.pageUses('Use staggers for lists', { term: 'stagger' }));
  assert.ok(m.pageUses('the J-cut is', { term: 'J cut' }));
  assert.ok(!m.pageUses('a pinball machine', { term: 'pin' }));
});

test('a miss is kept once, counted, and can be cleared', () => {
  const env = fresh();
  run(env, 'miss', 'purple submarine accounting'); run(env, 'miss', 'Purple submarine accounting!');
  let q = JSON.parse(run(env, 'queue', '--json'));
  assert.equal(q.length, 1); assert.equal(q[0].times, 2);
  run(env, 'done', 'purple submarine accounting');
  assert.equal(JSON.parse(run(env, 'queue', '--json')).length, 0);
});
test('searching never queues by itself, not even when nothing is found', () => {
  const env = fresh();
  assert.equal(JSON.parse(run(env, 'find', 'purple submarine accounting', '--json'))[0].hits.length, 0);
  assert.equal(JSON.parse(run(env, 'queue', '--json')).length, 0);
});
test('many chats can write to the queue at once', async () => {
  const env = fresh();
  await Promise.all(Array.from({ length: 12 }, (_, i) => new Promise((ok, no) => execFile(process.execPath, [ENGINE, 'miss', `qqq${i} zzz${i}`], { env }, (e) => (e ? no(e) : ok())))));
  assert.equal(JSON.parse(run(env, 'queue', '--json')).length, 12);
});
test('used words are marked as known next time', () => {
  const env = fresh();
  const ask = () => JSON.parse(run(env, 'find', 'cards appear one by one', '--json'))[0].hits[0].known;
  assert.equal(ask(), false); run(env, 'used', 'stagger'); assert.equal(ask(), true);
});
test('add refuses a pack with missing parts before going online', () => {
  const env = fresh(); const f = join(env.SHOP_TALK_HOME, 'bad.json');
  writeFileSync(f, JSON.stringify({ field: 'x', name: 'X', about: 'x', sources: {}, terms: [{ term: 'thing' }] }));
  assert.throws(() => run(env, 'add', f), /missing "means"/);
});
test('your own pack adds to a shipped field and replaces a word with the same name', () => {
  const base = { field: 'a', sources: { s: '1' }, repos: [], terms: [{ term: 'Hook', means: 'old' }] };
  const out = m.mergePack(base, { sources: { t: '2' }, terms: [{ term: 'hook', means: 'new' }, { term: 'lede' }] });
  assert.deepEqual(out.terms.map((t) => t.means), ['new', undefined]);
  assert.equal(base.terms[0].means, 'old');
});
test('a word has to be used in the same sense, not only appear', () => {
  const sew = { term: 'basting', aka: ['tacking'], means: 'Long loose temporary stitches that hold fabric together before sewing.' };
  assert.ok(m.sameSense('In sewing, basting is quick temporary stitches, long and loose, that hold fabric before the real sewing.', sew, 'Sewing'));
  assert.ok(!m.sameSense('Basting is a cooking technique: spoon the meat juices over a roast so that it stays moist in the oven.', sew, 'Sewing'));
});
test('chats that learn in the same field at once do not lose words', async () => {
  const env = fresh(), code = (i) => `const m = await import(${JSON.stringify(new URL('../skills/shop-talk/engine/shop-talk.mjs', import.meta.url).href)}); m.save({ field: 'sewing', name: 'Sewing', about: 'x', sources: { s: 'x' }, repos: [], terms: [{ term: 'word ${i}', means: 'x', say: ['a', 'b'], prompt: 'x', source: 's' }] });`;
  await Promise.all(Array.from({ length: 10 }, (_, i) => new Promise((ok, no) => execFile(process.execPath, ['--input-type=module', '-e', code(i)], { env }, (e) => (e ? no(e) : ok())))));
  assert.match(run(env, 'fields'), /sewing +10 words/);
});
test('asking in a field nobody has taught yet still answers', () => {
  const env = fresh();
  assert.equal(JSON.parse(run(env, 'find', 'cards appear one by one', '--field', 'falconry', '--json'))[0].hits[0].term.term, 'stagger');
});
test('learn refuses an entry with missing parts, and does not repeat a word it has', () => {
  const env = fresh(), f = join(env.SHOP_TALK_HOME, 'l.json');
  writeFileSync(f, JSON.stringify({ field: 'physics', terms: [{ term: 'impulse', means: 'x' }, { term: '' }] }));
  const out = run(env, 'learn', f); assert.match(out, /have +impulse/); assert.match(out, /left out/);
});
test('one passage has to match, not a word here and there across a long page', () => {
  const nurse = { term: 'handover', means: 'Telling the next nurse about each patient when a shift ends.' };
  const phones = 'In phone networks, handover is moving a call from one mast to the next. ' + 'Radio cells and channels. '.repeat(60) + 'A nurse once called a patient at the end of a shift.';
  assert.ok(!m.sameSense(phones, nurse, 'Nursing'));
  assert.ok(m.sameSense('A shift report, or handover, is when the nurse ending a shift tells the next about each patient.', nurse, 'Nursing'));
});
test('a word added here can be forgotten, a word that ships cannot', () => {
  const env = fresh(), code = `const m = await import(${JSON.stringify(new URL('../skills/shop-talk/engine/shop-talk.mjs', import.meta.url).href)}); m.save({ field: 'sewing', name: 'Sewing', about: 'x', sources: { s: 'x' }, repos: [], terms: [{ term: 'basting', means: 'x', say: ['a', 'b'], prompt: 'x', source: 's' }] });`;
  execFileSync(process.execPath, ['--input-type=module', '-e', code], { env });
  run(env, 'forget', 'basting'); assert.match(run(env, 'fields'), /sewing +0 words/);
  assert.throws(() => run(env, 'forget', 'stagger'), /not one of the words added/);
});
test('used notes the word itself before another word with that nickname', () => {
  const env = fresh(), all = packs.flatMap((p) => p.terms), t = all.find((x) => all.some((y) => y !== x && (y.aka || []).some((n) => m.flat(n) === m.flat(x.term))));
  if (t) assert.match(run(env, 'used', t.term), new RegExp(`Noted: ${t.term}\\.`));
});
test('naming the trade word finds it, however the request is worded', () => {
  for (const p of packs) for (const t of p.terms) assert.ok(m.find(index, `zxqv blorp | ${t.term}`).hits.some((h) => h.term === t), t.term);
});

// 120 requests in 20 trades, written by an AI helper that never saw the packs. Six of the trades got their words afterwards, unseen.
const any = JSON.parse(readFileSync(new URL('./any-field.json', import.meta.url))).requests;
test('stays quiet or says it is guessing in trades it does not know', () => {
  const wrong = any.filter(([q, , names]) => { const r = m.find(index, q); return r.found && ![r.hits[0].term.term, ...(r.hits[0].term.aka || [])].some((n) => names.map(m.flat).includes(m.flat(n))); });
  assert.ok(wrong.length <= 2, wrong.map((x) => x[0]).join('\n'));
});
test('one plain word is a guess, unless it is the name of a word', () => {
  assert.equal(m.find(index, 'make me an offer').found, false);
  assert.equal(m.find(index, 'stagger').found, true);
});
