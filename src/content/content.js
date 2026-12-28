/* Lostik — Темы: применение палитры на lostik.net и панель настройки на странице. */
(() => {
  'use strict';

  const T = globalThis.LostikThemes;
  const UI = globalThis.LostikUI;
  const Pets = globalThis.LostikPets;
  const Snow = globalThis.LostikSnow;
  if (!T || !UI) return;

  const CACHE_KEY = 'lostikThemeCache';
  const HOST_ID = 'lostik-fab-host';
  const STYLE_ID = 'lostik-theme-style';

  let state = readCache();
  let applying = false;
  let styleEl = null;
  let fabHost = null;
  let fabPanel = null;
  let fabOverlay = null;
  let panelUi = null;
  let panelOpen = false;
  let siteToggleUntil = 0;

  function readCache() {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (raw) return T.normalize(JSON.parse(raw));
    } catch (_) {}
    return T.normalize(T.DEFAULTS);
  }

  function writeCache(s) {
    try {
      const copy = { ...s };
      // Картинка может быть большой — localStorage-квота мала; тема применится из кэша,
      // а фон подгрузится из chrome.storage.local.
      if (copy.bgImage) { copy.bgImage = ''; copy._bg = 1; }
      if (copy.customPets) copy.customPets = [];
      if (copy.panelImage) copy.panelImage = '';
      localStorage.setItem(CACHE_KEY, JSON.stringify(copy));
    } catch (_) {}
  }

  function currentSiteDark() {
    const attr = document.documentElement && document.documentElement.getAttribute('data-theme');
    if (attr === 'dark' || attr === 'light') return attr === 'dark';
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) return T.isDark(meta.getAttribute('content') || '#fff');
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  function ensureStyle() {
    if (styleEl && styleEl.isConnected) return styleEl;
    styleEl = document.getElementById(STYLE_ID);
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = STYLE_ID;
      (document.head || document.documentElement).appendChild(styleEl);
    }
    return styleEl;
  }

  function apply(next, opts) {
    const options = opts || {};
    state = T.normalize(next);
    if (!options.live) writeCache(state);

    const root = document.documentElement;
    if (!root) return;
    applying = true;
    try {
      const activeTheme = state.enabled && state.preset !== 'site';
      const activeBg = state.enabled && !!state.bgImage;
      const built = T.buildCss(state, currentSiteDark());
      const css = activeTheme ? built.css : '';
      const st = ensureStyle();
      if (st.textContent !== css) st.textContent = css;
      const bgCss = activeBg ? (built.bgCss || '') : '';
      let bgEl = document.getElementById(STYLE_ID + '-bg');
      if (!bgEl) { bgEl = document.createElement('style'); bgEl.id = STYLE_ID + '-bg'; (document.head || document.documentElement).appendChild(bgEl); }
      if (bgEl.textContent !== bgCss) bgEl.textContent = bgCss;
      root.setAttribute('data-lostik-theme', activeTheme ? 'on' : 'off');
      root.setAttribute('data-lostik-bg', activeBg ? 'on' : 'off');

      const wantMode = state.mode === 'auto' ? null : state.mode;
      if (activeTheme && wantMode) {
        root.setAttribute('data-theme', wantMode);
      } else if (!activeTheme) {
        root.removeAttribute('data-lostik-theme');
      }
      syncFab();
      if (fabPanel) fabPanel.dataset.anim = state.animations === false ? 'off' : 'on';
    } finally {
      applying = false;
    }
    if (!options.skipSync && panelUi) panelUi.sync(state, currentSiteDark());
    if (Pets) {
      try { Pets.sync(state); } catch (err) { console.error('Lostik pets:', err); }
    }
    if (Snow) {
      try { Snow.sync(state); } catch (err) { console.error('Lostik snow:', err); }
    }
  }

  // Клик по переключателю сайта синхронизирует нашу тему;
  // восстановление темы сайтом при загрузке страницы не должно сбивать настройку.
  document.addEventListener('click', (e) => {
    if (e.target && e.target.closest && e.target.closest('.theme-toggle')) {
      siteToggleUntil = Date.now() + 1500;
    }
  }, true);

  function onThemeAttrChange(theme) {
    if (applying || !state.enabled) return;
    if (state.mode === 'auto' || state.preset === 'site') {
      apply(state);
      return;
    }
    if (theme === state.mode) return;
    if (Date.now() > siteToggleUntil) {
      applying = true;
      document.documentElement.setAttribute('data-theme', state.mode);
      applying = false;
      return;
    }
    const patch = { mode: theme };
    const curDark = T.computePalette(state, currentSiteDark()).mode === 'dark';
    if ((theme === 'dark') !== curDark) {
      Object.assign(patch, T.flipBase({ bg: state.bg, ink: state.ink, accent: state.accent }, theme === 'dark'), { preset: 'custom' });
    }
    save(T.normalize({ ...state, ...patch }));
  }

  // Применяем сразу, а запись в хранилище и полную синхронизацию панели откладываем:
  // иначе при перетаскивании ползунка каждый шаг пишет всё состояние (с картинками) и возвращает значения ползунков.
  let saveTimer = 0, lastSaveAt = 0, liveRaf = 0, liveNext = null, lastLive = 0;
  function flushSave() {
    clearTimeout(saveTimer); saveTimer = 0;
    lastSaveAt = Date.now();
    if (chrome.storage && chrome.storage.local) {
      chrome.storage.local.set({ [T.STORAGE_KEY]: state });
    }
  }
  function save(next, meta) {
    if (!(meta && meta.live)) {
      if (liveRaf) { clearTimeout(liveRaf); liveRaf = 0; }
      apply(next);
      flushSave();
      return;
    }
    // ползунок тянут: применяем не чаще кадра, пишем в хранилище и синхронизируем панель после паузы
    liveNext = next;
    state = T.normalize(next);
    if (!liveRaf) {
      const wait = Math.max(0, 40 - (performance.now() - lastLive));
      liveRaf = setTimeout(() => { liveRaf = 0; lastLive = performance.now(); apply(liveNext, { skipSync: true, live: true }); }, wait);
    }
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      if (liveRaf) { clearTimeout(liveRaf); liveRaf = 0; }
      apply(state, { skipSync: true });
      flushSave();
      if (panelUi) panelUi.sync(state, currentSiteDark());
    }, 350);
  }

  // ---- панель на странице (Shadow DOM) --------------------------------------

  const FAB_CSS = `
:host { all: initial; }
.lt-pop[data-anim="off"], .lt-pop[data-anim="off"]::backdrop { transition: none !important; animation: none !important; }
.lt-fab {
  position: absolute; right: 0; bottom: 0; width: 34px; height: 34px;
  border-radius: 8px; border: 1px solid rgba(128,128,128,.3); cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  background: #1a1918; color: #d8c4be; box-shadow: 0 2px 10px #0004;
  transition: transform .25s, box-shadow .25s, background .25s;
}
.lt-fab:hover { background: #26241f; }
.lt-lens { position: absolute; right: 42px; bottom: 0; width: 34px; height: 34px; border-radius: 8px; border: 1px solid rgba(128,128,128,.3); cursor: pointer; display: flex; align-items: center; justify-content: center; background: #1a1918; color: #d8c4be; box-shadow: 0 2px 10px #0004; padding: 0; }
.lt-lens:hover { background: #26241f; }
.lt-lens[aria-pressed="true"] { background: #d2b6b0; color: #171414; }
.lt-lens svg { width: 17px; height: 17px; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; }
.lt-lens:focus-visible { outline: 2px solid #c0a6a0; outline-offset: 2px; }
.lt-fab:focus-visible { outline: 2px solid #c0a6a0; outline-offset: 2px; }
.lt-fab svg { width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 1.6; }
.host-bar .lt-fab { bottom: 56px; }
/* Окно открывается через <dialog>.showModal(): оно попадает в top layer браузера
   и всегда центрируется по окну, независимо от стилей, transform и z-index сайта. */
dialog.lt-pop {
  overscroll-behavior: contain;
  position: fixed; inset: 0; margin: auto; padding: 0; border: 1px solid rgba(255,255,255,.1);
  width: min(800px, calc(100vw - 24px)); max-width: none; height: fit-content; max-height: calc(100vh - 24px);
  overflow: hidden; border-radius: 8px; background: #141312; color: #dbd6d0;
  box-shadow: 0 10px 40px #0009;
  opacity: 0; transform: translateY(6px);
  transition: transform .18s ease-out, opacity .15s ease;
}
/* при открытии игры окно плавно расширяется */
dialog.lt-pop.lt-game { width: min(1120px, calc(100vw - 24px)); --lt-h: min(760px, calc(100vh - 28px)); }
dialog.lt-pop.show { opacity: 1; transform: none; }
dialog.lt-pop::backdrop { background: rgba(8,8,10,.58); opacity: 0; transition: opacity .3s ease; }
dialog.lt-pop.show::backdrop { opacity: 1; }
@media (prefers-reduced-motion: reduce) { dialog.lt-pop, dialog.lt-pop::backdrop, .lt-fab { transition: none; } }
`;


  // ---- защита от «прокрутки сквозь окно» -----------------------------------
  // Пока окно открыто, колесо/тач/клавиши не должны прокручивать страницу сайта:
  // событие разрешается, только если внутри окна есть элемент, который реально может прокрутиться.
  const SCROLL_KEYS = new Set([' ', 'PageUp', 'PageDown', 'Home', 'End', 'ArrowUp', 'ArrowDown']);
  let htmlLock = null;

  function canConsume(path, dy) {
    for (const n of path) {
      if (n === fabPanel) break;
      if (!(n instanceof Element)) continue;
      const oy = getComputedStyle(n).overflowY;
      if ((oy === 'auto' || oy === 'scroll') && n.scrollHeight > n.clientHeight + 1) {
        if (dy < 0 && n.scrollTop > 0) return true;
        if (dy > 0 && n.scrollTop + n.clientHeight < n.scrollHeight - 1) return true;
      }
    }
    return false;
  }
  function onWheelGuard(e) {
    if (!panelOpen || e.ctrlKey) return;
    const path = e.composedPath();
    if (path.includes(fabPanel) && Math.abs(e.deltaY) < 0.5 && Math.abs(e.deltaX) > 0) return;
    if (path.includes(fabPanel) && canConsume(path, e.deltaY)) return;
    if (e.cancelable) e.preventDefault();
  }
  let touchY = 0;
  function onTouchStartGuard(e) { if (e.touches && e.touches[0]) touchY = e.touches[0].clientY; }
  function onTouchMoveGuard(e) {
    if (!panelOpen || !e.touches || !e.touches[0] || e.touches.length > 1) return;
    const dy = touchY - e.touches[0].clientY;
    const path = e.composedPath();
    if (path.includes(fabPanel) && canConsume(path, dy)) return;
    if (e.cancelable) e.preventDefault();
  }
  function onKeyGuard(e) {
    if (!panelOpen || !SCROLL_KEYS.has(e.key) || e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.composedPath()[0];
    const tag = t && t.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON' || tag === 'SUMMARY' || (t && t.isContentEditable)) return;
    e.preventDefault();
    const body = fabPanel && fabPanel.querySelector('.lt-body');
    if (!body) return;
    const page = body.clientHeight * 0.9;
    const k = e.key;
    if (k === 'ArrowDown') body.scrollBy({ top: 48 });
    else if (k === 'ArrowUp') body.scrollBy({ top: -48 });
    else if (k === 'PageDown' || (k === ' ' && !e.shiftKey)) body.scrollBy({ top: page });
    else if (k === 'PageUp' || k === ' ') body.scrollBy({ top: -page });
    else if (k === 'Home') body.scrollTo({ top: 0 });
    else if (k === 'End') body.scrollTo({ top: body.scrollHeight });
  }
  function lockPageScroll(on) {
    const root = document.documentElement;
    if (on) {
      if (htmlLock) return;
      htmlLock = { overflow: root.style.overflow, gutter: root.style.scrollbarGutter };
      root.style.scrollbarGutter = 'stable';
      root.style.overflow = 'hidden';
      window.addEventListener('wheel', onWheelGuard, { capture: true, passive: false });
      window.addEventListener('touchstart', onTouchStartGuard, { capture: true, passive: true });
      window.addEventListener('touchmove', onTouchMoveGuard, { capture: true, passive: false });
      window.addEventListener('keydown', onKeyGuard, true);
    } else if (htmlLock) {
      root.style.overflow = htmlLock.overflow;
      root.style.scrollbarGutter = htmlLock.gutter;
      htmlLock = null;
      window.removeEventListener('wheel', onWheelGuard, true);
      window.removeEventListener('touchstart', onTouchStartGuard, true);
      window.removeEventListener('touchmove', onTouchMoveGuard, true);
      window.removeEventListener('keydown', onKeyGuard, true);
    }
  }

  function ensureFab() {
    if (fabHost && fabHost.isConnected) return fabHost;
    if (!document.body) return null;
    fabHost = document.getElementById(HOST_ID);
    if (!fabHost) {
      fabHost = document.createElement('div');
      fabHost.id = HOST_ID;
      document.body.appendChild(fabHost);
    }
    const shadow = fabHost.shadowRoot || fabHost.attachShadow({ mode: 'open' });
    shadow.textContent = '';
    const style = document.createElement('style');
    style.textContent = FAB_CSS;
    shadow.appendChild(style);

    const fab = document.createElement('button');
    fab.type = 'button';
    fab.className = 'lt-fab';
    fab.setAttribute('aria-label', 'Настройка тем Lostik');
    fab.setAttribute('aria-expanded', 'false');
    fab.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.8-.9 1.5-1.9-.3-1 .3-1.8 1.3-1.8h1.7A4.5 4.5 0 0 0 21 12.8 9 9 0 0 0 12 3Z"/><circle cx="7.5" cy="11.5" r="1"/><circle cx="10" cy="7.5" r="1"/><circle cx="14.5" cy="7.5" r="1"/><circle cx="17" cy="11.5" r="1"/></svg>';

    fabPanel = document.createElement('dialog');
    fabPanel.className = 'lt-pop';
    fabPanel.setAttribute('aria-label', 'Lostik — настройки');
    fabPanel.tabIndex = -1;
    fabOverlay = fabPanel;
    panelUi = UI.create(fabPanel, {
      autoSnow: false,
      onChange: save
    });

    let closeTimer = 0;
    function setOpen(v) {
      if (v === panelOpen) return;
      panelOpen = v;
      fab.setAttribute('aria-expanded', String(v));
      clearTimeout(closeTimer);
      lockPageScroll(v);
      if (v) {
        panelUi.sync(state, currentSiteDark());
        if (typeof fabPanel.showModal === 'function') {
          if (!fabPanel.open) fabPanel.showModal();
        } else {
          fabPanel.setAttribute('open', '');
        }
        panelUi.setActive(true);
        requestAnimationFrame(() => fabPanel.classList.add('show'));
      } else {
        fabPanel.classList.remove('show');
        panelUi.setActive(false);
        closeTimer = setTimeout(() => {
          if (fabPanel.open) { if (typeof fabPanel.close === 'function') fabPanel.close(); else fabPanel.removeAttribute('open'); }
        }, 320);
      }
    }
    fab.addEventListener('click', (e) => { e.stopPropagation(); setOpen(!panelOpen); });
    // клик по затемнённому фону (target — сам <dialog>) закрывает окно
    fabPanel.addEventListener('mousedown', (e) => { if (e.target === fabPanel) setOpen(false); });
    // Esc: закрываем с анимацией вместо мгновенного закрытия
    fabPanel.addEventListener('cancel', (e) => { e.preventDefault(); setOpen(false); fab.focus(); });

    shadow.appendChild(fabPanel);
    shadow.appendChild(fab);
    const lensBtn = document.createElement('button');
    lensBtn.type = 'button'; lensBtn.className = 'lt-lens'; lensBtn.title = 'Лупа: приближать страницу колесом мыши';
    lensBtn.setAttribute('aria-label', 'Лупа'); lensBtn.setAttribute('aria-pressed', 'false');
    lensBtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/><path d="M8 10.5h5M10.5 8v5"/></svg>';
    lensBtn.addEventListener('click', (e) => { e.stopPropagation(); if (panelOpen) setOpen(false); if (globalThis.LostikLens) globalThis.LostikLens.toggle(); });
    if (globalThis.LostikLens) globalThis.LostikLens.onChange((v) => lensBtn.setAttribute('aria-pressed', String(v)));
    shadow.appendChild(lensBtn);
    return fabHost;
  }

  function syncFab() {
    const host = ensureFab();
    if (!host) return;
    host.style.display = state.showFab ? '' : 'none';
    host.classList.toggle('host-bar', !!document.querySelector('.phone-bar'));
  }

  // ---- инициализация --------------------------------------------------------

  apply(state, { skipSync: true });

  const rootObserver = new MutationObserver((records) => {
    for (const rec of records) {
      if (rec.attributeName === 'data-theme' && !applying) {
        onThemeAttrChange(document.documentElement.getAttribute('data-theme'));
      }
    }
  });
  if (document.documentElement) {
    rootObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  }

  let barTimer = 0;
  const bodyObserver = new MutationObserver(() => {
    if (barTimer || !fabHost) return;
    barTimer = setTimeout(() => {
      barTimer = 0;
      const onBar = !!document.querySelector('.phone-bar');
      if (fabHost) fabHost.classList.toggle('host-bar', onBar);
      if (Pets) Pets.setAboveBar(onBar);
    }, 400);
  });
  function onBodyReady() {
    ensureFab();
    syncFab();
    bodyObserver.observe(document.body, { childList: true, subtree: true });
    if (Pets) {
      try { Pets.sync(state); } catch (err) { console.error('Lostik pets:', err); }
    }
  }
  if (document.body) onBodyReady();
  else document.addEventListener('DOMContentLoaded', onBodyReady, { once: true });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local' || !(T.STORAGE_KEY in changes)) return;
    if (saveTimer || Date.now() - lastSaveAt < 1500) return;
    apply(changes[T.STORAGE_KEY].newValue);
  });

  chrome.runtime.onMessage.addListener((msg, _sender, respond) => {
    if (msg && msg.type === 'lostik:getContext') {
      respond({ siteDark: currentSiteDark(), state });
    }
  });

  T.ensureStandard(() => chrome.storage.local.get(T.STORAGE_KEY, (data) => {
    const stored = data && data[T.STORAGE_KEY];
    if (stored) apply(T.migrateLegacy(data));
    else chrome.storage.local.get([T.STORAGE_KEY, 'lostikDarkEnabled', 'lostikDarkSoft'], (legacy) => {
      if ('lostikDarkEnabled' in legacy || 'lostikDarkSoft' in legacy) {
        const migrated = T.migrateLegacy(legacy);
        chrome.storage.local.set({ [T.STORAGE_KEY]: migrated });
        apply(migrated);
      }
    });
  }));
})();
