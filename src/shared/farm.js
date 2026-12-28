/* Lostik — мини-игра «Ферма Хару» (аниме-стиль).
   Прогресс хранится в chrome.storage.local (ключ lostikFarm) и подписан (см. guard.js). */
(() => {
  'use strict';

  const KEY = 'lostikFarm';
  const BAK = 'lostikFarmBak';
  const MIG = 'lostikFarmMig';
  const TAM = 'lostikFarmT';
  const G = () => globalThis.LostikGuard;

  const CROPS = [
    { id: 'carrot', emoji: '🥕', name: 'Морковь', cost: 5, sell: 9, time: 20, lvl: 1 },
    { id: 'potato', emoji: '🥔', name: 'Картофель', cost: 8, sell: 16, time: 30, lvl: 2 },
    { id: 'tomato', emoji: '🍅', name: 'Помидор', cost: 12, sell: 27, time: 45, lvl: 3 },
    { id: 'berry', emoji: '🍓', name: 'Клубника', cost: 16, sell: 38, time: 70, lvl: 4 },
    { id: 'corn', emoji: '🌽', name: 'Кукуруза', cost: 24, sell: 58, time: 110, lvl: 5 },
    { id: 'eggplant', emoji: '🍆', name: 'Баклажан', cost: 34, sell: 84, time: 150, lvl: 6 },
    { id: 'pumpkin', emoji: '🎃', name: 'Тыква', cost: 44, sell: 112, time: 200, lvl: 7 },
    { id: 'melon', emoji: '🍉', name: 'Арбуз', cost: 70, sell: 190, time: 300, lvl: 9 },
    { id: 'pepper', emoji: '🌶️', name: 'Перец', cost: 90, sell: 250, time: 390, lvl: 10 },
    { id: 'sun', emoji: '🌻', name: 'Подсолнух', cost: 110, sell: 320, time: 480, lvl: 12 },
    { id: 'grape', emoji: '🍇', name: 'Виноград', cost: 150, sell: 450, time: 660, lvl: 14 },
    { id: 'sakura', emoji: '🌸', name: 'Сакура', cost: 220, sell: 720, time: 900, lvl: 16 }
  ];
  const PLOTS = 24;
  const START_PLOTS = 4;
  const PLOT_COST = [0, 0, 0, 0, 30, 60, 100, 150, 220, 300, 400, 520, 650, 800, 1000, 1250, 1550, 1900, 2300, 2800, 3400, 4100, 4900, 5800];
  const ANIMALS = [
    { id: 'hen', emoji: '🐔', baby: '🐥', name: 'Курица', prod: '🥚', unit: 'яйцо', value: 6, period: 40, grow: 45, costs: [80, 160, 320, 480, 640], lvl: 2 },
    { id: 'cow', emoji: '🐄', baby: '🐮', name: 'Корова', prod: '🥛', unit: 'молоко', value: 16, period: 90, grow: 150, costs: [260, 520, 900, 1300, 1700], lvl: 4 },
    { id: 'sheep', emoji: '🐑', baby: '🐑', name: 'Овца', prod: '🧶', unit: 'шерсть', value: 34, period: 140, grow: 240, costs: [550, 1000, 1700, 2400, 3100], lvl: 7 }
  ];
  const BASE_HEAD = 3, BASE_STOCK = 6, BREED_RATE = 0.6, BASE_WATER = 0.25, FERT_CUT = 0.5, FERT_COST = 40;
  const UPGRADES = [
    { id: 'can', emoji: '💧', name: 'Лейка', desc: 'Полив ускоряет рост сильнее: +5 % за уровень', max: 5, costs: [120, 260, 480, 800, 1300], lvl: 2 },
    { id: 'stock', emoji: '🧺', name: 'Склад', desc: 'Во дворе помещается на 2 продукта больше', max: 4, costs: [150, 320, 600, 1000], lvl: 3 },
    { id: 'pen', emoji: '🏠', name: 'Загон', desc: '+1 голова каждого вида животных', max: 2, costs: [500, 1400], lvl: 6 }
  ];
  const COSMETICS = {
    hair: { title: 'Волосы', items: [
      { id: 'pink', name: 'Розовые', color: '#f29cc0', cost: 0 }, { id: 'lav', name: 'Лаванда', color: '#b69cf2', cost: 90 },
      { id: 'mint', name: 'Мята', color: '#7fd9b8', cost: 90 }, { id: 'gold', name: 'Золото', color: '#f3cf6a', cost: 140 },
      { id: 'sky', name: 'Небо', color: '#7fc4f5', cost: 140 }] },
    dress: { title: 'Платье', wtitle: 'Зимняя одежда', items: [
      { id: 'mint', name: 'Мятное платье', wname: 'Мятное пальто', color: '#9fe0c7', cost: 0 }, { id: 'rose', name: 'Розовое платье', wname: 'Розовая шубка', color: '#f5a6c5', cost: 80 },
      { id: 'sky', name: 'Небесное платье', wname: 'Голубой пуховик', color: '#9cc9f5', cost: 80 }, { id: 'lemon', name: 'Лимонное платье', wname: 'Лимонная куртка', color: '#f6e08f', cost: 120 },
      { id: 'violet', name: 'Фиалковое платье', wname: 'Фиалковое пальто', color: '#c3a6f0', cost: 120 }] },
    acc: { title: 'Украшение', items: [
      { id: 'none', name: 'Нет', emoji: '∅', cost: 0 }, { id: 'flower', name: 'Цветок', wname: 'Снежинка', emoji: '🌸', wemoji: '❄️', cost: 160 },
      { id: 'ears', name: 'Кошачьи ушки', wname: 'Ушки на шапке', emoji: '🐱', cost: 260 }] }
  };
  const lkName = (it, s) => (s === 'winter' && it.wname) || it.name;
  const lkEmoji = (it, s) => (s === 'winter' && it.wemoji) || it.emoji || '';
  const lkTitle = (k, s) => (s === 'winter' && COSMETICS[k].wtitle) || COSMETICS[k].title;
  const SEA = 'lostikFarmSeason';
  const RANKS = [
    [1, '🌱', 'Новичок'], [3, '🌿', 'Садовник'], [6, '🌾', 'Фермер'], [10, '🍀', 'Агроном'], [14, '🌸', 'Мастер фермы'], [18, '👑', 'Легенда фермы']
  ];
  const CHEERS = ['やった！', 'すごい！', 'おいしそう！', 'いいね！'];

  const LINES = {
    welcome: ['Добро пожаловать на ферму, сэмпай! ✦', 'Ура, ты пришёл! Посадим что-нибудь?', 'Хару на посту! Что сажаем сегодня? ✿'],
    back: ['С возвращением, сэмпай! Пока тебя не было, всё росло~', 'Ты вернулся! Хару так скучала... (◕‿◕)'],
    plant: ['Расти-расти, малыш~ ✿', 'Посадила! Теперь ждём. Ганбаре!', 'Семечко в земле! Хару верит в него ♪'],
    water: ['Пшш-пшш! Попей водички, малыш 💧', 'Полила! Теперь расти быстрее~'],
    fert: ['Удобрение! Расти большим и сильным! 🧪', 'Бум! Рост ускорился~ ✧'],
    harvest: ['Яммми! Урожай собран! ✦', 'Сугой! Какой красивый урожай!', 'Монетки звенят~ ♪', 'Это всё благодаря тебе, сэмпай!'],
    level: ['УРА! Новый уровень! Ты лучший, сэмпай! ✧', 'Левел-ап! Открылись новые семена~ ✦'],
    poor: ['Эээ... монет не хватает... (>_<)', 'Нужно ещё немного монеток, сэмпай!'],
    wait: ['Ещё растёт... потерпи чуть-чуть~', 'Не торопи его, сэмпай, оно стесняется ✿'],
    idle: ['Ммм, как тихо... 🌸', 'Сэмпай, не забывай про полив!', 'Лепестки сакуры такие красивые~', 'Интересно, о чём думают курочки?..', 'Хару верит в твой урожай! ♡', 'Загляни в магазин — там столько всего! 🛒'],
    pet: ['Хиии~ щекотно! ♡', 'Н-не гладь так сильно... (//▽//)', 'Ня~! Спасибо, сэмпай!'],
    eggs: ['Свежие-свежие продукты! Звонкие монетки~ ✦', 'Наши животные сегодня молодцы!'],
    hen: ['Новый малыш на ферме! Какой милашка~ 🐣', 'Ура, пополнение! Хару будет заботиться ♡'],
    grown: ['Малыш вырос! Теперь он работает, как большой~ ✿'],
    plot: ['Новая грядка! Больше места для урожая ✿'],
    shop: ['Ура, обновка! Спасибо, сэмпай ✦', 'Это так мило! Хару в восторге~ ♡'],
    upgrade: ['Теперь работать будет легче! ✧', 'Улучшение куплено! Хозяйство растёт~ ✿'],
    share: ['Профиль скопирован! Покажи друзьям, какой у нас красивый хутор~ ✦'],
    tamper: ['Эй! Кто-то менял мой дневник вручную... Я вернула как было! (｀ε´)'],
    sleepy: ['Zzz... а? Я не сплю, сэмпай!..'],
    welcomeW: ['Добро пожаловать на зимнюю ферму, сэмпай! ❄', 'Бр-р, морозно! Но Хару согреет чаем ☕', 'Хару в тёплой шапочке на посту! Что сажаем?'],
    plantW: ['Посадила! Пусть снежок укроет, как одеялко~ ❄', 'Расти-расти, малыш, даже зимой~ ✿'],
    idleW: ['Снежинки такие красивые~ ❄', 'Сэмпай, не замёрзни! У Хару есть горячий чай ☕', 'Ух, морозно... но урожай ждёт! ♡', 'Хару связала шарфик — тёплый-претёплый~', 'Давай слепим снеговика, как закончим? ⛄'],
    winter: ['Ура, зима! Хару надела шапочку и шарфик ❄', 'Снег пошёл! Всё такое белое и красивое~ ⛄'],
    summer: ['Лето! Хару достала соломенную шляпку ☀', 'Тепло-тепло~ Лепестки кружатся в воздухе ✿']
  };
  const MOODS = { welcome: 'happy', back: 'joy', plant: 'happy', water: 'wink', fert: 'wink', winter: 'joy', summer: 'joy', harvest: 'joy', level: 'wow', poor: 'sad', wait: 'happy', idle: 'happy', pet: 'shy', eggs: 'joy', hen: 'joy', grown: 'joy', plot: 'happy', shop: 'joy', upgrade: 'joy', share: 'wink', tamper: 'sad', sleepy: 'sleepy' };

  const MASCOT = `
<svg class="fm-mascot" viewBox="0 0 200 280" data-mood="happy" role="img" aria-label="Хару">
  <defs>
    <radialGradient id="fmIris" cx="50%" cy="38%" r="70%"><stop offset="0" stop-color="#d9c8ff"/><stop offset=".45" stop-color="#8a6cd6"/><stop offset="1" stop-color="#4a2f8f"/></radialGradient>
    <linearGradient id="fmSkin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffeadc"/><stop offset="1" stop-color="#ffdcc8"/></linearGradient>
    <clipPath id="fmClipW"><rect x="0" y="84" width="200" height="80"/></clipPath>
    <clipPath id="fmClipS"><rect x="0" y="66" width="200" height="90"/></clipPath>
  </defs>
  <ellipse cx="100" cy="270" rx="48" ry="6" fill="#000" opacity=".16"/>
  <g class="m-bob">
    <g class="m-hairback"><path d="M52 80 Q38 124 50 182 Q70 196 88 182 L112 182 Q130 196 150 182 Q162 124 148 80 Q100 18 52 80Z" style="fill:var(--hair,#f29cc0)"/><path d="M60 120 Q56 160 66 184 Q80 176 84 150 L116 150 Q120 176 134 184 Q144 160 140 120 Z" fill="#000" opacity=".1"/></g>
    <g class="m-tail l"><path d="M64 56 Q20 84 32 152 Q38 188 66 210 Q56 178 64 150 Q70 112 78 84Z" style="fill:var(--hair,#f29cc0)"/><path d="M32 152 Q40 176 58 198" stroke="#000" stroke-opacity=".14" stroke-width="3" fill="none"/><g><circle cx="66" cy="60" r="5" fill="#ff7aa8"/><path d="M66 60 L50 52 L52 68Z M66 60 L82 52 L80 68Z" fill="#ff8fb8"/></g></g>
    <g class="m-tail r"><path d="M136 56 Q180 84 168 152 Q162 188 134 210 Q144 178 136 150 Q130 112 122 84Z" style="fill:var(--hair,#f29cc0)"/><path d="M168 152 Q160 176 142 198" stroke="#000" stroke-opacity=".14" stroke-width="3" fill="none"/><g><circle cx="134" cy="60" r="5" fill="#ff7aa8"/><path d="M134 60 L150 52 L148 68Z M134 60 L118 52 L120 68Z" fill="#ff8fb8"/></g></g>
    <g class="m-legs">
      <g class="m-sum"><rect x="80" y="228" width="13" height="30" rx="5" fill="url(#fmSkin)"/><rect x="107" y="228" width="13" height="30" rx="5" fill="url(#fmSkin)"/><rect x="79" y="250" width="15" height="9" rx="3" fill="#fff"/><rect x="106" y="250" width="15" height="9" rx="3" fill="#fff"/><path d="M74 262 Q74 256 82 256 L96 256 Q100 256 100 262 Q100 268 94 268 L78 268 Q74 268 74 262Z M100 262 Q100 256 104 256 L118 256 Q126 256 126 262 Q126 268 122 268 L106 268 Q100 268 100 262Z" fill="#ff8fb8"/><path d="M78 258 H94 M106 258 H122" stroke="#fff" stroke-width="1.6" stroke-opacity=".7"/></g>
      <g class="m-win"><rect x="80" y="228" width="13" height="30" rx="5" fill="#4a4a66"/><rect x="107" y="228" width="13" height="30" rx="5" fill="#4a4a66"/><path d="M76 244 L98 244 L100 262 Q100 269 93 269 L78 269 Q72 269 72 262Z M102 244 L124 244 L128 262 Q128 269 122 269 L107 269 Q100 269 100 262Z" fill="#8b5a3c"/><path d="M74 244 Q87 238 99 244 L99 250 Q87 245 74 250Z M101 244 Q113 238 126 244 L126 250 Q113 245 101 250Z" fill="#fff"/><path d="M74 262 H98 M102 262 H126" stroke="#00000030" stroke-width="2"/></g>
    </g>
    <g class="m-arm l"><path d="M74 152 Q58 170 60 196 L70 198 Q72 176 84 162Z" fill="url(#fmSkin)"/><circle cx="64" cy="199" r="7" fill="#ffe0cc"/><g class="m-sum"><ellipse cx="72" cy="158" rx="11" ry="9" style="fill:var(--dress,#9fe0c7)"/><ellipse cx="72" cy="158" rx="11" ry="9" fill="#fff" opacity=".18"/></g><g class="m-win"><path d="M76 148 Q56 166 56 194 L72 196 Q74 172 88 160Z" style="fill:var(--dress,#9fe0c7)"/><path d="M56 188 Q64 192 72 190 L72 197 Q64 201 56 196Z" fill="#fff"/><circle cx="64" cy="202" r="8.5" fill="#d94f6b"/></g></g>
    <g class="m-skirt"><g class="m-sum"><path d="M72 148 Q100 140 128 148 L124 178 Q100 184 76 178Z" style="fill:var(--dress,#9fe0c7)"/><path d="M76 176 Q100 182 124 176 L146 232 Q100 244 54 232Z" style="fill:var(--dress,#9fe0c7)"/><path d="M54 232 Q64 240 74 234 Q84 242 94 236 Q104 244 114 236 Q124 242 134 234 Q142 238 146 232 L146 226 Q100 238 54 226Z" fill="#fff" opacity=".85"/><path d="M76 176 Q100 183 124 176 L124 181 Q100 188 76 181Z" fill="#fff" opacity=".8"/><path d="M100 178 L88 170 L90 186Z M100 178 L112 170 L110 186Z" fill="#ff7aa8"/><circle cx="100" cy="178" r="3.4" fill="#ff5e93"/><path d="M84 146 L100 164 L116 146 Q100 142 84 146Z" fill="#fff"/><path d="M95 156 L100 162 L105 156 L103 170 L100 167 L97 170Z" fill="#ff7aa8"/><path d="M84 190 Q100 196 116 190 M80 206 Q100 214 120 206" stroke="#ffffff" stroke-opacity=".28" stroke-width="1.6" fill="none"/></g>
      <g class="m-win"><path d="M70 148 Q100 138 130 148 L138 194 Q142 216 148 234 Q100 248 52 234 Q58 216 62 194Z" style="fill:var(--dress,#9fe0c7)"/><path d="M52 228 Q100 244 148 228 L150 240 Q100 256 50 240Z" fill="#fff"/><path d="M52 236 Q60 242 68 238 M80 244 Q90 248 98 244 M112 246 Q122 248 132 242 M138 240 Q144 240 150 236" stroke="#e3e8f2" stroke-width="1.6" fill="none"/><path d="M100 160 V232" stroke="#00000022" stroke-width="1.6"/><circle cx="92" cy="172" r="3" fill="#fff"/><circle cx="92" cy="194" r="3" fill="#fff"/><circle cx="92" cy="216" r="3" fill="#fff"/><path d="M72 206 Q80 202 84 210 M128 206 Q120 202 116 210" stroke="#00000030" stroke-width="1.6" fill="none"/><path d="M72 148 Q100 164 128 148 L134 160 Q100 178 66 160Z" fill="#fff" opacity=".95"/><path d="M76 142 Q100 156 124 142 L128 154 Q100 170 72 154Z" fill="#d94f6b"/><path d="M78 148 Q100 160 122 148 M76 152 Q100 164 124 152" stroke="#fff" stroke-opacity=".38" stroke-width="1.4" fill="none"/></g></g>
    <g class="m-win m-scarftail"><path d="M116 152 Q134 170 128 208 L112 204 Q118 178 106 160Z" fill="#c43f5b"/><path d="M112 184 H128 M113 192 H129 M114 200 H128" stroke="#fff" stroke-opacity=".4" stroke-width="1.5"/><path d="M112 204 L128 208 L126 216 L110 212Z" fill="#a8334c"/></g>
    <g class="m-arm r"><path d="M126 152 Q142 170 140 196 L130 198 Q128 176 116 162Z" fill="url(#fmSkin)"/><circle cx="136" cy="199" r="7" fill="#ffe0cc"/><g class="m-sum"><ellipse cx="128" cy="158" rx="11" ry="9" style="fill:var(--dress,#9fe0c7)"/><ellipse cx="128" cy="158" rx="11" ry="9" fill="#fff" opacity=".18"/></g><g class="m-win"><path d="M124 148 Q144 166 144 194 L128 196 Q126 172 112 160Z" style="fill:var(--dress,#9fe0c7)"/><path d="M144 188 Q136 192 128 190 L128 197 Q136 201 144 196Z" fill="#fff"/><circle cx="136" cy="202" r="8.5" fill="#d94f6b"/></g></g>
    <rect x="91" y="128" width="18" height="22" rx="7" fill="#f7cdb8"/>
    <g class="m-head">
      <ellipse cx="54" cy="98" rx="5.5" ry="8" fill="#ffdcc8"/><ellipse cx="146" cy="98" rx="5.5" ry="8" fill="#ffdcc8"/>
      <path d="M54 92 Q54 50 100 48 Q146 50 146 92 Q146 128 100 138 Q54 128 54 92Z" fill="url(#fmSkin)"/>
      <path d="M60 120 Q100 146 140 120 Q132 136 100 140 Q68 136 60 120Z" fill="#f7cdb8" opacity=".55"/>
      <g class="m-lock l"><path d="M54 88 Q46 122 58 156 Q66 134 66 104Z" style="fill:var(--hair,#f29cc0)"/></g>
      <g class="m-lock r"><path d="M146 88 Q154 122 142 156 Q134 134 134 104Z" style="fill:var(--hair,#f29cc0)"/></g>
      <path class="m-bangs" d="M50 96 Q44 44 100 38 Q156 44 150 96 Q142 70 130 68 Q122 82 112 64 Q100 84 88 64 Q78 82 70 68 Q58 70 50 96Z" style="fill:var(--hair,#f29cc0)"/>
      <path d="M72 52 Q100 38 128 52 Q104 47 76 60Z" fill="#fff" opacity=".35"/>
      <path class="m-ahoge" d="M99 42 Q90 22 106 12 Q103 26 111 38" stroke-width="4.5" stroke-linecap="round" fill="none" style="stroke:var(--hair,#f29cc0)"/>
      <path class="m-brow l" d="M68 82 Q80 75 92 81" stroke="#7a5a6a" stroke-opacity=".75" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <path class="m-brow r" d="M108 81 Q120 75 132 82" stroke="#7a5a6a" stroke-opacity=".75" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <g class="m-ol"><g class="m-blink"><ellipse cx="80" cy="100" rx="9.8" ry="12.8" fill="#3a2b5e"/><ellipse cx="80" cy="102" rx="7" ry="9.4" fill="url(#fmIris)"/><ellipse cx="80" cy="103" rx="3.2" ry="4.8" fill="#1d1233"/><circle cx="76.6" cy="95.6" r="3.5" fill="#fff"/><circle cx="83.6" cy="107" r="1.7" fill="#fff"/><path d="M68.5 95 Q80 83 91.5 95" stroke="#2a1d4a" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M68.5 95 L65 91" stroke="#2a1d4a" stroke-width="2.4" stroke-linecap="round"/></g></g>
      <g class="m-or"><g class="m-blink"><ellipse cx="120" cy="100" rx="9.8" ry="12.8" fill="#3a2b5e"/><ellipse cx="120" cy="102" rx="7" ry="9.4" fill="url(#fmIris)"/><ellipse cx="120" cy="103" rx="3.2" ry="4.8" fill="#1d1233"/><circle cx="116.6" cy="95.6" r="3.5" fill="#fff"/><circle cx="123.6" cy="107" r="1.7" fill="#fff"/><path d="M108.5 95 Q120 83 131.5 95" stroke="#2a1d4a" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M131.5 95 L135 91" stroke="#2a1d4a" stroke-width="2.4" stroke-linecap="round"/></g></g>
      <path class="m-hl" d="M69 104 Q80 90 91 104" stroke="#3a2b5e" stroke-width="3.8" fill="none" stroke-linecap="round"/>
      <path class="m-hr" d="M109 104 Q120 90 131 104" stroke="#3a2b5e" stroke-width="3.8" fill="none" stroke-linecap="round"/>
      <path class="m-ll" d="M69 101 H91" stroke="#3a2b5e" stroke-width="3.4" stroke-linecap="round"/>
      <path class="m-lr" d="M109 101 H131" stroke="#3a2b5e" stroke-width="3.4" stroke-linecap="round"/>
      <ellipse class="m-blush" cx="66" cy="116" rx="9" ry="5" fill="#ff8fb4"/><ellipse class="m-blush" cx="134" cy="116" rx="9" ry="5" fill="#ff8fb4"/>
      <path d="M99 112 q-2 3.4 1.4 3.8" stroke="#e0a995" stroke-width="1.5" fill="none" stroke-linecap="round"/>
      <path class="m-sm" d="M92 122 Q100 131 108 122" stroke="#c0405f" stroke-width="2.7" fill="none" stroke-linecap="round"/>
      <path class="m-op" d="M91 121 Q100 141 109 121Z" fill="#d8506f"/>
      <ellipse class="m-o" cx="100" cy="127" rx="4.4" ry="5.4" fill="#d8506f"/>
      <path class="m-sd" d="M92 129 Q100 120 108 129" stroke="#c0405f" stroke-width="2.7" fill="none" stroke-linecap="round"/>
      <path class="m-tear" d="M72 114 Q67 126 72 129 Q77 126 72 114Z" fill="#8fd3ff"/>
      <text class="m-zzz" x="148" y="52" font-size="18" font-weight="700" fill="#8a6cd6">z<tspan x="160" y="38" font-size="14">z</tspan></text>
      <g class="m-sum"><g clip-path="url(#fmClipS)"><path d="M50 96 Q44 44 100 38 Q156 44 150 96 Q142 70 130 68 Q122 82 112 64 Q100 84 88 64 Q78 82 70 68 Q58 70 50 96Z" style="fill:var(--hair,#f29cc0)"/></g><ellipse cx="100" cy="62" rx="66" ry="14" fill="#f2d27c"/><ellipse cx="100" cy="60" rx="62" ry="11" fill="#f8e3a0"/><path d="M64 58 Q66 18 100 18 Q134 18 136 58Z" fill="#f8e3a0"/><path d="M64 56 Q100 68 136 56 L136 46 Q100 58 64 46Z" fill="#ff7aa8"/><path d="M118 52 L134 44 L132 60Z M118 52 L102 44 L104 60Z" fill="#ff8fb8"/><circle cx="118" cy="52" r="4" fill="#ff5e93"/><path d="M70 30 Q100 22 130 30 M72 40 Q100 32 128 40" stroke="#e8c670" stroke-width="1.3" fill="none"/></g>
      <g class="m-win"><path d="M54 80 Q48 20 100 18 Q152 20 146 80Z" fill="#e8546e"/><path d="M68 24 V76 M80 20 V76 M92 18 V78 M108 18 V78 M120 20 V76 M132 24 V76" stroke="#00000022" stroke-width="1.6" fill="none"/><path d="M50 72 Q100 56 150 72 L152 92 Q100 76 48 92Z" fill="#fff"/><path d="M54 80 Q100 66 146 80 M58 88 Q100 74 142 88" stroke="#e0e5f0" stroke-width="1.4" fill="none"/><circle cx="100" cy="16" r="12" fill="#fff"/><circle cx="95" cy="12" r="3.4" fill="#eef1f8"/><circle cx="106" cy="19" r="3" fill="#eef1f8"/><circle cx="101" cy="9" r="2.4" fill="#f7f9fd"/><g clip-path="url(#fmClipW)"><path d="M50 96 Q44 44 100 38 Q156 44 150 96 Q142 70 130 68 Q122 82 112 64 Q100 84 88 64 Q78 82 70 68 Q58 70 50 96Z" style="fill:var(--hair,#f29cc0)"/></g></g>
      <g class="m-ears"><path d="M62 54 L66 20 L92 42Z" style="fill:var(--hair,#f29cc0)"/><path d="M69 46 L70 30 L82 41Z" fill="#ffb3c8"/><path d="M138 54 L134 20 L108 42Z" style="fill:var(--hair,#f29cc0)"/><path d="M131 46 L130 30 L118 41Z" fill="#ffb3c8"/></g>
      <g class="m-snowfl"><path d="M142 38 V62 M131 44 L153 56 M153 44 L131 56" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/><circle cx="142" cy="50" r="3" fill="#bfe6ff"/></g>
      <g class="m-flower"><circle cx="142" cy="50" r="5.4" fill="#fff"/><circle cx="142" cy="40" r="4.6" fill="#ffd1e3"/><circle cx="150" cy="47" r="4.6" fill="#ffd1e3"/><circle cx="147" cy="57" r="4.6" fill="#ffd1e3"/><circle cx="137" cy="57" r="4.6" fill="#ffd1e3"/><circle cx="134" cy="47" r="4.6" fill="#ffd1e3"/><circle cx="142" cy="50" r="3.2" fill="#ffd45e"/></g>
    </g>
  </g>
</svg>`;

  const CSS = `
.fm { position: relative; display: grid; gap: 14px; }
.fm-top { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.fm-back { border: 0; background: 0; color: var(--p-muted); font: inherit; font-size: 11px; cursor: pointer; padding: 4px 0; transition: color .2s; }
.fm-back:hover { color: var(--p-ink); }
.fm-stat { flex: 1; display: flex; align-items: center; gap: 12px; justify-content: flex-end; min-width: 200px; }
.fm-coins { font-size: 13px; font-weight: 600; white-space: nowrap; }
.fm-coins.bump { animation: fm-bump .35s ease; }
.fm-lv { font-size: 11px; color: var(--p-muted); white-space: nowrap; }
.fm-lv b { color: var(--p-accent); }
.fm-xp { width: 90px; height: 5px; border-radius: 5px; background: var(--p-line); overflow: hidden; }
.fm-xp i { display: block; height: 100%; width: 0; background: linear-gradient(90deg, #ff8fb8, #c79bff); transition: width .4s ease; }

.fm-scene { position: relative; display: flex; align-items: flex-end; gap: 12px; padding: 22px 14px 14px 10px; border-radius: 18px; overflow: hidden;
  background: linear-gradient(180deg, #ffd3e8 0%, #e1d2ff 52%, #c8e6ff 100%); color: #3a2f4f; min-height: 150px; }
.fm-scene:after { content: ""; position: absolute; left: -6%; right: -6%; bottom: -18px; height: 46px; border-radius: 50% 50% 0 0 / 100% 100% 0 0; background: linear-gradient(#b9ecc4, #8fd6a0); z-index: 1; }
.fm-jp { position: absolute; top: 8px; left: 12px; font-size: 10px; letter-spacing: .3em; color: #fff; text-shadow: 0 1px 3px #8a6cd688; z-index: 3; }
.fm-sun { position: absolute; top: -26px; right: -12px; width: 110px; height: 110px; border-radius: 50%; background: radial-gradient(circle, #fff7c9 0 30%, #ffe9a366 55%, transparent 72%); animation: fm-glow 5s ease-in-out infinite; }
.fm-cloud { position: absolute; height: 14px; width: 54px; border-radius: 20px; background: #ffffffb8; filter: blur(.5px); animation: fm-cloud 40s linear infinite; }
.fm-cloud:before { content: ""; position: absolute; left: 9px; top: -8px; width: 22px; height: 18px; border-radius: 50%; background: inherit; }
.fm-cloud:after { content: ""; position: absolute; left: 26px; top: -5px; width: 18px; height: 14px; border-radius: 50%; background: inherit; }
.fm-star { position: absolute; color: #fff; font-size: 11px; text-shadow: 0 0 6px #fff; animation: fm-twinkle 2.4s ease-in-out infinite; z-index: 1; }
.fm-petal { position: absolute; top: -14px; width: 9px; height: 11px; background: linear-gradient(135deg, #ffc2da, #ff93bb); border-radius: 0 100% 0 100%; opacity: .9; animation: fm-petal linear infinite; z-index: 2; pointer-events: none; }
.fm-mascot { position: relative; z-index: 2; flex: none; width: 104px; height: 114px; cursor: pointer; filter: drop-shadow(0 4px 6px #5a3a7a33); transition: transform .2s; }
.fm-mascot:hover { transform: scale(1.04) rotate(-1deg); }
.fm-mascot:active { transform: scale(.97); }
.fm-mascot .m-bob { animation: fm-mbob 3.2s ease-in-out infinite; transform-origin: 60px 120px; }
.fm-mascot .m-tail { transform-box: fill-box; transform-origin: 50% 0; animation: fm-tail 2.6s ease-in-out infinite; }
.fm-mascot .m-tail.r { animation-delay: -1.3s; }
.fm-mascot .m-blink { transform-box: fill-box; transform-origin: center; animation: fm-blink 4.6s infinite; }
.fm-mascot :is(.m-ol, .m-or, .m-hl, .m-hr, .m-ll, .m-lr, .m-sm, .m-op, .m-o, .m-sd, .m-tear, .m-zzz) { display: none; }
.fm-mascot .m-blush { opacity: .5; transition: opacity .3s; }
.fm-mascot[data-mood="happy"] :is(.m-ol, .m-or, .m-sm) { display: inline; }
.fm-mascot[data-mood="joy"] :is(.m-hl, .m-hr, .m-op) { display: inline; }
.fm-mascot[data-mood="wow"] :is(.m-ol, .m-or, .m-o) { display: inline; }
.fm-mascot[data-mood="wow"] .m-bob { animation: fm-jump .5s ease-out 2; }
.fm-mascot[data-mood="sad"] :is(.m-ol, .m-or, .m-sd, .m-tear) { display: inline; }
.fm-mascot[data-mood="wink"] :is(.m-ol, .m-hr, .m-sm) { display: inline; }
.fm-mascot[data-mood="shy"] :is(.m-hl, .m-hr, .m-sm) { display: inline; }
.fm-mascot[data-mood="shy"] .m-blush, .fm-mascot[data-mood="joy"] .m-blush { opacity: .95; }
.fm-mascot[data-mood="sleepy"] :is(.m-ll, .m-lr, .m-o, .m-zzz) { display: inline; }
.fm-mascot[data-mood="sleepy"] .m-zzz { animation: fm-float 2s ease-in-out infinite; }
.fm-vn { position: relative; z-index: 2; flex: 1; min-width: 0; margin-bottom: 8px; padding: 16px 16px 12px; border-radius: 16px; background: #ffffffd9; border: 1.5px solid #ff9fc9; box-shadow: 0 6px 18px #8a6cd633; color: #3a2f4f; }
.fm-name { position: absolute; top: -11px; left: 14px; padding: 2px 14px; border-radius: 10px; background: linear-gradient(90deg, #ff8fb8, #c79bff); color: #fff; font-size: 10.5px; font-weight: 700; letter-spacing: .08em; transform: skewX(-8deg); box-shadow: 0 2px 6px #c79bff66; }
.fm-say { font-size: 12.5px; line-height: 1.5; min-height: 38px; user-select: text; }
.fm-next { position: absolute; right: 12px; bottom: 6px; color: #ff6fa5; font-size: 10px; animation: fm-nextblink 1s ease-in-out infinite; visibility: hidden; }

.fm-tools { display: grid; grid-template-columns: repeat(auto-fit, minmax(92px, 1fr)); gap: 6px; }
.fm-tool { display: flex; flex-direction: column; align-items: center; gap: 1px; padding: 7px 4px; border: 1px solid var(--p-line); border-radius: 12px; background: transparent; color: var(--p-ink); font: inherit; font-size: 10.5px; cursor: pointer; transition: border-color .2s, background .2s, transform .15s; }
.fm-tool:hover { border-color: #ff9fc9; transform: translateY(-1px); }
.fm-tool[aria-pressed="true"] { border-color: #ff8fb8; background: linear-gradient(180deg, #ff8fb81f, #c79bff1f); box-shadow: 0 0 0 1px #ff8fb855; }
.fm-tool[disabled] { opacity: .45; cursor: not-allowed; transform: none; }
.fm-tool .e { font-size: 20px; line-height: 1.15; }
.fm-tool .c { color: var(--p-muted); font-size: 9.5px; }
.fm-field { position: relative; display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; padding: 12px; border: 1px solid var(--p-line); border-radius: 18px; background: color-mix(in srgb, var(--p-surface) 70%, transparent); }
.fm-plot { position: relative; aspect-ratio: 1.5; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px; border: 1px solid #8a5d3a55; border-radius: 14px; background: linear-gradient(180deg, #8b5e3c40, #6b4a3570); color: var(--p-ink); font: inherit; cursor: pointer; overflow: hidden; transition: transform .15s, border-color .2s, box-shadow .2s; }
.fm-plot:hover { transform: translateY(-2px); border-color: #ff9fc9; }
.fm-plot.locked { background: transparent; border: 1px dashed var(--p-line); color: var(--p-muted); }
.fm-plot.ripe { border-color: #ffd86b; box-shadow: 0 0 0 1px #ffd86b, 0 0 20px #ffd86b66; }
.fm-plot.ripe:after { content: "✦"; position: absolute; top: 4px; left: 8px; color: #ffd86b; animation: fm-twinkle 1.2s ease-in-out infinite; }
.fm-plot .e { font-size: 26px; line-height: 1; }
.fm-plot.ripe .e { animation: fm-ripe 1s ease-in-out infinite; }
.fm-plot.grow .e { animation: fm-sway 3s ease-in-out infinite; transform-origin: 50% 100%; }
.fm-plot .cap { font-size: 9.5px; color: var(--p-muted); font-variant-numeric: tabular-nums; }
.fm-plot .bar { position: absolute; left: 8px; right: 8px; bottom: 5px; height: 3px; border-radius: 3px; background: #0003; overflow: hidden; }
.fm-plot .bar i { display: block; height: 100%; width: 0; background: linear-gradient(90deg, #ff8fb8, #ffd86b); }
.fm-plot .wet { position: absolute; top: 4px; right: 6px; font-size: 11px; }
.fm-plot.shake { animation: fm-shake .35s ease; }
.fm-plot.plant .e { animation: fm-pop .45s cubic-bezier(.2,.9,.25,1.5); }
.fm-float { position: absolute; pointer-events: none; font-size: 12px; font-weight: 700; color: #ff7aa8; animation: fm-float-up 1.1s ease-out forwards; z-index: 5; text-shadow: 0 0 4px #fff, 0 1px 2px #0006; white-space: nowrap; }
.fm-spark { position: absolute; pointer-events: none; color: #ffd86b; font-size: 12px; z-index: 5; animation: fm-burst .8s ease-out forwards; text-shadow: 0 0 6px #fff; }
.fm-barn-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: -6px; }
.fm-cap { font-size: 9.5px; text-transform: uppercase; letter-spacing: .16em; color: var(--p-muted); }
.fm-barn { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 8px; }
.fm-an { display: grid; gap: 6px; padding: 10px 12px; border: 1px solid var(--p-line); border-radius: 16px; background: color-mix(in srgb, var(--p-surface) 55%, transparent); }
.fm-an.locked { opacity: .55; }
.fm-an-top { display: flex; align-items: center; justify-content: space-between; font-size: 12px; font-weight: 600; }
.fm-an-top small { font-weight: 400; color: var(--p-muted); font-size: 10px; }
.fm-an-heads { display: flex; align-items: flex-end; gap: 6px; min-height: 30px; font-size: 24px; line-height: 1; }
.fm-an-heads span { display: inline-block; animation: fm-hen 1.4s ease-in-out infinite; }
.fm-an-heads span:nth-child(2) { animation-delay: .35s; } .fm-an-heads span:nth-child(3) { animation-delay: .7s; }
.fm-an-heads span.baby { font-size: 15px; animation-duration: .9s; }
.fm-an-heads em { font-style: normal; font-size: 11px; color: var(--p-muted); align-self: center; }
.fm-an-info { font-size: 10.5px; color: var(--p-muted); min-height: 28px; font-variant-numeric: tabular-nums; }
.fm-an-btns { display: grid; gap: 5px; }
.fm-btn { border: 1px solid var(--p-line); background: transparent; color: var(--p-ink); font: inherit; font-size: 11px; padding: 5px 11px; border-radius: 10px; cursor: pointer; transition: border-color .2s, background .2s; }
.fm-btn:hover:not([disabled]) { border-color: #ff8fb8; background: var(--p-surface); }
.fm-btn[disabled] { opacity: .45; cursor: default; }
.fm-msg { min-height: 16px; font-size: 11px; color: var(--p-muted); text-align: center; }
.fm-msg.pulse { animation: fm-fade .5s ease; color: var(--p-ink); }
.fm-foot { display: flex; justify-content: space-between; align-items: center; font-size: 10px; color: var(--p-muted); gap: 8px; }
.fm-reset { border: 0; background: 0; color: var(--p-muted); font: inherit; font-size: 10px; cursor: pointer; }
.fm-reset:hover { color: var(--p-ink); }
.fm-banner { position: absolute; inset: -6px; z-index: 20; display: none; align-items: center; justify-content: center; pointer-events: none; overflow: hidden; border-radius: 16px; }
.fm-banner.show { display: flex; animation: fm-bannerbg 2s ease forwards; }
.fm-banner:before { content: ""; position: absolute; inset: -50%; background: repeating-conic-gradient(from 0deg at 50% 50%, #ffffff30 0 3deg, transparent 3deg 9deg); animation: fm-lines 2s linear forwards; }
.fm-band { position: relative; width: 140%; padding: 14px 0 12px; text-align: center; transform: skewY(-6deg); background: linear-gradient(90deg, #ff8fb8, #c79bff 55%, #7fd0ff); color: #fff; box-shadow: 0 10px 34px #0007; animation: fm-band 2s cubic-bezier(.2,.9,.25,1) forwards; }
.fm-band b { display: block; font-size: 30px; font-style: italic; font-weight: 900; letter-spacing: .06em; text-shadow: 3px 3px 0 #8a6cd6aa; }
.fm-band span { font-size: 12px; letter-spacing: .2em; }
@keyframes fm-ripe { 0%,100% { transform: translateY(0) scale(1); } 50% { transform: translateY(-3px) scale(1.12); } }
@keyframes fm-sway { 0%,100% { transform: rotate(-4deg); } 50% { transform: rotate(4deg); } }
@keyframes fm-pop { from { transform: scale(.2); } to { transform: scale(1); } }
@keyframes fm-shake { 0%,100% { transform: none; } 25% { transform: translateX(-4px); } 75% { transform: translateX(4px); } }
@keyframes fm-float-up { from { opacity: 1; transform: translateY(0) scale(.8); } 20% { transform: translateY(-6px) scale(1.15); } to { opacity: 0; transform: translateY(-38px) scale(1); } }
@keyframes fm-burst { from { opacity: 1; transform: translate(0,0) scale(.6) rotate(0); } to { opacity: 0; transform: translate(var(--dx), var(--dy)) scale(1.2) rotate(180deg); } }
@keyframes fm-bump { 50% { transform: scale(1.18); } }
@keyframes fm-hen { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-3px); } }
@keyframes fm-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes fm-twinkle { 0%,100% { opacity: .25; transform: scale(.7); } 50% { opacity: 1; transform: scale(1.2); } }
@keyframes fm-glow { 0%,100% { transform: scale(1); opacity: .9; } 50% { transform: scale(1.08); opacity: 1; } }
@keyframes fm-cloud { from { transform: translateX(-80px); } to { transform: translateX(560px); } }
@keyframes fm-petal { 0% { transform: translate(0,-10px) rotate(0); } 50% { transform: translate(26px,80px) rotate(200deg); } 100% { transform: translate(-14px,190px) rotate(420deg); } }
@keyframes fm-mbob { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-3px); } }
@keyframes fm-tail { 0%,100% { transform: rotate(-4deg); } 50% { transform: rotate(5deg); } }
@keyframes fm-blink { 0%,92%,100% { transform: scaleY(1); } 95% { transform: scaleY(.1); } }
@keyframes fm-jump { 0%,100% { transform: translateY(0); } 40% { transform: translateY(-12px) scale(1.04,.98); } }
@keyframes fm-nextblink { 50% { transform: translateY(2px); opacity: .5; } }
@keyframes fm-bannerbg { 0% { background: #0000; } 15%,80% { background: #14101f88; } 100% { background: #0000; } }
@keyframes fm-lines { from { transform: rotate(0) scale(.6); opacity: 0; } 20% { opacity: 1; } to { transform: rotate(40deg) scale(1.4); opacity: 0; } }
@keyframes fm-band { 0% { transform: skewY(-6deg) translateX(-130%); } 22% { transform: skewY(-6deg) translateX(0); } 78% { transform: skewY(-6deg) translateX(0) scale(1.03); opacity: 1; } 100% { transform: skewY(-6deg) translateX(130%); opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .fm * { animation: none !important; } }

/* ===== v2.8: расширенная ферма ===== */
.fm-mascot .m-ears, .fm-mascot .m-flower { display: none; }
.fm-mascot[data-acc="ears"] .m-ears, .fm-mascot[data-acc="flower"] .m-flower { display: inline; }
.fm-layout { display: grid; gap: 14px; }
.lt-wrap[data-size="xl"] .fm-layout { grid-template-columns: 250px minmax(0, 1fr); align-items: start; }
.lt-wrap[data-size="xl"] .fm-scene { flex-direction: column; align-items: center; padding: 26px 14px 26px; min-height: 0; position: sticky; top: 0; }
.lt-wrap[data-size="xl"] .fm-vn { width: 100%; margin-bottom: 18px; }
.lt-wrap[data-size="xl"] .fm-mascot { width: 150px; height: 164px; }
.lt-wrap[data-size="xl"] .fm-field { grid-template-columns: repeat(6, 1fr); }
.fm-main { display: grid; gap: 12px; min-width: 0; }
.fm-tabs { display: flex; gap: 4px; padding: 3px; border: 1px solid var(--p-line); border-radius: 14px; background: color-mix(in srgb, var(--p-surface) 60%, transparent); }
.fm-tabs button { flex: 1; border: 0; background: 0; color: var(--p-muted); font: inherit; font-size: 11.5px; padding: 7px 4px; border-radius: 11px; cursor: pointer; transition: background .2s, color .2s; white-space: nowrap; }
.fm-tabs button:hover { color: var(--p-ink); }
.fm-tabs button[aria-selected="true"] { background: linear-gradient(135deg, #ff8fb833, #c79bff33); color: var(--p-ink); box-shadow: inset 0 0 0 1px #ff8fb855; }
.fm-pane { display: none; gap: 12px; animation: fm-fade .35s ease; }
.fm-pane.on { display: grid; }
.fm-tools { grid-template-columns: repeat(auto-fill, minmax(86px, 1fr)); }
.fm-tool .c { font-size: 9px; }
.fm-tool .n { font-size: 10px; }
.fm-tool[data-kind="util"] { border-style: dashed; }
.fm-section { display: grid; gap: 8px; }
.fm-cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap: 8px; }
.fm-card { display: grid; gap: 6px; padding: 10px 12px; border: 1px solid var(--p-line); border-radius: 16px; background: color-mix(in srgb, var(--p-surface) 55%, transparent); align-content: start; }
.fm-card.max { border-color: #ff8fb866; }
.fm-card h4 { margin: 0; font-size: 12px; font-weight: 600; display: flex; align-items: center; justify-content: space-between; gap: 6px; }
.fm-card p { margin: 0; font-size: 10.5px; color: var(--p-muted); line-height: 1.4; }
.fm-pips { display: flex; gap: 3px; }
.fm-pips i { width: 8px; height: 8px; border-radius: 50%; background: var(--p-line); }
.fm-pips i.on { background: linear-gradient(135deg, #ff8fb8, #c79bff); box-shadow: 0 0 6px #ff8fb866; }
.fm-looks { display: flex; flex-wrap: wrap; gap: 6px; }
.fm-look { position: relative; display: inline-flex; align-items: center; gap: 6px; padding: 5px 9px 5px 6px; border: 1px solid var(--p-line); border-radius: 20px; background: transparent; color: var(--p-ink); font: inherit; font-size: 10.5px; cursor: pointer; transition: border-color .2s, transform .15s; }
.fm-look:hover { border-color: #ff9fc9; transform: translateY(-1px); }
.fm-look[aria-pressed="true"] { border-color: #ff8fb8; background: linear-gradient(135deg, #ff8fb81f, #c79bff1f); }
.fm-look .sw { width: 14px; height: 14px; border-radius: 50%; border: 1px solid #0003; display: inline-flex; align-items: center; justify-content: center; font-size: 10px; }
.fm-look .pr { color: var(--p-muted); font-size: 9.5px; }
.fm-prof { display: grid; gap: 12px; }
.fm-prof-head { display: flex; align-items: center; gap: 14px; padding: 12px 14px; border-radius: 18px; background: linear-gradient(135deg, #ffd3e8aa, #e1d2ffaa, #c8e6ffaa); color: #3a2f4f; position: relative; overflow: hidden; }
.fm-avatar { width: 74px; height: 74px; flex: none; border-radius: 50%; background: #fff8; border: 2px solid #fff; overflow: hidden; box-shadow: 0 4px 12px #8a6cd633; }
.fm-avatar svg { width: 100%; height: 100%; display: block; }
.fm-prof-info { min-width: 0; display: grid; gap: 3px; }
.fm-name-in { width: 100%; max-width: 190px; border: 0; border-bottom: 1px dashed #8a6cd688; background: transparent; font: inherit; font-size: 16px; font-weight: 700; color: #3a2f4f; padding: 0 0 2px; }
.fm-name-in:focus { outline: 0; border-bottom-color: #ff6fa5; }
.fm-rank { font-size: 11px; letter-spacing: .06em; }
.fm-prof-xp { height: 6px; border-radius: 6px; background: #fff9; overflow: hidden; margin-top: 2px; }
.fm-prof-xp i { display: block; height: 100%; background: linear-gradient(90deg, #ff8fb8, #c79bff); width: 0; }
.fm-since { font-size: 10px; opacity: .75; }
.fm-flag { position: absolute; top: 8px; right: 10px; font-size: 10px; padding: 2px 8px; border-radius: 10px; background: #ffb4a8; color: #5a1d12; }
.fm-stats { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 6px; }
.fm-stat-i { display: grid; gap: 1px; padding: 8px 10px; border: 1px solid var(--p-line); border-radius: 12px; }
.fm-stat-i b { font-size: 14px; font-variant-numeric: tabular-nums; }
.fm-stat-i span { font-size: 10px; color: var(--p-muted); }
.fm-crops { display: flex; flex-wrap: wrap; gap: 6px; }
.fm-crops span { padding: 3px 9px; border: 1px solid var(--p-line); border-radius: 14px; font-size: 11px; font-variant-numeric: tabular-nums; }
.fm-crops span.zero { opacity: .35; }
.fm-ach { display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: 6px; }
.fm-ach-i { display: grid; grid-template-columns: 28px 1fr; gap: 8px; align-items: center; padding: 7px 10px; border: 1px solid var(--p-line); border-radius: 12px; opacity: .55; }
.fm-ach-i.on { opacity: 1; border-color: #ffd86b99; background: linear-gradient(135deg, #ffd86b14, transparent); }
.fm-ach-i .ic { font-size: 20px; text-align: center; filter: grayscale(1); }
.fm-ach-i.on .ic { filter: none; }
.fm-ach-i b { display: block; font-size: 11px; font-weight: 600; }
.fm-ach-i small { color: var(--p-muted); font-size: 9.5px; }
.fm-actions { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.fm-btn.primary { border-color: #ff8fb8; background: linear-gradient(135deg, #ff8fb826, #c79bff26); }
.fm-friend { display: grid; gap: 6px; }
.fm-friend textarea { width: 100%; min-height: 48px; resize: vertical; padding: 8px 10px; border: 1px solid var(--p-line); border-radius: 10px; background: color-mix(in srgb, var(--p-surface) 70%, transparent); color: var(--p-ink); font: 10.5px/1.4 Consolas, monospace; user-select: text; }
.fm-friend-card { padding: 12px 14px; border: 1px solid #c79bff88; border-radius: 16px; background: linear-gradient(135deg, #c79bff14, #ff8fb814); display: grid; gap: 8px; }
.fm-friend-card h4 { margin: 0; font-size: 14px; }
.fm-warn { color: #ee8a7d; font-size: 11px; }
.fm-note { font-size: 10px; color: var(--p-muted); }
@media (prefers-reduced-motion: reduce) { .fm-pane { animation: none; } }
.lt-wrap[data-size] .fm-avatar svg.fm-av { width: 100%; height: 100%; cursor: default; }
.fm [hidden] { display: none !important; }
.fm-seasons { display: inline-flex; gap: 2px; padding: 2px; border: 1px solid var(--p-line); border-radius: 12px; }
.fm-seasons button { border: 0; background: 0; color: var(--p-muted); font: inherit; font-size: 10.5px; padding: 4px 9px; border-radius: 9px; cursor: pointer; transition: background .2s, color .2s; }
.fm-seasons button:hover { color: var(--p-ink); }
.fm-seasons button[aria-pressed="true"] { background: var(--p-surface-2); color: var(--p-ink); }
.fm-mascot .m-win, .fm-mascot .m-snowfl, .fm-trees { display: none; }
.fm[data-season="winter"] .fm-mascot .m-win { display: inline; }
.fm[data-season="winter"] .fm-mascot .m-sum { display: none; }
.fm[data-season="winter"] .fm-mascot[data-acc="flower"] .m-flower { display: none; }
.fm[data-season="winter"] .fm-mascot[data-acc="flower"] .m-snowfl { display: inline; }
.fm[data-season="winter"] .fm-mascot .m-blush { opacity: .8; }
.fm[data-season="winter"] .fm-scene { background: linear-gradient(180deg, #a9c8ee 0%, #d3e3fa 52%, #f0f6ff 100%); color: #2c3a55; }
.fm[data-season="winter"] .fm-scene:after { background: linear-gradient(#ffffff, #d9e6f8); }
.fm[data-season="winter"] .fm-sun { background: radial-gradient(circle, #ffffff 0 26%, #e8f2ffa0 52%, transparent 72%); }
.fm[data-season="winter"] .fm-cloud { background: #ffffffd8; }
.fm[data-season="winter"] .fm-jp { text-shadow: 0 1px 3px #4f7fc088; }
.fm[data-season="winter"] .fm-petal { width: 6px; height: 6px; border-radius: 50%; background: #fff; box-shadow: 0 0 6px #fff; opacity: .95; }
.fm[data-season="winter"] .fm-trees { display: block; position: absolute; right: 8px; bottom: 16px; width: 132px; height: 66px; z-index: 1; pointer-events: none;
  background: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 60'><g fill='%23496f86'><path d='M14 60 L28 16 L42 60Z'/><path d='M52 60 L68 4 L84 60Z'/><path d='M92 60 L104 26 L116 60Z'/></g><g fill='%23ffffff'><path d='M20 38 L28 16 L36 38 Q28 33 20 38Z'/><path d='M58 28 L68 4 L78 28 Q68 22 58 28Z'/><path d='M96 42 L104 26 L112 42 Q104 38 96 42Z'/></g></svg>") center / contain no-repeat; }
.fm[data-season="winter"] .fm-name { background: linear-gradient(90deg, #5f9fff, #9fd0ff); box-shadow: 0 2px 6px #5f9fff66; }
.fm[data-season="winter"] .fm-vn { border-color: #9cc3f5; box-shadow: 0 6px 18px #4f7fc033; }
.fm[data-season="winter"] .fm-next { color: #5f9fff; }
.fm[data-season="winter"] .fm-xp i { background: linear-gradient(90deg, #5f9fff, #a9e0ff); }
.fm[data-season="winter"] .fm-tool:hover, .fm[data-season="winter"] .fm-plot:hover { border-color: #9cc3f5; }
.fm[data-season="winter"] .fm-tool[aria-pressed="true"] { border-color: #7fb4ff; background: linear-gradient(180deg, #7fb4ff1f, #cfe6ff1f); box-shadow: 0 0 0 1px #7fb4ff55; }
.fm[data-season="winter"] .fm-tabs button[aria-selected="true"] { background: linear-gradient(135deg, #5f9fff33, #bfe6ff33); box-shadow: inset 0 0 0 1px #5f9fff55; }
.fm[data-season="winter"] .fm-btn:hover:not([disabled]) { border-color: #7fb4ff; }
.fm[data-season="winter"] .fm-plot { background: linear-gradient(180deg, #8d93a640, #4b5266a0); border-color: #a9c3e855; }
.fm[data-season="winter"] .fm-plot:before { content: ""; position: absolute; left: -1px; right: -1px; top: -1px; height: 9px; background: #fff; border-radius: 0 0 14px 14px / 0 0 9px 9px; opacity: .93; }
.fm[data-season="winter"] .fm-plot .e, .fm[data-season="winter"] .fm-plot .cap { position: relative; z-index: 1; }
.fm[data-season="winter"] .fm-plot.locked { background: transparent; }
.fm[data-season="winter"] .fm-plot.locked:before { display: none; }
.fm[data-season="winter"] .fm-plot.ripe { border-color: #8fd0ff; box-shadow: 0 0 0 1px #8fd0ff, 0 0 20px #8fd0ff66; }
.fm[data-season="winter"] .fm-plot.ripe:after { color: #bfe6ff; }
.fm[data-season="winter"] .fm-plot .bar i { background: linear-gradient(90deg, #5f9fff, #bfe6ff); }
.fm[data-season="winter"] .fm-float { color: #4a86d8; }
.fm[data-season="winter"] .fm-spark { color: #bfe6ff; }
.fm[data-season="winter"] .fm-band { background: linear-gradient(90deg, #5f9fff, #9fd0ff 55%, #e7f4ff); }
.fm[data-season="winter"] .fm-band b { text-shadow: 3px 3px 0 #2c5fb7aa; }


/* ===== v3.1: спокойное оформление без пастели и свечения ===== */
.fm[data-season] { gap: 12px; }
.fm[data-season] .fm-scene { border-radius: 4px; background: #c3d3e3; color: #26364d; padding: 18px 12px 16px 10px; }
.fm[data-season="summer"] .fm-scene { background: #cfdfba; color: #2f3d22; }
.fm[data-season] .fm-scene:after { left: 0; right: 0; bottom: 0; height: 14px; border-radius: 0; background: #f2f6fa; }
.fm[data-season="summer"] .fm-scene:after { background: #8fb36a; }
.fm[data-season] .fm-sun, .fm[data-season] .fm-jp, .fm[data-season] .fm-star, .fm[data-season] .fm-next { display: none; }
.fm[data-season] .fm-cloud { opacity: .55; filter: none; }
.fm[data-season] .fm-mascot { filter: none; }
.fm[data-season] .fm-mascot:hover, .fm[data-season] .fm-mascot:active { transform: none; }
.fm[data-season] .fm-vn { border-radius: 4px; background: var(--p-surface); color: var(--p-ink); border: 1px solid var(--p-line); box-shadow: none; padding: 16px 12px 10px; }
.fm[data-season] .fm-name { background: var(--p-accent); color: var(--p-accent-ink); border-radius: 3px; box-shadow: none; padding: 1px 9px; font-weight: 600; letter-spacing: 0; }
.fm[data-season] .fm-xp { border-radius: 0; height: 4px; }
.fm[data-season] .fm-xp i, .fm[data-season] .fm-prof-xp i, .fm[data-season] .fm-plot .bar i { background: var(--p-accent); }
.fm[data-season] .fm-lv b { color: var(--p-accent); }
.fm[data-season] :is(.fm-tool, .fm-card, .fm-an, .fm-stat-i, .fm-look, .fm-field, .fm-ach-i, .fm-friend-card, .fm-btn, .fm-seasons, .fm-friend textarea) { border-radius: 4px; }
.fm[data-season] .fm-crops span { border-radius: 3px; }
.fm[data-season] .fm-seasons button { border-radius: 3px; }
.fm[data-season] .fm-tool:hover, .fm[data-season] .fm-look:hover, .fm[data-season] .fm-plot:hover { transform: none; border-color: var(--p-accent); }
.fm[data-season] .fm-tool[aria-pressed="true"], .fm[data-season] .fm-look[aria-pressed="true"] { background: var(--p-surface-2); border-color: var(--p-accent); box-shadow: inset 0 -2px 0 var(--p-accent); }
.fm[data-season] .fm-field { background: var(--p-surface); padding: 10px; gap: 6px; }
.fm[data-season] .fm-plot { border-radius: 3px; background: #6b5443; border-color: #4d3b2e; color: #f1e7da; }
.fm[data-season="winter"] .fm-plot { background: #596070; border-color: #434a58; }
.fm[data-season] .fm-plot .cap { color: #e6d9c8; }
.fm[data-season] .fm-plot.locked { background: transparent; border: 1px dashed var(--p-line); color: var(--p-muted); }
.fm[data-season] .fm-plot.ripe { border-color: #e0b640; box-shadow: none; outline: 2px solid #e0b640; outline-offset: -2px; }
.fm[data-season] .fm-plot.ripe:after { color: #f0cd63; }
.fm[data-season] .fm-plot.ripe .e, .fm[data-season] .fm-plot.grow .e { animation: none; }
.fm[data-season] .fm-float { color: var(--p-accent); } .fm[data-season] .fm-spark { color: #e0b640; text-shadow: none; }
.fm[data-season] .fm-pips i.on { background: var(--p-accent); box-shadow: none; }
.fm[data-season] .fm-cap { text-transform: none; letter-spacing: 0; font-size: 12px; font-weight: 700; color: var(--p-ink); }
.fm[data-season] .fm-tabs { padding: 0; gap: 0; border: 0; border-bottom: 1px solid var(--p-line); border-radius: 0; background: none; }
.fm[data-season] .fm-tabs button { border-radius: 0; padding: 8px 6px; border-bottom: 2px solid transparent; margin-bottom: -1px; font-size: 12px; }
.fm[data-season] .fm-tabs button[aria-selected="true"] { background: none; box-shadow: none; border-bottom-color: var(--p-accent); color: var(--p-ink); }
.fm[data-season] .fm-pane { animation: none; }
.fm[data-season] .fm-prof-head { border-radius: 4px; background: var(--p-surface); color: var(--p-ink); border: 1px solid var(--p-line); }
.fm[data-season] .fm-avatar { border-radius: 4px; box-shadow: none; border: 1px solid var(--p-line); background: var(--p-surface-2); }
.fm[data-season] .fm-name-in { color: var(--p-ink); border-bottom: 1px solid var(--p-line); }
.fm[data-season] .fm-prof-xp { border-radius: 0; background: var(--p-line); height: 4px; }
.fm[data-season] .fm-since { color: var(--p-muted); opacity: 1; }
.fm[data-season] .fm-btn:hover:not([disabled]) { border-color: var(--p-accent); background: var(--p-surface-2); }
.fm[data-season] .fm-btn.primary { background: var(--p-accent); color: var(--p-accent-ink); border-color: var(--p-accent); }
.fm[data-season] .fm-ach-i.on { background: var(--p-surface-2); border-color: var(--p-accent); }
.fm[data-season] .fm-friend-card { background: var(--p-surface); border-color: var(--p-line); }
.fm[data-season] .fm-card.max { border-color: var(--p-accent); }
.fm[data-season] .fm-banner:before { display: none; }
.fm[data-season] .fm-band { transform: none; border-radius: 0; background: var(--p-accent); color: var(--p-accent-ink); animation: fm-fade .4s ease; }
.fm[data-season] .fm-band b { font-style: normal; font-weight: 700; font-size: 20px; letter-spacing: 0; text-shadow: none; }
.fm[data-season] .fm-band span { letter-spacing: 0; }

/* ===== v3.3: новая Хару — крупнее, с анимацией тела, волос и одежды ===== */
.fm[data-season] .fm-scene { min-height: 250px; padding: 14px 14px 14px 10px; gap: 14px; }
.fm[data-season] .fm-mascot { width: 168px; height: 235px; margin-bottom: -6px; }
.fm[data-season] .fm-vn { margin-bottom: 18px; }
.fm-mascot .m-bob { animation: fm-breath 3.4s ease-in-out infinite; transform-origin: 100px 268px; }
.fm-mascot .m-head { animation: fm-headtilt 5.4s ease-in-out infinite; transform-origin: 100px 138px; }
.fm-mascot .m-hairback { animation: fm-hairsway 4.6s ease-in-out infinite; transform-origin: 100px 70px; }
.fm-mascot .m-tail { animation: fm-tailsway 3.6s ease-in-out infinite; transform-origin: 100px 60px; transform-box: view-box; }
.fm-mascot .m-tail.l { transform-origin: 66px 60px; } .fm-mascot .m-tail.r { transform-origin: 134px 60px; animation-delay: -1.8s; }
.fm-mascot .m-lock.l { animation: fm-lock 3.8s ease-in-out infinite; transform-origin: 56px 92px; }
.fm-mascot .m-lock.r { animation: fm-lock 3.8s ease-in-out infinite reverse; transform-origin: 144px 92px; }
.fm-mascot .m-ahoge { animation: fm-ahoge 2.6s ease-in-out infinite; transform-origin: 99px 42px; }
.fm-mascot .m-arm.l { animation: fm-armsway 4.2s ease-in-out infinite; transform-origin: 74px 152px; }
.fm-mascot .m-arm.r { animation: fm-armsway 4.2s ease-in-out infinite reverse; transform-origin: 126px 152px; }
.fm-mascot .m-skirt { animation: fm-skirt 4.2s ease-in-out infinite; transform-origin: 100px 176px; }
.fm-mascot .m-scarftail { animation: fm-scarf 2.6s ease-in-out infinite; transform-origin: 116px 154px; }
.fm-mascot .m-blink { animation: fm-blink 4.6s infinite; }
.fm-mascot .m-brow { transform-box: fill-box; transform-origin: center; transition: transform .25s; }
.fm-mascot[data-mood="sad"] .m-brow.l { transform: rotate(-14deg) translateY(1px); } .fm-mascot[data-mood="sad"] .m-brow.r { transform: rotate(14deg) translateY(1px); }
.fm-mascot[data-mood="wow"] .m-brow { transform: translateY(-4px); }
.fm-mascot[data-mood="joy"] .m-brow, .fm-mascot[data-mood="happy"] .m-brow { transform: translateY(-1px); }
.fm-mascot[data-mood="joy"] .m-arm.r, .fm-mascot[data-mood="wink"] .m-arm.r { animation: fm-wave .55s ease-in-out infinite alternate; transform-origin: 126px 152px; }
.fm-mascot[data-mood="wow"] .m-arm.l, .fm-mascot[data-mood="wow"] .m-arm.r { animation: fm-wow .5s ease-in-out 2; }
.fm-mascot[data-mood="shy"] .m-head { animation: fm-shy 2s ease-in-out infinite; }
.fm-mascot[data-mood="sleepy"] .m-head { animation: fm-nod 3.2s ease-in-out infinite; }
.fm-mascot[data-mood="sad"] .m-head { animation: none; transform: rotate(-3deg) translateY(2px); }
@keyframes fm-breath { 0%, 100% { transform: translateY(0) scale(1, 1); } 50% { transform: translateY(-2px) scale(1.004, 1.012); } }
@keyframes fm-headtilt { 0%, 100% { transform: rotate(-1.4deg); } 50% { transform: rotate(1.4deg); } }
@keyframes fm-hairsway { 0%, 100% { transform: rotate(-1.2deg) skewX(-1deg); } 50% { transform: rotate(1.2deg) skewX(1deg); } }
@keyframes fm-tailsway { 0%, 100% { transform: rotate(-3.5deg); } 50% { transform: rotate(4deg); } }
@keyframes fm-lock { 0%, 100% { transform: rotate(-3deg); } 50% { transform: rotate(3.4deg); } }
@keyframes fm-ahoge { 0%, 100% { transform: rotate(-9deg); } 50% { transform: rotate(10deg); } }
@keyframes fm-armsway { 0%, 100% { transform: rotate(2.4deg); } 50% { transform: rotate(-2.4deg); } }
@keyframes fm-skirt { 0%, 100% { transform: skewX(-1.2deg); } 50% { transform: skewX(1.2deg); } }
@keyframes fm-scarf { 0%, 100% { transform: rotate(-4deg); } 50% { transform: rotate(6deg); } }
@keyframes fm-wave { from { transform: rotate(-150deg); } to { transform: rotate(-122deg); } }
@keyframes fm-wow { 0%, 100% { transform: rotate(0); } 50% { transform: rotate(-26deg); } }
@keyframes fm-shy { 0%, 100% { transform: rotate(3deg) translateY(1px); } 50% { transform: rotate(5deg) translateY(2px); } }
@keyframes fm-nod { 0%, 100% { transform: rotate(0) translateY(0); } 50% { transform: rotate(5deg) translateY(4px); } }
.fm[data-season] .fm-avatar .fm-mascot { width: 100%; height: 100%; margin: 0; filter: none; }
.fm-avatar .fm-mascot * { animation: none !important; }
`;

  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const xpNeed = (lvl) => Math.round(20 * Math.pow(lvl, 1.5));
  const nf = (n) => Math.round(n).toLocaleString('ru-RU');
  const rid = () => Math.random().toString(16).slice(2, 10) + Math.random().toString(16).slice(2, 10);
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const cleanName = (v) => String(v || '').replace(/<[^>]*>/g, '').replace(/[<>&"'`\\\/]/g, '').replace(/\s+/g, ' ').trim().slice(0, 16);

  function fmt(ms) {
    const s = Math.max(0, Math.ceil(ms / 1000));
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  }
  function fmtTime(sec) {
    const m = Math.floor(sec / 60), h = Math.floor(m / 60);
    return h ? h + ' ч ' + (m % 60) + ' мин' : m + ' мин';
  }
  function levelOf(total) {
    let lvl = 1, rem = total;
    while (rem >= xpNeed(lvl) && lvl < 999) { rem -= xpNeed(lvl); lvl++; }
    return { level: lvl, xp: rem };
  }
  function xpFor(level, xp) { let t = xp; for (let l = 1; l < level; l++) t += xpNeed(l); return t; }

  function fresh(tamper) {
    const now = Date.now();
    const cosOwn = {}; const wear = {};
    Object.keys(COSMETICS).forEach((k) => { cosOwn[k] = [COSMETICS[k].items[0].id]; wear[k] = COSMETICS[k].items[0].id; });
    return {
      v: 3, uid: rid(), createdAt: now, rev: 0, name: 'Сэмпай',
      coins: 20, earned: 0, spent: 0, xpTotal: 0, level: 1, xp: 0,
      plots: Array.from({ length: PLOTS }, (_, i) => ({ open: i < START_PLOTS, crop: null, at: 0, dur: 0, watered: false, fert: false })),
      animals: { hen: [], cow: [], sheep: [] }, prodAt: { hen: now, cow: now, sheep: now },
      items: { fert: 0 }, up: { can: 0, stock: 0, pen: 0 }, cos: { own: cosOwn, wear },
      stats: { crops: {}, prod: { hen: 0, cow: 0, sheep: 0 }, bred: 0, planted: 0, watered: 0, fert: 0, maxCoins: 20, playSec: 0, days: 1, lastDay: today() },
      harvested: 0, pats: 0, seenAt: now, tamper: tamper || 0
    };
  }

  function sanitize(raw) {
    const base = fresh();
    if (!raw || typeof raw !== 'object') return base;
    const nowTs = Date.now();
    const num = (v, d, lo, hi) => { v = Number(v); return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d; };
    const int = (v, d, lo, hi) => Math.floor(num(v, d, lo, hi));
    base.uid = typeof raw.uid === 'string' && /^[a-f0-9]{6,32}$/.test(raw.uid) ? raw.uid : base.uid;
    base.createdAt = num(raw.createdAt, nowTs, 0, nowTs + 86400000);
    base.rev = int(raw.rev, 0, 0, 1e12);
    base.name = cleanName(raw.name) || 'Сэмпай';
    base.coins = int(raw.coins, 20, 0, 1e13);
    base.earned = int(raw.earned, 0, 0, 1e13);
    base.spent = int(raw.spent, 0, 0, 1e13);
    base.xpTotal = int(raw.xpTotal, 0, 0, 1e13);
    const lv = levelOf(base.xpTotal); base.level = lv.level; base.xp = lv.xp;
    base.harvested = int(raw.harvested, 0, 0, 1e12);
    base.pats = int(raw.pats, 0, 0, 1e12);
    base.seenAt = num(raw.seenAt, nowTs, 0, nowTs + 86400000);
    base.tamper = int(raw.tamper, 0, 0, 1e6);
    if (Array.isArray(raw.plots)) {
      base.plots = base.plots.map((d, i) => {
        const p = raw.plots[i];
        if (!p || typeof p !== 'object') return d;
        const crop = CROPS.some((c) => c.id === p.crop) ? p.crop : null;
        return {
          open: !!p.open || i < START_PLOTS, crop,
          at: crop ? num(p.at, nowTs, 0, nowTs + 1000) : 0,
          dur: crop ? num(p.dur, 1000, 1000, 7200000) : 0,
          watered: crop ? !!p.watered : false, fert: crop ? !!p.fert : false
        };
      });
    }
    const maxList = BASE_HEAD + 2;
    ANIMALS.forEach((a) => {
      let list = raw.animals && Array.isArray(raw.animals[a.id]) ? raw.animals[a.id] : null;
      if (!list && a.id === 'hen' && Number(raw.hens) > 0) list = new Array(Math.min(BASE_HEAD, Math.floor(Number(raw.hens)))).fill(0);
      base.animals[a.id] = (list || []).slice(0, maxList).map((t) => num(t, 0, 0, nowTs));
      const p = raw.prodAt && a.id in raw.prodAt ? raw.prodAt[a.id] : (a.id === 'hen' ? raw.eggAt : nowTs);
      base.prodAt[a.id] = num(p, nowTs, 0, nowTs + 1000);
    });
    if (raw.items) base.items.fert = int(raw.items.fert, 0, 0, 99999);
    if (raw.up) UPGRADES.forEach((u) => { base.up[u.id] = int(raw.up[u.id], 0, 0, u.max); });
    if (raw.cos && raw.cos.own) {
      Object.keys(COSMETICS).forEach((k) => {
        const ids = COSMETICS[k].items.map((i) => i.id);
        const own = Array.isArray(raw.cos.own[k]) ? raw.cos.own[k].filter((x) => ids.includes(x)) : [];
        if (!own.includes(ids[0])) own.unshift(ids[0]);
        base.cos.own[k] = Array.from(new Set(own));
        const w = raw.cos.wear && raw.cos.wear[k];
        base.cos.wear[k] = base.cos.own[k].includes(w) ? w : ids[0];
      });
    }
    if (raw.stats && typeof raw.stats === 'object') {
      const st = raw.stats;
      CROPS.forEach((c) => { const n = int(st.crops && st.crops[c.id], 0, 0, 1e12); if (n) base.stats.crops[c.id] = n; });
      ANIMALS.forEach((a) => { base.stats.prod[a.id] = int(st.prod && st.prod[a.id], 0, 0, 1e12); });
      ['bred', 'planted', 'watered', 'fert', 'playSec'].forEach((k) => { base.stats[k] = int(st[k], 0, 0, 1e12); });
      base.stats.maxCoins = int(st.maxCoins, base.coins, 0, 1e13);
      base.stats.days = int(st.days, 1, 1, 100000);
      base.stats.lastDay = /^\d{4}-\d\d-\d\d$/.test(st.lastDay) ? st.lastDay : today();
    }
    if (base.stats.maxCoins < base.coins) base.stats.maxCoins = base.coins;
    return base;
  }

  // старые сохранения (без подписи) переносятся один раз, с жёсткими потолками
  function migrateLegacy(raw, tam) {
    const S = sanitize(raw);
    const now = Date.now();
    const lvl = Math.min(15, Math.max(1, Math.floor(Number(raw.level) || 1)));
    let xpTotal = xpFor(lvl, lvl === Math.floor(Number(raw.level) || 1) ? Math.max(0, Math.floor(Number(raw.xp) || 0)) : 0);
    const pats = Math.min(200, S.pats);
    let earned = Math.min(60000, S.earned) + pats;
    let coins = Math.min(6000, S.coins, 20 + earned);
    xpTotal = Math.min(xpTotal, Math.floor(80 + earned * 0.6));
    S.earned = earned; S.coins = coins; S.spent = 20 + earned - coins;
    S.xpTotal = xpTotal;
    const lv = levelOf(xpTotal); S.level = lv.level; S.xp = lv.xp;
    S.createdAt = now - Math.round((earned / 20 + 3600) * 1000);
    S.stats.maxCoins = Math.max(coins, 20);
    S.tamper = Math.max(S.tamper, tam || 0);
    return S;
  }

  const hasChrome = typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local;
  const store = {
    get(cb) {
      if (hasChrome) chrome.storage.local.get([KEY, BAK, MIG, TAM, SEA], (d) => cb(d || {}));
      else { try { cb({ [KEY]: JSON.parse(localStorage.getItem(KEY)), [BAK]: JSON.parse(localStorage.getItem(BAK)), [MIG]: localStorage.getItem(MIG) === '1', [TAM]: Number(localStorage.getItem(TAM)) || 0, [SEA]: localStorage.getItem(SEA) || '' }); } catch (_) { cb({}); } }
    },
    set(obj) {
      if (hasChrome) chrome.storage.local.set(obj);
      else { try { Object.keys(obj).forEach((k) => localStorage.setItem(k, typeof obj[k] === 'object' ? JSON.stringify(obj[k]) : String(obj[k] === true ? 1 : obj[k]))); } catch (_) {} }
    }
  };

  const signedOk = (raw) => { const g = G(); return !!(g && raw && typeof raw === 'object' && raw.sig && g.verifyState(raw)); };

  function resolve(data) {
    const raw = data[KEY], bak = data[BAK], mig = !!data[MIG], tam = Number(data[TAM]) || 0;
    if (!raw) { const S = fresh(tam); return { S, note: 'new' }; }
    if (signedOk(raw)) return { S: sanitize(raw), note: 'ok' };
    if (!raw.sig && !mig && (Number(raw.v) || 1) < 3 && typeof raw === 'object') return { S: migrateLegacy(raw, tam), note: 'migrated' };
    if (signedOk(bak)) { const S = sanitize(bak); S.tamper = Math.max(S.tamper, tam) + 1; return { S, note: 'restored' }; }
    const S = fresh(tam + 1); return { S, note: 'reset' };
  }

  function mount(container, options) {
    const opts = options || {};
    const myId = Math.random().toString(36).slice(2);
    let S = fresh();
    let tool = 'carrot', view = 'field';
    let timer = 0, saveTimer = 0, typeTimer = 0, moodTimer = 0, bannerTimer = 0;
    let loaded = false, resetArmed = 0, lastAct = Date.now(), nextIdle = Date.now() + 25000, lastPat = 0, playAcc = 0;
    let leveled = false, barnSig = '', friendOpen = false;
    const prevAdults = {};

    container.textContent = '';
    const style = document.createElement('style');
    style.textContent = CSS;
    container.appendChild(style);

    const root = document.createElement('div');
    root.className = 'fm';
    let season = 'winter';
    root.dataset.season = season;
    root.innerHTML = `
      <div class="fm-top">
        <button type="button" class="fm-back" data-r="back">← К настройкам</button>
        <div class="fm-seasons" data-r="seasons"><button type="button" data-season="winter">❄ Зима</button><button type="button" data-season="summer">☀ Лето</button></div>
        <div class="fm-stat">
          <span class="fm-coins" data-r="coinsBox">🪙 <b data-r="coins">0</b></span>
          <span class="fm-lv">Ур. <b data-r="lvl">1</b></span>
          <div class="fm-xp" title="Опыт"><i data-r="xp"></i></div>
        </div>
      </div>
      <div class="fm-layout">
        <div class="fm-scene" data-r="scene">
          <span class="fm-jp" data-r="jp">冬の農場</span>
          <span class="fm-sun"></span><span class="fm-trees"></span>
          <span class="fm-cloud" style="top:26px;animation-delay:-8s"></span>
          <span class="fm-cloud" style="top:52px;width:40px;animation-duration:55s;animation-delay:-30s"></span>
          <span class="fm-star" style="top:30px;left:42%">✦</span>
          <span class="fm-star" style="top:62px;left:68%;animation-delay:-1s;font-size:9px">✧</span>
          <span class="fm-star" style="top:20px;left:86%;animation-delay:-1.6s">✦</span>
          <div data-r="mascotBox">${MASCOT}</div>
          <div class="fm-vn">
            <span class="fm-name">Хару</span>
            <div class="fm-say" data-r="say"></div>
            <span class="fm-next" data-r="next">▼</span>
          </div>
        </div>
        <div class="fm-main">
          <div class="fm-tabs" role="tablist" data-r="tabs">
            <button type="button" role="tab" data-view="field">🌾 Огород</button>
            <button type="button" role="tab" data-view="yard">🐾 Двор</button>
            <button type="button" role="tab" data-view="shop">🛒 Магазин</button>
            <button type="button" role="tab" data-view="profile">👤 Профиль</button>
          </div>
          <div class="fm-pane" data-pane="field">
            <div class="fm-tools" data-r="tools"></div>
            <div class="fm-field" data-r="field"></div>
          </div>
          <div class="fm-pane" data-pane="yard">
            <div class="fm-barn-head"><span class="fm-cap">Двор</span><button type="button" class="fm-btn" data-r="collectAll">Собрать всё</button></div>
            <div class="fm-barn" data-r="barn"></div>
            <div class="fm-note" data-r="yardNote"></div>
          </div>
          <div class="fm-pane" data-pane="shop" data-r="shop"></div>
          <div class="fm-pane" data-pane="profile" data-r="profile"></div>
          <div class="fm-msg" data-r="msg"></div>
        </div>
      </div>
      <div class="fm-foot"><span data-r="stats"></span><button type="button" class="fm-reset" data-r="reset">Сбросить прогресс</button></div>
      <div class="fm-banner" data-r="banner"><div class="fm-band"><b>LEVEL UP!</b><span data-r="bannerSub"></span></div></div>`;
    container.appendChild(root);
    const r = {};
    root.querySelectorAll('[data-r]').forEach((n) => { r[n.dataset.r] = n; });
    const mascot = root.querySelector('.fm-mascot');
    const panes = {};
    root.querySelectorAll('[data-pane]').forEach((p) => { panes[p.dataset.pane] = p; });

    for (let i = 0; i < 12; i++) {
      const p = document.createElement('span');
      p.className = 'fm-petal';
      p.style.left = (Math.random() * 100) + '%';
      p.style.animationDuration = (7 + Math.random() * 7) + 's';
      p.style.animationDelay = (-Math.random() * 12) + 's';
      p.style.transform = 'scale(' + (0.7 + Math.random() * 0.7) + ')';
      r.scene.appendChild(p);
    }

    // ---- инструменты и грядки ----
    const toolEls = {};
    CROPS.forEach((c) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'fm-tool'; b.dataset.tool = c.id;
      b.innerHTML = '<span class="e">' + c.emoji + '</span><span class="n">' + c.name + '</span><span class="c"></span>';
      r.tools.appendChild(b); toolEls[c.id] = b;
    });
    [['water', '💧', 'Полив', ''], ['fert', '🧪', 'Удобрение', ''], ['all', '🧺', 'Собрать всё', 'готовое']].forEach(([id, e, n, c]) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'fm-tool'; b.dataset.tool = id; b.dataset.kind = 'util';
      b.innerHTML = '<span class="e">' + e + '</span><span class="n">' + n + '</span><span class="c">' + c + '</span>';
      r.tools.appendChild(b); toolEls[id] = b;
    });
    const plotEls = [];
    for (let i = 0; i < PLOTS; i++) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'fm-plot'; b.dataset.i = String(i);
      b.innerHTML = '<span class="e"></span><span class="cap"></span><span class="wet"></span><span class="bar"><i></i></span>';
      r.field.appendChild(b); plotEls.push(b);
    }

    // ---- состояние и экономика ----
    const waterCut = () => BASE_WATER + 0.05 * S.up.can;
    const maxHeads = () => BASE_HEAD + S.up.pen;
    const stockCap = () => BASE_STOCK + 2 * S.up.stock;
    const openPlots = () => S.plots.filter((p) => p.open).length;
    const heads = () => ANIMALS.reduce((n, a) => n + S.animals[a.id].length, 0);
    const cropOf = (id) => CROPS.find((c) => c.id === id);
    function gain(n) { S.coins += n; S.earned += n; if (S.coins > S.stats.maxCoins) S.stats.maxCoins = S.coins; }
    function spend(n) { S.coins -= n; S.spent += n; }

    // ---- диалоги и эмоции ----
    function type(text) {
      clearInterval(typeTimer);
      r.say.textContent = '';
      r.next.style.visibility = 'hidden';
      if (reduce) { r.say.textContent = text; r.next.style.visibility = 'visible'; return; }
      let i = 0;
      typeTimer = setInterval(() => {
        i++;
        r.say.textContent = text.slice(0, i);
        if (i >= text.length) { clearInterval(typeTimer); r.next.style.visibility = 'visible'; }
      }, 22);
    }
    function baseMood() { return Date.now() - lastAct > 60000 ? 'sleepy' : 'happy'; }
    function setMood(m, ms) {
      mascot.dataset.mood = m;
      clearTimeout(moodTimer);
      if (ms) moodTimer = setTimeout(() => setMood(baseMood()), ms);
    }
    function talk(kind) {
      type(pick((season === 'winter' && LINES[kind + 'W']) || LINES[kind] || LINES.idle));
      setMood(MOODS[kind] || 'happy', kind === 'level' ? 2600 : 1800);
    }
    function touch() { lastAct = Date.now(); nextIdle = lastAct + 25000 + Math.random() * 15000; if (mascot.dataset.mood === 'sleepy') setMood('happy'); }
    function say(text) {
      r.msg.textContent = text;
      r.msg.classList.remove('pulse'); void r.msg.offsetWidth; r.msg.classList.add('pulse');
    }

    // ---- сохранение (подпись + резервная копия) ----
    function persist() {
      const g = G();
      if (!g) return;
      S.rev++;
      const out = JSON.parse(JSON.stringify(S));
      out.sig = g.signState(out);
      store.set({ [KEY]: { ...out, _by: myId, _at: Date.now() }, [BAK]: out });
      if (globalThis.LostikPlayer) globalThis.LostikPlayer.snapshot('farm', out);
    }
    function save() { clearTimeout(saveTimer); saveTimer = setTimeout(persist, 250); }
    function flush() { clearTimeout(saveTimer); if (loaded) persist(); }

    function applyLook() {
      const hair = COSMETICS.hair.items.find((i) => i.id === S.cos.wear.hair) || COSMETICS.hair.items[0];
      const dress = COSMETICS.dress.items.find((i) => i.id === S.cos.wear.dress) || COSMETICS.dress.items[0];
      root.querySelectorAll('.fm-mascot').forEach((el) => {
        el.style.setProperty('--hair', hair.color);
        el.style.setProperty('--dress', dress.color);
        el.dataset.acc = S.cos.wear.acc;
      });
    }

    // ---- эффекты ----
    function float(i, text) {
      const el = plotEls[i]; if (!el) return;
      const f = document.createElement('span');
      f.className = 'fm-float'; f.textContent = text;
      f.style.left = (el.offsetLeft + el.offsetWidth / 2 - 14) + 'px';
      f.style.top = (el.offsetTop + 6) + 'px';
      r.field.appendChild(f);
      setTimeout(() => f.remove(), 1100);
    }
    function burst(i) {
      const el = plotEls[i]; if (!el || reduce) return;
      for (let k = 0; k < 9; k++) {
        const s = document.createElement('span');
        s.className = 'fm-spark'; s.textContent = k % 2 ? '✦' : '✧';
        const a = (Math.PI * 2 * k) / 9 + Math.random() * 0.4; const d = 28 + Math.random() * 22;
        s.style.setProperty('--dx', Math.cos(a) * d + 'px'); s.style.setProperty('--dy', Math.sin(a) * d + 'px');
        s.style.left = (el.offsetLeft + el.offsetWidth / 2) + 'px'; s.style.top = (el.offsetTop + el.offsetHeight / 2) + 'px';
        r.field.appendChild(s); setTimeout(() => s.remove(), 850);
      }
    }
    function bumpCoins() { r.coinsBox.classList.remove('bump'); void r.coinsBox.offsetWidth; r.coinsBox.classList.add('bump'); }
    function anim(i, cls) { const el = plotEls[i]; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); setTimeout(() => el.classList.remove(cls), 450); }
    function showBanner(level) {
      r.bannerSub.textContent = 'レベルアップ！  Ур. ' + level;
      r.banner.classList.remove('show'); void r.banner.offsetWidth; r.banner.classList.add('show');
      clearTimeout(bannerTimer);
      bannerTimer = setTimeout(() => r.banner.classList.remove('show'), 2000);
    }

    function addXp(n) {
      const before = S.level;
      S.xpTotal += n;
      const lv = levelOf(S.xpTotal); S.level = lv.level; S.xp = lv.xp;
      if (S.level > before) {
        leveled = true;
        const unlocked = CROPS.filter((c) => c.lvl > before && c.lvl <= S.level).map((c) => c.name)
          .concat(ANIMALS.filter((a) => a.lvl > before && a.lvl <= S.level).map((a) => a.name));
        say('Новый уровень ' + S.level + '!' + (unlocked.length ? ' Открыто: ' + unlocked.join(', ') : ''));
        showBanner(S.level); talk('level');
        return true;
      }
      return false;
    }

    // ---- двор ----
    function adultsOf(a, now) { return S.animals[a.id].filter((t) => now - t >= a.grow * 1000).length; }
    function stockOf(a, now) {
      const adults = adultsOf(a, now);
      if (!adults) return 0;
      const first = Math.min(...S.animals[a.id]) + a.grow * 1000;
      const from = Math.max(S.prodAt[a.id], first);
      return Math.min(stockCap(), Math.max(0, Math.floor((now - from) / ((a.period * 1000) / adults))));
    }
    function collect(a) {
      const now = Date.now(); const n = stockOf(a, now);
      if (!n) return 0;
      const gainN = n * a.value;
      gain(gainN); S.prodAt[a.id] = now; S.stats.prod[a.id] += n;
      addXp(n * Math.ceil(a.value / 4));
      return gainN;
    }

    // ---- грядки ----
    function harvest(i, quiet) {
      const pl = S.plots[i]; const c = pl.crop && cropOf(pl.crop);
      if (!c) return 0;
      gain(c.sell); S.harvested++; S.stats.crops[c.id] = (S.stats.crops[c.id] || 0) + 1;
      pl.crop = null; pl.at = 0; pl.dur = 0; pl.watered = false; pl.fert = false;
      float(i, '+' + c.sell + ' ✦ ' + pick(CHEERS));
      burst(i);
      const up = addXp(Math.ceil(c.sell / 3));
      if (!quiet) { bumpCoins(); say(c.emoji + ' ' + c.name + ' собрана: +' + c.sell + ' 🪙'); if (!up) talk('harvest'); }
      return c.sell;
    }

    function plotClick(i) {
      touch();
      const pl = S.plots[i]; const now = Date.now();
      if (!pl.open) {
        const cost = PLOT_COST[i];
        if (S.coins >= cost) { spend(cost); pl.open = true; bumpCoins(); anim(i, 'plant'); burst(i); say('Новая грядка открыта!'); talk('plot'); }
        else { anim(i, 'shake'); say('Нужно ещё ' + (cost - S.coins) + ' 🪙 на эту грядку'); talk('poor'); }
      } else if (!pl.crop) {
        const c = cropOf(tool);
        if (!c) { say('Выберите семена сверху'); anim(i, 'shake'); }
        else if (S.level < c.lvl) { say(c.name + ' откроется на уровне ' + c.lvl); anim(i, 'shake'); }
        else if (S.coins < c.cost) { say('Не хватает монет на семена'); anim(i, 'shake'); talk('poor'); }
        else {
          spend(c.cost); pl.crop = c.id; pl.at = now; pl.dur = c.time * 1000; pl.watered = false; pl.fert = false; S.stats.planted++;
          anim(i, 'plant'); float(i, '−' + c.cost);
          say(c.emoji + ' посажено — созреет через ' + fmt(pl.dur)); talk('plant');
        }
      } else if (now - pl.at >= pl.dur) {
        harvest(i);
      } else if (tool === 'water' && !pl.watered) {
        const left = pl.dur - (now - pl.at);
        pl.at -= left * waterCut(); pl.watered = true; S.stats.watered++;
        float(i, '💧'); say('Полито! Время роста −' + Math.round(waterCut() * 100) + ' %.'); talk('water');
      } else if (tool === 'fert' && !pl.fert) {
        if (S.items.fert < 1) { say('Удобрения закончились — загляните в магазин 🛒'); talk('poor'); }
        else {
          const left = pl.dur - (now - pl.at);
          pl.at -= left * FERT_CUT; pl.fert = true; S.items.fert--; S.stats.fert++;
          float(i, '🧪'); say('Удобрено! Время роста −50 %.'); talk('fert');
        }
      } else if (pl.watered || pl.fert) {
        say('Уже обработано · осталось ' + fmt(pl.dur - (now - pl.at))); talk('wait');
      } else {
        say('Растёт · осталось ' + fmt(pl.dur - (now - pl.at)) + ' (можно полить 💧)'); talk('wait');
      }
      render(); save();
    }

    r.field.addEventListener('click', (e) => {
      const b = e.target.closest('.fm-plot'); if (b) plotClick(Number(b.dataset.i));
    });
    r.tools.addEventListener('click', (e) => {
      const b = e.target.closest('.fm-tool'); if (!b || b.disabled) return;
      touch();
      const id = b.dataset.tool;
      if (id === 'all') {
        const now = Date.now(); let total = 0, n = 0; leveled = false;
        S.plots.forEach((pl, i) => { if (pl.crop && now - pl.at >= pl.dur) { total += harvest(i, true); n++; } });
        if (n) { bumpCoins(); say('Собрано ' + n + ' шт: +' + total + ' 🪙'); if (!leveled) talk('harvest'); } else say('Пока нечего собирать');
        render(); save();
      } else { tool = id; render(); }
    });

    r.barn.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-act]'); if (!btn) return;
      touch();
      const a = ANIMALS.find((x) => x.id === btn.closest('.fm-an').dataset.id);
      const now = Date.now(); const list = S.animals[a.id];
      if (btn.dataset.act === 'collect') {
        const n = stockOf(a, now);
        if (!n) { say('Пока нечего собирать'); return; }
        const g = collect(a); bumpCoins(); say(a.prod + ' × ' + n + ' продано: +' + g + ' 🪙'); talk('eggs');
      } else {
        if (S.level < a.lvl) { say(a.name + ' появится на уровне ' + a.lvl); return; }
        if (list.length >= maxHeads()) { say('В загоне уже ' + maxHeads() + ' шт — улучшите «Загон» в магазине'); return; }
        const breeding = list.length > 0;
        if (breeding && list.some((t) => now - t < a.grow * 1000)) { say('Малыш ещё растёт — подождите, пока он вырастет'); talk('wait'); return; }
        const price = breeding ? Math.round(a.costs[list.length] * BREED_RATE) : a.costs[0];
        if (S.coins < price) { say('Нужно ещё ' + (price - S.coins) + ' 🪙'); talk('poor'); return; }
        spend(price);
        if (!breeding) S.prodAt[a.id] = now; else S.stats.bred++;
        list.push(now); barnSig = '';
        bumpCoins(); say((breeding ? 'Малыш родился: ' : 'Куплено: ') + a.name + ' ' + a.baby + ' — вырастет через ' + fmt(a.grow * 1000)); talk('hen');
      }
      render(); save();
    });
    r.collectAll.addEventListener('click', () => {
      touch();
      const now = Date.now(); let total = 0, n = 0; leveled = false;
      ANIMALS.forEach((a) => { const c = stockOf(a, now); if (c) { total += collect(a); n += c; } });
      if (n) { bumpCoins(); say('Продано продуктов: ' + n + ' шт · +' + total + ' 🪙'); if (!leveled) talk('eggs'); } else say('Пока нечего собирать');
      render(); save();
    });

    // ---- магазин ----
    const shopEls = { up: {}, fert: null, cos: {} };
    function buildShop() {
      const sec = (title) => { const d = document.createElement('div'); d.className = 'fm-section'; d.innerHTML = '<span class="fm-cap">' + title + '</span>'; return d; };
      const s1 = sec('Улучшения'); const g1 = document.createElement('div'); g1.className = 'fm-cards';
      UPGRADES.forEach((u) => {
        const c = document.createElement('div'); c.className = 'fm-card'; c.dataset.up = u.id;
        c.innerHTML = '<h4><span>' + u.emoji + ' ' + u.name + '</span><span class="fm-pips"></span></h4><p>' + u.desc + '</p><button type="button" class="fm-btn" data-buy="up"></button>';
        g1.appendChild(c); shopEls.up[u.id] = c;
        const pips = c.querySelector('.fm-pips');
        for (let k = 0; k < u.max; k++) pips.appendChild(document.createElement('i'));
      });
      s1.appendChild(g1);
      const s2 = sec('Расходники'); const g2 = document.createElement('div'); g2.className = 'fm-cards';
      const fc = document.createElement('div'); fc.className = 'fm-card';
      fc.innerHTML = '<h4><span>🧪 Удобрение</span><b data-k="cnt"></b></h4><p>Сокращает оставшееся время роста на 50 %. Выберите «Удобрение» в огороде и нажмите на растущую грядку.</p>' +
        '<div class="fm-actions"><button type="button" class="fm-btn" data-buy="fert1"></button><button type="button" class="fm-btn" data-buy="fert5"></button></div>';
      g2.appendChild(fc); shopEls.fert = fc; s2.appendChild(g2);
      const s3 = sec('Наряды Хару'); const g3 = document.createElement('div'); g3.className = 'fm-cards';
      Object.keys(COSMETICS).forEach((k) => {
        const c = document.createElement('div'); c.className = 'fm-card'; c.dataset.cos = k;
        c.innerHTML = '<h4><span>' + COSMETICS[k].title + '</span></h4><div class="fm-looks"></div>';
        const looks = c.querySelector('.fm-looks');
        COSMETICS[k].items.forEach((it) => {
          const b = document.createElement('button'); b.type = 'button'; b.className = 'fm-look'; b.dataset.item = it.id;
          b.innerHTML = '<span class="sw"' + (it.color ? ' style="background:' + it.color + '"' : '') + '>' + (it.emoji || '') + '</span><span>' + it.name + '</span><span class="pr"></span>';
          looks.appendChild(b);
        });
        g3.appendChild(c); shopEls.cos[k] = c;
      });
      s3.appendChild(g3);
      panes.shop.append(s1, s2, s3);
    }
    buildShop();

    panes.shop.addEventListener('click', (e) => {
      const buy = e.target.closest('[data-buy]');
      const look = e.target.closest('.fm-look');
      touch();
      if (buy) {
        const kind = buy.dataset.buy;
        if (kind === 'up') {
          const u = UPGRADES.find((x) => x.id === buy.closest('.fm-card').dataset.up);
          const lv = S.up[u.id];
          if (S.level < u.lvl) { say(u.name + ' откроется на уровне ' + u.lvl); return; }
          if (lv >= u.max) return;
          if (S.coins < u.costs[lv]) { say('Нужно ещё ' + (u.costs[lv] - S.coins) + ' 🪙'); talk('poor'); return; }
          spend(u.costs[lv]); S.up[u.id]++; bumpCoins(); say(u.emoji + ' ' + u.name + ' — уровень ' + S.up[u.id] + '!'); talk('upgrade');
        } else {
          const n = kind === 'fert5' ? 5 : 1; const price = kind === 'fert5' ? FERT_COST * 5 - 20 : FERT_COST;
          if (S.level < 3) { say('Удобрение откроется на уровне 3'); return; }
          if (S.coins < price) { say('Нужно ещё ' + (price - S.coins) + ' 🪙'); talk('poor'); return; }
          spend(price); S.items.fert += n; bumpCoins(); say('🧪 Удобрений: ' + S.items.fert); talk('shop');
        }
      } else if (look) {
        const k = look.closest('.fm-card').dataset.cos; const it = COSMETICS[k].items.find((x) => x.id === look.dataset.item);
        if (S.cos.own[k].includes(it.id)) { S.cos.wear[k] = it.id; applyLook(); say('Надето: ' + lkName(it, season)); }
        else if (S.coins < it.cost) { say('Нужно ещё ' + (it.cost - S.coins) + ' 🪙'); talk('poor'); return; }
        else { spend(it.cost); S.cos.own[k].push(it.id); S.cos.wear[k] = it.id; applyLook(); bumpCoins(); say('Куплено: ' + lkName(it, season) + '!'); talk('shop'); }
      } else return;
      render(); save();
    });

    function renderShop() {
      UPGRADES.forEach((u) => {
        const c = shopEls.up[u.id]; const lv = S.up[u.id];
        c.querySelectorAll('.fm-pips i').forEach((p, k) => p.classList.toggle('on', k < lv));
        c.classList.toggle('max', lv >= u.max);
        const b = c.querySelector('[data-buy]');
        b.disabled = S.level < u.lvl || lv >= u.max;
        b.textContent = S.level < u.lvl ? '🔒 ур. ' + u.lvl : lv >= u.max ? 'Максимум' : 'Улучшить · ' + nf(u.costs[lv]) + ' 🪙';
      });
      const fc = shopEls.fert;
      fc.querySelector('[data-k="cnt"]').textContent = '× ' + S.items.fert;
      const locked = S.level < 3;
      const b1 = fc.querySelector('[data-buy="fert1"]'), b5 = fc.querySelector('[data-buy="fert5"]');
      b1.disabled = b5.disabled = locked;
      b1.textContent = locked ? '🔒 ур. 3' : '×1 · ' + FERT_COST + ' 🪙';
      b5.textContent = locked ? '' : '×5 · ' + (FERT_COST * 5 - 20) + ' 🪙';
      b5.style.display = locked ? 'none' : '';
      Object.keys(COSMETICS).forEach((k) => {
        shopEls.cos[k].querySelector('h4 span').textContent = lkTitle(k, season);
        shopEls.cos[k].querySelectorAll('.fm-look').forEach((b) => {
          const it = COSMETICS[k].items.find((x) => x.id === b.dataset.item);
          const nm = b.children[1]; if (nm && nm.textContent !== lkName(it, season)) nm.textContent = lkName(it, season);
          if (it.emoji) { const sw = b.children[0]; const em = lkEmoji(it, season); if (sw.textContent !== em) sw.textContent = em; }
          const own = S.cos.own[k].includes(it.id);
          b.setAttribute('aria-pressed', String(S.cos.wear[k] === it.id));
          b.querySelector('.pr').textContent = own ? (S.cos.wear[k] === it.id ? '✓' : '') : nf(it.cost) + ' 🪙';
        });
      });
    }

    // ---- профиль ----
    const ACH = [
      { id: 'first', ic: '🌱', n: 'Первый урожай', t: () => [S.harvested, 1] },
      { id: 'h100', ic: '🧺', n: 'Сотня урожаев', t: () => [S.harvested, 100] },
      { id: 'h1000', ic: '🏆', n: 'Тысячник', t: () => [S.harvested, 1000] },
      { id: 'e1k', ic: '🪙', n: 'Тысяча заработана', t: () => [S.earned, 1000] },
      { id: 'e50k', ic: '💰', n: 'Богач', t: () => [S.earned, 50000] },
      { id: 'l5', ic: '⭐', n: 'Уровень 5', t: () => [S.level, 5] },
      { id: 'l10', ic: '🌟', n: 'Уровень 10', t: () => [S.level, 10] },
      { id: 'l16', ic: '👑', n: 'Уровень 16', t: () => [S.level, 16] },
      { id: 'p12', ic: '🏡', n: '12 грядок', t: () => [openPlots(), 12] },
      { id: 'p24', ic: '🌾', n: 'Все 24 грядки', t: () => [openPlots(), 24] },
      { id: 'zoo', ic: '🐾', n: 'Весь зоопарк', t: () => [ANIMALS.filter((a) => S.animals[a.id].length).length, 3] },
      { id: 'bred', ic: '🐣', n: 'Заводчик (5 малышей)', t: () => [S.stats.bred, 5] },
      { id: 'var', ic: '🥗', n: '8 разных культур', t: () => [Object.keys(S.stats.crops).length, 8] },
      { id: 'pats', ic: '♡', n: 'Любимчик Хару', t: () => [S.pats, 50] },
      { id: 'dress', ic: '👗', n: 'Модница (3 наряда)', t: () => [Object.keys(COSMETICS).reduce((n, k) => n + S.cos.own[k].length - 1, 0), 3] },
      { id: 'days', ic: '📅', n: 'Постоянный гость', t: () => [S.stats.days, 5] },
      { id: 'upg', ic: '🛠', n: 'Мастер улучшений', t: () => [S.up.can + S.up.stock + S.up.pen, 6] }
    ];
    const achDone = () => ACH.filter((a) => { const [c, t] = a.t(); return c >= t; }).length;
    const rankOf = () => { let rk = RANKS[0]; RANKS.forEach((x) => { if (S.level >= x[0]) rk = x; }); return rk; };
    const prodSum = () => ANIMALS.reduce((n, a) => n + S.stats.prod[a.id], 0);

    const STAT_ITEMS = [
      ['🪙', 'Монет сейчас', () => nf(S.coins)], ['💰', 'Заработано всего', () => nf(S.earned)], ['🛍', 'Потрачено', () => nf(S.spent)],
      ['📈', 'Рекорд монет', () => nf(S.stats.maxCoins)], ['🌾', 'Урожая собрано', () => nf(S.harvested)], ['🌱', 'Посажено', () => nf(S.stats.planted)],
      ['💧', 'Поливов', () => nf(S.stats.watered)], ['🧪', 'Удобрений', () => nf(S.stats.fert)], ['🏡', 'Грядок', () => openPlots() + ' / ' + PLOTS],
      ['🐾', 'Животных сейчас', () => String(heads())], ['🥚', 'Продуктов продано', () => nf(prodSum())], ['🐣', 'Выведено малышей', () => nf(S.stats.bred)],
      ['⏱', 'Время на ферме', () => fmtTime(S.stats.playSec)], ['📅', 'Дней на ферме', () => String(S.stats.days)], ['♡', 'Поглаживаний', () => nf(S.pats)],
      ['🏆', 'Достижений', () => achDone() + ' / ' + ACH.length]
    ];

    function buildProfile() {
      const av = MASCOT.replace('viewBox="0 0 200 280"', 'viewBox="40 6 120 120"').replace('class="fm-mascot"', 'class="fm-mascot fm-av"').replace('role="img"', 'role="presentation"');
      panes.profile.innerHTML = `
        <div class="fm-prof">
          <div class="fm-prof-head">
            <div class="fm-avatar">${av}</div>
            <div class="fm-prof-info">
              <input class="fm-name-in" data-p="name" maxlength="16" spellcheck="false" aria-label="Имя фермера" />
              <div class="fm-rank" data-p="rank"></div>
              <div class="fm-prof-xp"><i data-p="xp"></i></div>
              <div class="fm-since" data-p="since"></div>
            </div>
            <span class="fm-flag" data-p="flag" hidden></span>
          </div>
          <div class="fm-actions">
            <button type="button" class="fm-btn primary" data-p="share">📋 Поделиться профилем</button>
            <button type="button" class="fm-btn" data-p="open">🔍 Открыть чужой профиль</button>
          </div>
          <div class="fm-friend" data-p="friend" hidden>
            <textarea data-p="friendText" placeholder="Вставьте сюда профиль друга (или только код LF1.…)" spellcheck="false"></textarea>
            <div class="fm-actions"><button type="button" class="fm-btn" data-p="friendGo">Показать</button><button type="button" class="fm-btn" data-p="friendClose">Закрыть</button></div>
            <div data-p="friendOut"></div>
          </div>
          <textarea class="fm-friend" data-p="shareBox" readonly hidden style="min-height:90px"></textarea>
          <div class="fm-section"><span class="fm-cap">Статистика</span><div class="fm-stats" data-p="stats"></div></div>
          <div class="fm-section"><span class="fm-cap">Собрано по культурам</span><div class="fm-crops" data-p="crops"></div></div>
          <div class="fm-section"><span class="fm-cap">Достижения <b data-p="achCount"></b></span><div class="fm-ach" data-p="ach"></div></div>
          <div class="fm-note" data-p="guard"></div>
        </div>`;
      const q = (k) => panes.profile.querySelector('[data-p="' + k + '"]');
      const P = {};
      panes.profile.querySelectorAll('[data-p]').forEach((n) => { P[n.dataset.p] = n; });
      P.statEls = STAT_ITEMS.map(([ic, label]) => {
        const d = document.createElement('div'); d.className = 'fm-stat-i'; d.innerHTML = '<b></b><span>' + ic + ' ' + label + '</span>';
        P.stats.appendChild(d); return d.querySelector('b');
      });
      P.cropEls = CROPS.map((c) => { const s = document.createElement('span'); P.crops.appendChild(s); return s; });
      P.achEls = ACH.map((a) => {
        const d = document.createElement('div'); d.className = 'fm-ach-i';
        d.innerHTML = '<span class="ic">' + a.ic + '</span><div><b>' + a.n + '</b><small></small></div>';
        P.ach.appendChild(d); return d;
      });
      P.guard.textContent = 'Прогресс защищён подписью: ручные правки хранилища и «чужие» сохранения отклоняются.';
      P.name.addEventListener('change', () => { S.name = cleanName(P.name.value) || 'Сэмпай'; P.name.value = S.name; render(); save(); });
      P.name.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') P.name.blur(); });
      P.share.addEventListener('click', onShare);
      P.open.addEventListener('click', () => { friendOpen = !friendOpen; P.friend.hidden = !friendOpen; P.shareBox.hidden = true; if (friendOpen) P.friendText.focus(); });
      P.friendClose.addEventListener('click', () => { friendOpen = false; P.friend.hidden = true; P.friendOut.textContent = ''; });
      P.friendGo.addEventListener('click', () => showFriend(P));
      return P;
    }
    const PR = buildProfile();

    function profileData() {
      const cr = {}; CROPS.forEach((c) => { if (S.stats.crops[c.id]) cr[c.id] = S.stats.crops[c.id]; });
      return { v: 1, n: S.name, lv: S.level, xp: S.xpTotal, e: S.earned, c: S.coins, h: S.harvested, cr, an: heads(), pr: prodSum(), br: S.stats.bred,
        pl: openPlots(), up: S.up.can + S.up.stock + S.up.pen, ach: achDone(), ad: ACH.length, d: S.stats.days, pa: S.pats, ps: S.stats.playSec, tm: S.tamper, t: Date.now() };
    }
    function shareText() {
      const rk = rankOf(); const p = profileData(); const g = G();
      const lines = [
        '🌸 Lostik Farm — ' + S.name,
        rk[1] + ' ' + rk[2] + ' · Ур. ' + S.level + ' · опыт ' + nf(S.xpTotal),
        '🪙 Монет: ' + nf(S.coins) + ' · заработано: ' + nf(S.earned),
        '🌾 Урожая: ' + nf(S.harvested) + ' · культур: ' + Object.keys(S.stats.crops).length + ' из ' + CROPS.length,
        '🐾 Животных: ' + heads() + ' · продуктов: ' + nf(prodSum()) + ' · выведено: ' + S.stats.bred,
        '🏡 Грядок: ' + openPlots() + '/' + PLOTS + ' · улучшений: ' + p.up,
        '🏆 Достижения: ' + achDone() + '/' + ACH.length + ' · 📅 дней на ферме: ' + S.stats.days
      ];
      if (S.tamper > 0) lines.push('⚠ В профиле были отклонены ручные изменения: ' + S.tamper);
      lines.push('Код профиля (вставьте в «Открыть чужой профиль»): ' + (g ? g.encodeProfile(p) : ''));
      return lines.join('\n');
    }
    async function copyText(text) {
      try { if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(text); return true; } } catch (_) {}
      try {
        const ta = document.createElement('textarea'); ta.value = text; ta.style.cssText = 'position:fixed;opacity:0;left:-999px;top:0;';
        container.appendChild(ta); ta.select(); const ok = document.execCommand('copy'); ta.remove(); return !!ok;
      } catch (_) { return false; }
    }
    async function onShare() {
      touch();
      const text = shareText();
      const ok = await copyText(text);
      if (ok) { say('Профиль скопирован в буфер обмена — отправьте его другу ✦'); talk('share'); PR.shareBox.hidden = true; }
      else { PR.shareBox.hidden = false; PR.shareBox.value = text; PR.shareBox.focus(); PR.shareBox.select(); say('Не удалось скопировать автоматически — выделите текст ниже (Ctrl+C).'); }
    }
    function showFriend(P) {
      const g = G(); const out = P.friendOut; out.textContent = '';
      const res = g ? g.decodeProfile(P.friendText.value) : { ok: false, reason: 'Модуль проверки недоступен.' };
      if (!res.ok) { const w = document.createElement('div'); w.className = 'fm-warn'; w.textContent = res.reason; out.appendChild(w); return; }
      const p = res.profile; const nn = (v) => nf(Number(v) || 0);
      let rk = RANKS[0]; RANKS.forEach((x) => { if ((Number(p.lv) || 1) >= x[0]) rk = x; });
      const card = document.createElement('div'); card.className = 'fm-friend-card';
      const h = document.createElement('h4'); h.textContent = rk[1] + ' ' + cleanName(p.n) + ' — ' + rk[2] + ', ур. ' + nn(p.lv); card.appendChild(h);
      const grid = document.createElement('div'); grid.className = 'fm-stats';
      [['💰 Заработано', nn(p.e)], ['🪙 Монет', nn(p.c)], ['🌾 Урожая', nn(p.h)], ['🐾 Животных', nn(p.an)], ['🥚 Продуктов', nn(p.pr)],
        ['🐣 Малышей', nn(p.br)], ['🏡 Грядок', nn(p.pl) + '/' + PLOTS], ['🏆 Достижений', nn(p.ach) + '/' + nn(p.ad)], ['📅 Дней', nn(p.d)], ['⏱ На ферме', fmtTime(Number(p.ps) || 0)]]
        .forEach(([l, v]) => { const d = document.createElement('div'); d.className = 'fm-stat-i'; const b = document.createElement('b'); b.textContent = v; const s = document.createElement('span'); s.textContent = l; d.append(b, s); grid.appendChild(d); });
      card.appendChild(grid);
      if (Number(p.tm) > 0) { const w = document.createElement('div'); w.className = 'fm-warn'; w.textContent = '⚠ В этом профиле отклонялись ручные изменения: ' + nn(p.tm); card.appendChild(w); }
      const ts = new Date(Number(p.t) || Date.now());
      const note = document.createElement('div'); note.className = 'fm-note'; note.textContent = '✓ Подпись верна · профиль от ' + ts.toLocaleDateString('ru-RU') + ' ' + ts.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }); card.appendChild(note);
      out.appendChild(card);
    }

    function renderProfile() {
      const rk = rankOf();
      if (document.activeElement !== PR.name && PR.name.getRootNode().activeElement !== PR.name) PR.name.value = S.name;
      PR.rank.textContent = rk[1] + ' ' + rk[2] + ' · Ур. ' + S.level + ' · опыт ' + nf(S.xpTotal);
      PR.xp.style.width = Math.min(100, (S.xp / xpNeed(S.level)) * 100) + '%';
      PR.since.textContent = 'На ферме с ' + new Date(S.createdAt).toLocaleDateString('ru-RU') + ' · ' + S.stats.days + ' дн.';
      PR.flag.hidden = S.tamper < 1; PR.flag.textContent = '⚠ отклонено правок: ' + S.tamper;
      STAT_ITEMS.forEach((it, i) => { PR.statEls[i].textContent = it[2](); });
      CROPS.forEach((c, i) => { const n = S.stats.crops[c.id] || 0; PR.cropEls[i].textContent = c.emoji + ' ' + nf(n); PR.cropEls[i].className = n ? '' : 'zero'; });
      ACH.forEach((a, i) => {
        const [cur, tar] = a.t(); const on = cur >= tar;
        PR.achEls[i].classList.toggle('on', on);
        PR.achEls[i].querySelector('small').textContent = on ? 'получено ✓' : nf(Math.min(cur, tar)) + ' / ' + nf(tar);
      });
      PR.achCount.textContent = achDone() + '/' + ACH.length;
    }

    // ---- общая отрисовка ----
    function setView(v) {
      view = v;
      r.tabs.querySelectorAll('button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.view === v)));
      Object.keys(panes).forEach((k) => panes[k].classList.toggle('on', k === v));
      render();
    }
    r.tabs.addEventListener('click', (e) => { const b = e.target.closest('button[data-view]'); if (b) { touch(); setView(b.dataset.view); } });

    function renderBarn(now) {
      const cap = maxHeads();
      const sig = ANIMALS.map((a) => a.id + ':' + S.animals[a.id].map((t) => (now - t >= a.grow * 1000 ? 'A' : 'b')).join('') + (S.level >= a.lvl ? '+' : '-')).join('|');
      if (sig !== barnSig) {
        barnSig = sig;
        r.barn.textContent = '';
        ANIMALS.forEach((a) => {
          const card = document.createElement('div');
          card.className = 'fm-an' + (S.level < a.lvl ? ' locked' : ''); card.dataset.id = a.id;
          const hs = S.animals[a.id].map((t) => '<span class="' + (now - t >= a.grow * 1000 ? '' : 'baby') + '">' + (now - t >= a.grow * 1000 ? a.emoji : a.baby) + '</span>').join('');
          card.innerHTML = '<div class="fm-an-top"><span>' + a.emoji + ' ' + a.name + '</span><small data-k="cnt"></small></div>' +
            '<div class="fm-an-heads">' + (hs || '<em>пусто</em>') + '</div><div class="fm-an-info" data-k="info"></div>' +
            '<div class="fm-an-btns"><button type="button" class="fm-btn" data-act="collect"></button><button type="button" class="fm-btn" data-act="buy"></button></div>';
          r.barn.appendChild(card);
        });
      }
      ANIMALS.forEach((a) => {
        const card = r.barn.querySelector('[data-id="' + a.id + '"]'); if (!card) return;
        const list = S.animals[a.id]; const adults = adultsOf(a, now); const stock = stockOf(a, now);
        if (prevAdults[a.id] !== undefined && adults > prevAdults[a.id] && loaded) { talk('grown'); say(a.baby + ' → ' + a.emoji + ' вырос!'); }
        prevAdults[a.id] = adults;
        card.querySelector('[data-k="cnt"]').textContent = list.length + ' / ' + cap;
        const babies = list.filter((t) => now - t < a.grow * 1000);
        const left = babies.length ? fmt(Math.min(...babies.map((t) => a.grow * 1000 - (now - t)))) : '';
        let info;
        if (S.level < a.lvl) info = '🔒 откроется на уровне ' + a.lvl;
        else if (!list.length) info = 'Даёт ' + a.prod + ' раз в ' + a.period + ' с · ' + a.value + ' 🪙 за шт.';
        else if (!adults) info = 'Малыш растёт · ещё ' + left;
        else info = a.prod + ' ' + stock + ' / ' + stockCap() + ' · раз в ' + Math.round(a.period / adults) + ' с' + (babies.length ? ' · малыш: ' + left : '');
        card.querySelector('[data-k="info"]').textContent = info;
        const cb = card.querySelector('[data-act="collect"]');
        cb.textContent = stock ? 'Собрать +' + stock * a.value + ' 🪙' : 'Собрать'; cb.disabled = !stock; cb.style.display = list.length ? '' : 'none';
        const bb = card.querySelector('[data-act="buy"]');
        const locked = S.level < a.lvl;
        bb.disabled = locked || list.length >= cap;
        bb.textContent = locked ? '🔒 ур. ' + a.lvl : list.length >= cap ? 'Загон полон' : !list.length ? 'Купить · ' + nf(a.costs[0]) + ' 🪙' : 'Развести · ' + nf(Math.round(a.costs[list.length] * BREED_RATE)) + ' 🪙';
      });
      r.yardNote.textContent = 'Продукты копятся до ' + stockCap() + ' шт. Лимит загона: ' + cap + ' головы каждого вида.';
    }

    function render() {
      const now = Date.now();
      r.coins.textContent = nf(S.coins);
      r.lvl.textContent = String(S.level);
      r.xp.style.width = Math.min(100, (S.xp / xpNeed(S.level)) * 100) + '%';
      r.stats.textContent = 'Урожай: ' + nf(S.harvested) + ' · заработано: ' + nf(S.earned) + ' 🪙';
      if (view === 'field') {
        CROPS.forEach((c) => {
          const b = toolEls[c.id]; const lock = S.level < c.lvl;
          b.disabled = lock; b.setAttribute('aria-pressed', String(tool === c.id && !lock));
          b.querySelector('.c').textContent = lock ? '🔒 ур. ' + c.lvl : '🪙 ' + c.cost + ' → ' + c.sell;
        });
        toolEls.water.setAttribute('aria-pressed', String(tool === 'water'));
        toolEls.water.querySelector('.c').textContent = '−' + Math.round(waterCut() * 100) + '% времени';
        toolEls.fert.setAttribute('aria-pressed', String(tool === 'fert'));
        toolEls.fert.querySelector('.c').textContent = 'есть: ' + S.items.fert;
        toolEls.all.setAttribute('aria-pressed', 'false');
        S.plots.forEach((pl, i) => {
          const el = plotEls[i]; const e = el.querySelector('.e'); const cap = el.querySelector('.cap');
          const bar = el.querySelector('.bar i'); const wet = el.querySelector('.wet');
          el.classList.toggle('locked', !pl.open);
          const c = pl.crop && cropOf(pl.crop);
          const prog = c ? Math.min(1, (now - pl.at) / pl.dur) : 0;
          const ripe = !!c && prog >= 1;
          el.classList.toggle('ripe', ripe);
          el.classList.toggle('grow', !!c && !ripe);
          wet.textContent = c && !ripe ? (pl.watered ? '💧' : '') + (pl.fert ? '🧪' : '') : '';
          bar.parentElement.style.display = c && !ripe ? '' : 'none';
          bar.style.width = (prog * 100) + '%';
          if (!pl.open) { e.textContent = '🔒'; cap.textContent = nf(PLOT_COST[i]) + ' 🪙'; }
          else if (!c) { e.textContent = '🟫'; cap.textContent = 'пусто'; }
          else if (ripe) { e.textContent = c.emoji; cap.textContent = 'Готово!'; }
          else { e.textContent = prog < 0.4 ? '🌱' : '🌿'; cap.textContent = fmt(pl.dur - (now - pl.at)); }
        });
      } else if (view === 'yard') renderBarn(now);
      else if (view === 'shop') renderShop();
      else if (view === 'profile') renderProfile();
      applyLook();
    }

    function tick() {
      render();
      const now = Date.now();
      playAcc += 0.5;
      if (playAcc >= 1) { S.stats.playSec += Math.floor(playAcc); playAcc -= Math.floor(playAcc); }
      if (loaded && now > nextIdle) {
        nextIdle = now + 25000 + Math.random() * 20000;
        if (now - lastAct > 60000) { type(pick(LINES.sleepy)); setMood('sleepy'); } else talk('idle');
      }
      if (view !== 'yard') ANIMALS.forEach((a) => { prevAdults[a.id] = adultsOf(a, now); });
    }

    mascot.addEventListener('click', () => {
      touch();
      const now = Date.now();
      S.pats++;
      talk('pet'); setMood('shy', 1800);
      const f = document.createElement('span');
      const bonus = now - lastPat > 15000;
      f.className = 'fm-float'; f.textContent = bonus ? '♡ +1 🪙' : '♡';
      f.style.left = (mascot.getBoundingClientRect().left - r.scene.getBoundingClientRect().left + 40) + 'px'; f.style.top = '30px'; f.style.position = 'absolute'; f.style.zIndex = 6;
      r.scene.appendChild(f); setTimeout(() => f.remove(), 1100);
      if (bonus) { gain(1); lastPat = now; bumpCoins(); }
      render(); save();
    });
    r.back.addEventListener('click', () => { flush(); if (typeof opts.onBack === 'function') opts.onBack(); });
    r.reset.addEventListener('click', () => {
      const now = Date.now();
      if (now - resetArmed > 4000) { resetArmed = now; r.reset.textContent = 'Нажмите ещё раз — удалить всё'; setTimeout(() => { r.reset.textContent = 'Сбросить прогресс'; }, 4000); return; }
      const t = S.tamper;
      S = fresh(t); resetArmed = 0; r.reset.textContent = 'Сбросить прогресс'; barnSig = ''; say('Ферма начата заново'); talk('welcome'); render(); save();
    });

    // ---- загрузка и защита ----
    function reportTamper(kind) {
      store.set({ [TAM]: S.tamper });
      barnSig = '';
      say(kind === 'live' ? 'Обнаружена ручная правка прогресса — отклонена.' : 'Сохранение повреждено или изменено вручную — восстановлена проверенная копия.');
      talk('tamper');
    }
    function setSeason(s, persistIt, announce) {
      season = s === 'summer' ? 'summer' : 'winter';
      root.dataset.season = season;
      r.jp.textContent = season === 'winter' ? '冬の農場' : 'ほのぼの農場';
      r.seasons.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.season === season)));
      if (persistIt) store.set({ [SEA]: season });
      if (announce) { type(pick(LINES[season])); setMood('joy', 2000); }
      barnSig = '';
      if (loaded) render();
    }
    r.seasons.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-season]'); if (!b || b.dataset.season === season) return;
      touch(); setSeason(b.dataset.season, true, true);
    });

    function initLoad(data) {
      setSeason(data[SEA] === 'summer' ? 'summer' : 'winter', false, false);
      const away = data[KEY] && data[KEY].seenAt ? Date.now() - Number(data[KEY].seenAt) : 0;
      const res = resolve(data);
      S = res.S; loaded = true;
      if (res.note === 'migrated') store.set({ [MIG]: true });
      render();
      if (res.note === 'restored' || res.note === 'reset') { persist(); reportTamper('load'); if (res.note === 'reset') say('Прогресс не прошёл проверку — ферма начата заново.'); }
      else {
        talk(res.note === 'ok' && away > 120000 ? 'back' : 'welcome');
        say(res.note === 'new' ? 'Выберите семена и нажмите на грядку. Поливайте — растёт быстрее.' : 'С возвращением на ферму! 🌾');
        if (res.note !== 'ok') persist();
      }
    }
    store.get(initLoad);
    if (hasChrome && chrome.storage.onChanged) {
      chrome.storage.onChanged.addListener((ch, area) => {
        if (area === 'local' && ch[SEA] && ch[SEA].newValue && ch[SEA].newValue !== season) setSeason(ch[SEA].newValue, false, false);
        if (area !== 'local' || !ch[KEY] || !ch[KEY].newValue) return;
        const nv = ch[KEY].newValue;
        if (nv._by === myId) return;
        if (!loaded) return;
        if (signedOk(nv)) { S = sanitize(nv); barnSig = ''; render(); return; }
        S.tamper++; persist(); reportTamper('live'); render();
      });
    }

    setView('field');

    return {
      start() {
        const t = today();
        if (loaded && S.stats.lastDay !== t) { S.stats.lastDay = t; S.stats.days++; }
        S.seenAt = Date.now(); render(); clearInterval(timer); timer = setInterval(tick, 500);
      },
      stop() { clearInterval(timer); timer = 0; S.seenAt = Date.now(); flush(); }
    };
  }

  globalThis.LostikFarm = { mount, KEY };
})();
