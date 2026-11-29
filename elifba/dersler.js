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
    { yazi: 'لَكَ', ses: '94-1-3', kaynak: 'İnşirâh 1', nl: 'voor jou', tr: 'senin için', en: 'for you', de: 'für dich' },
    { yazi: 'لَهُ', ses: '98-5-7', kaynak: 'Beyyine 5', nl: 'voor Hem', tr: 'O’na', en: 'for Him', de: 'für Ihn' },
    { yazi: 'فَعَلَ', ses: '105-1-4', kaynak: 'Fîl 1', nl: 'Hij deed', tr: 'yaptı', en: 'He did', de: 'Er tat' },
    { yazi: 'خَلَقَ', ses: '96-2-1', kaynak: 'Alak 2', nl: 'Hij schiep', tr: 'yarattı', en: 'He created', de: 'Er erschuf' },
    { yazi: 'جَعَلَ', ses: '2-22-2', kaynak: 'Bakara 22', nl: 'Hij maakte', tr: 'kıldı, yaptı', en: 'He made', de: 'Er machte' },
    { yazi: 'ذَهَبَ', ses: '2-17-10', kaynak: 'Bakara 17', nl: 'Hij nam weg', tr: 'giderdi, götürdü', en: 'He took away', de: 'Er nahm weg' },
    { yazi: 'كَتَبَ', ses: '6-12-9', kaynak: 'En’âm 12', nl: 'Hij schreef', tr: 'yazdı', en: 'He wrote', de: 'Er schrieb' },
    { yazi: 'خُلِقَ', ses: '86-6-1', kaynak: 'Târık 6', nl: 'hij werd geschapen', tr: 'yaratıldı', en: 'he was created', de: 'er wurde erschaffen' },
    { yazi: 'خَلَقَكَ', ses: '82-7-2', kaynak: 'İnfitâr 7', nl: 'Hij schiep jou', tr: 'seni yarattı', en: 'He created you', de: 'Er erschuf dich' },
    { yazi: 'وَوَجَدَكَ', ses: '93-7-1', kaynak: 'Duhâ 7', nl: 'en Hij vond jou', tr: 've seni buldu', en: 'and He found you', de: 'und Er fand dich' },
  ],
});

DERS.elifbaDersEkle({
  id: 'cezm',
  kelimeler: [
    { yazi: 'قُ{لْ}', ses: '112-1-1', kaynak: 'İhlâs 1', nl: 'zeg', tr: 'de ki', en: 'say', de: 'sag' },
    { yazi: 'لَ{مْ}', ses: '112-3-1', kaynak: 'İhlâs 3', nl: 'niet', tr: 'değil (…madı)', en: 'not', de: 'nicht' },
    { yazi: 'هَ{لْ}', ses: '88-1-1', kaynak: 'Gâşiye 1', nl: 'vraagwoord: is het …?', tr: 'soru sorar: … mi?', en: 'question word: is it …?', de: 'Fragewort: ist es …?' },
    { yazi: 'قَ{دْ}', ses: '87-14-1', kaynak: 'A’lâ 14', nl: 'voorzeker', tr: 'muhakkak', en: 'surely', de: 'gewiss' },
    { yazi: 'بَ{لْ}', ses: '85-21-1', kaynak: 'Bürûc 21', nl: 'nee, maar', tr: 'hayır, bilakis', en: 'no, rather', de: 'nein, vielmehr' },
    { yazi: 'قُ{مْ}', ses: '74-2-1', kaynak: 'Müddessir 2', nl: 'sta op', tr: 'kalk', en: 'stand up', de: 'steh auf' },
    { yazi: 'أَلَ{مْ}', ses: '105-1-1', kaynak: 'Fîl 1', nl: 'heb je niet …?', tr: '… madın mı?', en: 'have you not …?', de: 'hast du nicht …?' },
    { yazi: 'نَ{شْ}رَ{حْ}', ses: '94-1-2', kaynak: 'İnşirâh 1', nl: 'Wij openen', tr: 'açarız, genişletiriz', en: 'We open', de: 'Wir öffnen' },
    { yazi: 'أَ{فْ}لَحَ', ses: '87-14-2', kaynak: 'A’lâ 14', nl: 'hij is geslaagd', tr: 'kurtuldu', en: 'he has succeeded', de: 'er hat Erfolg' },
    { yazi: 'أَ{عْ}بُدُ', ses: '109-2-2', kaynak: 'Kâfirûn 2', nl: 'ik aanbid', tr: 'ibadet ederim', en: 'I worship', de: 'ich bete an' },
  ],
});
