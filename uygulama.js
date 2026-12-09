(function () {
"use strict";
// Oynatıcı: parkur sayfasındaki "Ajanın koşusunu izle" ile aynı döngü. Her karede tekrar kodundaki bir hamle motorun adim()'ına verilir;
// koşu bayrağa ulaşınca, ölünce ya da hamleler bitince durur. Geri sarmak için koşu baştan yeniden hesaplanır.

const HAMLE_AD = ["dur", "sol", "sağ", "zıpla", "sol + zıpla", "sağ + zıpla"];
const HAMLE_RENK = ["#c9d3d8", "#8fb4ec", "#2b6fd4", "#f2b61c", "#c77dd6", "#e2582b"];
const HIZLAR = [0.25, 0.5, 1, 2];
const SAYFA = { 1: "oyun/parkurmaker.html", 2: "oyun/parkurmaker2.html", 3: "oyun/parkurmaker3.html" };
const sayi = n => n.toLocaleString("tr-TR");
const sn = kare => (kare / 30).toFixed(1).replace(".", ",");

function el(etiket, ozellik, ...cocuklar) {
  const e = document.createElement(etiket);
  for (const [k, v] of Object.entries(ozellik || {})) {
    if (k === "class") e.className = v; else if (k === "html") e.innerHTML = v; else if (k.startsWith("on")) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v);
  }
  for (const c of cocuklar) if (c != null) e.append(c);
  return e;
}

document.getElementById("lejant").append(...HAMLE_AD.map((ad, i) => el("span", { class: "lejant" }, el("i", { style: "background:" + HAMLE_RENK[i] }), ad)));

// Eğitim defterinin yol haritası: bayraktan başlayıp boş hücrelerde dört yöne yayılır; platform ve diken geçilmez, kapı kapalı sayılır.
function yolHaritasi(M, b) {
  const d = b.map(r => r.map(() => null)), kuyruk = [];
  for (const [c, r] of M.bul(b, M.BAYRAK)) { d[r][c] = 0; kuyruk.push([c, r]); }
  for (let i = 0; i < kuyruk.length; i++) {
    const [c, r] = kuyruk[i];
    for (const [c2, r2] of [[c + 1, r], [c - 1, r], [c, r + 1], [c, r - 1]]) {
      if (c2 < 0 || r2 < 0 || c2 >= M.F.SUTUN || r2 >= M.F.SATIR || d[r2][c2] !== null) continue;
      const t = b[r2][c2];
      if (t === M.PLATFORM || t === M.DIKEN || t === M.KAPI) continue;
      d[r2][c2] = d[r][c] + 1; kuyruk.push([c2, r2]);
    }
  }
  return d;
}

// Koşuyu bir kere baştan sona oynatıp her karenin durumunu saklar (sayfadaki oyunKaresi ile aynı sıra ve aynı durma şartı).
function kosuHesapla(M, b, hamleler) {
  const o = M.yeniOyun(b), kopya = h => ({ x: o.x, y: o.y, yon: o.yon, yc: o.yc, anahtar: o.anahtar, bitti: o.bitti, coinler: new Set(o.coinler), hamle: h, kare: o.kare });
  const kareler = [kopya(null)];
  let sira = 0;
  while (!o.bitti && sira < hamleler.length) {
    const h = M.HAMLELER[hamleler[sira++]];
    M.adim(b, o, { sol: h[0] < 0, sag: h[0] > 0, zipla: h[1] });
    kareler.push(kopya(hamleler[sira - 1]));
  }
  return kareler;
}

const oynaticilar = [];

function bekleyenParkur(p) {
  return el("section", { class: "parkur" },
    el("div", { class: "parkur-ust" }, el("h2", {}, p.ad)),
    el("div", { class: "kutu bekliyor" }, el("p", {}, "Rakibimin bu parkuru henüz gelmedi. Ajan eğitilince koşusu burada oynayacak.")));
}

function parkurKur(p) {
  if (!p.bolumKodu || !p.tekrarKodu) return bekleyenParkur(p);
  const tur = +p.bolumKodu[2], M = parkurMotoru(tur);
  let b, t, hata = "";
  try {
    b = M.kodCoz(p.bolumKodu); t = M.tekrarCoz(p.tekrarKodu);
    if (t.ozet !== M.bolumOzeti(M.kodla(b))) hata = "Bu tekrar kodu başka bir bölüme ait.";
  } catch (e) { hata = e.message; }
  if (hata) return el("section", { class: "parkur" }, el("h2", {}, p.ad), el("p", { class: "hata" }, hata));

  const kareler = kosuHesapla(M, b, t.hamleler), son = kareler.length - 1, bitis = kareler[son].bitti;
  const harita = yolHaritasi(M, b), enUzak = Math.max(1, ...harita.flat().filter(v => v !== null));
  const toplamCoin = M.bul(b, M.COIN).length;

  // ---------- arayüz ----------
  const cv = el("canvas", { class: "oyun", width: M.W, height: M.H, tabindex: "0", "aria-label": p.ad + ": ajanın koşusu" });
  const cx = cv.getContext("2d");
  const zaman = el("canvas", { class: "zaman", width: Math.max(son, 1) * 2, height: 22, "aria-label": "Koşunun zaman çizgisi" });
  const zx = zaman.getContext("2d");
  const oynatBtn = el("button", { class: "ana", type: "button", "aria-label": "Oynat" }, "▶");
  const geriBtn = el("button", { type: "button", title: "Bir kare geri", "aria-label": "Bir kare geri" }, "◀");
  const ileriBtn = el("button", { type: "button", title: "Bir kare ileri", "aria-label": "Bir kare ileri" }, "▶");
  const basBtn = el("button", { type: "button", title: "Baştan", "aria-label": "Baştan" }, "⏮");
  const hizSec = el("select", { "aria-label": "Hız" }, ...HIZLAR.map(h => el("option", { value: h }, (h + "x").replace(".", ","))));
  hizSec.value = "1";
  const izBtn = el("button", { type: "button", "aria-pressed": "true" }, "İz");
  const haritaBtn = el("button", { type: "button", "aria-pressed": "false" }, "Yol haritası");
  const durum = el("div", { class: "durum", "aria-live": "off" });

  const s = { kare: 0, oynuyor: false, birikim: 0, hiz: 1, iz: true, harita: false };

  function ciz() {
    const o = kareler[s.kare];
    const grad = cx.createLinearGradient(0, 0, 0, M.H);
    grad.addColorStop(0, "#9fd7ee"); grad.addColorStop(1, "#dff1e6");
    cx.fillStyle = grad; cx.fillRect(0, 0, M.W, M.H);
    const S = M.F.HUCRE;
    if (s.harita) {
      for (let r = 0; r < M.F.SATIR; r++) for (let c = 0; c < M.F.SUTUN; c++) {
        const d = harita[r][c]; if (d === null) continue;
        cx.fillStyle = "hsla(" + Math.round(140 + 140 * d / enUzak) + ",60%,50%,.32)"; cx.fillRect(c * S, r * S, S, S);
      }
    }
    M.oyunAyarla(o);
    for (let r = 0; r < M.F.SATIR; r++) for (let c = 0; c < M.F.SUTUN; c++) {
      const k = b[r][c];
      if (k === M.BOS || k === M.BASLA) continue;
      if (k === M.COIN && o.coinler.has(c + "," + r)) continue;
      if (k === M.ANAHTAR && o.anahtar) continue;
      M.hucreCiz(cx, k, c * S, r * S, b, c, r);
    }
    if (s.harita) {
      cx.font = "700 10px Nunito, sans-serif"; cx.textAlign = "center"; cx.fillStyle = "rgba(29,43,52,.55)";
      for (let r = 0; r < M.F.SATIR; r++) for (let c = 0; c < M.F.SUTUN; c++) if (harita[r][c] !== null && b[r][c] === M.BOS) cx.fillText(harita[r][c], c * S + S / 2, r * S + 15);
    }
    const ox = M.F.OYUNCU_W / 2, oy = M.F.OYUNCU_H / 2;
    if (s.iz) {
      cx.lineWidth = 2; cx.lineJoin = "round";
      cx.strokeStyle = "rgba(43,111,212,.18)"; cx.beginPath();
      kareler.forEach((k, i) => i ? cx.lineTo(k.x + ox, k.y + oy) : cx.moveTo(k.x + ox, k.y + oy)); cx.stroke();
      cx.strokeStyle = "rgba(43,111,212,.85)"; cx.beginPath();
      for (let i = 0; i <= s.kare; i++) { const k = kareler[i]; i ? cx.lineTo(k.x + ox, k.y + oy) : cx.moveTo(k.x + ox, k.y + oy); }
      cx.stroke();
      cx.fillStyle = "#e2582b";
      for (let i = 1; i <= s.kare; i++) if (M.HAMLELER[kareler[i].hamle][1]) { cx.beginPath(); cx.arc(kareler[i].x + ox, kareler[i].y + oy, 3, 0, 7); cx.fill(); }
    }
    M.oyuncuCiz(cx, o.x, o.y, o.yon, o.yc < 0);
    if (s.kare === son && !s.oynuyor) {
      cx.fillStyle = "rgba(29,43,52,.55)"; cx.fillRect(0, M.H / 2 - 34, M.W, 68);
      cx.fillStyle = "#fff"; cx.textAlign = "center"; cx.font = "600 26px Fredoka, sans-serif";
      cx.fillText(bitis === "kazandi" ? "Ajan bayrağa ulaştı!" : bitis === "oldu" ? "Ajan öldü" : "Ajan bayrağa ulaşamadı", M.W / 2, M.H / 2 - 2);
      cx.font = "600 14px Nunito, sans-serif"; cx.fillText(sn(son) + " saniye · ▶ ile baştan izle", M.W / 2, M.H / 2 + 20);
    }
    zamanCiz(); durumYaz();
  }

  function zamanCiz() {
    const w = zaman.width / Math.max(son, 1);
    for (let i = 1; i <= son; i++) { zx.fillStyle = HAMLE_RENK[kareler[i].hamle]; zx.fillRect((i - 1) * w, 0, Math.ceil(w), 22); }
    zx.fillStyle = "#1d2b34"; zx.fillRect(Math.min(s.kare * w, zaman.width - 3), 0, 3, 22);
  }

  function durumYaz() {
    const o = kareler[s.kare], h = o.hamle == null ? [0, false] : M.HAMLELER[o.hamle];
    const tus = (ad, basili) => el("kbd", { class: basili ? "basili" : "" }, ad);
    const sonuc = s.kare < son ? null : bitis === "kazandi" ? el("span", { class: "rozet tamam" }, "Bayrağa ulaştı") : el("span", { class: "rozet eksik" }, bitis === "oldu" ? "Öldü" : "Ulaşamadı");
    durum.replaceChildren(
      el("span", { class: "rozet" }, "Kare " + s.kare + " / " + son),
      el("span", { class: "rozet" }, sn(s.kare) + " sn"),
      el("span", { class: "tuslar", title: "Bu karede basılan tuşlar" }, tus("←", h[0] < 0), tus("↑", h[1]), tus("→", h[0] > 0)),
      el("span", { class: "rozet" }, o.hamle == null ? "başlangıç" : HAMLE_AD[o.hamle]),
      el("span", { class: "rozet" }, "Coin " + o.coinler.size + " / " + toplamCoin),
      sonuc);
    oynatBtn.textContent = s.oynuyor ? "⏸" : "▶"; oynatBtn.setAttribute("aria-label", s.oynuyor ? "Durdur" : "Oynat");
  }

  function git(k) { s.kare = Math.max(0, Math.min(son, k)); ciz(); }
  function oynatDurdur() {
    if (s.oynuyor) s.oynuyor = false;
    else { if (s.kare === son) s.kare = 0; s.oynuyor = true; s.birikim = 0; }
    ciz();
  }
  function tik(ms) {
    if (!s.oynuyor) return;
    s.birikim += ms * s.hiz;
    const ADIM = 1000 / M.F.FPS; let dondu = false;
    while (s.birikim >= ADIM && s.kare < son) { s.kare++; s.birikim -= ADIM; dondu = true; }
    if (s.kare === son) s.oynuyor = false;
    if (dondu || !s.oynuyor) ciz();
  }

  oynatBtn.addEventListener("click", oynatDurdur);
  geriBtn.addEventListener("click", () => { s.oynuyor = false; git(s.kare - 1); });
  ileriBtn.addEventListener("click", () => { s.oynuyor = false; git(s.kare + 1); });
  basBtn.addEventListener("click", () => { s.oynuyor = false; git(0); });
  hizSec.addEventListener("change", () => { s.hiz = +hizSec.value; });
  izBtn.addEventListener("click", () => { s.iz = !s.iz; izBtn.setAttribute("aria-pressed", s.iz); ciz(); });
  haritaBtn.addEventListener("click", () => { s.harita = !s.harita; haritaBtn.setAttribute("aria-pressed", s.harita); ciz(); });
  const zamandanGit = e => { const r = zaman.getBoundingClientRect(); s.oynuyor = false; git(Math.round((e.clientX - r.left) / r.width * son)); };
  zaman.addEventListener("pointerdown", e => { zaman.setPointerCapture(e.pointerId); zamandanGit(e); });
  zaman.addEventListener("pointermove", e => { if (e.buttons) zamandanGit(e); });
  cv.addEventListener("click", oynatDurdur);
  cv.addEventListener("keydown", e => {
    if (e.key === " ") { e.preventDefault(); oynatDurdur(); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); s.oynuyor = false; git(s.kare - 1); }
    else if (e.key === "ArrowRight") { e.preventDefault(); s.oynuyor = false; git(s.kare + 1); }
  });

  // ---------- puan, ödül tablosu, kodlar, denemeler ----------
  const puan = t.ogrenme
    ? el("span", { class: "puan" }, "Puan: " + sayi(t.ogrenme) + ". oyunda öğrendi")
    : el("span", { class: "puan hata" }, "Puan yok: öğrenmiş sayılmadı");

  const odulTablo = el("table", {},
    el("thead", {}, el("tr", {}, el("th", {}, "Ödül"), el("th", {}, "Değer"), el("th", {}, "Ne zaman"))),
    el("tbody", {}, ...p.odul.map(o => el("tr", {},
      el("td", {}, el("code", {}, o.ad)),
      el("td", { class: "sayi" + (o.defter !== undefined ? " degisti" : "") }, String(o.deger).replace(".", ","), o.defter !== undefined ? el("span", { class: "not" }, " (defterde " + o.defter + ")") : null),
      el("td", {}, o.ne)))));

  const kodKutusu = (baslik, kod) => {
    const ta = el("textarea", { readonly: "", "aria-label": baslik }); ta.value = kod;
    const msj = el("span", { class: "sonuc" });
    const btn = el("button", { type: "button", onclick: () => {
      ta.select(); (navigator.clipboard ? navigator.clipboard.writeText(kod) : Promise.reject()).catch(() => document.execCommand("copy"));
      msj.textContent = "Kopyalandı ✓"; setTimeout(() => { msj.textContent = ""; }, 1500);
    } }, "Kopyala");
    return [el("h3", {}, baslik), ta, el("div", { class: "satir" }, btn, msj)];
  };

  const denemeTablo = p.denemeler.length ? el("div", { class: "tablo-kap" }, el("table", {},
    el("thead", {}, el("tr", {}, el("th", {}, "#"), el("th", {}, "Ne değiştirdim"), el("th", {}, "Neden"), el("th", {}, "Sonuç"), el("th", {}, "Bayrağa ulaşan"))),
    el("tbody", {}, ...p.denemeler.map((d, i) => el("tr", { class: d.enIyi ? "en-iyi" : "" },
      el("td", { class: "sayi" }, i + 1), el("td", {}, d.ne), el("td", {}, d.neden || "—"),
      el("td", { class: "sayi" }, d.sonuc + (d.enIyi ? " ★" : "")), el("td", { class: "sayi" }, d.ulasan || "—"))))))
    : el("p", { class: "not" }, "Deneme tablosu yakında.");

  const kart = el("section", { class: "parkur" },
    el("div", { class: "parkur-ust" }, el("h2", {}, p.ad), el("span", { class: "rozet" }, tur + ". tur"), el("span", { class: "bosluk" }), puan),
    el("div", { class: "saha" }, cv,
      el("div", { class: "denetim" }, basBtn, geriBtn, oynatBtn, ileriBtn, hizSec, el("span", { class: "bosluk" }), izBtn, haritaBtn),
      zaman, durum),
    el("div", { class: "ikili" },
      el("div", { class: "kutu" }, el("h3", {}, "Ödül tablosu"), el("p", { class: "not" }, "Yaklaşma ölçüsü: " + p.olcu + "."), odulTablo, p.odulNotu ? el("p", { class: "not" }, p.odulNotu) : null),
      el("div", { class: "kutu" }, ...kodKutusu("Rakibimin bölüm kodu", p.bolumKodu), ...kodKutusu("Ajanın tekrar kodu", p.tekrarKodu),
        el("p", { class: "not", html: 'Kendin doğrula: <a href="' + SAYFA[tur] + '" target="_blank" rel="noopener">parkur sayfasını</a> aç, bölüm kodunu <b>Başka bir bölümü aç</b> kutusuna, tekrar kodunu <b>Ajanın koşusunu izle</b> kutusuna yapıştır.' }))),
    el("div", { class: "kutu" }, el("h3", {}, "Denemelerim"), denemeTablo),
    p.ogrendiklerim ? el("div", { class: "kutu" }, el("h3", {}, "Ne öğrendim"), ...p.ogrendiklerim.split("\n\n").map(par => el("p", {}, par))) : null);

  oynaticilar.push({ tik, s });
  ciz();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(ciz);
  return kart;
}

const kok = document.getElementById("parkurlar");
for (const p of PARKURLAR) kok.append(parkurKur(p));
if (GITHUB) document.getElementById("github").append("Kaynak kod: ", el("a", { href: GITHUB }, GITHUB));

// İlk koşu sayfa açılınca kendiliğinden oynar.
if (oynaticilar[0]) { oynaticilar[0].s.oynuyor = true; }
let onceki = performance.now();
function dongu(zamanDamgasi) {
  const ms = Math.min(100, zamanDamgasi - onceki); onceki = zamanDamgasi;
  for (const o of oynaticilar) o.tik(ms);
  requestAnimationFrame(dongu);
}
requestAnimationFrame(dongu);
})();
