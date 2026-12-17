# Hikmet Çocuk · Örnek site (sınıf seçimi)

Ahi Evran Camii hafta sonu sınıfı için hazırlanmış tekrar sitesi. Her hafta dört konu: temel dinî bilgiler, Peygamberimizin hayatı, Kur'an ve tecvid, ezber. Metinler önce Hollandaca, altında Türkçe.

**Siteyi aç:** https://tecviddedektif.github.io/hikmet-cocuk/

Bu, Ahi Evran sitesinin örnek kopyasıdır: açılışta sınıf seçimi (CS1, CS2, PS1, PS2), Kevser hocanın kendi sesiyle.

Ahi Evran Camii sitesi (CS1, asıl sınıf): https://tecviddedektif.github.io/Ahi_Evran_Haftalik_Dersler/

## Sitede neler var

- **Sohbet:** konular hikâye gibi adım adım açılır. Çocuk "Sen ne dersin?" sorusuna cevap seçer, sonra ters köşe gelir.
- **İşaret kalemi:** konu sayfalarında sağ alttaki "Stift · Kalem" düğmesi. Dört renk ve silgi var. Kelimeye dokununca ya da parmak cümlenin üstünden yana kaydırılınca işaretlenir.
- **Zor yarış ve puan tablosu:** 40 zor sorudan her oyunda 20'si (her konudan 5), soru başına 30 saniye. Doğru cevap gösterilmez; sonda bilinemeyen sorular, cevabın bulunacağı konuya bağlantıyla listelenir. Hocanın açtığı hesapla giriş yapılır, günde bir hak vardır, haftanın en iyi puanı ortak tabloya yazılır.
- **Canlı yarış** (`#/canli`): derste büyük ekranla oynanır. Hoca büyük ekranda "hoca" hesabıyla girer (çocuk ekranının altındaki "Hoca mısın?"), haftayı, soru türünü (normal ya da zor), soru sayısını ve süreyi seçer; ekranda 4 haneli kod çıkar. Çocuklar **hesapsız** katılır: telefonda kodu ve adını yazar. Hoca lobide bir ismi ✕ ile çıkarabilir. Soru büyük ekranda, cevap telefonda. Doğru cevap 500 ile 1000 arası puan alır, hızlı olan daha çok. Her sorudan sonra büyük ekranda doğru cevap, kaç kişinin neyi seçtiği ve ara sıralama; sonda podyum. **Son soru bonus:** büyük ekranda ve telefonda "⭐ Bonus soru: çift puan!" yazar, puanı iki katı sayılır. Hocanın ekranı yenilenirse yarış kaldığı yerden devam eder; telefon yenilenirse kod sormadan döner.
- **Rozetler** (`#/rozetler`): 22 rozet, dört grupta (öğrenme, tecvid, yarışlar, devamlılık). Oyunlardan yıldız, sonuna kadar okunan hikâyeler, kalemle işaretlenen kelimeler, zor yarış, canlı yarış, ödevler ve farklı haftalarda oynamak rozet kazandırır. Kazanılınca üstte bildirim çıkar (aynı anda kazanılanlar tek bildirimde). Kazanılmamış rozetlerde nasıl kazanılacağı ve ilerleme yazar. Ana sayfada "Rozetlerim" şeridi. Rozetler sadece çocuğun cihazında saklanır. Yeni rozet eklemek: `js/dersler.js` içindeki `ROZETLER` listesine bir satır.
- **Sınıf yarışı:** haftanın sorularıyla isimli yarış. Tek telefonda ya da büyük ekranda sırayla oynanır, tek başına da olur. Herkese 5 soru, soru başına 20 saniye; doğru cevap 100 puan, hızlı cevap 50 puana kadar ek puan.
- **Tecvid bölümü** (`#/tecvid`): derste öğrenilen bütün tecvid kuralları müfredat sırasıyla; her kuralın anlatımı, renkli örnekleri, oyunu ve quizi var. Bir de bütün kurallardan **karışık tekrar** oyunu. Haftalardaki Kur'an sekmesi o haftanın kuralına bağlanır.
- **Haftanın açılışı:** her hafta, dersi yapılan cumartesi saat 13:00'te (ders bitince) açılır. O saate kadar ana sayfada kilitli kart görünür: konular yazmaz, sadece ne zaman açılacağı yazar. O haftanın tecvid kuralı da kilitli kalır, karışık tekrar o kuralın kelimelerini sormaz. Açılış saatinde sayfa açıksa kendiliğinden açılır.
- **Hoca kodu:** kilitli sayfanın altındaki "Leraar? · Hoca mısın?" ile hoca kodunu yazınca kilitler o ekranda açılır (derste büyük ekranda göstermek için). Sadece o sekmede geçerlidir; üstteki "Kapat" düğmesiyle ya da tarayıcı kapanınca kilit geri gelir. Kodun kendisi hiçbir dosyada yazmaz, `js/dersler.js` içinde sadece özeti (`HOCA_OZET`) var; kodu değiştirmek için özet yeniden hesaplanır.
- **Kelimelerin sesi:** her tecvid kelimesinde (örnekler, "Hangi med?" oyununda cevaptan sonra, canlı yarışta sonuç ekranında) bir "Dinle" düğmesi. "Hangi med?" alıştırmasında kelimeye dokununca da okunur (cevaptan önce de; süreli yarışlarda yok). Tek kelimeler Quran.com'un kelime kelime kayıtlarından (her kelime ayrı okunmuş, başı sonu temiz); munfasıl gibi iki kelimelik örnekler ve birkaç kelime Mahmud Halil el-Husarî'nin muallim (öğretici) kıraatinden, iki kelime bağlanarak okunur. **Sesler sitede tutulmaz**, Quran.com'un (Quran Foundation) sunucusundan doğrudan çalınır: Quran Foundation'ın geliştirici şartlarına göre ses dosyaları başka bir yerde barındırılamaz, kaynak ve okuyan belirtilmelidir (sayfanın altındaki künye). Tek kelime → `audio.qurancdn.com/wbw/SSS_AAA_KKK.mp3`; Husarî parçaları → sûrenin muallim kaydında başlangıç ve bitiş saniyesi (`tecvid/sesler.js` içinde `SES_KAYNAK`), tarayıcı oraya atlar ve parçanın sonunda durur. Liste `tecvid/sesler.js`, yeni kelime ekleme `araclar/ses/BENIOKU.md`.
- **Canlı yarış müziği:** sadece hocanın büyük ekranında. Bekleme ekranında sakin ve neşeli bir ezgi, soru sırasında daha hareketli bir ezgi (son 5 saniyede hızlanır), sonuçta sessizlik, podyumda kısa bir kutlama. Ezgiler bu site için yazıldı ve tarayıcıda üretilir (`js/ses.js`, `PARCALAR`). Üst şeritteki nota düğmesi müziği açıp kapatır; hoparlör kapalıysa müzik de çalmaz.
- **Sesler:** sadece oyunlarda. Doğru ve yanlış cevap, yarışta her saniye tik-tak (son 5 saniyede daha tiz ve sık), süre dolması, bitiş ve rekor. Ses dosyası yok, sesler tarayıcıda üretilir (`js/ses.js`). Üst şeritteki hoparlör düğmesi sesi açıp kapatır, tercih cihazda saklanır. İlk açılışta sesin açık mı kapalı mı olacağı `ACIK_BASLA` satırından değiştirilir.
- **Oyunlar ve yıldızlar:** dönen kartlar, mini quiz, "hangi med" oyunu, âyet sıralama.
- **Sınıfım** (`#/sinif`): sınıf puan tablosu ve gelişim. **Sadece giriş yapan çocuklar ve hoca görür.** İki sekme: "Bu hafta" (hafta seçilebilir) ve "Genel". Çocuk kendi satırını renkli görür; "Gelişimin" bölümünde haftalara göre puanı, seçili haftanın dökümü (yıldızlar, tecvid avı, haftanın testi, Zor yarış, ezber) ve rozetleri. Giriş yapmış çocuğun bu cihazdaki ilerlemesi kendiliğinden gönderilir (oyun bitince, ödevde bir şey yapınca). Puan: her yıldız 10, tecvid avında her bulunan kelime 10, haftanın testinde her doğru 5, Zor yarışta her doğru 5, ezber karnesindeki her dua ya da sûre 50 (hoca onaylar); "Genel"de her rozet 20. Üstte sınıf hedefi çubuğu. Namaz çizelgesi, "Ezberledim", "Namazda okudum" ve tekrar gönderilmez.
  - **Hoca** aynı sayfaya "hoca" hesabıyla girer: bütün çocuklar, bir isme dokununca o çocuğun gelişimi, her satırda **Ezber** düğmesi (sûreyi derste dinleyince dokunur, +50), **Çocuk ekle** (ön ad, kullanıcı adı, şifre; site önerir, şifre bir kere gösterilir, kâğıda yazıp çocuğa verilir) ve **Listeden çıkar** (iki dokunuş; çocuğun bütün satırları silinir, giriş hesabı Firebase panelinden silinir).
