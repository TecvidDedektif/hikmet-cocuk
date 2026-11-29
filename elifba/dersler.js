/* Elif-Ba: Harekeler'den sonraki dersler (Hece okuma, Cezm …)

   Her derste örnek kelimeler Kur'an'dan alındı. Ses: Quran.com'un kelime kelime kaydı, doğrudan onların
   sunucusundan çalar (ses: '<sûre>-<âyet>-<kelime>' → audio.qurancdn.com/wbw/). Âyet sonundaki kelimeler durularak
   okunduğu için ("halak") harekesi tam duyulsun diye hepsi âyetin ortasından seçildi.
   Metin quran-json 3.1.2 (Uthmani) ile karşılaştırıldı, sitenin yazımıyla (ۡ → ْ).

   yazi   Arapça kelime. Cezm dersinde sakin harf süslü parantez içinde: قُ{لْ}
   ses    ses dosyasının adı
   kaynak sûre ve âyet
   nl/tr  kelimenin anlamı (âyetteki anlamıyla)

   Hece dersinde kelimelerde sadece üstün, esre, ötre var (cezm, şedde, tenvin, uzatma yok);
   her harf bir hece olur ve hece sesi ses/hece/<harf>-<hareke>.mp3 dosyasından çalar. */
DERS.elifbaDersEkle({
  id: 'hece',
  kelimeler: [
    { yazi: 'لَكَ', ses: '94-1-3', kaynak: 'İnşirâh 1', nl: 'voor jou', tr: 'senin için' },
    { yazi: 'لَهُ', ses: '98-5-7', kaynak: 'Beyyine 5', nl: 'voor Hem', tr: 'O’na' },
    { yazi: 'فَعَلَ', ses: '105-1-4', kaynak: 'Fîl 1', nl: 'Hij deed', tr: 'yaptı' },
    { yazi: 'خَلَقَ', ses: '96-2-1', kaynak: 'Alak 2', nl: 'Hij schiep', tr: 'yarattı' },
    { yazi: 'جَعَلَ', ses: '2-22-2', kaynak: 'Bakara 22', nl: 'Hij maakte', tr: 'kıldı, yaptı' },
    { yazi: 'ذَهَبَ', ses: '2-17-10', kaynak: 'Bakara 17', nl: 'Hij nam weg', tr: 'giderdi, götürdü' },
    { yazi: 'كَتَبَ', ses: '6-12-9', kaynak: 'En’âm 12', nl: 'Hij schreef', tr: 'yazdı' },
    { yazi: 'خُلِقَ', ses: '86-6-1', kaynak: 'Târık 6', nl: 'hij werd geschapen', tr: 'yaratıldı' },
    { yazi: 'خَلَقَكَ', ses: '82-7-2', kaynak: 'İnfitâr 7', nl: 'Hij schiep jou', tr: 'seni yarattı' },
    { yazi: 'وَوَجَدَكَ', ses: '93-7-1', kaynak: 'Duhâ 7', nl: 'en Hij vond jou', tr: 've seni buldu' },
  ],
});

DERS.elifbaDersEkle({
  id: 'cezm',
  kelimeler: [
    { yazi: 'قُ{لْ}', ses: '112-1-1', kaynak: 'İhlâs 1', nl: 'zeg', tr: 'de ki' },
    { yazi: 'لَ{مْ}', ses: '112-3-1', kaynak: 'İhlâs 3', nl: 'niet', tr: 'değil (…madı)' },
    { yazi: 'هَ{لْ}', ses: '88-1-1', kaynak: 'Gâşiye 1', nl: 'vraagwoord: is het …?', tr: 'soru sorar: … mi?' },
    { yazi: 'قَ{دْ}', ses: '87-14-1', kaynak: 'A’lâ 14', nl: 'voorzeker', tr: 'muhakkak' },
    { yazi: 'بَ{لْ}', ses: '85-21-1', kaynak: 'Bürûc 21', nl: 'nee, maar', tr: 'hayır, bilakis' },
    { yazi: 'قُ{مْ}', ses: '74-2-1', kaynak: 'Müddessir 2', nl: 'sta op', tr: 'kalk' },
    { yazi: 'أَلَ{مْ}', ses: '105-1-1', kaynak: 'Fîl 1', nl: 'heb je niet …?', tr: '… madın mı?' },
    { yazi: 'نَ{شْ}رَ{حْ}', ses: '94-1-2', kaynak: 'İnşirâh 1', nl: 'Wij openen', tr: 'açarız, genişletiriz' },
    { yazi: 'أَ{فْ}لَحَ', ses: '87-14-2', kaynak: 'A’lâ 14', nl: 'hij is geslaagd', tr: 'kurtuldu' },
    { yazi: 'أَ{عْ}بُدُ', ses: '109-2-2', kaynak: 'Kâfirûn 2', nl: 'ik aanbid', tr: 'ibadet ederim' },
  ],
});
