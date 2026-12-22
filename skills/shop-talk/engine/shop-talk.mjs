#!/usr/bin/env node
// Shop Talk engine. No dependencies. Finds the trade word for a plain description,
// remembers what it could not find, and checks that every word is really used in its field.
import { readFileSync, writeFileSync, appendFileSync, mkdirSync, readdirSync, existsSync, renameSync, rmdirSync, statSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { execFile } from 'node:child_process';

const HERE = dirname(fileURLToPath(import.meta.url));
const SHIPPED = join(HERE, '..', 'packs');
export const home = () => process.env.SHOP_TALK_HOME || join(homedir(), '.shop-talk');
const file = (name) => join(home(), name);

// ---------- text ----------
const STOP = new Set(('a an and are as at be by can do does for from get gets give has have how i in into is it its like make makes me my of on one or ' +
  'our so some something that the their them then there they thing this to up us want we what when where which while who will with you your keep keeps going go goes should feel feels ' +
  'called call name effect kind sort really just very').split(' '));
const IRREGULAR = { fades: 'fade', moves: 'move', written: 'write', wrote: 'write', people: 'person', shown: 'show', children: 'child' };

export function stem(w) {
  if (IRREGULAR[w]) return IRREGULAR[w];
  let s = w;
  if (s.length > 4 && s.endsWith('ies')) s = s.slice(0, -3) + 'y';
  else if (s.length > 3 && s.endsWith('s') && !/(ss|us|is)$/.test(s)) s = s.slice(0, -1);
  if (s.length > 5 && s.endsWith('ing')) s = s.slice(0, -3);
  else if (s.length > 4 && s.endsWith('ed')) s = s.slice(0, -2);
  if (/([bdfgmnprt])\1$/.test(s)) s = s.slice(0, -1);
  if (s.length > 3 && s.endsWith('e')) s = s.slice(0, -1);
  return s;
}
const plain = (s) => (/[^\x00-\x7f]/.test(s) ? s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '') : s);
export const flat = (s) => plain(s.toLowerCase()).replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const stems = new Map(), stemOf = (w) => { let v = stems.get(w); if (v === undefined) stems.set(w, v = stem(w)); return v; };
export const tokens = (s) => flat(s).split(' ').filter((w) => w && !STOP.has(w)).map(stemOf);

// ---------- packs ----------
const readJson = (p) => JSON.parse(readFileSync(p, 'utf8'));
const jsonFiles = (dir) => (existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => join(dir, f)) : []);

export function mergePack(base, extra) {
  const out = structuredClone(base);
  out.sources = { ...out.sources, ...extra.sources };
  for (const t of extra.terms || []) {
    const i = out.terms.findIndex((x) => flat(x.term) === flat(t.term));
    if (i >= 0) out.terms[i] = t; else out.terms.push(t);
  }
  for (const r of extra.repos || []) {
    const i = out.repos.findIndex((x) => x.repo.toLowerCase() === r.repo.toLowerCase());
    if (i >= 0) out.repos[i] = r; else out.repos.push(r);
  }
  return out;
}

export function loadPacks() {
  const packs = new Map();
  for (const p of [...jsonFiles(SHIPPED), ...jsonFiles(file('packs'))]) {
    const pack = readJson(p);
    packs.set(pack.field, packs.has(pack.field) ? mergePack(packs.get(pack.field), pack) : { repos: [], ...pack });
  }
  return [...packs.values()];
}

export function pickField(packs, wanted) {
  if (!wanted) return packs;
  const w = flat(wanted);
  const hit = packs.filter((p) => [p.field, p.name, ...(p.aka || [])].some((n) => flat(n) === w));
  if (!hit.length) throw new Error(`No field called "${wanted}". Fields: ${packs.map((p) => p.field).join(', ')}`);
  return hit;
}

