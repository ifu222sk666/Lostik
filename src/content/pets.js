/* Lostik — Темы: чибики-питомцы, бегающие по нижней части экрана.
   Изолированы в Shadow DOM, не меняют вёрстку сайта и почти не перехватывают клики. */
(() => {
  'use strict';

  const HOST_ID = 'lostik-pets-host';
  const PHRASES = ['мяу?', 'я кушать хочу', 'ты чего тыкаешь', 'ня~', 'не буди меня', 'бип-боп', 'я не бегаю, я тренируюсь',
    'дай печеньку', 'это мой угол', 'ыыы', 'хочу в отпуск', 'ты милый(ая)', 'пока ты тут, я бегу', 'снег вкусный?', 'пока-пока!',
    'у меня лапки', 'я просто тут живу', 'щекотно!', 'ай!', 'кто тут главный? я', 'мне скучно, давай играть', 'бдыщ', 'мур-мур',
    'я кот. нет, я утка', 'сайт хороший, да?', 'ещё раз и я обижусь', 'ку-ку', 'я работаю тут', 'не трожь, я при исполнении', 'хи-хи'];
  const lastSay = new WeakMap();
  const TYPES = ['cat', 'duck', 'ghost', 'slime', 'dog', 'neko', 'witch', 'samurai'];

  const CSS = `
:host { all: initial; }
.lt-stage {
  position: fixed; left: 0; right: 0; bottom: 4px; height: 200px; max-height: 100vh;
  z-index: 2147482990; pointer-events: none; overflow: hidden;
  font-family: Tahoma, Arial, sans-serif;
}
.lt-stage.above-bar { bottom: 54px; }
.lt-pet {
  position: absolute; left: 0; bottom: 0;
  width: var(--sz, 42px); height: var(--sz, 42px);
  pointer-events: auto; cursor: pointer;
  filter: drop-shadow(0 2px 3px rgba(0,0,0,.32));
  will-change: transform;
  -webkit-tap-highlight-color: transparent;
}
.lt-flip, .lt-bob { width: 100%; height: 100%; }
.lt-flip { transform-origin: center; }
.lt-pet.face-left .lt-flip { transform: scaleX(-1); }
.lt-bob { animation: lt-bob .38s ease-in-out infinite alternate; }
.lt-pet svg { display: block; width: 100%; height: 100%; overflow: visible; }
.p-eye { transform-box: fill-box; transform-origin: center; animation: lt-blink 4.2s infinite; }
.p-tail { transform-box: fill-box; transform-origin: 10% 80%; animation: lt-tail .45s ease-in-out infinite alternate; }
.p-wing { transform-box: fill-box; transform-origin: 80% 30%; animation: lt-tail .55s ease-in-out infinite alternate; }
.p-feet { animation: lt-feet .38s ease-in-out infinite alternate; }
.p-ghost .lt-bob { animation: lt-float 1.25s ease-in-out infinite alternate; }
.p-slime .lt-bob { animation: lt-squish 1.1s ease-in-out infinite alternate; transform-origin: center bottom; }
.lt-heart {
  position: absolute; top: -2px; left: 50%; font-size: 15px; line-height: 1;
  color: #ff6f91; pointer-events: none; text-shadow: 0 1px 2px rgba(0,0,0,.35);
  animation: lt-heart .7s ease-out forwards;
}
.lt-say {
  position: absolute; bottom: 100%; left: 50%; margin-bottom: 4px; transform: translateX(-50%);
  padding: 2px 7px; border-radius: 8px; background: rgba(255,255,255,.94); color: #2a2326;
  font: 600 11px/1.3 Tahoma, Arial, sans-serif; white-space: nowrap; pointer-events: none;
  box-shadow: 0 2px 6px rgba(0,0,0,.3); animation: lt-say 2.2s ease-out forwards; z-index: 3;
}
.lt-say:after { content: ""; position: absolute; top: 100%; left: 50%; margin-left: -4px; border: 4px solid transparent; border-top-color: rgba(255,255,255,.94); }
@keyframes lt-say {
  0% { opacity: 0; transform: translate(-50%, 6px) scale(.8); }
  12% { opacity: 1; transform: translate(-50%, 0) scale(1); }
  80% { opacity: 1; transform: translate(-50%, -3px) scale(1); }
  100% { opacity: 0; transform: translate(-50%, -8px) scale(1); }
}
.lt-pet.na .lt-bob { animation: none !important; }
.lt-bob { transform-origin: 50% 100%; }
.lt-img { display: block; width: 100%; height: 100%; object-fit: contain; pointer-events: none; user-select: none; -webkit-user-drag: none; }
.lt-pet.round .lt-img { border-radius: 50%; object-fit: cover; }
@keyframes lt-bob { from { transform: translateY(0) rotate(-3deg); } to { transform: translateY(-3px) rotate(3deg); } }
@keyframes lt-blink { 0%, 91%, 100% { transform: scaleY(1); } 94.5% { transform: scaleY(.12); } }
@keyframes lt-tail { from { transform: rotate(-9deg); } to { transform: rotate(11deg); } }
@keyframes lt-feet { from { transform: translateY(0); } to { transform: translateY(-2px); } }
@keyframes lt-float { from { transform: translateY(0); } to { transform: translateY(-6px); } }
@keyframes lt-squish { from { transform: scaleX(1) scaleY(1); } to { transform: scaleX(1.07) scaleY(.93); } }
@keyframes lt-heart {
  0% { opacity: 1; transform: translate(-50%, 0) scale(.6); }
  100% { opacity: 0; transform: translate(-50%, -30px) scale(1.3); }
}
@media (prefers-reduced-motion: reduce) {
  .lt-bob, .p-eye, .p-tail, .p-wing, .p-feet, .p-ghost .lt-bob, .p-slime .lt-bob { animation: none; }
}
`;

  const SVG = {
    cat: `<svg viewBox="0 0 48 48" aria-hidden="true">
      <g class="p-tail"><path d="M36 33 C45 33 45 23 40 21" fill="none" stroke="#3a3439" stroke-width="4" stroke-linecap="round"/></g>
      <path d="M12 20 L10 6 L21 14 Z" fill="#3a3439"/><path d="M36 20 L38 6 L27 14 Z" fill="#3a3439"/>
      <path d="M13.5 17 L12.7 10 L19 14.3 Z" fill="#e9a3ae"/><path d="M34.5 17 L35.3 10 L29 14.3 Z" fill="#e9a3ae"/>
      <ellipse cx="24" cy="30" rx="14" ry="12" fill="#3a3439"/>
      <ellipse cx="24" cy="33.5" rx="8" ry="6" fill="#f6efe9"/>
      <circle class="p-eye" cx="19" cy="26" r="2.3" fill="#1d1a1c"/><circle class="p-eye" cx="29" cy="26" r="2.3" fill="#1d1a1c"/>
      <circle cx="19.7" cy="25.2" r=".8" fill="#fff"/><circle cx="29.7" cy="25.2" r=".8" fill="#fff"/>
      <circle cx="15.5" cy="30" r="2" fill="#e9a3ae" opacity=".7"/><circle cx="32.5" cy="30" r="2" fill="#e9a3ae" opacity=".7"/>
      <path d="M22 31 Q24 33.2 26 31" fill="none" stroke="#1d1a1c" stroke-width="1.4" stroke-linecap="round"/>
      <path class="p-feet" d="M19 40 v3 M29 40 v3" stroke="#3a3439" stroke-width="3.5" stroke-linecap="round"/>
    </svg>`,
    duck: `<svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M22 11 q2 -5 4 -1" fill="none" stroke="#f2c744" stroke-width="2.5" stroke-linecap="round"/>
      <ellipse cx="24" cy="30" rx="14" ry="11.5" fill="#ffd95e"/>
      <circle cx="24" cy="20" r="10" fill="#ffe27a"/>
      <g class="p-wing"><ellipse cx="14" cy="30" rx="5" ry="7" fill="#f2c744" transform="rotate(15 14 30)"/></g>
      <path d="M30 20 q10 1 10 4 q0 3 -10 3 z" fill="#ff9a4d"/>
      <circle class="p-eye" cx="21" cy="18" r="2.1" fill="#2a2320"/>
      <circle cx="21.7" cy="17.3" r=".7" fill="#fff"/>
      <circle cx="16" cy="22" r="2" fill="#ff9f9f" opacity=".6"/>
      <path class="p-feet" d="M20 39 v3 M28 39 v3" stroke="#ff9a4d" stroke-width="3.5" stroke-linecap="round"/>
    </svg>`,
    ghost: `<svg class="p-ghost" viewBox="0 0 48 48" aria-hidden="true">
      <path d="M10 40 V22 a14 14 0 0 1 28 0 V40 l-5 -4 -5 4 -4 -4 -5 4 -4 -4 z" fill="#eef2ff" stroke="#c7d2f0" stroke-width="1.5"/>
      <circle class="p-eye" cx="19" cy="23" r="2.4" fill="#3b3860"/><circle class="p-eye" cx="29" cy="23" r="2.4" fill="#3b3860"/>
      <ellipse cx="24" cy="30" rx="2.6" ry="3.4" fill="#3b3860"/>
      <circle cx="14" cy="28" r="2.2" fill="#f3a6c8" opacity=".6"/><circle cx="34" cy="28" r="2.2" fill="#f3a6c8" opacity=".6"/>
    </svg>`,
    slime: `<svg class="p-slime" viewBox="0 0 48 48" aria-hidden="true">
      <path d="M6 40 C6 26 13 12 24 12 C35 12 42 26 42 40 C42 43 38 44 24 44 C10 44 6 43 6 40 Z" fill="#8fe3a5" stroke="#5cc47e" stroke-width="1.5"/>
      <ellipse cx="17" cy="20" rx="4" ry="2.5" fill="#d8ffe2" opacity=".85" transform="rotate(-25 17 20)"/>
      <circle class="p-eye" cx="19" cy="28" r="2.3" fill="#25523a"/><circle class="p-eye" cx="29" cy="28" r="2.3" fill="#25523a"/>
      <path d="M21 34 Q24 37 27 34" fill="none" stroke="#25523a" stroke-width="1.6" stroke-linecap="round"/>
      <circle cx="14" cy="33" r="2" fill="#f7a9b8" opacity=".6"/><circle cx="34" cy="33" r="2" fill="#f7a9b8" opacity=".6"/>
    </svg>`,
    dog: `<svg viewBox="0 0 48 48" aria-hidden="true">
      <g class="p-tail"><path d="M36 33 Q44 30 42 22" fill="none" stroke="#b9794b" stroke-width="4" stroke-linecap="round"/></g>
      <ellipse cx="13" cy="24" rx="4.5" ry="9" fill="#9e623a" transform="rotate(15 13 24)"/>
      <ellipse cx="35" cy="24" rx="4.5" ry="9" fill="#9e623a" transform="rotate(-15 35 24)"/>
      <ellipse cx="24" cy="30" rx="13" ry="11" fill="#c98a58"/>
      <ellipse cx="24" cy="32" rx="8" ry="6" fill="#f5e1c8"/>
      <circle class="p-eye" cx="19" cy="26" r="2.2" fill="#2f2018"/><circle class="p-eye" cx="29" cy="26" r="2.2" fill="#2f2018"/>
      <circle cx="19.6" cy="25.3" r=".7" fill="#fff"/><circle cx="29.6" cy="25.3" r=".7" fill="#fff"/>
      <ellipse cx="24" cy="30" rx="2.6" ry="2" fill="#2f2018"/>
      <path d="M22 33 q2 5 4 0" fill="#f07f8d" stroke="#c95c6a" stroke-width="1"/>
      <path class="p-feet" d="M19 40 v3 M29 40 v3" stroke="#b9794b" stroke-width="3.5" stroke-linecap="round"/>
    </svg>`
  };

  let host = null;
  let stage = null;
  let cfg = null;
  let mounted = false;
  let pets = [];
  let raf = 0;
  let lastTs = 0;

  const ANIMS = ['run', 'dance', 'jump', 'wiggle', 'wave'];
  const MOVE_MUL = { run: 1, dance: 0.3, jump: 0.85, wiggle: 0.5, wave: 1 };
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let sig = '';
  let clock = 0;

  function pxPerSecond(speed) {
    return 18 + speed * 11;
  }

  function pickType(type) {
    if (type && type !== 'mix' && SVG[type]) return type;
    return TYPES[Math.floor(Math.random() * TYPES.length)];
  }

  function ensureHost() {
    if (!document.body) return false;
    if (host && host.isConnected) return true;
    host = document.getElementById(HOST_ID);
    if (!host) {
      host = document.createElement('div');
      host.id = HOST_ID;
      host.setAttribute('aria-hidden', 'true');
      document.body.appendChild(host);
    }
    const shadow = host.shadowRoot || host.attachShadow({ mode: 'open' });
    shadow.textContent = '';
    const style = document.createElement('style');
    style.textContent = CSS;
    shadow.appendChild(style);
    stage = document.createElement('div');
    stage.className = 'lt-stage';
    if (document.querySelector('.phone-bar')) stage.classList.add('above-bar');
    shadow.appendChild(stage);
    return true;
  }

  function makePet(spec) {
    const el = document.createElement('div');
    el.className = 'lt-pet';
    const flip = document.createElement('div');
    flip.className = 'lt-flip';
    const bob = document.createElement('div');
    bob.className = 'lt-bob';
    if (spec.src) {
      const img = document.createElement('img');
      img.className = 'lt-img';
      img.alt = '';
      img.draggable = false;
      img.src = spec.src;
      bob.appendChild(img);
    } else {
      bob.innerHTML = SVG[spec.type] || SVG.cat;
    }
    flip.appendChild(bob);
    el.appendChild(flip);

    const w = window.innerWidth || 1200;
    const dir = Math.random() < 0.5 ? -1 : 1;
    const p = {
      el, bob, customId: spec.id || null,
      x: Math.random() * Math.max(60, w - 60),
      lane: Math.random() * 14, dir, face: null,
      hop: 0, hopDur: 0.55, hopAmp: 24,
      nextIdle: 2 + Math.random() * 5,
      phase: Math.random() * 6.28,
      t: Math.random() * 10,
      jit: 0, jx: 0, jr: 0, jsy: 1, custom: !!spec.src,
      mixAnim: ANIMS[Math.floor(Math.random() * ANIMS.length)],
      mixLeft: 6 + Math.random() * 6,
      o: null, curAnim: 'run'
    };
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      e.preventDefault();
      p.hop = 0.001;
      p.hopDur = 0.55;
      p.hopAmp = 30;
      const heart = document.createElement('span');
      heart.className = 'lt-heart';
      heart.textContent = '♥';
      el.appendChild(heart);
      setTimeout(() => heart.remove(), 750);
      const old = el.querySelector('.lt-say'); if (old) old.remove();
      let i = Math.floor(Math.random() * PHRASES.length);
      if (i === lastSay.get(el)) i = (i + 1) % PHRASES.length;
      lastSay.set(el, i);
      const say = document.createElement('span');
      say.className = 'lt-say';
      say.textContent = PHRASES[i];
      el.appendChild(say);
      setTimeout(() => say.remove(), 2300);
    });
    el.addEventListener('pointerdown', (e) => e.stopPropagation());
    return p;
  }

  function animOf(p) {
    if (reduceMotion) return 'run';
    const a = (p.customId && cfg.customAnim[p.customId]) || cfg.petAnim;
    if (a === 'mix') return p.mixAnim;
    return ANIMS.includes(a) ? a : 'run';
  }

  function pose(p, anim, size, dt) {
    const o = { dx: 0, dy: 0, rot: 0, sx: 1, sy: 1, mv: MOVE_MUL[anim] || 1, face: null };
    if (anim === 'run') {
      o.dy = Math.sin(p.phase) * 1.5;
    } else if (anim === 'dance') {
      const c = p.t * 6;
      o.rot = Math.sin(c) * 14;
      o.dx = Math.sin(c * 0.5) * size * 0.12;
      o.dy = Math.abs(Math.sin(c)) * size * 0.16;
      o.sy = 1 + Math.cos(c * 2) * 0.07;
      o.sx = 1 - Math.cos(c * 2) * 0.05;
      o.face = Math.sin(c * 0.5) < 0 ? -1 : 1;
    } else if (anim === 'jump') {
      const per = 0.72;
      const u = (p.t % per) / per;
      o.dy = Math.sin(Math.PI * u) * Math.min(size * 0.85, 58 + Math.max(0, size - 70) * 0.4);
      if (u < 0.1 || u > 0.9) { o.sy = 0.8; o.sx = 1.16; o.mv = 0.1; }
      else { o.sy = 1.08; o.sx = 0.95; }
    } else if (anim === 'wiggle') {
      p.jit -= dt;
      if (p.jit <= 0) {
        p.jit = 0.04 + Math.random() * 0.1;
        const calm = Math.random() < 0.18;
        p.jx = calm ? 0 : (Math.random() - 0.5) * size * 0.28;
        p.jr = calm ? 0 : (Math.random() - 0.5) * 44;
        p.jsy = calm ? 1 : 0.82 + Math.random() * 0.4;
      }
      o.dx = p.jx; o.rot = p.jr; o.sy = p.jsy; o.sx = 2 - p.jsy;
      o.dy = Math.abs(p.jx) * 0.4;
    } else if (anim === 'wave') {
      const ph = p.x / 70 - clock * 3.6;
      o.dy = (Math.sin(ph) + 1) * size * 0.28;
      o.rot = Math.cos(ph) * 16 * p.dir;
    }
    return o;
  }

  function draw() {
    if (!stage) return;
    for (const p of pets) {
      const sz = p.custom ? cfg.customSize : cfg.petSize;
      const o = p.o || { dy: 0, dx: 0, rot: 0, sx: 1, sy: 1, face: null };
      const hopDy = p.hop > 0 ? Math.sin(Math.PI * Math.min(1, p.hop / p.hopDur)) * p.hopAmp : 0;
      p.el.style.setProperty('--sz', sz + 'px');
      p.el.style.opacity = p.custom ? String(cfg.customOpacity / 100) : '';
      p.el.style.pointerEvents = sz > 140 ? 'none' : '';
      p.el.style.transform = `translate3d(${Math.round(p.x)}px, ${-(p.lane + hopDy + o.dy).toFixed(1)}px, 0)`;
      p.el.classList.toggle('face-left', (o.face != null ? o.face : p.dir) < 0);
      p.el.classList.toggle('round', cfg.petShape === 'round');
      if (p.curAnim === 'run') {
        p.el.classList.remove('na');
        p.bob.style.transform = '';
      } else {
        p.el.classList.add('na');
        p.bob.style.transform = `translateX(${o.dx.toFixed(1)}px) rotate(${o.rot.toFixed(1)}deg) scale(${o.sx.toFixed(3)}, ${o.sy.toFixed(3)})`;
      }
    }
  }

  let dragPause = false;
  window.addEventListener('lostik-drag', (e) => { dragPause = !!e.detail; if (!dragPause && cfg && cfg.petsEnabled && pets.length && !raf) { lastTs = 0; raf = requestAnimationFrame(tick); } });
  function tick(ts) {
    if (!cfg || !cfg.petsEnabled || !pets.length || dragPause) { raf = 0; return; }
    const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    clock += dt;
    const w = window.innerWidth || 1200;
    for (const p of pets) {
      const psz = p.custom ? cfg.customSize : cfg.petSize;
      const speed = pxPerSecond(p.custom ? cfg.customSpeed : cfg.petSpeed);
      const maxX = Math.max(4, w - psz - 4);
      p.t += dt;
      p.phase += dt * 7;
      p.mixLeft -= dt;
      if (p.mixLeft <= 0) {
        p.mixAnim = ANIMS[Math.floor(Math.random() * ANIMS.length)];
        p.mixLeft = 6 + Math.random() * 6;
      }
      const anim = animOf(p);
      p.curAnim = anim;
      const o = pose(p, anim, psz, dt);
      p.o = o;
      p.x += p.dir * speed * o.mv * dt;
      if (p.x >= maxX) { p.x = maxX; p.dir = -1; }
      else if (p.x <= 2) { p.x = 2; p.dir = 1; }
      if (p.hop > 0) {
        p.hop += dt;
        if (p.hop >= p.hopDur) p.hop = 0;
      } else if (anim === 'run') {
        p.nextIdle -= dt;
        if (p.nextIdle <= 0) {
          p.hop = 0.001;
          p.hopDur = 0.42 + Math.random() * 0.25;
          p.hopAmp = 12 + Math.random() * 12;
          p.nextIdle = 3 + Math.random() * 6;
        }
      }
    }
    draw();
    raf = requestAnimationFrame(tick);
  }

  function destroy() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    lastTs = 0;
    pets = [];
    cfg = null;
    sig = '';
    mounted = false;
    if (host && host.isConnected) host.remove();
    host = null;
    stage = null;
  }

  function sync(state) {
    const ok = (v, list, d) => (list.includes(v) ? v : d);
    const next = state && typeof state === 'object' ? {
      petsEnabled: state.petsEnabled !== false,
      petType: state.petType || 'mix',
      petCount: Math.min(6, Math.max(1, Number(state.petCount) || 2)),
      petSize: Math.min(72, Math.max(24, Number(state.petSize) || 42)),
      petSpeed: Math.min(10, Math.max(1, Number(state.petSpeed) || 5)),
      petAnim: ok(state.petAnim, ['run', 'dance', 'jump', 'wiggle', 'wave', 'mix'], 'run'),
      petSource: ok(state.petSource, ['builtin', 'custom', 'both'], 'builtin'),
      petShape: state.petShape === 'round' ? 'round' : 'free',
      customSize: Math.min(400, Math.max(24, Number(state.customSize) || 56)),
      customOpacity: Math.min(100, Math.max(20, Number(state.customOpacity) || 100)),
      customSpeed: Math.min(10, Math.max(1, Number(state.customSpeed) || 5)),
      customPets: Array.isArray(state.customPets)
        ? state.customPets.filter((c) => c && c.src && c.id).slice(0, 12) : []
    } : null;

    if (!next || !next.petsEnabled || state.animations === false) { destroy(); return; }
    next.customAnim = {};
    next.customPets.forEach((c) => { next.customAnim[c.id] = c.anim || ''; });

    const useC = next.petSource !== 'builtin' && next.customPets.length > 0;
    const useB = next.petSource !== 'custom' || !useC;
    const nextSig = [next.petType, useB ? next.petCount : 0, useC ? 1 : 0,
      useC ? next.customPets.map((c) => c.id + ':' + c.src.length).join(',') : ''].join('|');

    const rebuild = !mounted || !cfg || sig !== nextSig;
    cfg = next;
    if (!ensureHost()) return;
    mounted = true;
    const maxSz = Math.max(useB ? cfg.petSize : 0, useC ? cfg.customSize : 0);
    stage.style.height = Math.min(window.innerHeight || 900, Math.max(200, Math.ceil(maxSz * 1.7 + 60))) + 'px';
    stage.classList.toggle('above-bar', !!document.querySelector('.phone-bar'));

    if (rebuild) {
      sig = nextSig;
      stage.textContent = '';
      pets = [];
      const specs = [];
      if (useB) for (let i = 0; i < cfg.petCount; i++) specs.push({ type: pickType(cfg.petType) });
      if (useC) cfg.customPets.forEach((c) => specs.push({ src: c.src, id: c.id }));
      specs.forEach((spec, i) => {
        const p = makePet(spec);
        p.x = ((i + 0.5) / specs.length) * Math.max(80, (window.innerWidth || 1200) - 60);
        p.lane = (i % 3) * 5 + Math.random() * 3;
        pets.push(p);
        stage.appendChild(p.el);
      });
    }
    draw();
    if (!raf) raf = requestAnimationFrame(tick);
  }

  function setAboveBar(on) {
    if (stage) stage.classList.toggle('above-bar', !!on);
  }

  globalThis.LostikPets = { sync, destroy, setAboveBar };
})();