- **Mini quiz:** her quizin 10 soruluk havuzu var, her açılışta 6'sı karışık gelir; her soruda 4 seçenek. Cevaplanan soruya "Geri" ile dönülür: verilen cevap ve açıklama görünür ama değiştirilemez. Sonuç ekranında "Cevaplara bak".
- **Ezber karnem** (`#/ezber`): yıllık Kur'an planındaki bütün ezberler (dualar, sûreler, âyetler; `ezber/plan.js`). Ana sayfada "Mijn ezberkaart · Ezber karnem" şeridi. Her kutu bir ezber: gri (henüz değil), sarı yıldız ("Ezberledim", çocuk kendisi işaretler, cihazda kalır), yeşil (hoca derste dinledi). Kutuya dokununca o ezberin sayfası açılır (`#/ezber/fatiha`): metin ve Hüsarî sesi (sitede varsa), ezber yardımcısı, "Ezberledim", "Namazda okudum". Giriş yapan çocuk sınıf hedefini ve kendi yeşil kutularını görür, "Ezber belgem"i yazdırabilir.
  - **Ezber yardımcısı:** her ezber bölümünde (hafta sayfası, ödev, ezber sayfası) dört düğme: Hepsi, Bir atlayarak, İlk harfler, Hepsi gizli. Gizli kelimeye dokununca görünür.
  - **Sarı kelime takibi:** âyetin "Dinle" ya da "Tekrar" düğmesine basınca Hüsarî hangi kelimeyi okuyorsa o kelime sarı olur (gizli modda da kutusu sarı yanar). Kelime zamanları Quran.com'dan alınıp `tecvid/zamanlar.js` dosyasında durur; yeni sûre eklenince `python3 araclar/ses/kelime_zaman.py` çalıştırılır. Zamanı olmayan âyette ya da kelime sayısı tutmazsa sarı çıkmaz.
  - **Hız:** ezber yardımcısının altında "Hız: Normal / 🐢 Yavaş". Yavaş seçilince âyet sesi 0,75 hızında çalar (ses kalınlaşmaz), sarı takip de sesle birlikte gider. Seçim o cihazda kalır (`dersler-hiz`).
  - **Tekrar düğmesi:** her âyetin "Dinle" düğmesinin yanında. Basınca âyet durmadan baştan çalar (aralarda 1,2 saniye, `TEKRAR_ARA`), düğmede kaç kez çaldığı yazar ("3×"). Düğmeye yine dokununca, başka bir ses başlayınca ya da sayfa değişince durur.
  - **Haftanın tekrarı:** açık en yeni haftadan önceki, metni sitede olan bir ezber; takvim haftasına göre değişir, o hafta herkes aynısını görür. "Tekrar ettim" bu cihazda saklanır, rozet verir.
  - **Hoca onayı:** "Sınıfım"da bir çocuğun adına dokun, "Ezber karnesi" kutularından derste dinlediğine dokun (bir daha dokununca kalkar). Haftalık görünümdeki "Ezber" düğmesi de aynı yere yazar. Her onay 50 puan: sitedeki bir haftanın ezberiyse o haftaya, değilse (önceki dualar ve sûreler) sadece "Genel"e.
  - **Sınıf hedefi:** bütün çocukların hoca onaylı ezberlerinin toplamı; hedef sayısı `ezber/plan.js` içinde (`hedef: 100`).
  - **Ezber belgesi** (`#/ezber/belge`): çocuğun adı ve hocanın dinlediği dualar ve sûreler; ekranda hazırlanır, yazdırılır, kaydedilmez. Hoca bir çocuğun belgesini "Sınıfım"daki gelişim bölümünden açar (`#/ezber/belge/<uid>`).
  - **Rozetler:** "Ezber" grubu: İlk ezber, Namaz sûreleri (Fâtiha ve 3 kısa sûre), Ezber yolcusu (5 bronz, 10 gümüş, hepsi altın), Yarı yol (15. haftaya kadarki hepsi), Âyete'l-Kürsî, Tekrarcı, Unutmayan (3 hafta tekrar), Namazda okudum.
