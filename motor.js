// OTOMATİK ÜRETİLDİ: araclar/motor_uret.py, oyun/parkurmaker.html içinden. Elle değiştirme.
// Aşağıdaki fizik ve çizim kodu parkur sayfasındakiyle harfi harfine aynıdır; yalnızca TUR parametre olarak gelir.
function parkurMotoru(TUR) {
"use strict";
let mod = "tekrar", oyun = null;   // hucreCiz, kapının açık mı kapalı mı çizileceğine bunlardan bakar
// ================= SABİTLER (ajan tarafında aynen kullanılacak) =================
const F = {
  HUCRE: 24, SUTUN: 40, SATIR: 14,
  OYUNCU_W: 14, OYUNCU_H: 20,
  KOSU: 4,            // px/kare
  YERCEKIMI: 1,       // her karede dikey hıza eklenir
  DUSUS_MAX: 12,
  ZIPLA: -11,         // yerden zıplama
  CIFT_ZIPLA: -10,    // havada ikinci zıplama (bir kez)
  FPS: 30
};
const W = F.HUCRE * F.SUTUN, H = F.HUCRE * F.SATIR;
const BOS = ".", PLATFORM = "#", DIKEN = "^", COIN = "o", BASLA = "S", BAYRAK = "F";
const OK_YUKARI = "A", OK_ASAGI = "V", ANAHTAR = "K", KAPI = "D";
const KAROLAR = "./#^oSF" + (TUR >= 2 ? "AV" : "") + (TUR >= 3 ? "KD" : "");

// ================= BÖLÜM VERİSİ ve KOD =================
function bosBolum() { return Array.from({ length: F.SATIR }, () => Array(F.SUTUN).fill(BOS)); }

function ornekBolum() {
  const b = bosBolum(), son = F.SATIR - 1;
  const zemin = (a, z) => { for (let c = a; c <= z; c++) b[son][c] = PLATFORM; };
  zemin(0, 9); zemin(12, 20); zemin(28, 39);
  for (let c = 22; c <= 25; c++) b[son - 2][c] = PLATFORM;
  b[son - 1][16] = DIKEN; b[son - 1][31] = DIKEN; b[son - 1][32] = DIKEN;
  b[son - 3][10] = COIN; b[son - 3][11] = COIN; b[son - 4][23] = COIN; b[son - 4][24] = COIN; b[son - 4][31] = COIN;
  b[son - 1][1] = BASLA; b[son - 1][38] = BAYRAK;
  if (TUR >= 2) {            // dikenli zemini tavandan yürüyerek geç: ok yukarı çeker, sondaki ok geri indirir
    for (let c = 12; c <= 20; c++) b[son - 6][c] = PLATFORM;
    b[son - 1][13] = OK_YUKARI; b[son - 5][20] = OK_ASAGI;
    b[son - 1][15] = DIKEN; b[son - 1][17] = DIKEN;
  }
  if (TUR >= 3) {            // bayrağın önünde kapılı bir duvar; anahtar havadaki platformun üstünde
    for (let r = 0; r <= son - 3; r++) b[r][34] = PLATFORM;
    b[son - 1][34] = KAPI; b[son - 2][34] = KAPI;
    b[son - 4][23] = ANAHTAR; b[son - 1][31] = BOS; b[son - 1][32] = BOS; b[son - 4][31] = BOS;
  }
  return b;
}

function kodla(b) {
  const duz = b.map(r => r.join("")).join("/");
  let out = "", i = 0;
  while (i < duz.length) {
    let j = i; while (j < duz.length && duz[j] === duz[i]) j++;
    const n = j - i; out += (n >= 3 ? n + duz[i] : duz[i].repeat(n)); i = j;
  }
  return "PB" + TUR + "-" + out;
}

function kodCoz(kod) {
  kod = (kod || "").trim();
  const surum = /^PB([123])-/.exec(kod);
  if (!surum) throw new Error("Kod PB" + TUR + "- ile başlamalı.");
  if (+surum[1] !== TUR) throw new Error("Bu kod " + surum[1] + ". turun bölümü. Bu sayfa " + TUR + ". tur için.");
  let duz = "", sayi = "";
  for (const ch of kod.slice(4)) {
    if (ch >= "0" && ch <= "9") { sayi += ch; continue; }
    if (!KAROLAR.includes(ch)) throw new Error("Kodda tanımadığım bir karakter var: " + ch);
    duz += ch.repeat(sayi ? parseInt(sayi, 10) : 1); sayi = "";
  }
  const satirlar = duz.split("/");
  if (satirlar.length !== F.SATIR || satirlar.some(s => s.length !== F.SUTUN)) throw new Error("Kod eksik ya da bozuk görünüyor. Baştan sona kopyaladığından emin ol.");
  return satirlar.map(s => s.split(""));
}

// Tekrar kodu: ajanın bir koşusu. PR1-<bölüm özeti>-<hamleler>-<kaçıncı oyunda öğrendi, öğrenemediyse x>. Hamleler: a dur, b sol, c sağ, d zıpla, e sol+zıpla, f sağ+zıpla.
function bolumOzeti(kod) { let t = 0; for (let i = 0; i < kod.length; i++) t = (t + (i + 1) * kod.charCodeAt(i)) % 65536; return t.toString(16).padStart(4, "0"); }
function tekrarCoz(kod) {
  kod = (kod || "").trim();
  if (!kod) throw new Error("Kutu boş. Önce rakip takımın Colab defterinden aldığı tekrar kodunu (PR1-...) yapıştır.");
  if (/^PB[0-9]-/.test(kod)) throw new Error('Bu bir bölüm kodu (PB...). Buraya tekrar kodu (PR1-...) gelir; bölüm kodu yukarıdaki "Başka bir bölümü aç" kutusuna yapıştırılır.');
  if (kod.startsWith('PG1.')) throw new Error('Bu bir Pong model kodu. Buraya parkurun tekrar kodu (PR1-...) gelir.');
  const p = kod.split("-");
  if ((p.length !== 3 && p.length !== 4) || p[0] !== "PR1") throw new Error("Bu bir tekrar kodu değil. Tekrar kodu PR1- ile başlar ve Colab defterinde eğitim bitince en altta çıkar.");
  if (p.length === 4 && !/^(x|[0-9]{1,12})$/.test(p[3])) throw new Error("Tekrar kodu eksik ya da bozuk görünüyor.");
  const hamleler = []; let sayi = "";
  for (const ch of p[2]) {
    if (ch >= "0" && ch <= "9") { sayi += ch; continue; }
    const h = "abcdef".indexOf(ch);
    if (h < 0) throw new Error("Tekrar kodunda tanımadığım bir karakter var: " + ch);
    for (let n = sayi ? parseInt(sayi, 10) : 1; n > 0; n--) hamleler.push(h);
    sayi = "";
  }
  if (!hamleler.length || hamleler.length > 5400) throw new Error("Tekrar kodu eksik ya da bozuk görünüyor.");
  return { ozet: p[1], hamleler, ogrenme: p.length === 4 && p[3] !== "x" ? parseInt(p[3], 10) : null };
}
const HAMLELER = [[0, false], [-1, false], [1, false], [0, true], [-1, true], [1, true]];   // [yön, zıpla]

function bul(b, ne) { const out = []; for (let r = 0; r < F.SATIR; r++) for (let c = 0; c < F.SUTUN; c++) if (b[r][c] === ne) out.push([c, r]); return out; }

// ================= FİZİK (tam sayı, sabit adım) =================
// o: oyun durumu. Kapı, anahtar alınana kadar platform gibi katıdır.
function kati(b, c, r, o) {
  if (r < 0 || r >= F.SATIR || c < 0 || c >= F.SUTUN) return false;
  return b[r][c] === PLATFORM || (b[r][c] === KAPI && !(o && o.anahtar));
}
// Tavan dikeni (2. turdan itibaren): üstünde platform olan, altında platform olmayan diken tavandan sarkar.
function tavanDikeni(b, c, r) { return TUR >= 2 && r > 0 && b[r - 1][c] === PLATFORM && !(r + 1 < F.SATIR && b[r + 1][c] === PLATFORM); }
function kutuKatiMi(b, x, y, o) {
  const c0 = Math.floor(x / F.HUCRE), c1 = Math.floor((x + F.OYUNCU_W - 1) / F.HUCRE);
  const r0 = Math.floor(y / F.HUCRE), r1 = Math.floor((y + F.OYUNCU_H - 1) / F.HUCRE);
  for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) if (kati(b, c, r, o)) return true;
  return false;
}
function kesisir(ax, ay, aw, ah, bx, by, bw, bh) { return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by; }

