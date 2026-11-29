/* ============================================================
   ELİF-BA: harfler (#/elifba)
   Türkiye'deki Elif-Ba sırası ve adlarıyla 29 harf (lamelif dahil).

     id         kısa ad (ilerleme bu adla saklanır, sonradan değiştirme)
     ar         harfin tek başına yazılışı
     ad         Elif-Ba'daki adı
     soyle      cihazın Arapça sesine okutulan adı (ses dosyası olmayan harfte yedek)
     baglanmaz  sonraki harfe bağlanmayan harfler (elif, dal, zel, ra, ze, vav, lamelif)
     benzer     "Dinle ve bul" oyununda karıştırılabilecek harfler

   kayit: ses dosyası olan harfler (ses/harf/<id>.mp3). Buradaki harflerde dosya çalar,
          olmayanlarda cihazın Arapça sesi okur.
          Şimdiki dosyalar Arapça okunuşla ("elif, bâ, tâ, sâ, cîm") Google AI Studio'nun konuşma
          sesiyle (Gemini TTS) Mecit hoca tarafından üretildi (29 Kasım 2026); tek kayıttan harf harf kesildi.
          Harekeli heceler (بَ بِ بُ …) aynı yolla: ses/hece/<id>-<ustun|esre|otre>.mp3 (lamelif hariç 28 harf).
          Bir hoca kendi sesiyle okursa aynı adla dosyanın üstüne konur; başka bir şey değişmez.
   ============================================================ */

DERS.elifbaEkle({
  kayit: ['elif', 'be', 'te', 'se', 'cim', 'ha', 'hi', 'dal', 'zel', 'ra', 'ze', 'sin', 'shin', 'sad', 'dad',
    'ti', 'zi', 'ayn', 'gayn', 'fe', 'kaf', 'kef', 'lam', 'mim', 'nun', 'vav', 'he', 'lamelif', 'ye'],

  harfler: [
    { id: 'elif', ar: 'ا', ad: 'Elif', soyle: 'أَلِف', baglanmaz: true },
    { id: 'be', ar: 'ب', ad: 'Be', soyle: 'بَاء', benzer: ['te', 'se', 'nun'] },
    { id: 'te', ar: 'ت', ad: 'Te', soyle: 'تَاء', benzer: ['be', 'se', 'nun'] },
    { id: 'se', ar: 'ث', ad: 'Se', soyle: 'ثَاء', benzer: ['be', 'te'] },
    { id: 'cim', ar: 'ج', ad: 'Cim', soyle: 'جِيم', benzer: ['ha', 'hi'] },
    { id: 'ha', ar: 'ح', ad: 'Ha', soyle: 'حَاء', benzer: ['cim', 'hi'] },
    { id: 'hi', ar: 'خ', ad: 'Hı', soyle: 'خَاء', benzer: ['cim', 'ha'] },
    { id: 'dal', ar: 'د', ad: 'Dal', soyle: 'دَال', baglanmaz: true, benzer: ['zel', 'ra'] },
    { id: 'zel', ar: 'ذ', ad: 'Zel', soyle: 'ذَال', baglanmaz: true, benzer: ['dal', 'ze'] },
    { id: 'ra', ar: 'ر', ad: 'Ra', soyle: 'رَاء', baglanmaz: true, benzer: ['ze', 'dal'] },
    { id: 'ze', ar: 'ز', ad: 'Ze', soyle: 'زَاي', baglanmaz: true, benzer: ['ra', 'zel'] },
    { id: 'sin', ar: 'س', ad: 'Sin', soyle: 'سِين', benzer: ['shin', 'sad'] },
    { id: 'shin', ar: 'ش', ad: 'Şın', soyle: 'شِين', benzer: ['sin', 'se'] },
    { id: 'sad', ar: 'ص', ad: 'Sad', soyle: 'صَاد', benzer: ['dad', 'sin'] },
    { id: 'dad', ar: 'ض', ad: 'Dad', soyle: 'ضَاد', benzer: ['sad', 'zi'] },
    { id: 'ti', ar: 'ط', ad: 'Tı', soyle: 'طَاء', benzer: ['zi', 'te'] },
    { id: 'zi', ar: 'ظ', ad: 'Zı', soyle: 'ظَاء', benzer: ['ti', 'zel'] },
    { id: 'ayn', ar: 'ع', ad: 'Ayn', soyle: 'عَيْن', benzer: ['gayn', 'he'] },
    { id: 'gayn', ar: 'غ', ad: 'Ğayn', soyle: 'غَيْن', benzer: ['ayn', 'fe'] },
    { id: 'fe', ar: 'ف', ad: 'Fe', soyle: 'فَاء', benzer: ['kaf', 'gayn'] },
    { id: 'kaf', ar: 'ق', ad: 'Kaf', soyle: 'قَاف', benzer: ['fe', 'kef'] },
    { id: 'kef', ar: 'ك', ad: 'Kef', soyle: 'كَاف', benzer: ['kaf', 'lam'] },
    { id: 'lam', ar: 'ل', ad: 'Lam', soyle: 'لَام', benzer: ['kef', 'elif'] },
    { id: 'mim', ar: 'م', ad: 'Mim', soyle: 'مِيم', benzer: ['vav', 'fe'] },
    { id: 'nun', ar: 'ن', ad: 'Nun', soyle: 'نُون', benzer: ['be', 'te'] },
    { id: 'vav', ar: 'و', ad: 'Vav', soyle: 'وَاو', baglanmaz: true, benzer: ['ra', 'mim'] },
    { id: 'he', ar: 'ه', ad: 'He', soyle: 'هَاء', benzer: ['ha', 'mim'] },
    { id: 'lamelif', ar: 'لا', ad: 'Lamelif', soyle: 'لَام أَلِف', baglanmaz: true, benzer: ['lam', 'elif'] },
    { id: 'ye', ar: 'ي', ad: 'Ye', soyle: 'يَاء', benzer: ['be', 'nun'] },
  ],
});
