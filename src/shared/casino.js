/* Lostik — «Казино»: игра на вымышленные рубли. Реальные деньги не используются и не выводятся.
   Баланс подписан (guard.js), копия прогресса — в хранилище игрока (player.js). */
(() => {
  'use strict';

  const KEY = 'lostikCasino';
  const BAK = 'lostikCasinoBak';
  const START = 1000;
  const BAIL = 500;
  const G = () => globalThis.LostikGuard;
  const hasChrome = typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local;

  const rnd = () => (globalThis.crypto.getRandomValues(new Uint32Array(1))[0]) / 4294967296;
  const rint = (n) => Math.floor(rnd() * n);
  const nf = (n) => Math.round(n).toLocaleString('ru-RU');
  const RED = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);

  const SYM = ['🍒', '🍋', '🔔', '⭐', '💎', '7️⃣'];
  const SYM_W = [28, 24, 18, 14, 10, 6];
  const PAY3 = [6, 9, 15, 32, 85, 220];
  const pickSym = () => { let x = rint(SYM_W.reduce((a, b) => a + b, 0)); for (let i = 0; i < SYM.length; i++) { if (x < SYM_W[i]) return i; x -= SYM_W[i]; } return 0; };

  const store = {
    get(cb) {
      if (hasChrome) chrome.storage.local.get([KEY, BAK], (d) => cb(d || {}));
      else { try { cb({ [KEY]: JSON.parse(localStorage.getItem(KEY)), [BAK]: JSON.parse(localStorage.getItem(BAK)) }); } catch (_) { cb({}); } }
    },
    set(o) {
      if (hasChrome) chrome.storage.local.set(o);
      else { try { Object.keys(o).forEach((k) => localStorage.setItem(k, JSON.stringify(o[k]))); } catch (_) {} }
    }
  };

  const fresh = () => ({ v: 1, bal: START, rounds: 0, won: 0, lost: 0, peak: START, big: 0, bail: 0, hist: [], rev: 0, createdAt: Date.now() });
  function sanitize(s) {
    const o = fresh();
    ['bal', 'rounds', 'won', 'lost', 'peak', 'big', 'bail', 'rev', 'createdAt'].forEach((k) => { const n = Number(s[k]); if (Number.isFinite(n) && n >= 0) o[k] = Math.floor(n); });
    o.hist = Array.isArray(s.hist) ? s.hist.slice(0, 12).filter((h) => Array.isArray(h) && typeof h[0] === 'string').map((h) => [String(h[0]).slice(0, 12), Math.round(Number(h[1]) || 0)]) : [];
    if (o.bal > 1e12) o.bal = 1e12;
    return o;
  }
  const okSig = (s) => { const g = G(); return !!(g && s && typeof s === 'object' && typeof s.sig === 'string' && g.same(g.sign('casino', g.canon(s)), s.sig)); };

  const CSS = `
.cs { display: grid; gap: 14px; color: var(--p-ink); font-size: 13px; }
.cs * { box-sizing: border-box; }
.cs-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
.cs-back { border: 0; background: 0; color: var(--p-muted); font: inherit; cursor: pointer; padding: 2px 0; }
.cs-back:hover { color: var(--p-ink); }
.cs-wallet { display: flex; align-items: center; gap: 10px; padding: 6px 12px; border: 1px solid var(--p-line); border-radius: 4px; background: var(--p-surface); }
.cs-wallet small { color: var(--p-muted); font-size: 11px; }
.cs-wallet b { font-size: 20px; font-weight: 700; font-variant-numeric: tabular-nums; }
.cs-wallet b.up { color: #7fd48b; } .cs-wallet b.down { color: #e0897f; }
.cs-fake { font-size: 11px; color: var(--p-muted); }
.cs-step { display: flex; align-items: center; gap: 8px; font-weight: 700; font-size: 12.5px; margin-bottom: 6px; }
.cs-step i { width: 20px; height: 20px; border-radius: 50%; background: var(--p-accent); color: var(--p-accent-ink); font-style: normal; font-size: 11px; display: grid; place-items: center; flex: none; }
.cs-modes { display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px; }
.cs-modes button { display: grid; gap: 2px; justify-items: center; padding: 8px 4px; border: 1px solid var(--p-line); border-radius: 4px; background: var(--p-surface); color: var(--p-muted); font: inherit; font-size: 12px; cursor: pointer; }
.cs-modes button span { font-size: 22px; line-height: 1.1; }
.cs-modes button:hover { color: var(--p-ink); border-color: var(--p-muted); }
.cs-modes button[aria-pressed="true"] { color: var(--p-ink); border-color: var(--p-accent); background: var(--p-surface-2); box-shadow: inset 0 -2px 0 var(--p-accent); }
.cs-chips { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.cs-chip { width: 46px; height: 46px; border-radius: 50%; border: 3px dashed rgba(255,255,255,.75); color: #fff; font: 700 12px system-ui, sans-serif; cursor: pointer; box-shadow: 0 0 0 3px var(--cc), inset 0 0 0 2px rgba(0,0,0,.18); background: var(--cc); padding: 0; }
.cs-chip:hover:not(:disabled) { filter: brightness(1.12); }
.cs-chip:active:not(:disabled) { transform: translateY(1px); }
.cs-chip:disabled { opacity: .4; cursor: default; }
.cs-betin { display: flex; align-items: center; gap: 6px; margin-left: auto; }
.cs-betin input { width: 100px; padding: 7px 8px; border: 1px solid var(--p-line); border-radius: 4px; background: var(--p-bg); color: var(--p-ink); font: 700 14px system-ui, sans-serif; text-align: right; user-select: text; }
.cs button.b { border: 1px solid var(--p-line); background: var(--p-surface-2); color: var(--p-ink); font: inherit; padding: 6px 11px; border-radius: 4px; cursor: pointer; }
.cs button.b:hover:not(:disabled) { border-color: var(--p-accent); }
.cs button.b:disabled { opacity: .45; cursor: default; }
.cs button.go { background: var(--p-accent); color: var(--p-accent-ink); border-color: var(--p-accent); font-weight: 700; font-size: 14px; padding: 10px 28px; }
.cs button.sel { border-color: var(--p-accent); box-shadow: inset 0 0 0 1px var(--p-accent); background: var(--p-surface-2); }
.cs-table { border-radius: 6px; padding: 16px; background: #1b4a35; border: 1px solid #2d6a4e; color: #eaf5ee; display: grid; gap: 12px; justify-items: center; }
.cs-table .rules { font-size: 12px; color: #b9d8c6; text-align: center; max-width: 520px; line-height: 1.5; }
.cs-table .b { background: rgba(0,0,0,.25); color: #eaf5ee; border-color: rgba(255,255,255,.22); }
.cs-table .b.sel { background: rgba(255,255,255,.18); border-color: #fff; box-shadow: none; }
.cs-table .b.go { background: #f0c75e; color: #2a1d00; border-color: #f0c75e; }
.cs-machine { padding: 14px; border-radius: 8px; background: #2a1f14; border: 3px solid #c9a24a; display: grid; gap: 10px; }
.cs-reels { display: flex; gap: 8px; justify-content: center; }
.cs-reel { width: 92px; height: 100px; display: grid; place-items: center; font-size: 48px; border-radius: 4px; background: #f6f1e4; border: 2px solid #8a6d2c; box-shadow: inset 0 8px 10px -8px #0006, inset 0 -8px 10px -8px #0006; }
.cs-reel.spin { filter: blur(1.5px); }
.cs-machine.win { border-color: #7fd48b; } .cs-machine.win .cs-reel { border-color: #4caf61; }
.cs-paytable { display: grid; grid-template-columns: repeat(3, auto); gap: 2px 18px; font-size: 12px; color: #d8c79b; justify-content: center; }
.cs-paytable span b { color: #fff; margin-left: 4px; }
.cs-wheelbox { position: relative; width: 220px; height: 220px; }
.cs-wheelbox svg { width: 100%; height: 100%; display: block; }
.cs-wheelbox .wh { transform-origin: 110px 110px; transition: transform 3.2s cubic-bezier(.12,.6,.1,1); }
.cs-wheelbox .ptr { position: absolute; left: 50%; top: -6px; margin-left: -8px; border: 8px solid transparent; border-top: 14px solid #f0c75e; }
.cs-result { display: flex; align-items: center; gap: 10px; min-height: 44px; }
.cs-num { min-width: 52px; height: 44px; padding: 0 10px; display: grid; place-items: center; font-size: 24px; font-weight: 700; border-radius: 4px; border: 1px solid #fff4; background: #222; color: #fff; font-variant-numeric: tabular-nums; }
.cs-num.red { background: #b3262e; } .cs-num.black { background: #15151a; } .cs-num.green { background: #1f8a4c; }
.cs-bets { display: grid; gap: 6px; width: 100%; }
.cs-bets .row { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; align-items: center; }
.cs-bets .row small { width: 70px; color: #b9d8c6; text-align: right; }
.cs-bets .red { background: #b3262e !important; } .cs-bets .black { background: #15151a !important; }
.cs-bets input[data-r2="n"] { width: 58px; padding: 6px 8px; border: 1px solid #fff4; border-radius: 4px; background: rgba(0,0,0,.3); color: #fff; font: inherit; }
.cs-coinwrap { perspective: 600px; height: 110px; display: grid; place-items: center; }
.cs-coin { position: relative; width: 96px; height: 96px; transform-style: preserve-3d; transition: transform 1.3s cubic-bezier(.2,.7,.2,1); }
.cs-coin div { position: absolute; inset: 0; border-radius: 50%; display: grid; place-items: center; backface-visibility: hidden; font: 700 15px system-ui, sans-serif; border: 4px solid; }
.cs-coin .h { background: #e3b94d; border-color: #b8903a; color: #5a4210; }
.cs-coin .t { background: #c9ccd2; border-color: #8e939c; color: #3b3f46; transform: rotateY(180deg); }
.cs-dicebar { position: relative; width: 100%; max-width: 520px; height: 26px; border-radius: 3px; background: #a8323a; overflow: visible; margin: 12px 0 4px; }
.cs-dicebar .zone { position: absolute; top: 0; bottom: 0; background: #2e9c58; border-radius: 3px; }
.cs-dicebar .mk { position: absolute; top: -9px; width: 0; transition: left .6s ease; }
.cs-dicebar .mk:before { content: ""; position: absolute; left: -7px; top: 0; border: 7px solid transparent; border-top: 11px solid #fff; }
.cs-dicebar .mk b { position: absolute; left: -22px; top: 36px; width: 44px; text-align: center; font-size: 11px; }
.cs-roll { font-size: 40px; font-weight: 700; font-variant-numeric: tabular-nums; min-height: 48px; }
.cs-range { display: grid; gap: 8px; width: 100%; max-width: 520px; justify-items: center; }
.cs-range input[type=range] { width: 100%; accent-color: #f0c75e; }
.cs-hand { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; min-height: 74px; width: 100%; justify-content: center; }
.cs-hand .lbl { width: 100%; text-align: center; font-size: 12px; color: #b9d8c6; }
.cs-c { width: 48px; height: 68px; display: grid; place-items: center; border-radius: 5px; background: #fbf8f0; color: #1c1c1f; border: 1px solid #aaa; font-weight: 700; font-size: 17px; box-shadow: 0 2px 4px #0005; }
.cs-c.r { color: #b3262e; } .cs-c.back { background: repeating-linear-gradient(45deg, #3b4a6b, #3b4a6b 4px, #2c3854 4px, #2c3854 8px); border-color: #fff8; color: transparent; }
.cs-msg { min-height: 44px; display: grid; place-items: center; text-align: center; padding: 8px 12px; border-radius: 4px; border: 1px solid var(--p-line); background: var(--p-surface); font-size: 14px; }
.cs-msg.win { border-color: #4caf61; color: #8fe39b; background: rgba(76,175,97,.12); } .cs-msg.lose { border-color: #b8584f; color: #f0a39a; background: rgba(184,88,79,.1); } .cs-msg.info { color: var(--p-muted); }
.cs-hist { display: flex; flex-wrap: wrap; gap: 6px; font-size: 11px; align-items: center; }
.cs-hist span { padding: 2px 7px; border: 1px solid var(--p-line); border-radius: 3px; color: var(--p-muted); }
.cs-hist span.w { color: #7fd48b; } .cs-hist span.l { color: #e0897f; }
.cs-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 6px; }
.cs-stats div { padding: 6px 8px; border: 1px solid var(--p-line); border-radius: 4px; background: var(--p-surface); }
.cs-stats small { display: block; color: var(--p-muted); font-size: 10.5px; } .cs-stats b { font-size: 13px; font-variant-numeric: tabular-nums; }
.cs-foot { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
.cs-reset { border: 0; background: 0; color: var(--p-muted); font: inherit; font-size: 11px; cursor: pointer; }
.cs-reset:hover { color: var(--p-ink); }
@media (max-width: 560px) { .cs-modes { grid-template-columns: repeat(3, 1fr); } }
`;

  function mount(container, opts) {
    const options = opts || {};
    let S = fresh(), loaded = false, busy = false, mode = 'slots', saveT = 0, timer = 0;
    const myId = 'cs' + Math.random().toString(36).slice(2, 8);
    const st = { slots: {}, roul: { kind: 'red', num: 7 }, coin: { side: 'h' }, dice: { chance: 49, dir: 'under' }, bj: null };
    container.textContent = '';
    const style = document.createElement('style'); style.textContent = CSS; container.appendChild(style);
    const root = document.createElement('div'); root.className = 'cs';
    root.innerHTML = `
      <div class="cs-top">
        <button type="button" class="cs-back" data-r="back">← К списку игр</button>
        <div class="cs-wallet"><small>Баланс</small><b data-r="bal">0</b><small>₽</small></div>
      </div>
      <div class="cs-fake">Это игра на вымышленные рубли. Реальных денег здесь нет и быть не может.</div>
      <div><div class="cs-step"><i>1</i>Выберите игру</div>
        <div class="cs-modes" data-r="modes">
          <button type="button" data-mode="slots"><span>🎰</span>Слоты</button><button type="button" data-mode="roul"><span>🎡</span>Рулетка</button>
          <button type="button" data-mode="coin"><span>🪙</span>Монетка</button><button type="button" data-mode="dice"><span>🎲</span>Кости</button><button type="button" data-mode="bj"><span>🃏</span>Блэкджек</button>
        </div></div>
      <div data-r="betbar"><div class="cs-step"><i>2</i>Поставьте фишки</div>
        <div class="cs-chips">
          <button type="button" class="cs-chip" style="--cc:#3b6fb6" data-q="10">10</button><button type="button" class="cs-chip" style="--cc:#2f8f5b" data-q="50">50</button>
          <button type="button" class="cs-chip" style="--cc:#b3262e" data-q="100">100</button><button type="button" class="cs-chip" style="--cc:#6a3fa0" data-q="500">500</button>
          <button type="button" class="cs-chip" style="--cc:#222" data-q="1000">1000</button>
          <button type="button" class="b" data-q="half">½</button><button type="button" class="b" data-q="x2">×2</button><button type="button" class="b" data-q="all">Всё</button>
          <div class="cs-betin"><span>Ставка</span><input type="text" inputmode="numeric" data-r="bet" value="50" maxlength="10" /><span>₽</span></div>
        </div></div>
      <div><div class="cs-step"><i>3</i>Играйте</div><div class="cs-table" data-r="area"></div></div>
      <div class="cs-msg info" data-r="msg">Выберите игру, поставьте фишки и нажмите кнопку.</div>
      <div class="cs-hist" data-r="hist"></div>
      <div class="cs-stats" data-r="stats"></div>
      <div class="cs-foot"><span class="cs-fake">Если баланс обнулится, выдадим ${BAIL} ₽ на новый старт.</span><button type="button" class="cs-reset" data-r="reset">Сбросить прогресс</button></div>`;
    container.appendChild(root);
    const r = {}; root.querySelectorAll('[data-r]').forEach((n) => { r[n.dataset.r] = n; });

    // ---- сохранение ----
    function persist() {
      const g = G(); if (!g) return;
      S.rev++;
      const out = JSON.parse(JSON.stringify(S));
      out.sig = g.sign('casino', g.canon(out));
      store.set({ [KEY]: { ...out, _by: myId, _at: Date.now() }, [BAK]: out });
      if (globalThis.LostikPlayer) globalThis.LostikPlayer.snapshot('casino', out);
    }
    const save = () => { clearTimeout(saveT); saveT = setTimeout(persist, 250); };
    const flush = () => { clearTimeout(saveT); if (loaded) persist(); };

    function say(t, kind) { r.msg.textContent = t; r.msg.className = 'cs-msg ' + (kind || 'info'); }
    let lastBal = null;
    function render() {
      r.bal.textContent = nf(S.bal);
      if (lastBal !== null && lastBal !== S.bal) { r.bal.className = S.bal > lastBal ? 'up' : 'down'; clearTimeout(render.t); render.t = setTimeout(() => { r.bal.className = ''; }, 900); }
      lastBal = S.bal;
      r.modes.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
      r.hist.textContent = '';
      if (S.hist.length) { const t = document.createElement('small'); t.textContent = 'Последние раунды: '; t.style.color = 'var(--p-muted)'; r.hist.appendChild(t); }
      S.hist.forEach((h) => { const s = document.createElement('span'); s.className = h[1] > 0 ? 'w' : h[1] < 0 ? 'l' : ''; s.textContent = h[0] + ' ' + (h[1] > 0 ? '+' : '') + nf(h[1]); r.hist.appendChild(s); });
      r.stats.textContent = '';
      [['Раундов', nf(S.rounds)], ['Выиграно всего', nf(S.won) + ' ₽'], ['Проиграно всего', nf(S.lost) + ' ₽'], ['Пик баланса', nf(S.peak) + ' ₽'], ['Лучший выигрыш', nf(S.big) + ' ₽'], ['Стартовых выдач', nf(S.bail)]]
        .forEach((p) => { const d = document.createElement('div'); d.innerHTML = '<small></small><b></b>'; d.firstChild.textContent = p[0]; d.lastChild.textContent = p[1]; r.stats.appendChild(d); });
    }

    // ---- ставка и расчёт ----
    function getBet() {
      const v = Math.floor(Number(String(r.bet.value).replace(/\s/g, '')));
      if (!Number.isFinite(v) || v < 1) { say('Введите ставку: целое число от 1 ₽ (или нажмите на фишку).', 'info'); return 0; }
      if (v > S.bal) { say('Ставка больше баланса (' + nf(S.bal) + ' ₽). Уменьшите её.', 'lose'); return 0; }
      return v;
    }
    function take(bet) { S.bal -= bet; }
    function finish(label, bet, payout, text) {
      S.bal += payout;
      const delta = payout - bet;
      S.rounds++;
      if (delta > 0) { S.won += delta; if (delta > S.big) S.big = delta; } else if (delta < 0) S.lost += -delta;
      if (S.bal > S.peak) S.peak = S.bal;
      S.hist.unshift([label, delta]); S.hist.length = Math.min(S.hist.length, 10);
      let extra = '';
      if (S.bal <= 0) { S.bal = BAIL; S.bail++; extra = ' Баланс обнулился — выдан стартовый капитал ' + nf(BAIL) + ' ₽.'; }
      say(text + (delta > 0 ? ' Вы выиграли ' + nf(delta) + ' ₽!' : delta < 0 ? ' Минус ' + nf(-delta) + ' ₽.' : ' Ставка возвращена.') + extra, delta > 0 ? 'win' : delta < 0 ? 'lose' : 'info');
      render(); save();
      return delta;
    }
    function lock(on) { busy = on; root.querySelectorAll('button.b, button.go, button.cs-chip').forEach((b) => { if (!b.dataset.keep) b.disabled = on; }); }

    // ---- режимы ----
    const area = r.area;
    const WHEEL = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
    function wheelSvg() {
      const n = WHEEL.length, R = 104, c = 110; let s = '<svg viewBox="0 0 220 220"><g class="wh" data-r2="wh"><circle cx="110" cy="110" r="108" fill="#3b2a14"/>';
      WHEEL.forEach((num, i) => {
        const a0 = (i / n) * 2 * Math.PI - Math.PI / 2, a1 = ((i + 1) / n) * 2 * Math.PI - Math.PI / 2, am = (a0 + a1) / 2;
        const p = (a, rad) => (c + Math.cos(a) * rad).toFixed(1) + ' ' + (c + Math.sin(a) * rad).toFixed(1);
        const col = num === 0 ? '#1f8a4c' : RED.has(num) ? '#b3262e' : '#15151a';
        s += '<path d="M' + p(a0, 52) + ' L' + p(a0, R) + ' A' + R + ' ' + R + ' 0 0 1 ' + p(a1, R) + ' L' + p(a1, 52) + ' A52 52 0 0 0 ' + p(a0, 52) + 'Z" fill="' + col + '" stroke="#c9a24a" stroke-width=".6"/>';
        const tx = c + Math.cos(am) * 85, ty = c + Math.sin(am) * 85;
        s += '<text x="' + tx.toFixed(1) + '" y="' + ty.toFixed(1) + '" fill="#fff" font-size="8.5" font-family="system-ui,sans-serif" font-weight="700" text-anchor="middle" dominant-baseline="central" transform="rotate(' + ((am * 180 / Math.PI) + 90).toFixed(1) + ' ' + tx.toFixed(1) + ' ' + ty.toFixed(1) + ')">' + num + '</text>';
      });
      return s + '<circle cx="110" cy="110" r="50" fill="#2a1f14" stroke="#c9a24a" stroke-width="2"/><circle cx="110" cy="110" r="8" fill="#c9a24a"/></g></svg><div class="ptr"></div>';
    }
    function drawMode() {
      area.textContent = '';
      if (mode === 'slots') {
        area.innerHTML = '<div class="rules">Нажмите «Крутить». Три одинаковых символа в ряд — большой выигрыш, вишни тоже что-то платят.</div>' +
          '<div class="cs-machine" data-r2="machine"><div class="cs-reels"><div class="cs-reel">🍒</div><div class="cs-reel">🍋</div><div class="cs-reel">🔔</div></div></div>' +
          '<button type="button" class="b go" data-act="spin">Крутить</button>' +
          '<div class="cs-paytable"><span>🍒🍒🍒<b>×6</b></span><span>🍋🍋🍋<b>×9</b></span><span>🔔🔔🔔<b>×15</b></span><span>⭐⭐⭐<b>×32</b></span><span>💎💎💎<b>×85</b></span><span>7️⃣7️⃣7️⃣<b>×220</b></span><span>🍒🍒<b>×1,5</b></span><span>🍒<b>×0,25</b></span></div>';
      } else if (mode === 'roul') {
        area.innerHTML = '<div class="rules">Выберите, на что ставите, и крутите колесо. Зелёное зеро (0) проигрывают все ставки, кроме ставки на число 0.</div>' +
          '<div class="cs-wheelbox">' + wheelSvg() + '</div><div class="cs-result"><span>Выпало:</span><div class="cs-num" data-r2="num">—</div></div>' +
          '<div class="cs-bets" data-r2="kinds">' +
          '<div class="row"><small>Цвет ×2</small><button type="button" class="b red" data-kind="red">Красное</button><button type="button" class="b black" data-kind="black">Чёрное</button></div>' +
          '<div class="row"><small>Чёт/нечет ×2</small><button type="button" class="b" data-kind="even">Чёт</button><button type="button" class="b" data-kind="odd">Нечет</button><button type="button" class="b" data-kind="low">1–18</button><button type="button" class="b" data-kind="high">19–36</button></div>' +
          '<div class="row"><small>Дюжины ×3</small><button type="button" class="b" data-kind="d1">1–12</button><button type="button" class="b" data-kind="d2">13–24</button><button type="button" class="b" data-kind="d3">25–36</button></div>' +
          '<div class="row"><small>Число ×36</small><button type="button" class="b" data-kind="num">На число</button><input type="text" data-r2="n" value="' + st.roul.num + '" maxlength="2" aria-label="Число от 0 до 36" /></div></div>' +
          '<button type="button" class="b go" data-act="spin">Крутить колесо</button>';
        syncRoul();
      } else if (mode === 'coin') {
        area.innerHTML = '<div class="rules">Угадайте, какой стороной упадёт монета. Орёл или решка — выплата ×1,96.</div>' +
          '<div class="cs-coinwrap"><div class="cs-coin" data-r2="coin"><div class="h">ОРЁЛ</div><div class="t">РЕШКА</div></div></div>' +
          '<div class="cs-bets"><div class="row"><small>Ваш выбор</small><button type="button" class="b" data-side="h">Орёл</button><button type="button" class="b" data-side="t">Решка</button></div></div>' +
          '<button type="button" class="b go" data-act="flip">Подбросить</button>';
        st.coin.turns = 0; syncCoin();
      } else if (mode === 'dice') {
        area.innerHTML = '<div class="rules">Компьютер выбирает число от 0 до 100. Выберите «меньше» или «больше» и шанс: чем он ниже, тем больше выплата.</div>' +
          '<div class="cs-roll" data-r2="roll">—</div><div class="cs-dicebar" data-r2="bar"><div class="zone" data-r2="zone"></div><div class="mk" data-r2="mk" style="left:50%;opacity:0"><b></b></div></div>' +
          '<div class="cs-range"><div class="cs-bets"><div class="row"><small>Выпадет</small><button type="button" class="b" data-dir="under">Меньше</button><button type="button" class="b" data-dir="over">Больше</button></div></div>' +
          '<input type="range" min="2" max="95" step="1" data-r2="ch" aria-label="Шанс выигрыша" /><div class="rules" data-r2="info"></div></div>' +
          '<button type="button" class="b go" data-act="roll">Бросить</button>';
        syncDice();
      } else if (mode === 'bj') {
        area.innerHTML = '<div class="rules">Наберите больше дилера, но не больше 21. Туз — 1 или 11, картинки — 10. Блэкджек платит 3:2, дилер берёт до 17.</div>' +
          '<div class="cs-hand" data-r2="dealer"></div><div class="cs-hand" data-r2="player"></div>' +
          '<div class="cs-bets"><div class="row"><button type="button" class="b go" data-act="deal">Раздать карты</button><button type="button" class="b" data-act="hit" disabled data-keep="1">Ещё карту</button><button type="button" class="b" data-act="stand" disabled data-keep="1">Хватит</button><button type="button" class="b" data-act="dbl" disabled data-keep="1">Удвоить</button></div></div>';
        drawBj();
      }
    }
    const q2 = (n) => area.querySelector('[data-r2="' + n + '"]');

    // слоты
    function spin() {
      const bet = getBet(); if (!bet) return; take(bet); render(); lock(true);
      const reels = [...area.querySelectorAll('.cs-reel')], mach = q2('machine'); mach.classList.remove('win');
      const res = [pickSym(), pickSym(), pickSym()];
      reels.forEach((e) => e.classList.add('spin'));
      let tick = 0;
      const iv = setInterval(() => {
        tick++;
        reels.forEach((e, i) => { if (tick < 8 + i * 6) e.textContent = SYM[rint(SYM.length)]; else if (tick === 8 + i * 6) { e.textContent = SYM[res[i]]; e.classList.remove('spin'); } });
        if (tick >= 8 + 2 * 6) {
          clearInterval(iv);
          const [a, b, c] = res; let m = 0;
          if (a === b && b === c) m = PAY3[a];
          else { const ch = res.filter((x) => x === 0).length; m = ch === 2 ? 1.5 : ch === 1 ? 0.25 : 0; }
          const pay = Math.round(bet * m);
          lock(false);
          if (pay > bet) mach.classList.add('win');
          finish('Слоты', bet, pay, pay ? (a === b && b === c ? 'Три в ряд!' : 'Вишни.') : 'Не повезло.');
        }
      }, 70);
      timer = iv;
    }
    // рулетка
    function syncRoul() { area.querySelectorAll('[data-kind]').forEach((b) => b.classList.toggle('sel', b.dataset.kind === st.roul.kind)); }
    let wheelAngle = 0;
    function roulette() {
      const bet = getBet(); if (!bet) return;
      let pick = st.roul.num;
      if (st.roul.kind === 'num') { pick = Math.floor(Number(q2('n').value)); if (!(pick >= 0 && pick <= 36)) { say('Введите число от 0 до 36.', 'info'); return; } st.roul.num = pick; }
      take(bet); render(); lock(true);
      const n = rint(37), idx = WHEEL.indexOf(n), el = q2('num'), wh = q2('wh');
      el.textContent = '…'; el.className = 'cs-num';
      const center = (idx + 0.5) / WHEEL.length * 360;
      wheelAngle = (Math.floor(wheelAngle / 360) + 6) * 360 - center;
      wh.style.transform = 'rotate(' + wheelAngle + 'deg)';
      const done = () => {
        el.textContent = n; el.className = 'cs-num ' + (n === 0 ? 'green' : RED.has(n) ? 'red' : 'black');
        const k = st.roul.kind; let m = 0;
        if (k === 'red') m = RED.has(n) ? 2 : 0; else if (k === 'black') m = n && !RED.has(n) ? 2 : 0;
        else if (k === 'even') m = n && n % 2 === 0 ? 2 : 0; else if (k === 'odd') m = n % 2 === 1 ? 2 : 0;
        else if (k === 'low') m = n >= 1 && n <= 18 ? 2 : 0; else if (k === 'high') m = n >= 19 ? 2 : 0;
        else if (k === 'd1') m = n >= 1 && n <= 12 ? 3 : 0; else if (k === 'd2') m = n >= 13 && n <= 24 ? 3 : 0; else if (k === 'd3') m = n >= 25 ? 3 : 0;
        else if (k === 'num') m = n === pick ? 36 : 0;
        lock(false);
        finish('Рулетка', bet, bet * m, 'Выпало ' + n + (n === 0 ? ' (зеро).' : RED.has(n) ? ' (красное).' : ' (чёрное).'));
      };
      timer = setTimeout(done, 3300);
    }
    // монетка
    function syncCoin() { area.querySelectorAll('[data-side]').forEach((b) => b.classList.toggle('sel', b.dataset.side === st.coin.side)); }
    function flip() {
      const bet = getBet(); if (!bet) return; take(bet); render(); lock(true);
      const el = q2('coin'), side = rnd() < 0.5 ? 'h' : 't';
      st.coin.turns = (st.coin.turns || 0) + 5;
      el.style.transform = 'rotateY(' + (Math.ceil((st.coin.turns * 360) / 360) * 360 + (side === 't' ? 180 : 0)) + 'deg)';
      timer = setTimeout(() => {
        const win = side === st.coin.side; lock(false);
        finish('Монетка', bet, win ? Math.round(bet * 1.96) : 0, 'Выпал ' + (side === 'h' ? 'орёл.' : 'решка.'));
      }, 1400);
    }
    // кости
    const diceMult = () => Math.floor(97 / st.dice.chance * 100) / 100;
    function syncDice() {
      area.querySelectorAll('[data-dir]').forEach((b) => b.classList.toggle('sel', b.dataset.dir === st.dice.dir));
      q2('ch').value = st.dice.chance;
      const ch = st.dice.chance, zone = q2('zone');
      zone.style.left = st.dice.dir === 'under' ? '0' : (100 - ch) + '%'; zone.style.width = ch + '%';
      const lim = st.dice.dir === 'under' ? 'меньше ' + ch : 'больше ' + (100 - ch);
      q2('info').textContent = 'Зелёная зона — выигрыш. Шанс ' + ch + '%, нужно число ' + lim + '. Выплата ×' + diceMult().toFixed(2).replace('.', ',') + '.';
    }
    function roll() {
      const bet = getBet(); if (!bet) return; take(bet); render(); lock(true);
      const el = q2('roll'), mk = q2('mk'); const val = rint(10000) / 100; let t = 0;
      mk.style.opacity = '0';
      const iv = setInterval(() => {
        t++; el.textContent = (rint(10000) / 100).toFixed(2);
        if (t >= 12) {
          clearInterval(iv); el.textContent = val.toFixed(2);
          mk.style.opacity = '1'; mk.style.left = val + '%'; mk.querySelector('b').textContent = val.toFixed(1);
          const win = st.dice.dir === 'under' ? val < st.dice.chance : val > 100 - st.dice.chance; lock(false);
          finish('Кости', bet, win ? Math.floor(bet * diceMult()) : 0, 'Выпало ' + val.toFixed(2).replace('.', ',') + '.');
        }
      }, 70);
      timer = iv;
    }
    // блэкджек
    const cardVal = (c) => (c === 1 ? 11 : c >= 10 ? 10 : c);
    function score(h) { let s = h.reduce((a, c) => a + cardVal(c), 0), aces = h.filter((c) => c === 1).length; while (s > 21 && aces) { s -= 10; aces--; } return s; }
    const cardEl = (c, hidden) => { const d = document.createElement('div'); d.className = 'cs-c' + (hidden ? ' back' : ''); if (!hidden) { const sy = ['♠', '♥', '♦', '♣'][c.s]; d.textContent = ({ 1: 'A', 11: 'J', 12: 'Q', 13: 'K' }[c.r] || c.r) + sy; if (c.s === 1 || c.s === 2) d.classList.add('r'); } else d.textContent = '?'; return d; };
    function drawBj() {
      const g = st.bj; const dl = q2('dealer'), pl = q2('player'); dl.textContent = ''; pl.textContent = '';
      const lbl = (el, t) => { const s = document.createElement('div'); s.className = 'lbl'; s.textContent = t; el.appendChild(s); return s; };
      if (!g) { lbl(dl, 'Карты дилера'); lbl(pl, 'Ваши карты'); return; }
      const ds = score(g.d.map((c) => c.r)), ps = score(g.p.map((c) => c.r));
      lbl(dl, g.live ? 'Дилер: одна карта закрыта' : 'Дилер: ' + ds); lbl(pl, 'Вы: ' + ps + (ps > 21 ? ' — перебор' : ''));
      g.d.forEach((c, i) => dl.appendChild(cardEl(c, g.live && i === 1)));
      g.p.forEach((c) => pl.appendChild(cardEl(c)));
      area.querySelector('[data-act="hit"]').disabled = !g.live; area.querySelector('[data-act="stand"]').disabled = !g.live;
      area.querySelector('[data-act="dbl"]').disabled = !(g.live && g.p.length === 2 && S.bal >= g.bet);
      area.querySelector('[data-act="deal"]').disabled = g.live;
    }
    const draw = () => ({ r: 1 + rint(13), s: rint(4) });
    function deal() {
      const bet = getBet(); if (!bet) return; take(bet); render();
      st.bj = { bet, p: [draw(), draw()], d: [draw(), draw()], live: true };
      if (score(st.bj.p.map((c) => c.r)) === 21) return endBj();
      say('Ваш ход: берите карту, останавливайтесь или удваивайте.', 'info'); drawBj();
    }
    function endBj() {
      const g = st.bj; g.live = false;
      const ps = score(g.p.map((c) => c.r));
      const natural = g.p.length === 2 && ps === 21;
      if (ps <= 21 && !natural) { while (score(g.d.map((c) => c.r)) < 17) g.d.push(draw()); }
      const ds = score(g.d.map((c) => c.r)), dnat = g.d.length === 2 && ds === 21;
      let pay = 0, text;
      if (ps > 21) text = 'Перебор.';
      else if (natural && !dnat) { pay = Math.floor(g.bet * 2.5); text = 'Блэкджек!'; }
      else if (natural && dnat) { pay = g.bet; text = 'У обоих блэкджек.'; }
      else if (ds > 21) { pay = g.bet * 2; text = 'У дилера перебор.'; }
      else if (ps > ds) { pay = g.bet * 2; text = 'У вас ' + ps + ', у дилера ' + ds + '.'; }
      else if (ps === ds) { pay = g.bet; text = 'Ничья, ' + ps + '.'; }
      else text = 'У дилера ' + ds + ', у вас ' + ps + '.';
      drawBj(); finish('Блэкджек', g.bet, pay, text);
    }
    function hit() { const g = st.bj; if (!g || !g.live) return; g.p.push(draw()); const s = score(g.p.map((c) => c.r)); if (s >= 21) { endBj(); } else drawBj(); }
    function dbl() { const g = st.bj; if (!g || !g.live || g.p.length !== 2 || S.bal < g.bet) return; take(g.bet); g.bet *= 2; render(); g.p.push(draw()); endBj(); }

    // ---- события ----
    r.modes.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-mode]'); if (!b || busy) return;
      if (st.bj && st.bj.live) { say('Сначала закончите раздачу.', 'info'); return; }
      mode = b.dataset.mode; say('Поставьте фишки и нажмите кнопку игры.', 'info'); drawMode(); render();
    });
    r.betbar.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-q]'); if (!b || busy) return;
      const v = Math.floor(Number(r.bet.value)) || 0, k = b.dataset.q;
      r.bet.value = k === 'half' ? Math.max(1, Math.floor(v / 2)) : k === 'x2' ? Math.max(1, Math.min(S.bal, v * 2)) : k === 'all' ? S.bal : Math.min(S.bal, Number(k));
    });
    r.bet.addEventListener('input', () => { r.bet.value = r.bet.value.replace(/[^\d]/g, ''); });
    area.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b || busy) return;
      if (b.dataset.kind) { st.roul.kind = b.dataset.kind; syncRoul(); return; }
      if (b.dataset.side) { st.coin.side = b.dataset.side; syncCoin(); return; }
      if (b.dataset.dir) { st.dice.dir = b.dataset.dir; syncDice(); return; }
      const a = b.dataset.act;
      if (a === 'spin') (mode === 'slots' ? spin : roulette)(); else if (a === 'flip') flip(); else if (a === 'roll') roll();
      else if (a === 'deal') deal(); else if (a === 'hit') hit(); else if (a === 'stand') endBj(); else if (a === 'dbl') dbl();
    });
    area.addEventListener('input', (e) => { if (e.target.dataset.r2 === 'ch') { st.dice.chance = Math.max(2, Math.min(95, Number(e.target.value) || 49)); syncDice(); } });
    r.back.addEventListener('click', () => { if (st.bj && st.bj.live) { say('Сначала закончите раздачу.', 'info'); return; } flush(); if (typeof options.onBack === 'function') options.onBack(); });
    let armed = 0;
    r.reset.addEventListener('click', () => {
      if (busy || (st.bj && st.bj.live)) return;
      const now = Date.now();
      if (now - armed > 4000) { armed = now; r.reset.textContent = 'Нажмите ещё раз — начать заново'; setTimeout(() => { r.reset.textContent = 'Сбросить прогресс'; }, 4000); return; }
      S = fresh(); armed = 0; r.reset.textContent = 'Сбросить прогресс'; say('Начато заново: ' + nf(START) + ' ₽. Старый прогресс можно вернуть по ID.', 'info'); render(); save();
    });

    // ---- загрузка ----
    store.get((d) => {
      const raw = d[KEY], bak = d[BAK];
      if (raw && okSig(raw)) S = sanitize(raw);
      else if (bak && okSig(bak)) { S = sanitize(bak); say('Сохранение было повреждено — восстановлено из резервной копии.', 'info'); }
      else if (raw) { S = fresh(); say('Сохранение не прошло проверку — начато заново.', 'lose'); }
      loaded = true; if (!raw) persist(); render();
    });
    if (hasChrome && chrome.storage.onChanged) {
      chrome.storage.onChanged.addListener((ch, area2) => {
        if (area2 !== 'local' || !ch[KEY] || !ch[KEY].newValue || !loaded) return;
        const nv = ch[KEY].newValue; if (nv._by === myId) return;
        if (okSig(nv)) { S = sanitize(nv); render(); }
      });
    }
    drawMode(); render();
    return {
      start() { render(); },
      stop() { flush(); }
    };
  }

  globalThis.LostikCasino = { mount, KEY };
})();
