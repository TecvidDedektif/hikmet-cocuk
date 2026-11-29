/* ============================================================
   EZBER PLANI: dualar ve sûreler (cami sitesinin yıllık planından)
   Ezber karnesi (#/ezber), haftanın tekrarı ve belge bu listeyi kullanır.
   Uygulamada sadece metni (ayetler) olanlar görünür; öbürleri metinleri eklenince açılır.
   Anlamlar: nl, tr hocanın sitesinden; en, de Hikmet Çocuk için eklendi (hoca onayı bekliyor).

     id      kısa ad; ilerleme bu adla saklanır, sonradan değiştirme
     hafta   cami sitesinin planındaki hafta (uygulamada sadece sıra için)
     tur     dua · sure · ayet
     ayetler haftası sitede olmayan (site başlamadan önce ezberlenmiş) sûrelerin metni ve sesi:
             ses: '1-1' -> Hüsarî (muallim), Quran.com sunucusundan (tecvid/sesler.js: SES_KAYNAK)

   hedef: cami sitesinde sınıfın ortak hedefi (uygulamada kullanılmaz)
   Arapça metinler doğrulanmış mushaf metninden (build/make_ezber_plan.py).
   ============================================================ */

DERS.ezberPlani({
  hedef: 100,

  liste: [
    { id: 'subhaneke', hafta: 1, tur: 'dua', ad: { nl: 'Eûzü-Besmele en Sübhaneke', tr: 'Eûzü-Besmele ve Sübhaneke', en: 'Ta‘awwudh, Basmala and Subhanaka', de: 'Ta‘awwudh, Basmala und Subhanaka' } },
    { id: 'tahiyyat', hafta: 2, tur: 'dua', ad: { nl: 'Tahiyyât', tr: 'Tahiyyât', en: 'At-Tahiyyat', de: 'At-Tahiyyat' } },
    { id: 'salli-barik', hafta: 3, tur: 'dua', ad: { nl: 'Salli en Bârik', tr: 'Salli ve Bârik', en: 'Allahumma salli and barik', de: 'Allahumma salli und barik' } },
    { id: 'rabbena', hafta: 4, tur: 'dua', ad: { nl: 'Rabbenâ-smeekbeden', tr: 'Rabbenâ duaları', en: 'Rabbana duas', de: 'Rabbana-Bittgebete' } },
    { id: 'kunut-1', hafta: 5, tur: 'dua', ad: { nl: 'Kunut-smeekbede 1', tr: 'Kunut duası 1', en: 'Qunut dua 1', de: 'Qunut-Bittgebet 1' } },
    { id: 'kunut-2', hafta: 6, tur: 'dua', ad: { nl: 'Kunut-smeekbede 2', tr: 'Kunut duası 2', en: 'Qunut dua 2', de: 'Qunut-Bittgebet 2' } },
    { id: 'fatiha', hafta: 7, tur: 'sure', ad: { nl: 'Fâtiha', tr: 'Fâtiha', en: 'Al-Fatiha', de: 'Al-Fatiha' },
      ayetler: [
        { ar: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ', ses: '1-1', nl: 'In de naam van Allah, de Barmhartige, de Genadevolle.', tr: 'Rahmân ve Rahîm olan Allah’ın adıyla.', en: 'In the name of Allah, the Most Gracious, the Most Merciful.', de: 'Im Namen Allahs, des Allerbarmers, des Barmherzigen.' },
        { ar: 'الْحَمْدُ لِلَّهِ رَبِّ الْعَٰلَمِينَ', ses: '1-2', nl: 'Alle lof is voor Allah, de Heer van de werelden,', tr: 'Hamd, âlemlerin Rabbi Allah’a mahsustur.', en: 'All praise is for Allah, the Lord of the worlds,', de: 'Alles Lob gebührt Allah, dem Herrn der Welten,' },
        { ar: 'الرَّحْمَٰنِ الرَّحِيمِ', ses: '1-3', nl: 'de Barmhartige, de Genadevolle,', tr: 'O, Rahmân’dır, Rahîm’dir.', en: 'the Most Gracious, the Most Merciful,', de: 'dem Allerbarmer, dem Barmherzigen,' },
        { ar: 'مَٰلِكِ يَوْمِ الدِّينِ', ses: '1-4', nl: 'de Koning van de Dag van het Oordeel.', tr: 'Din gününün sahibidir.', en: 'the Master of the Day of Judgement.', de: 'dem Herrscher am Tag des Gerichts.' },
        { ar: 'إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ', ses: '1-5', nl: 'U alleen aanbidden wij en U alleen vragen wij om hulp.', tr: 'Yalnız sana ibadet eder, yalnız senden yardım dileriz.', en: 'You alone we worship, and You alone we ask for help.', de: 'Dir allein dienen wir, und Dich allein bitten wir um Hilfe.' },
        { ar: 'اهْدِنَا الصِّرَٰطَ الْمُسْتَقِيمَ', ses: '1-6', nl: 'Leid ons op de rechte weg,', tr: 'Bizi doğru yola ilet;', en: 'Guide us to the straight path,', de: 'Führe uns den geraden Weg,' },
        { ar: 'صِرَٰطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّآلِّينَ', ses: '1-7', nl: 'de weg van hen aan wie U gunsten hebt geschonken, niet van hen op wie toorn rust en niet van hen die dwalen.', tr: 'nimet verdiklerinin yoluna; gazaba uğrayanlarınkine ve yolunu şaşıranlarınkine değil.', en: 'the path of those You have blessed, not of those who earned anger, nor of those who went astray.', de: 'den Weg derer, denen Du Gnade erwiesen hast, nicht derer, die Zorn erregt haben, und nicht der Irregehenden.' },
      ] },
    { id: 'nas', hafta: 8, tur: 'sure', ad: { nl: 'Nâs', tr: 'Nâs', en: 'An-Nas', de: 'An-Nas' },
      ayetler: [
        { ar: 'قُلْ أَعُوذُ بِرَبِّ النَّاسِ', ses: '114-1', nl: 'Zeg: ik zoek bescherming bij de Heer van de mensen,', tr: 'De ki: İnsanların Rabbine sığınırım,', en: 'Say: I seek refuge with the Lord of people,', de: 'Sprich: Ich suche Zuflucht beim Herrn der Menschen,' },
        { ar: 'مَلِكِ النَّاسِ', ses: '114-2', nl: 'de Koning van de mensen,', tr: 'insanların Melikine (hükümdarına),', en: 'the King of people,', de: 'dem König der Menschen,' },
        { ar: 'إِلَٰهِ النَّاسِ', ses: '114-3', nl: 'de God van de mensen,', tr: 'insanların İlâhına,', en: 'the God of people,', de: 'dem Gott der Menschen,' },
        { ar: 'مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ', ses: '114-4', nl: 'tegen het kwaad van de sluwe influisteraar,', tr: 'o sinsi vesvesecinin şerrinden;', en: 'from the evil of the sneaking whisperer,', de: 'vor dem Übel des heimtückischen Einflüsterers,' },
        { ar: 'الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ', ses: '114-5', nl: 'die influistert in de harten van de mensen,', tr: 'o ki insanların gönüllerine vesvese verir,', en: 'who whispers in the hearts of people,', de: 'der in die Herzen der Menschen einflüstert,' },
        { ar: 'مِنَ الْجِنَّةِ وَالنَّاسِ', ses: '114-6', nl: 'van onder de djinn en de mensen.', tr: 'gerek cinlerden, gerek insanlardan.', en: 'from among the jinn and people.', de: 'von den Dschinn und den Menschen.' },
      ] },
    { id: 'felak', hafta: 9, tur: 'sure', ad: { nl: 'Felak', tr: 'Felak', en: 'Al-Falaq', de: 'Al-Falaq' },
      ayetler: [
        { ar: 'قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ', ses: '113-1', nl: 'Zeg: ik zoek bescherming bij de Heer van de dageraad,', tr: 'De ki: Sabahın Rabbine sığınırım,', en: 'Say: I seek refuge with the Lord of the daybreak,', de: 'Sprich: Ich suche Zuflucht beim Herrn des Tagesanbruchs,' },
        { ar: 'مِن شَرِّ مَا خَلَقَ', ses: '113-2', nl: 'tegen het kwaad van wat Hij geschapen heeft,', tr: 'yarattığı şeylerin şerrinden,', en: 'from the evil of what He has created,', de: 'vor dem Übel dessen, was Er erschaffen hat,' },
        { ar: 'وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ', ses: '113-3', nl: 'tegen het kwaad van de duisternis als die invalt,', tr: 'karanlığı çöktüğü zaman gecenin şerrinden,', en: 'from the evil of the darkness when it falls,', de: 'vor dem Übel der Dunkelheit, wenn sie hereinbricht,' },
        { ar: 'وَمِن شَرِّ النَّفَّـٰثَٰتِ فِي الْعُقَدِ', ses: '113-4', nl: 'tegen het kwaad van hen die op knopen blazen,', tr: 'düğümlere üfleyenlerin şerrinden,', en: 'from the evil of those who blow on knots,', de: 'vor dem Übel derer, die auf Knoten blasen,' },
        { ar: 'وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ', ses: '113-5', nl: 'en tegen het kwaad van een jaloers iemand als hij jaloers is.', tr: 've haset ettiği zaman hasetçinin şerrinden.', en: 'and from the evil of an envier when he envies.', de: 'und vor dem Übel eines Neiders, wenn er neidet.' },
      ] },
    { id: 'ihlas', hafta: 10, tur: 'sure', ad: { nl: 'İhlâs', tr: 'İhlâs', en: 'Al-Ikhlas', de: 'Al-Ikhlas' } ,
      ayetler: [
        { ar: 'قُلْ هُوَ اللَّهُ أَحَدٌ', ses: '112-1', nl: 'Zeg: Hij is Allah, de Ene.', tr: 'De ki: O, Allah’tır, birdir.', en: 'Say: He is Allah, the One.', de: 'Sprich: Er ist Allah, der Eine.' },
        { ar: 'اللَّهُ الصَّمَدُ', ses: '112-2', nl: 'Allah is Samed: alles heeft Hem nodig, Hij heeft niets nodig.', tr: 'Allah Samed’dir: her şey O’na muhtaçtır, O hiçbir şeye muhtaç değildir.', en: 'Allah is As-Samad: everything needs Him, and He needs nothing.', de: 'Allah ist As-Samad: Alles braucht Ihn, und Er braucht nichts.' },
        { ar: 'لَمْ يَلِدْ وَلَمْ يُولَدْ', ses: '112-3', nl: 'Hij heeft niet verwekt en is niet verwekt.', tr: 'O doğurmamış ve doğmamıştır.', en: 'He did not father, nor was He born.', de: 'Er hat nicht gezeugt und ist nicht gezeugt worden.' },
        { ar: 'وَلَمْ يَكُن لَّهُۥ كُفُوًا أَحَدٌۢ', ses: '112-4', nl: 'En niemand is aan Hem gelijk.', tr: 'Hiçbir şey O’na denk değildir.', en: 'And there is none equal to Him.', de: 'Und niemand ist Ihm gleich.' },
      ] },
    { id: 'tebbet', hafta: 11, tur: 'sure', ad: { nl: 'Tebbet', tr: 'Tebbet', en: 'Al-Masad (Tabbat)', de: 'Al-Masad (Tabbat)' } ,
      ayetler: [
        { ar: 'تَبَّتْ يَدَآ أَبِي لَهَبٍ وَتَبَّ', ses: '111-1', nl: 'Vergaan zijn de handen van Ebû Leheb, en vergaan is hij.', tr: 'Ebû Leheb’in elleri kurusun; kurudu da.', en: 'May the hands of Abu Lahab perish, and he has perished.', de: 'Mögen die Hände Abu Lahabs zugrunde gehen, und er ist zugrunde gegangen.' },
        { ar: 'مَآ أَغْنَىٰ عَنْهُ مَالُهُۥ وَمَا كَسَبَ', ses: '111-2', nl: 'Zijn bezit en wat hij verdiende hebben hem niet geholpen.', tr: 'Ne malı ne de kazandıkları ona fayda verdi.', en: 'His wealth and what he earned did not help him.', de: 'Sein Besitz und was er erworben hat, nützten ihm nichts.' },
        { ar: 'سَيَصْلَىٰ نَارًا ذَاتَ لَهَبٍ', ses: '111-3', nl: 'Hij zal in een vlammend vuur komen.', tr: 'O, alevli bir ateşe girecek.', en: 'He will enter a blazing fire,', de: 'Er wird in ein loderndes Feuer kommen,' },
        { ar: 'وَامْرَأَتُهُۥ حَمَّالَةَ الْحَطَبِ', ses: '111-4', nl: 'En zijn vrouw, de draagster van het brandhout,', tr: 'Karısı da; o odun hamalı,', en: 'and his wife too, the carrier of firewood,', de: 'und auch seine Frau, die Brennholzträgerin,' },
        { ar: 'فِي جِيدِهَا حَبْلٌ مِّن مَّسَدِۭ', ses: '111-5', nl: 'met om haar hals een touw van palmvezels.', tr: 'boynunda hurma lifinden bir ip olduğu hâlde.', en: 'with a rope of palm fibre around her neck.', de: 'mit einem Strick aus Palmfasern um ihren Hals.' },
      ] },
    { id: 'nasr', hafta: 12, tur: 'sure', ad: { nl: 'Nasr', tr: 'Nasr', en: 'An-Nasr', de: 'An-Nasr' } ,
      ayetler: [
        { ar: 'إِذَا جَآءَ نَصْرُ اللَّهِ وَالْفَتْحُ', ses: '110-1', nl: 'Als de hulp van Allah komt en de overwinning,', tr: 'Allah’ın yardımı ve fetih geldiğinde,', en: 'When the help of Allah comes, and the victory,', de: 'Wenn die Hilfe Allahs kommt und der Sieg,' },
        { ar: 'وَرَأَيْتَ النَّاسَ يَدْخُلُونَ فِي دِينِ اللَّهِ أَفْوَاجًا', ses: '110-2', nl: 'en je ziet de mensen in groepen de religie van Allah binnengaan,', tr: 've insanların bölük bölük Allah’ın dinine girdiğini gördüğünde,', en: 'and you see people entering the religion of Allah in crowds,', de: 'und du die Menschen in Scharen in die Religion Allahs eintreten siehst,' },
        { ar: 'فَسَبِّحْ بِحَمْدِ رَبِّكَ وَاسْتَغْفِرْهُ إِنَّهُۥ كَانَ تَوَّابَۢا', ses: '110-3', nl: 'prijs dan je Heer met lof en vraag Hem om vergeving. Hij aanvaardt het berouw altijd.', tr: 'Rabbini hamd ile tesbih et ve O’ndan bağışlanma dile. Çünkü O, tövbeleri çok kabul edendir.', en: 'then glorify your Lord with praise and ask Him for forgiveness. He always accepts repentance.', de: 'dann preise deinen Herrn mit Lob und bitte Ihn um Vergebung. Er nimmt die Reue immer an.' },
      ] },
    { id: 'kafirun', hafta: 13, tur: 'sure', ad: { nl: 'Kâfirûn', tr: 'Kâfirûn', en: 'Al-Kafirun', de: 'Al-Kafirun' } },
    { id: 'kevser', hafta: 14, tur: 'sure', ad: { nl: 'Kevser', tr: 'Kevser', en: 'Al-Kawthar', de: 'Al-Kauthar' } },
    { id: 'maun', hafta: 15, tur: 'sure', ad: { nl: 'Mâûn', tr: 'Mâûn', en: 'Al-Ma‘un', de: 'Al-Ma‘un' } },
    { id: 'kureys', hafta: 16, tur: 'sure', ad: { nl: 'Kureyş', tr: 'Kureyş', en: 'Quraysh', de: 'Quraisch' } },
    { id: 'fil', hafta: 17, tur: 'sure', ad: { nl: 'Fîl', tr: 'Fîl', en: 'Al-Fil', de: 'Al-Fil' } },
    { id: 'asr', hafta: 18, tur: 'sure', ad: { nl: 'Asr', tr: 'Asr', en: 'Al-‘Asr', de: 'Al-‘Asr' } },
    { id: 'tekasur', hafta: 19, tur: 'sure', ad: { nl: 'Tekâsür', tr: 'Tekâsür', en: 'At-Takathur', de: 'At-Takathur' } },
    { id: 'karia', hafta: 20, tur: 'sure', ad: { nl: 'Kâria', tr: 'Kâria', en: 'Al-Qari‘a', de: 'Al-Qari‘a' } },
    { id: 'adiyat', hafta: 22, tur: 'sure', ad: { nl: 'Âdiyât', tr: 'Âdiyât', en: 'Al-‘Adiyat', de: 'Al-‘Adiyat' } },
    { id: 'zilzal', hafta: 23, tur: 'sure', ad: { nl: 'Zilzâl', tr: 'Zilzâl', en: 'Az-Zalzala', de: 'Az-Zalzala' } },
    { id: 'ayetel-kursi', hafta: 24, tur: 'ayet', ad: { nl: 'Âyete’l-Kürsî', tr: 'Âyete’l-Kürsî', en: 'Ayat al-Kursi', de: 'Ayat al-Kursi' } },
    { id: 'hasr', hafta: 26, tur: 'ayet', ad: { nl: 'Haşr 22–24 (Hüvallâhüllezî)', tr: 'Haşr 22–24 (Hüvallâhüllezî)', en: 'Al-Hashr 22–24', de: 'Al-Haschr 22–24' } },
    { id: 'amenerrasulu', hafta: 27, tur: 'ayet', ad: { nl: 'Âmenerrasûlü (Bakara 285–286)', tr: 'Âmenerrasûlü (Bakara 285–286)', en: 'Amana r-Rasulu (Al-Baqara 285–286)', de: 'Amana r-Rasulu (Al-Baqara 285–286)' } },
    { id: 'bakara-1-5', hafta: 29, tur: 'ayet', ad: { nl: 'Bakara 1–5', tr: 'Bakara 1–5', en: 'Al-Baqara 1–5', de: 'Al-Baqara 1–5' } },
    { id: 'beyyine', hafta: 30, tur: 'sure', ad: { nl: 'Beyyine', tr: 'Beyyine', en: 'Al-Bayyina', de: 'Al-Bayyina' } },
  ],
});