- **Latin okunuş yok:** âyetler ve tecvid kelimeleri sadece Arapçası ve anlamıyla gösterilir; çocuk okumayı Arapçadan yapsın diye. Okunuşu duymak için "Dinle" düğmesi var (kelimelerde ve ezber sûresinin her âyetinde). Bir soru bir âyeti ya da kelimeyi soruyorsa Arapçası sorunun üstünde görünür (`ar` alanı). Hafta dosyalarındaki `okunus` alanları sadece bilgi için durur, ekranda gösterilmez.
- **Ödevler** (`#/hafta-N/odev`): her haftanın sayfasında "Bu haftanın ödevleri" şeridi, ana sayfadaki kartta "Huiswerk · Ödev 1/4" düğmesi. Dört parça: ezber (sûreyi âyet âyet dinleyip ezberle, "Ezberledim"), tecvid avı (âyette kurala uyan kelimeleri bul), haftanın testi (haftanın bütün mini quizlerinden 10 soru, en az 7 doğru) ve hayatta uygula (10. hafta 7 günlük namaz çizelgesi, 11. hafta cesaret ve abdest görevlerinden, 12. hafta tevazu ve oruç görevlerinden en az ikisi). Teslim: bir sonraki ders. Her şey sadece çocuğun cihazında kalır; hoca kimin yaptığını siteden görmez, çocuk derste telefonundan gösterir. Bir haftanın bütün ödevini bitirene "Ödev tamam" rozeti.

## Gizlilik

Yıldızlar, kalem işaretleri, ödevler (namaz çizelgesi dahil) ve sınıf yarışında yazılan isimler sadece o cihazın tarayıcısında durur. "Sınıfım"a giriş yapan çocuğun ön adı, haftalık yıldız sayısı, tecvid avı ve haftanın testi sonucu, rozetleri ve hocanın verdiği ezber onayları (`ezberler/<uid>`: hangi dua ve sûreleri derste dinlediği) Firebase'de saklanır; bunları sadece giriş yapmış, listedeki çocuklar ve hoca okuyabilir (Firestore kuralları). Bir çocuk sadece kendi ezber karnesini görür, hoca hepsini. Namaz çizelgesi, "Ezberledim", "Namazda okudum" ve haftanın tekrarı hiçbir zaman gönderilmez. Ezber belgesi kaydedilmez. Yarış sayfasındaki "İsimleri ve sıralamayı sil" düğmesi isimleri o cihazdan siler.