export function problems(pack) {
  const bad = [];
  if (!/^[a-z0-9-]+$/.test(pack.field || '')) bad.push('field must be a lowercase slug, such as motion-design');
  for (const k of ['name', 'about']) if (!pack[k]) bad.push(`missing "${k}"`);
  if (!pack.sources || typeof pack.sources !== 'object') bad.push('missing "sources"');
  if (!Array.isArray(pack.terms)) return [...bad, 'missing "terms"'];
  const seen = new Set();
  for (const t of pack.terms) {
    const at = `term "${t.term || '?'}"`;
    if (!t.term) bad.push('a term has no "term"');
    if (!t.means) bad.push(`${at}: missing "means"`);
    if (!Array.isArray(t.say) || t.say.length < 2) bad.push(`${at}: needs at least 2 plain-language "say" phrases`);
    if (!t.prompt) bad.push(`${at}: missing "prompt"`);
    if (!pack.sources?.[t.source]) bad.push(`${at}: source "${t.source}" is not in "sources"`);
    if (t.term && seen.has(flat(t.term))) bad.push(`${at}: listed twice`);
    if (t.term) seen.add(flat(t.term));
  }
  for (const r of pack.repos || []) if (!/^[\w.-]+\/[\w.-]+$/.test(r.repo || '') || !r.for) bad.push(`repo "${r.repo}": needs owner/name and "for"`);
  return bad;
}

// ---------- search ----------
export function buildIndex(packs) {
  const rows = [];
  const df = new Map();
  for (const pack of packs) for (const t of pack.terms) {
    const names = [t.term, ...(t.aka || [])];
    const row = { pack, t, names: names.map(flat), phrases: [...names, ...t.say].map((p) => new Set(tokens(p))), means: new Set(tokens(t.means)) };
    row.all = new Set([...row.means, ...row.phrases.flatMap((s) => [...s])]);
    for (const w of row.all) df.set(w, (df.get(w) || 0) + 1);
    rows.push(row);
  }
  const known = new Map(), idf = (w) => { let v = known.get(w); if (v === undefined) known.set(w, v = Math.log(1 + rows.length / (1 + (df.get(w) || 0)))); return v; };
  return { rows, idf };
}

function scoreOne(row, words, raw, idf) {
  const at = row.names.indexOf(raw); if (at >= 0) return at ? 0.99 : 1; // its own name beats another word's nickname
  if (!words.length) return 0;
  const weigh = (it) => [...it].reduce((n, w) => n + idf(w), 0);
  const total = weigh(words);
  // Best single phrase: how much of the question it covers, and how much of the phrase is used.
  let best = 0;
  for (const p of row.phrases) {
    const both = words.filter((w) => p.has(w));
    if (!both.length) continue;
    const share = weigh(both);
    const f = (2 * share) / (total + weigh(p));
    // One shared word out of several is a coincidence, not a match.
    best = Math.max(best, both.length === 1 && words.length > 1 && p.size > 1 ? f * 0.6 : f);
  }
  const anywhere = weigh(words.filter((w) => row.all.has(w))) / total, score = 0.65 * best + 0.35 * anywhere;
  // One plain word, such as "offer", is never enough to be sure.
  return words.length === 1 && score >= GOOD ? GOOD - 0.02 + score / 100 : score;
}

export const GOOD = 0.5;
export const MAYBE = 0.3;

export function find(index, need, limit = 3) {
  const wordings = need.split('|').map((s) => s.trim()).filter(Boolean);
  const asked = wordings.map((w) => [[...new Set(tokens(w))], flat(w)]);
  const hits = index.rows
    .map((row) => ({ field: row.pack.field, term: row.t, source: row.pack.sources[row.t.source], repos: reposFor(row.pack, row.t), score: Math.max(...asked.map(([w, raw]) => scoreOne(row, w, raw, index.idf))) }))
    .filter((h) => h.score >= MAYBE)
    .sort((a, b) => b.score - a.score || a.term.term.localeCompare(b.term.term))
    .slice(0, limit);
  return { need: wordings[0], found: hits.length > 0 && hits[0].score >= GOOD, hits };
}
export const reposFor = (pack, t) => pack.repos.filter((r) => (r.terms || []).some((n) => flat(n) === flat(t.term))).map((r) => r.repo);

// ---------- shared memory: append-only, so several chats can write at once ----------
function log(name, row) { mkdirSync(home(), { recursive: true }); appendFileSync(file(name), JSON.stringify({ at: new Date().toISOString(), ...row }) + '\n'); }
function readLog(name) {
  if (!existsSync(file(name))) return [];
  return readFileSync(file(name), 'utf8').split('\n').flatMap((l) => { try { return l ? [JSON.parse(l)] : []; } catch { return []; } });
}
export function queue() {
  const open = new Map();
  for (const r of readLog('queue.jsonl')) {
    const k = flat(r.need || r.done || '');
    if (r.done) { open.delete(k); continue; }
    const was = open.get(k);
    open.set(k, { need: was?.need || r.need, field: r.field || was?.field || null, times: (was?.times || 0) + 1, last: r.at });
  }
  return [...open.values()].sort((a, b) => b.times - a.times || b.last.localeCompare(a.last));
}
export function learned() {
  const m = new Map();
  for (const r of readLog('used.jsonl')) { const k = flat(r.term); m.set(k, { term: r.term, times: (m.get(k)?.times || 0) + 1, last: r.at }); }
  return [...m.values()].sort((a, b) => b.last.localeCompare(a.last));
}

