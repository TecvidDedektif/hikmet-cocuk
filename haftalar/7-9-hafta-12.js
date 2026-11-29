/* ============================================================
   12. HAFTA · 7–9 YAŞ
   Kur'an-ı Kerim ve Sünnet · Hüzün Yılı ve Miraç
   (Kur'an ve ezber 7–15 yaş için ortak: 13–15'in 12. haftasından gelir, bkz. ortak)

   Küçükler için: kısa cümleler, 3 seçenekli sorular, mini quizde 5 soru.
   Planı: Hollanda Diyanet Vakfı 2026-2027, 7–9 yaş Temel Dinî Bilgiler (2.5) ve
   Peygamberimizin Hayatı (2.5) yıllık planları.
   Biçim için bkz. hafta-12.js.
   ============================================================ */

DERS.haftaEkle({
  id: '7-9-hafta-12',                  // dosya adıyla aynı olmalı
  no: 12,
  acilis: '2026-12-05T13:00',          // bu saate kadar çocuklara kilitli (Hollanda saati)

  // Kur'an (Fetih 1–9, Medd-i Lîn) ve ezber (Nasr) bütün yaşlar için aynı plandan
  ortak: { hafta: 'hafta-12', konular: ['kuran', 'ezber'] },

  konular: [
    // =======================================================
    // 1. KUR'AN-I KERİM VE SÜNNET
    // =======================================================
    {
      id: 'kuran-sunnet',
      renk: 'ibadet',
      kisa: { nl: 'Koran & Sunna', tr: 'Kur’an ve Sünnet' },
      ad: { nl: 'De Koran en de Sunna', tr: 'Kur’an-ı Kerim ve Sünnet' },
      bloklar: [
        {
          tur: 'sohbet',
          simge: '✉️',
          baslik: { nl: 'Een brief van de koning', tr: 'Kraldan gelen mektup' },
          adimlar: [
            { nl: 'Stel je voor: de koning stuurt jou een brief. Wat doe je?', tr: 'Düşün: kral sana bir mektup gönderiyor. Ne yaparsın?',
              cevaplar: [
                { nl: 'Ik lees hem meteen', tr: 'Hemen okurum', tepki: { nl: 'Natuurlijk! Een brief van een koning lees je heel goed.', tr: 'Tabii! Kralın mektubu dikkatle okunur.' } },
                { nl: 'Ik leg hem weg', tr: 'Bir kenara koyarım', tepki: { nl: 'Echt? Een brief van de koning? Die wil je toch lezen!', tr: 'Gerçekten mi? Kralın mektubu! Onu okumak istersin.' } },
              ] },
            { nl: 'De Koran is nog veel meer dan een brief van een koning. Het zijn de woorden van Allah, die alles gemaakt heeft. Hij stuurde ze naar ons.', tr: 'Kur’an, bir kralın mektubundan çok daha fazlasıdır. Her şeyi yaratan Allah’ın sözleridir. Onları bize gönderdi.' },
            { ters: true, nl: 'Hoe kwam de Koran bij ons? Engel Cebrâil bracht hem naar onze Profeet (s.a.s.). Niet in één keer, maar beetje bij beetje, in 23 jaar.', tr: 'Kur’an bize nasıl geldi? Cebrail meleği onu Peygamberimize (s.a.s.) getirdi. Bir seferde değil, parça parça, 23 yılda.' },
            { nl: 'Het allereerste woord was: “Lees!”', tr: 'İlk kelimesi şuydu: “Oku!”', kaynak: 'Alak 1' },
            { ders: true, nl: 'Daarom lezen we de Koran met respect en proberen we te doen wat erin staat.', tr: 'Bu yüzden Kur’an’ı saygıyla okur, içindekileri yapmaya çalışırız.' },
          ],
        },
        {
          tur: 'ozet',
          baslik: { nl: 'Kort: de Koran', tr: 'Kısaca: Kur’an' },
          maddeler: [
            { simge: '📖', nl: 'De Koran is het boek van Allah. Engel Cebrâil bracht hem naar onze Profeet (s.a.s.).', tr: 'Kur’an, Allah’ın kitabıdır. Cebrail meleği onu Peygamberimize (s.a.s.) getirdi.' },
            { simge: '⏳', nl: 'Hij kwam in 23 jaar beetje bij beetje. Het eerste woord was “Lees!”.', tr: '23 yılda parça parça indi. İlk kelimesi “Oku!” oldu.' },
            { simge: '🌙', nl: 'Hij begon te komen in de maand ramadan.', tr: 'Ramazan ayında inmeye başladı.' },
            { simge: '🔢', nl: 'De Koran heeft 114 sûres. De eerste is Fâtiha, de laatste is Nâs.', tr: 'Kur’an’da 114 sûre var. İlki Fâtiha, sonuncusu Nâs.' },
            { simge: '🤲', nl: 'Respect: raak hem aan met wudû, leg hem op een hoge, schone plek en wees stil als hij gelezen wordt.', tr: 'Saygı: abdestle dokun, yüksek ve temiz bir yere koy, okunurken sus ve dinle.' },
            { simge: '⭐', nl: '“De beste van jullie is wie de Koran leert en hem aan anderen leert.”', tr: '“Sizin en hayırlınız Kur’an’ı öğrenen ve öğretendir.”', kaynak: 'Buhârî' },
          ],
        },
        {
          tur: 'sohbet',
          simge: '🧭',
          baslik: { nl: 'Hoe moet je bidden?', tr: 'Namaz nasıl kılınır?' },
          adimlar: [
            { nl: 'In de Koran staat: “Verricht het gebed.” Staat er ook precies hoe je moet bidden? Hoeveel rek’ât? Wat je zegt?', tr: 'Kur’an’da “Namazı kılın” yazar. Namazın tam nasıl kılınacağı da yazıyor mu? Kaç rekât? Ne söylenir?',
              cevaplar: [
                { nl: 'Ja, alles staat erin', tr: 'Evet, hepsi yazıyor', tepki: { nl: 'Niet alles. Wie liet het dan precies zien?', tr: 'Hepsi değil. Peki tam olarak kim gösterdi?' } },
                { nl: 'Nee, niet alles', tr: 'Hayır, hepsi değil', tepki: { nl: 'Goed gezien! Wie liet het dan zien?', tr: 'Doğru! Peki kim gösterdi?' } },
              ] },
            { ters: true, nl: 'Onze Profeet (s.a.s.)! Hij zei: “Bid zoals je mij ziet bidden.”', tr: 'Peygamberimiz (s.a.s.)! Şöyle buyurdu: “Beni nasıl namaz kılarken görüyorsanız öyle kılın.”', kaynak: 'Buhârî' },
            { nl: 'Alles wat de Profeet (s.a.s.) zei, deed en goedvond, heet Sunna (sünnet). Zo leren we hoe we de Koran in ons leven doen.', tr: 'Peygamberimizin (s.a.s.) söylediği, yaptığı ve onayladığı her şeye sünnet denir. Kur’an’ı hayatımızda nasıl yaşayacağımızı böyle öğreniriz.' },
            { nl: 'Âişe (r.a.) zei over hem: “Zijn karakter was de Koran.”', tr: 'Hz. Âişe (r.a.) onun için şöyle dedi: “Onun ahlâkı Kur’an’dı.”', kaynak: 'Müslim' },
            { ders: true, nl: 'De Koran vertelt wat Allah wil. De Sunna laat zien hoe je het doet. Samen zijn ze onze gids.', tr: 'Kur’an, Allah’ın ne istediğini söyler. Sünnet, onu nasıl yapacağımızı gösterir. İkisi birlikte bizim rehberimizdir.' },
          ],
        },
        {
          tur: 'kartlar',
          baslik: { nl: 'Kleine sunna’s voor elke dag', tr: 'Her gün için küçük sünnetler' },
          kartlar: [
            { on: { nl: 'Je gaat eten.', tr: 'Yemek yiyeceksin.' }, arka: { nl: 'Zeg “Bismillah” en eet met je rechterhand.', tr: '“Bismillah” de ve sağ elinle ye.' } },
            { on: { nl: 'Je ziet een vriend.', tr: 'Bir arkadaşını gördün.' }, arka: { nl: 'Groet hem als eerste: “Selâmün aleyküm.”', tr: 'Önce sen selam ver: “Selâmün aleyküm.”' } },
            { on: { nl: 'Iemand kijkt naar jou.', tr: 'Biri sana bakıyor.' }, arka: { nl: 'Glimlach! Glimlachen naar je broeder is een sadaka.', tr: 'Gülümse! Kardeşine gülümsemen sadakadır.' } },
            { on: { nl: 'Je drinkt water.', tr: 'Su içiyorsun.' }, arka: { nl: 'Ga zitten, zeg “Bismillah” en drink in drie slokken.', tr: 'Otur, “Bismillah” de ve üç yudumda iç.' } },
            { on: { nl: 'Je komt thuis.', tr: 'Eve geldin.' }, arka: { nl: 'Zeg “Selâmün aleyküm” tegen je familie.', tr: 'Ailene “Selâmün aleyküm” de.' } },
            { on: { nl: 'Je gaat slapen.', tr: 'Uyuyacaksın.' }, arka: { nl: 'Poets je tanden en ga op je rechterzij liggen.', tr: 'Dişlerini fırçala ve sağ tarafına yat.' } },
          ],
        },
        {
          tur: 'quiz',
          goster: 5,
          sorular: [
            { soru: { nl: 'Wie bracht de Koran naar onze Profeet (s.a.s.)?', tr: 'Kur’an’ı Peygamberimize (s.a.s.) kim getirdi?' },
              secenekler: [{ nl: 'Engel Cebrâil', tr: 'Cebrail meleği' }, { nl: 'Engel Mîkâil', tr: 'Mikâil meleği' }, { nl: 'Een vogel', tr: 'Bir kuş' }],
              dogru: 0 },
            { soru: { nl: 'Hoeveel sûres heeft de Koran?', tr: 'Kur’an’da kaç sûre var?' },
              secenekler: [{ nl: '114', tr: '114' }, { nl: '100', tr: '100' }, { nl: '30', tr: '30' }],
              dogru: 0, aciklama: { nl: 'De Koran heeft 114 sûres en 30 cüz (delen).', tr: 'Kur’an’da 114 sûre ve 30 cüz var.' } },
            { soru: { nl: 'Dit is de allereerste âyet. Wat is het eerste woord?', tr: 'Bu, ilk inen âyettir. İlk kelimesi nedir?' }, ar: 'اقْرَأْ بِاسْمِ رَبِّكَ الَّذِي خَلَقَ',
              secenekler: [{ nl: '“Lees!”', tr: '“Oku!”' }, { nl: '“Bid!”', tr: '“Namaz kıl!”' }, { nl: '“Vast!”', tr: '“Oruç tut!”' }],
              dogru: 0, aciklama: { nl: '“Lees in de naam van je Heer, die geschapen heeft.”', tr: '“Yaratan Rabbinin adıyla oku!”' } },
            { soru: { nl: 'In welke maand begon de Koran te komen?', tr: 'Kur’an hangi ayda inmeye başladı?' },
              secenekler: [{ nl: 'Ramadan', tr: 'Ramazan' }, { nl: 'Recep', tr: 'Recep' }, { nl: 'Muharrem', tr: 'Muharrem' }],
              dogru: 0 },
            { soru: { nl: 'In hoeveel jaar kwam de Koran?', tr: 'Kur’an kaç yılda indi?' },
              secenekler: [{ nl: '23 jaar', tr: '23 yılda' }, { nl: '1 jaar', tr: '1 yılda' }, { nl: '40 jaar', tr: '40 yılda' }],
              dogru: 0 },
            { soru: { nl: 'Wat is de Sunna (sünnet)?', tr: 'Sünnet nedir?' },
              secenekler: [{ nl: 'Wat de Profeet (s.a.s.) zei, deed en goedvond', tr: 'Peygamberimizin (s.a.s.) söylediği, yaptığı ve onayladığı şeyler' }, { nl: 'Een sûre van de Koran', tr: 'Kur’an’da bir sûre' }, { nl: 'Een moskee in Medina', tr: 'Medine’de bir cami' }],
              dogru: 0 },
            { soru: { nl: 'Wie zei: “Bid zoals je mij ziet bidden”?', tr: '“Beni nasıl namaz kılarken görüyorsanız öyle kılın” sözünü kim söyledi?' },
              secenekler: [{ nl: 'Onze Profeet (s.a.s.)', tr: 'Peygamberimiz (s.a.s.)' }, { nl: 'Ebû Bekir (r.a.)', tr: 'Hz. Ebû Bekir (r.a.)' }, { nl: 'Ömer (r.a.)', tr: 'Hz. Ömer (r.a.)' }],
              dogru: 0, aciklama: { nl: 'Zo leerden de mensen van hem hoe je bidt. (Buhârî)', tr: 'İnsanlar namazı ondan böyle öğrendi. (Buhârî)' } },
            { soru: { nl: 'Welke sûre is de laatste in de Koran?', tr: 'Kur’an’ın son sûresi hangisi?' },
              secenekler: [{ nl: 'Nâs', tr: 'Nâs' }, { nl: 'Fâtiha', tr: 'Fâtiha' }, { nl: 'Kevser', tr: 'Kevser' }],
              dogru: 0, aciklama: { nl: 'De eerste is Fâtiha, de laatste is Nâs.', tr: 'İlki Fâtiha, sonuncusu Nâs.' } },
            { soru: { nl: 'Hoe ga je met de Koran om?', tr: 'Kur’an’a nasıl davranırız?' },
              secenekler: [{ nl: 'Met wudû aanraken en op een hoge, schone plek leggen', tr: 'Abdestle dokunur, yüksek ve temiz bir yere koyarız' }, { nl: 'Op de grond leggen', tr: 'Yere koyarız' }, { nl: 'Ermee spelen', tr: 'Onunla oynarız' }],
              dogru: 0 },
            { soru: { nl: 'Glimlachen naar je broeder is…', tr: 'Kardeşine gülümsemen…' },
              secenekler: [{ nl: 'een sadaka (een goede daad)', tr: 'sadakadır (bir iyiliktir)' }, { nl: 'niet belangrijk', tr: 'önemli değildir' }, { nl: 'verboden', tr: 'yasaktır' }],
              dogru: 0, aciklama: { nl: '(Tirmizî)', tr: '(Tirmizî)' } },
          ],
        },
      ],
    },

    // =======================================================
    // 2. HÜZÜN YILI VE MİRAÇ
    // =======================================================
    {
      id: 'mirac',
      renk: 'siyer',
      kisa: { nl: 'Mi‘râc', tr: 'Miraç' },
      ad: { nl: 'Het jaar van verdriet en de Mi‘râc', tr: 'Hüzün Yılı ve Miraç' },
      bloklar: [
        {
          tur: 'sohbet',
          simge: '🌧️',
          baslik: { nl: 'Een heel verdrietig jaar', tr: 'Çok üzücü bir yıl' },
          adimlar: [
            { nl: 'Onze Profeet (s.a.s.) had een lieve vrouw: Hatice (r.a.). Zij steunde hem altijd. En zijn oom Ebû Tâlib beschermde hem.', tr: 'Peygamberimizin (s.a.s.) çok sevdiği eşi Hz. Hatice (r.a.) ona hep destek olurdu. Amcası Ebû Tâlib de onu korurdu.' },
            { nl: 'In één jaar stierven ze allebei. De Profeet (s.a.s.) was heel verdrietig. Daarom heet dat jaar: het Jaar van Verdriet (Hüzün Yılı).', tr: 'Aynı yıl ikisi de vefat etti. Peygamberimiz (s.a.s.) çok üzüldü. Bu yüzden o yıla Hüzün Yılı denir.' },
            { nl: 'Daarna ging hij naar de stad Tâif om de mensen over Allah te vertellen. Wat denk je dat ze deden?', tr: 'Sonra insanlara Allah’ı anlatmak için Tâif şehrine gitti. Sence onlar ne yaptı?',
              cevaplar: [
                { nl: 'Ze luisterden', tr: 'Dinlediler', tepki: { nl: 'Helaas niet…', tr: 'Maalesef hayır…' } },
                { nl: 'Ze werden boos', tr: 'Kızdılar', tepki: { nl: 'Ja. Ze joegen hem weg en gooiden zelfs stenen.', tr: 'Evet. Onu kovdular, hatta taş attılar.' } },
              ] },
            { ters: true, nl: 'De Profeet (s.a.s.) bleef vriendelijk. Hij vroeg Allah niet om hen te straffen. Hij zei: “Misschien komen er uit hun kinderen mensen die Allah aanbidden.”', tr: 'Peygamberimiz (s.a.s.) yine nazik kaldı. Allah’tan onları cezalandırmasını istemedi. “Belki onların çocuklarından Allah’a ibadet edenler çıkar” dedi.', kaynak: 'Buhârî, Müslim' },
            { ders: true, nl: 'Ook als iemand gemeen tegen je is, kun je mooi blijven. En na verdriet komt troost van Allah.', tr: 'Biri sana kötü davransa da sen güzel kalabilirsin. Üzüntüden sonra Allah’tan teselli gelir.' },
          ],
        },
        {
          tur: 'sohbet',
          simge: '🌙',
          baslik: { nl: 'Een reis in één nacht', tr: 'Bir gecelik yolculuk' },
          adimlar: [
            { nl: 'Na dat verdrietige jaar gaf Allah de Profeet (s.a.s.) een groot cadeau: een bijzondere reis in één nacht.', tr: 'O üzücü yıldan sonra Allah, Peygamberimize (s.a.s.) büyük bir hediye verdi: bir gecede çok özel bir yolculuk.' },
            { nl: 'Eerst ging hij van de Kaaba in Mekka naar de Mescid-i Aksâ in Jeruzalem. Dat heet İsrâ.', tr: 'Önce Mekke’deki Kâbe’den Kudüs’teki Mescid-i Aksâ’ya gitti. Buna İsrâ denir.', kaynak: 'İsrâ 1' },
            { nl: 'Daarna ging hij omhoog, door de hemelen. Dat heet Mi‘râc. Hoe lang denk je dat die reis duurde?', tr: 'Sonra göklere yükseldi. Buna Miraç denir. Sence bu yolculuk ne kadar sürdü?',
              cevaplar: [
                { nl: 'Heel lang, maanden', tr: 'Çok uzun, aylarca', tepki: { nl: 'Nee! Alles gebeurde in één nacht.', tr: 'Hayır! Hepsi bir gecede oldu.' } },
                { nl: 'Eén nacht', tr: 'Bir gece', tepki: { nl: 'Precies! Allah kan alles.', tr: 'Aynen! Allah her şeye gücü yetendir.' } },
              ] },
            { ters: true, nl: 'De volgende ochtend vertelde hij het. Sommigen lachten. Maar Ebû Bekir (r.a.) zei: “Als hij het zegt, is het waar.” Daarom noemen we hem Sıddîk: iemand die het ware meteen gelooft.', tr: 'Ertesi sabah bunu anlattı. Bazıları güldü. Ama Hz. Ebû Bekir (r.a.) “O söylüyorsa doğrudur” dedi. Bu yüzden ona Sıddîk deriz: doğruyu hemen tasdik eden.' },
            { ders: true, nl: 'Welk cadeau bracht de Profeet (s.a.s.) voor ons mee? Het gebed! De vijf dagelijkse gebeden.', tr: 'Peygamberimiz (s.a.s.) bize hangi hediyeyi getirdi? Namazı! Beş vakit namazı.', kaynak: 'Buhârî, Müslim' },
          ],
        },
        {
          tur: 'ozet',
          baslik: { nl: 'De cadeaus van de Mi‘râc', tr: 'Miraç’ın hediyeleri' },
          maddeler: [
            { simge: '🕌', nl: 'De vijf dagelijkse gebeden werden verplicht.', tr: 'Beş vakit namaz farz kılındı.', kaynak: 'Buhârî, Müslim' },
            { simge: '📖', nl: 'De laatste twee âyets van sûre Bakara (Âmenerrasûlü).', tr: 'Bakara Sûresi’nin son iki âyeti (Âmenerrasûlü).', kaynak: 'Müslim' },
            { simge: '💚', nl: 'Het goede nieuws: wie niets naast Allah zet, krijgt vergeving.', tr: 'Müjde: Allah’a hiçbir şeyi ortak koşmayanlar bağışlanacak.', kaynak: 'Müslim' },
            { simge: '✨', nl: 'Elk jaar herdenken we deze nacht: de Mi‘râc Kandili.', tr: 'Her yıl bu geceyi Miraç Kandili olarak anarız.' },
          ],
        },
        {
          tur: 'ozet',
          baslik: { nl: 'Ettehiyyâtü: wat zeg je als je in het gebed zit?', tr: 'Ettehiyyâtü: namazda otururken ne deriz?' },
          maddeler: [
            { simge: '🤲', nl: '“Alle groeten, alle gebeden en alle goede woorden zijn voor Allah.”', tr: '“Bütün dualar, ibadetler ve güzel sözler Allah’a aittir.”' },
            { simge: '🌹', nl: '“Vrede zij met jou, o Profeet, en de genade en zegeningen van Allah.”', tr: '“Ey Peygamber! Allah’ın selamı, rahmeti ve bereketi senin üzerine olsun.”' },
            { simge: '🤝', nl: '“Vrede zij met ons en met alle goede dienaren van Allah.”', tr: '“Selam bizim ve Allah’ın iyi kullarının üzerine olsun.”' },
            { simge: '☝️', nl: '“Ik getuig dat er geen god is behalve Allah, en dat Mohammed Zijn dienaar en boodschapper is.”', tr: '“Şahitlik ederim ki Allah’tan başka ilah yoktur; yine şahitlik ederim ki Muhammed O’nun kulu ve elçisidir.”' },
            { simge: '🪑', nl: 'Je leest Ettehiyyâtü elke keer als je in het gebed zit.', tr: 'Ettehiyyâtü’yü namazda her oturuşta okuruz.' },
          ],
        },
        {
          tur: 'quiz',
          goster: 5,
          sorular: [
            { soru: { nl: 'Waarom heet het “Jaar van Verdriet”?', tr: 'O yıla neden “Hüzün Yılı” denir?' },
              secenekler: [{ nl: 'Hatice (r.a.) en Ebû Tâlib stierven', tr: 'Hz. Hatice (r.a.) ve Ebû Tâlib vefat etti' }, { nl: 'Er viel geen regen', tr: 'Hiç yağmur yağmadı' }, { nl: 'Er was een grote oorlog', tr: 'Büyük bir savaş oldu' }],
              dogru: 0 },
            { soru: { nl: 'Wat deden de mensen van Tâif?', tr: 'Tâifliler ne yaptı?' },
              secenekler: [{ nl: 'Ze joegen hem weg en gooiden stenen', tr: 'Onu kovdular ve taş attılar' }, { nl: 'Ze werden allemaal moslim', tr: 'Hepsi Müslüman oldu' }, { nl: 'Ze gaven een feest', tr: 'Ona bir şölen verdiler' }],
              dogru: 0 },
            { soru: { nl: 'Wat deed de Profeet (s.a.s.) na Tâif?', tr: 'Peygamberimiz (s.a.s.) Tâif’ten sonra ne yaptı?' },
              secenekler: [{ nl: 'Hij vroeg Allah niet om hen te straffen', tr: 'Allah’tan onları cezalandırmasını istemedi' }, { nl: 'Hij werd heel boos op hen', tr: 'Onlara çok kızdı' }, { nl: 'Hij gooide stenen terug', tr: 'O da taş attı' }],
              dogru: 0, aciklama: { nl: '“Misschien komen er uit hun kinderen mensen die Allah aanbidden.” (Buhârî, Müslim)', tr: '“Belki onların çocuklarından Allah’a ibadet edenler çıkar.” (Buhârî, Müslim)' } },
            { soru: { nl: 'Waar ging de reis in één nacht eerst naartoe?', tr: 'Bir gecelik yolculuk önce nereye oldu?' }, ar: 'سُبْحَٰنَ الَّذِيٓ أَسْرَىٰ بِعَبْدِهِۦ لَيْلًا مِّنَ الْمَسْجِدِ الْحَرَامِ إِلَى الْمَسْجِدِ الْأَقْصَا',
              secenekler: [{ nl: 'Naar de Mescid-i Aksâ in Jeruzalem', tr: 'Kudüs’teki Mescid-i Aksâ’ya' }, { nl: 'Naar Medina', tr: 'Medine’ye' }, { nl: 'Naar Tâif', tr: 'Tâif’e' }],
              dogru: 0, aciklama: { nl: '“…die Zijn dienaar ’s nachts liet reizen van de Mescid-i Harâm naar de Mescid-i Aksâ.” (İsrâ 1)', tr: '“…kulunu bir gece Mescid-i Haram’dan Mescid-i Aksâ’ya götürdü.” (İsrâ 1)' } },
            { soru: { nl: 'Wat is de Mi‘râc?', tr: 'Miraç nedir?' },
              secenekler: [{ nl: 'De reis omhoog door de hemelen', tr: 'Göklere yükselme yolculuğu' }, { nl: 'Een sûre van de Koran', tr: 'Kur’an’da bir sûre' }, { nl: 'Een stad bij Mekka', tr: 'Mekke yakınında bir şehir' }],
              dogru: 0 },
            { soru: { nl: 'Welk cadeau kregen we in de Mi‘râc?', tr: 'Miraç’ta bize hangi hediye verildi?' },
              secenekler: [{ nl: 'De vijf dagelijkse gebeden', tr: 'Beş vakit namaz' }, { nl: 'Het vasten', tr: 'Oruç' }, { nl: 'De hadj', tr: 'Hac' }],
              dogru: 0 },
            { soru: { nl: 'Wie zei: “Als hij het zegt, is het waar”?', tr: '“O söylüyorsa doğrudur” diyen kimdi?' },
              secenekler: [{ nl: 'Ebû Bekir (r.a.)', tr: 'Hz. Ebû Bekir (r.a.)' }, { nl: 'Ebû Cehil', tr: 'Ebû Cehil' }, { nl: 'Ebû Tâlib', tr: 'Ebû Tâlib' }],
              dogru: 0, aciklama: { nl: 'Daarom noemen we hem Sıddîk.', tr: 'Bu yüzden ona Sıddîk deriz.' } },
            { soru: { nl: 'Hoe lang duurde de reis van İsrâ en Mi‘râc?', tr: 'İsrâ ve Miraç yolculuğu ne kadar sürdü?' },
              secenekler: [{ nl: 'Eén nacht', tr: 'Bir gece' }, { nl: 'Een maand', tr: 'Bir ay' }, { nl: 'Een jaar', tr: 'Bir yıl' }],
              dogru: 0 },
            { soru: { nl: 'Wanneer lees je Ettehiyyâtü?', tr: 'Ettehiyyâtü’yü ne zaman okuruz?' },
              secenekler: [{ nl: 'Als je in het gebed zit', tr: 'Namazda otururken' }, { nl: 'Voor het eten', tr: 'Yemekten önce' }, { nl: 'Als je opstaat', tr: 'Uyanınca' }],
              dogru: 0 },
            { soru: { nl: 'Hoeveel keer per dag bidden we?', tr: 'Günde kaç vakit namaz kılarız?' },
              secenekler: [{ nl: '5 keer', tr: '5 vakit' }, { nl: '3 keer', tr: '3 vakit' }, { nl: '10 keer', tr: '10 vakit' }],
              dogru: 0 },
          ],
        },
      ],
    },
  ],

  // Ödevler (#/7-9-hafta-12/odev): ezber (Nasr) ortak konudan gelir; tecvid avı yok
  odev: {
    gorev: {
      enAz: 2,
      maddeler: [
        { nl: 'Raak de Koran alleen aan met wudû en leg hem op een hoge, schone plek.', tr: 'Kur’an’a abdestle dokun, onu yüksek ve temiz bir yere koy.' },
        { nl: 'Zeg een week lang “Bismillah” voor het eten en eet met je rechterhand.', tr: 'Bir hafta boyunca yemekten önce “Bismillah” de ve sağ elinle ye.' },
        { nl: 'Glimlach naar iemand die verdrietig is en zeg iets liefs.', tr: 'Üzgün birine gülümse ve güzel bir söz söyle.' },
        { nl: 'Leer de betekenis van Ettehiyyâtü samen met je ouders.', tr: 'Ettehiyyâtü’nün anlamını annenle babanla birlikte öğren.' },
        { nl: 'Zeg als eerste “Selâmün aleyküm” als je thuiskomt.', tr: 'Eve gelince önce sen “Selâmün aleyküm” de.' },
      ],
    },
  },
});
