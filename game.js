/* Lostik Farm — отдельная игра расширения. Прогресс хранится в chrome.storage.local (ключ lostikFarm2). */
(() => {
  'use strict';

  const KEY = 'lostikFarm2';
  const OLD_KEY = 'lostikFarm';
  const hasChrome = typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const rint = (a, b) => Math.floor(rnd(a, b + 1));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const now = () => Date.now();

  // ---------- данные ----------
  const CROPS = [
    { id: 'carrot', emoji: '🥕', name: 'Морковь', cost: 5, sell: 9, time: 20, lvl: 1 },
    { id: 'tomato', emoji: '🍅', name: 'Помидор', cost: 10, sell: 21, time: 40, lvl: 2 },
    { id: 'berry', emoji: '🍓', name: 'Клубника', cost: 16, sell: 36, time: 70, lvl: 3 },
    { id: 'corn', emoji: '🌽', name: 'Кукуруза', cost: 24, sell: 58, time: 110, lvl: 4 },
    { id: 'pumpkin', emoji: '🎃', name: 'Тыква', cost: 40, sell: 105, time: 180, lvl: 6 },
    { id: 'melon', emoji: '🍉', name: 'Арбуз', cost: 70, sell: 190, time: 300, lvl: 8 },
    { id: 'sun', emoji: '🌻', name: 'Подсолнух', cost: 100, sell: 300, time: 420, lvl: 10 },
    { id: 'sakura', emoji: '🌸', name: 'Сакура', cost: 180, sell: 620, time: 720, lvl: 13 }
  ];
  const PRODUCTS = [
    { id: 'egg', emoji: '🥚', name: 'Яйцо', sell: 7 },
    { id: 'milk', emoji: '🥛', name: 'Молоко', sell: 16 },
    { id: 'wool', emoji: '🧶', name: 'Шерсть', sell: 34 }
  ];
  const ANIMALS = [
    { id: 'hen', emoji: '🐔', name: 'Курица', prod: 'egg', period: 40, costs: [80, 160, 320], lvl: 2 },
    { id: 'cow', emoji: '🐄', name: 'Корова', prod: 'milk', period: 90, costs: [300, 650, 1300], lvl: 5 },
    { id: 'sheep', emoji: '🐑', name: 'Овца', prod: 'wool', period: 150, costs: [600, 1200, 2400], lvl: 8 }
  ];
  const DISHES = [
    { id: 'omelet', emoji: '🍳', name: 'Омлет', need: { egg: 2 }, sell: 40, time: 30, lvl: 3 },
    { id: 'salad', emoji: '🥗', name: 'Салат', need: { carrot: 2, tomato: 2, egg: 1 }, sell: 110, time: 45, lvl: 3 },
    { id: 'dango', emoji: '🍡', name: 'Данго', need: { berry: 2, milk: 1 }, sell: 130, time: 60, lvl: 4 },
    { id: 'parfait', emoji: '🍨', name: 'Парфе', need: { berry: 2, milk: 2 }, sell: 190, time: 75, lvl: 5 },
    { id: 'soup', emoji: '🍲', name: 'Тыквенный суп', need: { pumpkin: 2, milk: 1 }, sell: 380, time: 120, lvl: 7 },
    { id: 'cake', emoji: '🍰', name: 'Торт', need: { egg: 3, milk: 2, berry: 2 }, sell: 420, time: 150, lvl: 9 },
    { id: 'mochi', emoji: '🍘', name: 'Сакура-моти', need: { sakura: 2, milk: 1 }, sell: 1700, time: 240, lvl: 13 }
  ];
  const ITEMS = {};
  CROPS.forEach((c) => { ITEMS[c.id] = { id: c.id, emoji: c.emoji, name: c.name, base: c.sell, kind: 'crop' }; });
  PRODUCTS.forEach((p) => { ITEMS[p.id] = { id: p.id, emoji: p.emoji, name: p.name, base: p.sell, kind: 'prod' }; });
  DISHES.forEach((d) => { ITEMS[d.id] = { id: d.id, emoji: d.emoji, name: d.name, base: d.sell, kind: 'dish' }; });
  const CROP = Object.fromEntries(CROPS.map((c) => [c.id, c]));
  const NPCS = [
    { n: 'Хината', e: '🌸' }, { n: 'Рин', e: '🦊' }, { n: 'Сора', e: '☁️' }, { n: 'Мику', e: '🎀' },
    { n: 'Каэдэ', e: '🍁' }, { n: 'Юки', e: '❄️' }, { n: 'Аой', e: '🐱' }, { n: 'Харуки', e: '⭐' }
  ];
  const ORDER_QUOTES = [
    'Ах, мне срочно нужно вот это!', 'Для праздничного стола, пожалуйста!', 'Ты же поможешь, правда? ♪',
    'Обещаю хорошо заплатить!', 'У нас сегодня чайная церемония~', 'Только самое свежее, ладно?'
  ];
  const PLOTS = 20;
  const START_PLOTS = 6;
  const plotCost = (i) => Math.round(40 * Math.pow(1.3, i - START_PLOTS));
  const CAN_COST = [120, 320, 750, 1600, 3600];
  const BARN_COST = [80, 200, 500, 1200, 3000];
  const HAIRS = {
    pink: { c: '#f4a3c4', e: '#c58bff', gem: 0 }, blue: { c: '#8fb8ff', e: '#6fd0ff', gem: 0 },
    mint: { c: '#8fe3c3', e: '#7fd6ff', gem: 0 }, violet: { c: '#b79cff', e: '#ff9ad5', gem: 0 },
    gold: { c: '#ffd479', e: '#ff8fa8', gem: 15 }, snow: { c: '#f1f4ff', e: '#9bb7ff', gem: 20 }
  };
  const EARS = { none: { name: 'Без ушек', gem: 0 }, cat: { name: 'Кошачьи', gem: 25 }, fox: { name: 'Лисьи', gem: 25 } };
  const ACHS = [
    { id: 'first', n: 'Первый урожай', d: 'Соберите урожай', g: 2, t: (s) => s.stats.harvested >= 1 },
    { id: 'h50', n: 'Садовод', d: 'Соберите 50 штук урожая', g: 3, t: (s) => s.stats.harvested >= 50 },
    { id: 'h500', n: 'Мастер урожая', d: 'Соберите 500 штук урожая', g: 10, t: (s) => s.stats.harvested >= 500 },
    { id: 'lv5', n: 'Уровень 5', d: 'Достигните 5 уровня', g: 3, t: (s) => s.level >= 5 },
    { id: 'lv10', n: 'Уровень 10', d: 'Достигните 10 уровня', g: 6, t: (s) => s.level >= 10 },
    { id: 'lv20', n: 'Уровень 20', d: 'Достигните 20 уровня', g: 12, t: (s) => s.level >= 20 },
    { id: 'rich1', n: 'Копилка', d: 'Заработайте 1 000 монет', g: 3, t: (s) => s.stats.earned >= 1000 },
    { id: 'rich2', n: 'Богачка', d: 'Заработайте 20 000 монет', g: 8, t: (s) => s.stats.earned >= 20000 },
    { id: 'cook5', n: 'Юная кулинарка', d: 'Приготовьте 5 блюд', g: 3, t: (s) => s.stats.cooked >= 5 },
    { id: 'ord5', n: 'Надёжная соседка', d: 'Выполните 5 заказов', g: 4, t: (s) => s.stats.orders >= 5 },
    { id: 'ord30', n: 'Любимица деревни', d: 'Выполните 30 заказов', g: 10, t: (s) => s.stats.orders >= 30 },
    { id: 'farm', n: 'Большое хозяйство', d: 'Откройте все 20 грядок', g: 8, t: (s) => s.plots.every((p) => p.open) },
    { id: 'zoo', n: 'Зверинец', d: 'Курица, корова и овца на дворе', g: 6, t: (s) => s.animals.hen > 0 && s.animals.cow > 0 && s.animals.sheep > 0 },
    { id: 'streak7', n: 'Неделя с фермой', d: 'Серия бонусов 7 дней', g: 8, t: (s) => s.daily.streak >= 7 },
    { id: 'sakura', n: 'Время цветения', d: 'Соберите сакуру', g: 5, t: (s) => (s.stats.byCrop.sakura || 0) >= 1 }
  ];

  // ---------- состояние ----------
  const xpNeed = (l) => Math.round(25 * Math.pow(l, 1.55));
  function fresh() {
    const t = now();
    return {
      v: 2, coins: 30, gems: 3, xp: 0, level: 1,
      plots: Array.from({ length: PLOTS }, (_, i) => ({ open: i < START_PLOTS, crop: null, at: 0, dur: 0, w: false, f: false })),
      inv: {}, animals: { hen: 0, cow: 0, sheep: 0 }, animalAt: { hen: t, cow: t, sheep: t },
      upg: { can: 0, barn: 0 }, orders: [], orderNext: t + 2500,
      market: { mult: {}, prev: {}, at: t }, cook: [null, null], ach: {},
      stats: { harvested: 0, earned: 0, cooked: 0, orders: 0, planted: 0, sold: 0, byCrop: {} },
      daily: { last: '', streak: 0 },
      set: { sound: true, hair: 'pink', ears: 'none', ribbon: true, name: 'Лостик', unlocked: ['hair:pink', 'hair:blue', 'hair:mint', 'hair:violet', 'ears:none'] },
      createdAt: t, savedAt: t
    };
  }
  const num = (v, d, lo, hi) => { v = Number(v); return Number.isFinite(v) ? clamp(v, lo, hi) : d; };

  function sanitize(raw) {
    const s = fresh();
    if (!raw || typeof raw !== 'object') return s;
    const t = now();
    s.coins = Math.floor(num(raw.coins, s.coins, 0, 1e12));
    s.gems = Math.floor(num(raw.gems, s.gems, 0, 1e9));
    s.xp = Math.floor(num(raw.xp, 0, 0, 1e12));
    s.level = Math.floor(num(raw.level, 1, 1, 200));
    if (Array.isArray(raw.plots)) {
      s.plots = s.plots.map((d, i) => {
        const p = raw.plots[i];
        if (!p || typeof p !== 'object') return d;
        const crop = CROP[p.crop] ? p.crop : null;
        return { open: !!p.open || i < START_PLOTS, crop, at: crop ? num(p.at, t, 0, t + 1000) : 0,
          dur: crop ? num(p.dur, 1000, 1000, 7200000) : 0, w: !!(p.w || p.watered), f: !!p.f };
      });
    }
    if (raw.inv && typeof raw.inv === 'object') Object.keys(raw.inv).forEach((k) => { if (ITEMS[k]) s.inv[k] = Math.floor(num(raw.inv[k], 0, 0, 1e6)); });
    ANIMALS.forEach((a) => {
      s.animals[a.id] = Math.floor(num(raw.animals && raw.animals[a.id], raw.hens && a.id === 'hen' ? raw.hens : 0, 0, 3));
      s.animalAt[a.id] = num(raw.animalAt && raw.animalAt[a.id], raw.eggAt && a.id === 'hen' ? raw.eggAt : t, 0, t + 1000);
    });
    s.upg.can = Math.floor(num(raw.upg && raw.upg.can, 0, 0, CAN_COST.length));
    s.upg.barn = Math.floor(num(raw.upg && raw.upg.barn, 0, 0, BARN_COST.length));
    if (Array.isArray(raw.orders)) {
      s.orders = raw.orders.filter((o) => o && Array.isArray(o.lines) && o.lines.length && o.lines.every((l) => ITEMS[l.id] && l.qty > 0))
        .slice(0, 3).map((o) => ({ id: String(o.id || Math.random().toString(36).slice(2, 8)), npc: clamp(Math.floor(num(o.npc, 0, 0, NPCS.length - 1)), 0, NPCS.length - 1),
          q: String(o.q || pick(ORDER_QUOTES)).slice(0, 80), lines: o.lines.map((l) => ({ id: l.id, qty: Math.floor(num(l.qty, 1, 1, 99)) })),
          coins: Math.floor(num(o.coins, 10, 0, 1e9)), xp: Math.floor(num(o.xp, 2, 0, 1e6)), gems: Math.floor(num(o.gems, 0, 0, 50)) }));
    }
    s.orderNext = num(raw.orderNext, t + 2500, 0, t + 3600000);
    if (raw.market && typeof raw.market === 'object') {
      Object.keys(ITEMS).forEach((k) => {
        s.market.mult[k] = num(raw.market.mult && raw.market.mult[k], 1, .6, 1.6);
        s.market.prev[k] = s.market.mult[k];
      });
      s.market.at = num(raw.market.at, t, 0, t + 1000);
    }
    if (Array.isArray(raw.cook)) {
      s.cook = [0, 1].map((i) => {
        const c = raw.cook[i];
        return c && DISHES.some((d) => d.id === c.dish) ? { dish: c.dish, doneAt: num(c.doneAt, t, 0, t + 3600000) } : null;
      });
    }
    if (raw.ach && typeof raw.ach === 'object') Object.keys(raw.ach).forEach((k) => { if (ACHS.some((a) => a.id === k)) s.ach[k] = num(raw.ach[k], t, 0, t + 1000); });
    const st = raw.stats || {};
    ['harvested', 'earned', 'cooked', 'orders', 'planted', 'sold'].forEach((k) => { s.stats[k] = Math.floor(num(st[k], 0, 0, 1e12)); });
    if (st.byCrop && typeof st.byCrop === 'object') CROPS.forEach((c) => { s.stats.byCrop[c.id] = Math.floor(num(st.byCrop[c.id], 0, 0, 1e9)); });
    if (raw.harvested && !st.harvested) s.stats.harvested = Math.floor(num(raw.harvested, 0, 0, 1e12));
    if (raw.earned && !st.earned) s.stats.earned = Math.floor(num(raw.earned, 0, 0, 1e12));
    if (raw.daily && typeof raw.daily === 'object') { s.daily.last = String(raw.daily.last || '').slice(0, 10); s.daily.streak = Math.floor(num(raw.daily.streak, 0, 0, 9999)); }
    if (raw.set && typeof raw.set === 'object') {
      s.set.sound = raw.set.sound !== false;
      s.set.hair = HAIRS[raw.set.hair] ? raw.set.hair : 'pink';
      s.set.ears = EARS[raw.set.ears] ? raw.set.ears : 'none';
      s.set.ribbon = raw.set.ribbon !== false;
      s.set.name = String(raw.set.name || 'Лостик').slice(0, 16);
      if (Array.isArray(raw.set.unlocked)) s.set.unlocked = Array.from(new Set(s.set.unlocked.concat(raw.set.unlocked.filter((x) => typeof x === 'string').slice(0, 20))));
    }
    s.createdAt = num(raw.createdAt, t, 0, t);
    return s;
  }

  const store = {
    get(key, cb) {
      if (hasChrome) chrome.storage.local.get(key, (d) => cb(d && d[key]));
      else { try { cb(JSON.parse(localStorage.getItem(key))); } catch (_) { cb(null); } }
    },
    set(key, val) {
      if (hasChrome) chrome.storage.local.set({ [key]: val });
      else { try { localStorage.setItem(key, JSON.stringify(val)); } catch (_) {} }
    }
  };

  let S = fresh();
  let loaded = false;
  let saveT = 0;
  function save() {
    clearTimeout(saveT);
    saveT = setTimeout(flush, 300);
  }
  function flush() {
    clearTimeout(saveT);
    if (!loaded) return;
    S.savedAt = now();
    store.set(KEY, S);
  }

  // ---------- звук ----------
  let ac = null;
  function tone(f, d = 0.12, type = 'sine', v = 0.05, when = 0) {
    if (!S.set.sound) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const t = ac.currentTime + when;
      const o = ac.createOscillator(); const g = ac.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + 0.02);
    } catch (_) {}
  }
  const SFX = {
    plant: () => { tone(392, 0.1, 'triangle'); tone(523, 0.12, 'triangle', 0.05, 0.07); },
    harvest: () => { tone(660, 0.1); tone(880, 0.16, 'sine', 0.05, 0.08); },
    coin: () => { tone(1318, 0.08, 'square', 0.02); tone(1760, 0.12, 'square', 0.02, 0.06); },
    water: () => { tone(300, 0.08, 'sine', 0.04); tone(420, 0.1, 'sine', 0.04, 0.06); },
    error: () => tone(160, 0.18, 'sawtooth', 0.035),
    click: () => tone(720, 0.05, 'triangle', 0.03),
    level: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.06, i * 0.1)),
    cheer: () => [659, 784, 988].forEach((f, i) => tone(f, 0.16, 'triangle', 0.05, i * 0.08))
  };
  const sfx = (n) => { try { SFX[n](); } catch (_) {} };

  // ---------- эффекты (канвас) ----------
  const cv = $('#fx'); const cx = cv.getContext('2d');
  let W = 0, H = 0; const P = [];
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function resize() { const d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0); }
  addEventListener('resize', resize); resize();
  const fxState = { petalRate: 1.4, rain: false, night: false };
  function spawn(p) { if (P.length < 500) P.push(p); }
  function petal() { spawn({ t: 'petal', x: rnd(-40, W), y: -20, vx: rnd(18, 50), vy: rnd(28, 60), r: rnd(3.5, 7), rot: rnd(0, 6.3), vr: rnd(-2, 2), ph: rnd(0, 6.3), life: 1e9, a: rnd(.5, .9) }); }
  function burst(x, y, ch, n = 6) { for (let i = 0; i < n; i++) spawn({ t: 'emoji', ch, x, y, vx: rnd(-90, 90), vy: rnd(-200, -90), g: 520, life: 0, max: rnd(.7, 1.1), s: rnd(13, 20) }); }
  function confetti(n = 90) {
    const cols = ['#f4a3c4', '#b79cff', '#ffd479', '#8fe3c3', '#8fb8ff'];
    for (let i = 0; i < n; i++) spawn({ t: 'conf', x: rnd(W * .2, W * .8), y: rnd(-20, H * .2), vx: rnd(-140, 140), vy: rnd(40, 240), g: 160, rot: rnd(0, 6.3), vr: rnd(-8, 8), w: rnd(5, 10), h: rnd(3, 6), c: pick(cols), life: 0, max: rnd(2, 3.4) });
  }
  let lastT = performance.now(); let petalAcc = 0, rainAcc = 0, flyCount = 0;
  function loop(t) {
    const dt = Math.min(0.05, (t - lastT) / 1000); lastT = t;
    if (!document.hidden) {
      cx.clearRect(0, 0, W, H);
      if (!reduced) {
        petalAcc += dt * fxState.petalRate; while (petalAcc >= 1) { petalAcc--; petal(); }
        if (fxState.rain) { rainAcc += dt * 110; while (rainAcc >= 1) { rainAcc--; spawn({ t: 'rain', x: rnd(-50, W), y: -10, vx: -60, vy: rnd(620, 820), life: 0, max: 2 }); } }
        if (fxState.night && flyCount < 16) { flyCount++; spawn({ t: 'fly', x: rnd(0, W), y: rnd(H * .4, H), vx: 0, vy: 0, ph: rnd(0, 6.3), life: 0, max: rnd(10, 20) }); }
      }
      for (let i = P.length - 1; i >= 0; i--) {
        const p = P[i]; p.life += dt;
        if (p.t === 'petal') {
          p.ph += dt * 1.6; p.x += (p.vx + Math.sin(p.ph) * 28) * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
          if (p.y > H + 20 || p.x > W + 30) { P.splice(i, 1); continue; }
          cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot); cx.globalAlpha = p.a; cx.fillStyle = '#ffc6dd';
          cx.beginPath(); cx.ellipse(0, 0, p.r, p.r * .55, 0, 0, 6.283); cx.fill(); cx.restore();
        } else if (p.t === 'rain') {
          p.x += p.vx * dt; p.y += p.vy * dt; if (p.y > H) { P.splice(i, 1); continue; }
          cx.strokeStyle = 'rgba(190,220,255,.55)'; cx.lineWidth = 1.2; cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(p.x + 5, p.y - 16); cx.stroke();
        } else if (p.t === 'fly') {
          if (!fxState.night || p.life > p.max) { P.splice(i, 1); flyCount = Math.max(0, flyCount - 1); continue; }
          p.ph += dt; p.x += Math.sin(p.ph * 1.3) * 22 * dt; p.y += Math.cos(p.ph * 0.9) * 16 * dt;
          const a = (Math.sin(p.ph * 2.4) + 1) / 2; cx.fillStyle = `rgba(255,240,150,${.25 + a * .6})`;
          cx.shadowColor = '#fff1a0'; cx.shadowBlur = 12; cx.beginPath(); cx.arc(p.x, p.y, 2.2, 0, 6.283); cx.fill(); cx.shadowBlur = 0;
        } else if (p.t === 'emoji') {
          p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.life > p.max) { P.splice(i, 1); continue; }
          cx.globalAlpha = 1 - p.life / p.max; cx.font = p.s + 'px serif'; cx.fillText(p.ch, p.x, p.y); cx.globalAlpha = 1;
        } else if (p.t === 'conf') {
          p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; if (p.life > p.max || p.y > H + 20) { P.splice(i, 1); continue; }
          cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot); cx.globalAlpha = Math.min(1, (p.max - p.life) * 1.5); cx.fillStyle = p.c; cx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); cx.restore();
        }
      }
    }
    requestAnimationFrame(loop);
  }
  for (let i = 0; i < 6; i++) { petal(); P[P.length - 1].y = rnd(0, H); }
  requestAnimationFrame(loop);

  // ---------- героиня ----------
  const mascot = $('#mascot'); const bubble = $('#bubble'); const bubbleText = $('#bubbleText');
  let moodT = 0, sayT = 0, lastSay = 0;
  function mood(m, ms = 2400) { mascot.dataset.mood = m; clearTimeout(moodT); moodT = setTimeout(() => { mascot.dataset.mood = 'neutral'; }, ms); }
  function say(text, m = 'happy', ms = 5200) {
    bubbleText.textContent = text; $('#mName').textContent = S.set.name;
    bubble.classList.remove('show'); void bubble.offsetWidth; bubble.classList.add('show');
    mood(m, Math.min(ms, 3200)); lastSay = now(); clearTimeout(sayT); sayT = setTimeout(() => bubble.classList.remove('show'), ms);
  }
  function applyLook() {
    const h = HAIRS[S.set.hair] || HAIRS.pink;
    const st = document.documentElement.style;
    st.setProperty('--hair', h.c); st.setProperty('--eye', h.e);
    mascot.dataset.ears = S.set.ears; mascot.dataset.ribbon = S.set.ribbon ? 'on' : 'off';
    $('#mName').textContent = S.set.name;
  }
  const LINES = {
    idle: ['Отличная погода для посадки~', 'Не забывай поливать грядки! 💧', 'Продавай урожай в амбаре — цены меняются!', 'Заказы соседей приносят много монет ✨', 'Загляни в ⚙ — там можно сменить мой образ!', 'Сакура растёт долго, но стоит того 🌸', 'Кристаллы 💎 ускоряют урожай — трать с умом!', 'Куры несут яйца, а из яиц выходит омлет 🍳'],
    harvest: ['Урожай! Ура! ✨', 'Какая красота!', 'Ням-ням, свежие овощи~', 'Так держать!'],
    plant: ['Расти большим!', 'Посажено~ 🌱', 'Я верю в тебя, росточек!'],
    err: ['Ой, не получилось...', 'Хмм, так нельзя.', 'Монет не хватает... 💦'],
    level: ['Новый уровень! Ты невероятна! 🎉'],
    order: ['Заказ выполнен! Соседи довольны~', 'Спасибо за работу! 💖'],
    cook: ['Пахнет вкусно! 🍳', 'Готово, можно пробовать!'],
    rain: ['Дождик! Грядки польются сами ☔'], sakura: ['Лепестки сакуры... как красиво 🌸'],
    night: ['Уже поздно... но фермерам не спится 🌙'], daily: ['Ежедневный бонус! Спасибо, что пришла 💖'],
    poke: ['Хи-хи, щекотно!', 'Ой! Ты меня напугал(а)~', 'Продолжаем работу? ✊', 'Я тут, я тут!']
  };
  const line = (k) => pick(LINES[k]);

  // ---------- экономика ----------
  const weather = { type: 'clear', until: 0, next: now() + 60000 };
  const invCap = () => 30 + 25 * S.upg.barn;
  const canCut = () => 0.25 + 0.07 * S.upg.can;
  const have = (id) => S.inv[id] || 0;
  const priceOf = (id) => Math.max(1, Math.round(ITEMS[id].base * (S.market.mult[id] || 1) * (weather.type === 'sakura' ? 1.1 : 1)));
  const fmt = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const FERT = 30, GEM_RUSH = 3;
  function gain(c) { S.coins += c; S.stats.earned += c; }
  function take(id, n) { S.inv[id] = Math.max(0, have(id) - n); }
  function addItem(id, n) {
    const add = Math.min(n, Math.max(0, invCap() - have(id)));
    S.inv[id] = have(id) + add;
    const over = n - add;
    if (over > 0) { const c = Math.floor(over * ITEMS[id].base * 0.5); gain(c); toast('Амбар полон: ' + over + '× ' + ITEMS[id].emoji + ' продано за ' + c + ' 🪙'); }
    return add;
  }
  function addXp(n) {
    S.xp += n;
    while (S.xp >= xpNeed(S.level)) { S.xp -= xpNeed(S.level); S.level++; S.gems += 2; onLevel(); }
  }
  function onLevel() {
    const u = [];
    CROPS.filter((c) => c.lvl === S.level).forEach((c) => u.push(c.emoji + ' ' + c.name));
    ANIMALS.filter((a) => a.lvl === S.level).forEach((a) => u.push(a.emoji + ' ' + a.name));
    DISHES.filter((d) => d.lvl === S.level).forEach((d) => u.push(d.emoji + ' ' + d.name));
    toast('⭐ Уровень ' + S.level + '! +2 💎' + (u.length ? ' · Открыто: ' + u.join(', ') : ''));
    say(line('level'), 'happy', 6000); sfx('level'); confetti();
  }
  function toast(msg) {
    const box = $('#toasts'); const t = document.createElement('div');
    t.className = 'toast'; t.textContent = msg; box.appendChild(t);
    setTimeout(() => t.remove(), 4300);
    while (box.children.length > 4) box.firstChild.remove();
  }
  function hint(t) { $('#fieldHint').textContent = t; }
  function checkAch() {
    ACHS.forEach((a) => {
      if (!S.ach[a.id] && a.t(S)) {
        S.ach[a.id] = now(); S.gems += a.g;
        toast('🏆 Достижение: ' + a.n + ' · +' + a.g + ' 💎'); sfx('cheer'); confetti(40);
        renderAch(); renderTop();
      }
    });
  }

  // ---------- верхняя панель ----------
  let prevCoins = null;
  function renderTop() {
    const c = $('#coins'); c.textContent = S.coins.toLocaleString('ru-RU');
    if (prevCoins !== null && S.coins > prevCoins) { const chip = c.parentElement; chip.classList.remove('bump'); void chip.offsetWidth; chip.classList.add('bump'); }
    prevCoins = S.coins;
    $('#gems').textContent = S.gems;
    $('#lvl').textContent = S.level;
    const need = xpNeed(S.level);
    $('#xp').style.width = Math.min(100, S.xp / need * 100) + '%';
    $('#xpTxt').textContent = S.xp + ' / ' + need;
    $('#stHarv').textContent = S.stats.harvested.toLocaleString('ru-RU');
    $('#stEarn').textContent = S.stats.earned.toLocaleString('ru-RU') + ' 🪙';
    $('#stStreak').textContent = S.daily.streak;
    $('#btnSound').textContent = S.set.sound ? '🔊' : '🔇';
    $('#btnDaily').classList.toggle('glow', S.daily.last !== dkey());
  }
  const dkey = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');

  // ---------- поле ----------
  let tool = 'carrot';
  const toolDefs = CROPS.map((c) => ({ id: c.id, e: c.emoji, n: c.name }))
    .concat([{ id: 'water', e: '💧', n: 'Полив' }, { id: 'fert', e: '✨', n: 'Удобрение' }, { id: 'gem', e: '⚡', n: 'Мгновенно' }, { id: 'all', e: '🧺', n: 'Собрать всё' }]);
  const toolEls = {}; const plotEls = [];
  function buildField() {
    const tl = $('#tools');
    toolDefs.forEach((d) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'tool'; b.dataset.tool = d.id;
      b.innerHTML = '<span class="e">' + d.e + '</span><span>' + d.n + '</span><small></small>';
      tl.appendChild(b); toolEls[d.id] = b;
    });
    tl.addEventListener('click', (e) => {
      const b = e.target.closest('.tool'); if (!b || b.disabled) return;
      sfx('click');
      if (b.dataset.tool === 'all') {
        const t = now(); let n = 0;
        S.plots.forEach((pl, i) => { if (pl.crop && t - pl.at >= pl.dur) n += harvest(i, true); });
        if (n) { sfx('harvest'); hint('Собрано: ' + n + ' шт. — всё в амбаре 📦'); say(line('harvest'), 'happy', 3500); const r = b.getBoundingClientRect(); burst(r.left + r.width / 2, r.top, '✨', 8); updateAll(); save(); }
        else hint('Пока нечего собирать');
        return;
      }
      tool = b.dataset.tool; updateTools();
    });
    const f = $('#field');
    for (let i = 0; i < PLOTS; i++) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'plot'; b.dataset.i = String(i);
      b.innerHTML = '<span class="e"></span><span class="spark"></span><span class="cap"></span><span class="wet"></span><span class="fz"></span><span class="bar"><i></i></span>';
      f.appendChild(b); plotEls.push(b);
    }
    f.addEventListener('click', (e) => { const b = e.target.closest('.plot'); if (b) plotClick(Number(b.dataset.i)); });
  }
  function updateTools() {
    CROPS.forEach((c) => {
      const b = toolEls[c.id]; const lock = S.level < c.lvl;
      b.disabled = lock; b.setAttribute('aria-pressed', String(tool === c.id && !lock));
      b.querySelector('small').textContent = lock ? '🔒 ур. ' + c.lvl : '🪙' + c.cost + ' → ' + c.sell;
    });
    toolEls.water.setAttribute('aria-pressed', String(tool === 'water')); toolEls.water.querySelector('small').textContent = '−' + Math.round(canCut() * 100) + '% времени';
    toolEls.fert.setAttribute('aria-pressed', String(tool === 'fert')); toolEls.fert.querySelector('small').textContent = FERT + ' 🪙 · −50%';
    toolEls.gem.setAttribute('aria-pressed', String(tool === 'gem')); toolEls.gem.querySelector('small').textContent = GEM_RUSH + ' 💎 готово';
    toolEls.all.querySelector('small').textContent = 'готовое';
  }
  function updatePlots(t) {
    S.plots.forEach((pl, i) => {
      const el = plotEls[i]; const e = el.children[0]; const cap = el.children[2]; const wet = el.children[3]; const fz = el.children[4]; const bar = el.children[5];
      const c = pl.crop && CROP[pl.crop];
      const prog = c ? Math.min(1, (t - pl.at) / pl.dur) : 0; const ripe = !!c && prog >= 1;
      el.classList.toggle('locked', !pl.open); el.classList.toggle('ripe', ripe); el.classList.toggle('grow', !!c && !ripe);
      wet.textContent = c && pl.w && !ripe ? '💧' : ''; fz.textContent = c && pl.f && !ripe ? '✨' : '';
      bar.style.display = c && !ripe ? '' : 'none'; bar.firstChild.style.width = (prog * 100) + '%';
      if (!pl.open) { e.textContent = '🔒'; e.style.fontSize = '24px'; cap.textContent = plotCost(i) + ' 🪙'; }
      else if (!c) { e.textContent = ''; cap.textContent = tool && CROP[tool] ? '＋' : ''; }
      else if (ripe) { e.textContent = c.emoji; e.style.fontSize = '38px'; cap.textContent = 'Готово!'; }
      else if (prog < 0.33) { e.textContent = '🌱'; e.style.fontSize = '26px'; cap.textContent = fmt(pl.dur - (t - pl.at)); }
      else if (prog < 0.66) { e.textContent = '🌿'; e.style.fontSize = '30px'; cap.textContent = fmt(pl.dur - (t - pl.at)); }
      else { e.textContent = c.emoji; e.style.fontSize = (22 + (prog - 0.66) * 40) + 'px'; cap.textContent = fmt(pl.dur - (t - pl.at)); }
    });
  }
  function anim(i, cls) { const el = plotEls[i]; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); setTimeout(() => el.classList.remove(cls), 500); }
  function float(i, text) {
    const el = plotEls[i]; const f = $('#field'); const s = document.createElement('span');
    s.className = 'float'; s.textContent = text; s.style.left = (el.offsetLeft + el.offsetWidth / 2 - 18) + 'px'; s.style.top = (el.offsetTop + 6) + 'px';
    f.appendChild(s); setTimeout(() => s.remove(), 1100);
  }
  function fxAt(i, ch, n) { const r = plotEls[i].getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, ch, n); }
  function deny(i, msg) { anim(i, 'shake'); sfx('error'); hint(msg); if (Math.random() < 0.3) say(line('err'), 'sad', 3200); }
  function harvest(i, quiet) {
    const pl = S.plots[i]; const c = pl.crop && CROP[pl.crop]; if (!c) return 0;
    const n = 1 + (Math.random() < 0.12 ? 1 : 0);
    addItem(c.id, n);
    S.stats.harvested += n; S.stats.byCrop[c.id] = (S.stats.byCrop[c.id] || 0) + n;
    pl.crop = null; pl.at = 0; pl.dur = 0; pl.w = false; pl.f = false;
    addXp(Math.max(1, Math.round(c.sell / 4)) * n);
    if (!quiet) { float(i, '+' + n + ' ' + c.emoji); sfx('harvest'); fxAt(i, c.emoji, 3 + n); if (Math.random() < 0.5) say(line('harvest'), 'happy', 3500); }
    return n;
  }
  function plotClick(i) {
    const pl = S.plots[i]; const t = now();
    if (!pl.open) {
      const cost = plotCost(i);
      if (S.coins >= cost) { S.coins -= cost; pl.open = true; anim(i, 'plant'); sfx('plant'); hint('Новая грядка открыта!'); checkAch(); }
      else deny(i, 'Нужно ещё ' + (cost - S.coins) + ' 🪙 на эту грядку');
    } else if (!pl.crop) {
      const c = CROP[tool];
      if (!c) deny(i, 'Сначала выберите семена сверху');
      else if (S.level < c.lvl) deny(i, c.name + ' откроется на уровне ' + c.lvl);
      else if (S.coins < c.cost) deny(i, 'Не хватает монет на семена');
      else {
        S.coins -= c.cost; pl.crop = c.id; pl.at = t; pl.dur = c.time * 1000; pl.w = false; pl.f = false; S.stats.planted++;
        anim(i, 'plant'); float(i, '−' + c.cost + ' 🪙'); sfx('plant'); hint(c.emoji + ' посажено — созреет через ' + fmt(pl.dur));
        if (Math.random() < 0.35) say(line('plant'), 'happy', 3200);
      }
    } else if (t - pl.at >= pl.dur) {
      harvest(i);
    } else if (tool === 'water') {
      if (pl.w) hint('Эта грядка уже полита');
      else { pl.at -= (pl.dur - (t - pl.at)) * canCut(); pl.w = true; float(i, '💧'); sfx('water'); fxAt(i, '💧', 4); }
    } else if (tool === 'fert') {
      if (pl.f) hint('Здесь уже есть удобрение');
      else if (S.coins < FERT) deny(i, 'Удобрение стоит ' + FERT + ' 🪙');
      else { S.coins -= FERT; pl.at -= (pl.dur - (t - pl.at)) * 0.5; pl.f = true; float(i, '✨ −50%'); sfx('plant'); fxAt(i, '✨', 5); }
    } else if (tool === 'gem') {
      if (S.gems < GEM_RUSH) deny(i, 'Нужно ' + GEM_RUSH + ' 💎');
      else { S.gems -= GEM_RUSH; pl.at = t - pl.dur; float(i, '⚡'); sfx('cheer'); fxAt(i, '⚡', 6); }
    } else {
      hint('Растёт · осталось ' + fmt(pl.dur - (t - pl.at)) + ' — выберите 💧 и польйте');
    }
    updateAll(); checkAch(); save();
  }

  // ---------- двор ----------
  const readyOf = (id) => {
    const n = S.animals[id]; if (!n) return 0;
    const a = ANIMALS.find((x) => x.id === id);
    return Math.min(6, Math.floor((now() - S.animalAt[id]) / (a.period * 1000 / n)));
  };
  let yardSig = '';
  function renderYard() {
    const box = $('#animals'); box.textContent = '';
    ANIMALS.forEach((a) => {
      const n = S.animals[a.id]; const lock = S.level < a.lvl;
      const row = document.createElement('div'); row.className = 'item'; row.dataset.a = a.id;
      const next = a.costs[n];
      row.innerHTML = '<div class="ic">' + a.emoji + '</div><div class="tt"><b>' + a.name + ' × ' + n + '</b><small></small></div><div class="go"></div>';
      row.querySelector('small').textContent = ITEMS[a.prod].emoji + ' ' + ITEMS[a.prod].name + ' каждые ' + Math.round(a.period / Math.max(1, n)) + ' с';
      const go = row.querySelector('.go');
      if (n > 0) { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn pri'; b.dataset.role = 'collect'; b.onclick = () => collect(a.id); go.appendChild(b); }
      const buy = document.createElement('button'); buy.type = 'button'; buy.className = 'btn'; buy.dataset.role = 'buy';
      if (n >= 3) { buy.textContent = 'Макс.'; buy.disabled = true; }
      else if (lock) { buy.textContent = '🔒 ур. ' + a.lvl; buy.disabled = true; }
      else { buy.textContent = 'Купить · ' + next + ' 🪙'; buy.disabled = S.coins < next; buy.onclick = () => buyAnimal(a.id); }
      go.appendChild(buy); box.appendChild(row);
    });
    const sig = ANIMALS.map((a) => S.animals[a.id]).join(',');
    if (sig !== yardSig) {
      yardSig = sig;
      const pen = $('#pen'); pen.textContent = '';
      let any = false;
      ANIMALS.forEach((a) => { for (let k = 0; k < S.animals[a.id]; k++) {
        any = true; const s = document.createElement('span'); s.className = 'an'; s.textContent = a.emoji;
        s.style.left = rint(4, 70) + '%'; s.style.animationDuration = rnd(7, 13) + 's'; s.style.animationDelay = (-rnd(0, 9)) + 's';
        s.addEventListener('click', () => { sfx('click'); say(a.emoji + ' ' + pick(['Кудах!', 'Мууу~', 'Беее!', 'Хрум-хрум']), 'happy', 2600); });
        pen.appendChild(s); } });
      if (!any) { const m = document.createElement('div'); m.className = 'empty'; m.textContent = 'Двор пуст — купите первую курицу 🐔'; pen.appendChild(m); }
    }
    updateYardLive();
  }
  function updateYardLive() {
    $$('#animals .item').forEach((row) => {
      const id = row.dataset.a; const r = readyOf(id); const b = row.querySelector('[data-role="collect"]'); if (!b) return;
      const a = ANIMALS.find((x) => x.id === id);
      b.textContent = r ? 'Собрать ' + ITEMS[a.prod].emoji + ' × ' + r : 'Ждём…'; b.disabled = !r;
    });
  }
  function collect(id) {
    const a = ANIMALS.find((x) => x.id === id); const r = readyOf(id); if (!r) return;
    addItem(a.prod, r); S.animalAt[id] = now(); addXp(r * 2);
    sfx('harvest'); say(a.emoji + ' ' + ITEMS[a.prod].emoji + ' × ' + r + ' — в амбар!', 'happy', 3200); updateAll(); save();
  }
  function buyAnimal(id) {
    const a = ANIMALS.find((x) => x.id === id); const n = S.animals[id]; const cost = a.costs[n];
    if (n >= 3 || S.level < a.lvl || S.coins < cost) { sfx('error'); return; }
    S.coins -= cost; if (!n) S.animalAt[id] = now(); S.animals[id]++;
    sfx('coin'); confetti(25); say('Новый друг на дворе! ' + a.emoji, 'happy', 4200); updateAll(); checkAch(); save();
  }

  // ---------- кухня ----------
  function renderKitchen() {
    const slots = $('#slots'); slots.textContent = '';
    S.cook.forEach((c, i) => {
      const d = c && DISHES.find((x) => x.id === c.dish);
      const s = document.createElement('div'); s.className = 'slot' + (d ? ' busy' : ''); s.dataset.i = String(i);
      if (d) {
        s.innerHTML = '<div class="ic">' + d.emoji + '</div><div class="tt"><b>' + d.name + '</b><small></small><div class="bar-line"><i></i></div></div><div class="go"></div>';
        const b = document.createElement('button'); b.type = 'button'; b.className = 'btn pri'; b.dataset.role = 'take'; b.textContent = 'Забрать'; b.onclick = () => takeCook(i);
        s.querySelector('.go').appendChild(b);
      } else s.innerHTML = '<div class="ic" style="opacity:.4">🍳</div><div class="tt"><b>Свободная плита</b><small>Выберите рецепт ниже</small></div><div></div>';
      slots.appendChild(s);
    });
    const rc = $('#recipes'); rc.textContent = '';
    DISHES.forEach((d) => {
      const lock = S.level < d.lvl; const ok = Object.entries(d.need).every(([k, n]) => have(k) >= n);
      const row = document.createElement('div'); row.className = 'item'; row.style.opacity = lock ? '.55' : '';
      const need = Object.entries(d.need).map(([k, n]) => ITEMS[k].emoji + have(k) + '/' + n).join('  ');
      row.innerHTML = '<div class="ic">' + d.emoji + '</div><div class="tt"><b>' + d.name + '</b><small>' + need + ' · ' + d.time + ' с · продажа ~' + d.sell + ' 🪙</small></div><div class="go"></div>';
      const b = document.createElement('button'); b.type = 'button'; b.className = 'btn' + (ok && !lock ? ' pri' : '');
      b.textContent = lock ? '🔒 ур. ' + d.lvl : 'Готовить'; b.disabled = lock || !ok; b.onclick = () => startCook(d.id);
      row.querySelector('.go').appendChild(b); rc.appendChild(row);
    });
    updateKitchenLive(now());
  }
  function updateKitchenLive(t) {
    $$('#slots .slot.busy').forEach((s) => {
      const c = S.cook[Number(s.dataset.i)]; const d = c && DISHES.find((x) => x.id === c.dish); if (!d) return;
      const left = c.doneAt - t; const done = left <= 0;
      s.classList.toggle('done', done);
      s.querySelector('small').textContent = done ? 'Готово! 🍽' : 'Готовится… ' + fmt(left);
      s.querySelector('.bar-line i').style.width = (done ? 100 : (1 - left / (d.time * 1000)) * 100) + '%';
      s.querySelector('[data-role="take"]').disabled = !done;
    });
  }
  function startCook(id) {
    const d = DISHES.find((x) => x.id === id); const free = S.cook.findIndex((c) => !c);
    if (S.level < d.lvl) return;
    if (free < 0) { toast('Обе плиты заняты'); sfx('error'); return; }
    if (!Object.entries(d.need).every(([k, n]) => have(k) >= n)) { sfx('error'); toast('Не хватает продуктов'); return; }
    Object.entries(d.need).forEach(([k, n]) => take(k, n));
    S.cook[free] = { dish: id, doneAt: now() + d.time * 1000 };
    sfx('plant'); say('Начинаю готовить ' + d.name + '! ' + d.emoji, 'happy', 3600); updateAll(); save();
  }
  function takeCook(i) {
    const c = S.cook[i]; const d = c && DISHES.find((x) => x.id === c.dish); if (!d || now() < c.doneAt) return;
    addItem(d.id, 1); S.cook[i] = null; S.stats.cooked++; addXp(Math.max(2, Math.round(d.sell / 8)));
    sfx('harvest'); say(line('cook'), 'happy', 3600); confetti(20); updateAll(); checkAch(); save();
  }

  // ---------- амбар и рынок ----------
  function marketStep() {
    Object.keys(ITEMS).forEach((k) => {
      const m = S.market.mult[k] || 1; S.market.prev[k] = m;
      S.market.mult[k] = clamp(m + (1 - m) * 0.2 + rnd(-0.16, 0.16), 0.6, 1.6);
    });
  }
  function renderBarn() {
    const box = $('#barn'); box.textContent = '';
    const ids = Object.keys(ITEMS).filter((k) => have(k) > 0);
    $('#capTxt').textContent = 'Лимит на вид: ' + invCap();
    if (!ids.length) { const e = document.createElement('div'); e.className = 'hint'; e.textContent = 'Амбар пуст. Соберите урожай 🌾'; box.appendChild(e); return; }
    ids.forEach((id) => {
      const it = ITEMS[id]; const m = S.market.mult[id] || 1; const pv = S.market.prev[id] || m;
      const cls = m > pv + 0.004 ? 'up' : m < pv - 0.004 ? 'down' : '';
      const arrow = cls === 'up' ? '▲' : cls === 'down' ? '▼' : '●';
      const row = document.createElement('div'); row.className = 'item';
      row.innerHTML = '<div class="ic">' + it.emoji + '</div><div class="tt"><b>' + it.name + ' × ' + have(id) + '</b><small class="price ' + cls + '">' + arrow + ' ' + priceOf(id) + ' 🪙 за шт. (×' + m.toFixed(2) + ')</small></div><div class="go"></div>';
      const go = row.querySelector('.go');
      const b1 = document.createElement('button'); b1.type = 'button'; b1.className = 'btn'; b1.textContent = '1 шт.'; b1.onclick = () => sell(id, 1);
      const b2 = document.createElement('button'); b2.type = 'button'; b2.className = 'btn pri'; b2.textContent = 'Все'; b2.onclick = () => sell(id, have(id));
      go.appendChild(b1); go.appendChild(b2); box.appendChild(row);
    });
  }
  function sell(id, n, quiet) {
    n = Math.min(n, have(id)); if (n <= 0) return 0;
    const total = priceOf(id) * n; take(id, n); gain(total); S.stats.sold += n;
    if (!quiet) { sfx('coin'); const r = $('#coins').getBoundingClientRect(); burst(r.left + 10, r.bottom, '🪙', Math.min(10, 2 + n)); updateAll(); save(); }
    return total;
  }
  $('#btnSellAll').addEventListener('click', () => {
    let total = 0;
    Object.keys(ITEMS).forEach((k) => { total += sell(k, have(k), true); });
    if (total) { sfx('coin'); const r = $('#coins').getBoundingClientRect(); burst(r.left + 10, r.bottom, '🪙', 12); say('Продано на ' + total + ' 🪙!', 'happy', 3200); updateAll(); save(); }
    else { sfx('error'); toast('Продавать нечего'); }
  });

  // ---------- заказы ----------
  function wpick(pool) { let t = pool.reduce((s, x) => s + x.w, 0); let r = Math.random() * t; for (const x of pool) { r -= x.w; if (r <= 0) return x; } return pool[0]; }
  function genOrder() {
    let pool = CROPS.filter((c) => c.lvl <= S.level).map((c) => ({ id: c.id, w: Math.max(1, 10 - c.lvl) }));
    ANIMALS.forEach((a) => { if (S.animals[a.id] > 0) pool.push({ id: a.prod, w: 5 }); });
    if (S.level >= 3) DISHES.filter((d) => d.lvl <= S.level).forEach((d) => pool.push({ id: d.id, w: 3 }));
    const lines = []; const count = Math.random() < 0.4 ? 2 : 1;
    for (let k = 0; k < count && pool.length; k++) {
      const it = wpick(pool); pool = pool.filter((x) => x.id !== it.id);
      const base = ITEMS[it.id].base; const qty = base < 30 ? rint(2, 5) : base < 150 ? rint(1, 3) : 1;
      lines.push({ id: it.id, qty });
    }
    const value = lines.reduce((s, l) => s + ITEMS[l.id].base * l.qty, 0);
    const coins = Math.round(value * rnd(1.35, 1.8) + 8);
    return { id: Math.random().toString(36).slice(2, 8), npc: Math.floor(Math.random() * NPCS.length), q: pick(ORDER_QUOTES), lines, coins, xp: Math.max(2, Math.round(coins / 7)), gems: Math.random() < 0.12 ? rint(1, 2) : 0 };
  }
  function renderOrders() {
    const box = $('#orders'); box.textContent = '';
    if (!S.orders.length) { const e = document.createElement('div'); e.className = 'hint'; e.textContent = 'Новые заказы скоро появятся… ♪'; box.appendChild(e); return; }
    S.orders.forEach((o) => {
      const npc = NPCS[o.npc]; const ok = o.lines.every((l) => have(l.id) >= l.qty);
      const row = document.createElement('div'); row.className = 'item order';
      const tags = o.lines.map((l) => '<span class="tag ' + (have(l.id) >= l.qty ? 'ok' : 'no') + '">' + ITEMS[l.id].emoji + ' ' + Math.min(have(l.id), l.qty) + '/' + l.qty + '</span>').join('');
      row.innerHTML = '<div class="npc">' + npc.e + '</div><div class="tt"><b>' + npc.n + '</b><span class="quote">«' + o.q + '»</span><div class="req">' + tags + '</div><small>🪙 ' + o.coins + ' · ⭐ ' + o.xp + (o.gems ? ' · 💎 ' + o.gems : '') + '</small><div class="row-btns"></div></div>';
      const bt = row.querySelector('.row-btns');
      const d = document.createElement('button'); d.type = 'button'; d.className = 'btn' + (ok ? ' pri' : ''); d.textContent = 'Выполнить'; d.disabled = !ok; d.onclick = () => deliver(o.id);
      const s = document.createElement('button'); s.type = 'button'; s.className = 'btn'; s.textContent = 'Пропустить'; s.onclick = () => { S.orders = S.orders.filter((x) => x.id !== o.id); S.orderNext = now() + 10000; sfx('click'); renderOrders(); save(); };
      bt.appendChild(d); bt.appendChild(s); box.appendChild(row);
    });
  }
  function deliver(id) {
    const o = S.orders.find((x) => x.id === id); if (!o) return;
    if (!o.lines.every((l) => have(l.id) >= l.qty)) { sfx('error'); toast('Не хватает предметов'); return; }
    o.lines.forEach((l) => take(l.id, l.qty)); gain(o.coins); S.gems += o.gems; S.stats.orders++; addXp(o.xp);
    S.orders = S.orders.filter((x) => x !== o); S.orderNext = now() + 8000;
    sfx('cheer'); confetti(35); say(line('order'), 'happy', 4200);
    toast(NPCS[o.npc].e + ' ' + NPCS[o.npc].n + ': «Спасибо!» +' + o.coins + ' 🪙' + (o.gems ? ' +' + o.gems + ' 💎' : ''));
    updateAll(); checkAch(); save();
  }

  // ---------- улучшения и награды ----------
  function renderUpgrades() {
    const box = $('#upgrades'); box.textContent = '';
    const mk = (ic, name, desc, lvl, max, cost, fn) => {
      const row = document.createElement('div'); row.className = 'item';
      let pips = ''; for (let k = 0; k < max; k++) pips += '<i class="' + (k < lvl ? 'on' : '') + '"></i>';
      row.innerHTML = '<div class="ic">' + ic + '</div><div class="tt"><b>' + name + ' · ур. ' + lvl + '/' + max + '</b><small>' + desc + '</small><div class="upg-lv">' + pips + '</div></div><div class="go"></div>';
      const b = document.createElement('button'); b.type = 'button'; b.className = 'btn pri';
      if (lvl >= max) { b.textContent = 'Макс.'; b.disabled = true; } else { b.textContent = cost + ' 🪙'; b.disabled = S.coins < cost; b.onclick = fn; }
      row.querySelector('.go').appendChild(b); box.appendChild(row);
    };
    mk('🚿', 'Лейка', 'Полив сокращает время на ' + Math.round(canCut() * 100) + '%' + (S.upg.can < 5 ? ' → ' + Math.round((canCut() + 0.07) * 100) + '%' : ''), S.upg.can, 5, CAN_COST[S.upg.can],
      () => { if (S.coins < CAN_COST[S.upg.can]) return; S.coins -= CAN_COST[S.upg.can]; S.upg.can++; sfx('coin'); confetti(20); updateAll(); save(); });
    mk('🏚️', 'Амбар', 'Лимит на каждый вид: ' + invCap() + (S.upg.barn < 5 ? ' → ' + (invCap() + 25) : ''), S.upg.barn, 5, BARN_COST[S.upg.barn],
      () => { if (S.coins < BARN_COST[S.upg.barn]) return; S.coins -= BARN_COST[S.upg.barn]; S.upg.barn++; sfx('coin'); confetti(20); updateAll(); save(); });
    const open = S.plots.filter((p) => p.open).length;
    const info = document.createElement('div'); info.className = 'item';
    info.innerHTML = '<div class="ic">🟫</div><div class="tt"><b>Грядки: ' + open + ' / ' + PLOTS + '</b><small>Закрытые грядки на поле покупаются нажатием на 🔒</small></div><div></div>';
    box.appendChild(info);
    const tip = document.createElement('div'); tip.className = 'item';
    tip.innerHTML = '<div class="ic">💎</div><div class="tt"><b>Кристаллы</b><small>Дают уровни, награды и бонусы. Тратьте на «⚡ Мгновенно» и на образ героини в ⚙.</small></div><div></div>';
    box.appendChild(tip);
  }
  function renderAch() {
    const box = $('#achs'); if (!box) return; box.textContent = '';
    ACHS.forEach((a) => {
      const got = !!S.ach[a.id]; const row = document.createElement('div'); row.className = 'item ach ' + (got ? 'got' : 'locked');
      row.innerHTML = '<div class="ic">' + (got ? '🏆' : '🔒') + '</div><div class="tt"><b>' + a.n + '</b><small>' + a.d + '</small></div><div class="tag">' + (got ? '✓' : '+' + a.g + ' 💎') + '</div>';
      box.appendChild(row);
    });
  }

  // ---------- бонус, настройки ----------
  const DAILY = [{ c: 30, g: 1 }, { c: 50, g: 1 }, { c: 80, g: 1 }, { c: 120, g: 2 }, { c: 170, g: 2 }, { c: 230, g: 3 }, { c: 320, g: 6 }];
  const nextStreak = () => (S.daily.last === dkey() ? S.daily.streak : (S.daily.last === yesterday() ? S.daily.streak + 1 : 1));
  const yesterday = () => { const d = new Date(); d.setDate(d.getDate() - 1); return dkey(d); };
  function openDaily() {
    const claimed = S.daily.last === dkey(); const ns = nextStreak(); const cur = (ns - 1) % 7;
    const box = $('#days'); box.textContent = '';
    DAILY.forEach((d, i) => {
      const el = document.createElement('div'); el.className = 'day' + (i === cur && !claimed ? ' cur' : '') + (i < cur || (claimed && i <= cur) ? ' past' : '');
      el.innerHTML = '<b>День ' + (i + 1) + '</b><span>🪙 ' + d.c + '</span><span>💎 ' + d.g + '</span>';
      box.appendChild(el);
    });
    const b = $('#btnClaim'); b.disabled = claimed; b.textContent = claimed ? 'Уже получено — приходите завтра' : 'Забрать · день ' + ns;
    $('#mDaily').hidden = false;
  }
  $('#btnClaim').addEventListener('click', () => {
    if (S.daily.last === dkey()) return;
    const ns = nextStreak(); const r = DAILY[(ns - 1) % 7];
    S.daily = { last: dkey(), streak: ns }; S.coins += r.c; S.gems += r.g;
    sfx('cheer'); confetti(70); say(line('daily'), 'happy', 5000); toast('🎁 День ' + ns + ': +' + r.c + ' 🪙, +' + r.g + ' 💎');
    $('#mDaily').hidden = true; updateAll(); checkAch(); save();
  });

  function renderSettings() {
    $('#inName').value = S.set.name; $('#inRibbon').checked = S.set.ribbon;
    const hs = $('#hairs'); hs.textContent = '';
    Object.entries(HAIRS).forEach(([id, h]) => {
      const un = S.set.unlocked.includes('hair:' + id); const b = document.createElement('button'); b.type = 'button';
      b.className = 'sw' + (S.set.hair === id ? ' on' : '') + (un ? '' : ' lock'); b.style.background = h.c; b.title = un ? id : id + ' · ' + h.gem + ' 💎';
      b.onclick = () => {
        if (!un) { if (S.gems < h.gem) { sfx('error'); toast('Нужно ' + h.gem + ' 💎'); return; } S.gems -= h.gem; S.set.unlocked.push('hair:' + id); sfx('coin'); }
        S.set.hair = id; applyLook(); renderSettings(); renderTop(); save(); say('Мне идёт? ✨', 'happy', 3000);
      };
      hs.appendChild(b);
    });
    const es = $('#earsSeg'); es.textContent = '';
    Object.entries(EARS).forEach(([id, e]) => {
      const un = S.set.unlocked.includes('ears:' + id); const b = document.createElement('button'); b.type = 'button';
      b.className = 'btn' + (S.set.ears === id ? ' pri' : ''); b.textContent = e.name + (un ? '' : ' · ' + e.gem + ' 💎');
      b.onclick = () => {
        if (!un) { if (S.gems < e.gem) { sfx('error'); toast('Нужно ' + e.gem + ' 💎'); return; } S.gems -= e.gem; S.set.unlocked.push('ears:' + id); sfx('coin'); }
        S.set.ears = id; applyLook(); renderSettings(); renderTop(); save(); say(id === 'none' ? 'Снова без ушек.' : 'Ня~! Ушки на месте! 🐾', 'happy', 3200);
      };
      es.appendChild(b);
    });
  }
  $('#inName').addEventListener('change', (e) => { S.set.name = (e.target.value || 'Лостик').trim().slice(0, 16) || 'Лостик'; applyLook(); save(); });
  $('#inRibbon').addEventListener('change', (e) => { S.set.ribbon = e.target.checked; applyLook(); save(); });
  $('#btnExport').addEventListener('click', () => { $('#saveBox').value = JSON.stringify(S); $('#saveBox').select(); toast('Сохранение выгружено в поле'); });
  $('#btnImport').addEventListener('click', () => {
    try { const raw = JSON.parse($('#saveBox').value); S = sanitize(raw); loaded = true; applyLook(); updateAll(); flush(); toast('Сохранение загружено'); renderSettings(); }
    catch (_) { sfx('error'); toast('Не удалось прочитать сохранение'); }
  });
  let resetAt = 0;
  $('#btnReset').addEventListener('click', (e) => {
    const t = now(); const b = e.currentTarget;
    if (t - resetAt > 4000) { resetAt = t; b.textContent = 'Нажмите ещё раз — удалить всё'; setTimeout(() => { b.textContent = 'Сбросить прогресс'; }, 4000); return; }
    S = fresh(); resetAt = 0; b.textContent = 'Сбросить прогресс'; applyLook(); updateAll(); flush(); say('Начинаем с чистого листа! 🌱', 'happy', 4000); renderSettings();
  });
  $('#btnDaily').addEventListener('click', () => { sfx('click'); openDaily(); });
  $('#btnSettings').addEventListener('click', () => { sfx('click'); renderSettings(); $('#mSettings').hidden = false; });
  $('#btnSound').addEventListener('click', () => { S.set.sound = !S.set.sound; renderTop(); save(); sfx('click'); });
  $$('.modal').forEach((m) => {
    m.addEventListener('click', (e) => { if (e.target === m || e.target.closest('[data-close]')) m.hidden = true; });
  });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') $$('.modal').forEach((m) => { m.hidden = true; }); });
  function talk() {
    sfx('click'); const r = mascot.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height * 0.3, '💖', 5);
    say(Math.random() < 0.5 ? line('poke') : line('idle'), 'happy', 4200);
  }
  mascot.addEventListener('click', talk); $('#btnTalk').addEventListener('click', talk);

  // ---------- вкладки ----------
  $$('.tabs').forEach((nav) => {
    nav.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-tab]'); if (!b) return; sfx('click');
      nav.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
      Array.from(nav.parentElement.children).filter((x) => x.dataset && x.dataset.pane).forEach((p) => { p.hidden = p.dataset.pane !== b.dataset.tab; });
      if (b.dataset.tab === 'ach') renderAch();
    });
  });

  // ---------- общий цикл ----------
  function updateAll() {
    renderTop(); updateTools(); updatePlots(now()); renderYard(); renderKitchen(); renderBarn(); renderOrders(); renderUpgrades();
  }
  function weatherTick(t) {
    const wt = $('#weatherTxt');
    if (weather.type !== 'clear' && t > weather.until) {
      weather.type = 'clear'; weather.next = t + rint(150000, 320000); fxState.rain = false; fxState.petalRate = 1.4; wt.textContent = 'Ясно';
    } else if (weather.type === 'clear' && t > weather.next) {
      if (Math.random() < 0.6) {
        weather.type = 'rain'; weather.until = t + 35000; fxState.rain = true; wt.textContent = 'Дождь ☔';
        S.plots.forEach((pl) => { if (pl.crop && !pl.w && t - pl.at < pl.dur) { pl.at -= (pl.dur - (t - pl.at)) * canCut(); pl.w = true; } });
        toast('☔ Дождь! Все грядки политы'); say(line('rain'), 'wow', 4500); updateAll(); save();
      } else {
        weather.type = 'sakura'; weather.until = t + 45000; fxState.petalRate = 16; wt.textContent = 'Сакура 🌸';
        toast('🌸 Ветер сакуры: цены продажи +10%'); say(line('sakura'), 'wow', 4500); renderBarn();
      }
    }
  }
  const PHASES = { dawn: 'Рассвет', day: 'День', dusk: 'Закат', night: 'Ночь' };
  let phase = '';
  function clockTick() {
    const d = new Date(); const h = d.getHours();
    $('#clockTxt').textContent = String(h).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    const p = h >= 5 && h < 8 ? 'dawn' : h >= 8 && h < 17 ? 'day' : h >= 17 && h < 21 ? 'dusk' : 'night';
    if (p !== phase) {
      const first = phase === ''; phase = p; document.body.dataset.phase = p; $('#phaseTxt').textContent = PHASES[p];
      fxState.night = p === 'night'; if (!first && p === 'night') say(line('night'), 'neutral', 5000);
    }
  }
  let tickN = 0;
  function tick() {
    if (!loaded) return;
    const t = now(); tickN++;
    updatePlots(t); updateYardLive(); updateKitchenLive(t); renderTop();
    if (t - S.market.at > 100000) { marketStep(); S.market.at = t; renderBarn(); save(); }
    if (S.orders.length < 3 && t >= S.orderNext) {
      const o = genOrder(); S.orders.push(o); S.orderNext = t + 25000; renderOrders(); sfx('click');
      toast('📜 Новый заказ от ' + NPCS[o.npc].e + ' ' + NPCS[o.npc].n); save();
    }
    weatherTick(t);
    if (tickN % 3 === 0) { clockTick(); checkAch(); }
    if (tickN % 15 === 0) { renderOrders(); renderUpgrades(); }
    if (t - lastSay > 34000) say(line('idle'), 'neutral', 5200);
  }

  function start(raw, migrated) {
    S = sanitize(raw); loaded = true;
    Object.keys(ITEMS).forEach((k) => { if (S.market.mult[k] == null) { S.market.mult[k] = 1; S.market.prev[k] = 1; } });
    buildField(); applyLook(); clockTick(); updateAll(); renderAch();
    const t = now(); const ripe = S.plots.filter((p) => p.crop && t - p.at >= p.dur).length;
    if (!raw) { say('Привет! Я ' + S.set.name + '. Выбери 🥕 сверху и нажми на грядку~', 'happy', 8000); flush(); }
    else if (ripe) say('С возвращением! Пока тебя не было, созрело грядок: ' + ripe + ' 🌾', 'wow', 7000);
    else say('С возвращением на ферму! 🌸', 'happy', 5000);
    if (migrated) toast('Прогресс старой фермы перенесён');
    setInterval(tick, 400);
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) flush();
    else store.get(KEY, (raw) => { if (raw && loaded && raw.savedAt > S.savedAt) { S = sanitize(raw); applyLook(); updateAll(); } });
  });
  addEventListener('pagehide', flush); addEventListener('beforeunload', flush);
  store.get(KEY, (raw) => {
    if (raw) start(raw, false);
    else store.get(OLD_KEY, (old) => { if (old) { start(old, true); flush(); } else start(null, false); });
  });
})();
