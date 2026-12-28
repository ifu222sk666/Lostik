/* Lostik — аркадные игры: сапёр, 2048, змейка, память. Рекорды хранятся локально и подписаны. */
(() => {
  'use strict';

  const KEY = 'lostikArcade';
  const BAK = 'lostikArcadeBak';
  const G = () => globalThis.LostikGuard;
  const hasChrome = typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local;
  const rint = (n) => Math.floor(globalThis.crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296 * n);

  const store = {
    get(cb) {
      if (hasChrome) chrome.storage.local.get([KEY, BAK], (d) => cb(d || {}));
      else { try { cb({ [KEY]: JSON.parse(localStorage.getItem(KEY)), [BAK]: JSON.parse(localStorage.getItem(BAK)) }); } catch (_) { cb({}); } }
    },
    set(o) { if (hasChrome) chrome.storage.local.set(o); else { try { Object.keys(o).forEach((k) => localStorage.setItem(k, JSON.stringify(o[k]))); } catch (_) {} } }
  };
  const okSig = (s) => { const g = G(); return !!(g && s && typeof s === 'object' && typeof s.sig === 'string' && g.same(g.sign('arcade', g.canon(s)), s.sig)); };
  const BEST_KEYS = ['mines_0', 'mines_1', 'mines_2', 'g2048', 'snake_0', 'snake_1', 'memory_0', 'memory_1'];
  const fresh = () => ({ v: 1, plays: 0, best: {}, rev: 0 });
  function sanitize(s) {
    const o = fresh(); o.plays = Math.max(0, Math.floor(Number(s.plays)) || 0); o.rev = Math.max(0, Math.floor(Number(s.rev)) || 0);
    BEST_KEYS.forEach((k) => { const n = Number(s.best && s.best[k]); if (Number.isFinite(n) && n > 0) o.best[k] = n; });
    return o;
  }

  // общее состояние рекордов: одно на все игры, подгружается один раз
  const shared = { S: fresh(), loaded: false, waiters: [], myId: 'ar' + Math.random().toString(36).slice(2, 8), t: 0 };
  function load(cb) {
    if (shared.loaded) { cb(); return; }
    shared.waiters.push(cb);
    if (shared.waiters.length > 1) return;
    store.get((d) => {
      const raw = d[KEY], bak = d[BAK];
      if (raw && okSig(raw)) shared.S = sanitize(raw); else if (bak && okSig(bak)) shared.S = sanitize(bak);
      shared.loaded = true; shared.waiters.splice(0).forEach((f) => f());
    });
    if (hasChrome && chrome.storage.onChanged) chrome.storage.onChanged.addListener((ch, area) => {
      if (area !== 'local' || !ch[KEY] || !ch[KEY].newValue || !shared.loaded) return;
      const nv = ch[KEY].newValue; if (nv._by === shared.myId) return;
      if (okSig(nv)) shared.S = sanitize(nv);
    });
  }
  function persist() {
    const g = G(); if (!g) return;
    shared.S.rev++;
    const out = JSON.parse(JSON.stringify(shared.S)); out.sig = g.sign('arcade', g.canon(out));
    store.set({ [KEY]: { ...out, _by: shared.myId, _at: Date.now() }, [BAK]: out });
    if (globalThis.LostikPlayer) globalThis.LostikPlayer.snapshot('arcade', out);
  }
  function record(key, value, lowerIsBetter) {
    const S = shared.S; S.plays++;
    const old = S.best[key]; let isNew = false;
    if (value > 0 && (old === undefined || (lowerIsBetter ? value < old : value > old))) { S.best[key] = value; isNew = true; }
    clearTimeout(shared.t); shared.t = setTimeout(persist, 200);
    return isNew;
  }
  const bestOf = (k) => shared.S.best[k];

  const CSS = `
.ar { display: grid; gap: 12px; justify-items: center; color: var(--p-ink); font-size: 13px; }
.ar * { box-sizing: border-box; }
.ar-top { width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.ar-back { border: 0; background: 0; color: var(--p-muted); font: inherit; cursor: pointer; padding: 2px 0; }
.ar-back:hover { color: var(--p-ink); }
.ar-title { font-size: 16px; font-weight: 700; }
.ar-bar { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; justify-content: center; }
.ar-stat { padding: 4px 10px; border: 1px solid var(--p-line); border-radius: 4px; background: var(--p-surface); font-variant-numeric: tabular-nums; min-width: 78px; text-align: center; }
.ar-stat small { display: block; color: var(--p-muted); font-size: 10px; }
.ar-stat b { font-size: 15px; }
.ar button.b { border: 1px solid var(--p-line); background: var(--p-surface-2); color: var(--p-ink); font: inherit; padding: 6px 12px; border-radius: 4px; cursor: pointer; }
.ar button.b:hover { border-color: var(--p-accent); }
.ar button.b.sel { border-color: var(--p-accent); box-shadow: inset 0 -2px 0 var(--p-accent); }
.ar-msg { min-height: 20px; text-align: center; color: var(--p-muted); }
.ar-msg.win { color: #7fd48b; } .ar-msg.lose { color: #e0897f; }
.ar-help { max-width: 480px; text-align: center; color: var(--p-muted); font-size: 12px; line-height: 1.5; }
.mn { display: grid; gap: 1px; padding: 6px; background: var(--p-line); border-radius: 4px; user-select: none; }
.mn-c { width: 26px; height: 26px; display: grid; place-items: center; font: 700 14px system-ui, sans-serif; background: #8a96a6; color: #111; border: 0; padding: 0; cursor: pointer; border-radius: 0; }
.mn-c:hover:not(.open) { background: #9aa6b6; }
.mn-c.open { background: var(--p-surface); cursor: default; }
.mn-c.boom { background: #b3262e; }
.mn-c[data-n="1"] { color: #4f8ff7; } .mn-c[data-n="2"] { color: #4caf61; } .mn-c[data-n="3"] { color: #e0584f; } .mn-c[data-n="4"] { color: #8a6cd6; } .mn-c[data-n="5"] { color: #d9923a; } .mn-c[data-n="6"] { color: #2fb3b3; } .mn-c[data-n="7"] { color: var(--p-ink); } .mn-c[data-n="8"] { color: var(--p-muted); }
.t48 { background: var(--p-line); border-radius: 4px; touch-action: none; user-select: none; overflow: hidden; }
.sn { border: 1px solid var(--p-line); border-radius: 4px; background: #14171c; display: block; }
.pad { display: grid; grid-template-columns: repeat(3, 44px); gap: 4px; }
.pad button { height: 38px; } .pad .sp { visibility: hidden; }
.mm { display: grid; gap: 8px; padding: 8px; background: var(--p-line); border-radius: 4px; }
.mm-c { width: 62px; height: 62px; border: 0; border-radius: 3px; background: #5b6a80; color: transparent; font-size: 30px; cursor: pointer; padding: 0; display: grid; place-items: center; transition: background .15s; }
.mm-c:hover:not(.up) { background: #6c7c94; }
.mm-c.up { background: var(--p-surface); color: inherit; cursor: default; }
.mm-c.done { background: color-mix(in srgb, var(--p-accent) 28%, var(--p-surface)); color: inherit; }
`;

  function shell(container, title, help) {
    container.textContent = '';
    const st = document.createElement('style'); st.textContent = CSS; container.appendChild(st);
    const root = document.createElement('div'); root.className = 'ar';
    root.innerHTML = '<div class="ar-top"><button type="button" class="ar-back" data-r="back">← К списку игр</button><span class="ar-title"></span><span style="width:90px"></span></div>' +
      '<div class="ar-help"></div><div class="ar-bar" data-r="bar"></div><div data-r="board"></div><div class="ar-msg" data-r="msg"></div>';
    root.querySelector('.ar-title').textContent = title; root.querySelector('.ar-help').textContent = help;
    container.appendChild(root);
    const r = {}; root.querySelectorAll('[data-r]').forEach((n) => { r[n.dataset.r] = n; });
    r.say = (t, k) => { r.msg.textContent = t; r.msg.className = 'ar-msg' + (k ? ' ' + k : ''); };
    r.stat = (label, id) => { const d = document.createElement('div'); d.className = 'ar-stat'; d.innerHTML = '<small></small><b>0</b>'; d.firstChild.textContent = label; d.dataset.id = id; r.bar.appendChild(d); return (v) => { d.lastChild.textContent = v; }; };
    r.btn = (label, fn, cls) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'b' + (cls ? ' ' + cls : ''); b.textContent = label; b.addEventListener('click', fn); r.bar.appendChild(b); return b; };
    return r;
  }
  const fmtT = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');

  // ---------------- сапёр ----------------
  function mines(container, opts) {
    const LV = [{ w: 9, h: 9, m: 10, n: 'Новичок' }, { w: 12, h: 12, m: 26, n: 'Любитель' }, { w: 16, h: 16, m: 48, n: 'Эксперт' }];
    const r = shell(container, 'Сапёр', 'Левая кнопка — открыть клетку, правая — поставить флажок (на телефоне включите режим «Флажок»). Цифра показывает, сколько мин вокруг. Первый клик всегда безопасный.');
    let lv = 0, cells = [], over = false, started = false, flagMode = false, t0 = 0, timer = 0, opened = 0, flags = 0;
    const setMines = r.stat('Мин осталось', 'm'), setTime = r.stat('Время', 't'), setBest = r.stat('Рекорд', 'b');
    const lvBtns = LV.map((l, i) => r.btn(l.n, () => { lv = i; reset(); }));
    const fb = r.btn('Флажок: выкл', () => { flagMode = !flagMode; fb.textContent = 'Флажок: ' + (flagMode ? 'вкл' : 'выкл'); fb.classList.toggle('sel', flagMode); });
    r.btn('Новая игра', () => reset());
    const grid = document.createElement('div'); grid.className = 'mn'; r.board.appendChild(grid);
    function reset() {
      clearInterval(timer); timer = 0; over = false; started = false; opened = 0; flags = 0; setTime('0:00');
      const L = LV[lv]; lvBtns.forEach((b, i) => b.classList.toggle('sel', i === lv));
      cells = []; grid.textContent = ''; grid.style.gridTemplateColumns = 'repeat(' + L.w + ', 26px)';
      for (let i = 0; i < L.w * L.h; i++) {
        const el = document.createElement('button'); el.type = 'button'; el.className = 'mn-c'; el.dataset.i = i;
        grid.appendChild(el); cells.push({ el, mine: false, open: false, flag: false, n: 0 });
      }
      setMines(L.m); const b = bestOf('mines_' + lv); setBest(b ? fmtT(b) : '—'); r.say('Откройте любую клетку, чтобы начать.');
    }
    const nbrs = (i) => { const L = LV[lv], x = i % L.w, y = Math.floor(i / L.w), o = []; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < L.w && ny < L.h) o.push(ny * L.w + nx); } return o; };
    function plant(safe) {
      const L = LV[lv], ban = new Set([safe, ...nbrs(safe)]); let put = 0;
      while (put < L.m) { const i = rint(L.w * L.h); if (ban.has(i) || cells[i].mine) continue; cells[i].mine = true; put++; }
      cells.forEach((c, i) => { c.n = nbrs(i).filter((j) => cells[j].mine).length; });
    }
    function open(i) {
      const c = cells[i]; if (c.open || c.flag) return;
      c.open = true; opened++; c.el.classList.add('open');
      if (c.n) { c.el.textContent = c.n; c.el.dataset.n = c.n; } else nbrs(i).forEach(open);
    }
    function end(win) {
      over = true; clearInterval(timer); timer = 0;
      cells.forEach((c) => { if (c.mine) { c.el.textContent = win ? '🚩' : '💣'; if (!win && !c.flag) c.el.classList.add('open'); } });
      const secs = Math.floor((Date.now() - t0) / 1000);
      if (win) { const nb = record('mines_' + lv, secs, true); r.say('Победа за ' + fmtT(secs) + (nb ? ' — новый рекорд!' : '.'), 'win'); setBest(fmtT(bestOf('mines_' + lv))); }
      else { record('mines_x', 0, false); r.say('Мина! Попробуйте ещё раз.', 'lose'); }
    }
    function click(i, right) {
      if (over) return; const c = cells[i];
      if (right || flagMode) {
        if (c.open) return; c.flag = !c.flag; flags += c.flag ? 1 : -1; c.el.textContent = c.flag ? '🚩' : ''; setMines(LV[lv].m - flags); return;
      }
      if (c.flag || c.open) return;
      if (!started) { started = true; plant(i); t0 = Date.now(); timer = setInterval(() => setTime(fmtT((Date.now() - t0) / 1000)), 500); r.say(''); }
      if (c.mine) { c.el.classList.add('boom'); end(false); return; }
      open(i);
      if (opened === LV[lv].w * LV[lv].h - LV[lv].m) end(true);
    }
    grid.addEventListener('click', (e) => { const b = e.target.closest('.mn-c'); if (b) click(Number(b.dataset.i), false); });
    grid.addEventListener('contextmenu', (e) => { const b = e.target.closest('.mn-c'); if (b) { e.preventDefault(); click(Number(b.dataset.i), true); } });
    r.back.addEventListener('click', () => { if (opts.onBack) opts.onBack(); });
    load(() => reset());
    return { start() {}, stop() { clearInterval(timer); timer = 0; if (started && !over) { over = true; } } };
  }

  // ---------------- 2048 ----------------
  function g2048(container, opts) {
    const r = shell(container, '2048', 'Стрелки или WASD (на телефоне — свайп) сдвигают все плитки в одну сторону. Одинаковые числа сливаются в одно, а новая плитка появляется с мигающей рамкой. Соберите 2048.');
    const setScore = r.stat('Счёт', 's'), setBest = r.stat('Рекорд', 'b');
    r.btn('Новая игра', () => reset());
    const SZ = 80, GAP = 8, T = 130;
    const frame = document.createElement('div'); frame.className = 't48'; frame.style.cssText = 'position:relative;width:' + (4 * SZ + 5 * GAP) + 'px;height:' + (4 * SZ + 5 * GAP) + 'px;display:block;padding:0;';
    for (let i = 0; i < 16; i++) { const c = document.createElement('div'); c.className = 'cell'; c.style.cssText = 'position:absolute;width:' + SZ + 'px;height:' + SZ + 'px;left:' + (GAP + (i % 4) * (SZ + GAP)) + 'px;top:' + (GAP + Math.floor(i / 4) * (SZ + GAP)) + 'px;background:var(--p-surface);border-radius:3px;'; frame.appendChild(c); }
    const layer = document.createElement('div'); layer.style.cssText = 'position:absolute;inset:0;'; frame.appendChild(layer);
    const over = document.createElement('div'); over.className = 't48-over'; over.hidden = true; frame.appendChild(over);
    r.board.appendChild(frame);
    const pad = document.createElement('div'); pad.className = 'pad'; pad.style.marginTop = '8px';
    [['', 'sp'], ['↑', 'u'], ['', 'sp'], ['←', 'l'], ['↓', 'd'], ['→', 'rr']].forEach(([t, k]) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'b' + (k === 'sp' ? ' sp' : ''); b.textContent = t; b.dataset.k = k; pad.appendChild(b); });
    r.board.appendChild(pad);
    const st = document.createElement('style');
    st.textContent = `
.t48-tile { position: absolute; left: 0; top: 0; width: ${SZ}px; height: ${SZ}px; display: grid; place-items: center; border-radius: 3px; font: 700 26px system-ui, sans-serif; color: var(--p-ink); background: var(--p-surface-2); transition: transform ${T}ms ease-out; will-change: transform; }
.t48-tile i { font-style: normal; display: block; }
.t48-tile.spawn i { animation: t48-spawn .22s ease-out; }
.t48-tile.merge i { animation: t48-pop .2s ease-out; }
.t48-tile.fresh { box-shadow: 0 0 0 2px #fff; }
.t48-tile[data-v="2"] { background: #dcd5c6; color: #3b3630; } .t48-tile[data-v="4"] { background: #d3c6a8; color: #3b3630; } .t48-tile[data-v="8"] { background: #e0a060; color: #fff; } .t48-tile[data-v="16"] { background: #e68a4c; color: #fff; }
.t48-tile[data-v="32"] { background: #e6694c; color: #fff; } .t48-tile[data-v="64"] { background: #d9482e; color: #fff; } .t48-tile[data-v="128"] { background: #d8c05a; color: #fff; font-size: 22px; } .t48-tile[data-v="256"] { background: #cfb63d; color: #fff; font-size: 22px; }
.t48-tile[data-v="512"] { background: #c4aa22; color: #fff; font-size: 22px; } .t48-tile[data-v="1024"] { background: #5a9fd4; color: #fff; font-size: 19px; } .t48-tile[data-v="2048"] { background: #3b7fc0; color: #fff; font-size: 19px; } .t48-tile[data-v="4096"], .t48-tile[data-v="8192"] { background: #6a3fa0; color: #fff; font-size: 19px; }
.t48-plus { position: absolute; right: 10px; top: 6px; z-index: 5; color: var(--p-accent); font-weight: 700; pointer-events: none; animation: t48-plus .8s ease-out forwards; }
.t48-over { position: absolute; inset: 0; display: grid; place-items: center; background: rgba(0,0,0,.55); color: #fff; font: 700 18px system-ui, sans-serif; border-radius: 4px; text-align: center; }
.t48-over[hidden] { display: none; }
.ar-stat.bump b { animation: t48-pop .25s ease-out; display: inline-block; }
@keyframes t48-spawn { from { transform: scale(.2); opacity: 0; } to { transform: scale(1); opacity: 1; } }
@keyframes t48-pop { 0% { transform: scale(1); } 45% { transform: scale(1.22); } 100% { transform: scale(1); } }
@keyframes t48-plus { from { opacity: 1; transform: translateY(0); } to { opacity: 0; transform: translateY(-26px); } }`;
    container.appendChild(st);
    const pos = (x, y) => 'translate(' + (GAP + x * (SZ + GAP)) + 'px,' + (GAP + y * (SZ + GAP)) + 'px)';
    let grid, tiles, score, dead, won, active = false, busy = false, queued = null, uid = 0;
    function mk(v, x, y, cls) {
      const el = document.createElement('div'); el.className = 't48-tile' + (cls ? ' ' + cls : ''); el.dataset.v = v;
      const i = document.createElement('i'); i.textContent = v; el.appendChild(i); el.style.transform = pos(x, y); layer.appendChild(el);
      const t = { id: ++uid, v, x, y, el }; tiles.push(t); grid[y][x] = t; return t;
    }
    function setV(t, v) { t.v = v; t.el.dataset.v = v; t.el.firstChild.textContent = v; }
    function spawn() {
      const e = []; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) if (!grid[y][x]) e.push([x, y]);
      if (!e.length) return; const [x, y] = e[rint(e.length)];
      const t = mk(rint(10) ? 2 : 4, x, y, 'spawn fresh'); setTimeout(() => t.el.classList.remove('fresh'), 700);
    }
    function reset() {
      layer.textContent = ''; grid = Array.from({ length: 4 }, () => [null, null, null, null]); tiles = []; score = 0; dead = false; won = false; busy = false; queued = null; over.hidden = true;
      spawn(); spawn(); setScore(0); setBest(bestOf('g2048') || '—'); r.say('');
    }
    function plus(n) { const p = document.createElement('div'); p.className = 't48-plus'; p.textContent = '+' + n; frame.appendChild(p); setTimeout(() => p.remove(), 850); }
    function canMove() {
      for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const t = grid[y][x]; if (!t) return true; if (x < 3 && grid[y][x + 1] && grid[y][x + 1].v === t.v) return true; if (y < 3 && grid[y + 1][x] && grid[y + 1][x].v === t.v) return true; }
      return false;
    }
    function move(dir) {
      if (dead) return;
      if (busy) { queued = dir; return; }
      const vec = { l: [-1, 0], rr: [1, 0], u: [0, -1], d: [0, 1] }[dir];
      const xs = [0, 1, 2, 3], ys = [0, 1, 2, 3]; if (vec[0] === 1) xs.reverse(); if (vec[1] === 1) ys.reverse();
      let moved = false, gain = 0; const gone = [], merged = [];
      const inb = (x, y) => x >= 0 && y >= 0 && x < 4 && y < 4;
      const mergedNow = new Set();
      ys.forEach((y) => xs.forEach((x) => {
        const t = grid[y][x]; if (!t) return;
        let cx = x, cy = y;
        for (;;) {
          const nx = cx + vec[0], ny = cy + vec[1];
          if (!inb(nx, ny)) break;
          const o = grid[ny][nx];
          if (!o) { cx = nx; cy = ny; continue; }
          if (o.v === t.v && !mergedNow.has(o.id)) {
            grid[y][x] = null; mergedNow.add(o.id); gone.push([t, o]); merged.push(o); gain += t.v * 2; moved = true;
            t.x = nx; t.y = ny; t.el.style.transform = pos(nx, ny); t.el.style.zIndex = 1; return;
          }
          break;
        }
        if (cx !== x || cy !== y) { grid[y][x] = null; grid[cy][cx] = t; t.x = cx; t.y = cy; t.el.style.transform = pos(cx, cy); moved = true; }
      }));
      if (!moved) return;
      busy = true;
      setTimeout(() => {
        gone.forEach(([t, o]) => { t.el.remove(); tiles.splice(tiles.indexOf(t), 1); setV(o, o.v * 2); o.el.classList.remove('spawn'); o.el.classList.remove('merge'); void o.el.offsetWidth; o.el.classList.add('merge'); });
        if (gain) { score += gain; setScore(score); plus(gain); const sb = r.bar.querySelector('[data-id="s"]'); sb.classList.remove('bump'); void sb.offsetWidth; sb.classList.add('bump'); }
        spawn(); setBest(Math.max(bestOf('g2048') || 0, score) || '—');
        if (!won && tiles.some((t) => t.v >= 2048)) { won = true; r.say('Есть 2048! Играйте дальше.', 'win'); }
        if (!canMove()) { dead = true; const nb = record('g2048', score, false); over.textContent = 'Ходов больше нет. Счёт ' + score + (nb ? ' — рекорд!' : ''); over.hidden = false; r.say('', ''); }
        busy = false;
        if (queued && !dead) { const q = queued; queued = null; move(q); } else queued = null;
      }, T);
    }
    const KEYS = { ArrowLeft: 'l', ArrowRight: 'rr', ArrowUp: 'u', ArrowDown: 'd', a: 'l', d: 'rr', w: 'u', s: 'd', ф: 'l', в: 'rr', ц: 'u', ы: 'd' };
    const onKey = (e) => { if (!active) return; const k = KEYS[e.key] || KEYS[(e.key || '').toLowerCase()]; if (k) { e.preventDefault(); e.stopPropagation(); move(k); } };
    window.addEventListener('keydown', onKey, true);
    pad.addEventListener('click', (e) => { const b = e.target.closest('button[data-k]'); if (b && b.dataset.k !== 'sp') move(b.dataset.k); });
    let sx = 0, sy = 0;
    frame.addEventListener('pointerdown', (e) => { sx = e.clientX; sy = e.clientY; });
    frame.addEventListener('pointerup', (e) => { const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return; move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'rr' : 'l') : (dy > 0 ? 'd' : 'u')); });
    r.back.addEventListener('click', () => { if (opts.onBack) opts.onBack(); });
    load(() => reset());
    return { start() { active = true; }, stop() { active = false; } };
  }

  // ---------------- змейка ----------------
  function snake(container, opts) {
    const r = shell(container, 'Змейка', 'Стрелки или WASD поворачивают змейку. Собирайте еду, не врезайтесь в себя. В режиме «Со стенами» край поля тоже смертелен. Пробел — пауза.');
    const setScore = r.stat('Счёт', 's'), setBest = r.stat('Рекорд', 'b');
    let wall = 1;
    const wb = [r.btn('Со стенами', () => { wall = 1; reset(); }), r.btn('Без стен', () => { wall = 0; reset(); })];
    r.btn('Заново', () => reset());
    const N = 20, C = 18, cv = document.createElement('canvas'); cv.className = 'sn'; cv.width = N * C; cv.height = N * C; r.board.appendChild(cv);
    const ctx = cv.getContext('2d');
    const pad = document.createElement('div'); pad.className = 'pad'; pad.style.marginTop = '8px';
    [['', 'sp'], ['↑', 'u'], ['', 'sp'], ['←', 'l'], ['↓', 'd'], ['→', 'rr']].forEach(([t, k]) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'b' + (k === 'sp' ? ' sp' : ''); b.textContent = t; b.dataset.k = k; pad.appendChild(b); });
    r.board.appendChild(pad);
    let body, dir, nextDir, food, score, alive, run, timer = 0, active = false, paused = false;
    const DIRS = { l: [-1, 0], rr: [1, 0], u: [0, -1], d: [0, 1] };
    function reset() {
      clearInterval(timer); timer = 0; wb.forEach((b, i) => b.classList.toggle('sel', (i === 0) === !!wall));
      body = [[10, 10], [9, 10], [8, 10]]; dir = 'rr'; nextDir = 'rr'; score = 0; alive = true; run = false; paused = false; spawn(); draw(); setScore(0);
      const k = 'snake_' + (wall ? 0 : 1); const b = bestOf(k); setBest(b || '—'); r.say('Нажмите любую стрелку, чтобы начать.');
    }
    function spawn() { let x, y; do { x = rint(N); y = rint(N); } while (body.some((p) => p[0] === x && p[1] === y)); food = [x, y]; }
    function draw() {
      ctx.fillStyle = '#14171c'; ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.fillStyle = '#d9923a'; ctx.fillRect(food[0] * C + 3, food[1] * C + 3, C - 6, C - 6);
      body.forEach((p, i) => { ctx.fillStyle = i ? '#4caf61' : '#8fe39b'; ctx.fillRect(p[0] * C + 1, p[1] * C + 1, C - 2, C - 2); });
    }
    function step() {
      if (!alive || paused) return;
      dir = nextDir; const d = DIRS[dir]; let nx = body[0][0] + d[0], ny = body[0][1] + d[1];
      if (wall) { if (nx < 0 || ny < 0 || nx >= N || ny >= N) return die(); } else { nx = (nx + N) % N; ny = (ny + N) % N; }
      if (body.some((p, i) => i < body.length - 1 && p[0] === nx && p[1] === ny)) return die();
      body.unshift([nx, ny]);
      if (nx === food[0] && ny === food[1]) { score++; setScore(score); spawn(); clearInterval(timer); timer = setInterval(step, Math.max(55, 130 - score * 3)); } else body.pop();
      draw();
    }
    function die() { alive = false; clearInterval(timer); timer = 0; const nb = record('snake_' + (wall ? 0 : 1), score, false); r.say('Игра окончена. Счёт ' + score + (nb ? ' — новый рекорд!' : '.'), 'lose'); const b = bestOf('snake_' + (wall ? 0 : 1)); setBest(b || '—'); }
    function turn(k) {
      if (!alive) return; const cur = DIRS[dir], nd = DIRS[k];
      if (cur[0] + nd[0] === 0 && cur[1] + nd[1] === 0) return;
      nextDir = k;
      if (!run) { run = true; r.say(''); timer = setInterval(step, 130); }
    }
    const KEYS = { ArrowLeft: 'l', ArrowRight: 'rr', ArrowUp: 'u', ArrowDown: 'd', a: 'l', d: 'rr', w: 'u', s: 'd', ф: 'l', в: 'rr', ц: 'u', ы: 'd' };
    const onKey = (e) => {
      if (!active) return;
      if (e.key === ' ') { e.preventDefault(); e.stopPropagation(); if (run && alive) { paused = !paused; r.say(paused ? 'Пауза' : ''); } return; }
      const k = KEYS[e.key] || KEYS[(e.key || '').toLowerCase()]; if (k) { e.preventDefault(); e.stopPropagation(); turn(k); }
    };
    window.addEventListener('keydown', onKey, true);
    pad.addEventListener('click', (e) => { const b = e.target.closest('button[data-k]'); if (b && b.dataset.k !== 'sp') turn(b.dataset.k); });
    r.back.addEventListener('click', () => { if (opts.onBack) opts.onBack(); });
    load(() => reset());
    return { start() { active = true; }, stop() { active = false; if (run && alive && !paused) { paused = true; r.say('Пауза — нажмите пробел'); } } };
  }

  // ---------------- память ----------------
  function memory(container, opts) {
    const SIZES = [{ w: 4, h: 3, n: '4×3' }, { w: 4, h: 4, n: '4×4' }];
    const FACES = ['🐱', '🐶', '🦊', '🐼', '🐸', '🐙', '🦉', '🐝'];
    const r = shell(container, 'Память', 'Открывайте по две карточки и ищите пары. Чем меньше ходов, тем лучше результат.');
    const setMoves = r.stat('Ходы', 'm'), setPairs = r.stat('Пары', 'p'), setBest = r.stat('Рекорд (ходы)', 'b');
    let sz = 1, cards = [], first = -1, lock = false, moves = 0, found = 0;
    const sb = SIZES.map((s, i) => r.btn(s.n, () => { sz = i; reset(); }));
    r.btn('Заново', () => reset());
    const board = document.createElement('div'); board.className = 'mm'; r.board.appendChild(board);
    function reset() {
      const S = SIZES[sz]; sb.forEach((b, i) => b.classList.toggle('sel', i === sz));
      const pairs = S.w * S.h / 2, f = FACES.slice(0, pairs); const deck = [...f, ...f];
      for (let i = deck.length - 1; i > 0; i--) { const j = rint(i + 1); [deck[i], deck[j]] = [deck[j], deck[i]]; }
      cards = deck.map((v, i) => { const el = document.createElement('button'); el.type = 'button'; el.className = 'mm-c'; el.dataset.i = i; return { v, el, up: false, done: false }; });
      board.textContent = ''; board.style.gridTemplateColumns = 'repeat(' + S.w + ', 62px)'; cards.forEach((c) => board.appendChild(c.el));
      first = -1; lock = false; moves = 0; found = 0; setMoves(0); setPairs('0 / ' + pairs); const b = bestOf('memory_' + sz); setBest(b || '—'); r.say('Откройте первую карточку.');
    }
    function flip(i) {
      const c = cards[i]; if (lock || c.up || c.done) return;
      c.up = true; c.el.classList.add('up'); c.el.textContent = c.v;
      if (first < 0) { first = i; return; }
      moves++; setMoves(moves); const a = cards[first]; const fi = first; first = -1;
      if (a.v === c.v) {
        a.done = c.done = true; a.el.classList.add('done'); c.el.classList.add('done'); found++; setPairs(found + ' / ' + cards.length / 2);
        if (found === cards.length / 2) { const nb = record('memory_' + sz, moves, true); r.say('Все пары найдены за ' + moves + ' ходов' + (nb ? ' — новый рекорд!' : '.'), 'win'); setBest(bestOf('memory_' + sz)); }
      } else { lock = true; setTimeout(() => { [a, c].forEach((x) => { x.up = false; x.el.classList.remove('up'); x.el.textContent = ''; }); lock = false; }, 800); }
    }
    board.addEventListener('click', (e) => { const b = e.target.closest('.mm-c'); if (b) flip(Number(b.dataset.i)); });
    r.back.addEventListener('click', () => { if (opts.onBack) opts.onBack(); });
    load(() => reset());
    return { start() {}, stop() {} };
  }

  const GAMES = { mines, g2048, snake, memory };
  function mount(game, container, opts) { return GAMES[game](container, opts || {}); }
  globalThis.LostikArcade = { mount, KEY };
})();
