/* Lostik — Темы: всплывающая панель расширения. */
(() => {
  'use strict';

  const T = globalThis.LostikThemes;
  const UI = globalThis.LostikUI;
  const root = document.getElementById('panel');

  let siteDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  let state = T.normalize(T.DEFAULTS);

  const ui = UI.create(root, {
    allowFabToggle: true,
    onChange: (next) => {
      state = T.normalize(next);
      ui.sync(state, siteDark);
      chrome.storage.local.set({ [T.STORAGE_KEY]: state });
    },
    openPetPicker: () => {
      if (!chrome.windows || !chrome.windows.create) return;
      chrome.windows.create({
        url: chrome.runtime.getURL('src/picker/picker.html?mode=pets'),
        type: 'popup', width: 360, height: 240, focused: true
      });
    },
    openConfigPicker: () => {
      if (!chrome.windows || !chrome.windows.create) return;
      chrome.windows.create({
        url: chrome.runtime.getURL('src/picker/picker.html?mode=config'),
        type: 'popup', width: 360, height: 240, focused: true
      });
    },
    openPanelPicker: () => {
      if (!chrome.windows || !chrome.windows.create) return;
      chrome.windows.create({
        url: chrome.runtime.getURL('src/picker/picker.html?mode=panel'),
        type: 'popup', width: 340, height: 210, focused: true
      });
    },
    openBgPicker: () => {
      if (!chrome.windows || !chrome.windows.create) return;
      chrome.windows.create({
        url: chrome.runtime.getURL('src/picker/picker.html'),
        type: 'popup',
        width: 340,
        height: 210,
        focused: true
      });
    }
  });

  // Узнаём текущую тему сайта (нужно для режима «Сайт»)
  if (chrome.tabs && chrome.tabs.query) {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tab = tabs && tabs[0];
      if (!tab || !tab.id) return;
      chrome.tabs.sendMessage(tab.id, { type: 'lostik:getContext' }, (res) => {
        if (chrome.runtime.lastError) return;
        if (res && typeof res.siteDark === 'boolean') {
          siteDark = res.siteDark;
          ui.sync(state, siteDark);
        }
      });
    });
  }

  chrome.storage.local.get(null, (data) => {
    state = T.migrateLegacy(data);
    if (!(T.STORAGE_KEY in data)) {
      chrome.storage.local.set({ [T.STORAGE_KEY]: state });
    }
    ui.sync(state, siteDark);
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && T.STORAGE_KEY in changes) {
      state = T.normalize(changes[T.STORAGE_KEY].newValue);
      ui.sync(state, siteDark);
    }
  });
})();
