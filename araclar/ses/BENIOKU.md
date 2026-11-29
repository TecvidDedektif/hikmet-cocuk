# Kur'an sesleri

**Siteye Kur'an ses dosyası konmaz.** Sesler Quran.com'un (Quran Foundation) sunucusundan doğrudan çalınır.
Quran Foundation'ın geliştirici şartları ses dosyalarının başka bir yerde barındırılmasına izin vermiyor
(en fazla 1 hafta önbellek; kullanıcının kendi istediği çevrimdışı indirme hariç) ve kaynakla okuyanın
belirtilmesini istiyor (sitenin altındaki künye). QuranicAudio'nun dosyaları da sadece kişisel kullanım için.
2026-11-29'a kadar sitede kesilmiş kopyalar (`ses/kelime/`, `ses/ayet/`) vardı; kaldırıldı, aynı parçalar artık
kaynaktan, aynı başlangıç ve bitişle çalıyor.

İki kaynak:

- **Tek kelimeler:** Quran.com'un kelime kelime kaydı, `https://audio.qurancdn.com/wbw/SSS_AAA_KKK.mp3`
  (K = kelimenin âyetteki gerçek sırası, durak işaretleri sayılmaz). Her kelime ayrı okunmuş, başı sonu temiz.
  Âyet sonundaki kelimeler durularak okunur (الْقَارِعَةُ "el-kâriah", خَلَقَ "halak"), âyetin ortasındakiler tam
  okunur; harekesi duyulsun istenen yerde (Elif-Ba) kelimeyi âyetin ortasından seç.
- **Husarî (muallim) parçaları:** iki kelimelik örnekler (munfasıl ancak iki kelime bağlanınca duyulur), kelime
  kaydı kesik biten birkaç kelime ve ezber âyetleri. Sûrenin kaydı
  `https://download.quranicaudio.com/qdc/khalil_al_husary/muallim/<sûre>.mp3` (128 kbps sabit bit hızı, tarayıcı
  istenen saniyeye doğrudan atlar); parçanın başı ve sonu `tecvid/sesler.js` içinde `SES_KAYNAK`:
  `"36-14-8-9": [36, baş, son]`, `"ayet/112-1": [112, baş, son]`. Husarî âyetin ortasında uzun durduysa iki parça:
  `[sûre, baş1, son1, baş2, son2]`, site araya 0,7 sn koyar (1:7 ve 110:3).

## Yeni kelime ya da âyet eklemek

1. Tek kelime: `tecvid/sesler.js` içindeki `KELIME_SES` listesine `"yazı": "sûre-âyet-kelime"` ekle. Başka bir şey gerekmez.
   Elif-Ba dersinde `elifba/dersler.js` içinde `ses: 'sûre-âyet-kelime'`.
2. Husarî parçası: `python3 husari_zaman.py 36:14:8-9` (kelimeler) ya da `python3 husari_zaman.py 112:1` (âyet)
   Quran.com'un kelime zamanlarından satırı yazar; `SES_KAYNAK`'a ekle. Âyet zamanı âyetten sonraki sessizliği de
   içine alır, kelime zamanı bazen kısadır: sitede dinleyip sonu kısalt ya da uzat.
3. Ezber âyetinde hafta dosyasına `ses: '112-1'`. `SES_KAYNAK`'ta olmayan âyet, Quran.com'un Husarî muallim âyet
   dosyasından çalar (`mirrors.quranicaudio.com/everyayah/Husary_Muallim_128kbps/SSSAAA.mp3`).

## Eski kesim araçları

Aşağıdaki araçlar 2026-11-29'a kadar sitedeki ses kopyalarını üretiyordu. Siteye dosya koymak için artık
kullanılmazlar; sınırları bulmak ve karşılaştırmak için kaldılar. `SES_KAYNAK`'taki zamanlar, eski kesimlerin sûre
kaydındaki yerinden (dalga biçimi karşılaştırmasıyla, benzerlik 0,97–0,999) bulundu.

1. `kelimeler.json`, sûre sesleri `mp3/<no>.mp3` ve kelime zamanları `zaman_<no>.json`
   (`https://api.qurancdn.com/api/qdc/audio/reciters/12/audio_files?chapter=<no>&segments=true`).
2. `eslestir.py` kelimeyi âyetteki yerine eşler, `hizala.py` kaba hizalama, `kes.py` Husarî'de kelime sınırları,
   `wbw_indir.py` kelime kayıtlarını indirir, `kes2.py` kesip `k2/` yazar, `kenar.py` uçları gösterir,
   `ayet_kes.py` âyetleri keser, `parca.py` duraklardan böler.

## Elif-Ba harf sesleri (`harf_ses.py`)

`ses/harf/<id>.mp3`: 29 harfin adı, Türkçe Elif-Ba okunuşuyla ("Elif, Be, Te, Se, Cim … Lamelif, Ye").
Bilgisayar sesiyle üretilir: Piper ses motoru (`pip install piper-tts`), Türkçe "fahrettin" sesi
(`tr_TR-fahrettin-medium.onnx` ve `.onnx.json`, rhasspy/piper-voices; veri seti CC0, serbest kullanım).

    python3 harf_ses.py <tr_TR-fahrettin-medium.onnx> ../../ses/harf          # hepsi
    python3 harf_ses.py <model> ../../ses/harf 1.35 be,vav                     # sadece bazıları

Tek heceli adlar ("Be.") tek başına söyletilince sonu kesik çıkıyor; araç "Harfin adı: Be." cümlesini
söyletip son kelimeyi keser. Her satırda kelimenin ses zarfı yazar: baştan sona bir kelime görünmeli.
Bir hoca kendi sesiyle okursa dosyayı aynı adla değiştirmek yeter (`elifba/harfler.js` içindeki `kayit`
listesi zaten bütün harfleri içeriyor).
