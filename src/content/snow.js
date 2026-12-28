/* Lostik — Темы: снег на самом сайте (поверх страницы, клики не перехватывает).
   Рисуется на canvas внутри Shadow DOM, настраивается в панели («Снег»). */
(() => {
  'use strict';

  const HOST_ID = 'lostik-snow-host';
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let host = null, canvas = null, ctx = null;
  let cfg = null, flakes = [], W = 0, H = 0, dpr = 1;
  let raf = 0, last = 0, wantRun = false, mounted = false;

  function hexRgb(hex) {
    const m = /^#([0-9a-f]{6})$/i.exec(hex || '');
    if (!m) return null;
    const n = parseInt(m[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function siteIsDark() {
    const a = document.documentElement && document.documentElement.getAttribute('data-theme');
    if (a === 'dark') return true;
    if (a === 'light') return false;
    return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  }

  function ensure() {
    if (host && host.isConnected) return true;
    if (!document.documentElement) return false;
    host = document.getElementById(HOST_ID);
    if (!host) {
      host = document.createElement('div');
      host.id = HOST_ID;
      host.setAttribute('aria-hidden', 'true');
      host.style.cssText = 'all:initial;position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:2147482980;contain:strict;';
      document.documentElement.appendChild(host);
    }
    const shadow = host.shadowRoot || host.attachShadow({ mode: 'open' });
    shadow.textContent = '';
    canvas = document.createElement('canvas');
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:block;';
    shadow.appendChild(canvas);
    ctx = canvas.getContext('2d');
    resize();
    return true;
  }

  function targetCount() {
    const area = W * H;
    return Math.min(700, Math.max(0, Math.round((cfg.snowDensity / 100) * area / 6000)));
  }

  function makeFlake(anywhere) {
    const z = Math.random();
    const sizeK = 0.55 + cfg.snowSize * 0.16;
    const r = (0.8 + z * 2.4) * sizeK;
    const shape = cfg.snowShape === 'dot' ? 0 : cfg.snowShape === 'flake' ? 1 : (Math.random() < 0.3 ? 1 : 0);
    return {
      x: Math.random() * (W + 80) - 40, y: anywhere ? Math.random() * H : -r * 3 - Math.random() * 40,
      z, r, v: 28 + z * 62, ph: Math.random() * 6.283, sw: 6 + Math.random() * 16, sp: 0.5 + Math.random() * 0.9,
      rot: Math.random() * 6.283, rs: (Math.random() - 0.5) * 1.2, a: 0.35 + z * 0.65,
      star: shape === 1 && r > 1.7
    };
  }

  function resize() {
    if (!canvas) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth || document.documentElement.clientWidth || 1200;
    H = window.innerHeight || document.documentElement.clientHeight || 800;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    fit();
  }

  function fit() {
    if (!cfg) return;
    const n = targetCount();
    while (flakes.length < n) flakes.push(makeFlake(true));
    if (flakes.length > n) flakes.length = n;
  }

  function drawStar(x, y, r, rot) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(rot);
    ctx.lineWidth = Math.max(0.7, r * 0.32);
    ctx.beginPath();
    for (let k = 0; k < 3; k++) {
      const a = (Math.PI / 3) * k;
      const cx = Math.cos(a) * r * 1.5, cy = Math.sin(a) * r * 1.5;
      ctx.moveTo(-cx, -cy); ctx.lineTo(cx, cy);
    }
    ctx.stroke();
    ctx.restore();
  }

  function frame(t) {
    if (!wantRun) { raf = 0; return; }
    const dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t;
    ctx.clearRect(0, 0, W, H);
    const speedK = 0.3 + cfg.snowSpeed * 0.17;
    const wind = cfg.snowWind * 7;
    const op = cfg.snowOpacity / 100;
    const rgb = hexRgb(cfg.snowColor) || (siteIsDark() ? [238, 242, 255] : [140, 165, 210]);
    ctx.strokeStyle = 'rgba(' + rgb + ',1)';
    for (const f of flakes) {
      f.y += f.v * speedK * dt;
      f.ph += dt * f.sp;
      f.x += wind * (0.4 + f.z) * dt;
      f.rot += f.rs * dt;
      if (f.y > H + 8 || f.x > W + 60 || f.x < -60) {
        const n = makeFlake(false);
        Object.assign(f, n);
        if (Math.abs(wind) > 1) f.x = wind > 0 ? -20 - Math.random() * 40 : W + 20 + Math.random() * 40;
        if (Math.abs(wind) > 1 && Math.random() < 0.5) { f.x = Math.random() * W; f.y = -10; }
      }
      const x = f.x + Math.sin(f.ph) * f.sw;
      const alpha = Math.min(1, f.a * op);
      if (f.star) {
        ctx.strokeStyle = 'rgba(' + rgb + ',' + alpha + ')';
        drawStar(x, f.y, f.r, f.rot);
      } else {
        ctx.fillStyle = 'rgba(' + rgb + ',' + alpha + ')';
        ctx.beginPath(); ctx.arc(x, f.y, f.r, 0, 6.2832); ctx.fill();
      }
    }
    raf = requestAnimationFrame(frame);
  }

  function run(on) {
    wantRun = on && !document.hidden;
    if (wantRun && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    if (!wantRun && raf) { cancelAnimationFrame(raf); raf = 0; }
  }

  function sync(state) {
    const on = !!(state && state.enabled !== false && state.siteSnow) && !reduce;
    if (!on) {
      cfg = state || cfg;
      run(false);
      if (ctx) ctx.clearRect(0, 0, W, H);
      if (host && host.isConnected) host.style.display = 'none';
      return;
    }
    const prevShape = cfg && cfg.snowShape, prevSize = cfg && cfg.snowSize;
    cfg = {
      snowDensity: state.snowDensity, snowSpeed: state.snowSpeed, snowSize: state.snowSize,
      snowOpacity: state.snowOpacity, snowWind: state.snowWind, snowShape: state.snowShape, snowColor: state.snowColor
    };
    if (!ensure()) return;
    host.style.display = '';
    if (prevShape !== cfg.snowShape || prevSize !== cfg.snowSize) flakes = [];
    fit();
    mounted = true;
    run(true);
  }

  document.addEventListener('visibilitychange', () => { if (mounted && cfg) run(!document.hidden); });
  window.addEventListener('resize', () => { if (mounted) resize(); });

  globalThis.LostikSnow = { sync };
})();
