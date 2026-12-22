(() => {
  const ST = window.ShopTalk, { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hover = matchMedia('(hover: hover)').matches;
  const small = () => matchMedia('(max-aspect-ratio: 1/1) and (max-width: 860px)').matches;
  root.classList.add('js'); root.classList.toggle('calm', calm);
  gsap.defaults({ ease: 'expo.out', duration: 0.9 });
  const U = () => small() ? Math.min(innerWidth / 62, innerHeight / 140) : Math.min(innerWidth / 160, innerHeight / 100);
  const u = (n) => () => n * U();
  const term = (name, field) => ST.packs.filter((p) => !field || p.field === field).flatMap((p) => p.terms).find((t) => t.term === name);
  window.ShopRooms.build();

  /* ---------- copy ---------- */
  async function copy(text, btn) {
    try { await navigator.clipboard.writeText(text); } catch {
      const t = document.createElement('textarea'); t.value = text; document.body.append(t); t.select(); document.execCommand('copy'); t.remove();
    }
    const was = btn.dataset.was || (btn.dataset.was = btn.textContent); btn.textContent = 'Copied. Paste it to Claude.';
    clearTimeout(btn.t); btn.t = setTimeout(() => { btn.textContent = was; }, 1900);
  }
  for (const [room, name, field] of [['.motion', 'stagger'], ['.void', 'white space'], ['.mail', 'deliverability'], ['.ai', 'hallucination'], ['.sea', 'hook', 'linkedin-content']]) {
    const t = term(name, field), k = $(`${room} .know`);
    $('.means', k).textContent = t.means; $('.prompt', k).textContent = `Say this instead: “${t.prompt}”`;
    $('.copy', k).addEventListener('click', (e) => copy(t.prompt, e.currentTarget));
  }

  /* ---------- 1. the shop ---------- */
  const shop = $('.shop'), tag = $('.tag'), said = $('.said'), input = $('#q');
  const arm = $('.pablo .arm'), pHead = $('.pablo .head'), tHead = $('.tailor .head'), swan = $('.shop .swan');
  let prompt = '', turn = 0, wave = 0;

  // The customer mimes. The harder you type, the harder they wave.
  let waving = null;
  function mime(size = 1) {
    if (calm) return; wave = Math.min(1.5, wave + 0.35 * size);
    if (waving) return;
    waving = gsap.timeline({ onComplete: () => { waving = null; wave *= 0.45; if (wave > 0.2) mime(0); else { wave = 0; gsap.to([arm, pHead], { rotation: 0, duration: 0.9 }); } } })
      .to(arm, { rotation: () => 24 * wave, duration: 0.2, ease: 'sine.inOut' }).to(arm, { rotation: () => -9 * wave, duration: 0.24, ease: 'sine.inOut' })
      .to(pHead, { rotation: () => gsap.utils.random(-4, 4), duration: 0.3, ease: 'sine.inOut' }, 0);
  }
  const nod = () => calm || gsap.timeline().to(tHead, { rotation: 3.2, y: 4, duration: 0.16, ease: 'sine.out', repeat: 3, yoyo: true });

  function fit(w) { // long words get smaller type so they stay inside the tag
    const el = $('.word', tag); el.textContent = w; el.style.fontSize = '';
    const long = Math.max(...w.split(/[\s-]/).map((x) => x.length)); const size = Math.min(7, 50 / long, w.length > 30 ? 3.5 : w.length > 18 ? 4.6 : 7); if (size < 7) el.style.fontSize = `calc(${size.toFixed(2)} * var(--u))`;
  }
  function answer(q, hit, first, sure = true) {
    const id = ++turn; said.textContent = `“${q}”`;
    const show = () => {
      if (id !== turn) return;
      if (hit) { fit(hit.term.term); $('.means', tag).textContent = (sure ? '' : 'My best guess. ') + hit.term.means; prompt = hit.term.prompt; $('.copy', tag).hidden = false; }
      else { fit('No word yet'); $('.means', tag).textContent = 'Nobody here knows that one. It goes on the list, and your hub chat goes and finds it.'; $('.copy', tag).hidden = true; }
      if (calm) { gsap.set(tag, { autoAlpha: 1, rotation: -3 }); return; }
      nod();
      gsap.fromTo(tag, { autoAlpha: 1, y: u(30), rotation: 16, scale: 0.6 }, { y: 0, rotation: -3, scale: 1, duration: 1.1, ease: 'back.out(1.5)' });
      if (!hit) gsap.timeline().set(swan, { visibility: 'visible' }).fromTo(swan, { y: u(36), rotation: 10 }, { y: 0, rotation: -5, duration: 0.7, ease: 'back.out(1.6)' })
        .to(swan, { rotation: 5, duration: 0.11, repeat: 7, yoyo: true, ease: 'sine.inOut' }).to(swan, { y: u(38), duration: 0.6, ease: 'power3.in' }, '+=.5').set(swan, { visibility: 'hidden' });
    };
    if (calm) return show();
    gsap.killTweensOf(tag);
    if (!first) gsap.to(tag, { y: u(34), rotation: -14, duration: 0.3, ease: 'power3.in', onComplete: show }); else show();
    gsap.fromTo(said, { autoAlpha: 0, x: u(-6) }, { autoAlpha: 1, x: 0, duration: 0.8 }); mime(2);
  }
  const ask = (q) => { q = q.trim().slice(0, 120); if (!q) { input.focus(); said.textContent = '“You know. The thingy.”'; mime(2); return; } const r = ST.find(q); answer(q, r.hits[0] || null, false, r.found); };
  $('.ask').addEventListener('submit', (e) => { e.preventDefault(); ask(input.value); });
  $$('.tries button').forEach((b) => b.addEventListener('click', () => { input.value = b.textContent; ask(b.textContent); }));
  input.addEventListener('input', () => mime(1));
  $('.copy', tag).addEventListener('click', (e) => copy(prompt, e.currentTarget));

  // The bell: a real ring, and a word nobody asked for.
  let audio = null;
  const ring = () => {
    try {
      audio ||= new AudioContext(); const t = audio.currentTime;
      for (const [f, g, d] of [[2093, 0.13, 1.7], [4310, 0.05, 1.1], [6210, 0.025, 0.6]]) { const o = audio.createOscillator(), v = audio.createGain(); o.frequency.value = f; v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(v).connect(audio.destination); o.start(t); o.stop(t + d); }
    } catch { /* no sound, no problem */ }
  };
  $('.bell').addEventListener('click', () => {
    ring();
    if (!calm) gsap.timeline().to('.bell', { scaleY: 0.9, duration: 0.06, ease: 'none' }).to('.bell', { scaleY: 1, rotation: 5, duration: 0.05 }).to('.bell', { rotation: 0, duration: 0.9, ease: 'elastic.out(1.4, .2)' });
    const all = ST.packs.flatMap((p) => p.terms), t = all[Math.floor(Math.random() * all.length)]; input.value = ''; answer(t.say[0], { term: t });
  });

  // Everyone in the shop watches your pointer.
  if (hover && !calm) {
    const look = [[pHead, -5, 3], [tHead, 4, 3]].map(([el, r, y]) => ({ r: gsap.quickTo(el, 'rotation', { duration: 1, ease: 'power3' }), y: gsap.quickTo(el, 'y', { duration: 1, ease: 'power3' }), a: r, b: y }));
    const depth = [['.tailor', 4], ['.shop h1', 9], ['.pablo', -12]].flatMap(([s, d]) => $$(s).map((el) => [gsap.quickTo(el, 'x', { duration: 1.2, ease: 'power3' }), d]));
    addEventListener('pointermove', (e) => {
      if (document.body.dataset.room !== 'shop' || !root.classList.contains('ready')) return;
      const x = e.clientX / innerWidth * 2 - 1, y = e.clientY / innerHeight * 2 - 1;
      if (!waving) look[0].r(x * look[0].a); look[1].r(x * look[1].a); look.forEach((l) => l.y(y * l.b)); if (scrollY < innerHeight * 0.3) depth.forEach(([to, d]) => to(-x * d));
    }, { passive: true });
  }

  /* ---------- 2. seven geese ---------- */
  const word = 'stagger', letters = $('.letters'), flock = $('.geese');
  letters.innerHTML = [...word].map((c) => `<span aria-hidden="true">${c}</span>`).join('');
  const geese = [...word].map((_, i) => {
    const n = i % 2 ? 2 : 1, g = document.createElement('div'); g.className = `goose ${n === 2 ? 'two' : 'one'}`;
    g.innerHTML = '<div>' + ['l1', 'l2', 'body'].map((p) => `<img src="img/cast/goose${n}-${p}.webp" alt="" width="540" height="412">`).join('') + '</div>'; flock.append(g);
    return { el: g, body: g.firstChild, legs: [g.firstChild.children[0], g.firstChild.children[1]], last: 0 };
  });
  const spot = (i) => () => { // stand each goose over its own letter
    const L = letters.children[i]; return L.offsetLeft + L.offsetWidth / 2 - geese[i].el.offsetWidth / 2;
  };
  function walk() { // legs follow the distance covered, so they never slide
    const step = U() * 2.1;
    for (const g of geese) { const x = gsap.getProperty(g.el, 'x'); if (x === g.last) continue; const moving = Math.min(1, Math.abs(x - g.last) / (U() * 0.12)); g.last = x; const s = Math.sin(x / step); g.legs[0].style.transform = `rotate(${s * 17 * moving}deg)`; g.legs[1].style.transform = `rotate(${-s * 17 * moving}deg)`; g.body.style.translate = `0 ${-Math.abs(s) * U() * 0.5 * moving}px`; }
  }
  // Poke a goose and it hops.
  if (!calm) geese.forEach((g, i) => { letters.children[i].addEventListener('pointerenter', () => { if (hover) gsap.fromTo(g.body.children[2], { rotation: -7 }, { rotation: 0, duration: 1, ease: 'elastic.out(1.3, .3)' }); }); });

  /* ---------- 3. a very full lift ---------- */
  // width, left and bottom are percentages of the doorway. Order is back to front.
  const CROWD = [['actor', 31, 3, 0], ['hush', 56, 26, -21], ['fifer', 32, 68, 2], ['yawn', 62, 46, -23], ['merry', 62, -9, -23], ['courbet', 62, 21, -19]];
  for (const c of $$('.crowd')) c.innerHTML = CROWD.map(([n, w, l, b]) => `<img src="img/cast/${n}.webp" alt="" style="width:${w}%;left:${l}%;bottom:${b}%">`).join('');
  const crowd = $$('.crowd.in img'), outs = $$('.crowd.out img');

  /* ---------- scroll ---------- */
  const AT = { mail: 14.4, ai: 19.7, sea: 24.4 }, END = 29.9;
  const ROOMS = [['shop', 0.95], ['motion', 7.55], ['web', 12.4], ['void', 14.9], ['mail', 20.2], ['ai', 24.9], ['sea', 99]];
  const setRoom = (t) => { const r = ROOMS.find((x) => t < x[1])[0]; if (document.body.dataset.room !== r) document.body.dataset.room = r; };

  function stage() {
    const p = small(), gate = $('.gate'), lift = $('.lift'), motion = $('.motion'), web = $('.web'), doors = $$('.doors img');
    const far = () => Math.hypot(innerWidth, innerHeight) / 2 + 20;
    const zoom = () => { const d = $('.doors'); return 1.03 * Math.max(innerWidth / d.offsetWidth, innerHeight / d.offsetHeight); };
    const liftTop = () => innerHeight - parseFloat(getComputedStyle(lift).bottom) - lift.offsetHeight;
    const rise = () => innerHeight / 2 - (liftTop() + lift.offsetHeight * 0.638);
    const tl = gsap.timeline({ defaults: { ease: 'none' }, onUpdate: walk, scrollTrigger: { trigger: '.track', start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true, onUpdate: (s) => setRoom(s.progress * END) } });
    // Every entrance names both ends, so a resize halfway through never leaves anything half shown.
    const REST = { x: 0, y: 0, rotation: 0, scale: 1, autoAlpha: 1 };
    const enter = (el, from, how, at) => tl.fromTo(el, from, { ...Object.fromEntries(Object.keys(from).map((k) => [k, REST[k]])), ...how }, at);

    // Out through the hole in the tag. The brass ring and the next room both follow the real hole.
    const set = $('.shop .set'), S = 12;
    const hole = () => [set.offsetLeft + tag.offsetLeft + tag.offsetWidth / 2, set.offsetTop + tag.offsetTop + U() * 4.4];
    const mid = () => [innerWidth / 2, $('.stage').offsetHeight / 2];
    const circle = (r, at) => `circle(${r}px at ${at[0]}px ${at[1]}px)`;
    tl.set(set, { transformOrigin: () => `${tag.offsetLeft + tag.offsetWidth / 2}px ${tag.offsetTop + U() * 4.4}px` }, 0)
      .set([gate, motion], { visibility: 'visible' }, 0.3).set(tag, { filter: 'none' }, 0.5)
      .fromTo(set, { scale: 1, x: 0, y: 0 }, { scale: S, x: () => mid()[0] - hole()[0], y: () => mid()[1] - hole()[1], duration: 0.8, ease: 'power3.in' }, 0.3)
      .fromTo(gate, { '--r': u(1), '--x': () => `${hole()[0]}px`, '--y': () => `${hole()[1]}px` }, { '--r': () => `${U() * S}px`, '--x': () => `${mid()[0]}px`, '--y': () => `${mid()[1]}px`, duration: 0.8, ease: 'power3.in' }, 0.3)
      .fromTo(motion, { clipPath: () => circle(U(), hole()) }, { clipPath: () => circle(U() * S, mid()), duration: 0.8, ease: 'power3.in' }, 0.3)
      .to(gate, { '--r': () => `${far()}px`, duration: 0.5 }, 1.1).to(motion, { clipPath: () => circle(far(), mid()), duration: 0.5 }, 1.1)
      .set([gate, set], { visibility: 'hidden' }, 1.61);

    // All at once, and it goes badly: geese and letters land in one heap.
    const pile = p
      ? [[6, 0, -8], [17, 1, 20], [2, 6, -26], [27, 0, 32], [14, 9, 7], [33, 5, -14], [22, 11, 52]]
      : [[58, 0, -8], [74, 2, 22], [47, 4, -26], [92, 0, 34], [66, 13, 7], [100, 9, -14], [82, 15, 56]];
    const heap = [[34, -7, -28], [26, 6, 38], [12, -5, -64], [-4, 9, 17], [-10, -9, -35], [-22, 5, 71], [-33, -3, -19]];
    const off = p ? 66 : 172, k = p ? 0.42 : 1;
    enter('.motion .quote', { y: u(9), autoAlpha: 0 }, { duration: 0.4, ease: 'power3.out' }, 1.35);
    geese.forEach((g, i) => {
      const [x, y, r] = pile[i], [lx, ly, lr] = heap[i], L = letters.children[i];
      tl.fromTo(g.el, { x: u(off + i * 2), y: 0, rotation: 0 }, { x: u(x), duration: 0.62, ease: 'power1.in' }, 1.75 + i * 0.012)
        .to(g.el, { y: u(-y), rotation: r, duration: 0.16, ease: 'power2.out' }, 2.3)
        .to(g.el, { x: u(off + i * 2), y: 0, rotation: 0, duration: 0.5, ease: 'power2.in' }, 2.95)
        .fromTo(L, { x: u(lx * k), y: u(p ? 34 : 50), rotation: lr }, { y: u(ly * k), duration: 0.3, ease: 'back.out(1.4)' }, 2.12 + i * 0.01)
        .to(L, { y: u(p ? 34 : 50), duration: 0.35, ease: 'power2.in' }, 3);
    });
    tl.fromTo('.motion .swan', { x: 0, rotation: 0 }, { x: u(p ? -42 : -68), duration: 0.6, ease: 'power2.out' }, 1.95).to('.motion .swan', { rotation: -9, duration: 0.09, repeat: 5, yoyo: true }, 2.4).to('.motion .swan', { x: 0, duration: 0.45, ease: 'power2.in' }, 2.95);
    enter('.motion .verdict', { autoAlpha: 0, x: u(-5) }, { duration: 0.18, ease: 'power3.out' }, 2.42);
    tl.to('.motion .verdict', { autoAlpha: 0, duration: 0.15 }, 2.95);

    // One at a time.
    geese.forEach((g, i) => {
      const at = 3.4 + i * 0.3;
      tl.fromTo(g.el, { x: u(off) }, { x: spot(i), duration: 1.05, ease: 'sine.out', immediateRender: false }, at)
        .fromTo(letters.children[i], { x: 0, y: u(p ? 34 : 50), rotation: i % 2 ? 9 : -9 }, { y: 0, rotation: 0, duration: 0.42, ease: 'back.out(1.7)', immediateRender: false }, at + 0.62);
    });
    $$('.motion .know > *').forEach((el, i) => enter(el, { y: u(7), autoAlpha: 0 }, { duration: 0.35, ease: 'power3.out' }, 5.65 + i * 0.09));

    // The doors close on them, and we pull back to see it was a lift.
    tl.set(lift, { scale: zoom, y: rise }, 0).set(web, { visibility: 'visible' }, 7.2)
      .fromTo(doors[0], { xPercent: -102 }, { xPercent: 0, duration: 0.55, ease: 'power2.inOut' }, 7.25).fromTo(doors[1], { xPercent: 102 }, { xPercent: 0, duration: 0.55, ease: 'power2.inOut' }, 7.25)
      .set(['.web .wall', '.web .ledge', '.web .set', '.cabin', '.crowd'], { visibility: 'visible' }, 7.86).set(motion, { visibility: 'hidden' }, 7.87)
      .to(lift, { scale: 1, y: 0, duration: 0.8, ease: 'power2.inOut' }, 7.9)
      .fromTo('.hand', { rotation: -66 }, { rotation: 66, duration: 0.8, ease: 'power1.inOut' }, 8.15);
    enter('.web .quote', { y: u(8), autoAlpha: 0 }, { duration: 0.35, ease: 'power3.out' }, 8.6);
    tl.to(doors[0], { xPercent: -101, duration: 0.5, ease: 'power2.inOut' }, 8.95).to(doors[1], { xPercent: 101, duration: 0.5, ease: 'power2.inOut' }, 8.95);
    enter(crowd, { scale: 0.93 }, { duration: 0.3, ease: 'back.out(3)', stagger: 0.02 }, 9.2);
    tl.to(crowd, { rotation: (i) => (i % 2 ? 2.2 : -2.2), duration: 0.14, repeat: 5, yoyo: true, ease: 'sine.inOut' }, 9.55);
    enter('.web .verdict', { autoAlpha: 0, x: u(5) }, { duration: 0.2, ease: 'power3.out' }, 10.4);
    // They step towards you and out of the picture, nearest first.
    [...outs].reverse().forEach((c, i) => tl.set(c, { visibility: 'visible' }, 10.45 + i * 0.2).set(crowd[outs.length - 1 - i], { visibility: 'hidden' }, 10.45 + i * 0.2).to(c, { x: () => (i % 2 ? 1 : -1) * innerWidth * (p ? 1.25 : 0.86), y: u(p ? 14 : 26), scale: 1.75, rotation: (i % 2 ? 9 : -9), duration: 0.62, ease: 'power2.in' }, 10.45 + i * 0.2));

    // And then there is room to breathe.
    const doorway = () => { const w = lift.offsetWidth, h = lift.offsetHeight, x = innerWidth / 2 - w / 2 + w * 0.132, t = liftTop() + h * 0.305; return `inset(${t}px ${x}px ${innerHeight - t - h * 0.667}px ${x}px)`; };
    tl.set('.void', { visibility: 'visible' }, 11.95)
      .fromTo('.void', { clipPath: doorway }, { clipPath: 'inset(0px 0px 0px 0px)', duration: 0.75, ease: 'power2.inOut' }, 11.95)
      .to(lift, { scale: zoom, y: rise, duration: 0.75, ease: 'power2.inOut' }, 11.95);
    enter('.wanderer', { y: u(26), scale: 0.86 }, { duration: 0.95, ease: 'power2.out' }, 11.95);
    enter('.void h2 span:first-child', { x: u(p ? 0 : 21), autoAlpha: 0 }, { duration: 0.8, ease: 'power3.out' }, 12.5);
    enter('.void h2 span:last-child', { x: u(p ? 0 : -21), autoAlpha: 0 }, { duration: 0.8, ease: 'power3.out' }, 12.5);
    $$('.void .know > *').forEach((el, i) => enter(el, { y: u(6), autoAlpha: 0 }, { duration: 0.4, ease: 'power3.out' }, 13.1 + i * 0.1));
    window.ShopRooms.scenes({ tl, p, u, U, enter, AT });
    tl.to({}, { duration: 0.01 }, END - 0.01);
  }

  // Pull the shutter down, change the room behind it, and open up again.
  let busy = false;
  function go(hash) {
    const el = hash === '#top' ? null : $(hash), y = () => el ? el.getBoundingClientRect().top + scrollY + 2 : 0;
    const land = () => { scrollTo({ top: y(), behavior: 'instant' }); history.replaceState(null, '', hash === '#top' ? location.pathname : hash); const h = el && $('h2', el); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } };
    if (calm || Math.abs(y() - scrollY) < innerHeight * 0.3) { land(); return; }
    if (busy) return; busy = true; root.classList.remove('ready');
    gsap.timeline({ onComplete: () => { root.classList.add('ready'); busy = false; } }).set('.card', { autoAlpha: 0 }).fromTo('.shutter', { autoAlpha: 1, yPercent: -101 }, { yPercent: 0, duration: 0.5, ease: 'power3.in' })
      .add(() => { land(); ScrollTrigger.update(); }).to('.shutter', { yPercent: -101, duration: 0.8, ease: 'power3.inOut' }, '+=.45');
  }
  $$('.sign, nav a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); go(a.getAttribute('href')); }));
  function ways() { for (const a of $$('nav a[href^="#"]')) ScrollTrigger.create({ trigger: a.getAttribute('href'), start: 'top 50%', end: 'bottom 50%', onToggle: (s) => a.toggleAttribute('aria-current', s.isActive) }); }
  const line = 'Install the Shop Talk skill for me from https://github.com/vedish-kukshal/shop-talk. Read its .claude/commands/setup.md and follow it.';
  $('.install').addEventListener('click', (e) => copy(line, e.currentTarget));

  /* ---------- the sign swings when you scroll fast ---------- */
  if (!calm) { let v = 0; ScrollTrigger.create({ onUpdate: (s) => { const n = gsap.utils.clamp(-13, 13, s.getVelocity() / -260); if (Math.abs(n) < Math.abs(v)) return; v = n; gsap.to('.sign, nav', { rotation: (i) => n * (i ? 0.3 : 1), duration: 0.25, ease: 'power2.out', overwrite: true, onComplete: () => { v = 0; gsap.to('.sign, nav', { rotation: 0, duration: 2.4, ease: 'elastic.out(1.2, .22)' }); } }); } }); }

  /* ---------- opening time ---------- */
  const first = 'the boxes should show up one at a time', hit = ST.find(first).hits[0];
  document.fonts.ready.then(() => {
    setRoom(0);
    if (calm) {
      root.classList.add('ready'); answer(first, hit); const place = () => geese.forEach((g, i) => gsap.set(g.el, { x: spot(i)() })); place(); addEventListener('resize', place); window.ShopRooms.below({ calm, small, u, U, ring });
      return;
    }
    stage(); window.ShopRooms.below({ calm, small, u, U, ring }); ways(); addEventListener('load', () => ScrollTrigger.refresh());
    const seen = scrollY > innerHeight * 0.4; const go = gsap.timeline({ onComplete: () => root.classList.add('ready') });
    if (seen) { gsap.set('.shutter', { autoAlpha: 0 }); answer(first, hit, true); return; }
    go.to('.card span:first-child', { rotationX: -180, duration: 0.55, ease: 'power2.inOut' }, 0.35).fromTo('.card span:last-child', { rotationX: 180 }, { rotationX: 0, duration: 0.55, ease: 'power2.inOut' }, 0.35)
      .to('.shutter', { yPercent: -101, duration: 0.95, ease: 'power3.inOut' }, 1.05)
      .from('.shop h1 span', { y: u(26), rotation: 4, duration: 1.1, stagger: 0.12 }, 1.35)
      .from('.what', { y: u(6), autoAlpha: 0, duration: 1 }, 1.6)
      .from('.pablo', { x: u(-46), duration: 1.1 }, 1.4).from('.sign', { rotation: 26, duration: 2.6, ease: 'elastic.out(1.1, .25)' }, 1.6)
      .add(() => answer(first, hit, true), 2.1);
  });
})();
