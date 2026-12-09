# Ajanım rakibin parkurlarında

Pekiştirmeli öğrenmeyle (PPO, Colab) eğittiğim ajanın, rakibimin iki parkurundaki en iyi koşularını oynatan statik site.

- Her koşu `veri.js` içindeki gerçek bir tekrar kodundan (`PR1-…`) kare kare oynar; puan da tekrar kodunun içinden okunur.
- `motor.js`, dersin parkur sayfasındaki (`oyun/parkurmaker.html`) fizik ve çizim kodunun harfi harfine kopyasıdır. `python3 araclar/motor_uret.py` ile yeniden üretilir.
- `araclar/dogrula.py`: aynı motorun Python karşılığı; bir bölüm kodu ve tekrar kodunun bayrağa ulaşıp ulaşmadığını yazar.
- `oyun/`: dersin parkur sayfaları, değiştirilmeden.

Derleme yok: Vercel'de "Other" çerçevesiyle olduğu gibi yayınlanır.