Zor yarış için hesapları hoca açar (velilerden izin alındı). Sunucuda tutulanlar: kullanıcı adı ve şifre (Firebase Authentication), tabloda görünen ön ad (`ogrenciler`), haftanın en iyi puanı, doğru sayısı ve deneme bilgisi, siteye son girdiği gün (`girisler`, sadece hoca görür), velinin o hafta kontrol listesinde kaç madde işaretlediği (`haftalar/<hafta>/veli`, sadece sayı, sadece hoca görür). Canlı yarışta hesap yoktur: sunucuda sadece o anki yarış durur (kod, sorular, çocukların yazdığı ad, cevap ve puan) ve yeni yarış açılınca öncekiler adlarıyla birlikte silinir. Oturum bilgisi çocuğun cihazında durur, "Çıkış" ile silinir. Tablo okunurken hiçbir şey gönderilmez; ana sayfa ve konu sayfaları sunucuya hiç bağlanmaz.

## Puan tablosu ve hesaplar (Firebase)

**Son giriş:** giriş yapmış çocuk siteyi açınca günde bir kez `girisler/<uid>` belgesine sadece sunucu saati yazılır. Hoca Sınıfım > Çocuklar listesinde her çocuğun yanında "Son giriş: …" ya da "Hiç giriş yapmadı" görür. Bunu sadece hoca okur. Kuralların yeni hali (`firestore.rules`) Firebase paneline yapıştırılıp Publish edilmeden bu bilgi yazılmaz (site hatasız çalışmaya devam eder).

**Veliler için** (`#/hafta-12/veli`): Huiswerk şeridinin altında "👪 Voor ouders · Veliler için" şeridi. Her hafta konulardan kendiliğinden kurulan bir kontrol listesi: konuları konuştuk, ezberi birlikte dinledik, çocuğum ezberini okudu, ödevlerine baktım ve haftanın dosyasındaki `veli: { soru }` sorusu (evde konuşulacak). İşaretler cihazda durur. Liste çocuğun giriş yaptığı telefonda açılırsa sunucuya sadece işaretli madde sayısı gider ve hoca Sınıfım'da her çocuğun yanında "👪 3/5" görür; sayfada da "Hocamız kaç maddeyi işaretlediğinizi görür" yazar. Giriş yoksa sayfa işaretlerin telefonda kaldığını söyler. Kuralların yeni hali Firebase'de Publish edilmeli.

**Giriş uyarısı:** giriş yapmayan çocuk ödev sayfasında "Giriş yapmadın: puanların Sınıfım tablosuna gitmez" uyarısını görür. Sınıf yarışı (telefon/büyük ekran sırayla) puanı sadece o cihazda kalır; bu da yarış sayfasında yazar. Tabloya giden: yıldızlar, tecvid avı, haftanın testi, Zor yarış ve hocanın ezber onayları.

- Proje: `ahi-evran-haftalik-dersler`. Kod `js/tablo.js` içinde, kütüphane yüklenmez.
- Hesaplar: Firebase Authentication, e-posta/şifre. E-posta uydurmadır: `orhan@ahievran.example`. Çocuk girişte sadece `orhan` yazar.
- Sınıf listesi: `ogrenciler/<UID>` belgesi, tek alan `ad` (tabloda görünen isim, Türkçe harfler olur). Listede olmayan hesap puan yazamaz.
- Puanlar: `haftalar/<hafta>/skorlar/<UID>`: `ad`, `puan`, `dogru` (haftanın en iyisi), `son` (son denemenin başlangıcı), `acik`, `deneme`.
- Günde bir hak: deneme, yarış başlarken yazılır; aynı gün ikinci başlangıcı kurallar reddeder. Gün sunucu saatine (UTC) göre değişir: Hollanda'da kışın 01:00, yazın 02:00. Yarıda bırakılan oyun o günün hakkını kullanmış sayılır. Başlangıçtan 20 dakika sonra bitirilen tur kaydedilmez.
- Güvenlik kuralları `firestore.rules` dosyasında: Firebase paneli > Firestore Database > Rules > yapıştır > Publish.

### Yeni çocuk eklemek

Kolay yol: sitede **Sınıfım** sayfasına "hoca" hesabıyla gir, **Çocuk ekle** formunu doldur. Hesap açılır ve çocuk listeye yazılır.

Firebase panelinden de olur:

1. Authentication > Users > Add user: `kullaniciadi@ahievran.example` ve en az 6 karakterli şifre.
2. Listede çıkan **User UID**'yi kopyala.
3. Firestore Database > Data > `ogrenciler` > Add document: Document ID = UID, alan `ad` (string) = tabloda görünecek isim.
4. Kullanıcı adını ve şifreyi çocuğa kâğıtla ver.

### Canlı yarış için hoca hesabı

1. Authentication > Users > Add user: `hoca@ahievran.example` ve en az 6 karakterli şifre. Bu hesap `ogrenciler` listesine **eklenmez**.
2. Kuralları (`firestore.rules`) yeniden yapıştırıp Publish et. Kurallar canlı yarışı yönetme yetkisini sadece bu e-postaya verir.
3. Derste büyük ekranda Canlı yarış > Hoca mısın? > kullanıcı adı `hoca` ve şifre.

Çocukların hesabı gerekmez. Sunucudaki yerler: `canli/<kod>` (yarışın durumu; kodu bilen okur, sadece hoca yazar) ve `canli/<kod>/oyuncular/<rastgele kimlik>` (çocuğun adı ve cevabı). Kurallar şunları reddeder: aynı soruya ikinci cevap, süre bittikten sonra cevap, seçenek dışı cevap, 20 harften uzun ad, bitmiş yarışa katılma. Yarışları listelemek ve silmek sadece hocanın. Puanı hocanın ekranı sunucu saatine göre hesaplar.

