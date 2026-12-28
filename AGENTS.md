# Lostik

Расширение для Chrome/Chromium и Firefox (Manifest V3), кастомизирующее lostik.net и поддомены.

## Структура

- `manifest.json` — общий манифест для Chrome и Firefox (`browser_specific_settings.gecko`).
- `icons/` — иконки 16/32/48/128 px.
- `src/shared/` — общие скрипты: `palette.js`, `guard.js`, `player.js`, `farm.js`, `casino.js`, `arcade.js`, `panel-ui.js`.
- `src/content/` — контент-скрипты и стили для сайта: `content.js`, `content.css`, `pets.js`, `snow.js`, `lens.js`, `dark.css` (legacy).
- `src/popup/` — всплывающая панель (`popup.html`, `popup.js`).
- `src/picker/` — окно выбора файлов (`picker.html`, `picker.js`).
- `src/game/` — отдельная страница фермы (`game.html`, `game.css`, `game.js`).
- `README.md` — инструкция для пользователя и история версий.

## Разработка и проверка

- Chrome/Chromium: `chrome://extensions/` → «Загрузить распакованное расширение» → корень проекта.
- Firefox: `about:debugging#/runtime/this-firefox` → «Загрузить временное дополнение…» → `manifest.json`.
- Проверка манифеста и путей: `node -e "JSON.parse(require('fs').readFileSync('manifest.json'))"` и `git grep` по ссылкам на файлы.
- Сборка: `bash scripts/build.sh` → `dist/lostik-chrome-<version>.zip`, `dist/lostik-firefox-<version>-unsigned.xpi`, `dist/firefox-source/`, `dist/chrome-source/`.
- Уникальный Firefox ID для форка/подписи: `GECKO_ID=... bash scripts/build.sh` или repository variable `GECKO_ID` в Actions (иначе берётся `browser_specific_settings.gecko.id` из `manifest.json`).
- Линт Firefox-пакета: `npx web-ext lint --source-dir dist/firefox-source`.
- CI: `.github/workflows/build.yml` собирает пакеты на push/PR, подписывает Firefox XPI через AMO на `workflow_dispatch` и тегах `v*` (секреты `AMO_API_KEY`, `AMO_API_SECRET`) и прикрепляет подписанный XPI к GitHub Release на теге.

## Соглашения

- Код расширения использует `chrome.*` API (в Firefox работает совместимый `chrome`-интерфейс с колбэками).
- Тексты интерфейса и комментарии — на русском.
- При перемещении файлов обновлять пути в `manifest.json`, HTML-страницах и `src/popup/popup.js`.