function yeniOyun(b) {
  const s = bul(b, BASLA)[0];
  return { x: s[0] * F.HUCRE + (F.HUCRE - F.OYUNCU_W) / 2, y: (s[1] + 1) * F.HUCRE - F.OYUNCU_H, vy: 0, yerde: false, havaHakki: 1,
           coinler: new Set(), kare: 0, bitti: null, yon: 1,
           yc: 1, anahtar: false, aletDegdi: false };   // yc: yerçekimi yönü (1 aşağı, -1 yukarı)
}

// girdi: {sol, sag, zipla}  (zipla: bu karede tuşa yeni basıldı)
function adim(b, o, g) {
  if (o.bitti) return o;
  o.kare++;
  const vx = (g.sag ? F.KOSU : 0) - (g.sol ? F.KOSU : 0);
  if (vx) o.yon = vx > 0 ? 1 : -1;
  if (g.zipla) {
    if (o.yerde) { o.vy = F.ZIPLA * o.yc; o.yerde = false; }
    else if (o.havaHakki > 0) { o.vy = F.CIFT_ZIPLA * o.yc; o.havaHakki--; }
  }
  o.vy = Math.max(-F.DUSUS_MAX, Math.min(o.vy + F.YERCEKIMI * o.yc, F.DUSUS_MAX));
  // yatay
  if (vx) {
    let nx = Math.max(0, Math.min(W - F.OYUNCU_W, o.x + vx));
    if (kutuKatiMi(b, nx, o.y, o)) {
      if (vx > 0) nx = Math.floor((nx + F.OYUNCU_W - 1) / F.HUCRE) * F.HUCRE - F.OYUNCU_W;
      else nx = (Math.floor(nx / F.HUCRE) + 1) * F.HUCRE;
    }
    o.x = nx;
  }
  // dikey
  let ny = o.y + o.vy; o.yerde = false;
  if (kutuKatiMi(b, o.x, ny, o)) {
    if (o.vy > 0) { ny = Math.floor((ny + F.OYUNCU_H - 1) / F.HUCRE) * F.HUCRE - F.OYUNCU_H; if (o.yc > 0) { o.yerde = true; o.havaHakki = 1; } }
    else { ny = (Math.floor(ny / F.HUCRE) + 1) * F.HUCRE; if (o.yc < 0) { o.yerde = true; o.havaHakki = 1; } }
    o.vy = 0;
  }
  o.y = ny;
  if (o.y > H || (o.yc < 0 && o.y + F.OYUNCU_H < 0)) { o.bitti = "oldu"; return o; }   // aşağı düştü ya da ters yerçekimiyle yukarı uçtu
  // nesneler
  const c0 = Math.floor(o.x / F.HUCRE), c1 = Math.floor((o.x + F.OYUNCU_W - 1) / F.HUCRE);
  const r0 = Math.floor(o.y / F.HUCRE), r1 = Math.floor((o.y + F.OYUNCU_H - 1) / F.HUCRE);
  for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
    if (r < 0 || r >= F.SATIR || c < 0 || c >= F.SUTUN) continue;
    const t = b[r][c], hx = c * F.HUCRE, hy = r * F.HUCRE;
    if (t === DIKEN && kesisir(o.x, o.y, F.OYUNCU_W, F.OYUNCU_H, hx + 4, tavanDikeni(b, c, r) ? hy : hy + 10, 16, 14)) { o.bitti = "oldu"; return o; }
    if (t === COIN && kesisir(o.x, o.y, F.OYUNCU_W, F.OYUNCU_H, hx + 6, hy + 6, 12, 12)) o.coinler.add(c + "," + r);
    if (t === BAYRAK && kesisir(o.x, o.y, F.OYUNCU_W, F.OYUNCU_H, hx + 4, hy, 16, 24)) { o.bitti = "kazandi"; }
    if (t === OK_YUKARI && kesisir(o.x, o.y, F.OYUNCU_W, F.OYUNCU_H, hx + 4, hy + 4, 16, 16)) { o.yc = -1; o.aletDegdi = true; }
    if (t === OK_ASAGI && kesisir(o.x, o.y, F.OYUNCU_W, F.OYUNCU_H, hx + 4, hy + 4, 16, 16)) o.yc = 1;
    if (t === ANAHTAR && kesisir(o.x, o.y, F.OYUNCU_W, F.OYUNCU_H, hx + 6, hy + 6, 12, 12)) o.anahtar = true;
  }
  return o;
}