Ücretsiz Firebase planında günde 50.000 okuma var. 15 çocukla 10 soruluk bir canlı yarış yaklaşık 10.000–15.000 okuma tutar; günde birkaç yarış rahat sığar.

### Şifre unutulunca

Authentication > Users > hesabın sağındaki üç nokta > **Reset password** e-posta gönderir; adres uydurma olduğu için işe yaramaz. Bunun yerine hesabı silip aynı kullanıcı adıyla yeniden aç; yeni UID'yi `ogrenciler`'e ekle, eskisini sil. Puanlar UID'ye bağlı olduğundan o haftanın puanı yeni hesaba geçmez.

### Bir satırı silmek

Firestore Database > Data > `haftalar` > `hafta-10` > `skorlar` > satırı seç > üç nokta > Delete document. Hesabı kapatmak için Authentication > Users > Disable account.

`apiKey` gizli değildir; web sitelerinde herkese açık durur. Kimin ne yapabileceğini kurallar belirler.

## Dosyalar

```
index.html            sayfanın iskeleti
css/stil.css          görünüm
js/dersler.js         uygulama (sayfalar, sohbet, oyunlar, kalem, yarış)
haftalar/liste.js     yaş grupları ve haftaları, hangi sırayla
haftalar/hafta-10.js  10. haftanın bütün içeriği
fonts/                yazı tipleri (lisansları yanında)
js/tablo.js           ortak puan tablosu ve canlı yarış (Firebase)
js/ses.js             oyun sesleri
tecvid/kurallar.js    tecvid bölümünün bütün içeriği
ezber/plan.js         yıllık ezber planı (ezber karnesi), Fâtiha, Nâs ve Felak'ın metni
elifba/harfler.js     Elif-Ba harfleri, adları, hoca kayıtlarının listesi
elifba/dersler.js     Elif-Ba dersleri (Hece okuma, Cezm): Kur'an'dan örnek kelimeler, sesleri ve anlamları
firestore.rules       puan tablosu ve canlı yarışın güvenlik kuralları
ikon.svg              sekme simgesi
```

Kurulum ya da derleme yok. `index.html` dosyasını tarayıcıda açmak yeter.

## Elif-Ba

`#/elifba`: Elif-Ba'daki çocuklar için, haftalara bağlı değil. Ana sayfada turuncu "Elif-Ba" şeridi.

