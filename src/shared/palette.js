/* Lostik — Темы: палитры, расчёт производных цветов и генерация CSS-переменных.
   Сайт строит оформление на CSS-переменных (:root и .phone), поэтому мы не трогаем
   вёрстку, а пересчитываем всю палитру из нескольких базовых цветов. */
(() => {
  'use strict';

  const STORAGE_KEY = 'lostikTheme';
  const LEGACY_ENABLED = 'lostikDarkEnabled';
  const LEGACY_SOFT = 'lostikDarkSoft';

  const PRESETS = [
    {
      id: 'soft-black',
      name: 'Мягкий чёрный',
      mode: 'dark',
      bg: '#151515',
      ink: '#e6e2dd',
      accent: '#c0a6a0',
      softness: 30,
      accentStrength: 50
    },
    {
      id: 'midnight',
      name: 'Полночь',
      mode: 'dark',
      bg: '#11141b',
      ink: '#d7deeb',
      accent: '#95b5e8',
      softness: 35,
      accentStrength: 55
    },
    {
      id: 'graphite',
      name: 'Графит',
      mode: 'dark',
      bg: '#1a1e1c',
      ink: '#d9dfda',
      accent: '#96c5a9',
      softness: 40,
      accentStrength: 50
    },
    {
      id: 'plum',
      name: 'Слива',
      mode: 'dark',
      bg: '#1b161d',
      ink: '#e5dae5',
      accent: '#d4a0c6',
      softness: 35,
      accentStrength: 55
    },
    {
      id: 'sepia',
      name: 'Сепия',
      mode: 'dark',
      bg: '#1d1915',
      ink: '#e4d8c6',
      accent: '#d6ab72',
      softness: 50,
      accentStrength: 50
    },
    {
      id: 'paper',
      name: 'Бумага',
      mode: 'light',
      bg: '#faf8f5',
      ink: '#302b28',
      accent: '#8c5568',
      softness: 30,
      accentStrength: 50
    },
    {
      id: 'mist',
      name: 'Туман',
      mode: 'light',
      bg: '#eff2f6',
      ink: '#26303e',
      accent: '#4f71a9',
      softness: 30,
      accentStrength: 55
    },
    {
      id: 'sage',
      name: 'Шалфей',
      mode: 'light',
      bg: '#f3f5f0',
      ink: '#2b342b',
      accent: '#51805f',
      softness: 30,
      accentStrength: 50
    },
    {
      id: 'site',
      name: 'Оригинал',
      mode: 'auto',
      bg: '#ffffff',
      ink: '#302b31',
      accent: '#713f50',
      softness: 30,
      accentStrength: 50
    }
  ];

  const DEFAULTS = {
    version: 2,
    enabled: true,
    preset: 'soft-black',
    mode: 'dark',       // 'dark' | 'light' | 'auto' (следовать переключателю сайта)
    bg: '#151515',
    ink: '#e6e2dd',
    accent: '#c0a6a0',
    softness: 30,       // 0..100 — мягкость контраста
    accentStrength: 50, // 0..100 — насыщенность акцента
    textScale: 100,     // 85..125 — размер текста в %
    advanced: {},       // точные переопределения: rule, muted, control, error, online
    showFab: true,      // кнопка панели прямо на сайте
    bgImage: '',        // data URL изображения фона
    bgImageDim: 55,     // 0..90 затемнение/засветление поверх картинки
    bgImageBlur: 0,     // 0..20 px размытие
    bgImageMode: 'cover', // cover | tile | center
    petsEnabled: true,  // чибики, бегающие внизу экрана
    petType: 'mix',     // mix | cat | duck | ghost | slime | dog
    petCount: 2,        // 1..6
    petSize: 42,        // 24..72 px
    petSpeed: 5,        // 1..10
    petAnim: 'run',     // run | dance | jump | wiggle | wave | mix
    petSource: 'builtin', // builtin | custom | both
    petShape: 'free',   // free | round
    customPets: [],     // [{id, name, src, anim}] — свои картинки питомцев
    customSize: 56,     // 24..400 px — размер своих питомцев
    customOpacity: 100, // 20..100 % — прозрачность своих питомцев
    customSpeed: 5,     // 1..10 — скорость своих питомцев
    panelBg: '',        // свой цвет панели ('' = авто)
    panelAccent: '',    // свой акцент панели ('' = авто)
    panelImage: '',     // фото на фоне панели (data URL)
    panelImageDim: 50,  // 0..90 затемнение фото панели
    panelImageBlur: 0,  // 0..20 px размытие фото панели
    panelSnow: true,    // снег в панели
    siteSnow: true,     // снег на самом сайте
    snowDensity: 40,    // 1..100 количество
    snowSpeed: 4,       // 1..10 скорость
    snowSize: 4,        // 1..10 размер
    snowOpacity: 80,    // 20..100 прозрачность
    snowWind: 0,        // -10..10 ветер
    snowShape: 'mix',   // dot flake crystal star heart petal leaf ring diamond spark mix mixall
    fxType: 'snow',     // snow rain bubbles fireflies stars confetti embers
    fxTrail: false,     // шлейф за курсором
    fxGlow: false,      // свечение у курсора
    fxRipple: false,    // круги от кликов
    fxPalette: '',      // '' rainbow pastel warm cool mono — разноцветные частицы
    fxSat: 100, fxContrast: 100, fxBright: 100, fxHue: 0, // цветокоррекция сайта
    fxTint: '',         // '' warm cool rose green violet — цветовая вуаль
    fxTintPower: 35,    // 0..100
    fxVignette: 0,      // 0..100 затемнение по краям
    fxGrain: 0,         // 0..100 плёночное зерно
    snowColor: '',      // '' = авто
    panelParallax: true, // параллакс в панели
    panelParallaxPower: 40, // 5..100 сила параллакса
    panelInk: '',       // свой цвет текста панели ('' = авто)
    panelContrast: 75,  // 0..100 контраст текста панели (50 = как есть)
    animations: true    // false — отключить снег, питомцев, параллакс и анимации (для слабых ПК)
  };

  const ADVANCED_FIELDS = [
    { key: 'rule', label: 'Границы' },
    { key: 'muted', label: 'Приглушённый текст' },
    { key: 'control', label: 'Кнопки' },
    { key: 'error', label: 'Ошибки' },
    { key: 'online', label: 'В сети' }
  ];

  // ---- цветовая математика --------------------------------------------------

  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

  function sanitizeHex(value) {
    if (typeof value !== 'string') return null;
    const s = value.trim();
    if (/^#[0-9a-fA-F]{3}$/.test(s)) {
      return '#' + s.slice(1).split('').map((c) => c + c).join('').toLowerCase();
    }
    if (/^#[0-9a-fA-F]{6}$/.test(s)) return s.toLowerCase();
    return null;
  }

  function hexToRgb(hex) {
    const h = sanitizeHex(hex) || '#000000';
    return {
      r: parseInt(h.slice(1, 3), 16),
      g: parseInt(h.slice(3, 5), 16),
      b: parseInt(h.slice(5, 7), 16)
    };
  }

  function toHex(r, g, b) {
    const h = (n) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0');
    return '#' + h(r) + h(g) + h(b);
  }

  function mix(a, b, t) {
    const x = hexToRgb(a);
    const y = hexToRgb(b);
    const k = clamp(t, 0, 1);
    return toHex(x.r + (y.r - x.r) * k, x.g + (y.g - x.g) * k, x.b + (y.b - x.b) * k);
  }

  function alpha(hex, a) {
    return sanitizeHex(hex) + clamp(Math.round(a * 255), 0, 255).toString(16).padStart(2, '0');
  }

  function rgbToHsl(hex) {
    const { r, g, b } = hexToRgb(hex);
    const R = r / 255, G = g / 255, B = b / 255;
    const max = Math.max(R, G, B), min = Math.min(R, G, B);
    const l = (max + min) / 2;
    let h = 0, s = 0;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === R) h = ((G - B) / d + (G < B ? 6 : 0)) / 6;
      else if (max === G) h = ((B - R) / d + 2) / 6;
      else h = ((R - G) / d + 4) / 6;
    }
    return { h: h * 360, s: s * 100, l: l * 100 };
  }

  function hslToHex(h, s, l) {
    h = ((h % 360) + 360) % 360;
    s = clamp(s, 0, 100) / 100;
    l = clamp(l, 0, 100) / 100;
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = l - c / 2;
    let r = 0, g = 0, b = 0;
    if (h < 60) [r, g, b] = [c, x, 0];
    else if (h < 120) [r, g, b] = [x, c, 0];
    else if (h < 180) [r, g, b] = [0, c, x];
    else if (h < 240) [r, g, b] = [0, x, c];
    else if (h < 300) [r, g, b] = [x, 0, c];
    else [r, g, b] = [c, 0, x];
    return toHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
  }

  function shift(hex, dl, ds = 0) {
    const c = rgbToHsl(hex);
    return hslToHex(c.h, c.s + ds, c.l + dl);
  }

  function luminance(hex) {
    const { r, g, b } = hexToRgb(hex);
    const lin = (v) => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  }

  function contrast(a, b) {
    const la = luminance(a), lb = luminance(b);
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
  }

  function isDark(hex) {
    return luminance(hex) < 0.28;
  }

  function bestInk(bg, darkCandidate, lightCandidate = '#f7f4f6') {
    return contrast(bg, darkCandidate) >= contrast(bg, lightCandidate)
      ? darkCandidate : lightCandidate;
  }

  function adjustAccent(hex, strength) {
    const st = (clamp(strength, 0, 100) - 50) / 50;
    if (st < 0) {
      const c = rgbToHsl(hex);
      const neutral = hslToHex(c.h, 0, c.l);
      return mix(hex, neutral, -st * 0.75);
    }
    return shift(hex, 0, st * 22);
  }

  function flipBase(colors, toDark) {
    const flipChannel = (hex, lightL, darkL) => {
      const c = rgbToHsl(hex);
      return hslToHex(c.h, Math.min(c.s, 28), toDark ? darkL : lightL);
    };
    const bg = flipChannel(colors.bg, 96, 10);
    const ink = flipChannel(colors.ink, 18, 86);
    const c = rgbToHsl(colors.accent);
    const accent = hslToHex(c.h, clamp(c.s, 18, 60), toDark ? clamp(c.l + 16, 58, 78) : clamp(c.l - 16, 32, 52));
    return { bg, ink, accent };
  }

  // ---- состояние ------------------------------------------------------------

  function normalize(raw) {
    const s = Object.assign({}, DEFAULTS, raw || {});
    s.enabled = s.enabled !== false;
    s.preset = typeof s.preset === 'string' ? s.preset : DEFAULTS.preset;
    s.mode = ['dark', 'light', 'auto'].includes(s.mode) ? s.mode : DEFAULTS.mode;
    s.bg = sanitizeHex(s.bg) || DEFAULTS.bg;
    s.ink = sanitizeHex(s.ink) || DEFAULTS.ink;
    s.accent = sanitizeHex(s.accent) || DEFAULTS.accent;
    s.softness = clamp(Number(s.softness) || 0, 0, 100);
    s.accentStrength = clamp(Number(s.accentStrength) || 0, 0, 100);
    s.textScale = clamp(Number(s.textScale) || 100, 85, 125);
    s.showFab = s.showFab !== false;
    s.bgImage = typeof s.bgImage === 'string' && s.bgImage.startsWith('data:image/') ? s.bgImage : '';
    s.bgImageDim = clamp(Number(s.bgImageDim), 0, 90);
    if (!Number.isFinite(Number(s.bgImageDim))) s.bgImageDim = DEFAULTS.bgImageDim;
    s.bgImageBlur = clamp(Number(s.bgImageBlur), 0, 20);
    if (!Number.isFinite(Number(s.bgImageBlur))) s.bgImageBlur = DEFAULTS.bgImageBlur;
    s.bgImageMode = ['cover', 'tile', 'center'].includes(s.bgImageMode) ? s.bgImageMode : DEFAULTS.bgImageMode;
    s.petsEnabled = s.petsEnabled !== false;
    s.petType = ['mix', 'cat', 'duck', 'ghost', 'slime', 'dog', 'neko', 'witch', 'samurai'].includes(s.petType) ? s.petType : DEFAULTS.petType;
    s.petCount = clamp(Math.round(Number(s.petCount) || DEFAULTS.petCount), 1, 6);
    s.petSize = clamp(Math.round(Number(s.petSize) || DEFAULTS.petSize), 24, 72);
    s.petSpeed = clamp(Math.round(Number(s.petSpeed) || DEFAULTS.petSpeed), 1, 10);
    s.petAnim = ['run', 'dance', 'jump', 'wiggle', 'wave', 'mix'].includes(s.petAnim) ? s.petAnim : 'run';
    s.petSource = ['builtin', 'custom', 'both'].includes(s.petSource) ? s.petSource : 'builtin';
    s.petShape = s.petShape === 'round' ? 'round' : 'free';
    s.customPets = Array.isArray(s.customPets) ? s.customPets
      .filter((x) => x && typeof x.src === 'string' && x.src.startsWith('data:image/'))
      .slice(0, 12)
      .map((x, i) => ({
        id: String(x.id || ('p' + Date.now().toString(36) + i)).slice(0, 24),
        name: String(x.name || '').slice(0, 40),
        src: x.src,
        anim: ['run', 'dance', 'jump', 'wiggle', 'wave'].includes(x.anim) ? x.anim : ''
      })) : [];
    s.customSize = clamp(Math.round(Number(s.customSize) || DEFAULTS.customSize), 24, 400);
    s.customOpacity = clamp(Math.round(Number(s.customOpacity) || DEFAULTS.customOpacity), 20, 100);
    s.customSpeed = clamp(Math.round(Number(s.customSpeed) || DEFAULTS.customSpeed), 1, 10);
    s.panelBg = sanitizeHex(s.panelBg) || '';
    s.panelAccent = sanitizeHex(s.panelAccent) || '';
    s.panelImage = typeof s.panelImage === 'string' && s.panelImage.startsWith('data:image/') ? s.panelImage : '';
    const pd = Number(s.panelImageDim);
    s.panelImageDim = Number.isFinite(pd) ? clamp(pd, 0, 90) : DEFAULTS.panelImageDim;
    const pbl = Number(s.panelImageBlur);
    s.panelImageBlur = Number.isFinite(pbl) ? clamp(pbl, 0, 20) : 0;
    s.panelSnow = s.panelSnow !== false;
    const numOr = (v, d) => (v === '' || v === null || v === undefined || !Number.isFinite(Number(v)) ? d : Number(v));
    s.siteSnow = s.siteSnow !== false;
    s.snowDensity = clamp(Math.round(numOr(s.snowDensity, 40)), 1, 100);
    s.snowSpeed = clamp(Math.round(numOr(s.snowSpeed, 4)), 1, 10);
    s.snowSize = clamp(Math.round(numOr(s.snowSize, 4)), 1, 10);
    s.snowOpacity = clamp(Math.round(numOr(s.snowOpacity, 80)), 20, 100);
    s.snowWind = clamp(Math.round(numOr(s.snowWind, 0)), -10, 10);
    s.snowShape = ['dot', 'flake', 'crystal', 'star', 'heart', 'petal', 'leaf', 'ring', 'diamond', 'spark', 'soft', 'cross', 'triangle', 'hex', 'moon', 'mix', 'mixall'].includes(s.snowShape) ? s.snowShape : 'mix';
    s.fxType = ['snow', 'rain', 'bubbles', 'fireflies', 'stars', 'confetti', 'embers', 'aurora', 'meteors', 'fog', 'matrix', 'storm', 'sakura', 'leaves', 'hearts', 'lanterns', 'notes', 'bokeh', 'dust', 'fireworks', 'sunbeams', 'waves'].includes(s.fxType) ? s.fxType : 'snow';
    s.fxTrail = s.fxTrail === true;
    s.fxPalette = ['rainbow', 'pastel', 'warm', 'cool', 'mono'].includes(s.fxPalette) ? s.fxPalette : '';
    s.fxSat = clamp(Math.round(numOr(s.fxSat, 100)), 0, 200); s.fxContrast = clamp(Math.round(numOr(s.fxContrast, 100)), 50, 150);
    s.fxBright = clamp(Math.round(numOr(s.fxBright, 100)), 50, 150); s.fxHue = clamp(Math.round(numOr(s.fxHue, 0)), 0, 360);
    s.fxGlow = s.fxGlow === true;
    s.fxRipple = s.fxRipple === true;
    s.fxTint = ['warm', 'cool', 'rose', 'green', 'violet', 'sepia', 'gold', 'ice', 'night', 'sunset'].includes(s.fxTint) ? s.fxTint : '';
    s.fxTintPower = clamp(Math.round(numOr(s.fxTintPower, 35)), 0, 100);
    s.fxVignette = clamp(Math.round(numOr(s.fxVignette, 0)), 0, 100);
    s.fxGrain = clamp(Math.round(numOr(s.fxGrain, 0)), 0, 100);
    s.snowColor = sanitizeHex(s.snowColor) || '';
    s.panelParallax = s.panelParallax !== false;
    s.panelParallaxPower = clamp(Math.round(numOr(s.panelParallaxPower, 40)), 5, 100);
    s.panelInk = sanitizeHex(s.panelInk) || '';
    s.animations = s.animations !== false;
    s.panelContrast = clamp(Math.round(numOr(s.panelContrast, 75)), 0, 100);
    const adv = {};
    if (s.advanced && typeof s.advanced === 'object') {
      for (const field of ADVANCED_FIELDS) {
        const v = sanitizeHex(s.advanced[field.key]);
        if (v) adv[field.key] = v;
      }
    }
    s.advanced = adv;
    return s;
  }

  function migrateLegacy(data) {
    if (data && data[STORAGE_KEY]) return normalize(data[STORAGE_KEY]);
    if (data && (LEGACY_ENABLED in data || LEGACY_SOFT in data)) {
      const s = presetState(data[LEGACY_SOFT] ? 'soft-black' : 'soft-black');
      s.enabled = data[LEGACY_ENABLED] !== false;
      if (data[LEGACY_SOFT]) {
        s.bg = '#101010';
        s.ink = '#c2beb9';
        s.accent = '#a68f8a';
        s.softness = 65;
        s.preset = 'custom';
      }
      return s;
    }
    return normalize(DEFAULTS);
  }

  function presetState(id) {
    const p = PRESETS.find((item) => item.id === id) || PRESETS[0];
    return normalize({
      ...DEFAULTS,
      preset: p.id,
      mode: p.mode,
      bg: p.bg,
      ink: p.ink,
      accent: p.accent,
      softness: p.softness,
      accentStrength: p.accentStrength
    });
  }

  // ---- расчёт палитры -------------------------------------------------------

  function computePalette(state, siteDark) {
    const s = normalize(state);
    const forced = s.mode === 'dark' || s.mode === 'light' ? s.mode : null;
    const targetDark = forced ? forced === 'dark' : (s.mode === 'auto' ? !!siteDark : isDark(s.bg));
    const nativeDark = isDark(s.bg);
    const base = targetDark !== nativeDark
      ? flipBase({ bg: s.bg, ink: s.ink, accent: s.accent }, targetDark)
      : { bg: s.bg, ink: s.ink, accent: s.accent };

    const soft = s.softness / 100;
    const scale = s.textScale / 100;
    const bg = base.bg;
    const ink = base.ink;
    const accent = adjustAccent(base.accent, s.accentStrength);
    const dir = targetDark ? 1 : -1;
    const factor = 1 - soft * 0.2;
    const lift = (pct) => shift(bg, dir * pct * factor);

    const paper = bg;
    const paper2 = lift(targetDark ? 3.2 + soft * 1.4 : 1.6 + soft * 0.8);
    const paper3 = lift(targetDark ? 6.0 + soft * 1.8 : 3.4 + soft * 1.0);
    const mast = lift(targetDark ? 2.2 + soft * 1.0 : 1.1 + soft * 0.6);
    const heading = lift(targetDark ? 7.8 + soft * 2.2 : 4.4 + soft * 1.2);

    const ink2 = mix(ink, bg, 0.14 + soft * 0.10);
    const muted = mix(ink, bg, 0.28 + soft * 0.14);
    const headingInk = mix(ink, bg, 0.08 + soft * 0.10);
    const disabled = mix(ink, bg, 0.52);
    const field = mix(bg, ink, 0.28 + soft * 0.06);
    const rule = s.advanced.rule || mix(bg, ink, 0.15 + soft * 0.06);
    const accentHover = shift(accent, targetDark ? 9 : -10);
    const accentMuted = mix(bg, accent, targetDark ? 0.30 : 0.18);
    const control = s.advanced.control || accentMuted;
    const controlHover = shift(control, targetDark ? 8 : -8);
    const darkInk = targetDark ? mix(bg, '#000000', 0.5) : '#1c181a';
    const worstControl = contrast(control, darkInk) < contrast(controlHover, darkInk) ? control : controlHover;
    const accentInk = bestInk(worstControl, darkInk, '#fff8fb');
    const onAccent = bestInk(accent, darkInk, '#fff8fb');

    const error = s.advanced.error || (targetDark ? '#e7a59c' : '#a03c2c');
    const online = s.advanced.online || (targetDark ? '#8fc19c' : '#2e7046');
    const warningInk = targetDark ? '#dfc79e' : '#8a5a18';
    const badge = mix(paper3, accent, 0.22);

    const vars = {
      '--color-paper': paper,
      '--color-paper-2': paper2,
      '--color-paper-3': paper3,
      '--color-ink': ink,
      '--color-ink-2': s.advanced.muted ? mix(s.advanced.muted, ink, 0.35) : ink2,
      '--color-muted': s.advanced.muted || muted,
      '--color-rule': rule,
      '--color-field': field,
      '--color-accent': accent,
      '--color-accent-hover': accentHover,
      '--color-accent-ink': accentInk,
      '--color-control': control,
      '--color-control-hover': controlHover,
      '--color-mast': mast,
      '--color-heading': heading,
      '--color-heading-ink': headingInk,
      '--color-selected': mix(paper3, accent, 0.07),
      '--color-focus': accent,
      '--color-focus-shadow': alpha(accent, 0.22),
      '--color-online': online,
      '--color-brand-mark': mix(accent, ink, 0.35),
      '--color-error': error,
      '--color-error-paper': mix(bg, error, targetDark ? 0.14 : 0.09),
      '--color-error-rule': mix(bg, error, 0.45),
      '--color-disabled': disabled,
      '--color-disabled-paper': paper2,
      '--avatar-paper': mix(paper2, accent, 0.14),
      '--avatar-ink': mix(accent, ink, 0.42),
      '--avatar-rule': rule,
      '--color-warning-paper': mix(bg, warningInk, targetDark ? 0.13 : 0.09),
      '--color-warning-ink': warningInk,
      '--color-warning-rule': mix(bg, warningInk, 0.45),
      '--color-notice-paper': paper2,
      '--color-shadow': targetDark ? '#0007' : alpha(ink, 0.16),
      '--color-backdrop': targetDark ? '#050505cc' : alpha(mix(bg, ink, 0.2), 0.55),
      '--color-badge': badge,
      '--color-badge-ink': ink,
      '--link': accent,
      '--border': rule,
      '--heading': heading,
      '--muted': s.advanced.muted || muted,
      '--surface': paper2,
      '--danger': error,
      '--text-body': (12 * scale).toFixed(2) + 'px',
      '--text-small': (11 * scale).toFixed(2) + 'px'
    };

    const phone = {
      '--color-paper': paper,
      '--color-paper-2': paper2,
      '--color-paper-3': paper3,
      '--color-ink': ink,
      '--color-muted': vars['--color-muted'],
      '--color-accent': accent,
      '--color-rule': rule,
      '--well': mix(ink, accent, 0.4),
      '--stroke': rule,
      '--tray': `linear-gradient(${paper3}, ${paper2})`,
      '--rim': shift(bg, dir * -8),
      '--soft': `linear-gradient(${paper3}, ${paper2})`,
      '--field': paper2,
      '--inset': shift(bg, dir * -4),
      '--top': `linear-gradient(${paper3}, ${paper2} 49%, ${paper2} 50%, ${paper3})`,
      '--bevel': `linear-gradient(${mix(paper3, ink, 0.06)}, ${paper3} 49%, ${paper2} 50%, ${paper2})`,
      '--border': rule
    };

    return { vars, phone, mode: targetDark ? 'dark' : 'light', colors: { bg, ink, accent, paper2, paper3, rule, control, accentInk, onAccent, error, online, muted, paper, heading } };
  }

  function varBlock(selector, map) {
    const body = Object.entries(map).map(([k, v]) => `${k}:${v}`).join(';');
    return `${selector}{${body}}`;
  }

  function cssUrl(dataUrl) {
    // data URL safe for CSS url("...") — escape quotes/backslashes/parens
    return 'url("' + String(dataUrl).replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '') + '")';
  }

  function buildCss(state, siteDark) {
    const s = normalize(state);
    const p = computePalette(s, siteDark);
    const c = p.colors;
    const sel = 'html[data-lostik-theme="on"]';
    const rules = [
      `${sel}:root{color-scheme:${p.mode}}`,
      varBlock(`${sel}:root`, p.vars),
      `${sel} :is(.panel-heading h1,.panel-heading h2,.sidebar-user strong,.community-banner-copy h1){font-size:${p.vars['--text-body']}}`,
      varBlock(`${sel} .phone`, p.phone),
      `${sel} .transport{color:${c.onAccent}}`,
      `${sel} .play{color:${c.ink};background:${alpha(c.paper3, 0.92)};border-color:${c.accent}}`,
      `${sel} .remove-choice-confirm .danger{color:${c.error};background:${c.error === p.vars['--color-error'] ? p.vars['--color-error-paper'] : mix(c.bg, c.error, 0.14)};border-color:${p.vars['--color-error-rule']}}`,
      `${sel} .phone .phone-title,
       ${sel} .phone .phone-tool,
       ${sel} .phone .phone-tool svg,
       ${sel} .phone .notification-trigger,
       ${sel} .phone .back-slot .route-back{color:${c.ink};text-shadow:none}`,
      `${sel} .phone-bar{background:${c.paper2};color:${p.vars['--color-ink-2']};box-shadow:inset 0 1px ${c.rule}}`,
      `${sel} .phone-bar:before{background:linear-gradient(${c.paper3},${c.paper2});box-shadow:inset 0 1px ${c.rule}}`,
      `${sel} .phone-bar a{color:${p.vars['--color-ink-2']};text-shadow:none}`,
      `${sel} .phone-bar svg{filter:none}`,
      `${sel} .phone-bar a.selected{color:${c.accent}}`,
      `${sel} .phone-bar .selected svg{color:${c.accent}}`,
      `${sel} .phone-bar .selected:before{background:${alpha(c.accent, 0.12)};box-shadow:inset 0 0 0 1px ${alpha(c.accent, 0.18)}}`,
      `${sel} .phone-toast{color:${c.ink};background:${c.paper3};box-shadow:0 2px 6px ${p.vars['--color-shadow']}}`,
      `${sel} .phone-bar em,
       ${sel} .phone .site-header .notification-badge{color:${c.onAccent};background:${c.accent};border-color:${c.paper};text-shadow:none;box-shadow:none}`,
      `${sel} .phone .feed-jump .button{color:${c.accentInk};background:${c.control};border-color:${c.control};text-shadow:none}`,
      `${sel} .phone-list .phone-count,
       ${sel} .phone .messenger .conversation .unread-count{color:${c.accentInk};background:${c.control}}`,
      `${sel} .phone :is(.post-actions,.wall-post-actions)>.like-control.liked{color:${c.accent}}`
    ];

    const bgRules = [];
    if (s.bgImage && s.bgImage.startsWith('data:image/')) {
      const dim = clamp(s.bgImageDim, 0, 90) / 100;
      const veil = p.mode === 'dark' ? c.paper : '#ffffff';
      const overlay = alpha(veil, dim);
      const blur = clamp(s.bgImageBlur, 0, 20);
      const mode = s.bgImageMode;
      const size = mode === 'tile' ? 'auto' : (mode === 'center' ? 'auto' : 'cover');
      const repeat = mode === 'tile' ? 'repeat' : 'no-repeat';
      const position = 'center center';
      const img = cssUrl(s.bgImage);
      const bsel = 'html[data-lostik-bg="on"]';
      // Картинка на body; панели/карточки остаются непрозрачными (их фон задаёт сайт/тема).
      if (blur > 0) {
        bgRules.push(`${bsel} body{background-color:${c.paper} !important;position:relative;isolation:isolate}`);
        bgRules.push(`${bsel} body::before{content:"";position:fixed;inset:0;z-index:-1;background-image:linear-gradient(${overlay},${overlay}),${img};background-size:${size};background-position:${position};background-repeat:${repeat};filter:blur(${blur}px);transform:scale(1.06);pointer-events:none}`);
      } else {
        bgRules.push(`${bsel} body{background-image:linear-gradient(${overlay},${overlay}),${img} !important;background-size:${size} !important;background-position:${position} !important;background-repeat:${repeat} !important;background-attachment:fixed !important;background-color:${c.paper} !important}`);
      }
      bgRules.push(`${bsel} .phone{background-color:transparent !important}`);
    }

    return { css: rules.join('\n'), bgCss: bgRules.join('\n'), palette: p };
  }

  // Чтение и сжатие выбранного изображения в data URL.
  // Есть страховочные таймауты: при сбое decoding/canvas функция всегда завершится.
  const BG_GIF_LIMIT = 12 * 1024 * 1024;
  function readImageAsDataUrl(file, maxSide, quality) {
    return new Promise((resolve) => {
      let done = false;
      const timers = [];
      const finish = (value) => {
        if (done) return;
        done = true;
        timers.forEach(clearTimeout);
        resolve(value);
      };
      timers.push(setTimeout(() => finish(null), 25000));
      if (!file || !file.type || !file.type.startsWith('image/')) {
        finish(null);
        return;
      }
      const reader = new FileReader();
      reader.onerror = () => finish(null);
      reader.onload = () => {
        const src = String(reader.result || '');
        if (!src.startsWith('data:image/')) { finish(null); return; }
        // GIF-анимации не перекодируем: канвас оставил бы только первый кадр
        if (file.type === 'image/gif' && file.size <= BG_GIF_LIMIT) { finish(src); return; }
        const img = new Image();
        let imgTimer = setTimeout(() => finish(src), 12000);
        timers.push(imgTimer);
        img.onerror = () => finish(src);
        img.onload = () => {
          clearTimeout(imgTimer);
          try {
            const w = img.naturalWidth || img.width;
            const h = img.naturalHeight || img.height;
            if (!w || !h) { finish(src); return; }
            const scale = Math.min(1, (maxSide || 1920) / Math.max(w, h));
            const tw = Math.max(1, Math.round(w * scale));
            const th = Math.max(1, Math.round(h * scale));
            const canvas = document.createElement('canvas');
            canvas.width = tw;
            canvas.height = th;
            const ctx = canvas.getContext('2d');
            if (!ctx) { finish(src); return; }
            ctx.drawImage(img, 0, 0, tw, th);
            const q = typeof quality === 'number' ? quality : 0.86;
            // PNG сохраняем для прозрачности, но слишком тяжёлый перекодируем в JPEG
            let type = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
            let out = canvas.toDataURL(type, type === 'image/jpeg' ? q : undefined);
            if (type === 'image/png' && out.length > 4 * 1024 * 1024) {
              type = 'image/jpeg';
              out = canvas.toDataURL('image/jpeg', q);
            }
            finish(out && out.startsWith('data:image/') ? out : src);
          } catch (_) {
            finish(src);
          }
        };
        img.src = src;
      };
      reader.readAsDataURL(file);
    });
  }

  const PET_GIF_LIMIT = 8 * 1024 * 1024;
  const PET_ANIM_LIMIT = 3 * 1024 * 1024;

  /* Анимированные форматы (GIF, APNG, WebP) сохраняются без перекодирования, иначе канвас оставит только
     первый кадр. Слишком тяжёлые — ужимаются до статичной картинки (info.tooBig = true). */
  function readPetImage(file, info) {
    return new Promise((resolve) => {
      if (!file || !file.type || !file.type.startsWith('image/')) return resolve(null);
      const fr = new FileReader();
      fr.onerror = () => resolve(null);
      fr.onload = () => {
        const raw = String(fr.result);
        const t = file.type;
        const animated = t === 'image/gif' || t === 'image/apng' || t === 'image/webp';
        const limit = t === 'image/gif' ? PET_GIF_LIMIT : PET_ANIM_LIMIT;
        if (animated && file.size <= limit) {
          if (info && t !== 'image/webp') info.animated = true;
          return resolve(raw);
        }
        if (animated && info) info.tooBig = true;
        const img = new Image();
        img.onerror = () => resolve(null);
        img.onload = () => {
          const max = 512;
          const k = Math.min(1, max / (Math.max(img.naturalWidth, img.naturalHeight) || 1));
          const w = Math.max(1, Math.round(img.naturalWidth * k));
          const h = Math.max(1, Math.round(img.naturalHeight * k));
          const c = document.createElement('canvas');
          c.width = w; c.height = h;
          c.getContext('2d').drawImage(img, 0, 0, w, h);
          let out = c.toDataURL('image/webp', 0.92);
          if (!out.startsWith('data:image/webp')) out = c.toDataURL('image/png');
          resolve(out);
        };
        img.src = raw;
      };
      fr.readAsDataURL(file);
    });
  }

  // ---- конфиги: экспорт и импорт -------------------------------------------
  const CONFIG_IMAGE_KEYS = ['bgImage', 'panelImage', 'customPets'];
  const CONFIG_MAX_BYTES = 40 * 1024 * 1024;

  function buildConfig(state, options) {
    const o = options || {};
    const s = normalize(state);
    const theme = {};
    Object.keys(DEFAULTS).forEach((k) => {
      if (!o.images && CONFIG_IMAGE_KEYS.includes(k)) return;
      theme[k] = s[k];
    });
    const out = { app: 'lostik', kind: 'config', format: 1, exportedAt: new Date().toISOString(), theme };
    if (o.farm && typeof o.farm === 'object') out.farm = o.farm;
    return out;
  }

  function parseConfig(text) {
    if (typeof text !== 'string' || !text.trim()) return { error: 'Файл пустой.' };
    if (text.length > CONFIG_MAX_BYTES) return { error: 'Файл слишком большой (больше 40 МБ).' };
    let data;
    try { data = JSON.parse(text); } catch (_) { return { error: 'Это не JSON-файл — выберите конфиг, сохранённый из lostik.' }; }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return { error: 'В файле нет настроек lostik.' };
    let theme = null;
    if (data.theme && typeof data.theme === 'object' && !Array.isArray(data.theme)) theme = data.theme;
    else if ('preset' in data || 'petType' in data || 'bg' in data || 'mode' in data) theme = data;
    if (!theme) return { error: 'В файле нет настроек lostik.' };
    const picked = {};
    Object.keys(DEFAULTS).forEach((k) => {
      if (Object.prototype.hasOwnProperty.call(theme, k)) picked[k] = theme[k];
    });
    if (!Object.keys(picked).length) return { error: 'В конфиге нет известных параметров.' };
    const farm = data.farm && typeof data.farm === 'object' && !Array.isArray(data.farm) ? data.farm : null;
    return { theme: picked, farm };
  }

  function applyConfig(current, parsed) {
    const next = normalize({ ...normalize(current), ...parsed.theme });
    const has = (k) => Object.prototype.hasOwnProperty.call(parsed.theme, k);
    const bits = [Object.keys(parsed.theme).length + ' парам.'];
    if (has('bgImage') && next.bgImage) bits.push('фон');
    if (has('customPets') && next.customPets.length) bits.push('питомцев: ' + next.customPets.length);
    if (has('panelImage') && next.panelImage) bits.push('фото панели');
    if (parsed.farm) bits.push('ферма');
    return { state: next, summary: bits.join(' · ') };
  }

  const STD_FLAG = 'lostikStdApplied';
  function standardTheme(current) {
    const d = { ...DEFAULTS };
    ['customPets', 'bgImage', 'panelImage', 'animations'].forEach((k) => delete d[k]);
    return normalize({ ...normalize(current || {}), ...d });
  }
  function ensureStandard(cb) {
    if (typeof chrome === 'undefined' || !chrome.storage) { cb && cb(null); return; }
    chrome.storage.local.get([STORAGE_KEY, STD_FLAG], (d) => {
      if (d && d[STD_FLAG]) { cb && cb(null); return; }
      const next = standardTheme(d && d[STORAGE_KEY]);
      chrome.storage.local.set({ [STORAGE_KEY]: next, [STD_FLAG]: 1 }, () => cb && cb(next));
    });
  }

  const api = {
    standardTheme, ensureStandard,
    buildConfig, parseConfig, applyConfig,
    readPetImage,
    STORAGE_KEY,
    PRESETS,
    DEFAULTS,
    ADVANCED_FIELDS,
    normalize,
    migrateLegacy,
    presetState,
    computePalette,
    buildCss,
    readImageAsDataUrl,
    sanitizeHex,
    isDark,
    flipBase,
    mix
  };

  globalThis.LostikThemes = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
