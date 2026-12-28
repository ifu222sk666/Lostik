/* Lostik — лупа: круглое окно у курсора, приближающее страницу. Колесо мыши меняет увеличение,
   Shift+колесо — размер лупы, Esc — выключить. Содержимое берётся из копии страницы в изолированном iframe без скриптов. */
(() => {
  'use strict';

  const HOST_ID = 'lostik-lens-host';
  let host = null, shadow = null, lens = null, frame = null, label = null;
  let on = false, ready = false, zoom = 2.5, size = 220, mx = -999, my = -999, loadTimer = 0;
  const listeners = [];

  function snapshot() {
    const clone = document.documentElement.cloneNode(true);
    clone.querySelectorAll('script, noscript, iframe, #lostik-fab-host, #lostik-pets-host, #lostik-snow-host, #lostik-lens-host, video, audio').forEach((n) => n.remove());
    const head = clone.querySelector('head') || clone.insertBefore(document.createElement('head'), clone.firstChild);
    const base = document.createElement('base'); base.href = location.href; head.insertBefore(base, head.firstChild);
    const st = document.createElement('style'); st.textContent = 'html,body{overflow:hidden!important;cursor:default!important}*{animation:none!important;transition:none!important;caret-color:transparent!important}';
    head.appendChild(st);
    return '<!doctype html>' + clone.outerHTML;
  }

  function ensure() {
    if (host && host.isConnected) return;
    host = document.getElementById(HOST_ID);
    if (!host) {
      host = document.createElement('div'); host.id = HOST_ID; host.setAttribute('aria-hidden', 'true');
      host.style.cssText = 'all:initial;position:fixed;inset:0;width:0;height:0;z-index:2147482995;pointer-events:none;';
      document.documentElement.appendChild(host);
    }
    shadow = host.shadowRoot || host.attachShadow({ mode: 'open' });
    shadow.textContent = '';
    const st = document.createElement('style');
    st.textContent = '.lens{position:fixed;left:0;top:0;overflow:hidden;border-radius:50%;pointer-events:none;border:3px solid rgba(255,255,255,.85);box-shadow:0 0 0 1px rgba(0,0,0,.45),0 10px 30px rgba(0,0,0,.45);background:#fff;display:none;contain:strict}' +
      '.lens iframe{position:absolute;left:0;top:0;border:0;transform-origin:0 0;pointer-events:none;background:#fff}' +
      '.lbl{position:fixed;left:0;top:0;padding:2px 8px;border-radius:10px;background:rgba(0,0,0,.7);color:#fff;font:600 11px system-ui,sans-serif;pointer-events:none;display:none}' +
      '.msg{position:fixed;left:50%;top:14px;transform:translateX(-50%);padding:6px 12px;border-radius:4px;background:rgba(0,0,0,.78);color:#fff;font:12px system-ui,sans-serif;pointer-events:none;display:none}';
    lens = document.createElement('div'); lens.className = 'lens';
    frame = document.createElement('iframe'); frame.setAttribute('sandbox', 'allow-same-origin'); frame.setAttribute('tabindex', '-1'); frame.setAttribute('aria-hidden', 'true');
    lens.appendChild(frame);
    label = document.createElement('div'); label.className = 'lbl';
    shadow.append(st, lens, label);
  }

  function place() {
    if (!on || !ready) return;
    const r = size / 2;
    lens.style.width = lens.style.height = size + 'px';
    lens.style.transform = 'translate(' + (mx - r) + 'px,' + (my - r) + 'px)';
    const W = window.innerWidth, H = window.innerHeight;
    if (frame.dataset.w !== W + 'x' + H) { frame.style.width = W + 'px'; frame.style.height = H + 'px'; frame.dataset.w = W + 'x' + H; }
    frame.style.transform = 'translate(' + (r - mx * zoom) + 'px,' + (r - my * zoom) + 'px) scale(' + zoom + ')';
    label.textContent = '×' + zoom.toFixed(1).replace('.', ',');
    label.style.transform = 'translate(' + (mx - 14) + 'px,' + (my + r + 6) + 'px)';
  }
  let raf = 0;
  const sched = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; place(); }); };

  function syncScroll() {
    try { const w = frame.contentWindow; if (w) w.scrollTo(window.scrollX, window.scrollY); } catch (_) {}
  }
  function onMove(e) { mx = e.clientX; my = e.clientY; if (ready) { lens.style.display = 'block'; label.style.display = 'block'; } sched(); }
  function onWheel(e) {
    if (e.composedPath().some((n) => n && n.id === 'lostik-fab-host')) return;
    e.preventDefault(); e.stopPropagation();
    if (e.shiftKey) size = Math.max(120, Math.min(420, size + (e.deltaY < 0 ? 16 : -16)));
    else zoom = Math.max(1.3, Math.min(8, zoom * (e.deltaY < 0 ? 1.12 : 1 / 1.12)));
    sched();
  }
  function onKey(e) { if (e.key === 'Escape') { e.stopPropagation(); toggle(false); } }
  function onScroll() { syncScroll(); }
  function onResize() { if (on) { build(); } }

  function build() {
    ready = false; lens.style.display = 'none'; label.style.display = 'none';
    clearTimeout(loadTimer);
    frame.onload = () => { if (!on) return; clearTimeout(loadTimer); syncScroll(); ready = true; if (mx > -500) { lens.style.display = 'block'; label.style.display = 'block'; } sched(); };
    loadTimer = setTimeout(() => { if (!ready) { toggle(false); notice('Не удалось построить лупу на этой странице.'); } }, 6000);
    try { frame.srcdoc = snapshot(); } catch (_) { toggle(false); notice('Не удалось построить лупу на этой странице.'); }
  }
  function notice(text) {
    ensure(); const m = document.createElement('div'); m.className = 'msg'; m.textContent = text; m.style.display = 'block'; shadow.appendChild(m); setTimeout(() => m.remove(), 3500);
  }

  function toggle(v) {
    const next = typeof v === 'boolean' ? v : !on;
    if (next === on) return;
    on = next;
    if (on) {
      ensure(); document.documentElement.style.cursor = 'zoom-in';
      window.addEventListener('pointermove', onMove, true); window.addEventListener('wheel', onWheel, { capture: true, passive: false });
      window.addEventListener('keydown', onKey, true); window.addEventListener('scroll', onScroll, true); window.addEventListener('resize', onResize);
      build(); notice('Лупа: колесо — увеличение, Shift+колесо — размер, Esc — выключить');
    } else {
      document.documentElement.style.cursor = '';
      window.removeEventListener('pointermove', onMove, true); window.removeEventListener('wheel', onWheel, true);
      window.removeEventListener('keydown', onKey, true); window.removeEventListener('scroll', onScroll, true); window.removeEventListener('resize', onResize);
      clearTimeout(loadTimer); ready = false; frame.onload = null;
      if (lens) { lens.style.display = 'none'; label.style.display = 'none'; frame.srcdoc = ''; }
    }
    listeners.forEach((f) => f(on));
  }

  globalThis.LostikLens = { toggle, isOn: () => on, onChange: (f) => listeners.push(f) };
})();