- **Harf tablosu:** 29 harf (lamelif dahil), sağdan sola. Dokununca adını söyler ve altta bir pencere açılır: harfin dört yazılışı (tek başına, başta, ortada, sonda), "Dinle", "Yaz".
- **Parmakla yaz** (`#/elifba/yaz/cim`): harfin silik hâlinin üstünden parmakla geçilir; "Bitti" deyince harfin ne kadarının kaplandığı ve çizginin harfin dışına ne kadar taştığı ölçülür, 0–3 yıldız.
- **Dinle ve bul** (`#/elifba/dinle`): 10 tur; harfin adı söylenir, 3 harften doğrusu seçilir (biri benzer şekilli harf).
- **Harekeler** (`#/elifba/hareke`): üstün, esre, ötre; harf seçilince örnekleri değişir, karta dokununca hece okunur; "Hangi hareke?" oyunu.
- **Hece okuma** (`#/elifba/hece`): sadece üstün, esre, ötre olan Kur'an kelimeleri (خَلَقَ, كَتَبَ, وَوَجَدَكَ …). Her kelimenin heceleri ayrı taşlar: heceye dokununca hece sesi (`ses/hece/`), kelimeye dokununca kelimenin sesi; "Stuk voor stuk / Hece hece dinle" önce heceleri sonra kelimeyi okur. Oyun "Kelimeyi hecele": kelime yazılı, heceler ve iki yanıltıcı hece (aynı harf, başka hareke) karışık; çocuk heceleri sağdan sola sırayla seçer, kelime dolunca okunur. 8 kelime; ilk seferde doğru 7+ → 3 yıldız ve "Heceleyen" rozeti.
- **Cezm** (`#/elifba/cezm`): cezmli harf harekesizdir, önceki harfle birlikte okunur. Örnek: قُ + لْ = قُلْ (قُ'ye dokununca hece, قُلْ'e dokununca kelime okunur). Kelimelerde cezmli harf mor (tecvid bölümündeki sükûn rengi). Oyun "Cezmli harfi bul": kelimede cezmli harfe dokun (نَشْرَحْ'te iki tane), bulununca kelime okunur. 8 kelime; 3 yıldız → "Cezm avcısı" rozeti.
- **Ders kelimeleri** `elifba/dersler.js`: Kur'an'dan, quran-json ile karşılaştırılmış; sesleri Quran.com'un kelime kelime kaydı, doğrudan onların sunucusundan (`ses: '<sûre>-<âyet>-<kelime>'`). Âyet sonundaki kelimeler durularak okunduğu için ("halak") hepsi âyetin ortasından seçildi; her kelimenin anlamı ve yeri altında yazar. Yeni ders eklemek için aynı dosyaya `DERS.elifbaDersEkle({ id, kelimeler })`; sayfası `js/dersler.js` içinde.
- **Elif-Ba karnesi:** harf hem yazılınca (en az 2 yıldız) hem 2 kez doğru tanınınca yeşil olur. İlerleme sadece cihazda (`dersler-elifba`).
- **Rozetler** ("Elif-Ba" grubu): İlk harfim, On harf, İyi kulak, Harekeler, Elif-Ba tamam.
- **Ses:** Harfe dokununca, başlıktaki harfe dokununca ve harfi çizip "Bitti" deyince (yıldız alırsa) harfin adı söylenir; çizimden sonra ad büyük yazıyla da çıkar. Sesler `ses/harf/<id>.mp3`, Arapça okunuşla ("elif, bâ, tâ, sâ, cîm … lâm elif, yâ"). Mecit hocanın Google AI Studio (Gemini konuşma sesi) ile ürettiği tek kayıttan harf harf kesildi (29 Kasım 2026).
- **Hece yazısı:** Harekeli heceler (kartlar ve "Hangi hareke?" oyunu) Scheherazade New yazı tipiyle yazılır (SIL, Open Font License, `fonts/`). Sitenin genel yazı tipi Amiri esreyi ح خ ع غ ج gibi harflerde harfin çanağının içine koyuyor, çocuk göremiyordu; Scheherazade New esreyi her harfte harfin altına koyar.
- **Hece sesleri:** Harekeler sayfasında her kart (بَ بِ بُ) dokununca okunur, "Üçünü dinle" üçünü sırayla okur; "Hangi hareke?" oyununda doğru cevaptan sonra hece okunur. Dosyalar `ses/hece/<id>-<ustun|esre|otre>.mp3` (lamelif hariç 28 harf × 3 = 84 hece), aynı yolla üretildi.
- Harfler ve adları `elifba/harfler.js` içinde.

## Hocalar için

`#/hocalar`: ana sayfanın en altındaki "Voor leraren · Hocalar için" bağlantısı. Siteyi derste kullanmanın kısa rehberi. Hoca kodu bu sayfada yazmaz; hocalar Mecit hocadan ister.

## Ezber planı

`ezber/plan.js` yıllık Kur'an planındaki ezberleri sırayla sayar: `id` (hoca onayları bu adla saklanır, sonradan değiştirme), `hafta` (plandaki hafta), `tur` (`dua`, `sure`, `ayet`), `ad`. Bir haftanın dosyası sitede varsa ezberin metni ve sesi o haftanın `ezber` bloğundan kendiliğinden gelir; ayrıca bir şey yazmaya gerek yok. Site başlamadan önce ezberlenen sûrelerin (Fâtiha, Nâs, Felak) metni ve sesi bu dosyadaki `ayetler` içinde. Duaların metni şimdilik sitede yok; kutuları var, çocuk "Ezberledim" diyebilir, hoca onaylayabilir.

Firestore kuralları ezber karnesi için `ezberler` koleksiyonunu da içerir. Kurallar yayınlanmamışsa "Sınıfım" açılır ama hoca onay veremez; sayfada nasıl yayınlanacağı yazar.

## Yeni hafta eklemek

1. `haftalar/hafta-10.js` dosyasını kopyala, adını `hafta-11.js` yap.
2. İçinde `id: 'hafta-11'`, `no: 11` ve açılış zamanını yaz, konuları değiştir:
   ```js
   acilis: '2026-11-28T13:00',   // yıl-ay-gün, T, saat:dakika (Hollanda saati)
   ```
   `acilis` yazılmazsa hafta hemen açık olur. Yanlış yazılırsa hafta kilitlenmez ve ana sayfada uyarı çıkar.
3. `haftalar/liste.js` içinde haftanın grubunun listesine `'hafta-11'` ekle.

## Yaş grupları

Ana sayfada iki grup var: **7–9 yaş** ve **10–15 yaş**. Çocuk grubunu bir kez seçer, cihaz hatırlar (`dersler-grup`); ana sayfada, sınıf tablosunda, canlı yarışta ve ödevin teslim gününde o grubun haftaları kullanılır. İlk açılışta 10–15 seçilidir.

- 10–15, Hollanda Diyanet Vakfı'nın 13–15 yaş planını izler. 10–12'nin Temel Dinî Bilgiler planı 15. haftaya kadar 13–15'le aynı; 16. haftadan sonra ("Günlük hayatımızda dinimin yeri") gerekirse ayrıca eklenir.
- Gruplar ve haftaları `haftalar/liste.js` içinde (`DERS.gruplar([...])`).
- 10–15'in hafta dosyaları `hafta-12.js`; 7–9'unkiler `7-9-hafta-12.js` (`id: '7-9-hafta-12'`).
- Temel Dinî Bilgiler ve Peygamberimizin Hayatı her grubun kendi yıllık planından gelir. **Kur'an-ı Kerim planı 7–15 yaş için ortak**: 7–9'un haftası Kur'an ve ezber konularını 10–15'in aynı haftasından alır:
  ```js
  ortak: { hafta: 'hafta-12', konular: ['kuran', 'ezber'] },
  ```
  Bu konular iki grupta aynıdır; yıldızlar ve ödev her grubun haftasında ayrı tutulur.
- 7–9 için: kısa cümleler, 3 seçenekli sorular, mini quizde 5 soru (`goster: 5`), Zor yarış yok, ödevde tecvid avı yok.
- Bir grubun henüz haftası yoksa ana sayfada "yakında" yazar; Kur'an, ezber karnesi ve tecvid yine kullanılır.

Açık olan en yeni hafta ana sayfada "Bu hafta" etiketiyle görünür; henüz açılmamış haftalar onun üstünde kilitli durur.

Bu kilit telefonda çalışır: hafta dosyası GitHub'da herkese açıktır ve telefonun saatini ileri alan biri içeriği görebilir. Çocuklar için yeterli, gizli bilgi için değil.

## Bir haftanın yapısı

Her haftada `konular` listesi, her konuda `bloklar` listesi vardır. Her metin `{ nl: '...', tr: '...' }` biçimindedir.

Konu renkleri (`renk`): `ibadet` yeşil, `siyer` turuncu, `kuran` mavi, `ezber` mor.

| Blok (`tur`) | Ne yapar | Alanlar |
| --- | --- | --- |
| `sohbet` | Adım adım açılan hikâye: soru, cevap, ters köşe | `simge`, `baslik`, `adimlar`, isteğe bağlı `anlam` |
| `ozet` | Simgeli kısa maddeler | `baslik`, `maddeler` (`simge`, `nl`, `tr`, isteğe bağlı `kaynak`) |
| `hikaye` | Hepsi birden görünen adım adım anlatım | `baslik`, `adimlar`, `anlam` (`baslik`, `eslesmeler`) |
| `kartlar` | Dokununca dönen soru-cevap kartları | `kartlar` (`on`, `arka`) |
| `quiz` | Çoktan seçmeli sorular, yıldız verir; her seferinde havuzdan `goster` kadar (varsayılan 6) | `sorular` (`soru`, `secenekler`, `dogru`, isteğe bağlı `aciklama` ve `ar`: soruda gösterilecek Arapça âyet ya da kelime; seçenek de `{ ar: '...' }` olabilir) |
| `ezber` | Âyetler (her birinde "Dinle" ve "Tekrar") ve "doğru sıraya diz" oyunu, yıldız verir | `ayetler` (`ar`, `ses`: âyetin kimliği, ör. `'112-1'`; Husarî'nin muallim kaydından Quran.com sunucusundan çalar, zamanı `tecvid/sesler.js` içinde `SES_KAYNAK`'ta, `okunus` (gösterilmez), `nl`, `tr`) |
| `sirala` | Adımları doğru sıraya dizme oyunu (abdest, namaz), yıldız verir | `baslik`, isteğe bağlı `aciklama`, `adimlar` (`simge`, `nl`, `tr`; doğru sırayla) |
| `medd` | "Hangi med?" oyunu, yıldız verir. Cevaptan önce sadece med harfi mavi (nereye bakacağını gösterir), cevaptan sonra hepsi renkli ve kutulu. Kelime seçilemez (tablette "arama" açılmasın) | `secenekler`, `kelimeler` (`tur`, `yazi`, `okunus`, `nl`, `tr`, `kaynak`), isteğe bağlı `adet`: her türden eşit sayıda seçilecek kelime sayısı |
| `baglanti` | Başka bir sayfaya düğme; `#/` ile başlayan adres site içinde açılır | `metin`, `dugme`, `adres` |
| `surpriz` | Sadece hoca koduyla görünür. Hoca derste kendi cihazından bir ses kaydı seçer (kayıt siteye yüklenmez, saklanmaz); çalarken sahneler sırayla değişir, sonunda "Bu ses kimin?" sorulur | `baslik`, `sahneler: [{ arka, ogeler, nl, tr }]` |
| `kalkotur` | Kalk-otur: ekranda bir cümle; doğruysa ayağa kalk, yanlışsa otur. Hoca çoğunluğun cevabına dokunur, doğru cevap ve açıklama çıkar. `cumleler: [{ dogru, nl, tr, aciklama }]` (bkz. hafta-14.js) |
| `ornekler` | Renkli işaretli örnek kelimeler | `kelimeler` (`tur`, `yazi`, `okunus`, `nl`, `tr`, `kaynak`) |

`quiz` içinde `dogru`, doğru seçeneğin sırasıdır ve 0'dan başlar. Seçenekler ekranda karıştırılır.

Yıldızlar: hepsi doğruysa 3, en az yüzde 70 doğruysa 2, en az yüzde 40 doğruysa 1.

Sınıf yarışının soruları ayrıca yazılmaz: haftadaki `quiz` soruları ve `medd` kelimeleri kendiliğinden yarışa girer. Bir konunun `id` değeri `yaris` ya da `zor` olamaz, bu adlar yarış sayfalarına ayrılmıştır.

Zor yarış için haftanın dosyasının sonuna `zor` listesi eklenir (20 soru, her konudan 5). Liste yoksa o haftada Zor yarış ve puan tablosu görünmez.

```js
zor: [
  { konu: 'namaz',
    soru: { nl: '...', tr: '...' },
    secenekler: [{ nl: 'doğru cevap', tr: '...' }, { nl: '...', tr: '...' }, { nl: '...', tr: '...' }, { nl: '...', tr: '...' }],
    dogru: 0,
    aciklama: { nl: '...', tr: '...' } },
  // ...
],
```

Puan: doğru cevap 100, hız için 50'ye kadar ek puan; 20 soruda en çok 3000.

Ödevler için haftanın dosyasına `odev` eklenir (yoksa o haftada ödev yok). Ezber parçası haftanın `ezber` bloğundan, test haftanın `quiz` sorularından kendiliğinden gelir:

```js
odev: {
  tecvid: [
    { kaynak: 'Yâsîn 56', hedef: 'muttasil', dogru: [5],          // doğru kelimelerin sırası, 0'dan başlar
      kelimeler: ['هُمْ', 'وَأَزْوَٰجُهُمْ', /* … âyetin kelimeleri sırayla … */],
      aciklama: { nl: '...', tr: '...' } },
  ],
  gorev: { tur: 'namaz' },                                        // 7 günlük namaz çizelgesi
  // ya da: gorev: { enAz: 2, maddeler: [{ nl: '...', tr: '...' }, ...] }   // en az 2 tanesini yap
},
```

## Sohbet bloğu

`adimlar` listesindeki her adım bir baloncuktur ve çocuk "Verder · Devam" düğmesine bastıkça açılır.

```js
{
  tur: 'sohbet',
  simge: '🔋',
  baslik: { nl: 'Wat doet het gebed voor jou?', tr: 'Namaz sana ne kazandırır?' },
  adimlar: [
    // Soru: çocuk bir cevap seçer, "tepki" o cevaba verilen karşılıktır
    { nl: 'Je telefoon staat op 3 procent. Wat doe je?', tr: 'Telefonunun şarjı yüzde 3. Ne yaparsın?',
      cevaplar: [
        { nl: 'Meteen aan de oplader!', tr: 'Hemen şarja takarım!', tepki: { nl: 'Logisch.', tr: 'Mantıklı.' } },
        { nl: 'Laat maar leeglopen.', tr: 'Boş ver, kapansın.', tepki: { nl: 'Stoer.', tr: 'Cesursun.' } },
      ] },
    // Düz baloncuk
    { nl: 'Voor wie laad je hem op?', tr: 'Kimin için şarj ediyorsun?' },
    // Ters köşe: koyu, "Plottwist! · Ters köşe!" etiketli baloncuk
    { ters: true, nl: 'Het gebed is jouw oplader.', tr: 'Namaz senin şarjın.', kaynak: 'Ankebût 6' },
    // Sonuç: hikâyeden çıkan ders
    { ders: true, nl: 'Hoor je de ezan? Tijd om op te laden.', tr: 'Ezanı duydun mu? Şarj vakti.' },
  ],
}
```

Cevapların doğrusu yanlışı yoktur, hangisi seçilirse seçilsin hikâye devam eder. `kaynak` yazılırsa baloncuğun altında küçük harflerle görünür.

## Arapça kelimede işaretler

`medd` bloğundaki `yazi` alanında:

- `( )` med harfi, mavi
- `[ ]` hemze, kırmızı
- `{ }` sükûn ya da şedde, mor
- boşluk yeni bir kutu başlatır (iki kelime, iki kutu)

Örnek: `'نَشَ(آ)[ءُ]'` tek kutu (muttasıl), `'يَٰبَنِ(ىٓ) [ءَ]ادَمَ'` iki kutu (munfasıl).

Med harfi oyunu için `elif`, `vav`, `ye` türleri de var. Med türleri (`tur`): `tabii` 2 hareke, `muttasil` 4, `munfasil` 4, `lazim` 4 elif miktarı (Diyanet / MEB: normal okuyuşta dört elif), `ariz` (durakta; 2, 4 ya da 6, derste 4). `ariz` kelimelerinde durakta sakin olan son harf `{ }` ile işaretlenir: `'يَشْكُرُ(و){نَ}'`. `lin` (Medd-i Lîn: üstünden sonra sakin vav ya da ye, durakta; 2, 4 ya da 6): lîn harfi `( )`, durakta sakin olan harf `{ }` içinde: `'قُرَ(يْ){شٍ}'`. Canlı yarışta bir med sorusunda en çok 4 seçenek çıkar; oyunda 5 tür varsa doğru tür kalır, biri rastgele çıkarılır.

Arapça metni elle yazma; mushaftan ya da güvenilir bir Kur'an sitesinden kopyala.

## Bağlantılı site

Tecvid oyunu ayrı bir sitededir: https://tecviddedektif.github.io/tecvid-dedektif/

## Tecvid bölümüne yeni kural eklemek

`tecvid/kurallar.js` dosyasındaki `kurallar` listesinin sonuna bir kural eklenir:

```js
{
  id: 'lin',                 // adres: #/tecvid/lin
  hafta: 12,                 // derste işlendiği hafta
  ad: { nl: 'Medd-i Lîn', tr: 'Medd-i Lîn' },
  kisa: { nl: 'Lîn', tr: 'Lîn' },
  bloklar: [ /* ozet, ornekler, medd, quiz ... haftalardaki gibi */ ],
},
```

Karışık tekrar oyunu kendiliğinden güncellenir: bütün kuralların `medd` oyunlarındaki kelimelerden her türden eşit sayıda seçer. Haftanın Kur'an sekmesine bir `baglanti` bloğu (`adres: '#/tecvid/lin'`) eklemek yeter.