// Bölüm kodunun açılması için bayrağa ulaşmak yetmez: turun yeni parçası da kullanılmış olmalı.
function sartEksik(o) {
  if (TUR >= 2 && !o.aletDegdi) return "ters yerçekimi okuna hiç değmedin";
  if (TUR >= 3 && !o.anahtar) return "anahtarı almadın";
  return "";
}


function hucreCiz(g, t, x, y, b, c, r) {
  const S = F.HUCRE;
  if (t === PLATFORM) {
    g.fillStyle = "#8a5a3c"; g.fillRect(x, y, S, S);
    g.fillStyle = "#74492f"; g.fillRect(x + 4, y + 13, 5, 4); g.fillRect(x + 14, y + 8, 5, 4);
    const ustBos = !b || r === 0 || b[r - 1][c] !== PLATFORM;
    if (ustBos) { g.fillStyle = "#4fae4a"; g.fillRect(x, y, S, 6); g.fillStyle = "#3d9440"; g.fillRect(x, y + 6, S, 2); }
  } else if (t === DIKEN) {
    const tavan = b && tavanDikeni(b, c, r), taban = tavan ? y : y + S, uc = tavan ? y + 16 : y + 8, orta = tavan ? y + 10 : y + 14;
    g.fillStyle = "#59636b";
    for (let i = 0; i < 2; i++) { g.beginPath(); g.moveTo(x + 2 + i * 10, taban); g.lineTo(x + 7 + i * 10, uc); g.lineTo(x + 12 + i * 10, taban); g.closePath(); g.fill(); }
    g.fillStyle = "#c7d0d6";
    for (let i = 0; i < 2; i++) { g.beginPath(); g.moveTo(x + 5 + i * 10, orta); g.lineTo(x + 7 + i * 10, uc); g.lineTo(x + 9 + i * 10, orta); g.closePath(); g.fill(); }
  } else if (t === OK_YUKARI || t === OK_ASAGI) {
    const yukari = t === OK_YUKARI;
    g.fillStyle = yukari ? "#7a4fc9" : "#1f8f8a"; g.fillRect(x + 3, y + 3, S - 6, S - 6);
    g.fillStyle = "#fff"; g.beginPath();
    if (yukari) { g.moveTo(x + 12, y + 5); g.lineTo(x + 19, y + 13); g.lineTo(x + 14, y + 13); g.lineTo(x + 14, y + 19); g.lineTo(x + 10, y + 19); g.lineTo(x + 10, y + 13); g.lineTo(x + 5, y + 13); }
    else { g.moveTo(x + 12, y + 19); g.lineTo(x + 19, y + 11); g.lineTo(x + 14, y + 11); g.lineTo(x + 14, y + 5); g.lineTo(x + 10, y + 5); g.lineTo(x + 10, y + 11); g.lineTo(x + 5, y + 11); }
    g.closePath(); g.fill();
  } else if (t === ANAHTAR) {
    g.strokeStyle = "#d19a0a"; g.lineWidth = 3; g.beginPath(); g.arc(x + 8, y + 12, 4, 0, 7); g.stroke();
    g.fillStyle = "#d19a0a"; g.fillRect(x + 12, y + 11, 9, 3); g.fillRect(x + 16, y + 13, 2, 4); g.fillRect(x + 19, y + 13, 2, 3);
  } else if (t === KAPI) {
    const acik = mod !== "ciz" && oyun && oyun.anahtar;
    if (acik) { g.strokeStyle = "#8b6b4a"; g.lineWidth = 2; g.setLineDash([4, 3]); g.strokeRect(x + 2, y + 1, S - 4, S - 2); g.setLineDash([]); }
    else { g.fillStyle = "#5a3d28"; g.fillRect(x + 1, y, S - 2, S); g.fillStyle = "#3f2a1b"; g.fillRect(x + 4, y + 3, S - 8, S - 6); g.fillStyle = "#f2b61c"; g.fillRect(x + 15, y + 11, 3, 3); }
  } else if (t === COIN) {
    g.fillStyle = "#f2b61c"; g.beginPath(); g.arc(x + S / 2, y + S / 2, 7, 0, 7); g.fill();
    g.fillStyle = "#fbe08a"; g.beginPath(); g.arc(x + S / 2 - 2, y + S / 2 - 2, 3, 0, 7); g.fill();
  } else if (t === BAYRAK) {
    g.fillStyle = "#3a4750"; g.fillRect(x + 6, y + 1, 3, S - 1);
    g.fillStyle = "#e2582b"; g.beginPath(); g.moveTo(x + 9, y + 2); g.lineTo(x + 21, y + 7); g.lineTo(x + 9, y + 12); g.closePath(); g.fill();
  } else if (t === BASLA) {
    g.globalAlpha = 0.45; oyuncuCiz(g, x + (S - F.OYUNCU_W) / 2, y + S - F.OYUNCU_H, 1); g.globalAlpha = 1;
  }
}

