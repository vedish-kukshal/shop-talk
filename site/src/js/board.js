// The word wall. Drag, wheel, pinch, arrow keys and plus/minus all move the same camera.
(() => {
  const { gsap, ShopTalk: ST } = window, $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, port = $('.view-port'), map = $('.map'), W = 5400, H = 3000, CW = 1800, CH = 1500;
  const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');

  /* ---------- paint the wall ---------- */
  const LOOK = {
    'motion-design': { at: [0, 0], w: '#9FD0DF', d: '#CB3720', e: '#e4603f', img: 'cast/goose1-whole', iw: 330, r: 60, b: 56 },
    'cold-email': { name: 'Cold email', at: [1, 0], w: '#EDB840', d: '#12483F', e: '#1d6757', img: 'cast/swan', iw: 520, r: 40, b: 150 },
    'web-design': { name: 'Web design', at: [2, 0], w: '#0C6458', d: '#D89A2E', e: '#f8dc9c', img: 'cast/wanderer', iw: 620, r: 30, b: -40 },
    'ai-agents': { name: 'AI agents', at: [0, 1], w: '#F2AC94', d: '#6E2136', e: '#94324b', img: 'cast/horse', iw: 480, r: 60, b: 150 },
    'linkedin-content': { name: 'LinkedIn', at: [2, 1], w: '#1F7A99', d: '#0E3450', e: '#14506F', img: 'cast/fish', iw: 430, r: 80, b: 60 },
  };
  const spare = [[0, 0], [1, 0], [2, 0], [0, 1], [2, 1]].filter((a) => !Object.entries(LOOK).some(([f, l]) => ST.packs.some((p) => p.field === f) && l.at.join() === a.join()));
  const all = [], bays = {};
  for (const p of ST.packs) {
    const l = LOOK[p.field] || { ...LOOK['motion-design'], at: spare.shift() }, el = document.createElement('section'); bays[p.field] = l.at;
    el.className = 'bay-b'; el.setAttribute('aria-label', p.name); el.style.cssText = `grid-area:${l.at[1] + 1}/${l.at[0] + 1};--w:${l.w};--d:${l.d};--e:${l.e}`;
    const rack = document.createElement('div'); rack.className = 'rack';
    p.terms.forEach((t) => { const b = document.createElement('button'); b.type = 'button'; b.className = 't'; b.textContent = t.term; const long = Math.max(...t.term.split(/[\s-]/).map((w) => w.length)); b.style.fontSize = `${Math.floor(Math.min(t.term.length > 24 ? 26 : 31, 164 / (0.53 * long)))}px`; b.dataset.i = all.length; all.push({ t, p, el: b }); rack.append(b); });
    const h = document.createElement('h2'); h.textContent = l.name || p.name; const img = new Image(); img.src = `../img/${l.img}.webp`; img.alt = ''; img.draggable = false; img.style.cssText = `width:${l.iw}px;right:${l.r}px;bottom:${l.b}px`;
    el.append(rack, h, img); map.append(el);
  }
  const shop = document.createElement('section'); shop.className = 'bay-b shopbay'; shop.style.cssText = 'grid-area:2/2;--w:#CB3720;--d:#12241E;--e:#6d1a0d';
  shop.innerHTML = `<p>Every word in the shop.</p><img src="../img/cast/tailor-whole.webp" alt="" draggable="false" style="width:660px;left:110px;bottom:330px"><img src="../img/shop/counter.webp" alt="" draggable="false" style="width:1000px;left:-90px;bottom:60px"><ol><li><b>You describe it</b> in your own words, however clumsy.</li><li><b>Shop Talk finds the word</b> that trade uses, and what to ask for.</li><li><b>No word yet?</b> It says so, and the hub chat goes looking.</li><li><b>A real page has to use it.</b> Then it goes on this wall, for every chat.</li></ol>`;
  map.append(shop);

  /* ---------- the camera ---------- */
  const cam = { x: 0, y: 0, k: 1 }, size = () => [port.clientWidth, port.clientHeight];
  const least = () => { const [w, h] = size(); return Math.min(w / W, h / H); };
  const clampCam = (c) => { const [w, h] = size(); c.k = gsap.utils.clamp(least(), 2, c.k); const hold = (v, room) => (room > 0 ? room / 2 : gsap.utils.clamp(room, 0, v)); c.x = hold(c.x, w - W * c.k); c.y = hold(c.y, h - H * c.k); return c; };
  const draw = () => { map.style.transform = `translate(${cam.x}px, ${cam.y}px) scale(${cam.k})`; };
  const move = (to, d = 1.1) => { clampCam(to); gsap.killTweensOf(cam); if (calm) { Object.assign(cam, to); draw(); return; } gsap.to(cam, { ...to, duration: d, ease: 'expo.out', onUpdate: draw }); };
  const zoomAt = (f, px, py, d) => { const k = gsap.utils.clamp(least(), 2, cam.k * f), g = k / cam.k; const to = { k, x: px - (px - cam.x) * g, y: py - (py - cam.y) * g }; if (d) move(to, d); else { gsap.killTweensOf(cam); Object.assign(cam, clampCam(to)); draw(); } };
  const show = (x, y, w, h, d) => { const [pw, ph] = size(), side = !card.hidden && pw > 860 ? 480 : 0, k = gsap.utils.clamp(least(), 1.25, Math.min((pw - side) / w, ph / h)); move({ k, x: (pw - side) / 2 - (x + w / 2) * k, y: ph / 2 - (y + h / 2) * k }, d); };
  const card = $('.card-out');
  const overview = (d) => { const [w, h] = size(), k = least(); move({ k, x: (w - W * k) / 2, y: (h - H * k) / 2 }, d); };
  const bay = (f, d) => { const [c, r] = bays[f]; show(c * CW, r * CH, CW, CH, d); };
  const where = (el) => { const b = el.closest('.bay-b'), r = el.parentElement; return [b.offsetLeft + r.offsetLeft + el.offsetLeft, b.offsetTop + r.offsetTop + el.offsetTop, el.offsetWidth, el.offsetHeight]; };

  // drag with one finger, pinch with two, and let go with some speed
  const fingers = new Map(); let moved = 0, vx = 0, vy = 0, then = 0, gap = 0;
  port.addEventListener('pointerdown', (e) => { if (e.button) return; fingers.set(e.pointerId, [e.clientX, e.clientY]); gsap.killTweensOf(cam); moved = 0; vx = vy = 0; then = e.timeStamp; if (fingers.size === 2) { const [a, b] = [...fingers.values()]; gap = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
  addEventListener('pointermove', (e) => {
    const was = fingers.get(e.pointerId); if (!was) return; const dx = e.clientX - was[0], dy = e.clientY - was[1]; fingers.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.abs(dx) + Math.abs(dy);
    if (fingers.size === 2) { const [a, b] = [...fingers.values()], g = Math.hypot(a[0] - b[0], a[1] - b[1]), r = port.getBoundingClientRect(); zoomAt(g / gap, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top); gap = g; cam.x += dx / 2; cam.y += dy / 2; } else if (moved > 5) { port.classList.add('drag'); cam.x += dx; cam.y += dy; const dt = Math.max(1, e.timeStamp - then); vx = vx * 0.6 + (dx / dt) * 0.4; vy = vy * 0.6 + (dy / dt) * 0.4; }
    then = e.timeStamp; clampCam(cam); draw();
  });
  const up = (e) => { if (!fingers.delete(e.pointerId)) return; port.classList.remove('drag'); if (!fingers.size && !calm && e.timeStamp - then < 60 && moved > 5) move({ k: cam.k, x: cam.x + vx * 320, y: cam.y + vy * 320 }, 1.2); };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  port.addEventListener('wheel', (e) => { e.preventDefault(); const r = port.getBoundingClientRect(), d = e.deltaMode ? e.deltaY * 30 : e.deltaY; if (e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) { cam.x -= e.deltaX || d; clampCam(cam); draw(); } else zoomAt(Math.exp(-d * (e.ctrlKey ? 0.008 : 0.0016)), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  port.addEventListener('keydown', (e) => { const s = 220, K = { ArrowLeft: [s, 0], ArrowRight: [-s, 0], ArrowUp: [0, s], ArrowDown: [0, -s] }[e.key], [w, h] = size(); if (K) { e.preventDefault(); move({ k: cam.k, x: cam.x + K[0], y: cam.y + K[1] }, 0.6); } else if (e.key === '+' || e.key === '=') zoomAt(1.4, w / 2, h / 2, 0.6); else if (e.key === '-') zoomAt(1 / 1.4, w / 2, h / 2, 0.6); });
  $$('.zoom button').forEach((b) => b.addEventListener('click', () => { const [w, h] = size(); if (b.dataset.z === 'all') { quiet(); overview(); } else zoomAt(b.dataset.z === 'in' ? 1.6 : 1 / 1.6, w / 2, h / 2, 0.8); }));
  // Tabbing to a tag brings it into view. The browser's own scrolling would fight the camera.
  port.addEventListener('scroll', () => port.scrollTo(0, 0));
  map.addEventListener('focusin', (e) => { if (e.target.matches('.t:focus-visible')) { const [x, y, w, h] = where(e.target); show(x - 400, y - 250, w + 800, h + 500, 0.7); } });

  /* ---------- take a tag down ---------- */
  let open = null;
  function take(i, fly = true) {
    const { t, p, el } = all[i]; const back = open; if (open) open.el.classList.remove('on'); open = all[i]; el.classList.add('on'); card.hidden = false; card.scrollTop = 0;
    $('.trade', card).textContent = p.name; $('h2', card).textContent = t.term; $('.means', card).textContent = t.means; $('.not', card).textContent = t.not ? `Careful: ${t.not}` : ''; $('.not', card).hidden = !t.not; $('.prompt', card).textContent = `Ask for it like this: “${t.prompt}”`;
    const s = $('.src', card); s.textContent = ''; const url = p.sources[t.source]; if (url) { const a = document.createElement('a'); a.href = url; a.textContent = new URL(url).hostname.replace(/^www\./, ''); s.append('Checked against ', a); }
    history.replaceState(null, '', `#${slug(p.field)}/${slug(t.term)}`);
    if (!calm) gsap.fromTo(card, { y: back ? -30 : -420, rotation: back ? 5 : 12 }, { y: 0, rotation: 0, duration: 1.1, ease: 'elastic.out(1, .55)' });
    if (fly) { const [x, y, w, h] = where(el); show(x - 330, y - 200, w + 660, h + 440, 1.2); }
  }
  const quiet = () => { if (open) { open.el.classList.remove('on'); const el = open.el; open = null; card.hidden = true; history.replaceState(null, '', location.pathname); if (document.activeElement === document.body) el.focus({ preventScroll: true }); } };
  map.addEventListener('click', (e) => { const b = e.target.closest('.t'); if (b && moved <= 5) take(+b.dataset.i, cam.k < 0.55); });
  $('.shut').addEventListener('click', quiet); addEventListener('keydown', (e) => { if (e.key === 'Escape') quiet(); });
  $('.install', card).addEventListener('click', async (e) => { const b = e.currentTarget, text = open.t.prompt; try { await navigator.clipboard.writeText(text); } catch { const a = document.createElement('textarea'); a.value = text; document.body.append(a); a.select(); document.execCommand('copy'); a.remove(); } b.textContent = 'Copied. Paste it to Claude.'; clearTimeout(b.t); b.t = setTimeout(() => { b.textContent = 'Copy what to ask'; }, 1900); });

  /* ---------- the counter: search and trades ---------- */
  const input = $('#s'), found = $('.found'), start = found.textContent, trades = $('.trades');
  const press = (f) => $$('button', trades).forEach((b) => b.setAttribute('aria-pressed', b.dataset.f === f));
  for (const p of ST.packs) { const b = document.createElement('button'); b.type = 'button'; b.dataset.f = p.field; b.textContent = p.name; b.addEventListener('click', () => { quiet(); press(p.field); bay(p.field); }); trades.append(b); }
  press('');
  function look(go) {
    const q = input.value.trim(); $$('.hit', map).forEach((e) => e.classList.remove('hit')); map.classList.toggle('seek', !!q); if (!q) { found.textContent = start; return; }
    const low = q.toLowerCase(), r = ST.find(q, 5), exact = all.filter((a) => a.t.term.toLowerCase().includes(low) || (a.t.aka || []).some((k) => k.toLowerCase().includes(low)));
    const hits = [...new Set([...(r.found ? [] : exact), ...r.hits.map((h) => all.find((a) => a.t === h.term || (a.t.term === h.term.term && a.t.means === h.term.means))), ...exact])].filter(Boolean).slice(0, 6);
    hits.forEach((h) => h.el.classList.add('hit'));
    if (!hits.length) { map.classList.remove('seek'); found.textContent = 'No word for that yet. In Claude Code, the hub chat would go and find it.'; return; }
    const sure = r.found || exact.length; found.textContent = `${sure ? 'It is called' : 'Best guess:'} ${hits[0].t.term}${hits.length > 1 ? `. Also lit: ${hits.slice(1).map((h) => h.t.term).join(', ')}.` : '.'}`;
    if (go) { press(''); take(+hits[0].el.dataset.i); }
  }
  let wait; input.addEventListener('input', () => { clearTimeout(wait); wait = setTimeout(() => look(false), 160); });
  $('.desk').addEventListener('submit', (e) => { e.preventDefault(); look(true); });

  /* ---------- opening ---------- */
  Object.assign(cam, { k: least() * 2.2 }); { const [w, h] = size(); cam.x = w / 2 - 2700 * cam.k; cam.y = h / 2 - 2250 * cam.k; } clampCam(cam); draw();
  const link = () => { const want = decodeURIComponent(location.hash.slice(1)); return all.findIndex((a) => `${slug(a.p.field)}/${slug(a.t.term)}` === want); };
  const first = () => { const i = link(); if (i >= 0) take(i); else if (innerWidth < 860) show(CW, CH, CW, CH, 0.01); else overview(1.8); };
  document.fonts.ready.then(first); addEventListener('hashchange', () => { const i = link(); if (i >= 0) take(i); });
  addEventListener('resize', () => { clampCam(cam); draw(); });
})();
