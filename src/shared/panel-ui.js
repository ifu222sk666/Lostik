/* Lostik — Темы: общая минималистичная панель настройки.
   Используется и во всплывающем окне расширения, и в кнопке на сайте. */
(() => {
  'use strict';

  const T = globalThis.LostikThemes;
  if (!T) return;

  const CSS = `
.lt-wrap, .lt-wrap * { box-sizing: border-box; }
.lt-wrap {
  --p-bg: #141312; --p-surface: #1b1a19; --p-surface-2: #252322; --p-line: #2e2b29;
  --p-ink: #efebe6; --p-muted: #b3aca5; --p-accent: #d2b6b0; --p-accent-ink: #171414;
  --p-snow: 236, 232, 240;
  position: relative; overflow: hidden; width: 100%; padding: 0; user-select: none;
  font: 12px/1.45 "Segoe UI", Tahoma, Arial, sans-serif; color: var(--p-ink);
  background: radial-gradient(120% 70% at 50% -10%, var(--p-surface-2) 0%, var(--p-bg) 62%);
}
.lt-wrap[data-ui="light"] {
  --p-bg: #faf8f6; --p-surface: #f2eeea; --p-surface-2: #e9e3dd; --p-line: #e2dbd4;
  --p-ink: #1d1917; --p-muted: #5f5750; --p-accent: #7a4458; --p-accent-ink: #fffafb;
  --p-snow: 150, 160, 190;
}
.lt-wrap[data-anim="off"] *, .lt-wrap[data-anim="off"] *::before, .lt-wrap[data-anim="off"] *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; }
.lt-wrap[data-anim="off"] .lt-snow { display: none !important; }
.lt-hint { font-size: 10.5px; line-height: 1.45; color: var(--p-muted); }
.lt-snow { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 0; }
.lt-head, .lt-body, .lt-foot { position: relative; z-index: 1; }
.lt-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 18px 20px 6px; }
.lt-brand { font-size: 14px; font-weight: 600; letter-spacing: .14em; text-transform: lowercase; }
.lt-brand span { color: var(--p-muted); font-weight: 400; letter-spacing: .04em; margin-left: 8px; font-size: 11px; }
.lt-brand:before { content: "❄"; color: var(--p-accent); margin-right: 8px; display: inline-block; animation: lt-spin 14s linear infinite; }
.lt-switch { position: relative; display: inline-flex; align-items: center; cursor: pointer; flex: none; }
.lt-switch input { position: absolute; opacity: 0; width: 0; height: 0; }
.lt-switch-track { width: 32px; height: 18px; border-radius: 20px; background: var(--p-surface-2); border: 1px solid var(--p-line); position: relative; transition: background .25s, border-color .25s; }
.lt-switch-track:after { content: ""; position: absolute; top: 2px; left: 2px; width: 12px; height: 12px; border-radius: 50%; background: var(--p-muted); transition: transform .28s cubic-bezier(.3,1.4,.5,1), background .25s; }
.lt-switch input:checked + .lt-switch-track { background: var(--p-accent); border-color: var(--p-accent); }
.lt-switch input:checked + .lt-switch-track:after { transform: translateX(14px); background: var(--p-accent-ink); }
.lt-switch input:focus-visible + .lt-switch-track { outline: 2px solid var(--p-accent); outline-offset: 2px; }
.lt-body { padding: 10px 20px 8px; display: grid; gap: 18px; }
.lt-section { display: grid; gap: 8px; animation: lt-rise .55s cubic-bezier(.2,.8,.2,1) both; }
.lt-body > :nth-child(1) { animation-delay: .05s; } .lt-body > :nth-child(2) { animation-delay: .10s; }
.lt-body > :nth-child(3) { animation-delay: .15s; } .lt-body > :nth-child(4) { animation-delay: .20s; }
.lt-body > :nth-child(5) { animation-delay: .25s; } .lt-body > :nth-child(6) { animation-delay: .30s; }
.lt-row-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.lt-label { font-size: 9.5px; text-transform: uppercase; letter-spacing: .16em; color: var(--p-muted); }
.lt-chip { font-size: 10px; color: var(--p-accent); }
.lt-presets { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 6px; }
.lt-preset { display: flex; flex-direction: column; align-items: flex-start; gap: 5px; min-width: 0; padding: 7px 8px; background: transparent; border: 1px solid var(--p-line); border-radius: 9px; color: var(--p-ink); font: inherit; font-size: 10.5px; text-align: left; cursor: pointer; transition: border-color .2s, background .2s, transform .2s; }
.lt-preset:hover { border-color: var(--p-muted); transform: translateY(-1px); }
.lt-preset[aria-pressed="true"] { border-color: var(--p-accent); background: color-mix(in srgb, var(--p-accent) 12%, transparent); }
.lt-dots { display: flex; gap: 3px; }
.lt-dots i { width: 9px; height: 9px; border-radius: 50%; border: 1px solid rgba(128,128,128,.35); display: block; }
.lt-preset span:last-child { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 100%; }
.lt-seg { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2px; padding: 2px; background: color-mix(in srgb, var(--p-surface) 70%, transparent); border: 1px solid var(--p-line); border-radius: 10px; }
.lt-seg button { border: 0; background: 0; color: var(--p-muted); font: inherit; font-size: 11px; padding: 6px 4px; border-radius: 8px; cursor: pointer; transition: background .2s, color .2s; }
.lt-seg button[aria-pressed="true"] { background: var(--p-surface-2); color: var(--p-ink); }
.lt-seg button:hover { color: var(--p-ink); }
.lt-colors, .lt-adv-list { display: grid; gap: 5px; }
.lt-color { display: grid; grid-template-columns: 22px 1fr auto; align-items: center; gap: 10px; padding: 3px 4px; border-radius: 8px; min-height: 30px; transition: background .2s; }
.lt-color:hover { background: color-mix(in srgb, var(--p-surface) 80%, transparent); }
.lt-color[data-custom="true"] .lt-color-name { color: var(--p-accent); }
.lt-swatch { appearance: none; -webkit-appearance: none; width: 20px; height: 20px; padding: 0; border: 1px solid rgba(128,128,128,.4); border-radius: 50%; background: 0; cursor: pointer; transition: transform .2s; }
.lt-swatch:hover { transform: scale(1.15); }
.lt-swatch::-webkit-color-swatch-wrapper { padding: 0; }
.lt-swatch::-webkit-color-swatch { border: 0; border-radius: 50%; }
.lt-color-name { font-size: 11.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.lt-color-right { display: flex; align-items: center; gap: 4px; }
.lt-hex { width: 62px; border: 0; background: 0; color: var(--p-muted); font: 10px/1 Consolas, monospace; text-align: right; padding: 3px 2px; border-radius: 4px; }
.lt-hex:focus { outline: 1px solid var(--p-accent); color: var(--p-ink); }
.lt-auto { font-size: 9px; color: var(--p-muted); opacity: .7; }
.lt-clear { border: 0; background: 0; color: var(--p-muted); font-size: 13px; width: 16px; height: 20px; padding: 0; cursor: pointer; display: none; }
.lt-color[data-custom="true"] .lt-clear { display: block; }
.lt-clear:hover { color: var(--p-ink); }
.lt-sliders, .lt-pets-sliders, .lt-bg-controls { display: grid; gap: 9px; }
.lt-slider { display: grid; grid-template-columns: 1fr auto; align-items: center; gap: 2px 8px; font-size: 11.5px; }
.lt-slider output { font-size: 10px; color: var(--p-muted); font-variant-numeric: tabular-nums; }
.lt-slider input[type="range"] { grid-column: 1 / -1; width: 100%; height: 14px; margin: 0; appearance: none; -webkit-appearance: none; background: 0; cursor: pointer; }
.lt-slider input[type="range"]::-webkit-slider-runnable-track { height: 2px; border-radius: 2px; background: var(--p-line); }
.lt-slider input[type="range"]::-webkit-slider-thumb { -webkit-appearance: none; width: 12px; height: 12px; border-radius: 50%; background: var(--p-accent); margin-top: -5px; border: 0; transition: box-shadow .2s, transform .2s; }
.lt-slider input[type="range"]:hover::-webkit-slider-thumb { box-shadow: 0 0 0 5px color-mix(in srgb, var(--p-accent) 22%, transparent); transform: scale(1.1); }
.lt-slider input[type="range"]::-moz-range-track { height: 2px; background: var(--p-line); }
.lt-slider input[type="range"]::-moz-range-thumb { width: 12px; height: 12px; border: 0; border-radius: 50%; background: var(--p-accent); }
.lt-adv { border-top: 1px solid var(--p-line); margin: 0 -20px; padding: 0 20px; }
.lt-adv summary { padding: 11px 0; cursor: pointer; font-size: 11px; color: var(--p-muted); list-style: none; display: flex; align-items: center; gap: 6px; }
.lt-adv summary::-webkit-details-marker { display: none; }
.lt-adv summary:before { content: "›"; font-size: 14px; line-height: 1; transition: transform .2s; }
.lt-adv[open] summary:before { transform: rotate(90deg); }
.lt-adv summary:hover { color: var(--p-ink); }
.lt-adv-inner { padding: 2px 0 12px; display: grid; gap: 10px; animation: lt-rise .4s ease both; }
.lt-foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 10px 20px 16px; }
.lt-link { border: 0; background: 0; color: var(--p-muted); font: inherit; font-size: 11px; padding: 3px 0; cursor: pointer; transition: color .2s; }
.lt-link:hover { color: var(--p-ink); }
.lt-fab-toggle { display: flex; align-items: center; gap: 6px; font-size: 11px; color: var(--p-muted); cursor: pointer; }
.lt-fab-toggle input { accent-color: var(--p-accent); margin: 0; cursor: pointer; }
.lt-bg { display: grid; grid-template-columns: 52px 1fr; gap: 12px; align-items: center; }
.lt-bg-preview { width: 52px; height: 52px; border-radius: 10px; border: 1px dashed var(--p-line); background: var(--p-surface) center/cover no-repeat; display: flex; align-items: center; justify-content: center; overflow: hidden; }
.lt-bg-preview span { font-size: 9px; color: var(--p-muted); text-align: center; line-height: 1.25; }
.lt-bg-preview.has-image { border-style: solid; }
.lt-bg-preview.has-image span { display: none; }
.lt-bg-preview.drag-over { border-color: var(--p-accent); }
.lt-bg-actions { display: flex; flex-wrap: wrap; gap: 6px 12px; align-items: center; }
.lt-btn { border: 1px solid var(--p-line); background: transparent; color: var(--p-ink); font: inherit; font-size: 11px; padding: 5px 12px; border-radius: 8px; cursor: pointer; transition: border-color .2s, background .2s; }
.lt-btn:hover { border-color: var(--p-accent); background: var(--p-surface); }
.lt-bg-controls[hidden], .lt-pets-opts[hidden] { display: none !important; }
.lt-pets-opts { display: grid; gap: 9px; animation: lt-rise .35s ease both; }
.lt-seg-2, .lt-seg-pets { grid-template-columns: repeat(3, 1fr); }
.lt-note { font-size: 10px; color: var(--p-muted); line-height: 1.4; }
@keyframes lt-rise { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
@keyframes lt-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .lt-section, .lt-adv-inner, .lt-pets-opts, .lt-brand:before { animation: none; } }

.lt-presets { grid-template-columns: repeat(auto-fill, minmax(104px, 1fr)); }
.lt-brand span { display: none; }
.lt-head { flex-wrap: wrap; row-gap: 10px; }
.lt-tabs { display: flex; gap: 4px; flex: 1; justify-content: center; }
.lt-tabs button { border: 0; background: 0; color: var(--p-muted); font: inherit; font-size: 11.5px; padding: 6px 12px; border-radius: 20px; cursor: pointer; transition: color .2s, background .2s; }
.lt-tabs button:hover { color: var(--p-ink); }
.lt-tabs button[aria-selected="true"] { color: var(--p-ink); background: color-mix(in srgb, var(--p-accent) 16%, transparent); }
.lt-body { padding: 14px 22px 8px; }
.lt-tab { display: none; gap: 20px; }
.lt-tab.active { display: grid; }
.lt-tab.active > * { animation: lt-rise .5s cubic-bezier(.2,.8,.2,1) both; }
.lt-tab.active > :nth-child(2) { animation-delay: .06s; } .lt-tab.active > :nth-child(3) { animation-delay: .12s; } .lt-tab.active > :nth-child(4) { animation-delay: .18s; }
.lt-cols { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; align-items: start; }
.lt-col { display: grid; gap: 20px; min-width: 0; }
@media (max-width: 520px) { .lt-cols { grid-template-columns: 1fr; } }
.lt-adv { margin: 0 -22px; padding: 0 22px; }
.lt-head, .lt-foot { padding-left: 22px; padding-right: 22px; }
.lt-seg-3 { grid-template-columns: repeat(3, 1fr); }
.lt-drop { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; padding: 22px 14px; border: 1px dashed var(--p-line); border-radius: 14px; cursor: pointer; text-align: center; transition: border-color .25s, background .25s, transform .25s; }
.lt-drop:hover, .lt-drop.over { border-color: var(--p-accent); background: color-mix(in srgb, var(--p-accent) 8%, transparent); }
.lt-drop.over { transform: scale(1.01); }
.lt-drop b { font-weight: 600; font-size: 12.5px; }
.lt-drop-plus { font-size: 22px; line-height: 1; color: var(--p-accent); animation: lt-float 3s ease-in-out infinite; }
.lt-thumbs { display: grid; grid-template-columns: repeat(auto-fill, minmax(92px, 1fr)); gap: 10px; }
.lt-thumb { position: relative; display: grid; gap: 6px; padding: 8px; border: 1px solid var(--p-line); border-radius: 12px; animation: lt-pop .4s cubic-bezier(.2,.9,.25,1.2) both; }
.lt-thumb-img { height: 60px; display: flex; align-items: flex-end; justify-content: center; overflow: hidden; }
.lt-thumb-img img { max-width: 100%; max-height: 100%; object-fit: contain; transform-origin: 50% 100%; display: block; }
.lt-thumbs[data-round="true"] .lt-thumb-img img { border-radius: 50%; object-fit: cover; width: 56px; height: 56px; }
.lt-thumb-x { position: absolute; top: 3px; right: 3px; width: 18px; height: 18px; border: 0; border-radius: 50%; background: color-mix(in srgb, var(--p-bg) 80%, transparent); color: var(--p-muted); font-size: 12px; line-height: 1; cursor: pointer; opacity: 0; transition: opacity .2s, color .2s; padding: 0; }
.lt-thumb:hover .lt-thumb-x, .lt-thumb-x:focus-visible { opacity: 1; }
.lt-thumb-x:hover { color: var(--p-ink); }
.lt-thumb select { width: 100%; font: inherit; font-size: 10px; color: var(--p-muted); background: var(--p-surface); border: 1px solid var(--p-line); border-radius: 6px; padding: 3px 2px; cursor: pointer; }
.lt-empty { color: var(--p-muted); font-size: 11px; text-align: center; padding: 6px 0; }
.a-run img { animation: lt-p-run .5s ease-in-out infinite alternate; }
.a-dance img { animation: lt-p-dance .9s ease-in-out infinite; }
.a-jump img { animation: lt-p-jump .8s ease-in-out infinite; }
.a-wiggle img { animation: lt-p-wiggle .32s steps(2, jump-none) infinite; }
.a-wave img { animation: lt-p-wave 1.4s ease-in-out infinite; }
@keyframes lt-p-run { from { transform: translateY(0) rotate(-3deg); } to { transform: translateY(-3px) rotate(3deg); } }
@keyframes lt-p-dance { 0%,100% { transform: rotate(-14deg) translateY(0) scaleY(1.06); } 25% { transform: rotate(0) translateY(-5px) scaleY(.96); } 50% { transform: rotate(14deg) translateY(0) scaleY(1.06); } 75% { transform: rotate(0) translateY(-5px) scaleY(.96); } }
@keyframes lt-p-jump { 0%,100% { transform: translateY(0) scale(1.14,.82); } 12% { transform: translateY(-4px) scale(.95,1.08); } 50% { transform: translateY(-24px) scale(.95,1.08); } 88% { transform: translateY(-4px) scale(.95,1.08); } }
@keyframes lt-p-wiggle { 0% { transform: translate(-3px,1px) rotate(-14deg) scaleY(.88); } 50% { transform: translate(3px,-1px) rotate(12deg) scaleY(1.12); } 100% { transform: translate(-1px,0) rotate(-5deg); } }
@keyframes lt-p-wave { 0%,100% { transform: translateY(0) rotate(-12deg); } 50% { transform: translateY(-16px) rotate(12deg); } }
@keyframes lt-pop { from { opacity: 0; transform: scale(.8); } to { opacity: 1; transform: none; } }
@keyframes lt-float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-4px); } }
@media (prefers-reduced-motion: reduce) { .lt-thumb img, .lt-thumb, .lt-drop-plus, .lt-tab.active > * { animation: none !important; } }

.lt-bgimg { position: absolute; inset: -14px; background-size: cover; background-position: center; z-index: 0; display: none; pointer-events: none; }
.lt-bgdim { position: absolute; inset: 0; background: var(--p-bg); z-index: 0; display: none; pointer-events: none; }
.lt-head { padding-bottom: 2px; }
.lt-brand { flex: 1; }
.lt-tabs { order: 3; flex: 1 0 100%; justify-content: flex-start; overflow-x: auto; scrollbar-width: none; gap: 2px; margin: 0 -6px; }
.lt-tabs::-webkit-scrollbar { display: none; }
.lt-tabs button { padding: 6px 11px; white-space: nowrap; }
.lt-foot { gap: 12px; }
.lt-gamebtn { border: 1px solid var(--p-accent); background: transparent; color: var(--p-accent); font: inherit; font-size: 10.5px; letter-spacing: .08em; padding: 3px 14px; border-radius: 20px; cursor: pointer; transition: background .2s, color .2s, transform .2s; }
.lt-gamebtn:hover { background: var(--p-accent); color: var(--p-accent-ink); transform: translateY(-1px); }
.lt-about { display: grid; justify-items: center; gap: 10px; text-align: center; padding: 18px 8px 6px; }
.lt-about-logo { font-size: 38px; line-height: 1; color: var(--p-accent); animation: lt-spin 18s linear infinite; }
.lt-about-title { font-size: 15px; font-weight: 600; letter-spacing: .08em; }
.lt-about-text { margin: 0; max-width: 360px; color: var(--p-muted); font-size: 12px; line-height: 1.55; }
.lt-about-links { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; margin-top: 4px; }
.lt-about-links a, .lt-about-links button { text-decoration: none; display: inline-flex; align-items: center; gap: 6px; }
.lt-about-links a.lt-btn { border-color: var(--p-accent); color: var(--p-accent); }
.lt-about-links a.lt-btn:hover { background: var(--p-accent); color: var(--p-accent-ink); }
.lt-about-card { display: grid; gap: 2px; padding: 10px 18px; border: 1px solid var(--p-line); border-radius: 12px; min-width: 220px; }
.lt-about-card b { font-size: 13px; font-weight: 600; letter-spacing: .02em; }
.lt-pcolors { display: grid; gap: 5px; }
.lt-color[data-custom="false"] .lt-clear { display: none; }
.lt-color[data-custom="true"] .lt-auto { display: none; }
.lt-pimg-controls[hidden] { display: none !important; }
.lt-pimg-controls { display: grid; gap: 9px; }

/* ===== v2.6: боковое меню, окно-«настройки» ===== */
.lt-wrap { background: radial-gradient(120% 80% at 70% -10%, var(--p-surface-2) 0%, var(--p-bg) 60%); }
.lt-shell { position: relative; z-index: 1; display: grid; grid-template-columns: 176px minmax(0, 1fr); height: var(--lt-h, min(620px, calc(100vh - 56px))); }
.lt-nav { display: flex; flex-direction: column; gap: 6px; padding: 18px 12px 14px; border-right: 1px solid var(--p-line); background: color-mix(in srgb, var(--p-bg) 55%, transparent); }
.lt-brand { display: flex; align-items: center; gap: 8px; padding: 2px 8px 14px; font-size: 15px; font-weight: 600; letter-spacing: .14em; }
.lt-brand:before { content: none; }
.lt-brand i { font-style: normal; color: var(--p-accent); display: inline-block; animation: lt-spin 14s linear infinite; }
.lt-tabs { order: 0; flex: 1 1 auto; flex-direction: column; align-items: stretch; justify-content: flex-start; overflow: visible; margin: 0; gap: 3px; }
.lt-tabs button { display: flex; align-items: center; gap: 10px; text-align: left; padding: 9px 12px; border-radius: 11px; font-size: 12.5px; position: relative; }
.lt-tabs button i { font-style: normal; width: 18px; text-align: center; font-size: 14px; filter: grayscale(.4); }
.lt-tabs button[aria-selected="true"] { background: color-mix(in srgb, var(--p-accent) 18%, transparent); color: var(--p-ink); }
.lt-tabs button[aria-selected="true"]:before { content: ""; position: absolute; left: -12px; top: 8px; bottom: 8px; width: 3px; border-radius: 3px; background: var(--p-accent); }
.lt-tabs button[aria-selected="true"] i { filter: none; }
.lt-gamebtn { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 9px 12px; border-radius: 12px; border: 1px solid var(--p-accent); background: linear-gradient(135deg, color-mix(in srgb, var(--p-accent) 22%, transparent), transparent); color: var(--p-ink); font: inherit; font-size: 12px; letter-spacing: .1em; cursor: pointer; transition: transform .2s, background .2s, box-shadow .2s; }
.lt-gamebtn i { font-style: normal; }
.lt-gamebtn:hover, .lt-gamebtn[aria-pressed="true"] { background: var(--p-accent); color: var(--p-accent-ink); transform: translateY(-1px); box-shadow: 0 6px 16px color-mix(in srgb, var(--p-accent) 35%, transparent); }
.lt-main { display: flex; flex-direction: column; min-width: 0; min-height: 0; }
.lt-head { padding: 18px 24px 10px; flex: none; }
.lt-title { margin: 0; font-size: 18px; font-weight: 600; letter-spacing: .02em; animation: lt-rise .4s ease both; }
.lt-switch-cap { margin-right: 8px; font-size: 11px; color: var(--p-muted); }
.lt-body { flex: 1 1 auto; min-height: 0; overflow-y: auto; padding: 6px 24px 18px; scrollbar-width: thin; scrollbar-color: var(--p-line) transparent; align-content: start; }
.lt-body::-webkit-scrollbar { width: 6px; } .lt-body::-webkit-scrollbar-thumb { background: var(--p-line); border-radius: 6px; }
.lt-foot { flex: none; padding: 10px 24px 14px; border-top: 1px solid var(--p-line); justify-content: space-between; }
.lt-adv { margin: 0 -24px; padding: 0 24px; }
.lt-tab { gap: 22px; }
.lt-section { padding: 0; }
.lt-wrap[data-size="s"] .lt-shell { grid-template-columns: 58px minmax(0, 1fr); }
.lt-wrap[data-size="s"] .lt-nav { padding: 14px 7px 12px; align-items: stretch; }
.lt-wrap[data-size="s"] .lt-brand { justify-content: center; padding: 2px 0 12px; }
.lt-wrap[data-size="s"] .lt-brand span, .lt-wrap[data-size="s"] .lt-tabs button span, .lt-wrap[data-size="s"] .lt-gamebtn span { display: none; }
.lt-wrap[data-size="s"] .lt-tabs button { justify-content: center; padding: 10px 0; }
.lt-wrap[data-size="s"] .lt-tabs button i { font-size: 16px; }
.lt-wrap[data-size="s"] .lt-tabs button[aria-selected="true"]:before { left: -7px; }
.lt-wrap[data-size="s"] .lt-gamebtn { padding: 9px 0; }
.lt-wrap[data-size="s"] .lt-head { padding: 14px 16px 8px; }
.lt-wrap[data-size="s"] .lt-body { padding: 4px 16px 14px; }
.lt-wrap[data-size="s"] .lt-foot { padding: 8px 16px 10px; }
.lt-wrap[data-size="s"] .lt-adv { margin: 0 -16px; padding: 0 16px; }
.lt-wrap[data-size="s"] .lt-cols { grid-template-columns: 1fr; }
.lt-wrap[data-size="s"] .lt-presets { grid-template-columns: repeat(3, 1fr); }

.lt-textarea { width: 100%; resize: vertical; min-height: 56px; max-height: 160px; padding: 8px 10px; border: 1px solid var(--p-line); border-radius: 10px; background: color-mix(in srgb, var(--p-surface) 70%, transparent); color: var(--p-ink); font: 10.5px/1.4 Consolas, monospace; user-select: text; }
.lt-textarea:focus { outline: 1px solid var(--p-accent); }
.lt-check { display: flex; align-items: center; gap: 8px; font-size: 11.5px; cursor: pointer; }
.lt-check input { accent-color: var(--p-accent); margin: 0; }
.lt-status { min-height: 16px; }
.lt-status.ok { color: var(--p-accent); }
.lt-status.err { color: #e0897f; }

.lt-wrap[data-par="on"] .lt-bgimg, .lt-wrap[data-par="on"] .lt-snow { will-change: transform; }

/* ===== v2.8: серые мелкие значки меню, scroll-containment, GIF ===== */
.lt-tabs button i, .lt-gamebtn i { color: var(--p-muted); opacity: .85; font-size: 12px; line-height: 1; display: inline-flex; align-items: center; justify-content: center; filter: grayscale(1); }
.lt-tabs button i svg, .lt-gamebtn i svg { width: 13px; height: 13px; display: block; }
.lt-tabs button:hover i, .lt-tabs button[aria-selected="true"] i { color: var(--p-ink); opacity: 1; filter: grayscale(1); }
.lt-gamebtn i { color: inherit; }
.lt-wrap[data-size="s"] .lt-tabs button i { font-size: 13px; }
.lt-wrap[data-size="s"] .lt-tabs button i svg, .lt-wrap[data-size="s"] .lt-gamebtn i svg { width: 15px; height: 15px; }
.lt-nav { overflow-y: auto; scrollbar-width: none; }
.lt-nav::-webkit-scrollbar { display: none; }
.lt-body, .lt-nav, .lt-textarea, .lt-wrap { overscroll-behavior: contain; }
.lt-gif { position: absolute; left: 4px; top: 4px; font-size: 8px; letter-spacing: .06em; padding: 1px 5px; border-radius: 6px; background: color-mix(in srgb, var(--p-bg) 78%, transparent); color: var(--p-muted); pointer-events: none; }

/* ===== v2.9 ===== */
.lt-logo { width: 28px; height: 28px; border-radius: 8px; display: block; flex: none; box-shadow: 0 2px 8px #0005; }
.lt-brand { gap: 10px; }
.lt-wrap[data-size="s"] .lt-brand { justify-content: center; }
.lt-main, .lt-nav { text-shadow: var(--p-tshadow, none); }
.lt-about-logo-img { width: 64px; height: 64px; border-radius: 16px; box-shadow: 0 6px 22px #0006; }
.lt-about-list { display: grid; gap: 6px; width: min(100%, 340px); }
.lt-about-row { display: grid; grid-template-columns: 1fr auto; align-items: center; gap: 2px 10px; padding: 9px 14px; border: 1px solid var(--p-line); border-radius: 12px; text-decoration: none; color: var(--p-ink); text-align: left; transition: border-color .2s, background .2s, transform .2s; }
.lt-about-row:hover { border-color: var(--p-accent); background: color-mix(in srgb, var(--p-accent) 10%, transparent); transform: translateY(-1px); }
.lt-about-row .lt-label { grid-column: 1; }
.lt-about-row b { grid-column: 1; font-size: 13px; font-weight: 600; color: var(--p-accent); }
.lt-about-row i { grid-column: 2; grid-row: 1 / span 2; font-style: normal; color: var(--p-muted); font-size: 14px; }
.lt-cfg-save { display: grid; grid-template-columns: 1fr auto; gap: 6px; }
.lt-input { width: 100%; padding: 7px 10px; border: 1px solid var(--p-line); border-radius: 10px; background: color-mix(in srgb, var(--p-surface) 70%, transparent); color: var(--p-ink); font: inherit; font-size: 12px; user-select: text; }
.lt-input:focus { outline: 1px solid var(--p-accent); }
.lt-btn.primary { background: var(--p-accent); color: var(--p-accent-ink); border-color: var(--p-accent); }
.lt-cfg-list { display: grid; gap: 6px; max-height: 250px; overflow-y: auto; padding-right: 2px; scrollbar-width: thin; scrollbar-color: var(--p-line) transparent; overscroll-behavior: contain; }
.lt-cfg { display: grid; grid-template-columns: 1fr auto; align-items: center; gap: 8px; padding: 8px 10px; border: 1px solid var(--p-line); border-radius: 12px; background: color-mix(in srgb, var(--p-surface) 55%, transparent); animation: lt-rise .35s ease both; }
.lt-std-list { max-height: 300px; }
.lt-cfg-dots { display: inline-flex; gap: 3px; margin-right: 6px; vertical-align: middle; }
.lt-cfg-dots i { width: 9px; height: 9px; border-radius: 50%; border: 1px solid rgba(128,128,128,.4); display: block; }
.lt-cfg-main { min-width: 0; display: grid; gap: 1px; }
.lt-cfg-main b { font-size: 12px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.lt-cfg-main span { font-size: 10px; color: var(--p-muted); }
.lt-cfg-acts { display: flex; align-items: center; gap: 4px; }
.lt-cfg-acts .lt-btn { padding: 4px 10px; font-size: 11px; }
.lt-cfg-empty { padding: 14px 10px; text-align: center; color: var(--p-muted); font-size: 11px; border: 1px dashed var(--p-line); border-radius: 12px; }
.lt-wrap[data-size="s"] .lt-cfg { grid-template-columns: 1fr; }

/* ===== v3: плоское оформление, без «стеклянных» эффектов ===== */
.lt-wrap { background: var(--p-bg); font: 13px/1.45 system-ui, "Segoe UI", Roboto, Arial, sans-serif; }
.lt-nav { background: var(--p-surface); padding: 14px 8px 12px; gap: 2px; }
.lt-brand { font-size: 14px; font-weight: 700; letter-spacing: 0; text-transform: none; padding-bottom: 12px; }
.lt-logo { border-radius: 4px; box-shadow: none; }
.lt-title { font-size: 17px; font-weight: 700; letter-spacing: 0; animation: none; }
.lt-label { font-size: 12px; font-weight: 700; text-transform: none; letter-spacing: 0; color: var(--p-ink); }
.lt-section, .lt-tab.active > *, .lt-adv-inner, .lt-pets-opts { animation: none !important; }
.lt-tab { gap: 18px; }
.lt-section { padding-top: 0; }
.lt-tabs button { border-radius: 4px; padding: 7px 10px; font-size: 13px; }
.lt-tabs button[aria-selected="true"] { background: var(--p-surface-2); color: var(--p-ink); }
.lt-tabs button[aria-selected="true"]:before { left: 0; top: 5px; bottom: 5px; width: 3px; border-radius: 0 2px 2px 0; }
.lt-gamebtn { border-radius: 4px; background: var(--p-surface-2); color: var(--p-ink); border: 1px solid var(--p-line); box-shadow: none; letter-spacing: 0; font-size: 13px; }
.lt-gamebtn:hover, .lt-gamebtn[aria-pressed="true"] { background: var(--p-accent); color: var(--p-accent-ink); border-color: var(--p-accent); transform: none; box-shadow: none; }
.lt-btn, .lt-input, .lt-textarea, .lt-cfg, .lt-preset, .lt-about-row, .lt-drop, .lt-thumb, .lt-bg-preview, .lt-cfg-empty, .lt-about-card { border-radius: 4px; }
.lt-btn { background: var(--p-surface-2); }
.lt-btn:hover { background: var(--p-surface-2); border-color: var(--p-accent); }
.lt-preset:hover, .lt-about-row:hover, .lt-drop.over { transform: none; }
.lt-seg { gap: 0; padding: 0; border-radius: 4px; background: var(--p-surface); overflow: hidden; }
.lt-seg button { border-radius: 0; border-right: 1px solid var(--p-line); padding: 6px 4px; }
.lt-seg button:last-child { border-right: 0; }
.lt-seg button[aria-pressed="true"] { background: var(--p-surface-2); box-shadow: inset 0 -2px 0 var(--p-accent); }
.lt-chips { display: flex; flex-wrap: wrap; gap: 6px; }
.lt-chip-sep { width: 100%; margin-top: 4px; font-size: 11px; color: var(--p-muted); }
.lt-chips button { border: 1px solid var(--p-line); background: var(--p-surface); color: var(--p-muted); font: inherit; font-size: 12px; padding: 5px 10px; border-radius: 4px; cursor: pointer; }
.lt-chips button:hover { color: var(--p-ink); border-color: var(--p-muted); }
.lt-chips button[aria-pressed="true"] { color: var(--p-ink); border-color: var(--p-accent); background: var(--p-surface-2); box-shadow: inset 0 -2px 0 var(--p-accent); }
.lt-switch-track { width: 34px; height: 18px; border-radius: 3px; transition: background .12s; }
.lt-switch-track:after { border-radius: 2px; top: 2px; left: 2px; width: 12px; height: 12px; transition: transform .12s; }
.lt-switch input:checked + .lt-switch-track:after { transform: translateX(16px); }
.lt-slider input[type="range"]::-webkit-slider-runnable-track { height: 4px; border-radius: 0; }
.lt-slider input[type="range"]::-webkit-slider-thumb { width: 8px; height: 16px; border-radius: 2px; margin-top: -6px; }
.lt-slider input[type="range"]:hover::-webkit-slider-thumb { box-shadow: none; }
.lt-slider input[type="range"]::-moz-range-track { height: 4px; }
.lt-slider input[type="range"]::-moz-range-thumb { width: 8px; height: 16px; border-radius: 2px; }
.lt-about-logo-img { border-radius: 6px; box-shadow: none; }
.lt-about-row b { font-weight: 600; }
.lt-welcome { position: absolute; inset: 0; z-index: 80; background: var(--p-bg); display: grid; place-items: center; overflow: auto; padding: 18px; }
.lt-welcome-box { width: min(560px, 100%); display: grid; gap: 14px; }
.lt-welcome-box h2 { margin: 0; font-size: 22px; }
.lt-welcome-box p { margin: 0; color: var(--p-muted); font-size: 13px; line-height: 1.5; }
.lt-welcome-themes { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.lt-wtheme { display: grid; gap: 6px; justify-items: start; padding: 9px 10px; border: 1px solid var(--p-line); border-radius: 4px; background: var(--p-surface); color: var(--p-ink); font: inherit; cursor: pointer; text-align: left; }
.lt-wtheme:hover { border-color: var(--p-muted); }
.lt-wtheme[aria-pressed="true"] { border-color: var(--p-accent); box-shadow: inset 0 -2px 0 var(--p-accent); }
.lt-wtheme b { font-weight: 600; font-size: 12.5px; }
.lt-welcome-opts { display: grid; gap: 6px; }
.lt-welcome-act { display: flex; justify-content: flex-end; gap: 8px; }
.lt-wrap[data-size="s"] .lt-welcome-themes { grid-template-columns: repeat(2, 1fr); }
.lt-gamelist { display: grid; gap: 8px; }
.lt-gamecard { display: grid; gap: 3px; text-align: left; padding: 11px 13px; border: 1px solid var(--p-line); border-radius: 4px; background: var(--p-surface); color: var(--p-ink); font: inherit; cursor: pointer; }
.lt-gamecard:hover { border-color: var(--p-accent); background: var(--p-surface-2); }
.lt-gamecard b { font-size: 14px; }
.lt-gamecard span { color: var(--p-muted); font-size: 12px; }
`;

  const MAIN_COLORS = [
    { key: 'bg', label: 'Фон' },
    { key: 'ink', label: 'Текст' },
    { key: 'accent', label: 'Акцент' }
  ];

  const SLIDERS = [
    { key: 'softness', label: 'Мягкость', min: 0, max: 100, suffix: '%' },
    { key: 'accentStrength', label: 'Насыщенность акцента', min: 0, max: 100, suffix: '%' },
    { key: 'textScale', label: 'Размер текста', min: 85, max: 125, suffix: '%' }
  ];

  const PET_SLIDERS = [
    { key: 'petCount', label: 'Встроенных питомцев', min: 1, max: 6, suffix: ' шт' },
    { key: 'petSize', label: 'Размер', min: 24, max: 72, suffix: 'px' },
    { key: 'petSpeed', label: 'Скорость', min: 1, max: 10, suffix: '' }
  ];

  const ANIM_LIST = [
    { id: 'run', label: 'Бег' }, { id: 'dance', label: 'Танец' }, { id: 'jump', label: 'Прыжки' },
    { id: 'wiggle', label: 'Дёрганье' }, { id: 'wave', label: 'Волна' }, { id: 'mix', label: 'Микс' }
  ];
  const MAX_CUSTOM = 12;
  const CUSTOM_SLIDERS = [
    { key: 'customSize', label: 'Размер', min: 24, max: 400, suffix: 'px' },
    { key: 'customOpacity', label: 'Прозрачность', min: 20, max: 100, suffix: '%' },
    { key: 'customSpeed', label: 'Скорость', min: 1, max: 10, suffix: '' }
  ];
  const SNOW_SLIDERS = [
    { key: 'snowDensity', label: 'Количество', min: 1, max: 100, suffix: '%' },
    { key: 'snowSpeed', label: 'Скорость', min: 1, max: 10, suffix: '' },
    { key: 'snowSize', label: 'Размер', min: 1, max: 10, suffix: '' },
    { key: 'snowOpacity', label: 'Прозрачность', min: 20, max: 100, suffix: '%' },
    { key: 'snowWind', label: 'Ветер (← →)', min: -10, max: 10, suffix: '' }
  ];
  const SNOW_PRESETS = {
    calm: { snowDensity: 25, snowSpeed: 2, snowSize: 3, snowOpacity: 70, snowWind: 0 },
    light: { snowDensity: 40, snowSpeed: 4, snowSize: 4, snowOpacity: 80, snowWind: 1 },
    storm: { snowDensity: 100, snowSpeed: 9, snowSize: 5, snowOpacity: 90, snowWind: 8 }
  };
  const PANEL_SLIDERS = [
    { key: 'panelImageDim', label: 'Затемнение фото', min: 0, max: 90, suffix: '%' },
    { key: 'panelImageBlur', label: 'Размытие фото', min: 0, max: 20, suffix: 'px' }
  ];

  function el(html) {
    const t = document.createElement('template');
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  }

  function create(root, options) {
    const opts = options || {};
    const emit = typeof opts.onChange === 'function' ? opts.onChange : () => {};
    let state = T.normalize(T.DEFAULTS);
    let siteDark = false;

    root.textContent = '';
    const style = document.createElement('style');
    style.textContent = CSS;
    root.appendChild(style);

    const wrap = el(`
      <div class="lt-wrap">
        <div class="lt-bgimg" data-role="p-bgimg"></div><div class="lt-bgdim" data-role="p-bgdim"></div>
        <canvas class="lt-snow" aria-hidden="true"></canvas>
        <div class="lt-shell">
          <nav class="lt-nav">
            <div class="lt-brand"><img class="lt-logo" alt="" draggable="false" src="data:image/png;base64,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" /><span>lostik</span></div>
            <div class="lt-tabs" role="tablist" data-role="tabs">
            <button type="button" role="tab" data-tab="theme" title="Тема"><i><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="5.6" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M8 2.4a5.6 5.6 0 0 1 0 11.2z" fill="currentColor"/></svg></i><span>Тема</span></button>
            <button type="button" role="tab" data-tab="pets" title="Питомцы"><i><svg viewBox="0 0 16 16" aria-hidden="true" fill="currentColor"><circle cx="3.3" cy="7.2" r="1.45"/><circle cx="6.2" cy="3.9" r="1.55"/><circle cx="9.8" cy="3.9" r="1.55"/><circle cx="12.7" cy="7.2" r="1.45"/><path d="M8 7.6c-2.3 0-4.2 1.9-4.2 3.5 0 1.4 1.2 2 2.5 1.7.6-.1 1.1-.3 1.7-.3s1.1.2 1.7.3c1.3.3 2.5-.3 2.5-1.7 0-1.6-1.9-3.5-4.2-3.5z"/></svg></i><span>Питомцы</span></button>
            <button type="button" role="tab" data-tab="custom" title="Свои питомцы"><i><svg viewBox="0 0 16 16" aria-hidden="true"><rect x="2" y="2.5" width="12" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.3"/><circle cx="5.6" cy="6" r="1.1" fill="currentColor"/><path d="M2.6 12l3.4-3.4 2.4 2.2 2-2 3 3" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg></i><span>Свои питомцы</span></button>
            <button type="button" role="tab" data-tab="snow" title="Визуал"><i><svg viewBox="0 0 16 16" aria-hidden="true" fill="currentColor"><path d="M8 1l1.6 4.4L14 7l-4.4 1.6L8 13l-1.6-4.4L2 7l4.4-1.6z"/></svg></i><span>Визуал</span></button>
            <button type="button" role="tab" data-tab="panel" title="Панель"><i>◧</i><span>Панель</span></button>
            <button type="button" role="tab" data-tab="config" title="Конфиги"><i>⇅</i><span>Конфиги</span></button>
            <button type="button" role="tab" data-tab="about" title="О нас"><i>✦</i><span>О нас</span></button>
            </div>
            <button type="button" class="lt-gamebtn" data-role="game-btn" title="Игры"><i><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.2 5.2h7.6c1.5 0 2.4 1.3 2.7 3l.4 2.5c.2 1.4-1 2.2-2 1.5l-1.8-1.4H4.9L3.1 12.2c-1 .7-2.2-.1-2-1.5l.4-2.5c.3-1.7 1.2-3 2.7-3z" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/><path d="M5 7v2.4M3.8 8.2h2.4" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/><circle cx="10.6" cy="7.6" r=".8" fill="currentColor"/><circle cx="12" cy="9" r=".8" fill="currentColor"/></svg></i><span>Игры</span></button>
          </nav>
          <div class="lt-main">
          <div class="lt-head">
            <h2 class="lt-title" data-role="title">Тема</h2>
            <label class="lt-switch" title="Включить тему"><span class="lt-switch-cap">тема</span>
              <input type="checkbox" data-role="enabled" checked />
              <span class="lt-switch-track"></span>
            </label>
          </div>
          <div class="lt-body">
          <div class="lt-tab" data-tabpane="theme">
            <div class="lt-section">
              <div class="lt-row-head"><span class="lt-label">Палитра</span><span class="lt-chip" data-role="custom-chip"></span></div>
              <div class="lt-presets" data-role="presets"></div>
            </div>
            <div class="lt-cols">
              <div class="lt-col">
                <div class="lt-section">
                  <div class="lt-label">Режим</div>
                  <div class="lt-seg" data-role="modes">
                    <button type="button" data-mode="dark">Тёмная</button>
                    <button type="button" data-mode="light">Светлая</button>
                    <button type="button" data-mode="auto">Сайт</button>
                  </div>
                </div>
                <div class="lt-section">
                  <div class="lt-label">Основные цвета</div>
                  <div class="lt-colors" data-role="main-colors"></div>
                </div>
              </div>
              <div class="lt-col">
                <div class="lt-section">
                  <div class="lt-label">Тонкая настройка</div>
                  <div class="lt-sliders" data-role="sliders"></div>
                </div>
              </div>
            </div>
            <details class="lt-adv" data-role="adv">
              <summary>Точная настройка и фон</summary>
              <div class="lt-adv-inner">
                <div class="lt-cols">
                  <div class="lt-col">
                    <div class="lt-label">Дополнительные цвета</div>
                    <div class="lt-adv-list" data-role="adv-colors"></div>
                    <div><button type="button" class="lt-link" data-role="clear-adv">Сбросить дополнительные</button></div>
                  </div>
                  <div class="lt-col">
                    <div class="lt-label">Фон-изображение</div>
                    <div class="lt-bg">
                      <div class="lt-bg-preview" data-role="bg-preview" title="Можно перетащить картинку"><span>нет<br>фото</span></div>
                      <div class="lt-bg-actions">
                        <button type="button" class="lt-btn" data-role="bg-pick">Выбрать</button>
                        <button type="button" class="lt-link" data-role="bg-clear">Убрать</button>
                        <input type="file" accept="image/*" data-role="bg-file" hidden />
                      </div>
                    </div>
                    <div class="lt-bg-controls" data-role="bg-controls" hidden>
                      <label class="lt-slider" data-key="bgImageDim">
                        <span>Затемнение фона</span><output></output>
                        <input type="range" min="0" max="90" step="1" data-role="bg-dim" />
                      </label>
                      <label class="lt-slider" data-key="bgImageBlur">
                        <span>Размытие</span><output></output>
                        <input type="range" min="0" max="20" step="1" data-role="bg-blur" />
                      </label>
                      <div class="lt-seg lt-seg-2" data-role="bg-modes">
                        <button type="button" data-bgmode="cover">Заполнить</button>
                        <button type="button" data-bgmode="tile">Плитка</button>
                        <button type="button" data-bgmode="center">По центру</button>
                      </div>
                    </div>
                    <div class="lt-note" data-role="bg-note">Картинка хранится локально в расширении.</div>
                  </div>
                </div>
              </div>
            </details>
          </div>

          <div class="lt-tab" data-tabpane="pets">
            <div class="lt-section">
              <div class="lt-row-head">
                <span class="lt-label">Питомцы внизу экрана</span>
                <label class="lt-switch" title="Питомцы бегают внизу сайта">
                  <input type="checkbox" data-role="pets-enabled" checked />
                  <span class="lt-switch-track"></span>
                </label>
              </div>
            </div>
            <div class="lt-pets-opts" data-role="pets-opts">
              <div class="lt-cols">
                <div class="lt-col">
                  <div class="lt-section">
                    <div class="lt-label">Кто бегает</div>
                    <div class="lt-seg lt-seg-3" data-role="pet-sources">
                      <button type="button" data-petsource="builtin">Встроенные</button>
                      <button type="button" data-petsource="custom">Свои</button>
                      <button type="button" data-petsource="both">Все вместе</button>
                    </div>
                  </div>
                  <div class="lt-section">
                    <div class="lt-label">Встроенный вид</div>
                    <div class="lt-seg lt-seg-pets" data-role="pet-types">
                      <button type="button" data-pettype="mix">Микс</button>
                      <button type="button" data-pettype="cat">Кот</button>
                      <button type="button" data-pettype="duck">Утёнок</button>
                      <button type="button" data-pettype="ghost">Призрак</button>
                      <button type="button" data-pettype="slime">Слайм</button>
                      <button type="button" data-pettype="dog">Пёс</button>
                    </div>
                  </div>
                  <div class="lt-section">
                    <div class="lt-label">Анимация</div>
                    <div class="lt-seg lt-seg-pets" data-role="pet-anims"></div>
                  </div>
                </div>
                <div class="lt-col">
                  <div class="lt-section">
                    <div class="lt-label">Параметры</div>
                    <div class="lt-pets-sliders" data-role="pets-sliders"></div>
                  </div>
                  <div class="lt-note">Кликните по питомцу — он подпрыгнет ♥. Анимация действует на всех; для каждого своего питомца можно выбрать отдельную на вкладке «Свои питомцы».</div>
                </div>
              </div>
            </div>
          </div>

          <div class="lt-tab" data-tabpane="custom">
            <div class="lt-section">
              <div class="lt-row-head"><span class="lt-label">Свои питомцы</span><span class="lt-chip" data-role="custom-count"></span></div>
              <div class="lt-drop" data-role="pet-drop" tabindex="0" role="button" aria-label="Загрузить картинки питомцев">
                <span class="lt-drop-plus">+</span>
                <b>Загрузить фото</b>
                <span class="lt-note">Перетащите сюда, нажмите или вставьте Ctrl+V. До 12 штук; PNG с прозрачностью подойдут. GIF-анимации сохраняются как есть (до 8 МБ) и двигаются прямо на сайте.</span>
                <input type="file" accept="image/*" multiple data-role="pet-file" hidden />
              </div>
            </div>
            <div class="lt-section" data-role="custom-opts">
              <div class="lt-cols">
                <div class="lt-section">
                  <div class="lt-label">Форма</div>
                  <div class="lt-seg" data-role="pet-shapes" style="grid-template-columns:1fr 1fr">
                    <button type="button" data-petshape="free">Как есть</button>
                    <button type="button" data-petshape="round">В круге</button>
                  </div>
                </div>
                <div class="lt-section">
                  <div class="lt-label">Показывать</div>
                  <div class="lt-seg lt-seg-3">
                    <button type="button" data-petsource="builtin">Встроенных</button>
                    <button type="button" data-petsource="custom">Только своих</button>
                    <button type="button" data-petsource="both">Всех</button>
                  </div>
                </div>
              </div>
              <div class="lt-section">
                <div class="lt-label">Параметры своих питомцев</div>
                <div class="lt-pets-sliders" data-role="custom-sliders"></div>
              </div>
              <div class="lt-thumbs" data-role="thumbs"></div>
              <div><button type="button" class="lt-link" data-role="custom-clear">Удалить всех своих питомцев</button></div>
            </div>
          </div>

          <div class="lt-tab" data-tabpane="panel">
            <div class="lt-cols">
              <div class="lt-col">
                <div class="lt-section">
                  <div class="lt-label">Цвета панели</div>
                  <div class="lt-pcolors" data-role="panel-colors"></div>
                  <div><button type="button" class="lt-link" data-role="panel-colors-reset">Вернуть авто-цвета</button></div>
                </div>
                <div class="lt-section">
                  <div class="lt-label">Контраст текста</div>
                  <div class="lt-pcolors" data-role="contrast-box"></div>
                  <div class="lt-note">Если текст сливается с фоном или фото — сдвиньте вправо: он станет ярче и чётче. Влево — мягче. Свой цвет текста задаётся выше.</div>
                </div>
                <div class="lt-section">
                  <div class="lt-row-head">
                    <span class="lt-label">Снег в панели</span>
                    <label class="lt-switch" title="Падающий снег">
                      <input type="checkbox" data-role="panel-snow" checked />
                      <span class="lt-switch-track"></span>
                    </label>
                  </div>
                </div>
                <div class="lt-section">
                  <div class="lt-row-head">
                    <span class="lt-label">Анимации</span>
                    <label class="lt-switch" title="Выключите на слабом ПК">
                      <input type="checkbox" data-role="anim-on" checked />
                      <span class="lt-switch-track"></span>
                    </label>
                  </div>
                  <div class="lt-hint">Выключение отключает снег, питомцев, параллакс и анимации интерфейса — меньше нагрузка на слабом ПК.</div>
                </div>
                <div class="lt-section">
                  <div class="lt-row-head">
                    <span class="lt-label">Параллакс</span>
                    <label class="lt-switch" title="Слои панели двигаются за курсором">
                      <input type="checkbox" data-role="panel-parallax" checked />
                      <span class="lt-switch-track"></span>
                    </label>
                  </div>
                  <div class="lt-pcolors" data-role="parallax-sliders"></div>
                  <div class="lt-note">Фото, снег и меню смещаются на разной глубине вслед за курсором — фон «оживает».</div>
                </div>
              </div>
              <div class="lt-col">
                <div class="lt-section">
                  <div class="lt-label">Фото на фоне панели</div>
                  <div class="lt-bg">
                    <div class="lt-bg-preview" data-role="p-preview" title="Можно перетащить картинку"><span>нет<br>фото</span></div>
                    <div class="lt-bg-actions">
                      <button type="button" class="lt-btn" data-role="p-pick">Выбрать</button>
                      <button type="button" class="lt-link" data-role="p-clear">Убрать</button>
                      <input type="file" accept="image/*" data-role="p-file" hidden />
                    </div>
                  </div>
                  <div class="lt-pimg-controls" data-role="p-controls" hidden></div>
                  <div class="lt-note" data-role="p-note">Фото хранится локально и видно только в этой панели.</div>
                </div>
              </div>
            </div>
          </div>

          <div class="lt-tab" data-tabpane="snow">
            <div class="lt-section">
              <div class="lt-row-head">
                <span class="lt-label">Эффект на сайте</span>
                <label class="lt-switch" title="Частицы поверх страницы">
                  <input type="checkbox" data-role="site-snow" checked />
                  <span class="lt-switch-track"></span>
                </label>
              </div>
              <div class="lt-note">Частицы рисуются поверх страницы, клики не перехватывают и не работают в неактивной вкладке.</div>
              <div class="lt-chips" data-role="fx-types"><span class="lt-chip-sep">Погода</span><button type="button" data-fx="snow">Снег</button><button type="button" data-fx="rain">Дождь</button><button type="button" data-fx="storm">Гроза</button><button type="button" data-fx="fog">Туман</button><span class="lt-chip-sep">Природа</span><button type="button" data-fx="sakura">Сакура</button><button type="button" data-fx="leaves">Листопад</button><button type="button" data-fx="fireflies">Светлячки</button><button type="button" data-fx="bubbles">Пузыри</button><button type="button" data-fx="waves">Волны</button><span class="lt-chip-sep">Небо</span><button type="button" data-fx="stars">Звёзды</button><button type="button" data-fx="meteors">Метеоры</button><button type="button" data-fx="aurora">Северное сияние</button><button type="button" data-fx="sunbeams">Лучи солнца</button><span class="lt-chip-sep">Праздник</span><button type="button" data-fx="confetti">Конфетти</button><button type="button" data-fx="fireworks">Салют</button><button type="button" data-fx="lanterns">Фонарики</button><button type="button" data-fx="hearts">Сердечки</button><button type="button" data-fx="embers">Искры</button><span class="lt-chip-sep">Атмосфера</span><button type="button" data-fx="bokeh">Боке</button><button type="button" data-fx="dust">Пылинки</button><button type="button" data-fx="notes">Ноты</button><button type="button" data-fx="matrix">Матрица</button></div>
              <div class="lt-note" data-role="fx-anim-note" hidden>Анимации выключены (вкладка «Панель»), поэтому частицы и шлейф не показываются.</div>
            </div>
            <div class="lt-cols" data-role="snow-opts">
              <div class="lt-col">
                <div class="lt-section">
                  <div class="lt-label">Параметры</div>
                  <div class="lt-pets-sliders" data-role="snow-sliders"></div>
                </div>
                <div class="lt-section">
                  <div class="lt-label">Быстрые режимы</div>
                  <div class="lt-seg lt-seg-3" data-role="snow-presets">
                    <button type="button" data-snowpreset="calm">Тихий</button>
                    <button type="button" data-snowpreset="light">Лёгкий</button>
                    <button type="button" data-snowpreset="storm">Сильный</button>
                  </div>
                </div>
                <div class="lt-section">
                  <div class="lt-label">Цвет частиц</div>
                  <div class="lt-pcolors" data-role="snow-color"></div>
                </div>
              </div>
              <div class="lt-col">
                <div class="lt-section">
                  <div class="lt-label">Модель снежинок</div>
                  <div class="lt-note">Работает для режима «Снег». У дождя, пузырей и остальных своя форма.</div>
                  <div class="lt-chips" data-role="snow-shapes"><button type="button" data-snowshape="dot">Точки</button><button type="button" data-snowshape="flake">Снежинки</button><button type="button" data-snowshape="crystal">Кристаллы</button><button type="button" data-snowshape="star">Звёзды</button><button type="button" data-snowshape="heart">Сердечки</button><button type="button" data-snowshape="petal">Лепестки</button><button type="button" data-snowshape="leaf">Листья</button><button type="button" data-snowshape="ring">Кольца</button><button type="button" data-snowshape="diamond">Ромбы</button><button type="button" data-snowshape="spark">Блёстки</button><button type="button" data-snowshape="mix">Точки + снежинки</button><button type="button" data-snowshape="soft">Мягкие</button><button type="button" data-snowshape="cross">Крестики</button><button type="button" data-snowshape="triangle">Треугольники</button><button type="button" data-snowshape="hex">Шестиугольники</button><button type="button" data-snowshape="moon">Месяцы</button><button type="button" data-snowshape="mixall">Всё подряд</button></div>
                </div>
              </div>
            </div>
            <div class="lt-section">
              <div class="lt-label">Дополнительно</div>
              <label class="lt-check"><input type="checkbox" data-role="fx-trail" /> шлейф за курсором</label>
              <label class="lt-check"><input type="checkbox" data-role="fx-glow" /> свечение вокруг курсора</label>
              <label class="lt-check"><input type="checkbox" data-role="fx-ripple" /> круги от кликов</label>
              <div class="lt-label" style="margin-top:6px">Цветовая вуаль на сайте</div>
              <div class="lt-chips" data-role="fx-tints"><button type="button" data-tint="">Нет</button><button type="button" data-tint="warm">Тёплая</button><button type="button" data-tint="cool">Холодная</button><button type="button" data-tint="rose">Розовая</button><button type="button" data-tint="green">Зелёная</button><button type="button" data-tint="violet">Фиолетовая</button><button type="button" data-tint="sepia">Сепия</button><button type="button" data-tint="gold">Золото</button><button type="button" data-tint="ice">Лёд</button><button type="button" data-tint="night">Ночь</button><button type="button" data-tint="sunset">Закат</button></div>
              <div class="lt-label" style="margin-top:6px">Цвета частиц</div>
              <div class="lt-chips" data-role="fx-pals"><button type="button" data-pal="">Авто</button><button type="button" data-pal="rainbow">Радуга</button><button type="button" data-pal="pastel">Пастель</button><button type="button" data-pal="warm">Тёплые</button><button type="button" data-pal="cool">Холодные</button><button type="button" data-pal="mono">Моно</button></div>
              <div class="lt-label" style="margin-top:6px">Цветокоррекция сайта</div>
              <div class="lt-pets-sliders" data-role="fx-grade"></div>
              <button type="button" class="lt-btn" data-role="fx-grade-reset" style="justify-self:start">Сбросить цветокоррекцию</button>
              <div class="lt-pets-sliders" data-role="fx-sliders"></div>
            </div>
          </div>

          <div class="lt-tab" data-tabpane="config">
            <div class="lt-cols">
              <div class="lt-col">
                <div class="lt-section">
                  <div class="lt-label">Мои конфиги</div>
                  <div class="lt-cfg-save">
                    <input type="text" class="lt-input" data-role="cfg-name" maxlength="32" spellcheck="false" placeholder="Название конфига" aria-label="Название конфига" />
                    <button type="button" class="lt-btn primary" data-role="cfg-save">Сохранить</button>
                  </div>
                  <label class="lt-check"><input type="checkbox" data-role="cfg-save-images" /> вместе с картинками (фон, питомцы, фото панели)</label>
                  <div class="lt-cfg-list" data-role="cfg-list"></div>
                </div>
                <div class="lt-section">
                  <div class="lt-label">Стандартные темы</div>
                  <div class="lt-cfg-list lt-std-list" data-role="std-list"></div>
                </div>
              </div>
              <div class="lt-col">
                <div class="lt-section">
                  <div class="lt-label">Загрузить из файла</div>
                  <div class="lt-drop" data-role="cfg-drop" tabindex="0" role="button" aria-label="Загрузить конфиг">
                    <span class="lt-drop-plus">⇩</span>
                    <b>Выбрать файл конфига</b>
                    <span class="lt-note">Перетащите .json сюда или нажмите — настройки применятся сразу.</span>
                    <input type="file" accept=".json,.lostik,application/json,text/plain" data-role="cfg-file" hidden />
                  </div>
                  <textarea class="lt-textarea" data-role="cfg-text" rows="2" spellcheck="false" placeholder="Или вставьте текст конфига"></textarea>
                  <div class="lt-bg-actions"><button type="button" class="lt-btn" data-role="cfg-apply">Применить текст</button></div>
                </div>
                <div class="lt-section">
                  <div class="lt-label">Экспорт текущих настроек</div>
                  <label class="lt-check"><input type="checkbox" data-role="cfg-images" /> с картинками</label>
                  <label class="lt-check"><input type="checkbox" data-role="cfg-farm" /> с прогрессом фермы</label>
                  <div class="lt-bg-actions">
                    <button type="button" class="lt-btn" data-role="cfg-export">Скачать файл</button>
                    <button type="button" class="lt-btn" data-role="cfg-copy">Скопировать</button>
                  </div>
                  <div class="lt-note" data-role="cfg-info"></div>
                </div>
                <div class="lt-section">
                  <div><button type="button" class="lt-link" data-role="cfg-reset">Сбросить все настройки</button></div>
                </div>
              </div>
            </div>
            <div class="lt-note lt-status" data-role="cfg-status"></div>
          </div>

          <div class="lt-tab" data-tabpane="about">
            <div class="lt-about">
              <img class="lt-about-logo-img" alt="lostik" draggable="false" src="data:image/png;base64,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" />
              <div class="lt-about-title">lostik</div>
              <p class="lt-about-text">Расширение для lostik.net: палитры и тёмные темы, питомцы внизу экрана, своя панель со снегом и мини-игра «Ферма».</p>
              <div class="lt-about-list">
                <a class="lt-about-row" href="https://lostik.net" target="_blank" rel="noopener noreferrer"><span class="lt-label">Сайт</span><b>lostik.net</b><i>↗</i></a>
                <a class="lt-about-row" href="https://lostik.net/u/opia" target="_blank" rel="noopener noreferrer"><span class="lt-label">Владелец сайта</span><b>@opia</b><i>↗</i></a>
                <a class="lt-about-row" href="https://lostik.net/u/ifu222sk666" target="_blank" rel="noopener noreferrer"><span class="lt-label">Автор расширения</span><b>@ifu222sk666</b><i>↗</i></a>
                <a class="lt-about-row" href="https://t.me/lostikru" target="_blank" rel="noopener noreferrer"><span class="lt-label">Telegram</span><b>@lostikru</b><i>↗</i></a>
              </div>
              <div class="lt-about-links">
                <button type="button" class="lt-btn" data-role="copy-tg">Скопировать @lostikru</button>
              </div>
              <div class="lt-note" data-role="about-ver"></div>
            </div>
          </div>

          <div class="lt-tab" data-tabpane="games">
            <div class="lt-section">
              <div class="lt-label">Игры</div>
              <div class="lt-gamelist">
                <button type="button" class="lt-gamecard" data-opengame="game"><b>Ферма Хару</b><span>Грядки, животные, магазин нарядов, зима и лето.</span></button>
                <button type="button" class="lt-gamecard" data-opengame="casino"><b>Казино</b><span>Слоты, рулетка, монетка, кости и блэкджек. Только вымышленные рубли.</span></button>
                <button type="button" class="lt-gamecard" data-opengame="mines"><b>Сапёр</b><span>Три уровня сложности, рекорды по времени.</span></button>
                <button type="button" class="lt-gamecard" data-opengame="g2048"><b>2048</b><span>Сдвигайте плитки и складывайте одинаковые числа.</span></button>
                <button type="button" class="lt-gamecard" data-opengame="snake"><b>Змейка</b><span>Классика: со стенами и без.</span></button>
                <button type="button" class="lt-gamecard" data-opengame="memory"><b>Память</b><span>Найдите все пары карточек за минимум ходов.</span></button>
              </div>
            </div>
            <div class="lt-section">
              <div class="lt-label">Профиль игрока</div>
              <div data-role="player-box"></div>
            </div>
          </div>
          <div class="lt-tab" data-tabpane="game">
            <div data-role="game"></div>
          </div>
          <div class="lt-tab" data-tabpane="casino">
            <div data-role="casino"></div>
          </div>
          <div class="lt-tab" data-tabpane="mines"><div data-role="g-mines"></div></div>
          <div class="lt-tab" data-tabpane="g2048"><div data-role="g-g2048"></div></div>
          <div class="lt-tab" data-tabpane="snake"><div data-role="g-snake"></div></div>
          <div class="lt-tab" data-tabpane="memory"><div data-role="g-memory"></div></div>
        </div>
        <div class="lt-foot">
          <button type="button" class="lt-link" data-role="reset">Сбросить тему</button>
          <label class="lt-fab-toggle" data-role="fab-row">
            <input type="checkbox" data-role="show-fab" checked /> кнопка на сайте
          </label>
        </div>
          </div>
        </div>
      </div>
    `);
    root.appendChild(wrap);

    const q = (sel) => wrap.querySelector(sel);
    const enabled = q('[data-role="enabled"]');
    const presets = q('[data-role="presets"]');
    const customChip = q('[data-role="custom-chip"]');
    const modes = q('[data-role="modes"]');
    const mainColors = q('[data-role="main-colors"]');
    const sliders = q('[data-role="sliders"]');
    const petsEnabled = q('[data-role="pets-enabled"]');
    const petsOpts = q('[data-role="pets-opts"]');
    const petTypes = q('[data-role="pet-types"]');
    const petsSliders = q('[data-role="pets-sliders"]');
    const advColors = q('[data-role="adv-colors"]');
    const showFab = q('[data-role="show-fab"]');
    const fabRow = q('[data-role="fab-row"]');
    const bgPreview = q('[data-role="bg-preview"]');
    const bgPick = q('[data-role="bg-pick"]');
    const bgClear = q('[data-role="bg-clear"]');
    const bgFile = q('[data-role="bg-file"]');
    const bgControls = q('[data-role="bg-controls"]');
    const bgDim = q('[data-role="bg-dim"]');
    const bgBlur = q('[data-role="bg-blur"]');
    const bgModes = q('[data-role="bg-modes"]');
    const bgNote = q('[data-role="bg-note"]');

    if (opts.allowFabToggle === false) fabRow.style.display = 'none';

    function change(patch, markCustom) {
      const next = T.normalize({ ...state, ...patch });
      if (markCustom && next.preset !== 'site') next.preset = 'custom';
      if (next.preset === 'site' && markCustom) next.preset = 'custom';
      state = next;
      emit(next, { live: Date.now() < liveUntil });
    }
    let liveUntil = 0;
    wrap.addEventListener('input', (e) => { const t = e.target; if (t && (t.type === 'range' || t.type === 'color')) liveUntil = Date.now() + 60; }, true);

    // пресеты
    T.PRESETS.forEach((p) => {
      const btn = el(`
        <button type="button" class="lt-preset" data-preset="${p.id}" title="${p.name}">
          <span class="lt-dots">
            <i style="background:${p.bg}"></i>
            <i style="background:${p.ink}"></i>
            <i style="background:${p.accent}"></i>
          </span>
          <span>${p.name}</span>
        </button>
      `);
      btn.addEventListener('click', () => {
        const base = T.presetState(p.id);
        emit(T.normalize({
          ...base,
          enabled: state.enabled,
          textScale: state.textScale,
          showFab: state.showFab,
          bgImage: state.bgImage,
          bgImageDim: state.bgImageDim,
          bgImageBlur: state.bgImageBlur,
          bgImageMode: state.bgImageMode,
          petsEnabled: state.petsEnabled,
          petType: state.petType,
          petCount: state.petCount,
          petSize: state.petSize,
          petSpeed: state.petSpeed, petAnim: state.petAnim, petSource: state.petSource, petShape: state.petShape, customPets: state.customPets, customSize: state.customSize, customOpacity: state.customOpacity, customSpeed: state.customSpeed, panelBg: state.panelBg, panelAccent: state.panelAccent, panelImage: state.panelImage, panelImageDim: state.panelImageDim, panelImageBlur: state.panelImageBlur, panelSnow: state.panelSnow, siteSnow: state.siteSnow, snowDensity: state.snowDensity, snowSpeed: state.snowSpeed, snowSize: state.snowSize, snowOpacity: state.snowOpacity, snowWind: state.snowWind, snowShape: state.snowShape, snowColor: state.snowColor, panelParallax: state.panelParallax, panelParallaxPower: state.panelParallaxPower, panelInk: state.panelInk, panelContrast: state.panelContrast
        }));
      });
      presets.appendChild(btn);
    });

    // режим
    modes.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-mode]');
      if (!btn) return;
      const mode = btn.dataset.mode;
      const patch = { mode };
      const curDark = T.computePalette(state, siteDark).mode === 'dark';
      const wantDark = mode === 'dark' ? true : mode === 'light' ? false : null;
      if (wantDark !== null && wantDark !== curDark) {
        Object.assign(patch, T.flipBase({ bg: state.bg, ink: state.ink, accent: state.accent }, wantDark), { preset: 'custom' });
      }
      change(patch, false);
    });

    // цветовые строки
    function makeColorRow(key, label, advanced) {
      const row = el(`
        <div class="lt-color" data-key="${key}">
          <input type="color" class="lt-swatch" data-role="picker" aria-label="${label}" />
          <span class="lt-color-name">${label}</span>
          <span class="lt-color-right">
            <span class="lt-auto">авто</span>
            <input type="text" class="lt-hex" data-role="hex" maxlength="7" spellcheck="false" aria-label="${label} HEX" />
            ${advanced ? '<button type="button" class="lt-clear" data-role="clear" title="По умолчанию">×</button>' : ''}
          </span>
        </div>
      `);
      const picker = row.querySelector('[data-role="picker"]');
      const hex = row.querySelector('[data-role="hex"]');
      const auto = row.querySelector('.lt-auto');
      const clear = row.querySelector('[data-role="clear"]');

      picker.addEventListener('input', () => {
        if (advanced) change({ advanced: { ...state.advanced, [key]: picker.value } }, true);
        else change({ [key]: picker.value }, true);
      });
      hex.addEventListener('change', () => {
        const val = T.sanitizeHex(hex.value);
        if (!val) { sync(state, siteDark); return; }
        if (advanced) change({ advanced: { ...state.advanced, [key]: val } }, true);
        else change({ [key]: val }, true);
      });
      if (clear) clear.addEventListener('click', () => {
        const adv = { ...state.advanced };
        delete adv[key];
        change({ advanced: adv }, true);
      });
      return row;
    }

    MAIN_COLORS.forEach((f) => mainColors.appendChild(makeColorRow(f.key, f.label, false)));
    T.ADVANCED_FIELDS.forEach((f) => advColors.appendChild(makeColorRow(f.key, f.label, true)));

    // ползунки
    SLIDERS.forEach((f) => {
      const row = el(`
        <label class="lt-slider" data-key="${f.key}">
          <span>${f.label}</span><output></output>
          <input type="range" min="${f.min}" max="${f.max}" step="1" />
        </label>
      `);
      const range = row.querySelector('input');
      const out = row.querySelector('output');
      range.addEventListener('input', () => {
        out.textContent = range.value + f.suffix;
        change({ [f.key]: Number(range.value) }, true);
      });
      sliders.appendChild(row);
    });

    PET_SLIDERS.forEach((f) => {
      const row = el(`
        <label class="lt-slider" data-key="${f.key}">
          <span>${f.label}</span><output></output>
          <input type="range" min="${f.min}" max="${f.max}" step="1" />
        </label>
      `);
      const range = row.querySelector('input');
      const out = row.querySelector('output');
      range.addEventListener('input', () => {
        out.textContent = range.value + f.suffix;
        change({ [f.key]: Number(range.value) }, false);
      });
      petsSliders.appendChild(row);
    });

    petsEnabled.addEventListener('change', () => change({ petsEnabled: petsEnabled.checked }, false));
    petTypes.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-pettype]');
      if (btn) change({ petType: btn.dataset.pettype }, false);
    });

    enabled.addEventListener('change', () => change({ enabled: enabled.checked }, false));
    showFab.addEventListener('change', () => change({ showFab: showFab.checked }, false));
    q('[data-role="reset"]').addEventListener('click', () => {
      const base = T.presetState(state.preset === 'custom' ? 'soft-black' : state.preset);
      emit(T.normalize({
        ...base, enabled: state.enabled, textScale: 100, showFab: state.showFab, advanced: {},
        petsEnabled: state.petsEnabled, petType: state.petType,
        petCount: state.petCount, petSize: state.petSize, petSpeed: state.petSpeed, petAnim: state.petAnim, petSource: state.petSource, petShape: state.petShape, customPets: state.customPets, customSize: state.customSize, customOpacity: state.customOpacity, customSpeed: state.customSpeed, panelBg: state.panelBg, panelAccent: state.panelAccent, panelImage: state.panelImage, panelImageDim: state.panelImageDim, panelImageBlur: state.panelImageBlur, panelSnow: state.panelSnow, siteSnow: state.siteSnow, snowDensity: state.snowDensity, snowSpeed: state.snowSpeed, snowSize: state.snowSize, snowOpacity: state.snowOpacity, snowWind: state.snowWind, snowShape: state.snowShape, snowColor: state.snowColor, panelParallax: state.panelParallax, panelParallaxPower: state.panelParallaxPower, panelInk: state.panelInk, panelContrast: state.panelContrast
      }));
    });
    q('[data-role="clear-adv"]').addEventListener('click', () => change({ advanced: {} }, true));

    // Фон-изображение
    // В popup нативный диалог выбора файла закрывает окно расширения до события change,
    // поэтому popup открывает отдельное окно-выборщик (opts.openBgPicker).
    bgPick.addEventListener('click', () => {
      if (typeof opts.openBgPicker === 'function') {
        bgNote.textContent = 'Выберите картинку в открывшемся окне…';
        opts.openBgPicker();
      } else {
        bgFile.click();
      }
    });
    bgClear.addEventListener('click', () => {
      bgNote.textContent = 'Картинка хранится локально в расширении.';
      change({ bgImage: '' }, false);
    });

    function loadBgFile(file) {
      if (!file) return;
      if (!file.type || !file.type.startsWith('image/')) {
        bgNote.textContent = 'Нужен файл изображения.';
        return;
      }
      bgNote.textContent = 'Загрузка...';
      T.readImageAsDataUrl(file, 1920, 0.86).then((dataUrl) => {
        if (!dataUrl) {
          bgNote.textContent = 'Не удалось прочитать изображение.';
          return;
        }
        const approxKb = Math.round((dataUrl.length * 0.75) / 1024);
        bgNote.textContent = dataUrl.startsWith('data:image/gif')
          ? `GIF-анимация сохранена (~${approxKb} КБ). Тяжёлые гифки могут нагружать страницу.`
          : approxKb > 2600
            ? `Картинка большая (~${approxKb} КБ), но сохранена локально.`
            : 'Картинка хранится локально в расширении.';
        change({ bgImage: dataUrl }, false);
      }).catch(() => {
        bgNote.textContent = 'Не удалось загрузить изображение.';
      });
    }

    bgFile.addEventListener('change', () => {
      const file = bgFile.files && bgFile.files[0];
      bgFile.value = '';
      loadBgFile(file);
    });

    // Перетаскивание картинки прямо на превью
    bgPreview.addEventListener('dragover', (e) => {
      e.preventDefault();
      bgPreview.classList.add('drag-over');
    });
    bgPreview.addEventListener('dragleave', () => bgPreview.classList.remove('drag-over'));
    bgPreview.addEventListener('drop', (e) => {
      e.preventDefault();
      bgPreview.classList.remove('drag-over');
      const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      loadBgFile(file);
    });

    bgDim.addEventListener('input', () => {
      bgDim.parentElement.querySelector('output').textContent = bgDim.value + '%';
      change({ bgImageDim: Number(bgDim.value) }, false);
    });
    bgBlur.addEventListener('input', () => {
      bgBlur.parentElement.querySelector('output').textContent = bgBlur.value + 'px';
      change({ bgImageBlur: Number(bgBlur.value) }, false);
    });
    bgModes.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-bgmode]');
      if (!btn) return;
      change({ bgImageMode: btn.dataset.bgmode }, false);
    });

    // ---- вкладки ----
    const tabsEl = q('[data-role="tabs"]');
    let activeTab = 'theme';
    var farmCtl = null;
    var lastTab = 'theme';
    const TITLES = { theme: 'Тема', pets: 'Питомцы', custom: 'Свои питомцы', panel: 'Панель', snow: 'Визуал', config: 'Конфиги', about: 'О нас', games: 'Игры', game: 'Ферма Хару', casino: 'Казино', mines: 'Сапёр', g2048: '2048', snake: 'Змейка', memory: 'Память' };
    const GAME_TABS = ['game', 'games', 'casino', 'mines', 'g2048', 'snake', 'memory'];
    const titleEl = q('[data-role="title"]');
    const gameBtn = q('[data-role="game-btn"]');
    function showTab(id) {
      activeTab = id;
      if (!GAME_TABS.includes(id)) lastTab = id;
      tabsEl.querySelectorAll('button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === id)));
      gameBtn.setAttribute('aria-pressed', String(GAME_TABS.includes(id)));
      titleEl.textContent = TITLES[id] || '';
      root.classList.toggle('lt-game', GAME_TABS.includes(id) && id !== 'games');
      wrap.querySelectorAll('.lt-tab').forEach((pane) => pane.classList.toggle('active', pane.dataset.tabpane === id));
      const body = wrap.querySelector('.lt-body'); if (body) body.scrollTop = 0;
      onTabChange(id);
    }
    var casinoCtl = null, playerUi = null, arcadeCtl = {};
    function onTabChange(id) {
      if (id === 'games' && !playerUi && globalThis.LostikPlayer) playerUi = globalThis.LostikPlayer.mountUi(q('[data-role="player-box"]'));
      if (id === 'games' && playerUi) playerUi.refresh();
      if (id === 'game') {
        if (!farmCtl && globalThis.LostikFarm) {
          farmCtl = globalThis.LostikFarm.mount(q('[data-role="game"]'), { onBack: () => showTab('games') });
        }
        if (farmCtl) farmCtl.start();
      } else if (farmCtl) {
        farmCtl.stop();
      }
      if (['mines', 'g2048', 'snake', 'memory'].includes(id)) {
        if (!arcadeCtl[id] && globalThis.LostikArcade) arcadeCtl[id] = globalThis.LostikArcade.mount(id, q('[data-role="g-' + id + '"]'), { onBack: () => showTab('games') });
        if (arcadeCtl[id]) arcadeCtl[id].start();
      }
      Object.keys(arcadeCtl).forEach((k) => { if (k !== id && arcadeCtl[k]) arcadeCtl[k].stop(); });
      if (id === 'casino') {
        if (!casinoCtl && globalThis.LostikCasino) casinoCtl = globalThis.LostikCasino.mount(q('[data-role="casino"]'), { onBack: () => showTab('games') });
        if (casinoCtl) casinoCtl.start();
      } else if (casinoCtl) {
        casinoCtl.stop();
      }
    }
    wrap.addEventListener('click', (e) => { const b = e.target.closest('button[data-opengame]'); if (b) showTab(b.dataset.opengame); });
    tabsEl.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-tab]');
      if (b) showTab(b.dataset.tab);
    });
    showTab('theme');

    // ---- питомцы: источник, анимация, форма ----
    const petAnims = q('[data-role="pet-anims"]');
    ANIM_LIST.forEach((a) => {
      const b = document.createElement('button');
      b.type = 'button'; b.dataset.petanim = a.id; b.textContent = a.label;
      petAnims.appendChild(b);
    });
    petAnims.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-petanim]');
      if (b) change({ petAnim: b.dataset.petanim, petsEnabled: true }, false);
    });
    wrap.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-petsource]');
      if (b) change({ petSource: b.dataset.petsource, petsEnabled: true }, false);
      const s = e.target.closest('button[data-petshape]');
      if (s) change({ petShape: s.dataset.petshape }, false);
    });

    // ---- загрузка своих питомцев ----
    const petDrop = q('[data-role="pet-drop"]');
    const petFile = q('[data-role="pet-file"]');
    const thumbs = q('[data-role="thumbs"]');
    const customOpts = q('[data-role="custom-opts"]');
    const customCount = q('[data-role="custom-count"]');
    let thumbSig = '';
    let flash = '';

    function setFlash(text) {
      flash = text;
      customCount.textContent = text;
      setTimeout(() => { flash = ''; customCount.textContent = state.customPets.length + ' / ' + MAX_CUSTOM; }, 2200);
    }

    async function addPetFiles(files) {
      const list = Array.from(files || []).filter((f) => f && f.type && f.type.startsWith('image/'));
      if (!list.length) { setFlash('нужны изображения'); return; }
      const room = MAX_CUSTOM - state.customPets.length;
      if (room <= 0) { setFlash('максимум ' + MAX_CUSTOM); return; }
      customCount.textContent = 'загрузка…';
      const added = [];
      let bigGif = false;
      for (const f of list.slice(0, room)) {
        const info = {};
        const src = await T.readPetImage(f, info);
        if (info.tooBig) bigGif = true;
        if (src) added.push({
          id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
          name: (f.name || '').replace(/\.[^.]+$/, '').slice(0, 40), src, anim: ''
        });
      }
      if (!added.length) { setFlash('не удалось прочитать'); return; }
      change({
        customPets: state.customPets.concat(added),
        petSource: state.petSource === 'builtin' ? 'both' : state.petSource,
        petsEnabled: true
      }, false);
      if (bigGif) setFlash('GIF слишком тяжёлый — сохранён как картинка');
    }

    petDrop.addEventListener('click', () => {
      if (typeof opts.openPetPicker === 'function') opts.openPetPicker();
      else petFile.click();
    });
    petDrop.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); petDrop.click(); }
    });
    petFile.addEventListener('click', (e) => e.stopPropagation());
    petFile.addEventListener('change', () => {
      const files = Array.from(petFile.files || []);
      petFile.value = '';
      addPetFiles(files);
    });
    petDrop.addEventListener('dragover', (e) => { e.preventDefault(); petDrop.classList.add('over'); });
    petDrop.addEventListener('dragleave', () => petDrop.classList.remove('over'));
    petDrop.addEventListener('drop', (e) => {
      e.preventDefault();
      petDrop.classList.remove('over');
      addPetFiles(e.dataTransfer && e.dataTransfer.files);
    });
    document.addEventListener('paste', (e) => {
      if (activeTab !== 'custom' || !wrap.isConnected || wrap.getClientRects().length === 0) return;
      const items = e.clipboardData && e.clipboardData.items;
      if (!items) return;
      const files = [];
      for (const it of items) if (it.type && it.type.startsWith('image/')) files.push(it.getAsFile());
      if (files.length) { e.preventDefault(); addPetFiles(files); }
    });
    q('[data-role="custom-clear"]').addEventListener('click', () => change({ customPets: [] }, false));

    thumbs.addEventListener('click', (e) => {
      const x = e.target.closest('.lt-thumb-x');
      if (!x) return;
      const id = x.closest('.lt-thumb').dataset.id;
      change({ customPets: state.customPets.filter((c) => c.id !== id) }, false);
    });
    thumbs.addEventListener('change', (e) => {
      const sel = e.target.closest('select');
      if (!sel) return;
      const id = sel.closest('.lt-thumb').dataset.id;
      change({ customPets: state.customPets.map((c) => (c.id === id ? { ...c, anim: sel.value } : c)) }, false);
    });

    function renderThumbs() {
      const sig = state.petAnim + '|' + state.petShape + '|' +
        state.customPets.map((c) => c.id + ':' + c.anim + ':' + c.src.length).join(',');
      if (sig === thumbSig) return;
      thumbSig = sig;
      thumbs.textContent = '';
      thumbs.dataset.round = String(state.petShape === 'round');
      state.customPets.forEach((c) => {
        const eff = c.anim || (state.petAnim === 'mix' ? 'dance' : state.petAnim);
        const opt = ANIM_LIST.filter((a) => a.id !== 'mix')
          .map((a) => '<option value="' + a.id + '"' + (c.anim === a.id ? ' selected' : '') + '>' + a.label + '</option>').join('');
        const card = el('<div class="lt-thumb a-' + eff + '" data-id="' + c.id + '">' +
          '<div class="lt-thumb-img"><img alt="" draggable="false" /></div>' +
          '<button type="button" class="lt-thumb-x" title="Удалить" aria-label="Удалить">×</button>' +
          '<select aria-label="Анимация питомца"><option value="">Общая</option>' + opt + '</select></div>');
        card.querySelector('img').src = c.src;
        if (/^data:image\/(gif|apng)/.test(c.src)) { const g = document.createElement('span'); g.className = 'lt-gif'; g.textContent = 'GIF'; card.appendChild(g); }
        thumbs.appendChild(card);
      });
      if (!state.customPets.length) {
        thumbs.appendChild(el('<div class="lt-empty" style="grid-column:1/-1">Пока никого — добавьте первое фото ✦</div>'));
      }
    }

    function syncCustom() {
      renderThumbs();
      if (!flash) customCount.textContent = state.customPets.length + ' / ' + MAX_CUSTOM;
      customOpts.style.display = state.customPets.length ? '' : 'none';
      wrap.querySelectorAll('button[data-petsource]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.petsource === state.petSource)));
      wrap.querySelectorAll('button[data-petshape]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.petshape === state.petShape)));
      petAnims.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.petanim === state.petAnim)));
    }

    // ---- слайдеры своих питомцев ----
    const customSliders = q('[data-role="custom-sliders"]');
    CUSTOM_SLIDERS.forEach((f) => {
      const row = el('<label class="lt-slider" data-key="' + f.key + '"><span>' + f.label + '</span><output></output>' +
        '<input type="range" min="' + f.min + '" max="' + f.max + '" step="1" /></label>');
      const range = row.querySelector('input');
      const out = row.querySelector('output');
      range.addEventListener('input', () => { out.textContent = range.value + f.suffix; change({ [f.key]: Number(range.value) }, false); });
      customSliders.appendChild(row);
    });

    // ---- настройки панели ----
    const pBgImg = q('[data-role="p-bgimg"]');
    const pBgDim = q('[data-role="p-bgdim"]');
    const pColors = q('[data-role="panel-colors"]');
    const pPreview = q('[data-role="p-preview"]');
    const pPick = q('[data-role="p-pick"]');
    const pClear = q('[data-role="p-clear"]');
    const pFile = q('[data-role="p-file"]');
    const pControls = q('[data-role="p-controls"]');
    const pNote = q('[data-role="p-note"]');
    const pSnow = q('[data-role="panel-snow"]');
    const PANEL_COLORS = [{ key: 'panelBg', label: 'Цвет панели' }, { key: 'panelAccent', label: 'Акцент панели' }, { key: 'panelInk', label: 'Цвет текста' }];

    PANEL_COLORS.forEach((f) => {
      const row = el('<div class="lt-color" data-key="' + f.key + '" data-custom="false">' +
        '<input type="color" class="lt-swatch" data-role="picker" aria-label="' + f.label + '" />' +
        '<span class="lt-color-name">' + f.label + '</span>' +
        '<span class="lt-color-right"><span class="lt-auto">авто</span>' +
        '<input type="text" class="lt-hex" data-role="hex" maxlength="7" spellcheck="false" aria-label="' + f.label + ' HEX" />' +
        '<button type="button" class="lt-clear" data-role="clear" title="Авто">×</button></span></div>');
      const picker = row.querySelector('[data-role="picker"]');
      const hex = row.querySelector('[data-role="hex"]');
      picker.addEventListener('input', () => change({ [f.key]: picker.value }, false));
      hex.addEventListener('change', () => {
        const v = T.sanitizeHex(hex.value);
        if (v) change({ [f.key]: v }, false); else sync(state, siteDark);
      });
      row.querySelector('[data-role="clear"]').addEventListener('click', () => change({ [f.key]: '' }, false));
      pColors.appendChild(row);
    });
    q('[data-role="panel-colors-reset"]').addEventListener('click', () => change({ panelBg: '', panelAccent: '', panelInk: '', panelContrast: 75 }, false));
    const ctrBox = q('[data-role="contrast-box"]');
    const ctrRow = el('<label class="lt-slider" data-key="panelContrast"><span>Контраст</span><output></output><input type="range" min="0" max="100" step="1" /></label>');
    ctrRow.querySelector('input').addEventListener('input', (e) => { ctrRow.querySelector('output').textContent = ctrLabel(Number(e.target.value)); change({ panelContrast: Number(e.target.value) }, false); });
    ctrBox.appendChild(ctrRow);
    function ctrLabel(v) { return v === 50 ? 'обычный' : v > 50 ? '+' + (v - 50) * 2 + ' %' : '−' + (50 - v) * 2 + ' %'; }
    pSnow.addEventListener('change', () => change({ panelSnow: pSnow.checked }, false));

    PANEL_SLIDERS.forEach((f) => {
      const row = el('<label class="lt-slider" data-key="' + f.key + '"><span>' + f.label + '</span><output></output>' +
        '<input type="range" min="' + f.min + '" max="' + f.max + '" step="1" /></label>');
      const range = row.querySelector('input');
      const out = row.querySelector('output');
      range.addEventListener('input', () => { out.textContent = range.value + f.suffix; change({ [f.key]: Number(range.value) }, false); });
      pControls.appendChild(row);
    });

    pPick.addEventListener('click', () => {
      if (typeof opts.openPanelPicker === 'function') { pNote.textContent = 'Выберите картинку в открывшемся окне…'; opts.openPanelPicker(); }
      else pFile.click();
    });
    pClear.addEventListener('click', () => { pNote.textContent = 'Фото хранится локально и видно только в этой панели.'; change({ panelImage: '' }, false); });
    function loadPanelFile(file) {
      if (!file) return;
      if (!file.type || !file.type.startsWith('image/')) { pNote.textContent = 'Нужен файл изображения.'; return; }
      pNote.textContent = 'Загрузка...';
      T.readImageAsDataUrl(file, 1400, 0.82).then((url) => {
        if (!url) { pNote.textContent = 'Не удалось прочитать изображение.'; return; }
        pNote.textContent = 'Фото хранится локально и видно только в этой панели.';
        change({ panelImage: url }, false);
      }).catch(() => { pNote.textContent = 'Не удалось загрузить изображение.'; });
    }
    pFile.addEventListener('change', () => { const f = pFile.files && pFile.files[0]; pFile.value = ''; loadPanelFile(f); });
    pPreview.addEventListener('dragover', (e) => { e.preventDefault(); pPreview.classList.add('drag-over'); });
    pPreview.addEventListener('dragleave', () => pPreview.classList.remove('drag-over'));
    pPreview.addEventListener('drop', (e) => {
      e.preventDefault(); pPreview.classList.remove('drag-over');
      loadPanelFile(e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]);
    });

    // ---- О нас и игра ----
    const aboutVer = q('[data-role="about-ver"]');
    try { aboutVer.textContent = 'Версия ' + chrome.runtime.getManifest().version; } catch (_) { aboutVer.textContent = ''; }
    const copyBtn = q('[data-role="copy-tg"]');
    copyBtn.addEventListener('click', () => {
      const done = () => { copyBtn.textContent = 'Скопировано ✓'; setTimeout(() => { copyBtn.textContent = 'Скопировать @lostikru'; }, 1600); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText('@lostikru').then(done, done);
      else done();
    });
    gameBtn.addEventListener('click', () => showTab(GAME_TABS.includes(activeTab) ? (lastTab || 'theme') : 'games'));

    function syncExtra() {
      CUSTOM_SLIDERS.forEach((f) => {
        const row = customSliders.querySelector('[data-key="' + f.key + '"]');
        row.querySelector('input').value = state[f.key];
        row.querySelector('output').textContent = state[f.key] + f.suffix;
      });
      PANEL_SLIDERS.forEach((f) => {
        const row = pControls.querySelector('[data-key="' + f.key + '"]');
        row.querySelector('input').value = state[f.key];
        row.querySelector('output').textContent = state[f.key] + f.suffix;
      });
      pSnow.checked = state.panelSnow;

      // внешний вид самой панели
      const pb = state.panelBg;
      const props = ['--p-bg', '--p-surface', '--p-surface-2', '--p-line', '--p-ink', '--p-muted'];
      if (pb) {
        const dark = T.isDark(pb);
        const tone = dark ? '#ffffff' : '#000000';
        const ink = T.mix(pb, tone, 0.86);
        wrap.dataset.ui = dark ? 'dark' : 'light';
        wrap.style.setProperty('--p-bg', pb);
        wrap.style.setProperty('--p-surface', T.mix(pb, tone, 0.05));
        wrap.style.setProperty('--p-surface-2', T.mix(pb, tone, 0.1));
        wrap.style.setProperty('--p-line', T.mix(pb, tone, 0.16));
        wrap.style.setProperty('--p-ink', ink);
        wrap.style.setProperty('--p-muted', T.mix(pb, ink, 0.55));
      } else {
        props.forEach((n) => wrap.style.removeProperty(n));
      }
      if (state.panelAccent) {
        wrap.style.setProperty('--p-accent', state.panelAccent);
        wrap.style.setProperty('--p-accent-ink', T.isDark(state.panelAccent) ? '#fffafb' : '#171414');
      } else {
        wrap.style.removeProperty('--p-accent');
        wrap.style.removeProperty('--p-accent-ink');
      }
      // цвет и контраст текста панели
      const csb = getComputedStyle(wrap);
      const hx = (v, d) => T.sanitizeHex(String(v || '').trim()) || d;
      const bgc = hx(csb.getPropertyValue('--p-bg'), '#141312');
      if (state.panelInk || state.panelContrast !== 50) {
        const darkUi = T.isDark(bgc);
        let ink = state.panelInk || hx(csb.getPropertyValue('--p-ink'), darkUi ? '#dbd6d0' : '#2e2926');
        const k = (state.panelContrast - 50) / 50;
        if (k > 0) ink = T.mix(ink, darkUi ? '#ffffff' : '#000000', k * 0.9);
        else if (k < 0) ink = T.mix(ink, bgc, -k * 0.6);
        const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4))); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
        const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
        const need = state.panelContrast >= 50 ? 4.5 : 3;
        for (let i = 0; i < 12 && ratio(ink, bgc) < need; i++) ink = T.mix(ink, darkUi ? '#ffffff' : '#000000', 0.2);
        wrap.style.setProperty('--p-ink', ink);
        wrap.style.setProperty('--p-muted', T.mix(bgc, ink, 0.58 + Math.max(0, k) * 0.22));
      }
      if (state.panelImage) {
        const rgb = [1, 3, 5].map((i) => parseInt(bgc.slice(i, i + 2), 16)).join(',');
        wrap.style.setProperty('--p-tshadow', '0 1px 3px rgba(' + rgb + ',' + (0.25 + state.panelContrast / 100 * 0.6).toFixed(2) + ')');
      } else {
        wrap.style.removeProperty('--p-tshadow');
      }
      ctrRow.querySelector('input').value = state.panelContrast;
      ctrRow.querySelector('output').textContent = ctrLabel(state.panelContrast);
      const cs = getComputedStyle(wrap);
      PANEL_COLORS.forEach((f) => {
        const row = pColors.querySelector('[data-key="' + f.key + '"]');
        const val = state[f.key] || T.sanitizeHex(cs.getPropertyValue(f.key === 'panelBg' ? '--p-bg' : f.key === 'panelInk' ? '--p-ink' : '--p-accent').trim()) || '#888888';
        row.dataset.custom = String(!!state[f.key]);
        row.querySelector('[data-role="picker"]').value = val;
        row.querySelector('[data-role="hex"]').value = val;
      });
      const hasPI = !!state.panelImage;
      const url = hasPI ? 'url("' + state.panelImage.replace(/"/g, '\\"') + '")' : '';
      if (pBgImg.dataset.src !== state.panelImage) { pBgImg.style.backgroundImage = url; pPreview.style.backgroundImage = url; pBgImg.dataset.src = state.panelImage; }
      pBgImg.style.display = hasPI ? 'block' : 'none';
      pBgImg.style.filter = 'blur(' + state.panelImageBlur + 'px)';
      pBgDim.style.display = hasPI ? 'block' : 'none';
      pBgDim.style.opacity = String(state.panelImageDim / 100);
      pPreview.classList.toggle('has-image', hasPI);
      pControls.hidden = !hasPI;
      pClear.style.display = hasPI ? '' : 'none';
      if (typeof runSnow === 'function') runSnow(wantActive && state.panelSnow && state.animations !== false);
    }

    // ---- снег на сайте ----
    const siteSnowSw = q('[data-role="site-snow"]');
    const snowSlidersEl = q('[data-role="snow-sliders"]');
    const snowOptsEl = q('[data-role="snow-opts"]');
    const snowColorBox = q('[data-role="snow-color"]');
    const FX_SLIDERS = [
      { key: 'fxVignette', label: 'Виньетка (затемнение по краям)', min: 0, max: 100, suffix: '%' },
      { key: 'fxGrain', label: 'Зерно плёнки', min: 0, max: 100, suffix: '%' },
      { key: 'fxTintPower', label: 'Сила вуали', min: 0, max: 100, suffix: '%' }
    ];
    const GRADE = [
      { key: 'fxSat', label: 'Насыщенность', min: 0, max: 200, suffix: '%' },
      { key: 'fxContrast', label: 'Контраст сайта', min: 50, max: 150, suffix: '%' },
      { key: 'fxBright', label: 'Яркость сайта', min: 50, max: 150, suffix: '%' },
      { key: 'fxHue', label: 'Сдвиг оттенка', min: 0, max: 360, suffix: '°' }
    ];
    const gradeEl2 = q('[data-role="fx-grade"]');
    GRADE.forEach((f) => {
      const row = el('<label class="lt-slider" data-key="' + f.key + '"><span>' + f.label + '</span><output></output><input type="range" min="' + f.min + '" max="' + f.max + '" step="1" /></label>');
      const range = row.querySelector('input'), out = row.querySelector('output');
      range.addEventListener('input', () => { out.textContent = range.value + f.suffix; change({ [f.key]: Number(range.value) }, false); });
      gradeEl2.appendChild(row);
    });
    q('[data-role="fx-grade-reset"]').addEventListener('click', () => change({ fxSat: 100, fxContrast: 100, fxBright: 100, fxHue: 0 }, false));
    q('[data-role="fx-pals"]').addEventListener('click', (e) => { const b = e.target.closest('button[data-pal]'); if (b) change({ fxPalette: b.dataset.pal }, false); });
    const fxSlidersEl = q('[data-role="fx-sliders"]');
    FX_SLIDERS.forEach((f) => {
      const row = el('<label class="lt-slider" data-key="' + f.key + '"><span>' + f.label + '</span><output></output><input type="range" min="' + f.min + '" max="' + f.max + '" step="1" /></label>');
      const range = row.querySelector('input'), out = row.querySelector('output');
      range.addEventListener('input', () => { out.textContent = range.value + f.suffix; change({ [f.key]: Number(range.value) }, false); });
      fxSlidersEl.appendChild(row);
    });
    const fxTrailSw = q('[data-role="fx-trail"]');
    fxTrailSw.addEventListener('change', () => change({ fxTrail: fxTrailSw.checked }, false));
    const fxGlowSw = q('[data-role="fx-glow"]'), fxRippleSw = q('[data-role="fx-ripple"]');
    fxGlowSw.addEventListener('change', () => change({ fxGlow: fxGlowSw.checked }, false));
    fxRippleSw.addEventListener('change', () => change({ fxRipple: fxRippleSw.checked }, false));
    q('[data-role="fx-tints"]').addEventListener('click', (e) => { const b = e.target.closest('button[data-tint]'); if (b) change({ fxTint: b.dataset.tint }, false); });
    q('[data-role="fx-types"]').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-fx]');
      if (b) change({ fxType: b.dataset.fx, siteSnow: true }, false);
    });
    SNOW_SLIDERS.forEach((f) => {
      const row = el('<label class="lt-slider" data-key="' + f.key + '"><span>' + f.label + '</span><output></output>' +
        '<input type="range" min="' + f.min + '" max="' + f.max + '" step="1" /></label>');
      const range = row.querySelector('input');
      const out = row.querySelector('output');
      range.addEventListener('input', () => { out.textContent = range.value + f.suffix; change({ [f.key]: Number(range.value) }, false); });
      snowSlidersEl.appendChild(row);
    });
    siteSnowSw.addEventListener('change', () => change({ siteSnow: siteSnowSw.checked }, false));
    q('[data-role="snow-presets"]').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-snowpreset]');
      if (b) change({ ...SNOW_PRESETS[b.dataset.snowpreset], siteSnow: true }, false);
    });
    q('[data-role="snow-shapes"]').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-snowshape]');
      if (b) change({ snowShape: b.dataset.snowshape }, false);
    });
    const snowRow = el('<div class="lt-color" data-key="snowColor" data-custom="false">' +
      '<input type="color" class="lt-swatch" data-role="picker" aria-label="Цвет снега" />' +
      '<span class="lt-color-name">Цвет снега</span>' +
      '<span class="lt-color-right"><span class="lt-auto">авто</span>' +
      '<input type="text" class="lt-hex" data-role="hex" maxlength="7" spellcheck="false" aria-label="Цвет снега HEX" />' +
      '<button type="button" class="lt-clear" data-role="clear" title="Авто">×</button></span></div>');
    snowRow.querySelector('[data-role="picker"]').addEventListener('input', (e) => change({ snowColor: e.target.value }, false));
    snowRow.querySelector('[data-role="hex"]').addEventListener('change', (e) => {
      const v = T.sanitizeHex(e.target.value);
      if (v) change({ snowColor: v }, false); else sync(state, siteDark);
    });
    snowRow.querySelector('[data-role="clear"]').addEventListener('click', () => change({ snowColor: '' }, false));
    snowColorBox.appendChild(snowRow);

    function syncSnow() {
      siteSnowSw.checked = state.siteSnow;
      fxTrailSw.checked = state.fxTrail; fxGlowSw.checked = state.fxGlow; fxRippleSw.checked = state.fxRipple;
      q('[data-role="fx-tints"]').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tint === state.fxTint)));
      q('[data-role="fx-anim-note"]').hidden = state.animations !== false;
      q('[data-role="fx-types"]').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.fx === state.fxType)));
      GRADE.forEach((f) => { const row = gradeEl2.querySelector('[data-key="' + f.key + '"]'); row.querySelector('input').value = state[f.key]; row.querySelector('output').textContent = state[f.key] + f.suffix; });
      q('[data-role="fx-pals"]').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pal === state.fxPalette)));
      FX_SLIDERS.forEach((f) => { const row = fxSlidersEl.querySelector('[data-key="' + f.key + '"]'); row.querySelector('input').value = state[f.key]; row.querySelector('output').textContent = state[f.key] + f.suffix; });
      snowOptsEl.style.opacity = state.siteSnow ? '' : '.45';
      snowOptsEl.style.pointerEvents = state.siteSnow ? '' : 'none';
      SNOW_SLIDERS.forEach((f) => {
        const row = snowSlidersEl.querySelector('[data-key="' + f.key + '"]');
        row.querySelector('input').value = state[f.key];
        row.querySelector('output').textContent = state[f.key] + f.suffix;
      });
      q('[data-role="snow-shapes"]').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.snowshape === state.snowShape)));
      const autoVal = wrap.dataset.ui === 'light' ? '#8ca5d2' : '#eef2ff';
      const val = state.snowColor || autoVal;
      snowRow.dataset.custom = String(!!state.snowColor);
      snowRow.querySelector('[data-role="picker"]').value = val;
      snowRow.querySelector('[data-role="hex"]').value = val;
    }

    // ---- конфиги ----
    const cfgDrop = q('[data-role="cfg-drop"]');
    const cfgFile = q('[data-role="cfg-file"]');
    const cfgText = q('[data-role="cfg-text"]');
    const cfgStatus = q('[data-role="cfg-status"]');
    const cfgImages = q('[data-role="cfg-images"]');
    const cfgFarm = q('[data-role="cfg-farm"]');
    const cfgInfo = q('[data-role="cfg-info"]');
    const hasStore = typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local;

    function cfgSay(text, kind) {
      cfgStatus.textContent = text;
      cfgStatus.className = 'lt-note lt-status' + (kind ? ' ' + kind : '');
    }
    function applyConfigText(text, label) {
      const parsed = T.parseConfig(text);
      if (parsed.error) { cfgSay(parsed.error, 'err'); return; }
      let farmNote = '';
      if (parsed.farm) {
        const gd = globalThis.LostikGuard;
        if (gd && gd.verifyState(parsed.farm) && hasStore) {
          const clean = { ...parsed.farm }; delete clean._by; delete clean._at; delete clean.savedAt;
          chrome.storage.local.set({ lostikFarm: { ...clean, _by: 'import', _at: Date.now() }, lostikFarmBak: clean });
        } else { parsed.farm = null; farmNote = ' · ферма пропущена: нет верной подписи прогресса'; }
      }
      const res = T.applyConfig(state, parsed);
      emit(res.state);
      cfgSay('Конфиг применён' + (label ? ' (' + label + ')' : '') + ': ' + res.summary + farmNote, 'ok');
    }
    function readCfgFile(file) {
      if (!file) return;
      if (file.size > 40 * 1024 * 1024) { cfgSay('Файл слишком большой (больше 40 МБ).', 'err'); return; }
      cfgSay('Чтение файла…');
      const fr = new FileReader();
      fr.onerror = () => cfgSay('Не удалось прочитать файл.', 'err');
      fr.onload = () => applyConfigText(String(fr.result || ''), file.name);
      fr.readAsText(file);
    }
    cfgDrop.addEventListener('click', () => {
      if (typeof opts.openConfigPicker === 'function') opts.openConfigPicker();
      else cfgFile.click();
    });
    cfgDrop.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cfgDrop.click(); } });
    cfgFile.addEventListener('click', (e) => e.stopPropagation());
    cfgFile.addEventListener('change', () => { const f = cfgFile.files && cfgFile.files[0]; cfgFile.value = ''; readCfgFile(f); });
    cfgDrop.addEventListener('dragover', (e) => { e.preventDefault(); cfgDrop.classList.add('over'); });
    cfgDrop.addEventListener('dragleave', () => cfgDrop.classList.remove('over'));
    cfgDrop.addEventListener('drop', (e) => {
      e.preventDefault(); cfgDrop.classList.remove('over');
      readCfgFile(e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]);
    });
    q('[data-role="cfg-apply"]').addEventListener('click', () => {
      if (!cfgText.value.trim()) { cfgSay('Вставьте текст конфига в поле выше.', 'err'); return; }
      applyConfigText(cfgText.value, 'из текста');
    });

    function buildCurrentConfig(cb) {
      const build = (farm) => {
        const cfg = T.buildConfig(state, { images: cfgImages.checked, farm });
        cb(JSON.stringify(cfg, null, 2));
      };
      if (cfgFarm.checked && hasStore) chrome.storage.local.get('lostikFarm', (d) => { const fm = d && d.lostikFarm ? { ...d.lostikFarm } : null; if (fm) { delete fm._by; delete fm._at; delete fm.savedAt; } build(fm); });
      else build(null);
    }
    function updateInfo() {
      buildCurrentConfig((txt) => {
        const kb = Math.max(1, Math.round(txt.length / 1024));
        cfgInfo.textContent = 'Размер файла: ~' + (kb > 1024 ? (kb / 1024).toFixed(1) + ' МБ' : kb + ' КБ');
      });
    }
    cfgImages.addEventListener('change', updateInfo);
    cfgFarm.addEventListener('change', updateInfo);
    function downloadText(name, txt) {
      const url = URL.createObjectURL(new Blob([txt], { type: 'application/json' }));
      const a = document.createElement('a');
      a.href = url; a.download = name; a.style.display = 'none';
      wrap.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    }
    const stamp = () => { const d = new Date(); const p = (n) => String(n).padStart(2, '0'); return d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '-' + p(d.getHours()) + p(d.getMinutes()); };
    q('[data-role="cfg-export"]').addEventListener('click', () => {
      buildCurrentConfig((txt) => {
        const name = 'lostik-config-' + stamp() + '.json';
        downloadText(name, txt);
        cfgSay('Конфиг сохранён: ' + name, 'ok');
      });
    });
    q('[data-role="cfg-copy"]').addEventListener('click', () => {
      buildCurrentConfig((txt) => {
        const done = (ok) => cfgSay(ok ? 'Конфиг скопирован в буфер обмена.' : 'Не удалось скопировать — скачайте файл.', ok ? 'ok' : 'err');
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(() => done(true), () => done(false));
        else done(false);
      });
    });
    const cfgReset = q('[data-role="cfg-reset"]');
    let cfgResetArmed = 0;
    cfgReset.addEventListener('click', () => {
      const t = Date.now();
      if (t - cfgResetArmed > 4000) {
        cfgResetArmed = t; cfgReset.textContent = 'Нажмите ещё раз — сбросить всё';
        setTimeout(() => { cfgReset.textContent = 'Сбросить все настройки'; }, 4000);
        return;
      }
      cfgResetArmed = 0; cfgReset.textContent = 'Сбросить все настройки';
      emit(T.normalize(T.DEFAULTS));
      cfgSay('Все настройки сброшены к исходным.', 'ok');
    });
    updateInfo();

    // ---- мои конфиги (список в расширении) ----
    const CFG_KEY = 'lostikConfigs';
    const CFG_MAX = 30;
    const cfgName = q('[data-role="cfg-name"]');
    const cfgSaveImg = q('[data-role="cfg-save-images"]');
    const cfgList = q('[data-role="cfg-list"]');

    let savedCfgs = [];
    const base = () => { const d = Object.assign({}, T.DEFAULTS); ['customPets', 'bgImage', 'panelImage', 'animations'].forEach((k) => delete d[k]); return d; };
    const mk = (id, name, desc, o) => ({ id: '__std_' + id, name, desc, at: 0, builtin: true, theme: Object.assign(base(), o) });
    const STD_LIST = [
      mk('base', 'Стандартный', 'Мягкий чёрный, розовый акцент, снег, 2 питомца', {}),
      mk('ocean', 'Океан', 'Тёмно-синий, холодный голубой, крупные снежинки, утка', { preset: 'custom', mode: 'dark', bg: '#0e1620', ink: '#e6eef9', accent: '#7fb2ee', softness: 28, accentStrength: 60, panelBg: '#101b29', panelAccent: '#7fb2ee', snowShape: 'flake', snowDensity: 55, snowSize: 6, snowColor: '#cfe4ff', petType: 'duck', petCount: 2 }),
      mk('forest', 'Лес', 'Тёмно-зелёный, мятный акцент, лёгкий снег, слайм', { preset: 'custom', mode: 'dark', bg: '#121a15', ink: '#e4efe7', accent: '#8fd0a5', softness: 30, accentStrength: 55, panelBg: '#111a14', panelAccent: '#8fd0a5', snowShape: 'dot', snowDensity: 22, snowSpeed: 3, petType: 'slime', petCount: 2 }),
      mk('sakura', 'Сакура', 'Тёмная слива, нежно-розовый, мягкий снегопад, неко', { preset: 'custom', mode: 'dark', bg: '#1c1419', ink: '#f4e6ee', accent: '#f0a3c8', softness: 30, accentStrength: 65, panelBg: '#1e151b', panelAccent: '#f0a3c8', snowShape: 'mix', snowDensity: 45, snowColor: '#ffd3e6', petType: 'neko', petCount: 2 }),
      mk('coffee', 'Кофейня', 'Тёплая сепия, янтарный акцент, почти без снега, кот', { preset: 'custom', mode: 'dark', bg: '#1d1814', ink: '#f1e5d3', accent: '#e0b070', softness: 35, accentStrength: 55, panelBg: '#201a15', panelAccent: '#e0b070', snowDensity: 10, snowSpeed: 2, petType: 'cat', petCount: 1 }),
      mk('amoled', 'Чёрный AMOLED', 'Чистый чёрный, белый текст, максимальный контраст, без снега', { preset: 'custom', mode: 'dark', bg: '#000000', ink: '#ffffff', accent: '#cfcfcf', softness: 0, accentStrength: 40, panelBg: '#000000', panelAccent: '#d9d9d9', panelContrast: 95, siteSnow: false, panelSnow: false, panelParallax: false, petType: 'ghost', petCount: 1 }),
      mk('paper', 'Бумажный день', 'Светлая бумага, тёмный текст, винный акцент, без снега', { preset: 'paper', mode: 'light', bg: '#faf8f5', ink: '#211d1b', accent: '#8c5568', softness: 20, accentStrength: 50, panelBg: '', panelAccent: '', panelContrast: 80, siteSnow: false, panelSnow: false, petType: 'dog', petCount: 2 }),
      mk('mist', 'Утренний туман', 'Светло-серо-синий, синий акцент, редкий снег', { preset: 'mist', mode: 'light', bg: '#eff2f6', ink: '#18202c', accent: '#3f64a0', softness: 20, accentStrength: 60, panelContrast: 80, snowDensity: 25, snowColor: '#8fa6c9', petType: 'cat', petCount: 2 }),
      mk('sage', 'Шалфей', 'Светло-зелёный, спокойный зелёный акцент, мягкий снег', { preset: 'sage', mode: 'light', bg: '#f3f5f0', ink: '#1f2a21', accent: '#3f7a52', softness: 20, accentStrength: 55, panelContrast: 80, snowDensity: 20, snowColor: '#9ab8a2', petType: 'slime', petCount: 2 })
    ];
    const allCfgs = () => STD_LIST.concat(savedCfgs);
    const cleanCfgName = (v) => String(v || '').replace(/[<>&"'`\\\/]/g, '').replace(/\s+/g, ' ').trim().slice(0, 32);
    const fmtDate = (t) => { const d = new Date(t); const p = (n) => String(n).padStart(2, '0'); return p(d.getDate()) + '.' + p(d.getMonth() + 1) + '.' + d.getFullYear() + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()); };
    function readSaved(cb) {
      if (!hasStore) { cb([]); return; }
      chrome.storage.local.get(CFG_KEY, (d) => {
        const list = d && Array.isArray(d[CFG_KEY]) ? d[CFG_KEY] : [];
        cb(list.filter((x) => x && typeof x.id === 'string' && x.theme && typeof x.theme === 'object').slice(0, CFG_MAX));
      });
    }
    function writeSaved() { if (hasStore) chrome.storage.local.set({ [CFG_KEY]: savedCfgs }); }
    function cfgRow(it) {
      const n = Object.keys(it.theme).length;
      const row = el('<div class="lt-cfg" data-id="' + it.id + '"><div class="lt-cfg-main"><b></b><span></span></div>' +
        '<div class="lt-cfg-acts"><button type="button" class="lt-btn" data-act="apply">Применить</button>' +
        '<button type="button" class="lt-btn" data-act="export" title="Скачать как файл">Экспорт</button>' +
        '<button type="button" class="lt-link" data-act="del" title="Удалить">✕</button></div></div>');
      const nm = row.querySelector('b');
      if (it.builtin) {
        const dots = el('<span class="lt-cfg-dots"><i></i><i></i><i></i></span>');
        const cols = [it.theme.bg, it.theme.ink, it.theme.accent];
        dots.querySelectorAll('i').forEach((d, k) => { d.style.background = cols[k]; });
        nm.appendChild(dots);
      }
      nm.appendChild(document.createTextNode(it.name));
      row.querySelector('.lt-cfg-main > span').textContent = it.builtin ? it.desc : fmtDate(it.at) + ' · ' + n + ' парам.' + (it.images ? ' · с картинками' : '');
      if (it.builtin) row.querySelector('[data-act="del"]').remove();
      return row;
    }
    const stdList = q('[data-role="std-list"]');
    function renderStd() { stdList.textContent = ''; STD_LIST.forEach((it) => stdList.appendChild(cfgRow(it))); }
    function renderSaved() {
      cfgList.textContent = '';
      if (!savedCfgs.length) cfgList.appendChild(el('<div class="lt-cfg-empty">Пока пусто. Настройте тему, питомцев и панель, введите название и нажмите «Сохранить».</div>'));
      savedCfgs.forEach((it) => cfgList.appendChild(cfgRow(it)));
    }
    function loadSaved() { readSaved((l) => { savedCfgs = l; renderSaved(); }); }
    renderStd(); renderSaved();

    // ---- приветствие и быстрая настройка при первом открытии ----
    const WEL_KEY = 'lostikWelcomed';
    function showWelcome() {
      if (wrap.querySelector('.lt-welcome')) return;
      const ov = el('<div class="lt-welcome" role="dialog" aria-label="Быстрая настройка"><div class="lt-welcome-box">' +
        '<h2>Привет! Это lostik</h2>' +
        '<p>Давайте быстро подберём внешний вид сайта. Выберите тему: она применится сразу, и всё можно будет поменять в панели позже.</p>' +
        '<div class="lt-welcome-themes" data-w="themes"></div>' +
        '<div class="lt-welcome-opts">' +
        '<label class="lt-check"><input type="checkbox" data-w="snow" /> снег и эффекты на сайте</label>' +
        '<label class="lt-check"><input type="checkbox" data-w="pets" /> питомцы внизу страницы</label>' +
        '<label class="lt-check"><input type="checkbox" data-w="lite" /> слабый компьютер: отключить анимации</label></div>' +
        '<div class="lt-welcome-act"><button type="button" class="lt-btn" data-w="skip">Пропустить</button><button type="button" class="lt-btn primary" data-w="done">Готово</button></div>' +
        '</div></div>');
      const grid = ov.querySelector('[data-w="themes"]');
      let picked = '';
      STD_LIST.forEach((it) => {
        const b = el('<button type="button" class="lt-wtheme"><span class="lt-cfg-dots"><i></i><i></i><i></i></span><b></b></button>');
        const cols = [it.theme.bg, it.theme.ink, it.theme.accent];
        b.querySelectorAll('i').forEach((d, k) => { d.style.background = cols[k]; });
        b.querySelector('b').textContent = it.name;
        b.addEventListener('click', () => {
          picked = it.id; grid.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
          const res = T.applyConfig(state, { theme: it.theme }); emit(res.state);
        });
        grid.appendChild(b);
      });
      const cSnow = ov.querySelector('[data-w="snow"]'), cPets = ov.querySelector('[data-w="pets"]'), cLite = ov.querySelector('[data-w="lite"]');
      cSnow.checked = state.siteSnow; cPets.checked = state.petsEnabled; cLite.checked = state.animations === false;
      cSnow.addEventListener('change', () => change({ siteSnow: cSnow.checked }, false));
      cPets.addEventListener('change', () => change({ petsEnabled: cPets.checked }, false));
      cLite.addEventListener('change', () => change({ animations: !cLite.checked }, false));
      const close = () => { ov.remove(); if (hasStore) chrome.storage.local.set({ [WEL_KEY]: 1 }); };
      ov.querySelector('[data-w="skip"]').addEventListener('click', close);
      ov.querySelector('[data-w="done"]').addEventListener('click', close);
      wrap.appendChild(ov);
    }
    if (hasStore) chrome.storage.local.get(WEL_KEY, (d) => { if (!(d && d[WEL_KEY])) showWelcome(); });
    q('[data-role="cfg-save"]').addEventListener('click', () => {
      if (!hasStore) { cfgSay('Хранилище расширения недоступно.', 'err'); return; }
      readSaved((l) => {
        savedCfgs = l;
        if (savedCfgs.length >= CFG_MAX) { cfgSay('Максимум ' + CFG_MAX + ' конфигов — удалите лишние.', 'err'); return; }
        let name = cleanCfgName(cfgName.value) || ('Конфиг ' + (savedCfgs.length + 1));
        const exists = savedCfgs.find((x) => x.name.toLowerCase() === name.toLowerCase());
        const cfg = T.buildConfig(state, { images: cfgSaveImg.checked });
        const item = { id: exists ? exists.id : 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name, at: Date.now(), images: cfgSaveImg.checked, theme: cfg.theme };
        if (exists) savedCfgs[savedCfgs.indexOf(exists)] = item; else savedCfgs.unshift(item);
        writeSaved(); renderSaved(); cfgName.value = '';
        cfgSay((exists ? 'Конфиг «' + name + '» обновлён.' : 'Конфиг «' + name + '» сохранён.'), 'ok');
      });
    });
    cfgName.addEventListener('keydown', (e) => { if (e.key === 'Enter') q('[data-role="cfg-save"]').click(); });
    const onCfgClick = (e) => {
      const btn = e.target.closest('button[data-act]'); if (!btn) return;
      const row = btn.closest('.lt-cfg'); const it = allCfgs().find((x) => x.id === row.dataset.id); if (!it) return;
      const act = btn.dataset.act;
      if (act === 'apply') {
        const res = T.applyConfig(state, { theme: it.theme });
        emit(res.state);
        cfgSay('Применён конфиг «' + it.name + '».', 'ok');
      } else if (act === 'export') {
        const out = { app: 'lostik', kind: 'config', format: 1, name: it.name, exportedAt: new Date().toISOString(), theme: it.theme };
        const fname = 'lostik-' + (it.name.replace(/[^\wа-яё-]+/gi, '_').slice(0, 24) || 'config') + '.json';
        downloadText(fname, JSON.stringify(out, null, 2));
        cfgSay('Конфиг «' + it.name + '» скачан: ' + fname, 'ok');
      } else if (act === 'del') {
        if (btn.dataset.armed !== '1') {
          btn.dataset.armed = '1'; btn.textContent = 'Точно?';
          setTimeout(() => { if (btn.isConnected) { btn.dataset.armed = ''; btn.textContent = '✕'; } }, 3000);
          return;
        }
        savedCfgs = savedCfgs.filter((x) => x.id !== it.id);
        writeSaved(); renderSaved();
        cfgSay('Конфиг «' + it.name + '» удалён.', 'ok');
      }
    };
    cfgList.addEventListener('click', onCfgClick);
    stdList.addEventListener('click', onCfgClick);
    if (hasStore && chrome.storage.onChanged) {
      chrome.storage.onChanged.addListener((ch, area) => { if (area === 'local' && ch[CFG_KEY]) loadSaved(); });
    }
    loadSaved();

    // ---- параллакс панели ----
    const animSw = q('[data-role="anim-on"]');
    animSw.addEventListener('change', () => change({ animations: animSw.checked }, false));
    const parSw = q('[data-role="panel-parallax"]');
    const parBox = q('[data-role="parallax-sliders"]');
    const parRow = el('<label class="lt-slider" data-key="panelParallaxPower"><span>Сила эффекта</span><output></output>' +
      '<input type="range" min="5" max="100" step="1" /></label>');
    parRow.querySelector('input').addEventListener('input', (e) => { parRow.querySelector('output').textContent = e.target.value + '%'; change({ panelParallaxPower: Number(e.target.value) }, false); });
    parBox.appendChild(parRow);
    parSw.addEventListener('change', () => change({ panelParallax: parSw.checked }, false));
    const parReduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const parCur = { x: 0, y: 0 }, parTgt = { x: 0, y: 0 };
    let parRaf = 0;
    let parRc = null, sliderDrag = false;
    function parOn() { return !!state.panelParallax && state.animations !== false && !parReduce && !sliderDrag; }
    function parApply() {
      const on = parOn();
      wrap.dataset.par = on ? 'on' : 'off';
      const amp = on ? (state.panelParallaxPower / 100) * 38 : 0;
      const pad = 16 + amp + state.panelImageBlur;
      pBgImg.style.inset = '-' + Math.round(pad) + 'px';
      pBgImg.style.transform = amp ? 'translate3d(' + (-parCur.x * amp).toFixed(1) + 'px,' + (-parCur.y * amp).toFixed(1) + 'px,0)' : '';
      const snowC = wrap.querySelector('.lt-snow');
      if (snowC) snowC.style.transform = amp ? 'translate3d(' + (parCur.x * amp * 0.55).toFixed(1) + 'px,' + (parCur.y * amp * 0.55).toFixed(1) + 'px,0)' : '';
      const nav = wrap.querySelector('.lt-nav');
      if (nav) nav.style.transform = amp ? 'translate3d(' + (parCur.x * amp * 0.08).toFixed(2) + 'px,' + (parCur.y * amp * 0.08).toFixed(2) + 'px,0)' : '';
    }
    function parStep() {
      parRaf = 0;
      parCur.x += (parTgt.x - parCur.x) * 0.12; parCur.y += (parTgt.y - parCur.y) * 0.12;
      parApply();
      if (Math.abs(parTgt.x - parCur.x) > 0.003 || Math.abs(parTgt.y - parCur.y) > 0.003) parRaf = requestAnimationFrame(parStep);
    }
    function parKick() { if (!parRaf) parRaf = requestAnimationFrame(parStep); }
    wrap.addEventListener('pointermove', (e) => {
      if (!parOn()) return;
      const rc = parRc || (parRc = wrap.getBoundingClientRect());
      parTgt.x = Math.max(-1, Math.min(1, ((e.clientX - rc.left) / rc.width - 0.5) * 2));
      parTgt.y = Math.max(-1, Math.min(1, ((e.clientY - rc.top) / rc.height - 0.5) * 2));
      parKick();
    }, { passive: true });
    wrap.addEventListener('pointerleave', () => { parTgt.x = 0; parTgt.y = 0; parKick(); });
    wrap.addEventListener('pointerenter', () => { parRc = null; });
    window.addEventListener('resize', () => { parRc = null; });
    // пока тянут ползунок, всё «декоративное» замирает — вся мощность уходит на сам ползунок
    function dragState(on) {
      if (sliderDrag === on) return;
      sliderDrag = on; wrap.dataset.drag = on ? '1' : '';
      if (on) { parTgt.x = parTgt.y = 0; parApply(); }
      freezeSnow(on);
      window.dispatchEvent(new CustomEvent('lostik-drag', { detail: on }));
    }
    wrap.addEventListener('pointerdown', (e) => { if (e.target && e.target.type === 'range') dragState(true); }, true);
    ['pointerup', 'pointercancel', 'blur'].forEach((n) => window.addEventListener(n, () => dragState(false), true));
    function syncParallax() {
      parSw.checked = state.panelParallax;
      parRow.querySelector('input').value = state.panelParallaxPower;
      parRow.querySelector('output').textContent = state.panelParallaxPower + '%';
      parRow.style.opacity = state.panelParallax ? '' : '.45';
      if (!parOn()) { parCur.x = parCur.y = parTgt.x = parTgt.y = 0; }
      parApply();
    }

    function sync(nextState, currentSiteDark) {
      state = T.normalize(nextState);
      if (typeof currentSiteDark === 'boolean') siteDark = currentSiteDark;
      const p = T.computePalette(state, siteDark);
      wrap.dataset.ui = p.mode;
      wrap.dataset.anim = state.animations === false ? 'off' : 'on';
      animSw.checked = state.animations !== false;

      enabled.checked = state.enabled;
      customChip.textContent = state.preset === 'custom' ? 'своя' : '';
      presets.querySelectorAll('.lt-preset').forEach((b) => {
        b.setAttribute('aria-pressed', String(b.dataset.preset === state.preset));
      });
      modes.querySelectorAll('button').forEach((b) => {
        b.setAttribute('aria-pressed', String(b.dataset.mode === state.mode));
      });

      const derived = p.colors;
      const mainValues = { bg: derived.bg, ink: derived.ink, accent: derived.accent };
      MAIN_COLORS.forEach((f) => {
        const row = mainColors.querySelector(`[data-key="${f.key}"]`);
        const val = mainValues[f.key];
        row.querySelector('[data-role="picker"]').value = val;
        row.querySelector('[data-role="hex"]').value = val;
      });
      T.ADVANCED_FIELDS.forEach((f) => {
        const row = advColors.querySelector(`[data-key="${f.key}"]`);
        const override = state.advanced[f.key] || null;
        const val = override || derived[f.key] || p.vars['--color-' + f.key];
        row.dataset.custom = String(!!override);
        row.querySelector('.lt-auto').style.display = override ? 'none' : '';
        const picker = row.querySelector('[data-role="picker"]');
        const hex = row.querySelector('[data-role="hex"]');
        picker.value = T.sanitizeHex(val) || '#888888';
        hex.value = picker.value;
      });
      SLIDERS.forEach((f) => {
        const row = sliders.querySelector(`[data-key="${f.key}"]`);
        row.querySelector('input').value = state[f.key];
        row.querySelector('output').textContent = state[f.key] + f.suffix;
      });
      petsEnabled.checked = state.petsEnabled;
      petsOpts.hidden = !state.petsEnabled;
      petTypes.querySelectorAll('button').forEach((b) => {
        b.setAttribute('aria-pressed', String(b.dataset.pettype === state.petType));
      });
      PET_SLIDERS.forEach((f) => {
        const row = petsSliders.querySelector(`[data-key="${f.key}"]`);
        row.querySelector('input').value = state[f.key];
        row.querySelector('output').textContent = state[f.key] + f.suffix;
      });
      showFab.checked = state.showFab;
      const hasBg = !!state.bgImage;
      bgPreview.style.backgroundImage = hasBg ? `url("${state.bgImage.replace(/"/g, '\\"')}")` : '';
      bgPreview.classList.toggle('has-image', hasBg);
      bgControls.hidden = !hasBg;
      bgClear.style.display = hasBg ? '' : 'none';
      bgDim.value = String(state.bgImageDim);
      bgDim.parentElement.querySelector('output').textContent = state.bgImageDim + '%';
      bgBlur.value = String(state.bgImageBlur);
      bgBlur.parentElement.querySelector('output').textContent = state.bgImageBlur + 'px';
      bgModes.querySelectorAll('button').forEach((b) => {
        b.setAttribute('aria-pressed', String(b.dataset.bgmode === state.bgImageMode));
      });
      syncCustom();
      syncExtra();
      syncSnow();
      syncParallax();
      if (typeof updateInfo === 'function' && activeTab === 'config') updateInfo();
      wrap.style.opacity = state.enabled ? '1' : '.72';
      refreshSnowCol();
    }


    // ---- медленный снегопад внутри панели ----
    const canvas = wrap.querySelector('.lt-snow');
    const cx = canvas.getContext('2d');
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let flakes = [], W = 0, H = 0, raf = 0, last = 0, running = false;
    function resize() {
      const r = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(1, r.width); H = Math.max(1, r.height);
      canvas.width = W * dpr; canvas.height = H * dpr;
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(70, Math.max(24, W * H / 7000)));
      while (flakes.length < n) flakes.push(newFlake(true));
      flakes.length = n;
    }
    function newFlake(anywhere) {
      const z = Math.random();
      return { x: Math.random() * W, y: anywhere ? Math.random() * H : -6, r: .6 + z * 1.9,
        v: 6 + z * 16, ph: Math.random() * 6.28, sw: 4 + Math.random() * 10, a: .25 + z * .55 };
    }
    let snowCol = '236,232,240', frozen = false;
    function refreshSnowCol() { snowCol = getComputedStyle(wrap).getPropertyValue('--p-snow').trim() || '236,232,240'; }
    function freezeSnow(on) { frozen = on; if (!on && running && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
    function frame(t) {
      if (!running || frozen) { raf = 0; return; }
      const dt = Math.min(.05, (t - last) / 1000 || .016); last = t;
      const col = snowCol;
      cx.clearRect(0, 0, W, H);
      for (const f of flakes) {
        f.y += f.v * dt; f.ph += dt * .8;
        const x = f.x + Math.sin(f.ph) * f.sw;
        if (f.y > H + 6) Object.assign(f, newFlake(false), { x: Math.random() * W });
        cx.beginPath(); cx.fillStyle = `rgba(${col},${f.a})`;
        cx.arc(x, f.y, f.r, 0, 6.283); cx.fill();
      }
      raf = requestAnimationFrame(frame);
    }
    let wantActive = opts.autoSnow !== false;
    function setActive(on) {
      wantActive = on;
      runSnow(on && state.panelSnow && state.animations !== false);
      if (farmCtl && activeTab === 'game') { if (on) farmCtl.start(); else farmCtl.stop(); }
    }
    function runSnow(on) {
      if (reduce) on = false;
      if (on === running) return;
      running = on;
      cancelAnimationFrame(raf);
      if (on) { resize(); refreshSnowCol(); last = performance.now(); if (!frozen) raf = requestAnimationFrame(frame); }
      else cx.clearRect(0, 0, W, H);
    }
    function applySize() { const ww = wrap.getBoundingClientRect().width; wrap.dataset.size = ww < 620 ? 's' : ww < 900 ? 'l' : 'xl'; }
    if (window.ResizeObserver) new ResizeObserver(() => { applySize(); if (running) resize(); }).observe(wrap);
    applySize();
    runSnow(wantActive && state.panelSnow && state.animations !== false);

    sync(state, siteDark);
    return { sync, element: wrap, setActive };
  }

  globalThis.LostikUI = { create };
})();
