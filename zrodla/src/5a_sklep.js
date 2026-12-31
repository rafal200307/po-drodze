/* ===== Praca: osoby, zamówienia, produkty. Logika i szyfrowanie przeniesione z aplikacji Zamówienia NessogLind 1.1.0. ===== */
const Barcode = (function () {
  // szerokości (w modułach) dla kodu L: spacja, kreska, spacja, kreska
  var L = [[3,2,1,1],[2,2,2,1],[2,1,2,2],[1,4,1,1],[1,1,3,2],[1,2,3,1],[1,1,1,4],[1,3,1,2],[1,2,1,3],[3,1,1,2]];
  var G = L.map(function (p) { return p.slice().reverse(); });
  var PARITY = ['LLLLLL','LLGLGG','LLGGLG','LLGGGL','LGLLGG','LGGLLG','LGGGLL','LGLGLG','LGLGGL','LGGLGL'];

  function runsOf(px) {
    var n = px.length, i, k;
    // lekkie wygładzenie 3-punktowe
    var s = new Float32Array(n);
    for (i = 0; i < n; i++) s[i] = (px[Math.max(0, i - 1)] + 2 * px[i] + px[Math.min(n - 1, i + 1)]) / 4;
    var gmin = 255, gmax = 0;
    for (i = 0; i < n; i++) { if (s[i] < gmin) gmin = s[i]; if (s[i] > gmax) gmax = s[i]; }
    if (gmax - gmin < 30) return null; // za mały kontrast
    // próg lokalny = środek między lokalnym minimum i maksimum (odporne na cień i rozmycie)
    var w = Math.max(10, Math.round(n / 20));
    var t = new Float32Array(n);
    for (i = 0; i < n; i++) {
      var lo = 255, hi = 0, a = Math.max(0, i - w), b = Math.min(n - 1, i + w);
      for (k = a; k <= b; k++) { var v = s[k]; if (v < lo) lo = v; if (v > hi) hi = v; }
      t[i] = (hi - lo) < (gmax - gmin) * 0.25 ? (gmax + gmin) / 2 : (hi + lo) / 2;
    }
    // krawędzie z dokładnością do ułamka piksela
    var edges = [], darkAfter = [];
    var prev = s[0] - t[0];
    for (i = 1; i < n; i++) {
      var cur = s[i] - t[i];
      if ((prev < 0) !== (cur < 0) && cur !== prev) {
        edges.push(i - 1 + prev / (prev - cur));
        darkAfter.push(cur < 0);
      }
      prev = cur;
    }
    if (edges.length < 40) return null;
    var runs = [], dark = [];
    runs.push(edges[0]); dark.push(!darkAfter[0]);           // fragment przed pierwszą krawędzią
    for (i = 1; i < edges.length; i++) { runs.push(edges[i] - edges[i - 1]); dark.push(darkAfter[i - 1]); }
    runs.push(n - edges[edges.length - 1]); dark.push(darkAfter[edges.length - 1]);
    return { runs: runs, dark: dark };
  }

  // Dopasowanie cyfry: sumy par sąsiednich elementów (odporne na "rozlewanie się" kresek)
  // + bezpośrednie szerokości (rozróżniają pary 1/7 i 2/8).
  function matchDigit(w, tables) {
    var sum = w[0] + w[1] + w[2] + w[3], best = 99, bestD = -1, bestT = -1, second = 99;
    var n0 = w[0] * 7 / sum, n1 = w[1] * 7 / sum, n2 = w[2] * 7 / sum, n3 = w[3] * 7 / sum;
    var e1 = n0 + n1, e2 = n1 + n2, e3 = n2 + n3;
    for (var t = 0; t < tables.length; t++) {
      for (var d = 0; d < 10; d++) {
        var p = tables[t][d];
        var pe = Math.abs(e1 - p[0] - p[1]) + Math.abs(e2 - p[1] - p[2]) + Math.abs(e3 - p[2] - p[3]);
        var we = Math.abs(n0 - p[0]) + Math.abs(n1 - p[1]) + Math.abs(n2 - p[2]) + Math.abs(n3 - p[3]);
        var e = pe + 0.35 * we;
        if (e < best) { second = best; best = e; bestD = d; bestT = t; }
        else if (e < second) second = e;
      }
    }
    if (best > 2.2 || second - best < 0.15) return null;
    return { d: bestD, t: bestT };
  }

  function guardOk(r, i, count, m) {
    for (var k = 0; k < count; k++) {
      var x = r[i + k] / m;
      if (x < 0.4 || x > 1.9) return false;
    }
    return true;
  }

  function checksum(digits) { // digits: tablica cyfr łącznie z kontrolną
    var sum = 0, n = digits.length;
    for (var i = 0; i < n - 1; i++) {
      var weight = ((n - 1 - i) % 2 === 1) ? 3 : 1;
      sum += digits[i] * weight;
    }
    return (10 - (sum % 10)) % 10 === digits[n - 1];
  }

  function tryEan13(r, dark, i) {
    if (i + 59 > r.length) return null;
    var total = 0; for (var k = 0; k < 59; k++) total += r[i + k];
    var m = total / 95;
    if (r[i - 1] < m * 3) return null;                // cicha strefa po lewej
    if (!guardOk(r, i, 3, m)) return null;
    var pos = i + 3, parity = '', left = [], right = [];
    for (var j = 0; j < 6; j++, pos += 4) {
      var md = matchDigit([r[pos], r[pos + 1], r[pos + 2], r[pos + 3]], [L, G]);
      if (!md) return null;
      left.push(md.d); parity += md.t === 0 ? 'L' : 'G';
    }
    if (!guardOk(r, pos, 5, m)) return null;
    pos += 5;
    for (j = 0; j < 6; j++, pos += 4) {
      var mr = matchDigit([r[pos], r[pos + 1], r[pos + 2], r[pos + 3]], [L]);
      if (!mr) return null;
      right.push(mr.d);
    }
    if (!guardOk(r, pos, 3, m)) return null;
    if (pos + 3 < r.length && r[pos + 3] < m * 3) return null; // cicha strefa po prawej
    var first = PARITY.indexOf(parity);
    if (first < 0) return null;
    var all = [first].concat(left, right);
    return checksum(all) ? all.join('') : null;
  }

  function tryEan8(r, dark, i) {
    if (i + 43 > r.length) return null;
    var total = 0; for (var k = 0; k < 43; k++) total += r[i + k];
    var m = total / 67;
    if (r[i - 1] < m * 5) return null;
    if (!guardOk(r, i, 3, m)) return null;
    var pos = i + 3, digits = [];
    for (var j = 0; j < 4; j++, pos += 4) {
      var md = matchDigit([r[pos], r[pos + 1], r[pos + 2], r[pos + 3]], [L]);
      if (!md) return null; digits.push(md.d);
    }
    if (!guardOk(r, pos, 5, m)) return null;
    pos += 5;
    for (j = 0; j < 4; j++, pos += 4) {
      var mr = matchDigit([r[pos], r[pos + 1], r[pos + 2], r[pos + 3]], [L]);
      if (!mr) return null; digits.push(mr.d);
    }
    if (!guardOk(r, pos, 3, m)) return null;
    if (pos + 3 < r.length && r[pos + 3] < m * 5) return null;
    return checksum(digits) ? digits.join('') : null;
  }

  function decodeOneDirection(px) {
    var ro = runsOf(px);
    if (!ro) return null;
    var r = ro.runs, dark = ro.dark;
    var i, res;
    for (i = 1; i < r.length; i++) {           // najpierw EAN-13 w całej linii
      if (dark[i] && (res = tryEan13(r, dark, i))) return res;
    }
    for (i = 1; i < r.length; i++) {           // dopiero potem EAN-8
      if (dark[i] && (res = tryEan8(r, dark, i))) return res;
    }
    return null;
  }

  function decodeLine(px) {
    var res = decodeOneDirection(px);
    if (res) return res;
    var rev = Array.prototype.slice.call(px).reverse();
    return decodeOneDirection(rev);
  }

  /* Dekoduje wiele linii z ImageData (szare odcienie liczone na bieżąco).
     Zwraca kod, jeśli co najmniej `need` linii dało ten sam wynik. */
  function decodeImage(img, lines, need) {
    var w = img.width, h = img.height, d = img.data, counts = {};
    lines = lines || 15; need = need || 2;
    for (var l = 0; l < lines; l++) {
      var y = Math.round(h * (l + 1) / (lines + 1));
      var row = new Uint8ClampedArray(w), off = y * w * 4;
      for (var x = 0; x < w; x++) {
        var o = off + x * 4;
        row[x] = (d[o] * 299 + d[o + 1] * 587 + d[o + 2] * 114) / 1000;
      }
      var c = decodeLine(row);
      if (c) {
        counts[c] = (counts[c] || 0) + 1;
        if (counts[c] >= need) return c;
      }
    }
    return null;
  }

  function isValidEan(code) {
    if (!/^\d{8}$|^\d{12,13}$/.test(code)) return false;
    return checksum(code.split('').map(Number));
  }

  return { decodeLine: decodeLine, decodeImage: decodeImage, isValidEan: isValidEan };
})();
const PBKDF2_ITER=600000;
const DEFAULT_TEMPLATE =
  'Hei [Kunde_Navn]! Produktet du bestilte ([Produkt_Navn]) har nå ankommet butikken ' +
  'og er klart til henting. Velkommen! Hilsen [Butikk_Navn].';
