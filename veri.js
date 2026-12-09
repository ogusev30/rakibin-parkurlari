// Uygulamadaki her şey buradan okunur. Koşular yalnızca gerçek tekrar kodlarından oynar; puan da tekrar kodunun içinden okunur.
const GITHUB = "https://github.com/ogusev30/rakibin-parkurlari";

const PARKURLAR = [
  {
    ad: "1. parkur",
    bolumKodu: "PB1-40./40./6.3#..^28./11.#17.^#9./..3#24.##9./.o.^^oo3.#17.##10./8#18.^##11./12.oo12.##..#..#6./5.4#3.##8.o..##13./4.^16.^o..#.##..#8./3.##14.#.##4.##..o8./..#15.##8.#..#.#6./S13.o^^3.6#..#.3^5.F./##10.9#7.12#",
    tekrarKodu: "PR1-0e89-3cecefefc5fbfabfbfabca4f4cffc6dfcfccfccfcfcfcfccfcfccfcff12ce7c5f7cdcacbcdff3c5fdbfecde6dfbcbfebe3d9c5fcffcffc3fcfcfc3f7ceccff3c3fcfc6fcfcffcfaafd4cbcecffcfcf3cfcfbfefccffccffcc6fdfdd7cec3fcfc4fdcff5c7fcfcffdffcffcfb-71666",
    // En iyi eğitimin ödül tablosu. sabit: defterde "dokunma" diye verilen sayılar; defter: defterdeki değeri (değiştirildiyse gösterilir).
    odul: [
      { ad: "BAYRAGA_ULASINCA", deger: 10, sabit: true, ne: "Bayrağa değince, bir kere" },
      { ad: "OLUNCE", deger: 1, sabit: true, defter: -2, ne: "Ölünce, bir kere" },
      { ad: "COIN_ALINCA", deger: 6, sabit: true, defter: 0, ne: "Coin başına" },
      { ad: "BAYRAGA_YAKLASINCA", deger: 9, ne: "Yolun tamamı için toplam; ilk kez gidilen kısmı kadar" },
      { ad: "YENI_YER_KESFEDINCE", deger: 0.5, ne: "Koşuda ilk kez girilen her hücre için" },
      { ad: "ANAHTARA_YAKLASINCA", deger: 0, ne: "Yalnızca 3. tur" },
    ],
    olcu: "yol üzerinden",
    odulNotu: "OLUNCE ve COIN_ALINCA defterde sabit verilir; öğretmenin izniyle değiştirildi.",
    // { ne: "neyi değiştirdim", neden: "neden", sonuc: "puan ya da öğrenemedi", ulasan: "bayrağa ulaşan %" , enIyi: true }
    denemeler: [
      { ne: "BAYRAGA_YAKLASINCA 9, YENI_YER_KESFEDINCE 0,5, COIN_ALINCA 6, OLUNCE 1", neden: "", sonuc: "71.666", ulasan: "%90+", enIyi: true },
    ],
    ogrendiklerim: "",
  },
  {
    ad: "2. parkur",
    bolumKodu: "",
    tekrarKodu: "",
    odul: [],
    olcu: "",
    odulNotu: "",
    denemeler: [],
    ogrendiklerim: "",
  },
];