function oyuncuCiz(g, x, y, yon, ters) {
  g.fillStyle = "#2b6fd4";
  if (ters) { g.fillRect(x, y, F.OYUNCU_W, F.OYUNCU_H - 2); g.fillRect(x + 2, y + F.OYUNCU_H - 2, F.OYUNCU_W - 4, 2); }
  else { g.fillRect(x, y + 2, F.OYUNCU_W, F.OYUNCU_H - 2); g.fillRect(x + 2, y, F.OYUNCU_W - 4, 2); }
  const gy = ters ? y + F.OYUNCU_H - 10 : y + 5;
  g.fillStyle = "#fff"; g.fillRect(x + (yon > 0 ? 8 : 2), gy, 4, 5);
  g.fillStyle = "#16222b"; g.fillRect(x + (yon > 0 ? 10 : 2), ters ? gy : gy + 2, 2, 3);
}


return { F, TUR, W, H, KAROLAR, HAMLELER, BOS, PLATFORM, DIKEN, COIN, BASLA, BAYRAK, OK_YUKARI, OK_ASAGI, ANAHTAR, KAPI,
         kodla, kodCoz, bolumOzeti, tekrarCoz, bul, tavanDikeni, yeniOyun, adim, sartEksik, hucreCiz, oyuncuCiz,
         oyunAyarla(o) { oyun = o; } };
}