const b64=u=>{let s='';for(let i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);return btoa(s)},unb64=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
const Phone = {
  /** "912 34 567" -> "+4791234567"; null gdy numer jest błędny. */
  normalize(raw) {
    let s = String(raw || '').replace(/[^\d+]/g, '');
    if (!s) return null;
    if (s.lastIndexOf('+') > 0) return null;
    if (s.startsWith('00')) s = '+' + s.slice(2);
    if (!s.startsWith('+')) {
      if (s.length === 8) s = '+47' + s;
      else if (s.length === 10 && s.startsWith('47')) s = '+' + s;
      else return null;
    }
    if (s.startsWith('+47')) return s.length === 11 ? s : null;
    return (s.length >= 9 && s.length <= 16) ? s : null;
  },
  pretty(p) {
    if (p && p.startsWith('+47') && p.length === 11) {
      const n = p.slice(3);
      return '+47 ' + n.slice(0, 3) + ' ' + n.slice(3, 5) + ' ' + n.slice(5);
    }
    return p || '';
  }
};
const Sms = {
  /** Liczba części SMS (GSM-7 zawiera Æ Ø Å). */
  parts(text) {
    const basic = '@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !"#¤%&\'()*+,-./0123456789:;<=>?¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà';
    const ext = '^{}\\[~]|€';
    let gsm = true, len = 0;
    for (const ch of text) {
      if (basic.includes(ch)) len += 1;
      else if (ext.includes(ch)) len += 2;
      else { gsm = false; break; }
    }
    if (gsm) return len <= 160 ? 1 : Math.ceil(len / 153);
    const u = text.length;
    return u <= 70 ? 1 : Math.ceil(u / 67);
  }
};
const Crypt = {
  async key(pin, salt, iter) {
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt, iterations: iter || PBKDF2_ITER, hash: 'SHA-256' },
      base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  },
  async enc(key, obj) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify(obj)));
    return { iv, ct: new Uint8Array(ct) };
  },
  async dec(key, rec) {
    const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: rec.iv }, key, rec.ct);
    return JSON.parse(new TextDecoder().decode(pt));
  }
};
function parseCsv(text) {
  text = text.replace(/^﻿/, '');
  const first = text.split(/\r?\n/)[0] || '';
  const delim = [';', '\t', ','].map((d) => [d, first.split(d).length]).sort((a, b) => b[1] - a[1])[0][0];
  const rows = []; let row = [], field = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else q = false; }
      else field += ch;
    } else if (ch === '"') q = true;
    else if (ch === delim) { row.push(field); field = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(field); field = ''; if (row.some((x) => x.trim())) rows.push(row); row = [];
    } else field += ch;
  }
  row.push(field); if (row.some((x) => x.trim())) rows.push(row);
  return rows;
}
