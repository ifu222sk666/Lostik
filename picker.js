/* Lostik — Темы: отдельное окно выбора фонового изображения.
   Обычное popup-окно расширения закрывается при открытии системного диалога файла,
   поэтому выбор картинки вынесен в полноценное окно. */
(() => {
  'use strict';

  const T = globalThis.LostikThemes;
  const drop = document.getElementById('drop');
  const status = document.getElementById('status');
  const pick = document.getElementById('pick');
  const fileInput = document.getElementById('file');

  const modeParam = new URLSearchParams(location.search).get('mode');
  const petsMode = modeParam === 'pets';
  const panelMode = modeParam === 'panel';
  const configMode = modeParam === 'config';
  let busy = false;
  if (panelMode) {
    document.getElementById('title').textContent = 'Фон панели';
    document.title = 'Фон панели — Lostik';
  }
  if (configMode) {
    document.getElementById('title').textContent = 'Конфиг Lostik';
    status.textContent = 'Выберите файл конфига (.json) или перетащите его сюда';
    document.title = 'Конфиг — Lostik';
    fileInput.accept = '.json,.lostik,application/json,text/plain';
    fileInput.multiple = false;
  }
  if (petsMode) {
    document.getElementById('title').textContent = 'Свои питомцы';
    status.textContent = 'Выберите фото или перетащите их сюда (до 12)';
    document.title = 'Питомцы — Lostik';
  }

  pick.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', () => {
    const files = Array.from(fileInput.files || []);
    fileInput.value = '';
    if (configMode) handleConfig(files[0]); else if (petsMode) handlePets(files); else handle(files[0]);
  });

  drop.addEventListener('dragover', (e) => {
    e.preventDefault();
    drop.classList.add('over');
  });
  drop.addEventListener('dragleave', () => drop.classList.remove('over'));
  drop.addEventListener('drop', (e) => {
    e.preventDefault();
    drop.classList.remove('over');
    const files = Array.from((e.dataTransfer && e.dataTransfer.files) || []);
    if (configMode) handleConfig(files[0]); else if (petsMode) handlePets(files); else handle(files[0]);
  });

  document.addEventListener('paste', (e) => {
    const items = e.clipboardData && e.clipboardData.items;
    if (!items) return;
    for (const item of items) {
      if (item.type && item.type.startsWith('image/')) {
        if (petsMode) handlePets([item.getAsFile()]); else handle(item.getAsFile());
        return;
      }
    }
  });

  async function handleConfig(file) {
    if (busy || !file) return;
    if (file.size > 40 * 1024 * 1024) { status.textContent = 'Файл слишком большой (больше 40 МБ).'; return; }
    busy = true;
    status.textContent = 'Чтение конфига...';
    try {
      const text = await file.text();
      const parsed = T.parseConfig(text);
      if (parsed.error) { status.textContent = parsed.error; busy = false; return; }
      const data = await new Promise((resolve) => chrome.storage.local.get(T.STORAGE_KEY, resolve));
      let farmNote = '';
      const gd = globalThis.LostikGuard;
      const toSave0 = {};
      if (parsed.farm) {
        if (gd && gd.verifyState(parsed.farm)) {
          const clean = { ...parsed.farm }; delete clean._by; delete clean._at; delete clean.savedAt;
          toSave0.lostikFarm = { ...clean, _by: 'import', _at: Date.now() }; toSave0.lostikFarmBak = clean;
        } else { parsed.farm = null; farmNote = ' (ферма пропущена: нет верной подписи)'; }
      }
      const res = T.applyConfig(T.migrateLegacy(data), parsed);
      const toSave = { [T.STORAGE_KEY]: res.state, ...toSave0 };
      await new Promise((resolve, reject) => {
        chrome.storage.local.set(toSave, () => {
          if (chrome.runtime.lastError) reject(new Error(chrome.runtime.lastError.message)); else resolve();
        });
      });
      status.textContent = 'Конфиг применён: ' + res.summary + farmNote + '. Окно закроется…';
      setTimeout(() => window.close(), 700);
    } catch (err) {
      status.textContent = 'Не удалось применить: ' + (err && err.message ? err.message : 'ошибка');
      busy = false;
    }
  }

  async function handlePets(files) {
    if (busy) return;
    const list = files.filter((f) => f && f.type && f.type.startsWith('image/'));
    if (!list.length) { status.textContent = 'Нужны файлы изображений.'; return; }
    busy = true;
    status.textContent = 'Загрузка...';
    try {
      const data = await new Promise((resolve) => chrome.storage.local.get(T.STORAGE_KEY, resolve));
      const cur = T.normalize(T.migrateLegacy(data));
      const room = 12 - cur.customPets.length;
      if (room <= 0) { status.textContent = 'Уже 12 питомцев — удалите лишних в панели.'; busy = false; return; }
      const added = [];
      for (const f of list.slice(0, room)) {
        const src = await T.readPetImage(f);
        if (src) added.push({ id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
          name: (f.name || '').replace(/\.[^.]+$/, '').slice(0, 40), src, anim: '' });
      }
      if (!added.length) { status.textContent = 'Не удалось прочитать изображения.'; busy = false; return; }
      const next = T.normalize({ ...cur, customPets: cur.customPets.concat(added),
        petSource: cur.petSource === 'builtin' ? 'both' : cur.petSource, petsEnabled: true });
      await new Promise((resolve, reject) => {
        chrome.storage.local.set({ [T.STORAGE_KEY]: next }, () => {
          if (chrome.runtime.lastError) reject(new Error(chrome.runtime.lastError.message)); else resolve();
        });
      });
      status.textContent = 'Добавлено: ' + added.length + '. Окно закроется…';
      setTimeout(() => window.close(), 450);
    } catch (err) {
      status.textContent = 'Не удалось сохранить: ' + (err && err.message ? err.message : 'ошибка хранилища');
      busy = false;
    }
  }

  async function handle(file) {
    if (busy || !file) return;
    if (!file.type || !file.type.startsWith('image/')) {
      status.textContent = 'Нужен файл изображения.';
      return;
    }
    busy = true;
    status.textContent = 'Загрузка...';
    const dataUrl = await T.readImageAsDataUrl(file, panelMode ? 1400 : 1920, panelMode ? 0.82 : 0.86);
    if (!dataUrl) {
      status.textContent = 'Не удалось прочитать изображение. Попробуйте другой файл.';
      busy = false;
      return;
    }
    try {
      const data = await new Promise((resolve) => chrome.storage.local.get(T.STORAGE_KEY, resolve));
      const next = T.normalize({ ...T.migrateLegacy(data), [panelMode ? 'panelImage' : 'bgImage']: dataUrl });
      await new Promise((resolve, reject) => {
        chrome.storage.local.set({ [T.STORAGE_KEY]: next }, () => {
          if (chrome.runtime.lastError) reject(new Error(chrome.runtime.lastError.message));
          else resolve();
        });
      });
      const kb = Math.round((dataUrl.length * 0.75) / 1024);
      status.textContent = `Готово (${kb} КБ). Окно закроется…`;
      setTimeout(() => window.close(), 450);
    } catch (err) {
      status.textContent = 'Не удалось сохранить: ' + (err && err.message ? err.message : 'ошибка хранилища');
      busy = false;
    }
  }
})();
