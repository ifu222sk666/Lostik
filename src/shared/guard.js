/* Lostik — защита прогресса фермы и подпись кодов профиля.
   Это защита от случайной и «консольной» подделки: состояние фермы подписывается HMAC-SHA256,
   а при загрузке проверяются подпись и внутренние инварианты (баланс монет, опыт, скорость заработка).
   Ключ лежит внутри расширения, поэтому защита не рассчитана на тех, кто разбирает исходники. */
(() => {
  'use strict';

  const P = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97, 101, 103, 107, 109, 113, 127, 131,
    137, 139, 149, 151, 157, 163, 167, 173, 179, 181, 191, 193, 197, 199, 211, 223, 227, 229, 233, 239, 241, 251, 257, 263, 269, 271, 277, 281, 283, 293, 307, 311];
  const frac = (x) => Math.floor((x - Math.floor(x)) * 4294967296) >>> 0;
  const K = new Uint32Array(P.map((p) => frac(Math.cbrt(p))));
  const H0 = P.slice(0, 8).map((p) => frac(Math.sqrt(p)));

  function sha256(msg) {
    const H = new Uint32Array(H0);
    const l = msg.length, bits = l * 8;
    const padLen = ((l + 9 + 63) >> 6) << 6;
    const buf = new Uint8Array(padLen);
    buf.set(msg); buf[l] = 0x80;
    const dv = new DataView(buf.buffer);
    dv.setUint32(padLen - 8, Math.floor(bits / 4294967296));
    dv.setUint32(padLen - 4, bits >>> 0);
    const w = new Uint32Array(64);
    for (let off = 0; off < padLen; off += 64) {
      for (let i = 0; i < 16; i++) w[i] = dv.getUint32(off + i * 4);
      for (let i = 16; i < 64; i++) {
        const a = w[i - 15], b = w[i - 2];
        const s0 = ((a >>> 7) | (a << 25)) ^ ((a >>> 18) | (a << 14)) ^ (a >>> 3);
        const s1 = ((b >>> 17) | (b << 15)) ^ ((b >>> 19) | (b << 13)) ^ (b >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
      }
      let a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (let i = 0; i < 64; i++) {
        const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
        const ch = (e & f) ^ (~e & g);
        const t1 = (h + S1 + ch + K[i] + w[i]) >>> 0;
        const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
        const mj = (a & b) ^ (a & c) ^ (b & c);
        const t2 = (S0 + mj) >>> 0;
        h = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
      }
      H[0] += a; H[1] += b; H[2] += c; H[3] += d; H[4] += e; H[5] += f; H[6] += g; H[7] += h;
    }
    const out = new Uint8Array(32);
    const odv = new DataView(out.buffer);
    for (let i = 0; i < 8; i++) odv.setUint32(i * 4, H[i]);
    return out;
  }

  const enc = (s) => new TextEncoder().encode(s);
  const hex = (u8) => Array.from(u8, (x) => x.toString(16).padStart(2, '0')).join('');

  function hmac(key, msg) {
    if (key.length > 64) key = sha256(key);
    const k = new Uint8Array(64); k.set(key);
    const ip = new Uint8Array(64 + msg.length), op = new Uint8Array(96);
    for (let i = 0; i < 64; i++) { ip[i] = k[i] ^ 0x36; op[i] = k[i] ^ 0x5c; }
    ip.set(msg, 64);
    op.set(sha256(ip), 64);
    return sha256(op);
  }

  const SECRET = sha256(enc(['lostik', 'haru', 'farm', 'v3', '7Kq', 'zX2', 'mP9', 'vL4', 'sakura', 'ёж'].join('·')));

  function canon(v) {
    if (v === null || typeof v !== 'object') return JSON.stringify(v);
    if (Array.isArray(v)) return '[' + v.map(canon).join(',') + ']';
    return '{' + Object.keys(v)
      .filter((k) => k !== 'sig' && k[0] !== '_' && v[k] !== undefined)
      .sort().map((k) => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}';
  }

  const sign = (domain, text) => hex(hmac(SECRET, enc(domain + '|' + text)));
  const same = (a, b) => {
    if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
    let r = 0;
    for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
    return r === 0;
  };

  const xpNeed = (lvl) => Math.round(20 * Math.pow(lvl, 1.5));
  function levelOf(total) {
    let lvl = 1, rem = total;
    while (rem >= xpNeed(lvl)) { rem -= xpNeed(lvl); lvl++; if (lvl > 999) break; }
    return { level: lvl, xp: rem };
  }

  const MAX_RATE = 40; // монет в секунду — заведомо выше любого честного темпа

  function plausible(s, now) {
    const t = typeof now === 'number' ? now : Date.now();
    const ints = ['coins', 'earned', 'spent', 'xpTotal', 'level', 'xp', 'createdAt'];
    for (const k of ints) if (!Number.isFinite(s[k]) || s[k] < 0) return false;
    if (s.coins !== 20 + s.earned - s.spent) return false;
    const lv = levelOf(s.xpTotal);
    if (lv.level !== s.level || lv.xp !== s.xp) return false;
    if (s.createdAt > t + 86400000) return false;
    const elapsed = Math.max(0, t - s.createdAt) / 1000;
    if (s.earned > 60 + MAX_RATE * elapsed) return false;
    if (s.xpTotal > 80 + s.earned * 0.7) return false;
    return true;
  }

  function signState(s) { return sign('state', canon(s)); }
  function verifyState(raw, now) {
    if (!raw || typeof raw !== 'object' || typeof raw.sig !== 'string') return false;
    if (!same(signState(raw), raw.sig)) return false;
    return plausible(raw, now);
  }

  // ---- код профиля ------------------------------------------------------------
  function b64enc(u8) {
    let s = ''; u8.forEach((x) => { s += String.fromCharCode(x); });
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function b64dec(str) {
    const s = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
    const bin = atob(s); const u8 = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    return u8;
  }
  function encodeProfile(p) {
    const json = canon(p);
    return 'LF1.' + b64enc(enc(json)) + '.' + sign('profile', json).slice(0, 20);
  }
  function decodeProfile(text) {
    const m = /LF1\.([A-Za-z0-9_-]+)\.([a-f0-9]{20})/.exec(String(text || ''));
    if (!m) return { ok: false, reason: 'В тексте нет кода профиля (LF1.…).' };
    try {
      const json = new TextDecoder().decode(b64dec(m[1]));
      if (!same(sign('profile', json).slice(0, 20), m[2])) return { ok: false, reason: 'Код повреждён или подделан — подпись не совпала.' };
      const p = JSON.parse(json);
      if (!p || typeof p !== 'object') return { ok: false, reason: 'Код пустой.' };
      return { ok: true, profile: p };
    } catch (_) {
      return { ok: false, reason: 'Не удалось прочитать код профиля.' };
    }
  }

  globalThis.LostikGuard = { sign, same, b64enc, b64dec, signState, verifyState, plausible, levelOf, xpNeed, encodeProfile, decodeProfile, _sha256: sha256, _hmac: hmac, _hex: hex, _enc: enc, canon };
})();
