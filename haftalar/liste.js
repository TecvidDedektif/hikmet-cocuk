/* ============================================================
   Yaş grupları ve haftaların sırası (eskiden yeniye).
   İki grup: 7–9 yaş ve 10–15 yaş. 10–15, Hollanda Diyanet Vakfı'nın 13–15 yaş planını izler
   (10–12'nin Temel Dinî Bilgiler planı 15. haftaya kadar 13–15'le aynı).
   Yeni hafta: haftalar/ klasörüne dosyasını ekle, adını grubunun listesine yaz.
     10–15:  'hafta-13'          (dosya: haftalar/hafta-13.js)
     7–9:    '7-9-hafta-13'      (dosya: haftalar/7-9-hafta-13.js)
   Kur'an ve ezber planı 7–15 yaş için ortak: 7–9'un haftası bu konuları
   10–15'in aynı haftasından alır (hafta dosyasında ortak: {...}).
   Ana sayfada çocuk grubunu bir kez seçer; en yeni hafta en üstte görünür.
   ============================================================ */

DERS.gruplar([
  { id: '7-9', ad: { nl: '7–9 jaar', tr: '7–9 yaş' }, haftalar: [
    '7-9-hafta-12',
  ] },
  { id: '10-15', ad: { nl: '10–15 jaar', tr: '10–15 yaş' }, haftalar: [
    'hafta-10',
    'hafta-11',
    'hafta-12',
    'hafta-13',
    'hafta-14',
  ] },
]);
