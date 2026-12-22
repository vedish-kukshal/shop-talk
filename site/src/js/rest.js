// The email, AI and LinkedIn scenes, and everything below the stage. site.js calls these.
(() => {
  const { gsap, ScrollTrigger, ShopTalk: ST } = window;
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const LETTER = '<i class="l"></i><i class="r"></i><i class="b"></i><i class="s"></i><i class="t"></i><img src="img/shop/seal.webp" alt=""><b>Spam</b>';

  /* ---------- things the scenes need on the page ---------- */
  function build() {
    $('.huge').innerHTML = LETTER;
    $('.post').innerHTML = Array.from({ length: 7 }, () => `<div class="letter">${LETTER}</div>`).join('');
    $$('.mail .part').forEach((el) => { el.innerHTML = [...el.textContent].map((c) => `<span aria-hidden="true">${c}</span>`).join(''); });
    // This word arrives with one l too many, like the leg.
    $('#w4').innerHTML = [['hall', 'uci'], ['nation']].map((part) => `<span class="part">${part.map((s, i) => [...s].map((c) => `<span aria-hidden="true">${c}</span>`).join('') + (part.length === 2 && i === 0 ? '<span class="extra" aria-hidden="true">l</span>' : '')).join('')}</span>`).join('');
    $('#w5').innerHTML = [...'hook'].map((c) => `<span aria-hidden="true">${c}</span>`).join('');
    const FISH = [[30, 0], [22, -28], [26, 10], [17, -52], [20, 165], [24, -14], [15, 190]];
    $('.shoal').innerHTML = FISH.map(([w, hue], i) => `<div class="fish" style="--w:${w};--i:${i}"><span><img src="img/cast/fish.webp" alt="" style="filter:hue-rotate(${hue}deg)"></span></div>`).join('');
  }

  /* ---------- scenes ---------- */
  function scenes({ tl, p, u, U, enter, show, AT }) {
    const stageH = () => $('.stage').offsetHeight, W = () => innerWidth;
    let t = AT.mail;

    // The page we just saw folds itself into an envelope.
    const huge = $('.huge'), part = (c) => $(`.${c}`, huge), hSeal = $('img', huge), post = $$('.post .letter'), guard = $('.mail .swan');
    const L = p ? [13, 8.6] : [17, 11.2], slot = p ? [45.5, 60.6] : [131, 56.4], hit = p ? [30, 58] : [92, 56];
    tl.set(['.mail', huge], { visibility: 'visible' }, t)
      .fromTo(part('l'), { scaleX: 0 }, { scaleX: 1, duration: 0.4, ease: 'power2.inOut' }, t).fromTo(part('r'), { scaleX: 0 }, { scaleX: 1, duration: 0.4, ease: 'power2.inOut' }, t + 0.05)
      .fromTo(part('b'), { scaleY: 0 }, { scaleY: 1, duration: 0.4, ease: 'power2.inOut' }, t + 0.25).fromTo([part('s'), part('t')], { scaleY: 0 }, { scaleY: 1, duration: 0.4, ease: 'power2.inOut' }, t + 0.5)
      .fromTo(hSeal, { autoAlpha: 0, scale: 2.6 }, { autoAlpha: 1, scale: 1, duration: 0.14, ease: 'power3.in' }, t + 0.88)
      .set(['.mail .wall', '.mail .ledge', '.mail .set'], { visibility: 'visible' }, t + 0.95).set(['.web', '.web .wall', '.web .ledge', '.web .set', '.cabin', '.crowd', '.crowd.out img', '.void'], { visibility: 'hidden' }, t + 0.96).set(huge, { className: 'letter huge full' }, t + 0.95)
      .fromTo(huge, { top: 0, left: 0, right: 0, bottom: 0 }, { top: () => stageH() / 2 - U() * 11, bottom: () => stageH() / 2 - U() * 11, left: () => W() / 2 - U() * 17, right: () => W() / 2 - U() * 17, duration: 0.6, ease: 'power3.inOut' }, t + 1.1)
      .to(huge, { rotation: -6, duration: 0.3 }, t + 1.45);
    enter('.mail .quote', { y: u(8), autoAlpha: 0 }, { duration: 0.35, ease: 'power3.out' }, t + 1.35);
    const gone = () => W() / 2 + U() * 16, left = () => -(W() / 2 - U() * (p ? 31 : 80)) - U() * 20; // just past either edge, however wide the window is
    tl.fromTo(guard, { x: gone, rotation: 6 }, { x: 0, rotation: 0, duration: 0.45, ease: 'back.out(1.3)' }, t + 1.3)
      .to(guard, { rotation: -7, duration: 0.1, repeat: 13, yoyo: true, ease: 'sine.inOut' }, t + 1.8);

    // Every letter that comes near the door gets knocked down.
    const PILE = p ? [[4, 1, -14], [14, 0, 9], [9, 7, 24], [23, 1, -21], [19, 8, 4], [1, 9, -32]] : [[9, 1, -13], [28, 0, 8], [18, 9, 23], [50, 1, -20], [40, 9, 5], [66, 2, 30]], floor = p ? 42 : 30.4;
    const from = () => [W() / 2 / U() - ((W() - U() * (p ? 62 : 160)) / 2) / U() - L[0] / 2, stageH() / 2 / U() - L[1] / 2];
    post.slice(0, 6).forEach((el, i) => {
      const at = t + 1.72 + i * 0.26, [x, y, r] = PILE[i];
      tl.fromTo(el, i ? { x: left, y: u(-(floor + 12 + (i % 3) * 6)), rotation: -12, scale: 1 } : { x: () => from()[0] * U(), y: () => -from()[1] * U(), rotation: -6, scale: () => 34 / L[0] }, { x: u(hit[0]), y: u(-hit[1]), rotation: 8, scale: 1, duration: 0.3, ease: 'power1.in' }, at)
        .to(el, { x: u(x), duration: 0.42, ease: 'power2.out' }, at + 0.3).to(el, { y: u(-(floor + y)), duration: 0.42, ease: 'bounce.out' }, at + 0.3).to(el, { rotation: r, duration: 0.3, ease: 'power2.out' }, at + 0.3)
        .set($('b', el), { visibility: 'inherit' }, at + 0.31);
      if (!i) tl.set(el, { visibility: 'hidden' }, 0).set(el, { visibility: 'inherit' }, at).set(huge, { visibility: 'hidden' }, at + 0.001);
    });
    enter('.mail .verdict', { x: u(-5), autoAlpha: 0 }, { duration: 0.2, ease: 'power3.out' }, t + 2.3);
    tl.to('.mail .verdict', { autoAlpha: 0, duration: 0.15 }, t + 3.55).to(guard, { x: gone, rotation: 4, duration: 0.45, ease: 'power2.in' }, t + 3.5);
    // One arrives that the door knows. The word follows it in.
    const good = post[6];
    tl.fromTo(good, { x: left, y: u(-(floor + (p ? 20 : 20))), rotation: -10, scale: 1.15 }, { x: u(slot[0] - L[0] / 2), y: u(-(slot[1] - L[1] / 2)), rotation: 0, scale: 0.86, duration: 0.8, ease: 'power1.inOut' }, t + 3.85)
      .to(good, { scaleY: 0.05, scaleX: 0.7, duration: 0.14, ease: 'power2.in' }, t + 4.65).to(good, { autoAlpha: 0, duration: 0.02 }, t + 4.79)
      .to('.mail .front', { rotation: 0.7, duration: 0.05, repeat: 3, yoyo: true }, t + 4.72);
    $$('.mail .letters .part > span').forEach((el, i) => tl.fromTo(el, { y: u(p ? 42 : 34), rotation: i % 2 ? 8 : -8 }, { y: 0, rotation: 0, duration: 0.4, ease: 'back.out(1.6)' }, t + 3.95 + i * 0.055));
    $$('.mail .know > *').forEach((el, i) => enter(el, { y: u(6), autoAlpha: 0 }, { duration: 0.35, ease: 'power3.out' }, t + 4.7 + i * 0.09));

    // The horse brings its own wall with it.
    t = AT.ai;
    const horse = $('.horse'), fifth = $('.fifth'), nums = $$('.horse b'), extra = $('.extra');
    tl.set('.ai', { visibility: 'visible' }, t).fromTo(['.ai .wall', '.ai .ledge'], { clipPath: 'inset(-10px 100% 0px 0px)' }, { clipPath: 'inset(-10px 0% 0px 0px)', duration: 0.85, ease: 'power1.inOut' }, t)
      .fromTo(horse, { x: () => -W() / 2 - U() * 12 }, { x: 0, duration: 1, ease: 'power2.out' }, t).fromTo(horse, { y: 0, rotation: 0 }, { y: u(-3.4), rotation: -5, duration: 0.125, repeat: 7, yoyo: true, ease: 'sine.inOut' }, t)
      .set(['.mail', '.mail .wall', '.mail .ledge', '.mail .set'], { visibility: 'hidden' }, t + 0.9);
    enter('.ai .quote', { y: u(8), autoAlpha: 0 }, { duration: 0.35, ease: 'power3.out' }, t + 0.8);
    nums.forEach((n, i) => tl.fromTo(n, { scale: 0, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.2, ease: 'back.out(2.6)' }, t + 1.25 + i * 0.17 + (i === 4 ? 0.2 : 0)));
    enter('.ai .verdict', { y: u(5), autoAlpha: 0 }, { duration: 0.25, ease: 'power3.out' }, t + 2.3);
    $$('#w4 .part > span').forEach((el, i) => tl.fromTo(el, { y: u(p ? 44 : 34) }, { y: 0, duration: 0.4, ease: 'back.out(1.5)' }, t + 2.55 + (i * 7 % 14) * 0.04));
    // Ask it where that came from, and the made-up parts fall off.
    tl.to('.ai .verdict', { autoAlpha: 0, duration: 0.15 }, t + 3.45)
      .to(fifth, { rotation: 38, duration: 0.2, ease: 'power2.in' }, t + 3.5).to([fifth, nums[4]], { y: u(p ? 90 : 95), duration: 0.45, ease: 'power2.in' }, t + 3.66).to(fifth, { rotation: 150, duration: 0.45 }, t + 3.7)
      .to(extra, { y: u(p ? 44 : 40), rotation: 50, duration: 0.42, ease: 'power2.in' }, t + 3.72).fromTo(extra, { marginRight: 0 }, { marginRight: () => -extra.offsetWidth, duration: 0.3, ease: 'power2.inOut' }, t + 4.05)
      .to(nums.slice(0, 4), { scale: 0, duration: 0.2, stagger: 0.03 }, t + 4.05);
    $$('.ai .know > *').forEach((el, i) => enter(el, { y: u(6), autoAlpha: 0 }, { duration: 0.35, ease: 'power3.out' }, t + 3.95 + i * 0.09));

    // The tide comes in.
    t = AT.sea;
    const fish = $$('.fish'), dull = $('.dull'), bright = $('.bright'), cx = p ? 31 : 80, side = p ? 46 : 105;
    const FW = fish.map((f) => parseFloat(f.style.getPropertyValue('--w')) * (p ? 0.72 : 1));
    fish.forEach((f, i) => f.style.setProperty('--w', FW[i]));
    tl.set('.sea', { visibility: 'visible' }, t).fromTo('.water', { yPercent: 106 }, { yPercent: 0, duration: 0.85, ease: 'power1.inOut' }, t).set('.ai', { visibility: 'hidden' }, t + 0.86);
    enter('.sea .quote', { y: u(8), autoAlpha: 0 }, { duration: 0.35, ease: 'power3.out' }, t + 0.75);
    const drop = (el, at) => tl.fromTo(el, { y: () => -stageH(), rotation: 9 }, { y: 0, rotation: 0, duration: 0.5, ease: 'back.out(1.1)' }, at);
    drop(dull, t + 0.85);
    // They come for a look, then turn round and leave.
    const LOOK = p ? [[-4, 70], [43, 70], [0, 38], [46, 84], [40, 42], [-6, 86], [22, 30]] : [[10, 30], [122, 44], [38, 46], [118, 24], [130, 62], [42, 13], [88, 8]];
    const FEAST = p ? [[-1, 69], [42, 69], [5, 40], [40, 83], [42, 45], [2, 84], [19, 31]] : [[20, 32], [113, 43], [38, 47], [108, 60], [113, 28], [38, 17], [76, 52]];
    fish.forEach((f, i) => {
      const inner = f.firstElementChild, left = LOOK[i][0] < cx - 8, away = left ? cx - side - 34 : cx + side + 10, d = i * 0.035;
      tl.set(inner, { scaleX: left ? 1 : -1 }, t).fromTo(f, { x: u(away), y: u(-LOOK[i][1]) }, { x: u(LOOK[i][0]), duration: 0.65, ease: 'power2.out' }, t + 1.05 + d)
        .to(inner, { scaleX: left ? -1 : 1, duration: 0.16, ease: 'power1.inOut' }, t + 1.95 + d).to(f, { x: u(away), duration: 0.5, ease: 'power2.in' }, t + 2.02 + d)
        .to(inner, { scaleX: left ? 1 : -1, duration: 0.02 }, t + 2.7).to(f, { x: u(FEAST[i][0]), y: u(-FEAST[i][1]), duration: 0.36, ease: 'power3.out' }, t + 3.12 + d * 0.7);
    });
    enter('.sea .verdict', { x: u(-5), autoAlpha: 0 }, { duration: 0.2, ease: 'power3.out' }, t + 2.0);
    tl.to('.sea .verdict', { autoAlpha: 0, duration: 0.15 }, t + 2.8).to(dull, { y: () => -stageH(), duration: 0.4, ease: 'power2.in' }, t + 2.3);
    drop(bright, t + 2.7);
    // The line goes up and the word comes with it.
    tl.to(bright, { y: () => -stageH(), duration: 0.65, ease: 'power2.in' }, t + 3.75);
    $$('#w5 > span').forEach((el, i) => tl.fromTo(el, { y: u(p ? 62 : 74), rotation: i % 2 ? 7 : -7 }, { y: 0, rotation: 0, duration: 0.6, ease: 'back.out(1.3)' }, t + 3.95 + i * 0.07));
    const REST = p ? [[-2, 48], [42, 49], [5, 62], [44, 60], [27, 8], [-6, 6], [25, 57]] : [[2, 46], [66, 45], [41, 4], [126, 44], [100, 6], [4, 5], [54, 49]];
    fish.forEach((f, i) => { const l = REST[i][0] < cx; tl.to(f, { x: u(REST[i][0]), y: u(-REST[i][1]), duration: 0.7, ease: 'power2.inOut' }, t + 3.95 + i * 0.03).to(f.firstElementChild, { scaleX: i % 2 ? -1 : 1, duration: 0.2 }, t + 4.2); });
    $$('.sea .know > *').forEach((el, i) => enter(el, { y: u(6), autoAlpha: 0 }, { duration: 0.35, ease: 'power3.out' }, t + 4.55 + i * 0.09));
  }

  /* ---------- below the stage ---------- */
  function hall({ u, U, small }) {
    const live = $('.ticket.live'), text = $('p', live), seal = $('img', live), copies = $$('.copies i'), strip = $('.strip');
    const state = (k) => { live.className = `ticket live ${['asked', 'blank', '', ''][k]}`; text.textContent = ['“the room feels flat”', 'No word yet', 'layered lighting', 'layered lighting'][k]; };
    let now = -1; const set = (k) => { if (k !== now) { now = k; state(k); gsap.fromTo(live, { scaleX: 0.2 }, { scaleX: 1, duration: 0.7, ease: 'back.out(1.8)' }); } };
    const p = small(), GO = p ? [[2, 41], [17, 46], [32, 41], [46.5, 45]] : [[10, 13], [41, 11], [95, 13], [133, 20]];
    const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.hall', start: 'top top', end: 'bottom bottom', scrub: 0.5, invalidateOnRefresh: true,
      onUpdate: (s) => { const t = s.progress * 10; set(t < 2.1 ? 0 : t < 5.1 ? 1 : t < 7.4 ? 2 : 3); swing(s.getVelocity()); } } });
    set(0);
    const to = (k, at) => tl.to(strip, { xPercent: -25 * k, duration: 1.4, ease: 'power2.inOut' }, at);
    to(1, 1.4); to(2, 4.4);
    tl.fromTo(seal, { autoAlpha: 0, scale: 2.4, rotation: -30 }, { autoAlpha: 1, scale: 1, rotation: -10, duration: 0.25, ease: 'power3.in' }, 6.1);
    to(3, 6.9);
    copies.forEach((c, i) => tl.fromTo(c, { autoAlpha: 0, x: 0, y: 0, scale: 1.7, rotation: 0 }, { autoAlpha: 1, duration: 0.02 }, 8.3).to(c, { x: () => u(GO[i][0])() - c.offsetLeft, y: () => (parseFloat(getComputedStyle(c).bottom) - u(GO[i][1])()), scale: 1, rotation: [-7, 5, -4, 8][i], duration: 0.7, ease: 'power3.inOut' }, 8.35 + i * 0.14));
    tl.to({}, { duration: 0.01 }, 9.99);
    let v = 0; function swing(vel) { const n = gsap.utils.clamp(-16, 16, vel / 190); if (Math.abs(n) < Math.abs(v) || Math.abs(n) < 1) return; v = n; gsap.to(live, { rotation: n, duration: 0.3, ease: 'power2.out', overwrite: 'auto', onComplete: () => { v = 0; gsap.to(live, { rotation: 0, duration: 2, ease: 'elastic.out(1.2, .25)' }); } }); }
  }

  function numbers({ calm, ring }) {
    const out = $('.live-time'), bell = $('.bigbell'), ask = ['the ai invents facts', 'my emails keep landing in spam', 'the boxes should show up one at a time', 'make it smooth', 'my first line is boring nobody clicks'];
    let n = 0;
    const time = (sound) => {
      const q = ask[n++ % ask.length]; let k = 0, r; const t = performance.now(); while (k < 5 || performance.now() - t < 12) { r = ST.find(q); k++; } const ms = (performance.now() - t) / k;
      if (sound) ring();
      if (!calm) gsap.fromTo('.bigbell img', { rotation: -5 }, { rotation: 0, duration: 1.6, ease: 'elastic.out(1.5, .16)' });
      out.textContent = `“${q}” is “${r.hits[0].term.term}”. Your browser found that in ${ms < 0.1 ? 'under 0.1' : ms.toFixed(1)} thousandths of a second.`;
    };
    bell.addEventListener('click', () => time(true));
    // 262 requests, one tag each
    const pegs = $('.pegs'), peek = $('.peek'), R = ST.exam, K = ['ok', 'off', 'bad', 'none'];
    pegs.innerHTML = R.map((x, i) => `<span class="${K[x[3]]}" data-i="${i}"></span>`).join('');
    const say = (i) => { const [q, want, got, k] = R[i]; peek.textContent = ''; const b = document.createElement('b'); b.textContent = `“${q}”`; peek.append(b, k === 0 ? ` It said ${got}. Right.` : k === 3 ? ` It found nothing. The word was ${want}.` : ` It ${k === 1 ? 'guessed' : 'said'} ${got}. The word was ${want}.`); $$('.on', pegs).forEach((e) => e.classList.remove('on')); pegs.children[i].classList.add('on'); };
    const pick = (e) => { const i = e.target.dataset.i; if (i) say(+i); }; pegs.addEventListener('pointerover', pick); pegs.addEventListener('click', pick); say(4);
    if (calm) return;
    gsap.from('.fast h2', { yPercent: 60, rotation: 2, transformOrigin: '0 100%', duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.fast', start: 'top 55%' } });
    ScrollTrigger.create({ trigger: '.bigbell', start: 'top 70%', once: true, onEnter: () => time(false) });
    $$('.roll i').forEach((r) => gsap.fromTo(r, { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: r, start: 'top 92%', end: 'top 45%', scrub: 0.4 } }));
    gsap.from(pegs.children, { scaleY: 0, rotation: () => gsap.utils.random(-30, 30), duration: 0.7, ease: 'back.out(1.8)', stagger: { each: 0.004, from: 'random' }, scrollTrigger: { trigger: pegs, start: 'top 75%' } });
  }

  function street({ calm, small }) {
    const pave = $('.pavement'), place = () => { const a = $('.house').getBoundingClientRect(), s = $('.street').getBoundingClientRect(); pave.style.height = `${s.bottom - a.bottom + a.height * 0.045}px`; };
    place(); addEventListener('resize', place); addEventListener('load', place);
    if (calm) return;
    gsap.from('.honest h2 span', { xPercent: (i) => (i ? 30 : -30), autoAlpha: 0, duration: 1.2, ease: 'expo.out', stagger: 0.15, scrollTrigger: { trigger: '.honest', start: 'top 55%' } });
    gsap.from('.point', { yPercent: 45, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: '.tell', start: 'top 80%' } });
    gsap.from('.house', { yPercent: small() ? 25 : 112, duration: 1.1, ease: 'expo.out', stagger: 0.09, scrollTrigger: { trigger: '.houses', start: 'top 78%' } });
    gsap.from('.pane img', { yPercent: 90, duration: 0.9, ease: 'back.out(1.4)', stagger: 0.09, delay: 0.3, scrollTrigger: { trigger: '.houses', start: 'top 78%' } });
    gsap.timeline({ scrollTrigger: { trigger: '.end', start: 'top 45%' } }).from('.end h2', { yPercent: 70, autoAlpha: 0, duration: 1, ease: 'expo.out' }).to('.leaf', { rotationY: -74, duration: 1.5, ease: 'expo.out' }, 0.25)
      .from('.thief', { x: () => innerWidth * 0.22, duration: 1.2, ease: 'expo.out' }, 0.7).to('.thief', { rotation: -3, y: -8, duration: 0.14, repeat: 7, yoyo: true, ease: 'sine.inOut' }, 0.8).to('.thief b', { rotation: 9, duration: 0.5, repeat: 5, yoyo: true, ease: 'sine.inOut' }, 1.6);
  }

  window.ShopRooms = { build, scenes, below: (ctx) => { if (!ctx.calm) hall(ctx); numbers(ctx); street(ctx); } };
})();
