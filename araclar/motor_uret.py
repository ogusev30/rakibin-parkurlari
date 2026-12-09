"""oyun/parkurmaker.html içindeki oyun motorunu (fizik + çizim) kelimesi kelimesine motor.js'ye kopyalar.

Motor yeniden yazılmaz: sayfadaki kod parçaları işaretlerden kesilip bir fabrikanın içine konur.
Tek değişiklik `const TUR = 1;` satırının çıkarılmasıdır; TUR fabrikaya parametre olarak gelir.
Çalıştır: python3 araclar/motor_uret.py
"""
import pathlib, re

KOK = pathlib.Path(__file__).resolve().parent.parent
sayfa = (KOK / "oyun" / "parkurmaker.html").read_text(encoding="utf-8")


def kes(bas, son):
    i = sayfa.index(bas); j = sayfa.index(son, i)
    return sayfa[i:j]


cekirdek = kes("// ================= SABİTLER", "// ================= ÇİZİM")
cekirdek, n = re.subn(r"^const TUR = \d;.*\n", "", cekirdek, flags=re.M)
assert n == 1, "TUR satırı bulunamadı"
cizim = kes("function hucreCiz(", "function sahneCiz(")

motor = f"""// OTOMATİK ÜRETİLDİ: araclar/motor_uret.py, oyun/parkurmaker.html içinden. Elle değiştirme.
// Aşağıdaki fizik ve çizim kodu parkur sayfasındakiyle harfi harfine aynıdır; yalnızca TUR parametre olarak gelir.
function parkurMotoru(TUR) {{
"use strict";
let mod = "tekrar", oyun = null;   // hucreCiz, kapının açık mı kapalı mı çizileceğine bunlardan bakar
{cekirdek}
{cizim}
return {{ F, TUR, W, H, KAROLAR, HAMLELER, BOS, PLATFORM, DIKEN, COIN, BASLA, BAYRAK, OK_YUKARI, OK_ASAGI, ANAHTAR, KAPI,
         kodla, kodCoz, bolumOzeti, tekrarCoz, bul, tavanDikeni, yeniOyun, adim, sartEksik, hucreCiz, oyuncuCiz,
         oyunAyarla(o) {{ oyun = o; }} }};
}}
"""
(KOK / "motor.js").write_text(motor, encoding="utf-8")
print("motor.js yazıldı:", len(motor.splitlines()), "satır")
