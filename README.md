# Hikmet Çocuk · Hikmet Kids

Çocuklar için ücretsiz bir Kur'an öğrenme uygulaması: Arap harfleri (Elif-Ba), tecvid kuralları, dua ve sûre ezberi. Oyunlar, yıldızlar ve rozetlerle.

- **Dört dil:** Türkçe, İngilizce, Hollandaca, Almanca. İlk açılışta seçilir, sonra üstteki dil düğmesiyle değişir.
- **Hesap yok, sunucu yok, reklam yok.** İlerleme sadece cihazda (`localStorage`) saklanır.
- **Kur'an sesleri** Quran.com'un (Quran Foundation) sunucusundan doğrudan çalınır; uygulamada kopyası tutulmaz. Harf ve hece sesleri uygulamanın içindedir (`ses/`).

Ahi Evran Camii hafta sonu dersleri sitesinden doğdu; aynı içerik dosyalarını kullanır.

## İçindekiler

| Bölüm | Adres | Dosya |
| --- | --- | --- |
| Elif-Ba: harfler, parmakla yazma, dinle ve bul, harekeler, hece, cezm | `#/elifba` | `elifba/harfler.js`, `elifba/dersler.js` |
| Tecvid: med kuralları, örnekler, oyunlar, karışık tekrar | `#/tecvid` | `tecvid/kurallar.js`, `tecvid/sesler.js` |
| Ezber karnesi: dinle, tekrar et, kelimeleri gizle, belge | `#/ezber` | `ezber/plan.js` |
| Rozetler | `#/rozetler` | `js/uygulama.js` |
| Hakkında ve gizlilik | `#/hakkinda` | `js/uygulama.js` |
| Dil seçimi | `#/dil` | `js/uygulama.js` |

## Diller

- İçerik dosyalarında her yazı `{ nl, tr, en, de }` biçimindedir. Eksik dil olursa İngilizcesi, o da yoksa Türkçesi gösterilir.
- Arayüz yazıları `js/uygulama.js` içinde `L(nl, tr, en, de)` ile yazılır.
- İngilizce ve Almanca kaynaklarda sûre adları uluslararası yazılır (ör. "Yasin 36:79").
- İngilizce ve Almanca dini metinlerin bir hoca tarafından okunup onaylanması gerekir.

## Çalıştırmak

Statik bir sitedir; derleme yok. Klasörde `python3 -m http.server` çalıştırıp tarayıcıda açmak yeter. Yayın: GitHub Pages (Settings → Pages → `main` dalı).

## Kaynaklar ve lisanslar

- Kur'an sesleri: [Quran.com / Quran Foundation](https://api-docs.quran.foundation/legal/developer-terms/); kelime kelime kayıtlar ve Mahmud Halil el-Husarî (muallim). Kopyalanmaz, doğrudan çalınır.
- Yazı tipleri: Amiri, Scheherazade New, Figtree, Bricolage Grotesque (SIL Open Font License, `fonts/` içinde lisans dosyaları).
- Harf ve hece sesleri: Google AI Studio (Gemini TTS) ile üretildi.
