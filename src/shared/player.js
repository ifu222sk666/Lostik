/* Lostik — личный ID игрока, хранилище прогресса и перенос.
   ID не привязан к серверу: копия прогресса лежит в хранилище расширения отдельно от самих игр,
   поэтому «Сбросить прогресс» в игре её не стирает, а ввод своего ID возвращает сохранённое.
   Для переноса между браузерами и после переустановки есть подписанный код сохранения (LP1.…). */
(() => {
  'use strict';

  const PKEY = 'lostikPlayer';
  const VAULT = 'lostikVault';
  const GAMES = {
    farm: { key: 'lostikFarm', bak: 'lostikFarmBak', title: 'Ферма Хару', score: (s) => Number(s && s.xpTotal) || 0 },
    casino: { key: 'lostikCasino', bak: 'lostikCasinoBak', title: 'Казино', score: (s) => Number(s && s.rounds) || 0 },
    arcade: { key: 'lostikArcade', bak: 'lostikArcadeBak', title: 'Мини-игры', score: (s) => Number(s && s.plays) || 0 }
  };
  const G = () => globalThis.LostikGuard;
  const hasChrome = typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local;
  const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

  const store = {
    get(keys, cb) {
      if (hasChrome) { chrome.storage.local.get(keys, (d) => cb(d || {})); return; }
      const out = {};
      [].concat(keys).forEach((k) => { try { const v = localStorage.getItem(k); if (v != null) out[k] = JSON.parse(v); } catch (_) {} });
      cb(out);
    },
    set(obj, cb) {
      if (hasChrome) { chrome.storage.local.set(obj, () => cb && cb()); return; }
      try { Object.keys(obj).forEach((k) => localStorage.setItem(k, JSON.stringify(obj[k]))); } catch (_) {}
      cb && cb();
    }
  };

  function genId() {
    const u = new Uint8Array(8);
    (globalThis.crypto || window.crypto).getRandomValues(u);
    const ch = Array.from(u, (b) => ALPHA[b % ALPHA.length]);
    return 'LK-' + ch.slice(0, 4).join('') + '-' + ch.slice(4).join('');
  }
  function normId(text) {
    let t = String(text || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (t.startsWith('LK')) t = t.slice(2);
    if (t.length !== 8 || /[^A-Z2-9]/.test(t) || /[IO01]/.test(t)) return '';
    return 'LK-' + t.slice(0, 4) + '-' + t.slice(4);
  }

  let cached = '';
  function getId(cb) {
    if (cached) { cb(cached); return; }
    store.get([PKEY], (d) => {
      const p = d[PKEY];
      if (p && normId(p.id)) { cached = p.id; cb(cached); return; }
      const id = genId();
      store.set({ [PKEY]: { id, at: Date.now() } }, () => { cached = id; cb(id); });
    });
  }

  // ---- копия прогресса ----
  const timers = {};
  function snapshot(game, state) {
    const meta = GAMES[game];
    if (!meta || !state) return;
    clearTimeout(timers[game]);
    timers[game] = setTimeout(() => {
      getId((id) => store.get([VAULT], (d) => {
        const vault = d[VAULT] && typeof d[VAULT] === 'object' ? d[VAULT] : {};
        const mine = vault[id] || {};
        const old = mine[game];
        const sc = meta.score(state);
        if (old && meta.score(old.data) > sc) return; // после сброса не затираем более ранний прогресс
        mine[game] = { data: JSON.parse(JSON.stringify(state)), at: Date.now(), score: sc };
        vault[id] = mine;
        const ids = Object.keys(vault);
        if (ids.length > 6) ids.sort((a, b) => Math.max(0, ...Object.values(vault[a]).map((x) => x.at || 0)) - Math.max(0, ...Object.values(vault[b]).map((x) => x.at || 0))).slice(0, ids.length - 6).forEach((k) => delete vault[k]);
        store.set({ [VAULT]: vault });
      }));
    }, 600);
  }

  function validState(game, s) {
    const g = G();
    if (!g || !s || typeof s !== 'object' || typeof s.sig !== 'string') return false;
    if (game === 'farm') return g.verifyState(s);
    if (game === 'casino' || game === 'arcade') return g.same(g.sign(game, g.canon(s)), s.sig);
    return false;
  }

  function writeGames(games, cb) {
    const out = {};
    Object.keys(games).forEach((game) => {
      const meta = GAMES[game], s = games[game];
      if (!meta || !validState(game, s)) return;
      out[meta.key] = { ...s, _by: 'restore' + Date.now(), _at: Date.now() };
      out[meta.bak] = s;
    });
    if (!Object.keys(out).length) { cb(false, []); return; }
    store.set(out, () => cb(true, Object.keys(games).filter((k) => GAMES[k] && out[GAMES[k].key]).map((k) => GAMES[k].title)));
  }

  function restoreById(text, cb) {
    const id = normId(text);
    if (!id) { cb({ ok: false, reason: 'ID выглядит так: LK-ABCD-2345.' }); return; }
    store.get([VAULT], (d) => {
      const mine = d[VAULT] && d[VAULT][id];
      if (!mine) { cb({ ok: false, reason: 'Для этого ID нет сохранения в этом браузере. Если вы переустанавливали расширение или сменили браузер, вставьте код сохранения.' }); return; }
      const games = {};
      Object.keys(mine).forEach((k) => { if (mine[k] && mine[k].data) games[k] = mine[k].data; });
      writeGames(games, (ok, titles) => {
        if (!ok) { cb({ ok: false, reason: 'Сохранение повреждено или не прошло проверку подписи.' }); return; }
        store.set({ [PKEY]: { id, at: Date.now() } }, () => { cached = id; cb({ ok: true, id, titles }); });
      });
    });
  }

  function exportCode(cb) {
    const g = G();
    getId((id) => store.get([VAULT, GAMES.farm.key, GAMES.casino.key], (d) => {
      const mine = (d[VAULT] && d[VAULT][id]) || {};
      const pack = { id, v: 1, games: {} };
      Object.keys(GAMES).forEach((k) => {
        const cur = d[GAMES[k].key];
        const snap = mine[k] && mine[k].data;
        const best = cur && GAMES[k].score(cur) >= (snap ? GAMES[k].score(snap) : -1) ? cur : snap;
        if (best && validState(k, best)) { const c = { ...best }; delete c._by; delete c._at; pack.games[k] = c; }
      });
      const json = JSON.stringify(pack);
      cb('LP1.' + g.b64enc(g._enc(json)) + '.' + g.sign('player', json).slice(0, 24));
    }));
  }
  function importCode(text, cb) {
    const g = G();
    const m = /LP1\.([A-Za-z0-9_-]+)\.([a-f0-9]{24})/.exec(String(text || ''));
    if (!g || !m) { cb({ ok: false, reason: 'В тексте нет кода сохранения (LP1.…).' }); return; }
    try {
      const json = new TextDecoder().decode(g.b64dec(m[1]));
      if (!g.same(g.sign('player', json).slice(0, 24), m[2])) { cb({ ok: false, reason: 'Подпись не совпала: код повреждён или изменён.' }); return; }
      const pack = JSON.parse(json), id = normId(pack.id);
      if (!id) { cb({ ok: false, reason: 'В коде нет корректного ID.' }); return; }
      writeGames(pack.games || {}, (ok, titles) => {
        if (!ok) { cb({ ok: false, reason: 'В коде нет данных, прошедших проверку.' }); return; }
        store.set({ [PKEY]: { id, at: Date.now() } }, () => { cached = id; snapshotAll(id, pack.games); cb({ ok: true, id, titles }); });
      });
    } catch (_) { cb({ ok: false, reason: 'Не удалось прочитать код.' }); }
  }
  function snapshotAll(id, games) {
    store.get([VAULT], (d) => {
      const vault = d[VAULT] || {};
      const mine = vault[id] || {};
      Object.keys(games).forEach((k) => { if (GAMES[k] && validState(k, games[k])) mine[k] = { data: games[k], at: Date.now(), score: GAMES[k].score(games[k]) }; });
      vault[id] = mine; store.set({ [VAULT]: vault });
    });
  }

  // ---- блок интерфейса «Профиль игрока» ----
  const UI_CSS = `
.pl { display: grid; gap: 10px; padding: 12px; border: 1px solid var(--p-line); border-radius: 4px; background: var(--p-surface); }
.pl h4 { margin: 0; font-size: 12px; font-weight: 600; }
.pl-id { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
.pl-id code { font: 600 14px Consolas, Menlo, monospace; letter-spacing: .06em; padding: 4px 8px; border: 1px solid var(--p-line); border-radius: 3px; background: var(--p-bg); user-select: all; }
.pl-row { display: grid; grid-template-columns: 1fr auto; gap: 6px; }
.pl input, .pl textarea { width: 100%; padding: 6px 8px; border: 1px solid var(--p-line); border-radius: 4px; background: var(--p-bg); color: var(--p-ink); font: inherit; user-select: text; }
.pl textarea { min-height: 52px; resize: vertical; font: 10.5px Consolas, Menlo, monospace; }
.pl button { border: 1px solid var(--p-line); background: var(--p-surface-2); color: var(--p-ink); font: inherit; padding: 5px 10px; border-radius: 4px; cursor: pointer; }
.pl button:hover { border-color: var(--p-accent); }
.pl small { color: var(--p-muted); font-size: 10.5px; line-height: 1.4; }
.pl .ok { color: var(--p-accent); } .pl .err { color: #e0897f; }
.pl details summary { cursor: pointer; font-size: 11.5px; color: var(--p-muted); }
`;
  function mountUi(container) {
    container.textContent = '';
    const st = document.createElement('style'); st.textContent = UI_CSS; container.appendChild(st);
    const box = document.createElement('div'); box.className = 'pl';
    box.innerHTML = '<h4>Ваш ID игрока</h4>' +
      '<div class="pl-id"><code data-r="id">…</code><button type="button" data-r="copy">Копировать</button></div>' +
      '<small>Один ID на все игры. Прогресс дублируется в хранилище расширения, и «Сбросить прогресс» в игре эту копию не удаляет.</small>' +
      '<div class="pl-row"><input type="text" data-r="in" placeholder="Войти по ID: LK-ABCD-2345" spellcheck="false" maxlength="20" /><button type="button" data-r="go">Войти</button></div>' +
      '<details><summary>Перенос в другой браузер или после переустановки</summary><div style="display:grid;gap:6px;margin-top:8px">' +
      '<button type="button" data-r="exp">Получить код сохранения</button>' +
      '<textarea data-r="code" spellcheck="false" placeholder="Код сохранения LP1.… (вставьте сюда, чтобы загрузить)"></textarea>' +
      '<button type="button" data-r="imp">Загрузить по коду</button></div></details>' +
      '<small data-r="msg"></small>';
    container.appendChild(box);
    const r = {}; box.querySelectorAll('[data-r]').forEach((n) => { r[n.dataset.r] = n; });
    const say = (t, k) => { r.msg.textContent = t; r.msg.className = k || ''; };
    const refresh = () => getId((id) => { r.id.textContent = id; });
    refresh();
    r.copy.addEventListener('click', () => getId((id) => { (navigator.clipboard ? navigator.clipboard.writeText(id) : Promise.reject()).then(() => say('ID скопирован.', 'ok'), () => { r.in.value = id; r.in.select(); say('Выделено — нажмите Ctrl+C.'); }); }));
    r.go.addEventListener('click', () => restoreById(r.in.value, (res) => {
      if (!res.ok) { say(res.reason, 'err'); return; }
      refresh(); r.in.value = ''; say('Готово: ' + res.titles.join(', ') + ' — прогресс восстановлен для ' + res.id + '.', 'ok');
    }));
    r.exp.addEventListener('click', () => exportCode((code) => { r.code.value = code; r.code.select(); say('Код создан. Сохраните его в надёжном месте — по нему прогресс можно загрузить где угодно.', 'ok'); }));
    r.imp.addEventListener('click', () => importCode(r.code.value, (res) => {
      if (!res.ok) { say(res.reason, 'err'); return; }
      refresh(); say('Загружено: ' + res.titles.join(', ') + '. ID: ' + res.id + '.', 'ok');
    }));
    return { refresh };
  }

  globalThis.LostikPlayer = { getId, snapshot, restoreById, exportCode, importCode, mountUi, normId };
})();
