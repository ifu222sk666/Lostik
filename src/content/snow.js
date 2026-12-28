/* Lostik — Визуал: частицы поверх сайта (снег, дождь, пузыри, светлячки, звёзды, конфетти, искры),
   шлейф за курсором, виньетка и зерно. Рисуется на canvas внутри Shadow DOM, клики не перехватывает. */
(() => {
  'use strict';

  const HOST_ID = 'lostik-snow-host';
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SHAPES = ['dot', 'flake', 'crystal', 'star', 'heart', 'petal', 'leaf', 'ring', 'diamond', 'spark', 'soft', 'cross', 'triangle', 'hex', 'moon'];
  const PALS = {
    rainbow: ['255,99,99', '255,170,60', '250,225,70', '110,210,120', '90,170,255', '170,120,255'],
    pastel: ['255,200,214', '200,225,255', '210,255,225', '255,240,200', '230,210,255'],
    warm: ['255,120,70', '255,170,60', '255,205,90', '240,90,80'],
    cool: ['120,190,255', '110,230,230', '160,160,255', '200,235,255'],
    mono: ['255,255,255', '210,214,224', '170,176,190']
  };
  const EFF = {
    sakura: { shape: 'petal', pal: ['255,183,197', '255,160,185', '255,205,215'], k: 7000, v: 0.55, sw: 1.5 },
    leaves: { shape: 'leaf', pal: ['217,119,43', '190,80,40', '230,170,50', '150,90,40'], k: 8000, v: 0.85, sw: 1.2 },
    hearts: { shape: 'heart', pal: ['255,107,129', '255,150,170', '230,70,110'], k: 11000, v: 0.7, rise: true, sw: 1 },
    lanterns: { pal: ['255,170,70', '255,140,60', '255,200,100'], k: 40000, v: 0.5, rise: true, sw: 1 },
    notes: { pal: ['255,255,255'], k: 18000, v: 0.7, rise: true, sw: 1.3 },
    bokeh: { pal: ['255,200,214', '200,225,255', '255,240,200', '210,255,225'], k: 0, walk: true },
    dust: { pal: ['255,245,220'], k: 9000, walk: true }
  };
  const SOFT = new Set(['aurora', 'fog', 'sunbeams', 'bokeh']);
  const SPECIAL_SET = ['aurora', 'meteors', 'matrix', 'fireworks', 'sunbeams', 'waves'];
  const CONFETTI = ['255,107,129', '255,200,87', '110,203,255', '140,230,160', '190,140,255', '255,150,90'];
  const SPECIAL = new Set(['aurora', 'meteors', 'matrix', 'fireworks', 'sunbeams', 'waves']);
  const TINTS = { warm: '255,170,80', cool: '80,150,255', rose: '255,110,170', green: '80,200,130', violet: '150,100,255', sepia: '190,140,80', gold: '255,200,60', ice: '150,220,255', night: '20,30,90', sunset: 'grad' };
  const GRAIN = "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 1.1 -.1'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";

  let host = null, canvas = null, ctx = null, vigEl = null, grainEl = null;
  let cfg = null, parts = [], trail = [], W = 0, H = 0, dpr = 1;
  let dragPause = false, raf = 0, last = 0, wantRun = false, mounted = false, partsOn = false, trailOn = false, glowOn = false, rippleOn = false, lastTrailAt = 0;
  let softCv = null, softCx = null, softLast = 0, softDt = 0, mainCx = null, perf = 1, ema = 0.0167, perfT = 0, gradeEl = null, fw = [], tintEl = null, mouse = { x: -999, y: -999 }, ripples = [], meteors = [], cols = [], flash = 0, nextFlash = 0;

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
    if (host && host.isConnected && canvas) return true;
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
    vigEl = document.createElement('div');
    vigEl.style.cssText = 'position:absolute;inset:0;pointer-events:none;display:none;';
    gradeEl = document.createElement('div');
    gradeEl.style.cssText = 'position:absolute;inset:0;pointer-events:none;display:none;';
    tintEl = document.createElement('div');
    tintEl.style.cssText = 'position:absolute;inset:0;pointer-events:none;display:none;';
    grainEl = document.createElement('div');
    grainEl.style.cssText = 'position:absolute;inset:0;pointer-events:none;display:none;mix-blend-mode:overlay;background-image:' + GRAIN + ';';
    softCv = document.createElement('canvas'); softCx = softCv.getContext('2d');
    softCv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:none;';
    canvas = document.createElement('canvas');
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:block;';
    shadow.append(gradeEl, tintEl, vigEl, grainEl, softCv, canvas);
    ctx = canvas.getContext('2d');
    resize();
    return true;
  }

  function targetCount() {
    const ty = cfg.fxType;
    if (SPECIAL.has(ty)) return 0;
    const pf = perf;
    if (ty === 'fog') return Math.max(2, Math.round((3 + cfg.snowDensity / 100 * 9) * pf));
    if (ty === 'bokeh') return Math.max(2, Math.round((4 + cfg.snowDensity / 100 * 14) * pf));
    if (EFF[ty]) { const e = EFF[ty]; return Math.min(500, Math.max(0, Math.round((cfg.snowDensity / 100) * W * H / e.k * pf))); }
    const k = ty === 'rain' || ty === 'storm' ? 4200 : cfg.fxType === 'stars' ? 14000 : cfg.fxType === 'fireflies' ? 22000 : 6000;
    return Math.min(700, Math.max(0, Math.round((cfg.snowDensity / 100) * W * H / k * pf)));
  }

  function pickShape() {
    const s = cfg.snowShape;
    if (s === 'mix') return Math.random() < 0.3 ? 'flake' : 'dot';
    if (s === 'mixall') return SHAPES[Math.floor(Math.random() * SHAPES.length)];
    return SHAPES.includes(s) ? s : 'dot';
  }

  function make(anywhere) {
    const type = cfg.fxType;
    const ef = EFF[type];
    const z = Math.random();
    const sizeK = 0.55 + cfg.snowSize * 0.16;
    let r = (0.8 + z * 2.4) * sizeK;
    const p = {
      x: Math.random() * (W + 80) - 40, y: anywhere ? Math.random() * H : -r * 3 - Math.random() * 40,
      z, r, v: 28 + z * 62, ph: Math.random() * 6.283, sw: 6 + Math.random() * 16, sp: 0.5 + Math.random() * 0.9,
      rot: Math.random() * 6.283, rs: (Math.random() - 0.5) * 1.2, a: 0.35 + z * 0.65, dir: 1, shape: 'dot', col: null, vx: 0, vy: 0
    };
    if (type === 'snow') {
      p.shape = pickShape();
      if (p.shape !== 'dot') p.r *= 1.35;
    } else if (type === 'fog') {
      p.r = (140 + z * 220) * (0.6 + cfg.snowSize * 0.1); p.v = 6 + z * 14; p.y = H * (0.25 + Math.random() * 0.75); p.x = Math.random() * (W + 200) - 100; p.a = 0.5 + z * 0.5;
    } else if (type === 'rain' || type === 'storm') {
      p.v = 380 + z * 520; p.r = 0.5 + z * 0.9 * (0.6 + cfg.snowSize * 0.1); p.len = (10 + z * 22) * (0.6 + cfg.snowSize * 0.1); p.a = 0.25 + z * 0.5; p.sw = 0;
    } else if (type === 'bubbles') {
      p.dir = -1; p.v = 14 + z * 34; p.r = (2.5 + z * 7) * (0.6 + cfg.snowSize * 0.12); p.y = anywhere ? Math.random() * H : H + p.r * 2 + Math.random() * 40; p.sw = 4 + Math.random() * 12; p.a = 0.3 + z * 0.5;
    } else if (type === 'fireflies') {
      p.y = Math.random() * H; p.x = Math.random() * W; p.r = (1.4 + z * 2.2) * (0.6 + cfg.snowSize * 0.12); p.vx = (Math.random() - 0.5) * 24; p.vy = (Math.random() - 0.5) * 24; p.sp = 0.8 + Math.random() * 1.6;
    } else if (type === 'stars') {
      p.y = Math.random() * H; p.x = Math.random() * W; p.r = (0.7 + z * 1.8) * (0.6 + cfg.snowSize * 0.12); p.sp = 0.6 + Math.random() * 2.2; p.shape = z > 0.72 ? 'spark' : 'dot';
    } else if (type === 'confetti') {
      p.v = 40 + z * 70; p.r = (2.2 + z * 3.2) * (0.6 + cfg.snowSize * 0.12); p.rs = (Math.random() - 0.5) * 7; p.col = CONFETTI[Math.floor(Math.random() * CONFETTI.length)]; p.a = 0.7 + z * 0.3; p.sw = 8 + Math.random() * 20;
    } else if (type === 'embers') {
      p.dir = -1; p.v = 24 + z * 60; p.r = (0.8 + z * 1.8) * (0.6 + cfg.snowSize * 0.12); p.y = anywhere ? Math.random() * H : H + 10 + Math.random() * 30; p.a = 0.5 + z * 0.5; p.sw = 6 + Math.random() * 18;
    }
    if (ef) {
      p.col = ef.pal[Math.floor(Math.random() * ef.pal.length)];
      if (ef.shape) { p.shape = ef.shape; p.r *= 1.6; p.v *= ef.v; p.sw = (6 + Math.random() * 16) * ef.sw; }
      if (ef.rise) { p.dir = -1; p.y = anywhere ? Math.random() * H : H + 20 + Math.random() * 40; p.v = (20 + z * 50) * (ef.v || 1); p.sw = (5 + Math.random() * 14) * (ef.sw || 1); }
      if (type === 'lanterns') { p.r = (6 + z * 8) * (0.6 + cfg.snowSize * 0.12); p.a = 0.55 + z * 0.4; }
      if (type === 'notes') { p.r = (11 + z * 10) * (0.6 + cfg.snowSize * 0.12); p.shape = Math.random() < 0.5 ? '♪' : '♫'; p.a = 0.5 + z * 0.5; }
      if (type === 'bokeh') { p.r = (22 + z * 52) * (0.6 + cfg.snowSize * 0.1); p.a = 0.18 + z * 0.3; p.vx = (Math.random() - 0.5) * 14; p.vy = (Math.random() - 0.5) * 10; p.x = Math.random() * W; p.y = Math.random() * H; }
      if (type === 'dust') { p.r = 0.6 + z * 1.4; p.vx = (Math.random() - 0.5) * 10; p.vy = (Math.random() - 0.5) * 8; p.x = Math.random() * W; p.y = Math.random() * H; p.a = 0.25 + z * 0.55; }
    }
    if (cfg.fxPalette && PALS[cfg.fxPalette]) { const pl = PALS[cfg.fxPalette]; p.col = pl[Math.floor(Math.random() * pl.length)]; }
    return p;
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
    const n = partsOn ? targetCount() : 0;
    while (parts.length < n) parts.push(make(true));
    if (parts.length > n) parts.length = n;
  }

  // ---- формы ----
  function spokes(x, y, r, rot, n, k) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.lineWidth = Math.max(0.7, r * 0.3); ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i < n; i++) { const a = (Math.PI / n) * i; const cx = Math.cos(a) * r * k, cy = Math.sin(a) * r * k; ctx.moveTo(-cx, -cy); ctx.lineTo(cx, cy); }
    ctx.stroke(); ctx.restore();
  }
  function crystal(x, y, r, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.lineWidth = Math.max(0.7, r * 0.26); ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i, ca = Math.cos(a), sa = Math.sin(a), L = r * 1.7;
      ctx.moveTo(0, 0); ctx.lineTo(ca * L, sa * L);
      const bx = ca * L * 0.55, by = sa * L * 0.55, b = L * 0.32;
      ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(a + 0.9) * b, by + Math.sin(a + 0.9) * b);
      ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(a - 0.9) * b, by + Math.sin(a - 0.9) * b);
    }
    ctx.stroke(); ctx.restore();
  }
  function starPath(x, y, r, rot, pts, inner) {
    ctx.beginPath();
    for (let i = 0; i < pts * 2; i++) {
      const rr = i % 2 ? r * inner : r, a = rot + (Math.PI / pts) * i - Math.PI / 2;
      const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
      if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  }
  function heart(x, y, r, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot * 0.25); const s = r * 0.9;
    ctx.beginPath(); ctx.moveTo(0, s * 0.9);
    ctx.bezierCurveTo(-s * 1.6, -s * 0.1, -s * 0.9, -s * 1.3, 0, -s * 0.4);
    ctx.bezierCurveTo(s * 0.9, -s * 1.3, s * 1.6, -s * 0.1, 0, s * 0.9);
    ctx.fill(); ctx.restore();
  }
  function petal(x, y, r, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.beginPath(); ctx.ellipse(0, 0, r * 1.5, r * 0.8, 0, 0, 6.2832); ctx.fill(); ctx.restore();
  }
  function leaf(x, y, r, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.beginPath(); ctx.moveTo(-r * 1.6, 0); ctx.quadraticCurveTo(0, -r * 1.3, r * 1.6, 0); ctx.quadraticCurveTo(0, r * 1.3, -r * 1.6, 0);
    ctx.fill(); ctx.restore();
  }
  function drawShape(p, x, y, rgb, alpha) {
    const col = 'rgba(' + rgb + ',' + alpha + ')';
    ctx.fillStyle = col; ctx.strokeStyle = col;
    switch (p.shape) {
      case 'flake': spokes(x, y, p.r, p.rot, 3, 1.5); break;
      case 'crystal': crystal(x, y, p.r, p.rot); break;
      case 'star': starPath(x, y, p.r * 1.5, p.rot, 5, 0.45); break;
      case 'heart': heart(x, y, p.r, p.rot); break;
      case 'petal': petal(x, y, p.r, p.rot); break;
      case 'leaf': leaf(x, y, p.r, p.rot); break;
      case 'diamond': starPath(x, y, p.r * 1.4, p.rot, 2, 0.55); break;
      case 'spark': starPath(x, y, p.r * 2, 0, 4, 0.18); break;
      case 'soft': { const g = ctx.createRadialGradient(x, y, 0, x, y, p.r * 2.4); g.addColorStop(0, 'rgba(' + rgb + ',' + alpha + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); ctx.fillStyle = g; ctx.fillRect(x - p.r * 2.4, y - p.r * 2.4, p.r * 4.8, p.r * 4.8); break; }
      case 'cross': spokes(x, y, p.r, p.rot * 0.2, 2, 1.4); break;
      case 'triangle': starPath(x, y, p.r * 1.5, p.rot, 3, 1); break;
      case 'hex': starPath(x, y, p.r * 1.4, p.rot, 6, 1); break;
      case 'moon': ctx.beginPath(); ctx.arc(x, y, p.r * 1.3, 0, 6.2832); ctx.fill(); ctx.globalCompositeOperation = 'destination-out'; ctx.beginPath(); ctx.arc(x + p.r * 0.6, y - p.r * 0.2, p.r * 1.1, 0, 6.2832); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; break;
      case 'ring': ctx.lineWidth = Math.max(0.8, p.r * 0.3); ctx.beginPath(); ctx.arc(x, y, p.r * 1.1, 0, 6.2832); ctx.stroke(); break;
      default: ctx.beginPath(); ctx.arc(x, y, p.r, 0, 6.2832); ctx.fill();
    }
  }

  const sprites = new Map();
  function sprite(kind, rgb) {
    const key = kind + '|' + rgb; let c = sprites.get(key); if (c) return c;
    c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(' + rgb + ',1)'); g.addColorStop(1, 'rgba(' + rgb + ',0)');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128); sprites.set(key, c); if (sprites.size > 40) sprites.delete(sprites.keys().next().value); return c;
  }
  const strips = new Map();
  function strip(rgb, hh) {
    const key = rgb + '|' + hh; let c = strips.get(key); if (c) return c;
    c = document.createElement('canvas'); c.width = 2; c.height = hh; const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, hh); g.addColorStop(0, 'rgba(' + rgb + ',0)'); g.addColorStop(0.35, 'rgba(' + rgb + ',0.9)'); g.addColorStop(1, 'rgba(' + rgb + ',0)');
    x.fillStyle = g; x.fillRect(0, 0, 2, hh); strips.set(key, c); if (strips.size > 12) strips.delete(strips.keys().next().value); return c;
  }
  function drawParticle(p, x, rgb, alpha, t) {
    const type = cfg.fxType;
    if (p.col && !cfg.snowColor) rgb = p.col;
    const ef = EFF[type];
    if (type === 'snow' || (ef && ef.shape)) { drawShape(p, x, p.y, rgb, alpha); return; }
    if (type === 'lanterns') {
      const g = ctx.createRadialGradient(x, p.y, 0, x, p.y, p.r * 3); g.addColorStop(0, 'rgba(' + rgb + ',' + (alpha * 0.45) + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)');
      ctx.fillStyle = g; ctx.fillRect(x - p.r * 3, p.y - p.r * 3, p.r * 6, p.r * 6);
      ctx.fillStyle = 'rgba(' + rgb + ',' + alpha + ')'; ctx.beginPath(); ctx.ellipse(x, p.y, p.r * 0.75, p.r, 0, 0, 6.2832); ctx.fill();
      ctx.fillStyle = 'rgba(80,40,10,' + (alpha * 0.8) + ')'; ctx.fillRect(x - p.r * 0.4, p.y - p.r * 1.05, p.r * 0.8, p.r * 0.2); ctx.fillRect(x - p.r * 0.4, p.y + p.r * 0.85, p.r * 0.8, p.r * 0.2); return;
    }
    if (type === 'notes') { ctx.fillStyle = 'rgba(' + rgb + ',' + alpha + ')'; ctx.font = p.r + 'px serif'; ctx.fillText(p.shape, x, p.y); return; }
    if (type === 'bokeh') {
      const g = ctx.createRadialGradient(p.x, p.y, p.r * 0.2, p.x, p.y, p.r); g.addColorStop(0, 'rgba(' + rgb + ',' + (alpha * 0.55) + ')'); g.addColorStop(0.85, 'rgba(' + rgb + ',' + (alpha * 0.4) + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)');
      ctx.fillStyle = g; ctx.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2); return;
    }
    if (type === 'dust') { ctx.fillStyle = 'rgba(' + rgb + ',' + (alpha * (0.5 + 0.5 * Math.sin(p.ph))) + ')'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill(); return; }
    if (type === 'fog') {
      ctx.globalAlpha = 0.2 * alpha; ctx.drawImage(sprite('fog', String(rgb)), p.x - p.r, p.y - p.r, p.r * 2, p.r * 2); ctx.globalAlpha = 1; return;
    }
    if (type === 'rain' || type === 'storm') {
      const sl = cfg.snowWind * 0.02;
      ctx.strokeStyle = 'rgba(' + rgb + ',' + alpha + ')'; ctx.lineWidth = p.r; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.len * (0.12 + sl), p.y - p.len); ctx.stroke(); return;
    }
    if (type === 'bubbles') {
      ctx.strokeStyle = 'rgba(' + rgb + ',' + alpha + ')'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(x, p.y, p.r, 0, 6.2832); ctx.stroke();
      ctx.fillStyle = 'rgba(' + rgb + ',' + (alpha * 0.18) + ')'; ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,' + (alpha * 0.8) + ')'; ctx.beginPath(); ctx.arc(x - p.r * 0.35, p.y - p.r * 0.35, Math.max(0.6, p.r * 0.16), 0, 6.2832); ctx.fill(); return;
    }
    if (type === 'fireflies') {
      const k = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(p.ph));
      ctx.fillStyle = 'rgba(' + rgb + ',' + (alpha * 0.16 * k) + ')'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 4.2, 0, 6.2832); ctx.fill();
      ctx.fillStyle = 'rgba(' + rgb + ',' + (alpha * 0.9 * k) + ')'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill(); return;
    }
    if (type === 'stars') {
      const k = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(p.ph * 2));
      p.shape === 'spark' ? (ctx.fillStyle = 'rgba(' + rgb + ',' + (alpha * k) + ')', starPath(p.x, p.y, p.r * 2.6, 0, 4, 0.16)) : (ctx.fillStyle = 'rgba(' + rgb + ',' + (alpha * k) + ')', ctx.beginPath(), ctx.arc(p.x, p.y, p.r, 0, 6.2832), ctx.fill());
      return;
    }
    if (type === 'confetti') {
      ctx.save(); ctx.translate(x, p.y); ctx.rotate(p.rot); ctx.scale(1, Math.cos(p.rot * 1.3));
      ctx.fillStyle = 'rgba(' + (cfg.snowColor ? rgb : p.col) + ',' + Math.min(1, alpha) + ')'; ctx.fillRect(-p.r, -p.r * 0.6, p.r * 2, p.r * 1.2); ctx.restore(); return;
    }
    if (type === 'embers') {
      const e = cfg.snowColor ? rgb : [255, 150 + Math.round(p.z * 60), 60];
      ctx.fillStyle = 'rgba(' + e + ',' + (alpha * 0.2) + ')'; ctx.beginPath(); ctx.arc(x, p.y, p.r * 3, 0, 6.2832); ctx.fill();
      ctx.fillStyle = 'rgba(' + e + ',' + alpha + ')'; ctx.beginPath(); ctx.arc(x, p.y, p.r, 0, 6.2832); ctx.fill();
    }
  }

  function defaultColor() {
    const t = cfg.fxType, dark = siteIsDark();
    if (EFF[t] && EFF[t].pal) return EFF[t].pal[0].split(',').map(Number);
    if (t === 'rain' || t === 'storm') return dark ? [170, 200, 240] : [90, 120, 170];
    if (t === 'fog') return dark ? [190, 200, 220] : [120, 130, 150];
    if (t === 'matrix') return [70, 230, 120];
    if (t === 'bubbles') return dark ? [170, 220, 255] : [90, 150, 210];
    if (t === 'fireflies') return [255, 236, 130];
    if (t === 'stars') return dark ? [255, 250, 225] : [120, 130, 170];
    return dark ? [238, 242, 255] : [140, 165, 210];
  }

  function drawSpecial(type, dt, t) {
    const op = cfg.snowOpacity / 100, speedK = 0.3 + cfg.snowSpeed * 0.17, dens = cfg.snowDensity / 100;
    if (type === 'aurora') {
      const cols3 = [[80, 255, 170], [90, 190, 255], [190, 120, 255]];
      const hh = H * 0.6, sw = Math.round(14 / Math.max(0.35, perf));
      cols3.forEach((c, k) => {
        const img = strip(c.join(','), Math.round(hh));
        for (let x = 0; x < W; x += sw) {
          const a = 0.5 + 0.5 * Math.sin(x * 0.006 + t * 0.00035 * speedK * (k + 1) + k * 2) * Math.sin(x * 0.0021 - t * 0.0002 * speedK + k);
          ctx.globalAlpha = Math.max(0, a) * 0.28 * op * (0.4 + dens * 0.8);
          const off = Math.sin(x * 0.004 + t * 0.0004 * speedK + k) * H * 0.05 + k * H * 0.04;
          ctx.drawImage(img, x, off, sw + 1, hh);
        }
      });
      ctx.globalAlpha = 1; return;
    }
    if (type === 'meteors') {
      if (Math.random() < dt * (0.3 + dens * 2.2)) {
        const ang = 0.55 + Math.random() * 0.35, v = 600 + Math.random() * 500;
        meteors.push({ x: Math.random() * W * 1.1, y: -20 - Math.random() * H * 0.3, vx: -Math.cos(ang) * v, vy: Math.sin(ang) * v, life: 1, len: 90 + Math.random() * 120 });
      }
      const rgb = hexRgb(cfg.snowColor) || (siteIsDark() ? [255, 250, 230] : [90, 100, 150]);
      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i]; m.x += m.vx * speedK * dt; m.y += m.vy * speedK * dt; m.life -= dt * 0.5;
        if (m.life <= 0 || m.y > H + 40 || m.x < -200) { meteors.splice(i, 1); continue; }
        const n = Math.hypot(m.vx, m.vy), tx = m.x - m.vx / n * m.len, ty = m.y - m.vy / n * m.len;
        const g = ctx.createLinearGradient(m.x, m.y, tx, ty);
        g.addColorStop(0, 'rgba(' + rgb + ',' + (0.95 * op) + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)');
        ctx.strokeStyle = g; ctx.lineWidth = 1.6 * (0.6 + cfg.snowSize * 0.12); ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(tx, ty); ctx.stroke();
      }
      return;
    }
    if (type === 'fireworks') {
      if (Math.random() < dt * (0.25 + dens * 1.3)) fw.push({ k: 0, x: W * (0.1 + Math.random() * 0.8), y: H + 10, vy: -(380 + Math.random() * 220), ty: H * (0.12 + Math.random() * 0.35), col: (cfg.fxPalette && PALS[cfg.fxPalette] ? PALS[cfg.fxPalette] : PALS.rainbow)[Math.floor(Math.random() * 6) % (cfg.fxPalette && PALS[cfg.fxPalette] ? PALS[cfg.fxPalette].length : 6)] });
      const own = hexRgb(cfg.snowColor);
      for (let i = fw.length - 1; i >= 0; i--) {
        const f = fw[i];
        if (f.k === 0) {
          f.y += f.vy * speedK * dt; f.vy += 160 * dt;
          ctx.fillStyle = 'rgba(255,240,200,' + (0.9 * op) + ')'; ctx.fillRect(f.x - 1, f.y, 2, 9);
          if (f.y <= f.ty || f.vy > -80) { const n = 34 + Math.floor(Math.random() * 18), c = own ? own.join(',') : f.col; f.k = 1; f.s = []; for (let j = 0; j < n; j++) { const a = (j / n) * 6.2832 + Math.random() * 0.2, sp = 70 + Math.random() * 130; f.s.push({ x: f.x, y: f.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, c }); } f.life = 1; }
        } else {
          f.life -= dt * 0.7; if (f.life <= 0) { fw.splice(i, 1); continue; }
          for (const s of f.s) { s.vy += 90 * dt; s.vx *= 0.985; s.x += s.vx * speedK * dt; s.y += s.vy * speedK * dt; ctx.fillStyle = 'rgba(' + s.c + ',' + (f.life * op).toFixed(3) + ')'; ctx.fillRect(s.x - 1.2, s.y - 1.2, 2.4, 2.4); }
        }
      }
      return;
    }
    if (type === 'sunbeams') {
      const rgb = hexRgb(cfg.snowColor) || (siteIsDark() ? [255, 235, 190] : [255, 225, 150]);
      for (let k = 0; k < 6; k++) {
        const a = (0.07 + 0.07 * Math.sin(t * 0.0004 * speedK + k * 1.7)) * op * (0.5 + dens), x0 = W * (0.05 + k * 0.17), w = 40 + k * 14;
        const g = ctx.createLinearGradient(x0, 0, x0 + H * 0.5, H); g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x0, 0); ctx.lineTo(x0 + w, 0); ctx.lineTo(x0 + w + H * 0.7, H); ctx.lineTo(x0 + H * 0.35, H); ctx.closePath(); ctx.fill();
      }
      return;
    }
    if (type === 'waves') {
      const rgb = hexRgb(cfg.snowColor) || (siteIsDark() ? [90, 160, 230] : [60, 130, 210]);
      for (let k = 0; k < 3; k++) {
        const base = H - H * (0.05 + dens * 0.09) * (1 + k * 0.5), amp = 8 + k * 5;
        ctx.fillStyle = 'rgba(' + rgb + ',' + (0.16 * op) + ')'; ctx.beginPath(); ctx.moveTo(0, H);
        for (let x = 0; x <= W; x += 14) ctx.lineTo(x, base + Math.sin(x * 0.012 * (1 + k * 0.3) + t * 0.0009 * speedK * (k % 2 ? -1 : 1) + k * 2) * amp);
        ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
      }
      return;
    }
    if (type === 'matrix') {
      const fs = 14 + Math.round(cfg.snowSize), n = Math.ceil(W / fs);
      if (cols.length !== n || cols.fs !== fs) { cols = Array.from({ length: n }, () => ({ y: -Math.random() * H, v: 60 + Math.random() * 140, s: Array.from({ length: 22 }, () => String.fromCharCode(0x30A0 + Math.floor(Math.random() * 96))) })); cols.fs = fs; }
      const rgb = hexRgb(cfg.snowColor) || [70, 230, 120];
      ctx.font = fs + 'px monospace';
      cols.forEach((c, i) => {
        if (Math.random() > dens + 0.15 && c.y < 0) return;
        c.y += c.v * speedK * dt;
        if (Math.random() < dt * 4) c.s[Math.floor(Math.random() * c.s.length)] = String.fromCharCode(0x30A0 + Math.floor(Math.random() * 96));
        for (let k = 0; k < c.s.length; k++) {
          const yy = c.y - k * fs; if (yy < -fs || yy > H + fs) continue;
          ctx.fillStyle = k === 0 ? 'rgba(220,255,230,' + op + ')' : 'rgba(' + rgb + ',' + (op * (1 - k / c.s.length) * 0.85) + ')';
          ctx.fillText(c.s[k], i * fs, yy);
        }
        if (c.y - c.s.length * fs > H) { c.y = -Math.random() * H * 0.6; c.v = 60 + Math.random() * 140; }
      });
    }
  }

  function drawParts(dt, t) {
      const type = cfg.fxType;
    if (type === 'storm') {
      if (flash > 0) { ctx.fillStyle = 'rgba(235,240,255,' + (flash * 0.22).toFixed(3) + ')'; ctx.fillRect(0, 0, W, H); flash = Math.max(0, flash - dt * 1.7); }
      if (!nextFlash) nextFlash = t + 3000; else if (t > nextFlash) { flash = 1; nextFlash = t + 6000 + Math.random() * 7000; }
    }
    const speedK = 0.3 + cfg.snowSpeed * 0.17;
    const wind = cfg.snowWind * 7;
    const op = cfg.snowOpacity / 100;
    const rgb = hexRgb(cfg.snowColor) || defaultColor();
    for (const p of parts) {
      p.ph += dt * p.sp;
      p.rot += p.rs * dt;
      if (type === 'fireflies' || type === 'dust' || type === 'bokeh') {
        p.vx += (Math.random() - 0.5) * 30 * dt; p.vy += (Math.random() - 0.5) * 30 * dt;
        p.vx = Math.max(-26, Math.min(26, p.vx)); p.vy = Math.max(-26, Math.min(26, p.vy));
        p.x += (p.vx + wind * 0.3) * speedK * dt; p.y += p.vy * speedK * dt;
        if (p.x < -10) p.x = W + 10; else if (p.x > W + 10) p.x = -10;
        if (p.y < -10) p.y = H + 10; else if (p.y > H + 10) p.y = -10;
      } else if (type === 'stars') {
        /* неподвижны, только мерцают */
      } else if (type === 'fog') {
        p.x += (p.v + wind * 2) * speedK * dt; if (p.x > W + p.r) p.x = -p.r; else if (p.x < -p.r - 50) p.x = W + p.r;
      } else if (type === 'rain' || type === 'storm') {
        p.y += p.v * speedK * dt; p.x += (wind * 2 + p.v * 0.12 * 0 ) * dt - (0);
      } else {
        p.y += p.dir * p.v * speedK * dt;
        p.x += wind * (0.4 + p.z) * dt;
      }
      const out = type === 'fog' ? false : p.dir > 0 ? p.y > H + 12 : p.y < -12;
      if (type !== 'fog' && (out || p.x > W + 60 || p.x < -60)) {
        const n = make(false); Object.assign(p, n);
        if (type === 'rain' || type === 'storm') p.y = -10 - Math.random() * 40;
        if (Math.abs(wind) > 1 && type !== 'fireflies' && type !== 'dust' && type !== 'bokeh') {
          p.x = wind > 0 ? -20 - Math.random() * 40 : W + 20 + Math.random() * 40;
          if (Math.random() < 0.5) { p.x = Math.random() * W; p.y = p.dir > 0 ? -10 : H + 10; }
        }
      }
      const x = type === 'rain' || type === 'storm' || type === 'fog' || type === 'fireflies' || type === 'stars' || type === 'dust' || type === 'bokeh' ? p.x : p.x + Math.sin(p.ph) * p.sw;
      let alpha = Math.min(1, p.a * op);
      if (type === 'embers') alpha *= Math.max(0.1, p.dir < 0 ? p.y / H : 1);
      drawParticle(p, x, rgb, alpha, t);
    }
  }

  function frame(t) {
    if (!wantRun || dragPause) { raf = 0; return; }
    const raw = (t - last) / 1000 || 0.016;
    const dt = Math.min(0.05, raw); last = t;
    ema = ema * 0.96 + Math.min(0.2, raw) * 0.04;
    if (t - perfT > 2500) {
      perfT = t;
      // слабый ПК: если кадры стабильно дольше ~33 мс, плавно уменьшаем число частиц
      if (ema > 0.036 && perf > 0.35) { perf = Math.max(0.35, perf - 0.2); fit(); }
      else if (ema < 0.019 && perf < 1) { perf = Math.min(1, perf + 0.1); fit(); }
    }
    ctx.clearRect(0, 0, W, H);
    if (partsOn && SOFT.has(cfg.fxType)) {
      // медленные «мягкие» эффекты рисуются в маленьком слое ~24 раза в секунду, а растягивает его браузер (видеокарта)
      softDt += dt;
      if (t - softLast >= 40) {
        const lw = Math.max(2, Math.round(W / 5)), lh = Math.max(2, Math.round(H / 5));
        if (softCv.width !== lw || softCv.height !== lh) { softCv.width = lw; softCv.height = lh; }
        softCx.setTransform(1, 0, 0, 1, 0, 0); softCx.clearRect(0, 0, lw, lh); softCx.setTransform(lw / W, 0, 0, lh / H, 0, 0);
        mainCx = ctx; ctx = softCx;
        try { if (SPECIAL.has(cfg.fxType)) drawSpecial(cfg.fxType, softDt, t); else drawParts(softDt, t); } finally { ctx = mainCx; }
        softLast = t; softDt = 0;
      }
    } else if (partsOn && SPECIAL.has(cfg.fxType)) drawSpecial(cfg.fxType, dt, t);
    else if (partsOn) drawParts(dt, t);
    if (trailOn && trail.length) {
      const rgb = hexRgb(cfg.snowColor) || (siteIsDark() ? [238, 242, 255] : [120, 140, 190]);
      for (let i = trail.length - 1; i >= 0; i--) {
        const q = trail[i]; q.life -= dt * 1.8;
        if (q.life <= 0) { trail.splice(i, 1); continue; }
        ctx.fillStyle = 'rgba(' + rgb + ',' + (q.life * 0.6) + ')';
        ctx.beginPath(); ctx.arc(q.x, q.y, 1.5 + q.life * 4, 0, 6.2832); ctx.fill();
      }
    }
    if (glowOn && mouse.x > -500) {
      const rgb = hexRgb(cfg.snowColor) || (siteIsDark() ? [255, 240, 200] : [255, 200, 120]);
      const g = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 130);
      g.addColorStop(0, 'rgba(' + rgb + ',0.28)'); g.addColorStop(1, 'rgba(' + rgb + ',0)');
      ctx.fillStyle = g; ctx.fillRect(mouse.x - 130, mouse.y - 130, 260, 260);
    }
    if (rippleOn && ripples.length) {
      const rgb = hexRgb(cfg.snowColor) || (siteIsDark() ? [238, 242, 255] : [90, 110, 170]);
      for (let i = ripples.length - 1; i >= 0; i--) {
        const q = ripples[i]; q.t += dt / 0.7;
        if (q.t >= 1) { ripples.splice(i, 1); continue; }
        ctx.strokeStyle = 'rgba(' + rgb + ',' + ((1 - q.t) * 0.7).toFixed(3) + ')'; ctx.lineWidth = 2 * (1 - q.t) + 0.5;
        ctx.beginPath(); ctx.arc(q.x, q.y, 6 + q.t * 70, 0, 6.2832); ctx.stroke();
      }
    }
    raf = requestAnimationFrame(frame);
  }

  function run(on) {
    wantRun = on && !document.hidden;
    if (wantRun && !raf && !dragPause) { last = performance.now(); raf = requestAnimationFrame(frame); }
    if (!wantRun && raf) { cancelAnimationFrame(raf); raf = 0; }
  }

  window.addEventListener('pointerdown', (e) => { if (rippleOn) { ripples.push({ x: e.clientX, y: e.clientY, t: 0 }); if (ripples.length > 8) ripples.shift(); } }, { passive: true, capture: true });
  window.addEventListener('pointermove', (e) => {
    mouse.x = e.clientX; mouse.y = e.clientY;
    if (!trailOn) return;
    const now = performance.now();
    if (now - lastTrailAt < 24) return;
    lastTrailAt = now;
    trail.push({ x: e.clientX, y: e.clientY, life: 1 });
    if (trail.length > 36) trail.shift();
  }, { passive: true });

  function sync(state) {
    const s = state || {};
    const enabled = s.enabled !== false;
    const motion = s.animations !== false && !reduce;
    const vig = enabled ? Number(s.fxVignette) || 0 : 0;
    const gr = enabled ? Number(s.fxGrain) || 0 : 0;
    partsOn = enabled && !!s.siteSnow && motion;
    trailOn = enabled && !!s.fxTrail && motion;
    glowOn = enabled && !!s.fxGlow && motion;
    rippleOn = enabled && !!s.fxRipple && motion;
    const tint = enabled && s.fxTint && TINTS[s.fxTint] ? s.fxTint : '';
    const tintP = Number(s.fxTintPower) || 0;
    const sat = Number(s.fxSat) || 100, con = Number(s.fxContrast) || 100, bri = Number(s.fxBright) || 100, hue = Number(s.fxHue) || 0;
    const grade = enabled && (sat !== 100 || con !== 100 || bri !== 100 || hue !== 0);
    cfg = {
      snowDensity: s.snowDensity, snowSpeed: s.snowSpeed, snowSize: s.snowSize, snowOpacity: s.snowOpacity,
      snowWind: s.snowWind, snowShape: s.snowShape, snowColor: s.snowColor, fxType: s.fxType || 'snow', fxPalette: s.fxPalette || ''
    };
    const pointerOn = trailOn || glowOn || rippleOn;
    if (!partsOn && !pointerOn && !vig && !gr && !tint && !grade) {
      run(false);
      if (ctx) ctx.clearRect(0, 0, W, H);
      if (host && host.isConnected) host.style.display = 'none';
      parts = []; trail = []; ripples = []; meteors = []; cols = []; fw = [];
      return;
    }
    if (!ensure()) return;
    host.style.display = '';
    const sig = cfg.fxType + '|' + cfg.snowShape + '|' + cfg.snowSize + '|' + cfg.fxPalette;
    if (sig !== sync.sig) { parts = []; sync.sig = sig; }
    tintEl.style.display = tint ? 'block' : 'none';
    if (tint) tintEl.style.background = tint === 'sunset' ? 'linear-gradient(180deg, rgba(255,140,60,' + (tintP / 100 * 0.32).toFixed(3) + '), rgba(150,80,200,' + (tintP / 100 * 0.32).toFixed(3) + '))' : 'rgba(' + TINTS[tint] + ',' + (tintP / 100 * (tint === 'night' ? 0.5 : 0.3)).toFixed(3) + ')';
    softCv.style.display = partsOn && SOFT.has(cfg.fxType) ? 'block' : 'none';
    gradeEl.style.display = grade ? 'block' : 'none';
    if (grade) { const f = 'saturate(' + sat + '%) contrast(' + con + '%) brightness(' + bri + '%) hue-rotate(' + hue + 'deg)'; gradeEl.style.backdropFilter = f; gradeEl.style.webkitBackdropFilter = f; }
    vigEl.style.display = vig ? 'block' : 'none';
    if (vig) vigEl.style.background = 'radial-gradient(ellipse at center, rgba(0,0,0,0) ' + (72 - vig * 0.32) + '%, rgba(0,0,0,' + (0.12 + vig / 100 * 0.6).toFixed(2) + ') 100%)';
    grainEl.style.display = gr ? 'block' : 'none';
    if (gr) grainEl.style.opacity = (gr / 100 * 0.55).toFixed(2);
    fit();
    mounted = true;
    run(partsOn || pointerOn);
    if (!partsOn && !pointerOn && ctx) ctx.clearRect(0, 0, W, H);
  }

  window.addEventListener('lostik-drag', (e) => { dragPause = !!e.detail; if (!dragPause && wantRun && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } });
  document.addEventListener('visibilitychange', () => { if (mounted && cfg) run((partsOn || trailOn || glowOn || rippleOn) && !document.hidden); });
  window.addEventListener('resize', () => { if (mounted) resize(); });

  globalThis.LostikSnow = { sync };
})();