// ---------- checking against the real world ----------
export function pageUses(text, term) {
  const page = ` ${flat(text)} `;
  return [term.term, ...(term.aka || [])].some((n) => { const f = flat(n); return page.includes(` ${f} `) || page.includes(` ${f}s `) || page.includes(` ${f}es `); });
}
const strip = (h) => h.replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&(nbsp|#160);/g, ' ').replace(/&#x27;|&#39;|&rsquo;/g, "'").replace(/&amp;/g, '&');
async function page(url) {
  for (let go = 0; ; go++) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(20000), headers: { 'user-agent': 'Mozilla/5.0 (compatible; shop-talk-check)' } });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return { text: strip(await r.text()) };
    } catch (e) { if (go >= 1) return { error: e.message }; }
  }
}
async function pool(items, n, fn) {
  const out = []; let i = 0;
  await Promise.all(Array.from({ length: Math.min(n, items.length) }, async () => { while (i < items.length) { const k = i++; out[k] = await fn(items[k]); } }));
  return out;
}
// Finds a page for a word that came without one. A page has to use the word, and talk about the same thing as the definition:
// "stagger" the animation term must not be proved by a page about a film called Stagger.
const WIKI = 'https://en.wikipedia.org/w/api.php?format=json&formatversion=2&redirects=1&action=query&prop=revisions|pageprops|info&rvprop=content&rvslots=main&inprop=url&ppprop=disambiguation&';
async function wiki(q) {
  for (let go = 0; ; go++) {
    const r = await fetch(WIKI + q, { signal: AbortSignal.timeout(25000), headers: { 'user-agent': 'shop-talk-check' } });
    if (r.ok) return (await r.json()).query || {};
    if (go >= 2) throw new Error(`HTTP ${r.status}`);
    await new Promise((ok) => setTimeout(ok, Math.min(Number(r.headers.get('retry-after')) || 2 * (go + 1), 10) * 1000));
  }
}
const prose = (w) => { let t = w.replace(/<!--[\s\S]*?-->|<ref[^>]*\/>|<ref[\s\S]*?<\/ref>/g, ' '); for (let n = 0; n < 5; n++) t = t.replace(/\{\{[^{}]*\}\}/g, ' '); return t.replace(/\{\|[\s\S]*?\|\}/g, ' ').replace(/\[\[(?:File|Image):[^\n]*/gi, ' ').replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1').replace(/\[https?:\S+ ?([^\]]*)\]/g, '$1').replace(/<[^>]+>|'{2,}/g, ' ').replace(/[ \t]+/g, ' ').trim(); };
const readable = (p) => { const w = p.revisions?.[0]?.slots?.main?.content; return w && !p.pageprops ? { url: p.canonicalurl || p.fullurl, title: p.title, text: `${p.title}. ${prose(w)}` } : null; };
// The best single passage around the word has to share the definition's words. A whole long page shares a few with anything.
export function passage(text, term, field = '') {
  const names = [term.term, ...(term.aka || [])].map(flat), own = new Set(names.flatMap(tokens)), want = [...new Set(tokens(term.means))].filter((w) => !own.has(w)), trade = tokens(field);
  const page = ` ${flat(text)} `; let best = { score: 0, at: '' };
  for (const n of names) for (let i = page.indexOf(` ${n}`), k = 0; i >= 0 && k < 40; i = page.indexOf(` ${n}`, i + n.length), k++) {
    if (!/^(?: |s |es )/.test(page.slice(i + 1 + n.length))) continue;
    const from = page.indexOf(' ', Math.max(0, i - 250)), at = page.slice(from, i + n.length + 300), near = new Set(tokens(at));
    const share = want.length ? want.filter((w) => near.has(w)).length / want.length : 0, inTrade = trade.some((w) => near.has(w)) ? 0.12 : 0;
    if (share && share + inTrade > best.score) best = { score: share + inTrade, at: page.slice(page.indexOf(' ', Math.max(0, i - 50)), i + n.length + 200).trim() };
  }
  return best;
}
export const SENSE = 0.35;
export const sameSense = (text, term, field) => passage(text, term, field).score >= SENSE;
export async function findSources(terms, field) {
  const fits = (p, t) => { if (!p || !pageUses(p.text, t)) return null; const { score, at } = passage(p.text, t, field), hit = { ...p, score, at }; if (score >= SENSE) return hit; const i = terms.indexOf(t); if (score >= 0.1 && score > (out.maybe[i]?.score || 0)) out.maybe[i] = hit; return null; }, out = terms.map(() => null);
  Object.assign(out, { busy: '', maybe: [], note: [] }); // maybe: a page that uses the word, but the definition does not clearly match. Claude decides.
  await Promise.all(terms.map(async (t, i) => { if (t.url) { const p = await page(t.url); if (p.error) out.note[i] = `your page did not open (${p.error}). `; else if (!pageUses(p.text, t)) out.note[i] = 'your page does not use this word. '; else out[i] = { url: t.url, at: passage(p.text, t, field).at }; } }));
  // One request asks for every word's own article, then one search for each word still missing.
  const left = () => terms.map((t, i) => [t, i]).filter(([, i]) => !out[i]), title = (n) => n.trim()[0].toUpperCase() + n.trim().slice(1);
  const names = [...new Set(left().flatMap(([t]) => [t.term, ...(t.aka || [])].map(title)))].filter((n) => !/[|#<>[\]{}]/.test(n));
  try {
  for (let k = 0; k < names.length; k += 20) {
    const q = await wiki(`titles=${encodeURIComponent(names.slice(k, k + 20).join('|'))}`), to = new Map([...(q.normalized || []), ...(q.redirects || [])].map((r) => [r.from, r.to]));
    const pages = new Map((q.pages || []).map((p) => [p.title, readable(p)]));
    for (const [t, i] of left()) for (const n of [t.term, ...(t.aka || [])]) { let at = title(n); for (let hop = 0; to.has(at) && hop < 3; hop++) at = to.get(at); out[i] ||= fits(pages.get(at), t); }
  }
  for (const [t, i] of left()) {
    const q = await wiki(`generator=search&gsrlimit=6&gsrsearch=${encodeURIComponent(`${[t.term, ...(t.aka || []).slice(0, 2)].map((n) => `"${n}"`).join(' OR ')} ${field}`)}`);
    out[i] = (q.pages || []).map((p) => fits(readable(p), t)).filter(Boolean).sort((a, b) => b.score - a.score)[0] || null;
    await new Promise((ok) => setTimeout(ok, 250));
  }
  } catch (e) { out.busy = /429/.test(e.message) ? 'Wikipedia asked to slow down, so wait a minute and send it again' : `could not look (${e.message})`; }
  return out;
}
const gh = (path) => new Promise((ok) => execFile('gh', ['api', path], { timeout: 20000, maxBuffer: 1e7 }, (err, out) => { try { ok(err ? null : JSON.parse(out)); } catch { ok(null); } }));
async function repoInfo(repo) {
  let d = await gh(`repos/${repo}`);
  if (!d) {
    try {
      const r = await fetch(`https://api.github.com/repos/${repo}`, { signal: AbortSignal.timeout(20000), headers: { 'user-agent': 'shop-talk-check' } });
      if (!r.ok) return { repo, error: [403, 429].includes(r.status) ? 'not checked, GitHub asked to slow down. Try again in an hour' : `HTTP ${r.status}` };
      d = await r.json();
    } catch (e) { return { repo, error: e.message }; }
  }
  return { repo, now: d.full_name, stars: d.stargazers_count, pushed: d.pushed_at?.slice(0, 10), archived: d.archived, licence: d.license?.spdx_id || 'none' };
}
export async function verify(pack) {
  const urls = [...new Set(pack.terms.map((t) => pack.sources[t.source]))];
  const [pages, repos] = await Promise.all([pool(urls, 8, page), pool(pack.repos || [], 6, (r) => repoInfo(r.repo))]);
  const by = new Map(urls.map((u, i) => [u, pages[i]]));
  return {
    field: pack.field,
    terms: pack.terms.map((t) => { const p = by.get(pack.sources[t.source]); return { term: t.term, url: pack.sources[t.source], ok: !p.error && pageUses(p.text, t), why: p.error ? `page did not open (${p.error})` : 'page does not use this word' }; }),
    repos: repos.map((r) => ({ ...r, ok: !r.error && !r.archived, why: r.error || (r.archived ? 'archived' : '') })),
  };
}

// Two chats can add to one field at the same moment, so a folder stands in as the lock. A lock older than 10 seconds was left by a crash.
export function save(pack, change = (old) => (old ? mergePack(old, pack) : pack)) {
  mkdirSync(file('packs'), { recursive: true });
  const to = join(file('packs'), `${pack.field}.json`), lock = `${to}.lock`;
  for (let tries = 0; ; tries++) {
    try { mkdirSync(lock); break; } catch (e) {
      if (!['EEXIST', 'EPERM'].includes(e.code) || tries > 400) throw e;
      try { if (Date.now() - statSync(lock).mtimeMs > 10000) rmdirSync(lock); } catch {}
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 25);
    }
  }
  try {
    const out = change(existsSync(to) ? readJson(to) : null);
    writeFileSync(to + '.tmp', JSON.stringify(out, null, 2) + '\n'); renameSync(to + '.tmp', to);
  } finally { rmdirSync(lock); }
}

// ---------- commands ----------
const say = (s = '') => process.stdout.write(s + '\n');
function showHit(h) {
  const t = h.term;
  say(`  ${h.score >= GOOD ? '=' : '?'} ${t.term}${t.aka?.length ? ` (also: ${t.aka.join(', ')})` : ''}  [${h.field}]`);
  say(`      means:  ${t.means}`);
  say(`      ask:    ${t.prompt}`);
  if (t.not) say(`      not:    ${t.not}`);
  if (h.repos.length) say(`      repos:  ${h.repos.join(', ')}`);
  say(`      source: ${h.source}`);
}
const COMMANDS = {
  find(args, o) {
    const needs = args.join(' ').split(';').map((s) => s.trim()).filter(Boolean);
    if (!needs.length) throw new Error('Say what you want in plain words: find "letters come in one after another; page follows the scroll"');
    const packs = loadPacks(); let from = packs;
    try { from = pickField(packs, o.field); } catch { if (!o.json) say(`"${o.field}" is a new field, so this looked in every field. Use learn to start it.`); }
    const index = buildIndex(from);
    const known = new Set(learned().map((l) => flat(l.term)));
    const res = needs.map((n) => find(index, n, Number(o.limit) || 3));
    for (const r of res) for (const h of r.hits) h.known = known.has(flat(h.term.term));
    if (o.json) return say(JSON.stringify(res.map((r) => ({ ...r, hits: r.hits.map((h) => (h.score >= GOOD ? h : { field: h.field, term: { term: h.term.term, means: h.term.means }, score: h.score, known: h.known })) })), null, 1));
    for (const r of res) {
      say(`\n"${r.need}"`);
      r.hits.forEach(showHit);
      if (!r.found) say(`  ${r.hits.length ? 'These are guesses.' : 'Nothing found.'} Check the full list with: terms <field>. If it is not there: miss "<what you wanted>"`);
    }
  },
  show(args) {
    const w = flat(args.join(' '));
    const hits = loadPacks().flatMap((p) => p.terms.filter((t) => [t.term, ...(t.aka || [])].some((n) => flat(n) === w)).map((t) => ({ field: p.field, term: t, source: p.sources[t.source], repos: reposFor(p, t), score: 1 })));
    if (!hits.length) throw new Error(`"${args.join(' ')}" is not in any field. Try: find "${args.join(' ')}"`);
    hits.forEach(showHit);
  },
  fields() { for (const p of loadPacks()) say(`${p.field.padEnd(20)} ${String(p.terms.length).padStart(3)} words  ${String(p.repos.length).padStart(2)} repos  ${p.about}`); },
  terms(args) { for (const p of pickField(loadPacks(), args[0])) { say(`\n${p.name}`); for (const t of p.terms) say(`  ${t.term}: ${t.means}`); } },
  repos(args) { for (const p of pickField(loadPacks(), args[0])) { say(`\n${p.name}`); for (const r of p.repos) say(`  https://github.com/${r.repo}\n      ${r.for}`); } },
  used(args) {
    const all = loadPacks().flatMap((p) => p.terms); const ok = [];
    for (const a of args) { const t = all.find((x) => flat(x.term) === flat(a)) || all.find((x) => (x.aka || []).some((n) => flat(n) === flat(a))); if (t) { log('used.jsonl', { term: t.term }); ok.push(t.term); } else say(`skipped "${a}": not in any field`); }
    say(`Noted: ${ok.join(', ') || 'nothing'}.`);
  },
  learned() { const l = learned(); if (!l.length) return say('No words used yet.'); for (const x of l) say(`${x.term.padEnd(32)} used ${x.times}x, last ${x.last.slice(0, 10)}`); },
  queue(args, o) { const q = queue(); if (o.json) return say(JSON.stringify(q, null, 2)); if (!q.length) return say('The queue is empty.'); for (const x of q) say(`${String(x.times).padStart(3)}x  ${x.need}${x.field ? `  [${x.field}]` : ''}`); },
  miss(args, o) { if (!args.length) throw new Error('Say what was missing: miss "<plain words>"'); log('queue.jsonl', { need: args.join(' '), field: o.field }); say('Added to the queue.'); },
  done(args) { const k = flat(args.join(' ')); if (!queue().some((q) => flat(q.need) === k)) throw new Error('That is not in the queue. Copy the text exactly as `queue` shows it.'); log('queue.jsonl', { done: args.join(' ') }); say('Removed from the queue.'); },
  async add(args) {
    if (!args[0]) throw new Error('add needs a pack file: add my-field.json');
    const pack = { repos: [], ...readJson(resolve(args[0])) };
    const bad = problems(pack);
    if (bad.length) throw new Error('The pack has problems:\n  ' + bad.join('\n  '));
    const v = await verify(pack);
    const okT = new Set(v.terms.filter((t) => t.ok).map((t) => t.term));
    const okR = new Set(v.repos.filter((r) => r.ok).map((r) => r.repo));
    v.terms.filter((t) => !t.ok).forEach((t) => say(`left out "${t.term}": ${t.why} (${t.url})`));
    v.repos.filter((r) => !r.ok).forEach((r) => say(`left out ${r.repo}: ${r.why}`));
    pack.terms = pack.terms.filter((t) => okT.has(t.term));
    pack.repos = pack.repos.filter((r) => okR.has(r.repo));
    if (!pack.terms.length && !pack.repos.length) throw new Error('Nothing passed the check, so nothing was added.');
    save(pack);
    say(`Added ${pack.terms.length} words and ${pack.repos.length} repos to ${pack.field}.`);
  },
  forget(args) {
    const w = flat(args.join(' ')); let n = 0;
    for (const f of jsonFiles(file('packs'))) { const p = readJson(f), keep = p.terms.filter((t) => flat(t.term) !== w); if (keep.length < p.terms.length) { n++; save(p, () => ({ ...readJson(f), terms: readJson(f).terms.filter((t) => flat(t.term) !== w) })); say(`Forgot "${args.join(' ')}" in ${p.field}.`); } }
    if (!n) throw new Error(`"${args.join(' ')}" is not one of the words added on this computer. Words that ship with Shop Talk stay.`);
  },
  // Words a chat worked out by itself, checked on the spot. "-" reads them from standard input.
  async learn(args) {
    if (!args[0]) throw new Error('learn needs a file, or - to read standard input: {"field":"physics","terms":[{"term","aka","means","say":[...],"prompt"}]}');
    const sent = JSON.parse(args[0] === '-' ? readFileSync(0, 'utf8') : readFileSync(resolve(args[0]), 'utf8')), all = loadPacks();
    for (const got of Array.isArray(sent) ? sent : [sent]) {
      const slug = flat(got.field || '').replace(/ /g, '-');
      if (!slug || !Array.isArray(got.terms)) throw new Error('Each entry needs "field" and "terms".');
      const have = all.find((p) => [p.field, p.name, ...(p.aka || [])].some((n) => flat(n) === flat(slug)));
      const name = have?.name || got.name || got.field, field = have?.field || slug;
      const pack = { field, name, about: have?.about || got.about || `Words picked up while working on ${name.toLowerCase()}`, sources: {}, terms: [], repos: [] };
      const mine = existsSync(file(`packs/${field}.json`)) ? readJson(file(`packs/${field}.json`)).terms : [], own = (t) => mine.some((x) => flat(x.term) === flat(t.term || ''));
      const isKnown = (t) => !(t.url && own(t)) && have?.terms.find((x) => [x.term, ...(x.aka || [])].some((n) => flat(n) === flat(t.term || '')));
      const ask = got.terms.filter((t) => t.term && t.means && !isKnown(t));
      const found = await findSources(ask, name);
      got.terms.forEach((t) => {
        const n = ask.indexOf(t), p = found[n], maybe = found.maybe[n], note = found.note[n] || '', key = flat(t.term || '').replace(/ /g, '-');
        const known = isKnown(t);
        if (known) return say(`have     ${t.term}: already in ${field} as "${known.term}"`);
        const { url, ...term } = { ...t, source: key }, bad = problems({ ...pack, sources: { [key]: 'x' }, terms: [term] });
        if (bad.length) return say(`left out ${bad.join('; ')}`);
        if (!p && maybe) return say(`unsure   ${t.term}: ${note}${maybe.url}\n         page says: ...${maybe.at.slice(0, 220)}...\n         Is that the same meaning? Then send it again with "url" set to this page.`);
        if (!p) return say(`unproven ${t.term}: ${note} ${found.busy || 'no page found that uses it this way. Say "not checked yet", or send it again with "url" set to a page that uses it'}.`);
        pack.sources[key] = p.url; pack.terms.push(term);
        say(`learned  ${t.term}: ${note && `${note}Found this instead: `}${p.url}${p.at ? `\n         page says: ...${p.at.slice(0, 220)}...` : ''}`);
      });
      if (pack.terms.length) save(pack);
    }
  },
  async verify(args, o) {
    const res = await Promise.all(pickField(loadPacks(), args[0]).map(verify));
    if (o.json) return say(JSON.stringify(res, null, 2));
    let bad = 0;
    for (const r of res) {
      const fails = [...r.terms.filter((t) => !t.ok).map((t) => `  x ${t.term}: ${t.why}\n      ${t.url}`), ...r.repos.filter((x) => !x.ok).map((x) => `  x ${x.repo}: ${x.why}`), ...r.repos.filter((x) => x.ok && x.now !== x.repo).map((x) => `  ~ ${x.repo} is now ${x.now}`)];
      bad += r.terms.filter((t) => !t.ok).length + r.repos.filter((x) => !x.ok).length;
      say(`${r.field}: ${r.terms.filter((t) => t.ok).length}/${r.terms.length} words, ${r.repos.filter((x) => x.ok).length}/${r.repos.length} repos`);
      fails.forEach((f) => say(f));
    }
    if (bad) process.exitCode = 1;
  },
  doctor() {
    const packs = loadPacks(); const bad = packs.flatMap((p) => problems(p).map((x) => `${p.field}: ${x}`));
    say(`Node ${process.versions.node}`); say(`${packs.length} fields, ${packs.reduce((n, p) => n + p.terms.length, 0)} words`); say(`Your own words and queue: ${home()}`);
    if (bad.length) { bad.forEach((b) => say('  x ' + b)); process.exitCode = 1; } else say('Everything is in place.');
  },
};
const HELP = `Shop Talk: the right word for what you mean.

  find "<plain words>"     the trade word. ";" separates needs, "|" separates wordings of one need
       --field <field>  --limit <n>  --json
  show <word>              one word in full
  fields | terms [field] | repos [field]
  used "<word>" ...        note the words you were given, so they are not explained twice
  learned                  words used so far
  miss "<plain words>"     queue something that is not in any field
  queue | done "<text>"    what no chat could find yet
  learn <file | ->         add words this chat worked out, in any field. Finds a page for each one by itself
  forget "<word>"          remove a word that was added on this computer
  add <pack.json>          add words. Each one must appear on its source page to get in
  verify [field]           re-check every word and repo online
  doctor                   check the setup`;

async function main(argv) {
  const o = {}, rest = [];
  for (let i = 0; i < argv.length; i++) { const a = argv[i]; if (a.startsWith('--')) { const k = a.slice(2); o[k] = ['field', 'limit'].includes(k) ? argv[++i] : true; } else rest.push(a); }
  const cmd = rest.shift();
  if (!cmd || !Object.hasOwn(COMMANDS, cmd)) { say(HELP); if (cmd) process.exitCode = 1; return; }
  await COMMANDS[cmd](rest, o);
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main(process.argv.slice(2)).catch((e) => { console.error(e.message); process.exitCode = 1; });
