/* ============================================================
   Ahi Evran Camii · Haftalık Dersler: uygulama

   Her hafta haftalar/ klasöründe ayrı bir dosyadır ve
   DERS.haftaEkle(...) ile eklenir. Sıra haftalar/liste.js içinde.

   Adresler:
     #/                    ana sayfa
     #/hafta-10            haftanın ilk konusu
     #/hafta-10/sabir      haftanın "sabir" konusu
     #/hafta-10/yaris      yarış sayfası: ortak puan tablosu + sınıf yarışı
     #/hafta-10/zor        zor yarış: tek kişilik, 20 soru, puan tabloya gönderilebilir
     #/hafta-10/odev       haftanın ödevleri: ezber, tecvid avı, haftanın testi, hayatta uygula
     #/canli               canlı yarış: hoca büyük ekranda açar, çocuklar kod ve adla katılır
     #/rozetler            kazanılan ve kazanılacak rozetler
     #/sinif               sınıf tablosu ve gelişim: sadece giriş yapan çocuklar ve hoca (çocuk ekleme, ezber onayı)
     #/tecvid              tecvid bölümü: bütün kurallar
     #/tecvid/ariz         bir kural
     #/tecvid/karisik      bütün kurallardan karışık tekrar oyunu

   Haftanın açılışı: hafta dosyasında acilis: '2026-11-28T13:00' (Hollanda saati).
   O saate kadar hafta (ve o haftanın tecvid kuralı) çocuklara kilitlidir, o saatte kendiliğinden açılır.
   Hoca, kilitli sayfada hoca kodunu yazınca kilitler o ekranda açılır.

   Bir konunun içindeki parçalar (bloklar):
     sohbet   adım adım açılan hikâye: soru, cevap, ters köşe
     ozet     kısa maddeler
     hikaye   adım adım anlatılan bir misal
     kartlar  çevirmeli kartlar (önde soru, arkada cevap)
     quiz     çoktan seçmeli sorular (havuzdan 6), geri düğmesiyle önceki cevaplara bakılır, sonunda yıldız
     ezber    âyet âyet Arapça ve anlam (Latin okunuş gösterilmez) + sıraya dizme oyunu
     sirala   adımları doğru sıraya dizme oyunu (abdest, namaz gibi)
     medd     Arapça kelimede hangi med var oyunu
     baglanti başka bir sayfaya düğme (#/ ile başlıyorsa site içi)
     ornekler renkli işaretli örnek kelimeler

   Sunucu (js/tablo.js): Zor yarış hocanın açtığı hesaplarla oynanır, günde bir hak; puan tabloya kendiliğinden yazılır.
   Bu cihazda saklananlar (hiçbiri dışarı gönderilmez):
     dersler-yildiz   oyunlardan kazanılan yıldızlar
     dersler-isaret   kalemle yapılan renkli işaretler
     dersler-kalem    son seçilen kalem rengi
     dersler-yaris    sınıf yarışı isimleri ve en iyi puanlar
     dersler-hesap    Zor yarış oturumu (çıkış yapınca silinir)
     dersler-hoca     hoca modu (sadece bu sekmede; tarayıcı kapanınca silinir)
     dersler-canli    hocanın ekranında yarım kalan canlı yarış (sorular ve sıra)
     dersler-canli-ben  canlı yarışta çocuğun kodu, rastgele kimliği ve adı
     dersler-rozet    rozetler ve onlar için sayılanlar (okunan hikâyeler, yarışlar, haftalar)
     dersler-odev     ödevler: ezberledim, bulunan tecvid kelimeleri, test puanı, namaz çizelgesi, görevler
     dersler-gonderildi  sınıf tablosuna en son gönderilen yıldız, ödev ve rozet sayıları (tekrar göndermemek için)
     dersler-grup     seçilen yaş grubu (7-9, 10-15)
     dersler-elifba   Elif-Ba ilerlemesi: { yaz: { harf: yıldız }, dinle: { harf: doğru tanıma }, kulak, hareke }
     dersler-ezber    ezber karnesi: "Ezberledim", "Namazda okudum", haftanın tekrarı, son görülen hoca onayları
   ============================================================ */

window.DERS = {
  haftalar: {},
  sira: [],
  haftaEkle: function (h) { this.haftalar[h.id] = h; },
  liste: function (l) { this.sira = l; },
  // Yaş grupları (haftalar/liste.js): her grubun kendi haftaları; sira bütün grupların haftaları
  grup: [],
  gruplar: function (l) {
    var self = this; this.grup = l; this.sira = [];
    l.forEach(function (g) { (g.haftalar || []).forEach(function (id) { self.sira.push(id); }); });
  },
  tecvid: null,
  tecvidEkle: function (t) { this.tecvid = t; },
  ezberPlan: null,
  ezberPlani: function (p) { this.ezberPlan = p; },
  elifba: null,
  elifbaEkle: function (e) { this.elifba = e; },
  elifbaDers: {},
  elifbaDersEkle: function (d) { this.elifbaDers[d.id] = d; },
};

(function () {
  var D = window.DERS;
  var ust = document.getElementById('ust');
  var govde = document.getElementById('govde');
  var kalemKutu = document.getElementById('kalem');
  var hatalar = [];
  var acik = null;        // açık konu: { hafta, konu }
  var temizlik = [];      // sayfa değişince durdurulacak sayaçlar
  var azHareket = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  // =========================================================
  // Yardımcılar
  // =========================================================
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function nl(x) { return typeof x === 'string' ? x : (x && x.nl) || ''; }
  function tr(x) { return typeof x === 'string' ? '' : (x && x.tr) || ''; }
  // Hollandaca satır, altında Türkçesi
  function iki(x, etiket) {
    etiket = etiket || 'p';
    return '<' + etiket + '>' + nl(x) + '</' + etiket + '>' + (tr(x) ? '<' + etiket + ' class="tr" lang="tr">' + tr(x) + '</' + etiket + '>' : '');
  }
  function ikiSatir(x) { return nl(x) + (tr(x) ? '<small class="tr" lang="tr">' + tr(x) + '</small>' : ''); }
  function karistir(l) {
    var a = l.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function oku(anahtar, yoksa) { try { return JSON.parse(localStorage.getItem(anahtar) || 'null') || yoksa; } catch (e) { return yoksa; } }
  function yaz(anahtar, deger) { try { localStorage.setItem(anahtar, JSON.stringify(deger)); } catch (e) {} }

  // ---------- İşaretlenebilir metin ----------
  // Her kelime ayrı bir parçadır; kalem açıkken dokununca renklenir.
  // Metnin kısa bir özeti (data-ik) işaretin hangi cümleye ait olduğunu tutar.
  function ozetle(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
  function kw(metin) {
    metin = String(metin || '').trim();
    if (!metin) return '';
    var kelimeler = metin.split(/\s+/);
    // Boşluk kelimenin içinde kalır; böylece yan yana işaretli kelimeler kesintisiz boyanır.
    return '<span class="ik" data-ik="' + ozetle(metin) + '">' + kelimeler.map(function (k, i) {
      return '<span class="kw" data-i="' + i + '">' + esc(k) + (i < kelimeler.length - 1 ? ' ' : '') + '</span>';
    }).join('') + '</span>';
  }
  function ikiI(x) { return '<p>' + kw(nl(x)) + '</p>' + (tr(x) ? '<p class="tr" lang="tr">' + kw(tr(x)) + '</p>' : ''); }

  // ---------- Yıldızlar: sadece bu cihazda saklanır ----------
  var yildizlar = oku('dersler-yildiz', {});
  function yildizVer(hafta, anahtar, adet) {
    var k = hafta + ':' + anahtar;
    if ((yildizlar[k] || 0) < adet) { yildizlar[k] = adet; yaz('dersler-yildiz', yildizlar); }
    rozetOlay('yildiz');            // oyun bitti: rozetlere bak
  }
  function haftaYildizi(h) {
    var kazanilan = 0, toplam = 0;
    h.konular.forEach(function (k) {
      k.bloklar.forEach(function (b, bi) {
        if (['quiz', 'ezber', 'medd', 'sirala'].indexOf(b.tur) === -1) return;
        toplam += 3;
        kazanilan += yildizlar[h.id + ':' + k.id + ':' + bi] || 0;
      });
    });
    return { kazanilan: kazanilan, toplam: toplam };
  }
  function yildizCiz(n, toplam) {
    var s = '';
    for (var i = 0; i < (toplam || 3); i++) s += '<span class="yildiz' + (i < n ? ' dolu' : '') + '" aria-hidden="true">★</span>';
    return '<span class="yildizlar" aria-label="' + n + ' / ' + (toplam || 3) + ' ster">' + s + '</span>';
  }
  // Ana sayfada yıldızlar tek tek çizilmez (15 yıldız telefona sığmaz), sayı olarak gösterilir.
  function yildizSayac(n, toplam) {
    return '<span class="yildiz-sayac" aria-label="' + n + ' / ' + toplam + ' ster"><span class="yildiz' + (n > 0 ? ' dolu' : '') +
      '" aria-hidden="true">★</span><b>' + n + '</b> / ' + toplam + '</span>';
  }
  function puandanYildiz(dogru, toplam) {
    var oran = dogru / toplam;
    return oran === 1 ? 3 : oran >= 0.7 ? 2 : oran >= 0.4 ? 1 : 0;
  }

  // ---------- Arapça kelime: ( ) med mavi, [ ] hemze kırmızı, { } sükûn mor ----------
  var ISARET = { '(': 'med', ')': 'med', '[': 'hemze', ']': 'hemze', '{': 'sukun', '}': 'sukun' };
  var ZWJ = '‍';
  var HAREKE = /[ً-ٰٟۖ-ۭ]/g;
  var BAGLANAN = 'بتثجحخسشصضطظعغفقكلمنهيئى';
  function harfler(m) { return m.replace(HAREKE, '').replace(/‍/g, ''); }
  function ileri(m) { var h = harfler(m); return BAGLANAN.indexOf(h.charAt(h.length - 1)) !== -1; }
  function geri(m) { var i = harfler(m).charAt(0); return i !== '' && i !== 'ء'; }
  function kelimeCoz(yazi) {
    return yazi.trim().split(/\s+/).map(function (soz) {
      var p = [], metin = '', acikIsaret = null;
      Array.from(soz).forEach(function (c) {
        var r = ISARET[c];
        if (!r) { metin += c; return; }
        if (acikIsaret === null) { if (metin) p.push({ y: metin, r: '' }); metin = ''; acikIsaret = r; }
        else { p.push({ y: metin, r: r }); metin = ''; acikIsaret = null; }
      });
      if (metin) p.push({ y: metin, r: '' });
      return p;
    });
  }
  // renkli: false = düz; 'med' = sadece med harfi mavi (cevaptan önce: nereye bakacağını gösterir,
  // cevabı vermez); true = hepsi renkli, kutulu (cevaptan sonra).
  function kelimeCiz(yazi, renkli, kopru) {
    var html = '', tam = renkli === true;
    kelimeCoz(yazi).forEach(function (parcalar, si) {
      if (si > 0) html += '<span class="ara" aria-hidden="true"><span class="kopru"></span></span>';
      var ic = '';
      if (!renkli) ic = esc(parcalar.map(function (p) { return p.y; }).join(''));
      else parcalar.forEach(function (p, i) {
        var t = p.y;
        if (i > 0 && ileri(parcalar[i - 1].y) && geri(p.y)) t = ZWJ + t;
        if (i < parcalar.length - 1 && ileri(p.y) && geri(parcalar[i + 1].y)) t = t + ZWJ;
        ic += p.r && (tam || p.r === 'med') ? '<span class="' + p.r + '">' + esc(t) + '</span>' : esc(t);
      });
      html += '<span class="kutu">' + ic + '</span>';
    });
    return '<div class="kelime' + (tam ? ' kutulu' : '') + (tam && kopru ? ' koprulu' : '') + '" lang="ar">' + html + '</div>';
  }

  // =========================================================
  // Bloklar
  // =========================================================
  var BLOK = {};

  BLOK.ozet = function (b) {
    return '<section class="blok ozet">' + (b.baslik ? '<h3>' + ikiSatir(b.baslik) + '</h3>' : '') +
      '<ul class="maddeler">' + b.maddeler.map(function (m) {
        return '<li><span class="simge" aria-hidden="true">' + esc(m.simge || '•') + '</span><div>' + ikiI(m) +
          (m.kaynak ? '<p class="kaynak">' + esc(m.kaynak) + '</p>' : '') + '</div></li>';
      }).join('') + '</ul></section>';
  };

  function anlamKutu(an) {
    return '<div class="anlam-kutu"><h4>' + ikiSatir(an.baslik) + '</h4><ul>' +
      an.eslesmeler.map(function (e) { return '<li><b>' + nl(e[0]) + '</b> = ' + nl(e[1]) + '<small class="tr" lang="tr">' + tr(e[0]) + ' = ' + tr(e[1]) + '</small></li>'; }).join('') +
      '</ul>' + (an.soru ? '<div class="dusun">' + iki(an.soru) + '</div>' : '') + '</div>';
  }

  BLOK.hikaye = function (b) {
    return '<section class="blok hikaye"><h3>' + ikiSatir(b.baslik) + '</h3>' +
      '<ol class="adimlar">' + b.adimlar.map(function (a) { return '<li><div>' + ikiI(a) + '</div></li>'; }).join('') + '</ol>' +
      (b.anlam ? anlamKutu(b.anlam) : '') + '</section>';
  };

  // ---------- Sohbet: adım adım açılan hikâye ----------
  // Her adım bir baloncuktur. Adımda "cevaplar" varsa çocuk bir cevap seçer,
  // "ters: true" ters köşe baloncuğudur, "ders: true" hikâyeden çıkan sonuçtur.
  BLOK.sohbet = function (b, yer) {
    return '<section class="blok sohbet" data-sohbet="' + yer.bi + '"><h3><span class="simge" aria-hidden="true">' + esc(b.simge || '💬') + '</span><span>' + ikiSatir(b.baslik) + '</span></h3>' +
      '<div class="balonlar" aria-live="polite"></div><div class="sohbet-alt"></div></section>';
  };
  function sohbetKur(kok, b, yer) {
    var balonlar = kok.querySelector('.balonlar'), alt = kok.querySelector('.sohbet-alt'), i = 0;
    function ekle(html, sinif) {
      var d = document.createElement('div');
      d.className = 'balon' + (sinif ? ' ' + sinif : '');
      d.innerHTML = html;
      balonlar.appendChild(d);
      isaretleriUygula(d);
    }
    function gorunsun() { alt.scrollIntoView({ block: 'nearest', behavior: azHareket ? 'auto' : 'smooth' }); }
    function odak() { var d = alt.querySelector('button'); if (d) d.focus({ preventScroll: true }); }
    function adim() {
      var a = b.adimlar[i++];
      ekle((a.ters ? '<b class="etiket">Plottwist!<span class="tr" lang="tr"> · Ters köşe!</span></b>' : '') + ikiI(a) +
        (a.kaynak ? '<p class="kaynak">' + esc(a.kaynak) + '</p>' : ''), a.ters ? 'ters' : a.ders ? 'ders' : '');
      if (!a.cevaplar) { devam(); return; }
      alt.innerHTML = '<p class="sayac">Wat denk jij?<span class="tr" lang="tr"> · Sen ne dersin?</span></p><div class="cevaplar">' +
        a.cevaplar.map(function (c, ci) { return '<button type="button" class="cevap" data-c="' + ci + '">' + ikiSatir(c) + '</button>'; }).join('') + '</div>';
      alt.querySelectorAll('.cevap').forEach(function (d) {
        d.addEventListener('click', function () {
          var c = a.cevaplar[Number(d.dataset.c)];
          ekle(iki(c), 'ben');
          if (c.tepki) ekle(ikiI(c.tepki));
          devam(); gorunsun(); odak();
        });
      });
    }
    function devam() {
      if (i >= b.adimlar.length) {
        alt.innerHTML = (b.anlam ? anlamKutu(b.anlam) : '') + '<button type="button" class="dugme bastan">Opnieuw lezen<small>Baştan oku</small></button>';
        if (yer) rozetOlay('sohbet', yer.hafta + ':' + yer.konu + ':' + yer.bi);
        alt.querySelector('.bastan').addEventListener('click', function () { basla(); kok.scrollIntoView({ block: 'start', behavior: azHareket ? 'auto' : 'smooth' }); odak(); });
        return;
      }
      alt.innerHTML = '<button type="button" class="dugme ana">' + (b.adimlar[i].ters ? 'En toen?<small>Peki sonra?</small>' : 'Verder<small>Devam</small>') + '</button>';
      alt.querySelector('button').addEventListener('click', function () { adim(); gorunsun(); odak(); });
    }
    function basla() { balonlar.innerHTML = ''; i = 0; adim(); }
    basla();
  }

  BLOK.kartlar = function (b) {
    return '<section class="blok"><h3>' + ikiSatir(b.baslik || { nl: 'Draai de kaartjes om', tr: 'Kartları çevir' }) + '</h3>' +
      '<div class="kartlar">' + b.kartlar.map(function (k) {
        return '<button type="button" class="kart" aria-pressed="false"><span class="on">' + ikiSatir(k.on) + '</span>' +
          '<span class="arka" hidden>' + ikiSatir(k.arka) + '</span><span class="cevir" aria-hidden="true">↻</span></button>';
      }).join('') + '</div></section>';
  };
  function kartlariBagla(kok) {
    kok.querySelectorAll('.kart').forEach(function (k) {
      k.addEventListener('click', function () {
        var acikMi = k.getAttribute('aria-pressed') === 'true';
        k.setAttribute('aria-pressed', String(!acikMi));
        k.querySelector('.on').hidden = !acikMi;
        k.querySelector('.arka').hidden = acikMi;
      });
    });
  }

  // ---------- Quiz ----------
  BLOK.quiz = function (b, yer) {
    return '<section class="blok oyun" data-quiz="' + yer.bi + '"><h3>' + ikiSatir(b.baslik || { nl: 'Mini-quiz', tr: 'Mini quiz' }) + '</h3><div class="oyun-ic"></div></section>';
  };
  // Soruda alıntılanan âyet ya da kelime: Latin okunuş değil, Arapçası gösterilir (soru.ar)
  function soruAr(ar) { return ar ? '<p class="ar soru-ar" lang="ar">' + esc(ar) + '</p>' : ''; }
  // Seçenek Arapça bir kelime olabilir: { ar: '...' }
  function secenekYazi(x) { return x && x.ar ? '<span class="ar secenek-ar" lang="ar">' + esc(x.ar) + '</span>' : ikiSatir(x); }
  // Havuzdan her seferinde "goster" kadar soru gelir (varsayılan 6). Cevaplanan soruya "Geri" ile dönülür:
  // seçilen cevap ve açıklama görünür ama değiştirilemez (yıldızlar adil kalsın).
  var QUIZ_ADET = 6;
  // Şıkların başındaki harf: A, B, C, D (derste "B dedim" demek kolay olsun)
  function harfEtiketi(j) { return '<b class="sik-harf" aria-hidden="true">' + 'ABCDEFGH'.charAt(j) + '</b>'; }
  function quizKur(kok, b, yer) {
    var ic = kok.querySelector('.oyun-ic'), sorular, cevaplar;
    function goster(i) {
      kelimeSusur();
      var s = sorular[i], c = cevaplar[i], cevapli = c !== undefined, son = i + 1 === sorular.length;
      ic.innerHTML = '<p class="sayac">Vraag ' + (i + 1) + ' van ' + sorular.length + '<span class="tr" lang="tr"> · Soru ' + (i + 1) + ' / ' + sorular.length + '</span></p>' +
        '<div class="soru">' + soruAr(s.ar) + iki(s.soru) + '</div><div class="secenekler">' +
        s.karisik.map(function (x, j) {
          var sinif = !cevapli ? '' : x.dogru ? ' dogru' : j === c ? ' yanlis' : '';
          return '<button type="button" class="secenek' + sinif + '" data-j="' + j + '" data-d="' + (x.dogru ? 1 : 0) + '"' + (cevapli ? ' disabled' : '') + '>' + harfEtiketi(j) + '<span class="sik-yazi">' + secenekYazi(x.x) + '</span></button>';
        }).join('') + '</div>' +
        '<div class="sonuc" role="status">' + (cevapli ? '<div class="geri-bildirim ' + (s.karisik[c].dogru ? 'dogru' : 'yanlis') + '"><b>' + (s.karisik[c].dogru ? 'Goed! · Doğru!' : 'Bijna! · Neredeyse!') + '</b>' +
          (s.aciklama ? iki(s.aciklama) : '') + '</div>' : '') + '</div>' +
        '<div class="quiz-gezinti">' + (i > 0 ? '<button type="button" class="dugme quiz-geri">‹ Terug<small>Geri</small></button>' : '') +
        (cevapli ? '<button type="button" class="dugme ana sonraki">' + (son ? 'Uitslag<small>Sonuç</small>' : 'Volgende ›<small>Sonraki</small>') + '</button>' : '') + '</div>';
      var gd = ic.querySelector('.quiz-geri'), sn = ic.querySelector('.sonraki');
      if (gd) gd.addEventListener('click', function () { goster(i - 1); });
      if (sn) sn.addEventListener('click', function () { if (son) bitis(); else goster(i + 1); });
      ic.querySelectorAll('.secenek:not([disabled])').forEach(function (d) {
        d.addEventListener('click', function () {
          cevaplar[i] = Number(d.dataset.j);
          if (window.SES) SES.cal(s.karisik[cevaplar[i]].dogru ? 'dogru' : 'yanlis');
          goster(i);
          var y = ic.querySelector('.sonraki'); if (y) y.focus({ preventScroll: true });
        });
      });
    }
    function bitis() {
      var dogru = sorular.filter(function (s, i) { return s.karisik[cevaplar[i]].dogru; }).length;
      var y = puandanYildiz(dogru, sorular.length);
      yildizVer(yer.hafta, yer.konu + ':' + yer.bi, y);
      if (window.SES) SES.cal(y === 3 ? 'rekor' : 'bitis');
      ic.innerHTML = '<div class="bitis"><div class="puan">' + dogru + ' / ' + sorular.length + '</div>' + yildizCiz(y) +
        '<p>' + (y === 3 ? 'Alles goed! · <span class="tr" lang="tr">Hepsi doğru!</span>' : y >= 1 ? 'Goed bezig! · <span class="tr" lang="tr">Güzel gidiyorsun!</span>' : 'Lees het nog eens en probeer opnieuw. · <span class="tr" lang="tr">Bir daha oku ve tekrar dene.</span>') + '</p>' +
        '<div class="quiz-gezinti"><button type="button" class="dugme quiz-geri">‹ Antwoorden bekijken<small>Cevaplara bak</small></button>' +
        '<button type="button" class="dugme ana tekrar">Opnieuw<small>Tekrar</small></button></div></div>';
      ic.querySelector('.quiz-geri').addEventListener('click', function () { goster(sorular.length - 1); });
      ic.querySelector('.tekrar').addEventListener('click', basla);
      if (yer.bitince) yer.bitince(dogru, sorular.length);
    }
    function basla() {
      sorular = karistir(b.sorular).slice(0, b.goster || QUIZ_ADET).map(function (s) {
        return { soru: s.soru, ar: s.ar, aciklama: s.aciklama, karisik: karistir(s.secenekler.map(function (x, i) { return { x: x, dogru: i === s.dogru }; })) };
      });
      cevaplar = [];
      goster(0);
    }
    basla();
  }

  // ---------- Ezber: âyetler + sıraya dizme ----------
  BLOK.ezber = function (b, yer) {
    return '<section class="blok ezber"><h3>' + ikiSatir(b.baslik) + '</h3>' + yardimciCiz(b.ayetler) +
      '<ol class="ayetler">' + b.ayetler.map(function (a) {
        return '<li><p class="ar ayet" lang="ar">' + kw(a.ar) + '</p>' + ayetSesi(a) + ikiI(a) + '</li>';
      }).join('') + '</ol></section>' +
      '<section class="blok oyun" data-ezber="' + yer.bi + '"><h3>Zet de âyets in de goede volgorde<small class="tr" lang="tr">Âyetleri doğru sıraya diz</small></h3><div class="oyun-ic"></div></section>';
  };
  function ezberKur(kok, b, yer) {
    var ic = kok.querySelector('.oyun-ic'), sira, hata;
    function basla() {
      sira = 0; hata = 0;
      var karisik = karistir(b.ayetler.map(function (a, i) { return { a: a, i: i }; }));
      ic.innerHTML = '<p class="sayac">Tik op de âyet die nu komt. <span class="tr" lang="tr">Sıradaki âyete dokun.</span></p>' +
        '<ol class="dizilen"></ol><div class="ayet-secenekler">' +
        karisik.map(function (k) { return '<button type="button" class="ayet-dugme ar" lang="ar" data-i="' + k.i + '">' + esc(k.a.ar) + '</button>'; }).join('') +
        '</div><div class="sonuc" role="status"></div>';
      ic.querySelectorAll('.ayet-dugme').forEach(function (d) {
        d.addEventListener('click', function () {
          if (Number(d.dataset.i) === sira) {
            var li = document.createElement('li');
            li.innerHTML = '<span class="ar" lang="ar">' + esc(b.ayetler[sira].ar) + '</span>';
            ic.querySelector('.dizilen').appendChild(li);
            d.remove(); sira++;
            if (sira === b.ayetler.length) bitis(); else if (window.SES) SES.cal('adim');
          } else {
            hata++;
            if (window.SES) SES.cal('yanlis');
            d.classList.add('yanlis');
            setTimeout(function () { d.classList.remove('yanlis'); }, 500);
          }
        });
      });
    }
    function bitis() {
      var y = hata === 0 ? 3 : hata <= 2 ? 2 : 1;
      yildizVer(yer.hafta, yer.konu + ':' + yer.bi, y);
      if (window.SES) SES.cal(y === 3 ? 'rekor' : 'bitis');
      ic.querySelector('.ayet-secenekler').remove();
      ic.querySelector('.sonuc').innerHTML = '<div class="bitis">' + yildizCiz(y) + '<p>' +
        (hata === 0 ? 'Zonder fout! · <span class="tr" lang="tr">Hatasız!</span>' : hata + ' keer mis. · <span class="tr" lang="tr">' + hata + ' yanlış.</span>') +
        '</p><button type="button" class="dugme ana tekrar">Opnieuw<small>Tekrar</small></button></div>';
      ic.querySelector('.tekrar').addEventListener('click', basla);
    }
    basla();
  }

  // ---------- Sırala: adımları doğru sıraya dizme (abdest, namaz gibi) ----------
  BLOK.sirala = function (b, yer) {
    return '<section class="blok oyun" data-sirala="' + yer.bi + '"><h3>' + ikiSatir(b.baslik) + '</h3>' +
      (b.aciklama ? '<div class="sirala-not">' + iki(b.aciklama) + '</div>' : '') + '<div class="oyun-ic"></div></section>';
  };
  function siralaKur(kok, b, yer) {
    var ic = kok.querySelector('.oyun-ic'), sira, hata;
    function basla() {
      sira = 0; hata = 0;
      var karisik = karistir(b.adimlar.map(function (a, i) { return { a: a, i: i }; }));
      ic.innerHTML = '<p class="sayac">Tik op de stap die nu komt. <span class="tr" lang="tr">Sıradaki adıma dokun.</span></p>' +
        '<ol class="dizilen metinli"></ol><div class="adim-secenekler">' +
        karisik.map(function (k) { return '<button type="button" class="adim-dugme" data-i="' + k.i + '">' + (k.a.simge ? '<span class="simge" aria-hidden="true">' + esc(k.a.simge) + '</span>' : '') + '<span>' + ikiSatir(k.a) + '</span></button>'; }).join('') +
        '</div><div class="sonuc" role="status"></div>';
      ic.querySelectorAll('.adim-dugme').forEach(function (d) {
        d.addEventListener('click', function () {
          if (Number(d.dataset.i) === sira) {
            var li = document.createElement('li');
            li.innerHTML = ikiSatir(b.adimlar[sira]);
            ic.querySelector('.dizilen').appendChild(li);
            d.remove(); sira++;
            if (sira === b.adimlar.length) bitis(); else if (window.SES) SES.cal('adim');
          } else {
            hata++;
            if (window.SES) SES.cal('yanlis');
            d.classList.add('yanlis');
            setTimeout(function () { d.classList.remove('yanlis'); }, 500);
          }
        });
      });
    }
    function bitis() {
      var y = hata === 0 ? 3 : hata <= 2 ? 2 : 1;
      yildizVer(yer.hafta, yer.konu + ':' + yer.bi, y);
      if (window.SES) SES.cal(y === 3 ? 'rekor' : 'bitis');
      ic.querySelector('.adim-secenekler').remove();
      ic.querySelector('.sonuc').innerHTML = '<div class="bitis">' + yildizCiz(y) + '<p>' +
        (hata === 0 ? 'Zonder fout! · <span class="tr" lang="tr">Hatasız!</span>' : hata + ' keer mis. · <span class="tr" lang="tr">' + hata + ' yanlış.</span>') +
        '</p><button type="button" class="dugme ana tekrar">Opnieuw<small>Tekrar</small></button></div>';
      ic.querySelector('.tekrar').addEventListener('click', basla);
    }
    basla();
  }

  // ---------- Kalk-otur: doğru mu yanlış mı (sınıfta hareketli tur) ----------
  // Ekranda bir cümle çıkar. Sınıfta: doğru diyen ayağa kalkar, yanlış diyen oturur; hoca çoğunluğun
  // cevabına dokunur. Evde çocuk kendisi seçer. Veri: { tur: 'kalkotur', baslik, cumleler: [{ nl, tr, dogru: true|false, aciklama }] }
  BLOK.kalkotur = function (b, yer) {
    return '<section class="blok oyun kalkotur" data-kalkotur="' + yer.bi + '"><h3>' + ikiSatir(b.baslik || { nl: 'Opstaan of zitten?', tr: 'Kalk mı otur mu?' }) + '</h3>' +
      '<p class="ko-not">Klopt het? Sta op. Klopt het niet? Blijf zitten.<span class="tr" lang="tr">Doğruysa ayağa kalk, yanlışsa otur.</span></p><div class="oyun-ic"></div></section>';
  };
  function kalkoturKur(kok, b, yer) {
    var ic = kok.querySelector('.oyun-ic'), liste, i, dogru;
    function basla() { liste = karistir(b.cumleler.slice()); i = 0; dogru = 0; goster(); }
    function goster() {
      var c = liste[i];
      ic.innerHTML = '<p class="sayac">' + (i + 1) + ' / ' + liste.length + '</p>' +
        '<p class="ko-cumle">' + esc(c.nl) + '<span class="tr" lang="tr">' + esc(c.tr) + '</span></p>' +
        '<div class="ko-dugmeler"><button type="button" class="ko-dugme kalk" data-c="1"><span class="ko-simge" aria-hidden="true">🧍</span>Klopt · sta op<small>Doğru · ayağa kalk</small></button>' +
        '<button type="button" class="ko-dugme otur" data-c="0"><span class="ko-simge" aria-hidden="true">🪑</span>Klopt niet · zit<small>Yanlış · otur</small></button></div>' +
        '<div class="sonuc" role="status"></div>';
      ic.querySelectorAll('.ko-dugme').forEach(function (d) {
        d.addEventListener('click', function () {
          var secim = d.dataset.c === '1', iyi = secim === !!c.dogru;
          if (iyi) dogru++;
          if (window.SES) SES.cal(iyi ? 'dogru' : 'yanlis');
          ic.querySelectorAll('.ko-dugme').forEach(function (x) { x.disabled = true; if ((x.dataset.c === '1') === !!c.dogru) x.classList.add('dogru'); else if (x === d) x.classList.add('yanlis'); });
          ic.querySelector('.sonuc').innerHTML = '<p class="ko-cevap ' + (c.dogru ? 'evet' : 'hayir') + '">' + (c.dogru ? '✅ Het klopt! · <span lang="tr">Doğru!</span>' : '❌ Het klopt niet · <span lang="tr">Yanlış</span>') + '</p>' +
            (c.aciklama ? '<p class="ko-aciklama">' + iki(c.aciklama) + '</p>' : '') +
            '<button type="button" class="dugme ana sonraki">' + (i + 1 < liste.length ? 'Volgende<small>Sonraki</small>' : 'Klaar<small>Bitti</small>') + '</button>';
          ic.querySelector('.sonraki').addEventListener('click', function () { i++; if (i < liste.length) goster(); else bitis(); });
        });
      });
    }
    function bitis() {
      var y = dogru === liste.length ? 3 : dogru >= liste.length * 0.7 ? 2 : 1;
      yildizVer(yer.hafta, yer.konu + ':' + yer.bi, y);
      if (window.SES) SES.cal(y === 3 ? 'rekor' : 'bitis');
      ic.innerHTML = '<div class="bitis">' + yildizCiz(y) + '<p>' + dogru + ' / ' + liste.length + '</p><button type="button" class="dugme ana tekrar">Opnieuw<small>Tekrar</small></button></div>';
      ic.querySelector('.tekrar').addEventListener('click', basla);
    }
    basla();
  }

  // ---------- Medd oyunu ----------
  var MEDD = {
    elif: { ad: 'Elif', ipucu: { nl: 'Na üstün', tr: 'Üstünden sonra' }, neden: { nl: 'De letter ervoor heeft een üstün: de elif maakt een lange “â”. Medd-i Tabiî, 2 tellen.', tr: 'Önceki harf üstünlü: elif uzun bir “â” sesi verir. Medd-i Tabiî, 2 hareke.' } },
    vav: { ad: 'Vav', ipucu: { nl: 'Na ötre', tr: 'Ötreden sonra' }, neden: { nl: 'De letter ervoor heeft een ötre: de vav maakt een lange “û”. Medd-i Tabiî, 2 tellen.', tr: 'Önceki harf ötreli: vav uzun bir “û” sesi verir. Medd-i Tabiî, 2 hareke.' } },
    ye: { ad: 'Ye', ipucu: { nl: 'Na esre', tr: 'Esreden sonra' }, neden: { nl: 'De letter ervoor heeft een esre: de ye maakt een lange “î”. Medd-i Tabiî, 2 tellen.', tr: 'Önceki harf esreli: ye uzun bir “î” sesi verir. Medd-i Tabiî, 2 hareke.' } },
    tabii: { ad: 'Tabiî', ipucu: { nl: 'Geen hemze', tr: 'Hemze yok' }, neden: { nl: 'Na de med-letter komt geen hemze: Medd-i Tabiî, 2 tellen.', tr: 'Med harfinden sonra hemze yok: Medd-i Tabiî, 2 hareke.' } },
    muttasil: { ad: 'Muttasıl', ipucu: { nl: 'Eén hokje', tr: 'Tek kutu' }, neden: { nl: 'Med-letter en hemze in hetzelfde woord: Muttasıl, 4 tellen.', tr: 'Med harfi ile hemze aynı kelimede: Muttasıl, 4 hareke.' } },
    munfasil: { ad: 'Munfasıl', ipucu: { nl: 'Twee hokjes', tr: 'İki kutu' }, neden: { nl: 'Med-letter aan het einde, hemze in het volgende woord: Munfasıl, 4 tellen.', tr: 'Med harfi kelime sonunda, hemze sonraki kelimede: Munfasıl, 4 hareke.' }, kopru: true },
    ariz: { ad: 'Ârız', ipucu: { nl: 'Stoppen aan het eind', tr: 'Durakta (vakıf)' }, neden: { nl: 'Na de med-letter komt de laatste letter. Stop je daar, dan wordt die letter sakin: Medd-i ‘Ârız. Je mag 2, 4 of 6 tellen rekken; in de les rekken we 4. Lees je door zonder te stoppen, dan is het een gewone Tabiî.', tr: 'Med harfinden sonra son harf gelir. Orada durunca o harf sakin olur: Medd-i Ârız. 2, 4 ya da 6 hareke uzatılabilir; derste 4 hareke uzatıyoruz. Durmadan devam edersen normal tabiî med gibi okunur.' } },
    lazim: { ad: 'Lâzım', ipucu: { nl: 'Şedde of sukûn', tr: 'Şedde ya da sükûn' }, neden: { nl: 'Na de med-letter komt een şedde of sukûn: Lâzım, je rekt 4 elif lang.', tr: 'Med harfinden sonra şedde ya da sükûn: Lâzım, 4 elif miktarı uzatılır.' } },
    lin: { ad: 'Lîn', ipucu: { nl: 'Zachte letter + stop', tr: 'Lîn harfi + durak' }, neden: { nl: 'Een sakin vav of ye na een üstün is een zachte letter (lîn). Stop je op de letter erna, dan wordt die sakin: Medd-i Lîn. Je mag 2, 4 of 6 tellen rekken. Lees je door zonder te stoppen, dan rek je niet.', tr: 'Üstünden sonra gelen sakin vav ya da ye lîn harfidir. Ondan sonraki harfte durunca o harf sakin olur: Medd-i Lîn. 2, 4 ya da 6 hareke uzatılabilir. Durmadan devam edersen uzatılmaz.' } },
    // İdgâm-ı maal gunne (14. hafta): tenvin ya da sakin nun, sonraki kelimenin başındaki ي ن م و harfine katılır, genizden okunur
    maalgunne: { ad: 'Maal Gunne', ipucu: { nl: 'Samensmelten met neusklank', tr: 'Katılır, genizden' }, neden: { nl: 'Tenvin of nun met sukûn, en het volgende woord begint met ي ن م of و: de nun smelt samen met die letter, met een neusklank (gunne). İdgâm-ı Maal Gunne.', tr: 'Tenvin ya da sakin nun; sonraki kelime ي ن م و harflerinden biriyle başlıyor: nun o harfe katılır, genizden okunur. İdgâm-ı Maal Gunne.' } },
    idgamyok: { ad: 'Geen · Yok', ipucu: { nl: 'Geen idgâm', tr: 'İdgâm yok' }, neden: { nl: 'Na de tenvin of nun komt geen ي ن م و: je spreekt de nun duidelijk uit. Geen idgâm.', tr: 'Tenvin ya da sakin nundan sonra ي ن م و gelmiyor: nun açıkça okunur. İdgâm yok.' } },
    // Kalkale (13. hafta): kalkale harfleri ق ط ب ج د sakin olunca sarsılarak okunur
    sugra: { ad: 'Suğrâ', ipucu: { nl: 'Sukûn midden in', tr: 'Ortada sakin' }, neden: { nl: 'Een kalkale-letter (ق ط ب ج د) met sukûn midden in het woord of terwijl je doorleest: Kalkale-i Suğrâ. Hij stuitert licht.', tr: 'Kalkale harfi (ق ط ب ج د) kelimenin ortasında ya da okumaya devam ederken sakin: Kalkale-i Suğrâ. Hafifçe sarsılır.' } },
    kubra: { ad: 'Kübrâ', ipucu: { nl: 'Stoppen erop', tr: 'Üstünde durunca' }, neden: { nl: 'De kalkale-letter staat aan het eind en je stopt erop: hij wordt sakin en stuitert sterker. Kalkale-i Kübrâ. Met şedde is het nog sterker.', tr: 'Kalkale harfi sonda ve üstünde duruyorsun: sakin olur, daha kuvvetli sarsılır. Kalkale-i Kübrâ. Şeddeliyse daha da kuvvetli.' } },
    yok: { ad: 'Geen · Yok', ipucu: { nl: 'Geen kalkale', tr: 'Kalkale yok' }, neden: { nl: 'De letter met sukûn is geen kalkale-letter (ق ط ب ج د): geen kalkale.', tr: 'Sakin olan harf kalkale harfi (ق ط ب ج د) değil: kalkale yok.' } },
  };
  function meddDugmeleri(secenekler) {
    return '<div class="secenekler uc">' + secenekler.map(function (t) {
      return '<button type="button" class="secenek" data-t="' + t + '">' + MEDD[t].ad + '<small>' + nl(MEDD[t].ipucu) + ' · ' + tr(MEDD[t].ipucu) + '</small></button>';
    }).join('') + '</div>';
  }
  function meddAciklama(k) {
    return iki(MEDD[k.tur].neden) + '<p class="anlam">Betekenis: ' + esc(k.nl) + '<span class="tr" lang="tr"> · Anlamı: ' + esc(k.tr) + '</span></p>';
  }
  BLOK.medd = function (b, yer) {
    return '<section class="blok oyun" data-medd="' + yer.bi + '"><h3>' + ikiSatir(b.baslik) + '</h3><div class="oyun-ic"></div></section>';
  };
  function meddKur(kok, b, yer) {
    var ic = kok.querySelector('.oyun-ic'), liste, sira, dogru;
    function soru() {
      kelimeSusur();
      var k = liste[sira], ses = sesAdi(k.yazi);     // ses varsa kelimeye dokununca okunur (Quran.com kelime kaydı ya da Husarî)
      ic.innerHTML = '<p class="sayac">Woord ' + (sira + 1) + ' van ' + liste.length + '<span class="tr" lang="tr"> · Kelime ' + (sira + 1) + ' / ' + liste.length + '</span></p>' +
        '<div class="medd-kelime">' + (ses ? '<button type="button" class="kelime-yer kelime-ses" data-ses="' + esc(ses) + '" aria-label="' + esc(k.okunus || '') + ' · Luister · Dinle">' : '<div class="kelime-yer">') +
          kelimeCiz(k.yazi, 'med') + (ses ? '</button>' : '</div>') +
          '<p class="kaynak">' + esc(k.kaynak) + (ses ? ' <span class="kelime-ses-ipucu" aria-hidden="true">' + DINLE_SVG + '</span>' : '') + '</p></div>' +
        meddDugmeleri(b.secenekler) + '<div class="sonuc" role="status"></div>';
      ic.querySelectorAll('.secenek').forEach(function (d) {
        d.addEventListener('click', function () {
          var iyi = d.dataset.t === k.tur;
          if (iyi) dogru++;
          if (window.SES) SES.cal(iyi ? 'dogru' : 'yanlis');
          ic.querySelectorAll('.secenek').forEach(function (x) { x.disabled = true; if (x.dataset.t === k.tur) x.classList.add('dogru'); else if (x === d) x.classList.add('yanlis'); });
          ic.querySelector('.kelime-yer').innerHTML = kelimeCiz(k.yazi, true, MEDD[k.tur].kopru);
          ic.querySelector('.sonuc').innerHTML = '<div class="geri-bildirim ' + (iyi ? 'dogru' : 'yanlis') + '"><b>' + (iyi ? 'Goed! · Doğru!' : 'Bijna! · Neredeyse!') + '</b>' +
            meddAciklama(k) + dinleDugmesi(k.yazi) + '</div>' +
            '<button type="button" class="dugme ana sonraki">' + (sira + 1 < liste.length ? 'Volgende<small>Sonraki</small>' : 'Uitslag<small>Sonuç</small>') + '</button>';
          var sn = ic.querySelector('.sonraki');
          sn.addEventListener('click', function () { sira++; if (sira < liste.length) soru(); else bitis(); });
          sn.focus({ preventScroll: true });
        });
      });
    }
    function bitis() {
      var y = puandanYildiz(dogru, liste.length);
      yildizVer(yer.hafta, yer.konu + ':' + yer.bi, y);
      if (window.SES) SES.cal(y === 3 ? 'rekor' : 'bitis');
      ic.innerHTML = '<div class="bitis"><div class="puan">' + dogru + ' / ' + liste.length + '</div>' + yildizCiz(y) +
        '<button type="button" class="dugme ana tekrar">Opnieuw<small>Tekrar</small></button></div>';
      ic.querySelector('.tekrar').addEventListener('click', basla);
    }
    function basla() { liste = b.adet ? dengeliSec(b.kelimeler, b.adet, 'tur') : karistir(b.kelimeler); sira = 0; dogru = 0; soru(); }
    basla();
  }

  // Site içi bağlantı (#/ ile başlayan) aynı sekmede açılır, dış bağlantı yeni sekmede
  BLOK.baglanti = function (b) {
    var ic = /^#/.test(b.adres);
    return '<section class="blok baglanti">' + (b.metin ? iki(b.metin) : '') +
      '<a class="dugme ana" href="' + esc(b.adres) + '"' + (ic ? '' : ' target="_blank" rel="noopener"') + '>' + ikiSatir(b.dugme) + '</a></section>';
  };

  // ---------- Kelimelerin sesi: Hüsarî, muallim (tecvid/sesler.js) ----------
  var DINLE_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path class="dalga1" d="M15.5 9a4 4 0 0 1 0 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path class="dalga2" d="M18 6.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  var TEKRAR_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3l3 3-3 3"/><path d="M4 12V10a4 4 0 0 1 4-4h12"/><path d="M7 21l-3-3 3-3"/><path d="M20 12v2a4 4 0 0 1-4 4H4"/></svg>';
  var TEKRAR_ARA = 1200;                               // tekrarlar arasında bekleme (ms): çocuk içinden söylesin
  var kelimeSesi = null, kelimeDugmesi = null, tekrarZamani = null;
  // ---- Kur'an sesleri: Quran.com'un (Quran Foundation) sunucusundan doğrudan çalınır, sitede kopyası tutulmaz ----
  // kelime/<s>-<a>-<k>: Quran.com kelime kelime kaydı. SES_KAYNAK'taki parçalar (iki kelimelik örnekler, âyetler):
  // Husarî'nin sûre kaydından [sûre, baş, son] (iki parçalı âyette ikinci parça 0,7 sn sonra). harf/, hece/: sitede.
  var KURAN_SES = { wbw: 'https://audio.qurancdn.com/wbw/', husari: 'https://download.quranicaudio.com/qdc/khalil_al_husary/muallim/', ayet: 'https://mirrors.quranicaudio.com/everyayah/Husary_Muallim_128kbps/' };
  function uc(n) { return ('00' + n).slice(-3); }
  function sesAdresi(ad) {
    var i = ad.indexOf('/'), tur = i === -1 ? 'kelime' : ad.slice(0, i), id = ad.slice(i + 1);
    if (tur !== 'kelime' && tur !== 'ayet') return { ad: ad, src: 'ses/' + ad + '.mp3' };
    var hk = tur === 'ayet' && okuyan() === 'hoca' && (window.HOCA_SES || {})['ayet/' + id];
    if (hk) return { ad: 'ayet/' + id, src: hk[0], parca: [[hk[1], hk[2]]] };
    var k = (window.SES_KAYNAK || {})[tur === 'ayet' ? 'ayet/' + id : id], p = id.split('-');
    if (k) return { ad: tur + '/' + id, src: KURAN_SES.husari + k[0] + '.mp3', parca: k.length > 3 ? [[k[1], k[2]], [k[3], k[4]]] : [[k[1], k[2]]] };
    if (tur === 'ayet') return { ad: 'ayet/' + id, src: KURAN_SES.ayet + uc(p[0]) + uc(p[1]) + '.mp3' };   // listede olmayan âyet: âyet dosyası
    return { ad: 'kelime/' + id, src: KURAN_SES.wbw + uc(p[0]) + '_' + uc(p[1]) + '_' + uc(p[2]) + '.mp3' };
  }
  // Ses nesnesi. Dokunulmadan indirilmez (preload none). Sûre kaydından bir parçaysa parçanın başından çalar,
  // sonunda durup 'ended' gönderir; a.basaSar() tekrar için başa alır. Dışarıdan pause() araya giren bekleyişi de keser.
  function sesYap(ad) {
    var s = sesAdresi(ad), a = new Audio();
    a.preload = 'none'; a.setAttribute('data-ad', s.ad);
    a.src = s.parca ? s.src + '#t=' + s.parca[0][0] : s.src;
    a.basaSar = function () { try { a.currentTime = 0; } catch (e) {} };
    if (!s.parca) return a;
    var i = 0, izle = null, ara = null, asilDur = a.pause.bind(a);
    function birak() { clearInterval(izle); izle = null; }
    a.pause = function () { clearTimeout(ara); birak(); i = 0; asilDur(); };
    a.basaSar = function () { clearTimeout(ara); i = 0; try { a.currentTime = s.parca[0][0]; } catch (e) {} };
    a.addEventListener('loadedmetadata', function () { if (Math.abs(a.currentTime - s.parca[i][0]) > 0.3) try { a.currentTime = s.parca[i][0]; } catch (e) {} });
    // Parçanın sonu iki yoldan yakalanır: sık bakan zamanlayıcı ve sesin kendi 'timeupdate' olayı.
    // Telefonda ekran kapanınca ya da pil tasarrufunda zamanlayıcı yavaşlar; o zaman 'timeupdate' durdurur, ses sonraki âyete akmaz.
    function sonaGeldi() {
      if (a.paused || a.currentTime < s.parca[i][1] - 0.01) return;
      birak(); asilDur();
      if (i + 1 < s.parca.length) {
        i++;
        ara = setTimeout(function () { try { a.currentTime = s.parca[i][0]; } catch (e) {} var p = a.play(); if (p && p.catch) p.catch(function () {}); }, 700);
      } else { i = 0; a.dispatchEvent(new Event('ended')); }
    }
    a.addEventListener('timeupdate', sonaGeldi);
    a.addEventListener('playing', function () {
      birak();
      izle = setInterval(sonaGeldi, 25);
    });
    return a;
  }
  function sesAdi(yazi) { return window.KELIME_SES && window.KELIME_SES[yazi]; }
  function dinleDugmesi(yazi, sinif) { return sesDugmesi(sesAdi(yazi), sinif); }
  function sesDugmesi(a, sinif) {
    return a ? '<button type="button" class="dinle' + (sinif ? ' ' + sinif : '') + '" data-ses="' + esc(a) + '" aria-label="Luister · Dinle">' + DINLE_SVG + '<span>Luister<small>Dinle</small></span></button>' : '';
  }
  // Âyetin "Dinle" ve "Tekrar" düğmeleri. Tekrar: âyet durmadan baştan çalar, düğmede kaç kez çaldığı yazar;
  // düğmeye yine dokununca, başka bir ses başlayınca ya da sayfa değişince durur.
  function ayetSesi(a) {
    if (!a.ses) return '';
    return '<span class="ayet-ses">' + sesDugmesi('ayet/' + a.ses, 'ayet-dinle') +
      '<button type="button" class="dinle tekrarla" data-ses="ayet/' + esc(a.ses) + '" aria-pressed="false" aria-label="Herhalen · Tekrar et">' + TEKRAR_SVG +
      '<span>Herhaal<small>Tekrar</small></span><b class="kac" aria-hidden="true"></b></button></span>';
  }
  // ---- Sarı kelime takibi: âyet çalarken okunan kelime sarı olur (zamanlar: tecvid/zamanlar.js, Quran.com) ----
  var takip = null;                                   // { a, kelimeler, z, kare, son }
  function takipDur() {
    if (!takip) return;
    cancelAnimationFrame(takip.kare);
    takip.kelimeler.forEach(function (w) { w.classList.remove('okunan'); });
    takip = null;
  }
  function takipBasla(a, ad, dugme) {
    takipDur();
    var hz = ad.indexOf('ayet/') === 0 && okuyan() === 'hoca' && (window.HOCA_SES || {})[ad] && (window.HOCA_ZAMAN || {})[ad.slice(5)];
    var z = hz || ad.indexOf('ayet/') === 0 && window.AYET_ZAMAN && window.AYET_ZAMAN[ad.slice(5)], li = dugme && dugme.closest('li');
    var kelimeler = li ? Array.prototype.slice.call(li.querySelectorAll('.ayet .kw')) : [];
    if (!z || kelimeler.length !== z.length) return;   // kelime sayısı tutmazsa yanlış kelimeyi boyamayalım
    var t = takip = { a: a, kelimeler: kelimeler, z: z, kare: 0, son: -1 };
    (function adim() {
      if (takip !== t) return;
      var c = a.currentTime, i = -1;
      if (!a.paused) for (var k = 0; k < z.length; k++) if (c >= z[k][0] - 0.05 && c < z[k][1]) { i = k; break; }
      if (i !== t.son) {
        if (t.son >= 0) kelimeler[t.son].classList.remove('okunan');
        if (i >= 0) kelimeler[i].classList.add('okunan');
        t.son = i;
      }
      t.kare = requestAnimationFrame(adim);
    })();
  }
  function kelimeSusur() {
    takipDur();
    clearTimeout(tekrarZamani); tekrarZamani = null;
    if (kelimeSesi) { try { kelimeSesi.pause(); } catch (e) {} kelimeSesi = null; }
    if (kelimeDugmesi) {
      kelimeDugmesi.classList.remove('caliyor');
      if (kelimeDugmesi.classList.contains('tekrarla')) {
        kelimeDugmesi.setAttribute('aria-pressed', 'false');
        var k = kelimeDugmesi.querySelector('.kac'); if (k) k.textContent = '';
      }
      kelimeDugmesi = null;
    }
  }
  function kelimeCal(ad, dugme, tekrar) {
    var ayni = !!dugme && kelimeDugmesi === dugme;    // çalarken (ya da tekrar açıkken) bir daha dokunmak durdurur
    kelimeSusur();
    try { if (harfSesi) harfSesi.pause(); } catch (e) {}
    if (ayni) return;
    try {
      var a = sesYap(ad), kac = 0;
      kelimeSesi = a; kelimeDugmesi = dugme || null;
      takipBasla(a, ad, dugme);
      if (dugme) { dugme.classList.add('caliyor'); if (tekrar) dugme.setAttribute('aria-pressed', 'true'); }
      var cal = function () {
        kac++;
        if (tekrar && dugme) { var k = dugme.querySelector('.kac'); if (k) k.textContent = kac + '×'; }
        a.basaSar();
        if (ad.indexOf('ayet/') === 0) { a.defaultPlaybackRate = a.playbackRate = ayetHizi(); a.preservesPitch = true; }   // ezber: yavaş dinleme
        var p = a.play(); if (p && p.catch) p.catch(function () { if (kelimeSesi === a) kelimeSusur(); });
      };
      a.addEventListener('ended', function () {
        if (kelimeSesi !== a) return;
        if (dugme && !dugme.isConnected) { kelimeSusur(); return; }   // düğme ekrandan kalktı (sonraki soru): susar
        if (tekrar) tekrarZamani = setTimeout(function () { if (kelimeSesi === a) cal(); }, TEKRAR_ARA);
        else kelimeSusur();
      });
      cal();
    } catch (e) { kelimeSusur(); }
  }
  document.addEventListener('click', function (e) {
    var d = e.target.closest && e.target.closest('.dinle, .kelime-ses');
    if (d && d.dataset.ses) { e.preventDefault(); kelimeCal(d.dataset.ses, d, d.classList.contains('tekrarla')); }
  });

  // Renkli işaretli örnek kelimeler (tecvid kuralları için)
  // ---------- Sürpriz ses: sadece hoca kodu girilince görünür ----------
  // Hoca derste kendi cihazından bir ses kaydı seçer (ör. bir öğrencinin, izin alınmış sesi).
  // Kayıt siteye yüklenmez, hiçbir yere gönderilmez ve saklanmaz; sadece bu sayfada çalar.
  // Kayıt çalarken sahneler sırayla değişir: her sahne, Türkçe cümlesinin uzunluğu oranında ekranda kalır
  // (çocuk cümleleri sırayla okur); sonunda "Bu ses kimin?" sorulur.
  // Aile önizlemesi: bloğun kodOzet'i varsa aile #/surpriz sayfasında kendi koduyla sadece bu kutuyu açar.
  // Hocanın yazdığı ad da saklanmaz ve ekranda nokta nokta görünür (sürpriz bozulmasın). Sahnesi olmayan blokta sadece mikrofon görünür.
  BLOK.surpriz = function (b, yer, aile) {
    if (!hocaModu() && !aile) return '';
    var s = b.sahneler || [];
    var sahne = function (x, i) {
      return '<figure class="sp-sahne sp-' + esc(x.arka || 'gunduz') + '" data-agirlik="' + Math.max(1, (x.tr || '').length) + '"' + (i ? ' hidden' : '') + '>' +
        '<div class="sp-resim" aria-hidden="true">' + (x.ogeler || []).map(function (o, j) { return '<span class="sp-o sp-o' + (j + 1) + '">' + esc(o) + '</span>'; }).join('') + '</div>' +
        (nl(x) ? '<figcaption>' + ikiSatir(x) + '</figcaption>' : '') + '</figure>';
    };
    return '<section class="blok surpriz" data-surpriz="' + yer.bi + '">' +
      '<h3><span aria-hidden="true">🎁 </span>' + ikiSatir(b.baslik) + '</h3>' +
      '<p class="sp-not">Alleen zichtbaar met de leraarscode. De opname wordt niet geüpload. ' +
      '<span class="tr" lang="tr">Sadece hoca koduyla görünür. Kayıt siteye yüklenmez, sadece bu cihazda çalar.</span></p>' +
      (b.kodOzet && !aile ? '<p class="sp-not">Voor ouders: #/surpriz met een eigen code. <span class="tr" lang="tr">Veliler için önizleme: sitede #/surpriz sayfası, ayrı kodla.</span></p>' : '') +
      '<div class="sp-hazirla">' +
      '<label class="dugme sp-dosya">🎙️ Opname kiezen<small>Kaydı seç</small><input type="file" accept="audio/*" hidden></label>' +
      '<input type="text" class="sp-ad" maxlength="30" autocomplete="off" placeholder="Wiens stem? · Kimin sesi?" aria-label="Wiens stem? Kimin sesi? (wordt niet bewaard · kaydedilmez)">' +
      '<p class="sp-dosya-ad"></p></div>' +
      '<div class="sp-sahneler" aria-live="polite">' +
      (s.length ? s.map(sahne).join('') : sahne({ arka: 'gece', ogeler: ['🎙️'] }, 0)) +
      '<div class="sp-tahmin" hidden><p class="sp-soru">Wiens stem was dit?<small class="tr" lang="tr">Bu ses kimin?</small></p>' +
      '<button type="button" class="dugme ana sp-goster">Laat zien<small>Göster</small></button><p class="sp-cevap" hidden></p></div>' +
      '</div>' +
      '<div class="sp-dugmeler"><button type="button" class="dugme sp-geri" aria-label="Vorige · Önceki">‹</button>' +
      '<button type="button" class="dugme ana sp-baslat" disabled>▶ Start<small>Başlat</small></button>' +
      '<button type="button" class="dugme sp-ileri" aria-label="Volgende · Sonraki">›</button></div>' +
      '<audio class="sp-ses" preload="auto"></audio></section>';
  };
  function surprizKur(kok) {
    var ses = kok.querySelector('.sp-ses'), girdi = kok.querySelector('input[type=file]'), adKutu = kok.querySelector('.sp-ad');
    var baslat = kok.querySelector('.sp-baslat'), tahmin = kok.querySelector('.sp-tahmin'), cevap = kok.querySelector('.sp-cevap');
    var sahneler = [].slice.call(kok.querySelectorAll('.sp-sahne')), adres = null, sira = 0;
    // her sahnenin kaydın içinde başladığı yer (0–1): cümle uzunluklarına göre
    var toplam = 0, baslar = sahneler.map(function (x) { var b0 = toplam; toplam += Number(x.dataset.agirlik) || 1; return b0; });
    baslar = baslar.map(function (b0) { return b0 / toplam; });
    function dugme(n, t) { baslat.innerHTML = n + '<small>' + t + '</small>'; }
    function goster(i) {
      sira = Math.max(0, Math.min(i, sahneler.length - 1));
      sahneler.forEach(function (x, j) { x.hidden = j !== sira; });
      tahmin.hidden = true;
    }
    function sure() { return isFinite(ses.duration) && ses.duration > 0 ? ses.duration : 0; }
    function dur() { ses.pause(); kok.classList.remove('caliyor'); }
    function bitir() {
      dur();
      sahneler.forEach(function (x) { x.hidden = true; });
      tahmin.hidden = false; cevap.hidden = true;
      dugme('↺ Opnieuw', 'Tekrar');
    }
    function atla(i) { goster(i); var d = sure(); if (d) ses.currentTime = baslar[sira] * d; }
    ses.addEventListener('timeupdate', function () {
      var d = sure(); if (!d || ses.paused) return;
      var t = ses.currentTime / d, i = 0;
      while (i + 1 < baslar.length && t >= baslar[i + 1]) i++;
      if (i !== sira) goster(i);
    });
    ses.addEventListener('ended', bitir);
    girdi.addEventListener('change', function () {
      var f = girdi.files && girdi.files[0];
      if (!f) return;
      dur();
      if (adres) URL.revokeObjectURL(adres);
      adres = URL.createObjectURL(f);
      ses.src = adres;
      kok.querySelector('.sp-dosya-ad').textContent = '✓ Opname klaar · Kayıt hazır';   // dosya adı yazılmaz: içinde çocuğun adı olabilir
      baslat.disabled = false;
      goster(0); dugme('▶ Start', 'Başlat');
    });
    baslat.addEventListener('click', function () {
      if (!adres) return;
      if (!ses.paused) { dur(); dugme('▶ Verder', 'Devam'); return; }
      kelimeSusur();
      if (!tahmin.hidden) { ses.currentTime = 0; goster(0); }
      var p = ses.play();
      if (p && p.catch) p.catch(function () { dur(); dugme('▶ Start', 'Başlat'); });
      kok.classList.add('caliyor');
      dugme('❚❚ Pauze', 'Duraklat');
    });
    kok.querySelector('.sp-geri').addEventListener('click', function () { if (!tahmin.hidden) atla(sahneler.length - 1); else atla(sira - 1); });
    kok.querySelector('.sp-ileri').addEventListener('click', function () { if (sira >= sahneler.length - 1) bitir(); else atla(sira + 1); });
    kok.querySelector('.sp-goster').addEventListener('click', function () {
      cevap.textContent = adKutu.value.trim() || '?';
      cevap.hidden = false;
      if (window.SES) SES.cal('rekor');
    });
    temizlik.push(function () { ses.pause(); ses.removeAttribute('src'); if (adres) URL.revokeObjectURL(adres); });
  }

  // Aile önizlemesi (#/surpriz): hocanın verdiği kodla sadece o çocuğun sürpriz kutusu açılır.
  // Kodun kendisi hiçbir dosyada yazmaz; haftanın dosyasında sadece özeti (kodOzet) durur.
  function surprizSayfasi() {
    document.title = 'Verrassing · Ahi Evran Camii';
    ustGeri('#/', 'Alle weken', 'Tüm haftalar', 'Verrassing', 'Sürpriz');
    govde.innerHTML = '<div class="sp-sayfa"><h1>Verrassing<span class="tr" lang="tr"> · Sürpriz kutusu</span></h1>' +
      '<p class="giris">Typ de code die je van de leraar kreeg. De opname wordt niet geüpload: je kiest hem zelf op dit apparaat. ' +
      '<span class="tr" lang="tr">Hocanın verdiği kodu yazın. Ses kaydı siteye yüklenmez; kaydı bu cihazdan kendiniz seçersiniz.</span></p>' +
      '<form class="sp-kod"><input type="text" inputmode="numeric" autocomplete="off" maxlength="12" aria-label="Code · Kod">' +
      '<button type="submit" class="dugme ana">Openen<small>Aç</small></button></form>' +
      '<p class="sp-kod-hata" hidden>Deze code klopt niet. <span class="tr" lang="tr">Kod yanlış.</span></p><div class="sp-yer"></div></div>';
    var form = govde.querySelector('.sp-kod'), girdi = form.querySelector('input');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var o = ozetle('ahi-evran-surpriz:' + girdi.value.trim()), bulunan = null;
      Object.keys(D.haftalar).forEach(function (hid) {
        (D.haftalar[hid].konular || []).forEach(function (k) {
          (k.bloklar || []).forEach(function (b) { if (b.tur === 'surpriz' && b.kodOzet && b.kodOzet === o) bulunan = b; });
        });
      });
      govde.querySelector('.sp-kod-hata').hidden = !!bulunan;
      if (!bulunan) return;
      form.hidden = true;
      var yer = govde.querySelector('.sp-yer');
      yer.innerHTML = BLOK.surpriz(bulunan, { bi: 0 }, true);
      surprizKur(yer.querySelector('.blok.surpriz'));
    });
  }

  BLOK.ornekler = function (b) {
    return '<section class="blok ornekler"><h3>' + ikiSatir(b.baslik || { nl: 'Voorbeelden', tr: 'Örnekler' }) + '</h3>' +
      '<p class="renk-anahtar"><span class="med">blauw</span> med-letter · <span class="hemze">rood</span> hemze · <span class="sukun">paars</span> sukûn of şedde' +
      '<span class="tr" lang="tr"><span class="med">mavi</span> med harfi · <span class="hemze">kırmızı</span> hemze · <span class="sukun">mor</span> sükûn ya da şedde</span></p>' +
      '<div class="ornek-liste">' + b.kelimeler.map(function (k) {
        return '<div class="ornek">' + kelimeCiz(k.yazi, true, MEDD[k.tur] && MEDD[k.tur].kopru) +
          '<p>' + esc(k.nl) + '<small class="tr" lang="tr">' + esc(k.tr) + '</small></p>' +
          '<p class="kaynak">' + esc(k.kaynak) + '</p>' + dinleDugmesi(k.yazi) + '</div>';
      }).join('') + '</div></section>';
  };

  // =========================================================
  // İşaret kalemi
  // Kalem açıkken: kelimeye dokun ya da parmağını cümlenin üstünden
  // yana doğru kaydır. Aşağı yukarı kaydırma sayfayı kaydırır.
  // İşaretler konu konu bu cihazda saklanır.
  // =========================================================
  var KALEM_RENKLERI = ['Geel · Sarı', 'Groen · Yeşil', 'Roze · Pembe', 'Blauw · Mavi'];
  var isaretler = oku('dersler-isaret', {});
  var kalem = { acik: false, renk: 1 };   // renk 0 = silgi
  (function () { var r = Number(oku('dersler-kalem', 1)); if (r >= 1 && r <= 4) kalem.renk = r; })();

  function sayfaAnahtari() { return acik ? acik.hafta + ':' + acik.konu : null; }
  function isaretleriUygula(kok) {
    var s = isaretler[sayfaAnahtari()];
    if (!s) return;
    kok.querySelectorAll('.ik').forEach(function (el) {
      var d = s[el.dataset.ik];
      if (!d) return;
      for (var n = 0; n < el.children.length && n < d.length; n++) if (d.charAt(n) !== '0') el.children[n].classList.add('m' + d.charAt(n));
    });
  }
  function kelimeRengi(w) { var m = /(?:^|\s)m([1-4])(?:\s|$)/.exec(w.className); return m ? Number(m[1]) : 0; }
  function boya(w, r) {
    w.classList.remove('m1', 'm2', 'm3', 'm4');
    if (r) w.classList.add('m' + r);
  }
  function isaretKaydet(el) {
    var a = sayfaAnahtari();
    if (!a) return;
    var d = '';
    for (var n = 0; n < el.children.length; n++) d += kelimeRengi(el.children[n]);
    d = d.replace(/0+$/, '');
    var s = isaretler[a] || (isaretler[a] = {});
    if (d) s[el.dataset.ik] = d; else delete s[el.dataset.ik];
    if (!Object.keys(s).length) delete isaretler[a];
    yaz('dersler-isaret', isaretler);
    rozetKontrol();
    // Aynı cümle sayfada iki kez varsa (baştan okunan sohbet gibi) ikisi de aynı görünsün
    govde.querySelectorAll('.ik[data-ik="' + el.dataset.ik + '"]').forEach(function (es) {
      if (es === el) return;
      for (var n = 0; n < es.children.length; n++) boya(es.children[n], Number(d.charAt(n)) || 0);
    });
  }

  var KALEM_SVG = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M14.5 3.5l6 6-9 9H5.5v-6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path class="iz" d="M4 21.5h10" fill="none" stroke-width="3" stroke-linecap="round"/></svg>';
  function kalemCiz() {
    kalemKutu.innerHTML = '<button type="button" class="kalem-ac" aria-expanded="false">' + KALEM_SVG + '<span>Stift<small>Kalem</small></span></button>' +
      '<div class="kalem-cubuk" hidden><div class="kap">' +
      '<div class="kalem-ust"><p class="kalem-ipucu">Tik op een woord of veeg over de zin. <span class="tr" lang="tr">Kelimeye dokun ya da cümlenin üstünden kaydır.</span></p>' +
      '<button type="button" class="arac kalem-kapat">Klaar<small>Bitti</small></button></div>' +
      '<div class="kalem-dugmeler" role="toolbar" aria-label="Markeerstift · İşaret kalemi">' +
      KALEM_RENKLERI.map(function (ad, i) { return '<button type="button" class="renk m' + (i + 1) + '" data-r="' + (i + 1) + '" aria-label="' + ad + '" aria-pressed="false"></button>'; }).join('') +
      '<button type="button" class="arac silgi" data-r="0" aria-pressed="false">Gum<small>Silgi</small></button>' +
      '<button type="button" class="arac temizle">Wis alles<small>Hepsini sil</small></button>' +
      '</div></div></div>';
    kalemKutu.querySelector('.kalem-ac').addEventListener('click', function () { kalemAc(true); });
    kalemKutu.querySelector('.kalem-kapat').addEventListener('click', function () { kalemAc(false); });
    kalemKutu.querySelectorAll('[data-r]').forEach(function (d) {
      d.addEventListener('click', function () {
        kalem.renk = Number(d.dataset.r);
        if (kalem.renk) yaz('dersler-kalem', kalem.renk);
        kalemGuncelle();
      });
    });
    var temizle = kalemKutu.querySelector('.temizle'), eminMi = null;
    temizle.addEventListener('click', function () {
      if (!eminMi) {   // yanlışlıkla silinmesin diye iki dokunuş
        temizle.innerHTML = 'Zeker?<small>Emin misin?</small>';
        temizle.classList.add('emin');
        eminMi = setTimeout(sifirla, 3000);
        return;
      }
      delete isaretler[sayfaAnahtari()];
      yaz('dersler-isaret', isaretler);
      govde.querySelectorAll('.kw').forEach(function (w) { boya(w, 0); });
      sifirla();
    });
    function sifirla() { clearTimeout(eminMi); eminMi = null; temizle.innerHTML = 'Wis alles<small>Hepsini sil</small>'; temizle.classList.remove('emin'); }
    kalemGuncelle();
  }
  function kalemGuncelle() {
    kalemKutu.querySelectorAll('[data-r]').forEach(function (d) { d.setAttribute('aria-pressed', String(Number(d.dataset.r) === kalem.renk)); });
    kalemKutu.setAttribute('data-renk', kalem.renk);
  }
  function kalemAc(ac) {
    kalem.acik = ac;
    if (ac && !kalem.renk) kalem.renk = Number(oku('dersler-kalem', 1)) || 1;   // silgide kalmasın
    document.body.classList.toggle('kalem-acik', ac);
    kalemKutu.querySelector('.kalem-ac').hidden = ac;
    kalemKutu.querySelector('.kalem-ac').setAttribute('aria-expanded', String(ac));
    kalemKutu.querySelector('.kalem-cubuk').hidden = !ac;
    kalemGuncelle();
    var odak = kalemKutu.querySelector(ac ? '[aria-pressed="true"]' : '.kalem-ac');
    if (odak) odak.focus({ preventScroll: true });
  }
  function kalemGoster(goster) {
    if (!kalemKutu) return;
    if (!goster) { if (kalem.acik) kalemAc(false); kalemKutu.hidden = true; return; }
    if (!kalemKutu.firstChild) kalemCiz();
    kalemKutu.hidden = false;
  }

  // Çizim: dokunma ve fare aynı olaylarla gelir (pointer events)
  var cizim = null;
  function kelimeBul(x, y) { var el = document.elementFromPoint(x, y); return el && el.closest ? el.closest('.kw') : null; }
  function arayiBoya(a, b) {
    var kap = b.parentNode;
    cizim.kirli.push(kap);
    if (a.parentNode !== kap) { boya(b, kalem.renk); return; }
    var i = Number(a.dataset.i), j = Number(b.dataset.i);
    for (var n = Math.min(i, j); n <= Math.max(i, j); n++) boya(kap.children[n], kalem.renk);
  }
  govde.addEventListener('pointerdown', function (e) {
    if (!kalem.acik || (e.pointerType === 'mouse' && e.button !== 0)) return;
    var w = e.target.closest ? e.target.closest('.kw') : null;
    if (!w) return;
    cizim = { ilk: w, son: w, oynadi: false, kirli: [w.parentNode] };
    if (e.pointerType === 'mouse') e.preventDefault();   // metin seçilmesin
  });
  govde.addEventListener('pointermove', function (e) {
    if (!cizim) return;
    var w = kelimeBul(e.clientX, e.clientY);
    if (!w || w === cizim.son) return;
    if (!cizim.oynadi) { cizim.oynadi = true; boya(cizim.ilk, kalem.renk); }
    arayiBoya(cizim.son, w);
    cizim.son = w;
  });
  function cizimBitti(e) {
    if (!cizim) return;
    // Tek dokunuş: aynı renkse kaldır, değilse boya. Kaydırma iptal olduysa (sayfa kaydı) dokunma sayılmaz.
    var dokunus = !cizim.oynadi && e.type === 'pointerup';
    if (dokunus) boya(cizim.ilk, kelimeRengi(cizim.ilk) === kalem.renk ? 0 : kalem.renk);
    if (dokunus || cizim.oynadi) cizim.kirli.filter(function (k, i, l) { return l.indexOf(k) === i; }).forEach(isaretKaydet);
    cizim = null;
  }
  window.addEventListener('pointerup', cizimBitti);
  window.addEventListener('pointercancel', cizimBitti);

  // =========================================================
  // Yarış: isimle oynanan quiz
  // Sorular haftanın quiz ve med bloklarından gelir. Tek cihazda sırayla
  // oynanır. İsimler ve en iyi puanlar sadece bu cihazda saklanır.
  // =========================================================
  var YARIS = { tur: 5, sure: 20, enCok: 8, puan: 100, hiz: 50 };
  var yarisKayit = oku('dersler-yaris', { isimler: [], skor: {} });
  if (!yarisKayit.isimler) yarisKayit.isimler = [];
  if (!yarisKayit.skor) yarisKayit.skor = {};

  function yarisSorulari(h) {
    var l = [];
    h.konular.forEach(function (k) {
      k.bloklar.forEach(function (b) {
        if (b.tur === 'quiz') b.sorular.forEach(function (s) { l.push({ konu: k, soru: s }); });
        if (b.tur === 'medd') b.kelimeler.forEach(function (w) { l.push({ konu: k, medd: w, secenekler: b.secenekler }); });
      });
    });
    return l;
  }
  // Med kelimeleri soruların en çok üçte biri olur; havuz yetmezse sorular yeniden dağıtılır.
  function soruSec(havuz, adet) {
    var quiz = karistir(havuz.filter(function (s) { return !s.medd; })), medd = karistir(havuz.filter(function (s) { return s.medd; }));
    var nM = Math.min(medd.length, Math.floor(adet / 3));
    if (quiz.length < adet - nM) nM = Math.min(medd.length, adet - quiz.length);
    var l = quiz.slice(0, adet - nM).concat(medd.slice(0, nM)), hepsi = karistir(havuz), k = 0;
    while (l.length < adet) l.push(hepsi[k++ % hepsi.length]);
    return karistir(l);
  }
  function siralamaCiz(h) {
    var s = yarisKayit.skor[h.id] || {};
    var l = Object.keys(s).map(function (ad) { return { ad: ad, puan: s[ad] }; }).sort(function (a, b) { return b.puan - a.puan; }).slice(0, 10);
    return '<section class="blok siralama"><h3>Ranglijst op dit apparaat<small class="tr" lang="tr">Bu cihazdaki sıralama</small></h3>' +
      (l.length ? '<ol class="sira-liste">' + l.map(function (o, i) { return '<li><span class="sira-no">' + (i + 1) + '</span><span class="sira-ad">' + esc(o.ad) + '</span><b>' + o.puan + '</b></li>'; }).join('') + '</ol>' +
        '<button type="button" class="dugme kucuk sil">Wis namen en ranglijst<small>İsimleri ve sıralamayı sil</small></button>'
        : '<p class="sayac">Nog geen scores. <span class="tr" lang="tr">Henüz puan yok.</span></p>') + '</section>';
  }

  function yarisSayfasi(h) {
    var havuz = yarisSorulari(h), oyuncular = [], sorular = [], sira = 0, sayac = null;
    document.title = 'Wedstrijd week ' + h.no + ' · Ahi Evran Camii';
    ust.className = 'ust';
    ust.innerHTML = '<div class="kap"><a class="geri" href="#/' + esc(h.id) + '">‹ Week ' + esc(h.no) + '<small class="tr" lang="tr">' + esc(h.no) + '. hafta</small></a>' +
      '<span class="marka kucuk">Wedstrijd<small class="tr" lang="tr">Yarış</small></span></div>';
    temizlik.push(function () { clearInterval(sayac); });
    if (!havuz.length) { govde.innerHTML = '<p class="giris">Deze week heeft nog geen vragen. <span class="tr" lang="tr">Bu haftanın henüz sorusu yok.</span></p>'; return; }
    kurulum();

    // ---------- 1. Kimler yarışıyor? ----------
    function kurulum(uyari) {
      var eski = yarisKayit.isimler.filter(function (ad) { return !oyuncular.some(function (o) { return o.ad.toLowerCase() === ad.toLowerCase(); }); });
      var zorVar = !!(h.zor && h.zor.length && window.TABLO);
      govde.innerHTML = '<div class="yaris"><h1>Wedstrijd van week ' + esc(h.no) + '<span class="tr" lang="tr"> · ' + esc(h.no) + '. hafta yarışı</span></h1>' +
        (zorVar ? '<a class="zor-kart" href="#/' + esc(h.id) + '/zor"><span class="zor-yazi"><b>Moeilijke wedstrijd<small class="tr" lang="tr">Zor yarış</small></b>' +
          '<span>' + ZOR.tur + ' moeilijke vragen, elke dag één kans. Log in en zet je naam op het scorebord!<small class="tr" lang="tr">' + ZOR.tur + ' zor soru, her gün bir hak. Giriş yap, ismini tabloya yazdır!</small></span></span><span class="ok" aria-hidden="true">›</span></a>' + tabloKutusu() +
          '<h2 class="alt-baslik">Klaswedstrijd<span class="tr" lang="tr"> · Sınıf yarışı</span></h2>' : '') +
        '<p class="giris">Iedereen krijgt ' + YARIS.tur + ' vragen en ' + YARIS.sure + ' seconden per vraag. Goed is ' + YARIS.puan + ' punten, snel antwoorden geeft tot ' + YARIS.hiz + ' extra. ' +
        '<span class="tr" lang="tr">Herkese ' + YARIS.tur + ' soru, her soruya ' + YARIS.sure + ' saniye. Doğru cevap ' + YARIS.puan + ' puan, hızlı cevap ' + YARIS.hiz + ' puana kadar ek puan.</span></p>' +
        '<section class="blok"><h3>Wie doet mee?<small class="tr" lang="tr">Kimler yarışıyor?</small></h3>' +
        '<form class="isim-form"><label for="isim">Naam of teamnaam<span class="tr" lang="tr"> · İsim ya da takım adı</span></label>' +
        '<div class="isim-satir"><input id="isim" type="text" maxlength="14" autocomplete="off" autocapitalize="words" enterkeyhint="done">' +
        '<button type="submit" class="dugme">Voeg toe<small>Ekle</small></button></div>' +
        '<p class="uyari" role="alert">' + (uyari || '') + '</p></form>' +
        (oyuncular.length ? '<ul class="oyuncular">' + oyuncular.map(function (o, i) {
          return '<li><span>' + esc(o.ad) + '</span><button type="button" class="cikar" data-i="' + i + '" aria-label="' + esc(o.ad) + ': verwijder · çıkar">×</button></li>';
        }).join('') + '</ul>' : '') +
        (eski.length ? '<p class="sayac">Eerder op dit apparaat<span class="tr" lang="tr"> · Bu cihazda daha önce</span></p><div class="eski">' +
          eski.map(function (ad) { return '<button type="button" class="eski-ad" data-ad="' + esc(ad) + '">+ ' + esc(ad) + '</button>'; }).join('') + '</div>' : '') +
        '<p class="not uyari-not">Let op: punten van deze klaswedstrijd blijven op dit apparaat en gaan niet naar Mijn klas.' + (zorVar ? ' Voor het scorebord: speel de moeilijke wedstrijd (ingelogd).' : '') +
        '<span class="tr" lang="tr">Dikkat: bu sınıf yarışının puanı bu cihazda kalır, Sınıfım tablosuna gitmez.' + (zorVar ? ' Tabloya puan için giriş yapıp Zor yarışı oyna.' : '') + '</span></p>' +
        '<p class="not">Eén telefoon of het grote scherm, om de beurt. Alleen spelen kan ook. Namen blijven op dit apparaat, er wordt niets verstuurd. ' +
        '<span class="tr" lang="tr">Tek telefon ya da büyük ekran, sırayla. Tek başına da oynanır. İsimler bu cihazda kalır, hiçbir yere gönderilmez.</span></p>' +
        '<button type="button" class="dugme ana buyuk yaris-basla"' + (oyuncular.length ? '' : ' disabled') + '>Start de wedstrijd<small>Yarışı başlat</small></button></section>' +
        siralamaCiz(h) + '</div>';
      var giris = govde.querySelector('#isim');
      govde.querySelector('.isim-form').addEventListener('submit', function (e) { e.preventDefault(); ekle(giris.value); });
      govde.querySelectorAll('.cikar').forEach(function (d) { d.addEventListener('click', function () { oyuncular.splice(Number(d.dataset.i), 1); kurulum(); }); });
      govde.querySelectorAll('.eski-ad').forEach(function (d) { d.addEventListener('click', function () { ekle(d.dataset.ad); }); });
      govde.querySelector('.yaris-basla').addEventListener('click', basla);
      silmeyiBagla(function () { kurulum(); });
      if (zorVar) tabloDoldur(govde, h, null, false);
      if (uyari !== undefined) giris.focus({ preventScroll: true });
    }
    function ekle(ad) {
      ad = String(ad || '').replace(/\s+/g, ' ').trim().slice(0, 14);
      if (!ad) { kurulum(''); return; }
      if (oyuncular.length >= YARIS.enCok) { kurulum('Maximaal ' + YARIS.enCok + ' spelers. <span class="tr" lang="tr">En fazla ' + YARIS.enCok + ' oyuncu.</span>'); return; }
      if (oyuncular.some(function (o) { return o.ad.toLowerCase() === ad.toLowerCase(); })) { kurulum('Deze naam doet al mee. <span class="tr" lang="tr">Bu isim zaten var.</span>'); return; }
      oyuncular.push({ ad: ad, puan: 0, dogru: 0 });
      kurulum('');
    }
    function silmeyiBagla(sonra) {
      var sil = govde.querySelector('.siralama .sil'), eminMi = false;
      if (!sil) return;
      sil.addEventListener('click', function () {
        // Yanlışlıkla silinmesin diye iki dokunuş
        if (!eminMi) { eminMi = true; sil.innerHTML = 'Zeker? Tik nog een keer<small>Emin misin? Bir daha dokun</small>'; sil.classList.add('emin'); return; }
        yarisKayit = { isimler: [], skor: {} };
        yaz('dersler-yaris', yarisKayit);
        sonra();
      });
    }

    // ---------- 2. Oyun ----------
    function basla() {
      oyuncular.forEach(function (o) { o.puan = 0; o.dogru = 0; });
      sorular = soruSec(havuz, oyuncular.length * YARIS.tur);
      sira = 0;
      // İsimler bir sonraki sefer tek dokunuşla eklensin
      oyuncular.forEach(function (o) { if (yarisKayit.isimler.indexOf(o.ad) === -1) yarisKayit.isimler.push(o.ad); });
      yarisKayit.isimler = yarisKayit.isimler.slice(-30);
      yaz('dersler-yaris', yarisKayit);
      govde.innerHTML = '<div class="yaris hazir"><p class="sayac">Wedstrijd van week ' + esc(h.no) + '<span class="tr" lang="tr"> · ' + esc(h.no) + '. hafta yarışı</span></p>' +
        '<p class="kim-buyuk">' + esc(oyuncular[0].ad) + '</p>' +
        '<p class="hazir-yazi">' + (oyuncular.length > 1 ? 'begint! Geef de telefoon aan ' + esc(oyuncular[0].ad) + '.<span class="tr" lang="tr">İlk sıra onda. Telefonu ona ver.</span>'
                                                         : 'Klaar? ' + YARIS.tur + ' vragen.<span class="tr" lang="tr">Hazır mısın? ' + YARIS.tur + ' soru.</span>') + '</p>' +
        '<button type="button" class="dugme ana buyuk">Start<small>Başla</small></button></div>';
      govde.querySelector('button').addEventListener('click', soru);
      window.scrollTo(0, 0);
    }
    function skorMini(aktif) {
      if (oyuncular.length < 2) return '';
      return '<ol class="skor-mini">' + oyuncular.map(function (o, i) { return '<li' + (i === aktif ? ' class="aktif"' : '') + '><span>' + esc(o.ad) + '</span><b>' + o.puan + '</b></li>'; }).join('') + '</ol>';
    }
    function soru() {
      var s = sorular[sira], oi = sira % oyuncular.length, o = oyuncular[oi], tur = Math.floor(sira / oyuncular.length) + 1;
      var bitti = false, bas = Date.now();
      var secenekler = s.medd ? null : karistir(s.soru.secenekler.map(function (x, i) { return { x: x, dogru: i === s.soru.dogru }; }));
      govde.innerHTML = '<div class="yaris oyunda renk-' + esc(s.konu.renk) + '">' +
        '<div class="yaris-ust"><div class="kim"><small>Aan de beurt<span class="tr" lang="tr"> · Sırada</span></small><b>' + esc(o.ad) + '</b></div>' +
        '<div class="tur-no"><b>' + o.puan + '</b><small>Vraag ' + tur + ' / ' + YARIS.tur + '<span class="tr" lang="tr"> · Soru ' + tur + ' / ' + YARIS.tur + '</span></small></div></div>' +
        '<div class="sure" role="timer" aria-label="Tijd · Süre"><div class="sure-yol"><div class="sure-cubuk"></div></div><span class="sure-sn">' + YARIS.sure + '</span></div>' +
        '<section class="blok oyun"><p class="konu-etiket">' + nl(s.konu.kisa) + '<span class="tr" lang="tr"> · ' + tr(s.konu.kisa) + '</span></p>' +
        (s.medd
          ? '<div class="soru"><p>Welke medd zie je?</p><p class="tr" lang="tr">Hangi med?</p></div><div class="medd-kelime"><div class="kelime-yer">' + kelimeCiz(s.medd.yazi, 'med') + '</div><p class="kaynak">' + esc(s.medd.kaynak) + '</p></div>' + meddDugmeleri(s.secenekler)
          : '<div class="soru">' + soruAr(s.soru.ar) + iki(s.soru.soru) + '</div><div class="secenekler">' + secenekler.map(function (c) { return '<button type="button" class="secenek" data-d="' + (c.dogru ? 1 : 0) + '">' + secenekYazi(c.x) + '</button>'; }).join('') + '</div>') +
        '<div class="sonuc" role="status"></div></section>' + skorMini(oi) + '</div>';
      window.scrollTo(0, 0);
      var cubuk = govde.querySelector('.sure-cubuk'), sn = govde.querySelector('.sure-sn'), sureKutu = govde.querySelector('.sure');
      function kalan() { return Math.max(0, YARIS.sure - (Date.now() - bas) / 1000); }
      clearInterval(sayac);
      var tiktak = window.SES ? SES.sayac() : function () {};
      sayac = setInterval(function () {
        var k = kalan();
        cubuk.style.transform = 'scaleX(' + (k / YARIS.sure) + ')';
        sn.textContent = Math.ceil(k);
        sureKutu.classList.toggle('az', k <= 5);
        tiktak(k);
        if (k <= 0) cevap(null);
      }, 100);
      govde.querySelectorAll('.secenek').forEach(function (d) { d.addEventListener('click', function () { cevap(d); }); });

      function cevap(d) {
        if (bitti) return;
        bitti = true;
        clearInterval(sayac);
        var k = kalan();
        var iyi = !!d && (s.medd ? d.dataset.t === s.medd.tur : d.dataset.d === '1');
        if (window.SES) SES.cal(iyi ? 'dogru' : d ? 'yanlis' : 'sure');
        var kazanc = iyi ? YARIS.puan + Math.round(YARIS.hiz * k / YARIS.sure) : 0;
        o.puan += kazanc; if (iyi) o.dogru++;
        govde.querySelectorAll('.secenek').forEach(function (x) {
          x.disabled = true;
          var dogruMu = s.medd ? x.dataset.t === s.medd.tur : x.dataset.d === '1';
          if (dogruMu) x.classList.add('dogru'); else if (x === d) x.classList.add('yanlis');
        });
        if (s.medd) govde.querySelector('.kelime-yer').innerHTML = kelimeCiz(s.medd.yazi, true, MEDD[s.medd.tur].kopru);
        govde.querySelector('.tur-no b').textContent = o.puan;
        var mini = govde.querySelector('.skor-mini'); if (mini) mini.outerHTML = skorMini(oi);
        var son = sira + 1 >= sorular.length, sonraki = son ? null : oyuncular[(sira + 1) % oyuncular.length];
        govde.querySelector('.sonuc').innerHTML = '<div class="geri-bildirim ' + (iyi ? 'dogru' : 'yanlis') + '"><b>' +
          (iyi ? '+' + kazanc + ' · Goed! · Doğru!' : d ? 'Helaas! · Olmadı!' : 'Tijd is om! · Süre doldu!') + '</b>' +
          (s.medd ? meddAciklama(s.medd) : s.soru.aciklama ? iki(s.soru.aciklama) : '') + '</div>' +
          '<button type="button" class="dugme ana buyuk sonraki">' +
          (son ? 'Uitslag<small>Sonuç</small>' : oyuncular.length > 1 ? 'Nu: ' + esc(sonraki.ad) + '<small>Sıra: ' + esc(sonraki.ad) + '</small>' : 'Volgende<small>Sonraki</small>') + '</button>';
        var dugme = govde.querySelector('.sonraki');
        dugme.addEventListener('click', function () { sira++; if (son) sonuc(); else soru(); });
        dugme.focus({ preventScroll: true });
        dugme.scrollIntoView({ block: 'nearest' });
      }
    }

    // ---------- 3. Sonuç ----------
    function sonuc() {
      if (window.SES) SES.cal('rekor');
      var l = oyuncular.slice().sort(function (a, b) { return b.puan - a.puan || b.dogru - a.dogru; });
      var skor = yarisKayit.skor[h.id] || (yarisKayit.skor[h.id] = {});
      var rekor = false;
      oyuncular.forEach(function (o) { if (o.puan > (skor[o.ad] || 0)) { if (skor[o.ad] !== undefined) rekor = true; skor[o.ad] = o.puan; } });
      yaz('dersler-yaris', yarisKayit);
      var berabere = l.length > 1 && l[0].puan === l[1].puan;
      var basari = l.length === 1 ? '<p class="kim-buyuk">' + l[0].puan + '</p><p class="hazir-yazi">punten, ' + esc(l[0].ad) + '!' + (rekor ? ' Nieuw record!' : '') + '<span class="tr" lang="tr">puan, ' + esc(l[0].ad) + '!' + (rekor ? ' Yeni rekor!' : '') + '</span></p>'
        : berabere ? '<p class="kim-buyuk">Gelijkspel!</p><p class="hazir-yazi tr" lang="tr">Berabere!</p>'
        : '<p class="kim-buyuk">' + esc(l[0].ad) + '</p><p class="hazir-yazi">wint de wedstrijd!<span class="tr" lang="tr">yarışı kazandı!</span></p>';
      var no = 0;
      govde.innerHTML = '<div class="yaris sonuc-ekrani"><div class="kazanan">' + basari + '</div>' +
        '<section class="blok"><h3>Uitslag<small class="tr" lang="tr">Sonuç</small></h3><ol class="sira-liste buyuk">' +
        l.map(function (o, i) {
          if (i === 0 || o.puan !== l[i - 1].puan) no = i + 1;
          return '<li class="s' + no + '"><span class="sira-no">' + no + '</span><span class="sira-ad">' + esc(o.ad) + '<small>' + o.dogru + ' / ' + YARIS.tur + ' goed · doğru</small></span><b>' + o.puan + '</b></li>';
        }).join('') + '</ol>' +
        '<div class="yaris-dugmeler"><button type="button" class="dugme ana tekrar-oyna">Nog een keer<small>Tekrar oyna</small></button>' +
        '<button type="button" class="dugme degistir">Andere spelers<small>Oyuncuları değiştir</small></button>' +
        '<a class="dugme" href="#/' + esc(h.id) + '">Terug naar week ' + esc(h.no) + '<small>' + esc(h.no) + '. haftaya dön</small></a></div></section>' +
        siralamaCiz(h) + '</div>';
      govde.querySelector('.tekrar-oyna').addEventListener('click', basla);
      govde.querySelector('.degistir').addEventListener('click', function () { kurulum(); window.scrollTo(0, 0); });
      silmeyiBagla(function () { govde.querySelector('.siralama').outerHTML = siralamaCiz(h); });
      window.scrollTo(0, 0);
    }
  }

  // =========================================================
  // Ortak puan tablosu (görünüm) ve Zor yarış
  // Sunucu işi js/tablo.js içindedir.
  // =========================================================
  var ZOR = { tur: 20, sure: 30, puan: 100, hiz: 50 };

  function tabloKutusu() {
    return '<section class="blok tablo" data-tablo><h3>Scorebord<small class="tr" lang="tr">Puan tablosu</small></h3>' +
      '<div class="tablo-ic" aria-live="polite"><p class="sayac">Laden…<span class="tr" lang="tr"> · Yükleniyor…</span></p></div></section>';
  }
  // yenile: önbelleği atla (puan gönderdikten sonra)
  function tabloDoldur(kok, h, benimId, yenile) {
    var ic = kok.querySelector('.tablo-ic');
    if (!ic) return;
    ic.innerHTML = '<p class="sayac">Laden…<span class="tr" lang="tr"> · Yükleniyor…</span></p>';
    window.TABLO.oku(h.id, 10, yenile).then(function (l) {
      if (!ic.isConnected) return;   // sayfa değişti
      if (!l.length) { ic.innerHTML = '<p class="sayac">Nog niemand op het scorebord. Wees de eerste!<span class="tr" lang="tr"> · Tabloda henüz kimse yok. İlk sen ol!</span></p>'; return; }
      var no = 0;
      ic.innerHTML = '<ol class="sira-liste buyuk">' + l.map(function (o, i) {
        if (i === 0 || o.puan !== l[i - 1].puan) no = i + 1;
        return '<li class="s' + no + (o.id === benimId ? ' ben' : '') + '"><span class="sira-no">' + no + '</span><span class="sira-ad">' + esc(o.ad) + '<small>' + o.dogru + ' / ' + ZOR.tur + ' goed · doğru</small></span><b>' + o.puan + '</b></li>';
      }).join('') + '</ol>';
    }, function () {
      if (!ic.isConnected) return;
      ic.innerHTML = '<p class="uyari">Het scorebord is nu niet bereikbaar. Controleer je internet en probeer opnieuw.<span class="tr" lang="tr"> · Puan tablosu şu an açılmıyor. İnternetini kontrol edip tekrar dene.</span></p>' +
        '<button type="button" class="dugme kucuk yeniden">Opnieuw proberen<small>Tekrar dene</small></button>';
      ic.querySelector('.yeniden').addEventListener('click', function () { tabloDoldur(kok, h, benimId, true); });
    });
  }

  // Listeden her gruptan eşit sayıda rastgele öğe seçer (40 soru, 4 konu -> her konudan 5).
  function dengeliSec(havuz, adet, alan) {
    var gruplar = {}, adlar = [], l = [], i = 0;
    karistir(havuz).forEach(function (z) { var a = z[alan]; if (!gruplar[a]) { gruplar[a] = []; adlar.push(a); } gruplar[a].push(z); });
    adet = Math.min(adet, havuz.length);
    while (l.length < adet) { var g = gruplar[adlar[i++ % adlar.length]]; if (g.length) l.push(g.shift()); }
    return karistir(l);
  }
  function zorSec(havuz, adet) { return dengeliSec(havuz, adet, 'konu'); }

  // ---------- Hesapla giriş (zor yarış ve canlı yarış) ----------
  function baglantiHatasi(e) {
    if (e && e.kod === 'AG') return 'Geen verbinding. Controleer je internet. <span class="tr" lang="tr">Bağlantı yok. İnternetini kontrol et.</span>';
    return 'Er ging iets mis. Probeer het opnieuw. <span class="tr" lang="tr">Bir şeyler ters gitti. Tekrar dene.</span>';
  }
  function girisKutusu(uyari) {
    return '<section class="blok"><h3>Inloggen<small class="tr" lang="tr">Giriş yap</small></h3><form class="giris-form" novalidate>' +
      '<label for="kullanici">Gebruikersnaam<span class="tr" lang="tr"> · Kullanıcı adı</span></label>' +
      '<input id="kullanici" type="text" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="40">' +
      '<label for="sifre">Wachtwoord<span class="tr" lang="tr"> · Şifre</span></label>' +
      '<input id="sifre" type="password" autocomplete="current-password" maxlength="100">' +
      '<p class="uyari" role="alert">' + (uyari || '') + '</p>' +
      '<button type="submit" class="dugme ana buyuk">Inloggen<small>Giriş yap</small></button></form>' +
      '<p class="not">Wachtwoord vergeten? Vraag het aan je leraar. <span class="tr" lang="tr">Şifreni unuttuysan hocana sor.</span></p></section>';
  }
  // tamam: giriş olunca; tekrar(uyari): formu uyarıyla yeniden çizer
  function girisBagla(tamam, tekrar, uyari) {
    var form = govde.querySelector('.giris-form');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var k = form.querySelector('#kullanici').value, sf = form.querySelector('#sifre').value;
      if (!k.trim() || !sf) { form.querySelector('.uyari').innerHTML = 'Vul je gebruikersnaam en wachtwoord in. <span class="tr" lang="tr">Kullanıcı adını ve şifreni yaz.</span>'; return; }
      var d = form.querySelector('button'); d.disabled = true; d.innerHTML = 'Bezig…<small>Giriş yapılıyor…</small>';
      window.TABLO.girisYap(k, sf).then(tamam, function (x) {
        var m = /TOO_MANY/.test(x.kod) ? 'Te vaak geprobeerd. Wacht even en probeer het later opnieuw. <span class="tr" lang="tr">Çok fazla deneme oldu. Biraz bekleyip tekrar dene.</span>'
          : /DISABLED/.test(x.kod) ? 'Dit account is uitgezet. Vraag het aan je leraar. <span class="tr" lang="tr">Bu hesap kapatılmış. Hocana sor.</span>'
          : x.kod === 'AG' ? baglantiHatasi(x)
          : /CONFIGURATION_NOT_FOUND|OPERATION_NOT_ALLOWED|API_KEY|PROJECT_NOT_FOUND/.test(x.kod) ? 'Inloggen is nog niet ingesteld. Vraag het aan je leraar. <span class="tr" lang="tr">Giriş henüz ayarlanmamış. Hocana söyle.</span>'
          : 'Gebruikersnaam of wachtwoord klopt niet. <span class="tr" lang="tr">Kullanıcı adı ya da şifre yanlış.</span>';
        tekrar(m);
        var g = govde.querySelector('#kullanici'); if (g) g.value = k;
        var s2 = govde.querySelector('#sifre'); if (s2) s2.focus({ preventScroll: true });
      });
    });
    if (uyari === undefined) { var ilk = govde.querySelector('#kullanici'); if (ilk && !('ontouchstart' in window)) ilk.focus({ preventScroll: true }); }
  }

  function zorSayfasi(h) {
    var T = window.TABLO, havuz = h.zor || [], adet = Math.min(ZOR.tur, havuz.length);
    var ogr = null, onceki = null;                       // öğrenci { uid, ad } ve haftalık durumu
    var sorular = [], kacan = [], sira = 0, puan = 0, dogru = 0, sayac = null;
    document.title = 'Moeilijke wedstrijd week ' + h.no + ' · Ahi Evran Camii';
    ust.className = 'ust';
    ust.innerHTML = '<div class="kap"><a class="geri" href="#/' + esc(h.id) + '/yaris">‹ Wedstrijd<small class="tr" lang="tr">Yarış</small></a>' +
      '<span class="marka kucuk">Moeilijk<small class="tr" lang="tr">Zor yarış</small></span></div>';
    temizlik.push(function () { clearInterval(sayac); });
    if (!havuz.length || !T) { govde.innerHTML = '<p class="giris">Deze wedstrijd is er nog niet. <span class="tr" lang="tr">Bu yarış henüz hazır değil.</span></p>'; return; }
    if (T.hesap()) yukle(); else girisEkrani();

    // Sayfa iskeleti: başlık, değişen kısım, puan tablosu
    function sayfa(ic) {
      govde.innerHTML = '<div class="yaris"><h1>Moeilijke wedstrijd<span class="tr" lang="tr"> · Zor yarış</span></h1>' + ic + tabloKutusu() + '</div>';
      tabloDoldur(govde, h, ogr ? ogr.uid : null, false);
    }
    function bekle() { sayfa('<section class="blok"><p class="sayac">Laden…<span class="tr" lang="tr"> · Yükleniyor…</span></p></section>'); }
    var hataYazi = baglantiHatasi;

    // ---------- 1. Giriş ----------
    function girisEkrani(uyari) {
      ogr = null;
      sayfa('<p class="giris">' + adet + ' moeilijke vragen over week ' + esc(h.no) + '. Elke dag één kans. Log in met de gebruikersnaam en het wachtwoord van je leraar. ' +
        '<span class="tr" lang="tr">' + esc(h.no) + '. haftadan ' + adet + ' zor soru, her gün bir hak. Hocanın verdiği kullanıcı adı ve şifreyle giriş yap.</span></p>' +
        girisKutusu(uyari));
      girisBagla(yukle, girisEkrani, uyari);
    }

    // ---------- 2. Kim, bugün hakkı var mı? ----------
    function yukle() {
      bekle();
      T.ogrenci().then(function (o) {
        ogr = o;
        return T.durum(h.id, o.uid);
      }).then(function (d) { onceki = d; hazir(); }, function (e) {
        if (e && e.kod === 'LISTEDE_YOK') {
          sayfa('<section class="blok"><p class="uyari">Je account staat nog niet op de klassenlijst. Vraag het aan je leraar. <span class="tr" lang="tr">Hesabın henüz sınıf listesinde değil. Hocana söyle.</span></p>' +
            '<button type="button" class="dugme kucuk cikis">Uitloggen<small>Çıkış</small></button></section>');
          govde.querySelector('.cikis').addEventListener('click', function () { T.cikis(); girisEkrani(); });
        } else if (!T.hesap()) girisEkrani('Log opnieuw in. <span class="tr" lang="tr">Tekrar giriş yap.</span>');
        else {
          sayfa('<section class="blok"><p class="uyari">' + hataYazi(e) + '</p><button type="button" class="dugme kucuk yeniden">Opnieuw proberen<small>Tekrar dene</small></button></section>');
          govde.querySelector('.yeniden').addEventListener('click', yukle);
        }
      });
    }
    function saatYazi() { return T.yeniHak().toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' }); }
    function hazir(uyari) {
      var kim = '<div class="hesap-satir"><span>Ingelogd als <b>' + esc(ogr.ad) + '</b><span class="tr" lang="tr"> · <b>' + esc(ogr.ad) + '</b> olarak girdin</span></span>' +
        '<button type="button" class="dugme kucuk cikis">Uitloggen<small>Çıkış</small></button></div>';
      var enIyi = onceki.puan > 0 ? '<p class="en-iyi">Je beste score deze week: <b>' + onceki.puan + '</b><span class="tr" lang="tr"> · Bu haftaki en iyi puanın: <b>' + onceki.puan + '</b></span></p>' : '';
      var ic = onceki.bugunOynadi
        ? '<section class="blok">' + kim + enIyi + '<div class="geri-bildirim"><b>Je hebt vandaag al gespeeld · Bugünkü hakkını kullandın</b>' +
            '<p>Morgen na ' + saatYazi() + ' mag je weer. Lees intussen de lessen nog eens door.</p><p class="tr" lang="tr">Yarın ' + saatYazi() + '’den sonra tekrar oynayabilirsin. Bu arada dersleri bir daha oku.</p></div>' +
            '<div class="yaris-dugmeler"><a class="dugme" href="#/' + esc(h.id) + '">Naar de lessen<small>Derslere git</small></a></div></section>'
        : '<section class="blok">' + kim + enIyi +
            '<p>' + adet + ' moeilijke vragen, ' + ZOR.sure + ' seconden per vraag. Goed is ' + ZOR.puan + ' punten, snel antwoorden geeft tot ' + ZOR.hiz + ' extra. Het goede antwoord zie je niet: zoek het daarna op in de les.</p>' +
            '<p class="tr" lang="tr">' + adet + ' zor soru, her soruya ' + ZOR.sure + ' saniye. Doğru cevap ' + ZOR.puan + ' puan, hızlı cevap ' + ZOR.hiz + ' puana kadar ek puan. Doğru cevap gösterilmez: sonra derste bul.</p>' +
            '<p class="not gizlilik"><b>Eén kans per dag.</b> Je kans telt zodra je op Start drukt. Stop je halverwege, dan is je kans voor vandaag op. Je beste score van de week komt op het scorebord. ' +
            '<span class="tr" lang="tr"><b>Günde bir hak.</b> Başla’ya bastığın an hakkın sayılır. Yarıda bırakırsan bugünkü hakkın gider. Haftanın en iyi puanın tabloya yazılır.</span></p>' +
            '<p class="uyari" role="alert">' + (uyari || '') + '</p>' +
            '<button type="button" class="dugme ana buyuk zor-basla">Start<small>Başla</small></button></section>';
      sayfa(ic);
      govde.querySelector('.cikis').addEventListener('click', function () { T.cikis(); girisEkrani(); });
      var b = govde.querySelector('.zor-basla');
      if (b) b.addEventListener('click', function () {
        b.disabled = true; b.innerHTML = 'Bezig…<small>Hazırlanıyor…</small>';
        T.basla(h.id, ogr, onceki).then(oyna, function (e) {
          // Reddedildiyse büyük ihtimalle bugün başka bir cihazdan oynandı: durumu yeniden oku
          T.durum(h.id, ogr.uid).then(function (d) { onceki = d; hazir(d.bugunOynadi ? undefined : hataYazi(e)); }, function () { hazir(hataYazi(e)); });
        });
      });
    }

    // ---------- 3. Oyun ----------
    function oyna() {
      sorular = zorSec(havuz, adet); kacan = []; sira = 0; puan = 0; dogru = 0;
      soru();
    }
    function soru() {
      var z = sorular[sira], bas = Date.now(), bitti = false;
      var konu = h.konular.filter(function (k) { return k.id === z.konu; })[0] || h.konular[0];
      // Hangi şıkkın doğru olduğu sayfaya yazılmaz, sadece burada bilinir
      var secenekler = karistir(z.secenekler.map(function (x, i) { return { x: x, dogru: i === z.dogru }; }));
      govde.innerHTML = '<div class="yaris oyunda renk-' + esc(konu.renk) + '">' +
        '<div class="yaris-ust"><div class="kim"><small>Speler<span class="tr" lang="tr"> · Oyuncu</span></small><b>' + esc(ogr.ad) + '</b></div>' +
        '<div class="tur-no"><b>' + puan + '</b><small>Vraag ' + (sira + 1) + ' / ' + sorular.length + '<span class="tr" lang="tr"> · Soru ' + (sira + 1) + ' / ' + sorular.length + '</span></small></div></div>' +
        '<div class="sure" role="timer" aria-label="Tijd · Süre"><div class="sure-yol"><div class="sure-cubuk"></div></div><span class="sure-sn">' + ZOR.sure + '</span></div>' +
        '<section class="blok oyun"><p class="konu-etiket">' + nl(konu.kisa) + '<span class="tr" lang="tr"> · ' + tr(konu.kisa) + '</span></p>' +
        '<div class="soru">' + soruAr(z.ar) + iki(z.soru) + '</div><div class="secenekler">' +
        secenekler.map(function (c, i) { return '<button type="button" class="secenek" data-i="' + i + '">' + ikiSatir(c.x) + '</button>'; }).join('') +
        '</div><div class="sonuc" role="status"></div></section></div>';
      window.scrollTo(0, 0);
      var cubuk = govde.querySelector('.sure-cubuk'), sn = govde.querySelector('.sure-sn'), sureKutu = govde.querySelector('.sure');
      function kalan() { return Math.max(0, ZOR.sure - (Date.now() - bas) / 1000); }
      clearInterval(sayac);
      var tiktak = window.SES ? SES.sayac() : function () {};
      sayac = setInterval(function () {
        var k = kalan();
        cubuk.style.transform = 'scaleX(' + (k / ZOR.sure) + ')';
        sn.textContent = Math.ceil(k);
        sureKutu.classList.toggle('az', k <= 5);
        tiktak(k);
        if (k <= 0) cevap(null);
      }, 100);
      govde.querySelectorAll('.secenek').forEach(function (d) { d.addEventListener('click', function () { cevap(d); }); });

      function cevap(d) {
        if (bitti) return;
        bitti = true;
        clearInterval(sayac);
        var k = kalan(), iyi = !!d && secenekler[Number(d.dataset.i)].dogru;
        if (window.SES) SES.cal(iyi ? 'dogru' : d ? 'yanlis' : 'sure');
        var kazanc = iyi ? ZOR.puan + Math.round(ZOR.hiz * k / ZOR.sure) : 0;
        puan += kazanc; if (iyi) dogru++; else kacan.push(z);
        // Doğru şık gösterilmez: sadece çocuğun seçtiği şık yeşil ya da kırmızı olur
        govde.querySelectorAll('.secenek').forEach(function (x) { x.disabled = true; if (x === d) x.classList.add(iyi ? 'dogru' : 'yanlis'); });
        govde.querySelector('.tur-no b').textContent = puan;
        var son = sira + 1 >= sorular.length;
        govde.querySelector('.sonuc').innerHTML = '<div class="geri-bildirim ' + (iyi ? 'dogru' : 'yanlis') + '"><b>' +
          (iyi ? '+' + kazanc + ' · Goed! · Doğru!' : d ? 'Helaas! · Olmadı!' : 'Tijd is om! · Süre doldu!') + '</b>' +
          (iyi ? '' : '<p>Het goede antwoord zie je niet. Zoek het na de wedstrijd op in de les.</p><p class="tr" lang="tr">Doğru cevap gösterilmez. Yarıştan sonra derste bul.</p>') + '</div>' +
          '<button type="button" class="dugme ana buyuk sonraki">' + (son ? 'Uitslag<small>Sonuç</small>' : 'Volgende<small>Sonraki</small>') + '</button>';
        var dugme = govde.querySelector('.sonraki');
        dugme.addEventListener('click', function () { sira++; if (son) kaydet(); else soru(); });
        dugme.focus({ preventScroll: true });
        dugme.scrollIntoView({ block: 'nearest' });
      }
    }

    // ---------- 4. Kaydet ve sonuç ----------
    function kaydet(hata) {
      govde.innerHTML = '<div class="yaris sonuc-ekrani"><div class="kazanan"><p class="sayac">' + esc(ogr.ad) + '</p><p class="kim-buyuk">' + puan + '</p>' +
        '<p class="hazir-yazi">' + dogru + ' / ' + sorular.length + ' goed<span class="tr" lang="tr">' + dogru + ' / ' + sorular.length + ' doğru</span></p></div>' +
        '<section class="blok kayit">' + (hata
          ? '<p class="uyari">Opslaan is niet gelukt. ' + hataYazi(hata) + '</p><button type="button" class="dugme ana buyuk yeniden">Opnieuw opslaan<small>Tekrar kaydet</small></button>'
          : '<p class="sayac">Opslaan…<span class="tr" lang="tr"> · Kaydediliyor…</span></p>') + '</section></div>';
      window.scrollTo(0, 0);
      if (hata) { govde.querySelector('.yeniden').addEventListener('click', function () { kaydet(); }); return; }
      T.bitir(h.id, ogr, onceki, puan, dogru).then(sonuc, function (e) {
        // 403: süre aşıldı ya da deneme zaten kapandı; tekrar denemek işe yaramaz
        if (e && e.durum === 403) sonuc(null); else kaydet(e);
      });
    }
    function sonuc(r) {
      rozetOlay('zor', { dogru: dogru });
      if (window.SES) SES.cal(r && r.rekor ? 'rekor' : 'bitis');
      var mesaj = !r
        ? '<div class="geri-bildirim yanlis"><b>Niet opgeslagen · Kaydedilemedi</b><p>Deze ronde duurde te lang of was al afgesloten.</p><p class="tr" lang="tr">Bu tur çok uzun sürdü ya da zaten kapanmıştı.</p></div>'
        : r.rekor
          ? '<div class="geri-bildirim dogru"><b>Opgeslagen! Je beste score van deze week · Kaydedildi! Bu haftaki en iyi puanın</b><p>Je staat op het scorebord.</p><p class="tr" lang="tr">Tablodasın.</p></div>'
          : '<div class="geri-bildirim"><b>Opgeslagen · Kaydedildi</b><p>Je beste score deze week blijft ' + r.enIyi + '.</p><p class="tr" lang="tr">Bu haftaki en iyi puanın ' + r.enIyi + ' olarak kalıyor.</p></div>';
      var kutu = govde.querySelector('.kayit');
      kutu.innerHTML = mesaj + '<p class="not">Morgen na ' + saatYazi() + ' mag je weer. <span class="tr" lang="tr">Yarın ' + saatYazi() + '’den sonra tekrar oynayabilirsin.</span></p>' +
        '<div class="yaris-dugmeler"><a class="dugme" href="#/' + esc(h.id) + '">Naar de lessen<small>Derslere git</small></a></div>';
      kutu.insertAdjacentHTML('afterend', kacanlar() + tabloKutusu());
      tabloDoldur(govde, h, ogr.uid, true);
    }

    // Bilemediği sorular, cevapsız. Her sorunun yanında cevabı bulacağı konu.
    function kacanlar() {
      if (!kacan.length) return '<section class="blok kacan"><h3>Alles goed!<small class="tr" lang="tr">Hepsi doğru!</small></h3></section>';
      return '<section class="blok kacan"><h3>Deze vragen had je niet goed<small class="tr" lang="tr">Bu soruları bilemedin</small></h3>' +
        '<p class="not">Zoek het antwoord op in de les. <span class="tr" lang="tr">Cevabı derste bul.</span></p><ol class="kacan-liste">' +
        kacan.map(function (z) {
          var k = h.konular.filter(function (x) { return x.id === z.konu; })[0] || h.konular[0];
          return '<li class="renk-' + esc(k.renk) + '"><div class="soru">' + soruAr(z.ar) + iki(z.soru) + '</div>' +
            '<a class="kacan-git" href="#/' + esc(h.id) + '/' + esc(k.id) + '">Zoek op: ' + nl(k.kisa) + '<small>Derste bul: ' + tr(k.kisa) + '</small></a></li>';
        }).join('') + '</ol></section>';
    }
  }

  // =========================================================
  // Haftanın açılışı ve hoca kodu
  // Bu bir telefon kilididir: hafta dosyası GitHub'da açık durur,
  // telefonun saatini ileri alan da görebilir. 13-14 yaş için yeterli.
  // =========================================================
  var HOCA_OZET = 'r0s1ea';          // hoca kodunun özeti; kodun kendisi hiçbir dosyada yazmaz
  var hocaAcik = false;              // sessionStorage çalışmazsa yedek
  var kilitGorundu = false;          // sayfada kilitli bir şey var mı (açılış saatinde sayfa yenilenir)
  var KILIT = '<svg class="kilit-simge" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 10V7a5 5 0 0 1 10 0v3h1a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2zm2 0h6V7a3 3 0 0 0-6 0z"/></svg>';

  // '2026-11-28T13:00' Hollanda saatiyle hangi an? (yaz ve kış saati dahil)
  function hollandaZamani(s) {
    var m = /^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)$/.exec(String(s || ''));
    if (!m) return NaN;
    var yerel = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
    try {
      var f = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Amsterdam', hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' });
      var fark = function (t) { var p = {}; f.formatToParts(new Date(t)).forEach(function (x) { p[x.type] = Number(x.value); }); return Date.UTC(p.year, p.month - 1, p.day, p.hour % 24, p.minute) - t; };
      return yerel - fark(yerel - fark(yerel));
    } catch (e) { return new Date(s).getTime(); }
  }
  function acilisi(h) { return h && h.acilis ? hollandaZamani(h.acilis) : 0; }
  function hocaModu() { if (hocaAcik) return true; try { return sessionStorage.getItem('dersler-hoca') === '1'; } catch (e) { return false; } }
  function hocaAyarla(ac) { hocaAcik = ac; try { if (ac) sessionStorage.setItem('dersler-hoca', '1'); else sessionStorage.removeItem('dersler-hoca'); } catch (e) {} }
  function kilitBekliyor(h) { return acilisi(h) > Date.now(); }           // öğrenciler için henüz açılmadı
  function kilitli(h) { return kilitBekliyor(h) && !hocaModu(); }
  function kuralHaftasi(k) { return k && k.hafta ? D.haftalar['hafta-' + k.hafta] : null; }
  function kuralKilitli(k) { return kilitli(kuralHaftasi(k)); }
  function acilisYazi(t) {
    var d = new Date(t);
    function y(dil, o) { try { return d.toLocaleString(dil, Object.assign({ timeZone: 'Europe/Amsterdam' }, o)); } catch (e) { return d.toLocaleString(dil, o); } }
    var gun = { weekday: 'long', day: 'numeric', month: 'long' }, kisa = { day: 'numeric', month: 'long' }, saat = { hour: '2-digit', minute: '2-digit' };
    return { nl: y('nl-NL', gun) + ' om ' + y('nl-NL', saat), tr: y('tr-TR', gun) + ', saat ' + y('tr-TR', saat), kisaNl: y('nl-NL', kisa), kisaTr: y('tr-TR', kisa) };
  }
  function kalanYazi(t) {
    var dk = Math.max(1, Math.ceil((t - Date.now()) / 60000));
    if (dk > 36 * 60) { var g = Math.round(dk / 1440); return 'Nog ' + g + ' dagen<span class="tr" lang="tr"> · ' + g + ' gün kaldı</span>'; }
    if (dk > 90) { var s = Math.round(dk / 60); return 'Nog ' + s + ' uur<span class="tr" lang="tr"> · ' + s + ' saat kaldı</span>'; }
    return 'Nog ' + dk + (dk === 1 ? ' minuut' : ' minuten') + '<span class="tr" lang="tr"> · ' + dk + ' dakika kaldı</span>';
  }
  function kilitKarti(h) {
    var a = acilisYazi(acilisi(h));
    kilitGorundu = true;
    return '<a class="hafta-kart kilitli" href="#/' + esc(h.id) + '">' +
      '<div class="hafta-no"><span>Week</span><b>' + esc(h.no) + '</b><small class="tr" lang="tr">' + esc(h.no) + '. hafta</small></div>' +
      '<div class="hafta-bilgi"><span class="rozet kilit-rozet">' + KILIT + 'Nog op slot<span class="tr" lang="tr"> · Henüz kilitli</span></span>' +
      '<p class="kilit-yazi">Gaat open op ' + a.nl + ', na de les.<small class="tr" lang="tr">' + a.tr + ', dersten sonra açılır.</small></p></div></a>';
  }
  // Kilitli hafta ya da kural: ne zaman açılacağı, kalan süre ve hoca girişi
  function kilitSayfasi(o) {
    var a = acilisYazi(o.t);
    kilitGorundu = true;
    govde.innerHTML = '<section class="kilit-sayfa">' + KILIT.replace('kilit-simge', 'kilit-simge buyuk') +
      '<h1>' + o.baslikNl + '<span class="tr" lang="tr">' + o.baslikTr + '</span></h1>' +
      (o.notNl ? '<p>' + o.notNl + ' <span class="tr" lang="tr">' + o.notTr + '</span></p>' : '') +
      '<p class="kilit-zaman"><b>Gaat open op ' + a.nl + ', na de les.</b><small class="tr" lang="tr">' + a.tr + ', dersten sonra açılır.</small></p>' +
      '<p class="kilit-kalan">' + kalanYazi(o.t) + '</p>' +
      '<p>Tot in de les! <span class="tr" lang="tr">Derste görüşürüz!</span></p>' +
      '<details class="hoca-giris"><summary>Leraar?<span class="tr" lang="tr"> · Hoca mısın?</span></summary>' +
      '<form class="giris-form" autocomplete="off" novalidate><label for="hoca-kod">Leraarcode<span class="tr" lang="tr"> · Hoca kodu</span></label>' +
      '<input id="hoca-kod" type="password" inputmode="numeric" autocomplete="off" maxlength="12">' +
      '<button class="dugme ana" type="submit">Open op dit scherm<small>Bu ekranda aç</small></button>' +
      '<p class="uyari" role="alert"></p>' +
      '<p class="hoca-not">Alleen op dit scherm, tot je de browser sluit. <span class="tr" lang="tr">Sadece bu ekranda, tarayıcıyı kapatana kadar.</span></p></form></details></section>';
    var form = govde.querySelector('.hoca-giris form'), giris = form.querySelector('input');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (ozetle('ahi-evran-hoca:' + giris.value.trim()) === HOCA_OZET) { hocaAyarla(true); yonlendir(); return; }
      form.querySelector('.uyari').innerHTML = 'Verkeerde code. <span class="tr" lang="tr">Kod yanlış.</span>';
      giris.value = ''; giris.focus();
    });
  }
  function haftaKilidi(h) {
    document.title = 'Week ' + h.no + ' · Ahi Evran Camii';
    ustGeri('#/', 'Alle weken', 'Tüm haftalar', 'Week ' + esc(h.no), esc(h.no) + '. hafta');
    kilitSayfasi({ t: acilisi(h), baslikNl: 'Week ' + esc(h.no) + ' is nog op slot', baslikTr: esc(h.no) + '. hafta henüz kilitli' });
  }
  function kuralKilidi(kural) {
    var i = D.tecvid.kurallar.indexOf(kural), h = kuralHaftasi(kural);
    document.title = nl(kural.ad) + ' · Tecvid';
    ustGeri('#/tecvid', 'Alle regels', 'Bütün kurallar', 'Regel ' + (i + 1), (i + 1) + '. kural');
    kilitSayfasi({ t: acilisi(h), baslikNl: nl(kural.ad) + ' is nog op slot', baslikTr: tr(kural.ad) + ' henüz kilitli',
      notNl: 'Deze regel leren we in week ' + esc(h.no) + '.', notTr: 'Bu kuralı ' + esc(h.no) + '. haftada öğreniyoruz.' });
  }
  // Hoca modu açıkken ve kilitli bir hafta varken üstte görünür, "Kapat" kilitleri geri getirir.
  var hocaKutu = document.createElement('div');
  hocaKutu.className = 'kap hoca-kap'; hocaKutu.hidden = true;
  govde.parentNode.insertBefore(hocaKutu, govde);
  function hocaSeridi() {
    var goster = hocaModu() && D.sira.some(function (id) { return kilitBekliyor(D.haftalar[id]); });
    hocaKutu.hidden = !goster;
    if (!goster) { hocaKutu.innerHTML = ''; return; }
    hocaKutu.innerHTML = '<div class="hoca-serit" role="status">' + KILIT + '<span>Leraarmodus: wat nog op slot is, staat open op dit scherm.<small class="tr" lang="tr">Hoca modu: kilitli olanlar bu ekranda açık.</small></span>' +
      '<button type="button" class="hoca-kapat">Sluiten<small>Kapat</small></button></div>';
    hocaKutu.querySelector('.hoca-kapat').addEventListener('click', function () { hocaAyarla(false); yonlendir(); });
  }
  // Kilitli bir şey görünüyorsa açılış saatinde sayfayı kendiliğinden yeniler.
  function acilistaYenile() {
    if (!kilitGorundu) return;
    var simdi = Date.now(), en = 0;
    D.sira.forEach(function (id) { var t = acilisi(D.haftalar[id]); if (t > simdi && (!en || t < en)) en = t; });
    if (!en || en - simdi > 2e9) return;
    var z = setTimeout(yonlendir, en - simdi + 1000);
    temizlik.push(function () { clearTimeout(z); });
  }

  // =========================================================
  // Canlı yarış: derste büyük ekran + çocukların telefonları
  //   Hoca büyük ekranda "hoca" hesabıyla girer, haftayı seçip yarışı açar; ekranda 4 haneli kod çıkar.
  //   Çocuk telefonda hesapsız katılır: kodu ve adını yazar. Hoca lobide bir ismi çıkarabilir.
  //   Soru büyük ekranda, cevap telefonda. Yeni yarış açılınca öncekiler ve isimler silinir.
  //   Doğru cevap 500-1000 puan: ne kadar hızlıysa o kadar çok. Puanı hocanın ekranı hesaplar.
  //   Yarım kalan yarış (ekran yenilenirse) bu cihazda saklanır: dersler-canli.
  // =========================================================
  var CANLI = { adetler: [10, 15, 20], sureler: [15, 20, 30], enAz: 500, enCok: 1000, okuma: 1000, lobiOkuma: 2000, pay: 2500 };
  var SEKILLER = [
    '<path d="M15.6 3.1A9.2 9.2 0 1 0 21 15.5 7.4 7.4 0 0 1 15.6 3.1z"/>',                                                         // hilal
    '<rect x="5.6" y="5.6" width="12.8" height="12.8"/><rect x="5.6" y="5.6" width="12.8" height="12.8" transform="rotate(45 12 12)"/>', // sekiz köşeli yıldız
    '<path d="M12 2.4C8.1 7.9 5.4 11.4 5.4 15a6.6 6.6 0 0 0 13.2 0c0-3.6-2.7-7.1-6.6-12.6z"/>',                                       // damla
    '<path d="M12 2.4l8.6 5v9.9L12 21.6l-8.6-4.9V7.4z"/>',                                                                              // altıgen
  ];
  function sekil(i) { return '<svg class="sekil" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">' + SEKILLER[i] + '</svg>'; }
  function canliPlanOku() { return oku('dersler-canli', null); }
  function canliPlanYaz(p) { if (p) yaz('dersler-canli', p); else { try { localStorage.removeItem('dersler-canli'); } catch (e) {} } }

  // Bir yarışın soruları: { konu, soru{nl,tr}, ar, kaynak, tur, secenekler[{nl,tr}], dogru, aciklama }
  function canliSoru(h, konuId, soru, secenekler, dogru, aciklama, ar) {
    var k = h.konular.filter(function (x) { return x.id === konuId; })[0] || h.konular[0];
    var l = karistir(secenekler.map(function (x, i) { return { x: x, d: i === dogru }; }));
    return { konu: { nl: nl(k.kisa), tr: tr(k.kisa), renk: k.renk }, soru: { nl: nl(soru), tr: tr(soru) }, ar: ar || '', kaynak: '', tur: '',
      secenekler: l.map(function (c) { return { nl: nl(c.x), tr: tr(c.x) }; }),
      dogru: l.map(function (c) { return c.d; }).indexOf(true),
      aciklama: aciklama ? { nl: nl(aciklama), tr: tr(aciklama) } : null };
  }
  function canliMedd(s) {
    // Canlı yarışta en çok 4 seçenek: doğru tür her zaman kalır, fazlası rastgele çıkar
    var w = s.medd, t = s.secenekler.slice();
    while (t.length > 4) { var i = Math.floor(Math.random() * t.length); if (t[i] !== w.tur) t.splice(i, 1); }
    return { konu: { nl: nl(s.konu.kisa), tr: tr(s.konu.kisa), renk: s.konu.renk }, soru: { nl: 'Welke medd zie je?', tr: 'Hangi med?' },
      ar: w.yazi, kaynak: w.kaynak || '', tur: w.tur,
      secenekler: t.map(function (x) { return { nl: MEDD[x].ad, tr: '' }; }), dogru: t.indexOf(w.tur),
      aciklama: { nl: MEDD[w.tur].neden.nl + ' Betekenis: ' + w.nl + '.', tr: MEDD[w.tur].neden.tr + ' Anlamı: ' + w.tr + '.' } };
  }
  function canliSorular(h, zor, adet) {
    var l = zor
      ? zorSec(h.zor || [], Math.min(adet, (h.zor || []).length)).map(function (z) { return canliSoru(h, z.konu, z.soru, z.secenekler, z.dogru, z.aciklama, z.ar); })
      : soruSec(yarisSorulari(h), adet).map(function (s) { return s.medd ? canliMedd(s) : canliSoru(h, s.konu.id, s.soru.soru, s.soru.secenekler, s.soru.dogru, s.soru.aciklama, s.soru.ar); });
    return l.filter(function (s) { return s.secenekler.length >= 2 && s.secenekler.length <= 4 && s.dogru >= 0; });
  }
  function canliSiralama(oyuncular) {
    return Object.keys(oyuncular || {}).map(function (uid) { var o = oyuncular[uid]; return { uid: uid, ad: o.ad, puan: o.puan || 0, son: o.son || 0, dogru: !!o.dogru, secim: o.secim }; })
      .sort(function (a, b) { return b.puan - a.puan || String(a.ad).localeCompare(String(b.ad)); });
  }
  // Seçenek kutuları; dogru >= 0 ise doğru olan işaretli, dagilim varsa kaç kişinin seçtiği
  function canliSecenekler(secenekler, dogru, dagilim) {
    var enCok = dagilim ? Math.max.apply(null, dagilim.concat([1])) : 1;
    return '<ol class="canli-secenekler n' + secenekler.length + '">' + secenekler.map(function (c, i) {
      return '<li class="cs cs' + i + (dogru >= 0 ? (i === dogru ? ' dogru' : ' soluk') : '') + '">' + sekil(i) +
        '<span class="cs-yazi"><b>' + esc(c.nl) + '</b>' + (c.tr ? '<small lang="tr">' + esc(c.tr) + '</small>' : '') + '</span>' +
        (dagilim ? '<span class="cs-sayi"><i style="--oran:' + ((dagilim[i] || 0) / enCok).toFixed(3) + '"></i><b>' + (dagilim[i] || 0) + '</b></span>' : '') +
        (dogru === i ? '<span class="cs-tik">✓<span class="gizli"> Goed · Doğru</span></span>' : '') + '</li>';
    }).join('') + '</ol>';
  }
  var BONUS_ETIKET = '<span class="bonus-etiket">⭐ Bonusvraag: dubbele punten!<span class="tr" lang="tr">Bonus soru: çift puan!</span></span>';
  function canliSure(sn) {
    return '<div class="sure" role="timer" aria-label="Tijd · Süre"><div class="sure-yol"><div class="sure-cubuk"></div></div><span class="sure-sn">' + sn + '</span></div>';
  }
  var CANLI_AG = '<p class="canli-ag uyari" role="status" hidden>Geen verbinding, we proberen het opnieuw… <span class="tr" lang="tr">Bağlantı yok, tekrar deneniyor…</span></p>';

  function canliSayfasi() {
    var T = window.TABLO, C = T && T.canli;
    var nesil = 0, sayac = null, durdu = false;
    document.title = 'Live wedstrijd · Ahi Evran Camii';
    ustGeri('#/', 'Alle weken', 'Tüm haftalar', 'Live wedstrijd', 'Canlı yarış');
    temizlik.push(function () { durdu = true; nesil++; clearInterval(sayac); document.body.classList.remove('genis'); muzik(null); });
    // Müzik sadece hocanın büyük ekranında (js/ses.js)
    function muzik(ad) { if (window.SES && SES.muzik) SES.muzik(ad); }
    function muzikDugmesi(goster) {
      var kap = ust.querySelector('.kap'), d = kap && kap.querySelector('.muzik-d');
      if (goster && !d && kap && window.SES && SES.muzikDugme) kap.insertBefore(SES.muzikDugme(), kap.querySelector('.ses-d'));
      if (!goster && d) d.remove();
    }
    if (!C) { govde.innerHTML = '<p class="giris">De live wedstrijd is nu niet beschikbaar. <span class="tr" lang="tr">Canlı yarış şu an açılmıyor.</span></p>'; return; }

    // Her ekran değişince nesil artar; eski sayaçlar ve okumalar kendiliğinden durur.
    function yeni() { nesil++; clearInterval(sayac); return nesil; }
    function suAn(n) { return !durdu && n === nesil; }
    function dongu(n, ms, is) {
      var hata = 0;
      (function tur() {
        if (!suAn(n)) return;
        Promise.resolve().then(is).then(function () { hata = 0; ag(true); }, function () { if (++hata >= 3) ag(false); })
          .then(function () { if (suAn(n)) setTimeout(tur, typeof ms === 'function' ? ms() : ms); });
      })();
    }
    function ag(var_) { var el = govde.querySelector('.canli-ag'); if (el) el.hidden = var_; }
    function yukleniyor() { govde.innerHTML = '<div class="canli"><p class="sayac">Laden…<span class="tr" lang="tr"> · Yükleniyor…</span></p></div>'; }
    function yetkiYok(e) { return e && e.durum === 403 ? 'Geen toegang. Zijn de nieuwe regels in Firebase gepubliceerd? <span class="tr" lang="tr">Yetki yok. Yeni kurallar Firebase’de yayınlandı mı?</span>' : baglantiHatasi(e); }
    function hataEkrani(e, yeniden) {
      yeni();
      govde.innerHTML = '<div class="canli"><section class="blok"><p class="uyari">' + yetkiYok(e) + '</p><button type="button" class="dugme kucuk yeniden">Opnieuw proberen<small>Tekrar dene</small></button></section></div>';
      govde.querySelector('.yeniden').addEventListener('click', yeniden);
    }
    function hocaMi() { return (T.hesap() || {}).kullanici === 'hoca'; }

    // Hoca girişi: çocuk ekranının altındaki "Hoca mısın?" ile açılır
    function hocaGiris(uyari) {
      yeni();
      govde.innerHTML = '<div class="canli"><h1>Leraar<span class="tr" lang="tr"> · Hoca girişi</span></h1>' +
        '<p class="giris">Log in met het leraaraccount om een wedstrijd te openen. <span class="tr" lang="tr">Yarış açmak için hoca hesabıyla gir.</span></p>' +
        girisKutusu(uyari) + '<p class="not"><button type="button" class="dugme kucuk geri-d">Terug<small>Geri</small></button></p></div>';
      girisBagla(function () {
        if (hocaMi()) hocaBasla();
        else { T.cikis(); hocaGiris('Dit is geen leraaraccount. <span class="tr" lang="tr">Bu bir hoca hesabı değil.</span>'); }
      }, hocaGiris, uyari);
      govde.querySelector('.geri-d').addEventListener('click', function () { ogrenciBasla(); });
    }

    // =====================================================
    // Hoca: büyük ekran
    // =====================================================
    var plan = null, oyun = null;      // plan: kod, sorular ve sıra (bu cihazda); oyun: sunucudaki durum
    function planKaydet() { plan.oyun = oyun; canliPlanYaz(plan); }

    function hocaBasla() {
      document.body.classList.add('genis');
      setTimeout(function () { if (!durdu) muzikDugmesi(true); }, 0);     // üst şerit (hoparlör) hazır olunca
      var n = yeni(), p = canliPlanOku();
      yukleniyor();
      (p && p.pin && p.oyun ? C.oyun(p.pin) : Promise.resolve(null)).then(function (o) {
        if (!suAn(n)) return;
        kurulum(o && o.durum !== 'bitti' ? p : null);
      }, function (e) { hataEkrani(e, hocaBasla); });
    }

    function varsayilanHafta() {
      var l = grupHaftalari();
      if (!l.length) l = D.sira.filter(function (id) { return D.haftalar[id]; });
      for (var i = 0; i < l.length; i++) if (kilitBekliyor(D.haftalar[l[i]])) return l[i];     // bugünün dersi: henüz açılmamış ilk hafta
      return l[l.length - 1];
    }
    function kurulum(yarim) {
      var n = yeni();
      muzik(null);
      var secim = { hafta: varsayilanHafta(), zor: false, adet: 10, sure: 20 };
      function dugmeler(ad, l) {
        return '<div class="kies" role="group">' + l.map(function (x) {
          return '<button type="button" class="kies-d" data-a="' + ad + '" data-v="' + esc(x.v) + '" aria-pressed="' + (String(secim[ad]) === String(x.v)) + '"' + (x.kapali ? ' disabled' : '') + '>' + x.nl + '<small>' + x.tr + '</small></button>';
        }).join('') + '</div>';
      }
      function ciz() {
        var h = D.haftalar[secim.hafta];
        if (!(h.zor || []).length) secim.zor = false;
        govde.innerHTML = '<div class="canli hoca-ekran kurulum"><h1>Live wedstrijd<span class="tr" lang="tr"> · Canlı yarış</span></h1>' +
          '<p class="giris">De vragen komen op dit scherm, de kinderen antwoorden op hun telefoon. Hoe sneller het goede antwoord, hoe meer punten. ' +
          '<span class="tr" lang="tr">Sorular bu ekranda, çocuklar telefondan cevaplar. Doğru cevap ne kadar hızlıysa o kadar çok puan.</span></p>' +
          (yarim ? '<section class="blok yarim"><p><b>Er is nog een wedstrijd bezig (code ' + esc(yarim.pin) + ').</b> <span class="tr" lang="tr">Yarım kalan bir yarış var (kod ' + esc(yarim.pin) + ').</span></p>' +
            '<button type="button" class="dugme ana devam">Verder spelen<small>Devam et</small></button></section>' : '') +
          '<section class="blok"><h3>Week<small class="tr" lang="tr">Hafta</small></h3>' +
          dugmeler('hafta', (grupHaftalari().length ? grupHaftalari() : D.sira.filter(function (id) { return D.haftalar[id]; })).slice().reverse().map(function (id) {
            var x = D.haftalar[id], g = grupAdi(x);
            return { v: id, nl: 'Week ' + esc(x.no) + (g ? ' · ' + esc(g.ad.nl) : ''), tr: esc(x.no) + '. hafta' + (g ? ' · ' + esc(g.ad.tr) : '') };
          })) +
          '<h3>Vragen<small class="tr" lang="tr">Sorular</small></h3>' +
          dugmeler('zor', [{ v: false, nl: 'Normaal', tr: 'Normal' }, { v: true, nl: 'Moeilijk', tr: 'Zor', kapali: !(h.zor || []).length }]) +
          '<h3>Aantal vragen<small class="tr" lang="tr">Kaç soru</small></h3>' +
          dugmeler('adet', CANLI.adetler.map(function (a) { return { v: a, nl: String(a), tr: 'soru' }; })) +
          '<h3>Tijd per vraag<small class="tr" lang="tr">Soru başına süre</small></h3>' +
          dugmeler('sure', CANLI.sureler.map(function (a) { return { v: a, nl: a + ' sec', tr: a + ' sn' }; })) +
          '<p class="uyari" role="alert"></p>' +
          '<button type="button" class="dugme ana buyuk ac">Wedstrijd openen<small>Yarışı aç</small></button></section>' +
          '<p class="not">Ingelogd als leraar. <span class="tr" lang="tr">Hoca olarak giriş yapıldı.</span> <button type="button" class="dugme kucuk cikis">Uitloggen<small>Çıkış</small></button></p></div>';
        govde.querySelectorAll('.kies-d').forEach(function (d) {
          d.addEventListener('click', function () {
            var v = d.dataset.v; secim[d.dataset.a] = d.dataset.a === 'hafta' ? v : d.dataset.a === 'zor' ? v === 'true' : Number(v);
            ciz();
          });
        });
        govde.querySelector('.ac').addEventListener('click', ac);
        var dv = govde.querySelector('.devam');
        if (dv) dv.addEventListener('click', function () { plan = yarim; oyun = yarim.oyun; devamEt(); });
        govde.querySelector('.cikis').addEventListener('click', function () { T.cikis(); document.body.classList.remove('genis'); ogrenciBasla(); });
      }
      function ac() {
        var h = D.haftalar[secim.hafta], sorular = canliSorular(h, secim.zor, secim.adet);
        var d = govde.querySelector('.ac'), uy = govde.querySelector('.uyari');
        if (!sorular.length) { uy.innerHTML = 'Deze week heeft nog geen vragen. <span class="tr" lang="tr">Bu haftanın henüz sorusu yok.</span>'; return; }
        d.disabled = true; d.innerHTML = 'Bezig…<small>Açılıyor…</small>';
        var pin;
        do { pin = String(1000 + Math.floor(Math.random() * 9000)); } while (yarim && pin === yarim.pin);
        plan = { pin: pin, hafta: h.id, sorular: sorular, no: 0 };
        oyun = { pin: pin, durum: 'bekle', hafta: h.id, no: -1, toplam: sorular.length, sure: secim.sure, secenek: 0, basla: null,
          soru: null, secenekler: [], dogruSecim: -1, dagilim: [], oyuncular: {} };
        // Önceki yarışlar ve isimler silinir, sonra yenisi açılır
        C.temizle().then(function () { return C.yaz(pin, oyun, false); }).then(function () {
          if (!suAn(n)) return;
          planKaydet(); lobi();
        }, function (e) {
          if (!suAn(n)) return;
          d.disabled = false; d.innerHTML = 'Wedstrijd openen<small>Yarışı aç</small>';
          uy.innerHTML = yetkiYok(e);
        });
      }
      ciz();
    }
    function devamEt() {
      if (oyun.durum === 'bekle') lobi();
      else if (oyun.durum === 'soru') topla();
      else if (oyun.durum === 'cevap') sonucEkrani();
      else podyum();
    }

    function lobi() {
      var n = yeni(), katilan = [];
      muzik('lobi');
      var adres = location.host + location.pathname.replace(/index\.html$/, '');
      govde.innerHTML = '<div class="canli hoca-ekran lobi">' +
        '<div class="pin-kutu"><p>Code<span class="tr" lang="tr"> · Kod</span></p><b class="pin" aria-label="Code ' + esc(oyun.pin) + '">' + esc(oyun.pin) + '</b>' +
        '<p class="nasil">Op je telefoon: open de site, tik op <b>Live wedstrijd</b>, typ de code en je naam.<span class="tr" lang="tr">Telefonunda siteyi aç, <b>Canlı yarış</b>’a dokun, kodu ve adını yaz.</span></p>' +
        '<p class="adres">' + esc(adres) + '</p></div>' +
        '<div class="lobi-alt"><h2><span class="oyuncu-sayi">0</span> spelers<span class="tr" lang="tr"> · oyuncu</span></h2>' +
        '<ul class="oyuncular canli-oyuncular" aria-live="polite"></ul>' +
        '<p class="not bos-not">Nog niemand. Wacht even… <span class="tr" lang="tr">Henüz kimse yok. Biraz bekle…</span></p>' +
        '<p class="not cikar-not" hidden>Tik op ✕ om een naam weg te halen. <span class="tr" lang="tr">Bir ismi çıkarmak için ✕’e dokun.</span></p></div>' + CANLI_AG +
        '<div class="canli-dugmeler"><button type="button" class="dugme ana buyuk baslat" disabled>Start de wedstrijd<small>Yarışı başlat</small></button>' +
        '<button type="button" class="dugme kucuk iptal">Stoppen<small>Vazgeç</small></button></div></div>';
      var liste = govde.querySelector('.canli-oyuncular'), bas = govde.querySelector('.baslat'), cikan = {}, sonHtml = '';
      function ciz() {
        var l = katilan.filter(function (p) { return !cikan[p.id]; });
        var html = l.map(function (p) { return '<li data-id="' + esc(p.id) + '">' + esc(p.ad) + '<button type="button" class="cikar" aria-label="' + esc(p.ad) + ' verwijderen · çıkar">✕</button></li>'; }).join('');
        if (sonHtml !== html) { liste.innerHTML = html; sonHtml = html; }      // değişmediyse dokunma (titremesin)
        govde.querySelector('.oyuncu-sayi').textContent = l.length;
        govde.querySelector('.bos-not').hidden = l.length > 0;
        govde.querySelector('.cikar-not').hidden = !l.length;
        bas.disabled = !l.length;
        return l;
      }
      liste.addEventListener('click', function (e) {
        var b = e.target.closest('.cikar'); if (!b) return;
        var id = b.parentNode.dataset.id;
        cikan[id] = 1; ciz();
        C.cikar(oyun.pin, id).catch(function () { delete cikan[id]; ciz(); });
      });
      dongu(n, CANLI.lobiOkuma, function () {
        return C.oyuncular(oyun.pin).then(function (l) {
          if (!suAn(n)) return;
          var once = katilan.length;
          katilan = l.sort(function (a, b) { return (a.zaman || 0) - (b.zaman || 0); });
          ciz();
          if (katilan.length > once && window.SES) SES.cal('adim');
        });
      });
      bas.addEventListener('click', function () {
        ciz().forEach(function (p) { if (!oyun.oyuncular[p.id]) oyun.oyuncular[p.id] = { ad: p.ad, puan: 0, son: 0, dogru: false, secim: -1 }; });
        plan.no = 0; soruBaslat();
      });
      govde.querySelector('.iptal').addEventListener('click', function () {
        var m = yeni();
        C.temizle().then(function () { if (suAn(m)) { canliPlanYaz(null); kurulum(null); } }, function (e) { hataEkrani(e, lobi); });
      });
    }

    function soruBaslat() {
      var n = yeni(), s = plan.sorular[plan.no];
      yukleniyor();
      var o = JSON.parse(JSON.stringify(oyun));
      o.durum = 'soru'; o.no = plan.no; o.secenek = s.secenekler.length; o.dogruSecim = -1; o.dagilim = []; o.basla = null;
      o.soru = { nl: s.soru.nl, tr: s.soru.tr, ar: s.ar || '' }; o.secenekler = s.secenekler;
      C.yaz(o.pin, o, true).then(function (bas) {
        if (!suAn(n)) return;
        o.basla = bas || Date.now(); oyun = o; planKaydet(); soruEkrani();
      }, function (e) { hataEkrani(e, soruBaslat); });
    }
    function canliUst(s) {
      return '<div class="canli-ust"><span class="soru-no">Vraag ' + (oyun.no + 1) + ' / ' + oyun.toplam + '<span class="tr" lang="tr"> · Soru ' + (oyun.no + 1) + ' / ' + oyun.toplam + '</span></span>' +
        (oyun.no + 1 === oyun.toplam ? BONUS_ETIKET : '') +
        '<span class="konu-etiket">' + esc(s.konu.nl) + '<span class="tr" lang="tr"> · ' + esc(s.konu.tr) + '</span></span></div>';
    }
    function canliSoruMetni(s, renkli) {
      return '<div class="canli-soru">' + (s.ar && !s.tur ? soruAr(s.ar) : '') + (s.ar && s.tur ? '<div class="medd-kelime"><div class="kelime-yer">' + kelimeCiz(s.ar, renkli ? true : 'med', renkli && MEDD[s.tur] ? MEDD[s.tur].kopru : false) + '</div>' +
        (s.kaynak ? '<p class="kaynak">' + esc(s.kaynak) + '</p>' : '') + '</div>' : '') +
        '<p class="soru-nl">' + esc(s.soru.nl) + '</p>' + (s.soru.tr ? '<p class="tr soru-tr" lang="tr">' + esc(s.soru.tr) + '</p>' : '') + '</div>';
    }
    function soruEkrani() {
      var n = yeni(), s = plan.sorular[oyun.no], bitis = Date.now() + oyun.sure * 1000, bitti = false;
      var kac = Object.keys(oyun.oyuncular).length;
      muzik('soru');
      govde.innerHTML = '<div class="canli hoca-ekran soru-ekran renk-' + esc(s.konu.renk) + '">' + canliUst(s) + canliSure(oyun.sure) + canliSoruMetni(s, false) +
        canliSecenekler(s.secenekler, -1) +
        '<div class="canli-alt"><span class="cevap-sayi"><b>0</b> / ' + kac + ' antwoorden<span class="tr" lang="tr"> · cevap</span></span>' +
        '<button type="button" class="dugme kucuk erken">Stop de tijd<small>Süreyi bitir</small></button></div>' + CANLI_AG + '</div>';
      var cubuk = govde.querySelector('.sure-cubuk'), sn = govde.querySelector('.sure-sn'), sureKutu = govde.querySelector('.sure');
      var tiktak = window.SES ? SES.sayac() : function () {};
      sayac = setInterval(function () {
        var k = Math.max(0, (bitis - Date.now()) / 1000);
        cubuk.style.transform = 'scaleX(' + (k / oyun.sure) + ')';
        sn.textContent = Math.ceil(k);
        sureKutu.classList.toggle('az', k <= 5);
        tiktak(k);
        if (window.SES && SES.muzikHiz) SES.muzikHiz(k <= 5 ? 1.25 : 1);     // son saniyelerde müzik hızlanır
        if (k <= 0) sureBitti(true);
      }, 100);
      dongu(n, CANLI.okuma, function () {
        return C.cevapSayisi(oyun.pin, oyun.no).then(function (c) {
          if (!suAn(n) || bitti) return;
          govde.querySelector('.cevap-sayi b').textContent = c;
          if (kac && c >= kac) sureBitti(false);
        });
      });
      govde.querySelector('.erken').addEventListener('click', function () { sureBitti(true); });
      // Süre bitince geç kalan cevaplar için kısa bir pay bırakılır
      function sureBitti(bekle) {
        if (bitti) return;
        bitti = true; clearInterval(sayac);
        muzik(null);
        if (window.SES) SES.cal('sure');
        govde.querySelector('.canli-alt').innerHTML = '<span class="cevap-sayi">Tijd is om! Antwoorden tellen…<span class="tr" lang="tr"> · Süre doldu! Cevaplar sayılıyor…</span></span>';
        sn.textContent = '0'; cubuk.style.transform = 'scaleX(0)';
        if (bekle) setTimeout(function () { if (suAn(n)) topla(); }, CANLI.pay); else topla();
      }
    }
    function topla() {
      var n = yeni(), s = plan.sorular[oyun.no];
      var o = JSON.parse(JSON.stringify(oyun)), dag = s.secenekler.map(function () { return 0; });
      C.oyuncular(o.pin).then(function (l) {
        if (!suAn(n)) return;
        Object.keys(o.oyuncular).forEach(function (id) { var x = o.oyuncular[id]; x.son = 0; x.dogru = false; x.secim = -1; });
        l.forEach(function (p) {
          var x = o.oyuncular[p.id] || (o.oyuncular[p.id] = { ad: p.ad, puan: 0, son: 0, dogru: false, secim: -1 });
          x.ad = p.ad;
          if (p.cevapNo !== o.no || !(p.secim >= 0 && p.secim < dag.length)) return;
          dag[p.secim]++; x.secim = p.secim;
          if (p.secim !== s.dogru) return;
          var oran = Math.min(1, Math.max(0, ((p.zaman || o.basla) - o.basla) / (o.sure * 1000)));
          x.son = Math.round(CANLI.enCok - (CANLI.enCok - CANLI.enAz) * oran);
          if (o.no + 1 === o.toplam) x.son *= 2;                  // son soru bonus: çift puan
          x.puan += x.son; x.dogru = true;
        });
        o.durum = 'cevap'; o.dogruSecim = s.dogru; o.dagilim = dag;
        return C.yaz(o.pin, o, false).then(function () { if (!suAn(n)) return; oyun = o; planKaydet(); sonucEkrani(); });
      }).catch(function (e) { if (suAn(n)) hataEkrani(e, topla); });
    }
    function sonucEkrani() {
      var n = yeni(), s = plan.sorular[oyun.no], son = oyun.no + 1 >= oyun.toplam;
      muzik(null);
      var l = canliSiralama(oyun.oyuncular), dogruSay = l.filter(function (x) { return x.dogru; }).length;
      govde.innerHTML = '<div class="canli hoca-ekran sonuc-ekran renk-' + esc(s.konu.renk) + '">' + canliUst(s) + canliSoruMetni(s, true) +
        canliSecenekler(s.secenekler, s.dogru, oyun.dagilim) +
        (s.aciklama ? '<div class="geri-bildirim dogru canli-aciklama"><p>' + esc(s.aciklama.nl) + '</p>' + (s.aciklama.tr ? '<p class="tr" lang="tr">' + esc(s.aciklama.tr) + '</p>' : '') + (s.ar ? dinleDugmesi(s.ar) : '') + '</div>' : '') +
        '<section class="blok ara-sira"><h3>Tussenstand<small class="tr" lang="tr">Ara sıralama · ' + dogruSay + ' / ' + l.length + ' doğru</small></h3>' +
        '<ol class="sira-liste buyuk">' + l.slice(0, 5).map(function (x, i) {
          return '<li class="s' + (i + 1) + '"><span class="sira-no">' + (i + 1) + '</span><span class="sira-ad">' + esc(x.ad) + (x.son ? '<small>+' + x.son + '</small>' : '') + '</span><b>' + x.puan + '</b></li>';
        }).join('') + '</ol></section>' +
        '<div class="canli-dugmeler"><button type="button" class="dugme ana buyuk sonraki">' + (son ? 'Uitslag<small>Sonuç</small>' : 'Volgende vraag<small>Sonraki soru</small>') + '</button></div></div>';
      var d = govde.querySelector('.sonraki'), dn = govde.querySelector('.canli-aciklama .dinle');
      if (dn && window.SES && SES.acikMi()) setTimeout(function () { if (suAn(n)) kelimeCal(dn.dataset.ses, dn); }, 900);   // med sorusu: Hüsarî'den bir kez dinlet
      d.addEventListener('click', function () {
        if (!suAn(n)) return;
        d.disabled = true;
        if (son) bitir(); else { plan.no = oyun.no + 1; soruBaslat(); }
      });
      d.focus({ preventScroll: true });
    }
    function bitir() {
      var n = yeni(), o = JSON.parse(JSON.stringify(oyun));
      o.durum = 'bitti';
      C.yaz(o.pin, o, false).then(function () { if (!suAn(n)) return; oyun = o; canliPlanYaz(null); podyum(); }, function (e) { hataEkrani(e, bitir); });
    }
    function podyum() {
      yeni();
      var l = canliSiralama(oyun.oyuncular);
      govde.innerHTML = '<div class="canli hoca-ekran podyum-ekran"><h1>Uitslag<span class="tr" lang="tr"> · Sonuç</span></h1>' +
        '<ol class="podyum">' + [1, 0, 2].map(function (i) {
          var x = l[i];
          return x ? '<li class="p' + (i + 1) + '"><span class="p-ad">' + esc(x.ad) + '</span><b class="p-puan">' + x.puan + '</b><span class="p-blok">' + (i + 1) + '</span></li>' : '<li class="p' + (i + 1) + ' bos"><span class="p-blok"></span></li>';
        }).join('') + '</ol>' +
        (l.length > 3 ? '<ol class="sira-liste canli-geri" start="4">' + l.slice(3).map(function (x, i) {
          return '<li><span class="sira-no">' + (i + 4) + '</span><span class="sira-ad">' + esc(x.ad) + '</span><b>' + x.puan + '</b></li>';
        }).join('') + '</ol>' : '') +
        '<div class="canli-dugmeler"><button type="button" class="dugme ana buyuk yeni">Nieuwe wedstrijd<small>Yeni yarış</small></button></div></div>';
      govde.querySelector('.yeni').addEventListener('click', function () { kurulum(null); });
      muzik(null);
      if (window.SES && l.length) SES.cal('kutlama');
    }

    // =====================================================
    // Çocuk: telefon. Hesap yok: kod + ad. Kimlik ve ad bu cihazda saklanır (dersler-canli-ben).
    // =====================================================
    var ben = oku('dersler-canli-ben', {}) || {};
    function benKaydet() { yaz('dersler-canli-ben', ben); }
    function rastgeleKimlik() {
      var a = new Uint8Array(12);
      (window.crypto || window.msCrypto).getRandomValues(a);
      return Array.prototype.map.call(a, function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
    }
    function adTemizle(s) { return String(s || '').replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 20); }

    function ogrenciBasla() {
      document.body.classList.remove('genis');
      muzik(null); muzikDugmesi(false);
      var n = yeni();
      if (!ben.pin || !ben.id) { katilEkrani(); return; }
      yukleniyor();
      // Sayfa yenilendiyse: aynı yarışta hâlâ varsa kod sormadan devam
      Promise.all([C.oyun(ben.pin), C.benim(ben.pin, ben.id)]).then(function (r) {
        if (!suAn(n)) return;
        if (r[0] && r[1] && r[0].durum !== 'bitti') oyunda(r[1]); else katilEkrani();
      }, function () { if (suAn(n)) katilEkrani(); });
    }
    function katilEkrani(uyari) {
      var n = yeni();
      govde.innerHTML = '<div class="canli"><h1>Live wedstrijd<span class="tr" lang="tr"> · Canlı yarış</span></h1>' +
        '<p class="giris">Typ de code van het grote scherm en je voornaam. <span class="tr" lang="tr">Büyük ekrandaki kodu ve adını yaz.</span></p>' +
        '<section class="blok"><form class="giris-form katil-form" novalidate>' +
        '<label for="pin">Code<span class="tr" lang="tr"> · Kod</span></label>' +
        '<input id="pin" class="pin-giris" type="text" inputmode="numeric" autocomplete="off" maxlength="4" pattern="[0-9]*">' +
        '<label for="ad">Je voornaam<span class="tr" lang="tr"> · Adın</span></label>' +
        '<input id="ad" type="text" autocomplete="given-name" autocapitalize="words" maxlength="20" spellcheck="false" value="' + esc(ben.ad || '') + '">' +
        '<p class="uyari" role="alert">' + (uyari || '') + '</p>' +
        '<button type="submit" class="dugme ana buyuk">Doe mee<small>Katıl</small></button></form></section>' +
        '<p class="not">Je naam staat alleen tijdens de wedstrijd op het grote scherm. <span class="tr" lang="tr">Adın sadece yarış boyunca büyük ekranda görünür.</span></p>' +
        '<p class="not hoca-link"><button type="button" class="dugme kucuk hoca-d">Leraar?<small>Hoca mısın?</small></button></p></div>';
      govde.querySelector('.hoca-d').addEventListener('click', function () { hocaGiris(); });
      var form = govde.querySelector('.katil-form'), pinG = form.querySelector('#pin'), adG = form.querySelector('#ad');
      if (!('ontouchstart' in window)) pinG.focus({ preventScroll: true });
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var pin = pinG.value.replace(/\D/g, ''), ad = adTemizle(adG.value), d = form.querySelector('button[type=submit]'), uy = form.querySelector('.uyari');
        if (pin.length !== 4) { uy.innerHTML = 'De code heeft 4 cijfers. <span class="tr" lang="tr">Kod 4 rakamlı.</span>'; pinG.focus(); return; }
        if (!ad) { uy.innerHTML = 'Typ je voornaam. <span class="tr" lang="tr">Adını yaz.</span>'; adG.focus(); return; }
        d.disabled = true; d.innerHTML = 'Bezig…<small>Katılıyor…</small>';
        C.oyun(pin).then(function (o) {
          if (!o) throw { kod: 'PIN' };
          if (o.durum === 'bitti') throw { kod: 'BITTI' };
          if (ben.pin === pin && ben.id) return C.benim(pin, ben.id).then(function (b) { if (b) return b; return yeniKatil(); });
          return yeniKatil();
          function yeniKatil() {
            var id = rastgeleKimlik();
            return C.katil(pin, id, ad).then(function () { ben.id = id; return { ad: ad, cevapNo: -1, secim: -1 }; });
          }
        }).then(function (b) {
          if (!suAn(n)) return;
          ben.pin = pin; ben.ad = b.ad || ad; benKaydet();
          oyunda(b);
        }, function (x) {
          if (!suAn(n)) return;
          katilEkrani(x.kod === 'PIN' ? 'Deze code bestaat niet. Kijk nog eens naar het scherm. <span class="tr" lang="tr">Bu kod yok. Ekrana tekrar bak.</span>'
            : x.kod === 'BITTI' ? 'Deze wedstrijd is al klaar. <span class="tr" lang="tr">Bu yarış bitti.</span>'
            : baglantiHatasi(x));
          govde.querySelector('#pin').value = pin; govde.querySelector('#ad').value = ad;
        });
      });
    }
    function oyunda(benimSatir) {
      var n = yeni(), anahtar = '', cevaplar = {}, aralik = CANLI.okuma, tur = 0;
      if (benimSatir && benimSatir.cevapNo >= 0) cevaplar[benimSatir.cevapNo] = benimSatir.secim;      // yenilemeden önce verilen cevap
      govde.innerHTML = '<div class="canli oyuncu-ekran"><div class="oyuncu-ust"><b>' + esc(ben.ad) + '</b><span class="oyuncu-puan"></span></div>' +
        '<div class="oyuncu-ic" aria-live="polite"></div>' + CANLI_AG + '</div>';
      var ic = govde.querySelector('.oyuncu-ic');
      dongu(n, function () { return aralik; }, function () {
        return C.oyun(ben.pin).then(function (o) {
          if (!suAn(n)) return;
          if (!o) { katilEkrani('De wedstrijd is gestopt. Is er een nieuwe? Typ de nieuwe code. <span class="tr" lang="tr">Yarış kapandı. Yeni yarış varsa yeni kodu yaz.</span>'); return; }
          aralik = o.durum === 'bitti' ? 5000 : CANLI.okuma;      // yarış bitince daha seyrek bak
          // Beklerken ara ara: hoca adımı çıkardı mı?
          if (o.durum === 'bekle' && ++tur % 3 === 0) {
            return C.benim(ben.pin, ben.id).then(function (b) {
              if (!suAn(n)) return;
              if (!b) { katilEkrani('Je naam is weggehaald. Typ een goede naam en doe opnieuw mee. <span class="tr" lang="tr">Adın çıkarıldı. Düzgün bir ad yazıp tekrar katıl.</span>'); return; }
              degisti(o);
            });
          }
          degisti(o);
        });
      });
      function degisti(o) {
        var a = o.durum + ':' + o.no;
        if (a === anahtar) return;
        anahtar = a; goster(o);
      }
      function goster(o) {
        clearInterval(sayac);
        var b = (o.oyuncular || {})[ben.id];
        govde.querySelector('.oyuncu-puan').innerHTML = b ? b.puan + ' <small>punten · puan</small>' : '';
        if (o.durum === 'bekle') ic.innerHTML = '<div class="oyuncu-bekle"><p class="ob-baslik">Je doet mee!<span class="tr" lang="tr">Katıldın!</span></p>' +
          '<p>Kijk naar het grote scherm. De wedstrijd begint zo. <span class="tr" lang="tr">Büyük ekrana bak. Yarış birazdan başlıyor.</span></p><span class="nokta-nokta" aria-hidden="true"><i></i><i></i><i></i></span></div>';
        else if (o.durum === 'soru') soruGoster(o);
        else if (o.durum === 'cevap') sonucGoster(o, b);
        else bittiGoster(o, b);
      }
      function soruGoster(o) {
        var no = o.no, gorulme = Date.now(), sure = o.sure * 1000 - 300;
        if (cevaplar[no] != null) { gonderildi(cevaplar[no]); return; }
        ic.innerHTML = '<p class="oyuncu-no">Vraag ' + (no + 1) + ' / ' + o.toplam + '<span class="tr" lang="tr"> · Soru ' + (no + 1) + ' / ' + o.toplam + '</span></p>' +
          (no + 1 === o.toplam ? BONUS_ETIKET : '') + canliSure(o.sure) +
          '<div class="oyuncu-soru">' + (o.soru && o.soru.ar ? (/[()\[\]{}]/.test(o.soru.ar) ? '<div class="kelime-yer">' + kelimeCiz(o.soru.ar, 'med') + '</div>' : soruAr(o.soru.ar)) : '') +
          '<p>' + esc(o.soru ? o.soru.nl : '') + '</p>' + (o.soru && o.soru.tr ? '<p class="tr" lang="tr">' + esc(o.soru.tr) + '</p>' : '') + '</div>' +
          '<div class="cevap-dugmeler n' + o.secenekler.length + '">' + o.secenekler.map(function (c, i) {
            return '<button type="button" class="cd cs' + i + '" data-i="' + i + '">' + sekil(i) + '<span><b>' + esc(c.nl) + '</b>' + (c.tr ? '<small lang="tr">' + esc(c.tr) + '</small>' : '') + '</span></button>';
          }).join('') + '</div><p class="uyari" role="alert"></p>';
        var cubuk = ic.querySelector('.sure-cubuk'), sn = ic.querySelector('.sure-sn'), sureKutu = ic.querySelector('.sure');
        sayac = setInterval(function () {
          var k = Math.max(0, (sure - (Date.now() - gorulme)) / 1000);
          cubuk.style.transform = 'scaleX(' + Math.min(1, k / o.sure) + ')';
          sn.textContent = Math.ceil(k);
          sureKutu.classList.toggle('az', k <= 5);
          if (k <= 0) {
            clearInterval(sayac);
            ic.innerHTML = '<div class="oyuncu-bekle"><p class="ob-baslik">Tijd is om!<span class="tr" lang="tr">Süre doldu!</span></p><p>Kijk naar het grote scherm. <span class="tr" lang="tr">Büyük ekrana bak.</span></p></div>';
          }
        }, 100);
        ic.querySelectorAll('.cd').forEach(function (d) {
          d.addEventListener('click', function () {
            var i = Number(d.dataset.i);
            ic.querySelectorAll('.cd').forEach(function (x) { x.disabled = true; x.classList.toggle('secildi', x === d); });
            clearInterval(sayac);
            cevaplar[no] = i;
            C.cevapla(ben.pin, ben.id, no, i).then(function () { if (suAn(n) && anahtar === 'soru:' + no) gonderildi(i); }, function (e) {
              if (!suAn(n) || anahtar !== 'soru:' + no) return;
              if (e && e.durum === 403) { ic.innerHTML = '<div class="oyuncu-bekle"><p class="ob-baslik">Te laat!<span class="tr" lang="tr">Geç kaldın!</span></p><p>Kijk naar het grote scherm. <span class="tr" lang="tr">Büyük ekrana bak.</span></p></div>'; return; }
              delete cevaplar[no];
              ic.querySelectorAll('.cd').forEach(function (x) { x.disabled = false; x.classList.remove('secildi'); });
              ic.querySelector('.uyari').innerHTML = 'Niet verstuurd. Tik nog een keer. <span class="tr" lang="tr">Gönderilemedi. Tekrar dokun.</span>';
            });
          });
        });
      }
      function gonderildi(i) {
        ic.innerHTML = '<div class="gonderildi cs' + i + '">' + sekil(i) + '<p class="ob-baslik">Antwoord verstuurd!<span class="tr" lang="tr">Cevabın gitti!</span></p>' +
          '<p>Kijk naar het grote scherm. <span class="tr" lang="tr">Büyük ekrana bak.</span></p></div>';
      }
      function yerBul(o) {
        var l = canliSiralama(o.oyuncular), yer = 0;
        l.forEach(function (x, i) { if (x.uid === ben.id) yer = i + 1; });
        return { yer: yer, kac: l.length, l: l };
      }
      function sonucGoster(o, b) {
        var y = yerBul(o), verdi = cevaplar[o.no] != null;
        var iyi = b && b.dogru, cevapli = b && b.secim >= 0;
        var m = iyi ? ['Goed!', 'Doğru!'] : cevapli ? ['Helaas, fout', 'Olmadı'] : verdi ? ['Je antwoord was te laat', 'Cevabın geç kaldı'] : ['Geen antwoord', 'Cevap vermedin'];
        ic.innerHTML = '<div class="oyuncu-sonuc ' + (iyi ? 'dogru' : 'yanlis') + '"><p class="ob-baslik">' + m[0] + (iyi ? ' +' + b.son : '') + '<span class="tr" lang="tr">' + m[1] + '</span></p>' +
          (y.yer ? '<p class="os-yer">Je staat <b>' + y.yer + 'e</b> van ' + y.kac + '<span class="tr" lang="tr">' + y.kac + ' kişiden <b>' + y.yer + '.</b> sıradasın</span></p>' : '') + '</div>';
        if (window.SES) SES.cal(iyi ? 'dogru' : 'yanlis');
      }
      function bittiGoster(o, b) {
        var y = yerBul(o);
        ic.innerHTML = '<div class="oyuncu-sonuc bitti"><p class="ob-baslik">De wedstrijd is klaar!<span class="tr" lang="tr">Yarış bitti!</span></p>' +
          (y.yer ? '<p class="os-buyuk">' + y.yer + '<small>e</small></p><p class="os-yer">Je bent <b>' + y.yer + 'e</b> geworden met ' + (b ? b.puan : 0) + ' punten.<span class="tr" lang="tr">' + y.yer + '. oldun, ' + (b ? b.puan : 0) + ' puan.</span></p>' : '') +
          '<ol class="sira-liste">' + y.l.slice(0, 3).map(function (x, i) { return '<li class="s' + (i + 1) + (x.uid === ben.id ? ' ben' : '') + '"><span class="sira-no">' + (i + 1) + '</span><span class="sira-ad">' + esc(x.ad) + '</span><b>' + x.puan + '</b></li>'; }).join('') + '</ol></div>';
        if (window.SES) SES.cal(y.yer && y.yer <= 3 ? 'rekor' : 'bitis');
        document.dispatchEvent(new CustomEvent('canli-bitti', { detail: { yer: y.yer, kac: y.kac, puan: b ? b.puan : 0 } }));
      }
    }

    // Başlangıç (en sonda: yukarıdaki değişkenler hazır olsun)
    if (hocaMi()) hocaBasla(); else ogrenciBasla();
  }

  // =========================================================
  // Rozetler: haftalar boyunca oyunlardan, hikâyelerden ve yarışlardan kazanılır.
  // Sadece bu cihazda saklanır (dersler-rozet); hiçbir yere gönderilmez.
  //   k        kazanılan rozetler: { id: zaman }
  //   sohbet   sonuna kadar okunan hikâyeler: { "hafta:konu:blok": 1 }
  //   zor      zor yarış: { oyun, enIyi (doğru sayısı) }
  //   canli    canlı yarış: { oyun, enIyiYer }
  //   haftalar oyun oynanan takvim haftaları: { "2026-47": 1 }
  // =========================================================
  var rozet = oku('dersler-rozet', {});
  ['k', 'sohbet', 'zor', 'canli', 'haftalar'].forEach(function (a) { if (!rozet[a] || typeof rozet[a] !== 'object') rozet[a] = {}; });
  // Ezber karnesi (bu cihazda): ez = Ezberledim, namaz = Namazda okudum, tekrar = { takvim haftası: ezber }, onay = son görülen hoca onayları
  var ezberYerel = oku('dersler-ezber', {});
  if (!ezberYerel || typeof ezberYerel !== 'object') ezberYerel = {};
  ['ez', 'namaz', 'tekrar'].forEach(function (a) { if (!ezberYerel[a] || typeof ezberYerel[a] !== 'object') ezberYerel[a] = {}; });
  if (!Array.isArray(ezberYerel.onay)) ezberYerel.onay = [];
  var elifba = oku('dersler-elifba', {});
  if (!elifba || typeof elifba !== 'object') elifba = {};
  ['yaz', 'dinle'].forEach(function (a) { if (!elifba[a] || typeof elifba[a] !== 'object') elifba[a] = {}; });
  var ROZET_RENK = { ogrenme: 'var(--ibadet)', tecvid: 'var(--kuran)', yaris: 'var(--siyer)', devam: 'var(--ezber)', hafiz: '#0e8f86', elifba: '#e8590c', bronz: '#b9733a', gumus: '#8b98aa', altin: '#e2a500' };
  var ROZET_GRUP = [
    { id: 'ogrenme', nl: 'Leren', tr: 'Öğrenme' },
    { id: 'tecvid', nl: 'Tecvid', tr: 'Tecvid' },
    { id: 'yaris', nl: 'Wedstrijden', tr: 'Yarışlar' },
    { id: 'hafiz', nl: 'Uit het hoofd', tr: 'Ezber' },
    { id: 'elifba', nl: 'Elif-Ba', tr: 'Elif-Ba' },
    { id: 'devam', nl: 'Volhouden', tr: 'Devamlılık' },
  ];
  // Simgeler 24x24, çizgi olarak çizilir
  var ROZET_SIMGE = {
    filiz: '<path d="M12 21v-9M12 12c0-4-3-6.5-7-6.5 0 4 3 6.5 7 6.5zM12 12c0-4.2 3-7 7-7 0 4.2-3 7-7 7z"/>',
    yildiz: '<path d="M12 3.5l2.5 5.3 5.8.7-4.3 4 1.1 5.7L12 16.4l-5.1 2.8 1.1-5.7-4.3-4 5.8-.7z"/>',
    takvimYildiz: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 9.5h16M8.5 3v4M15.5 3v4M12 11.8l1.1 2.2 2.4.3-1.8 1.7.4 2.4-2.1-1.2-2.1 1.2.4-2.4-1.8-1.7 2.4-.3z"/>',
    ucYildiz: '<path d="M12 3l1.6 3.3 3.6.5-2.6 2.5.6 3.6L12 11.2l-3.2 1.7.6-3.6-2.6-2.5 3.6-.5zM6 13.5l1 2 2.2.3-1.6 1.6.4 2.2-2-1-2 1 .4-2.2-1.6-1.6 2.2-.3zM18 13.5l1 2 2.2.3-1.6 1.6.4 2.2-2-1-2 1 .4-2.2-1.6-1.6 2.2-.3z"/>',
    kitap: '<path d="M3 5.5c3-1 6-1 9 1 3-2 6-2 9-1V19c-3-1-6-1-9 1-3-2-6-2-9-1zM12 6.5V20"/>',
    merdiven: '<path d="M3.5 20h4.5v-4.5h4.5V11h4.5V6.5h3.5"/><path d="M3.5 20h17"/>',
    kalp: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z"/>',
    kalem: '<path d="M14.5 4.5l5 5L9 20H4v-5zM12.5 6.5l5 5"/>',
    buyutec: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/>',
    pusula: '<circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
    tac: '<path d="M4 19h16M5 15.5L4 7l5 4 3-6 3 6 5-4-1 8.5z"/>',
    karisik: '<path d="M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3M18 14l3 3-3 3"/>',
    kronometre: '<circle cx="12" cy="13.5" r="7"/><path d="M12 13.5V10M10 3h4M18.2 7.3l1.5-1.5"/>',
    zirve: '<path d="M2.5 20l6.5-10.5 4 6 3-4 5.5 8.5zM9 9.5V3.5l4.5 1.6L9 6.7"/>',
    sinif: '<circle cx="8" cy="9" r="3"/><circle cx="16.5" cy="9.5" r="2.5"/><path d="M3 19.5c0-3 2.2-5.2 5-5.2s5 2.2 5 5.2M13.6 15.3c.9-.8 1.9-1.2 3-1.2 2.5 0 4.4 1.9 4.4 4.7"/>',
    podyum: '<path d="M3 20v-6h6v6M9 20V9h6v11M15 20v-8h6v8M2.5 20h19"/>',
    defter: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8.5 7.5h7M8.5 11h4.5M9 16l2 2 4-4.5"/>',
    kupa: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5c0 3 1.5 4.5 3.5 4.5M16 6h3c0 3-1.5 4.5-3.5 4.5M12 13v4M8.5 20h7M10 17h4v3h-4z"/>',
    takvimTik: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 9.5h16M8.5 3v4M15.5 3v4M8.5 14.5l2.2 2.2 4.8-4.8"/>',
    rahle: '<path d="M4 6.5c2.8-.9 5.5-.5 8 1.2 2.5-1.7 5.2-2.1 8-1.2v7.8c-2.8-.9-5.5-.5-8 1.2-2.5-1.7-5.2-2.1-8-1.2zM12 7.7v7.8M6.5 20.5l11-5M17.5 20.5l-11-5"/>',
    seccade: '<rect x="6" y="3" width="12" height="16" rx="1.5"/><path d="M9.5 10.5L12 7.5l2.5 3V14h-5zM6 16h12M8 19v2M12 19v2M16 19v2"/>',
    tekrar: '<path d="M19.5 9A8 8 0 0 0 5 7M4.5 15A8 8 0 0 0 19 17M4.5 3v4.5H9M19.5 21v-4.5H15"/>',
    kalkan: '<path d="M12 3l7.5 3v5.5c0 4.6-3.2 8-7.5 9.5-4.3-1.5-7.5-4.9-7.5-9.5V6z"/><path d="M8.8 12l2.2 2.2 4.2-4.4"/>',
    harf: '<path d="M4.5 9.5c0 4 3 6.5 7.5 6.5s7.5-2.5 7.5-6.5"/><circle cx="12" cy="19.5" r=".9"/>',
    hece: '<rect x="2.5" y="8.5" width="5.5" height="7" rx="1.2"/><rect x="9.25" y="8.5" width="5.5" height="7" rx="1.2"/><rect x="16" y="8.5" width="5.5" height="7" rx="1.2"/>',
    cezm: '<circle cx="12" cy="5.5" r="2.3"/><path d="M5 12.5c0 4 3 6.5 7 6.5s7-2.5 7-6.5"/>',
    kulak: '<path d="M7.5 9a4.5 4.5 0 1 1 9 0c0 2.8-2.2 3.8-3.2 5.4-.9 1.4-.8 3.6-3.3 3.6A2.5 2.5 0 0 1 7.5 15.5"/><path d="M10.3 9.5a1.7 1.7 0 1 1 3.4 0c0 1.2-1.2 1.6-1.7 2.5"/>',
    hilal: '<path d="M15.5 3.5a8.5 8.5 0 1 0 5 15.4 7 7 0 0 1-5-15.4z"/><path d="M18 7.5l.6 1.3 1.4.2-1 1 .2 1.4-1.2-.7-1.2.7.2-1.4-1-1 1.4-.2z"/>',
  };
  function bloklarHepsi() {             // açık haftaların ve kuralların oyun blokları
    var l = [];
    D.sira.forEach(function (id) {
      var h = D.haftalar[id];
      if (!h || kilitli(h)) return;
      h.konular.forEach(function (k) { k.bloklar.forEach(function (b, bi) { l.push({ a: h.id + ':' + k.id + ':' + bi, tur: b.tur }); }); });
    });
    if (D.tecvid) D.tecvid.kurallar.forEach(function (k) {
      if (kuralKilitli(k)) return;
      k.bloklar.forEach(function (b, bi) { l.push({ a: 'tecvid:' + k.id + ':' + bi, tur: b.tur }); });
    });
    return l;
  }
  function tamYildizVar(tur) { return bloklarHepsi().some(function (x) { return x.tur === tur && (yildizlar[x.a] || 0) >= 3; }); }
  function toplamYildiz() { return Object.keys(yildizlar).reduce(function (t, k) { return t + (Number(yildizlar[k]) || 0); }, 0); }
  function tamHafta() {
    return D.sira.some(function (id) { var h = D.haftalar[id]; if (!h || kilitli(h)) return false; var y = haftaYildizi(h); return y.toplam > 0 && y.kazanilan >= y.toplam; });
  }
  function tecvidTam() {                // { tam: tamamlanan kural sayısı, hepsi: yıldızlı açık kural sayısı }
    var tam = 0, hepsi = 0;
    if (D.tecvid) D.tecvid.kurallar.forEach(function (k) {
      if (kuralKilitli(k)) return;
      var y = haftaYildizi({ id: 'tecvid', konular: [k] });
      if (!y.toplam) return;
      hepsi++; if (y.kazanilan >= y.toplam) tam++;
    });
    return { tam: tam, hepsi: hepsi };
  }
  function isaretliKelime() {
    var n = 0;
    Object.keys(isaretler).forEach(function (a) { Object.keys(isaretler[a]).forEach(function (c) { n += String(isaretler[a][c]).replace(/0/g, '').length; }); });
    return n;
  }
  function say(o) { return Object.keys(o || {}).length; }
  // ilerleme: [şimdiki, hedef]
  var ROZETLER = [
    { id: 'ilk-adim', grup: 'ogrenme', simge: 'filiz', nl: 'Eerste stap', tr: 'İlk adım', nasilNl: 'Verdien je eerste ster in een spel.', nasilTr: 'Bir oyunda ilk yıldızını kazan.', kosul: function () { return toplamYildiz() > 0; } },
    { id: 'tam-puan', grup: 'ogrenme', simge: 'yildiz', nl: 'Foutloos', tr: 'Tam puan', nasilNl: 'Haal 3 sterren in een spel.', nasilTr: 'Bir oyunda 3 yıldız al.', kosul: function () { return Object.keys(yildizlar).some(function (k) { return yildizlar[k] >= 3; }); } },
    { id: 'hikaye', grup: 'ogrenme', simge: 'kitap', nl: 'Verhalenlezer', tr: 'Hikâye okuru', nasilNl: 'Lees 5 verhalen helemaal uit.', nasilTr: '5 hikâyeyi sonuna kadar oku.', ilerleme: function () { return [say(rozet.sohbet), 5]; } },
    { id: 'sira', grup: 'ogrenme', simge: 'merdiven', nl: 'Stap voor stap', tr: 'Adım adım', nasilNl: 'Zet de stappen in de goede volgorde, zonder fout (3 sterren).', nasilTr: 'Adımları hatasız sırala (3 yıldız).', kosul: function () { return tamYildizVar('sirala'); } },
    { id: 'ezber', grup: 'ogrenme', simge: 'kalp', nl: 'Uit het hoofd', tr: 'Ezberci', nasilNl: 'Zet de âyets van een sure in de goede volgorde (3 sterren).', nasilTr: 'Bir sûrenin âyetlerini doğru sırala (3 yıldız).', kosul: function () { return tamYildizVar('ezber'); } },
    { id: 'isaret', grup: 'ogrenme', simge: 'kalem', nl: 'Markeerder', tr: 'İşaretçi', nasilNl: 'Markeer 20 woorden met de stift.', nasilTr: 'Kalemle 20 kelime işaretle.', ilerleme: function () { return [isaretliKelime(), 20]; } },
    { id: 'hafta', grup: 'ogrenme', simge: 'takvimYildiz', nl: 'Ster van de week', tr: 'Haftanın yıldızı', nasilNl: 'Haal alle sterren van één week.', nasilTr: 'Bir haftanın bütün yıldızlarını topla.', kosul: tamHafta },
    { id: 'yildiz-25', grup: 'bronz', simge: 'ucYildiz', nl: 'Sterrenjager', tr: 'Yıldız avcısı', alt: { nl: 'brons', tr: 'bronz' }, nasilNl: 'Verzamel 25 sterren.', nasilTr: '25 yıldız topla.', ilerleme: function () { return [toplamYildiz(), 25]; } },
    { id: 'yildiz-50', grup: 'gumus', simge: 'ucYildiz', nl: 'Sterrenjager', tr: 'Yıldız avcısı', alt: { nl: 'zilver', tr: 'gümüş' }, nasilNl: 'Verzamel 50 sterren.', nasilTr: '50 yıldız topla.', ilerleme: function () { return [toplamYildiz(), 50]; } },
    { id: 'yildiz-100', grup: 'altin', simge: 'ucYildiz', nl: 'Sterrenjager', tr: 'Yıldız avcısı', alt: { nl: 'goud', tr: 'altın' }, nasilNl: 'Verzamel 100 sterren.', nasilTr: '100 yıldız topla.', ilerleme: function () { return [toplamYildiz(), 100]; } },
    { id: 'med', grup: 'tecvid', simge: 'buyutec', nl: 'Medd-detective', tr: 'Med dedektifi', nasilNl: 'Haal 3 sterren in een “Welke medd?”-spel.', nasilTr: 'Bir “Hangi med?” oyununda 3 yıldız al.', kosul: function () { return tamYildizVar('medd'); } },
    { id: 'tecvid-3', grup: 'tecvid', simge: 'pusula', nl: 'Tecvid-reiziger', tr: 'Tecvid yolcusu', nasilNl: 'Haal alle sterren bij 3 tecvidregels.', nasilTr: '3 tecvid kuralının bütün yıldızlarını al.', ilerleme: function () { return [tecvidTam().tam, 3]; } },
    { id: 'tecvid-hepsi', grup: 'tecvid', simge: 'tac', nl: 'Tecvid-meester', tr: 'Tecvid ustası', nasilNl: 'Haal alle sterren bij alle tecvidregels.', nasilTr: 'Bütün tecvid kurallarının bütün yıldızlarını al.', ilerleme: function () { var t = tecvidTam(); return [t.tam, Math.max(1, t.hepsi)]; } },
    { id: 'karisik', grup: 'tecvid', simge: 'karisik', nl: 'Alles door elkaar', tr: 'Karışık şampiyonu', nasilNl: 'Haal 3 sterren in de gemengde herhaling.', nasilTr: 'Karışık tekrarda 3 yıldız al.', kosul: function () { return (yildizlar['tecvid:karisik:0'] || 0) >= 3; } },
    { id: 'zor', grup: 'yaris', simge: 'kronometre', nl: 'Durfal', tr: 'Cesur yarışçı', nasilNl: 'Speel de Moeilijke wedstrijd.', nasilTr: 'Zor yarışı oyna.', kosul: function () { return (rozet.zor.oyun || 0) >= 1; } },
    { id: 'zirve', grup: 'yaris', simge: 'zirve', nl: 'Topper', tr: 'Zirve', nasilNl: 'Heb 16 of meer van de 20 goed in de Moeilijke wedstrijd.', nasilTr: 'Zor yarışta 20 sorudan en az 16’sını bil.', kosul: function () { return (rozet.zor.enIyi || 0) >= 16; } },
    { id: 'canli', grup: 'yaris', simge: 'sinif', nl: 'Samen in de les', tr: 'Sınıfla yarıştım', nasilNl: 'Speel een live wedstrijd mee in de les.', nasilTr: 'Derste bir canlı yarışa katıl.', kosul: function () { return (rozet.canli.oyun || 0) >= 1; } },
    { id: 'podyum', grup: 'yaris', simge: 'podyum', nl: 'Op het podium', tr: 'Podyumda', nasilNl: 'Eindig bij de eerste 3 in een live wedstrijd.', nasilTr: 'Canlı yarışta ilk 3’e gir.', kosul: function () { var y = rozet.canli.enIyiYer; return y > 0 && y <= 3; } },
    { id: 'birinci', grup: 'yaris', simge: 'kupa', nl: 'Winnaar', tr: 'Birinci', nasilNl: 'Word eerste in een live wedstrijd.', nasilTr: 'Canlı yarışta birinci ol.', kosul: function () { return rozet.canli.enIyiYer === 1; } },
    { id: 'ezber-ilk', grup: 'hafiz', simge: 'rahle', nl: 'Eerste ezber', tr: 'İlk ezber', nasilNl: 'Lees je eerste dua of sûre uit het hoofd voor aan je leraar.', nasilTr: 'İlk duanı ya da sûreni hocana ezberden oku.', ilerleme: function () { return [ezberYerel.onay.length, 1]; } },
    { id: 'namaz-sureleri', grup: 'hafiz', simge: 'kitap', nl: 'Klaar voor het gebed', tr: 'Namaz sûreleri', nasilNl: 'Lees Fâtiha en 3 korte sûres voor aan je leraar.', nasilTr: 'Fâtiha’yı ve 3 kısa sûreyi hocana oku.', ilerleme: function () { return [Math.min(1, onayliSay(['fatiha'])) + Math.min(3, onayliSay(kisaSureler())), 4]; } },
    { id: 'ezber-5', grup: 'bronz', bolum: 'hafiz', simge: 'rahle', nl: 'Ezber-reiziger', tr: 'Ezber yolcusu', alt: { nl: 'brons', tr: 'bronz' }, nasilNl: 'Lees 5 dua’s of sûres voor aan je leraar.', nasilTr: '5 dua ya da sûreyi hocana oku.', ilerleme: function () { return [ezberYerel.onay.length, 5]; } },
    { id: 'ezber-10', grup: 'gumus', bolum: 'hafiz', simge: 'rahle', nl: 'Ezber-reiziger', tr: 'Ezber yolcusu', alt: { nl: 'zilver', tr: 'gümüş' }, nasilNl: 'Lees 10 dua’s of sûres voor aan je leraar.', nasilTr: '10 dua ya da sûreyi hocana oku.', ilerleme: function () { return [ezberYerel.onay.length, 10]; } },
    { id: 'ezber-hepsi', grup: 'altin', bolum: 'hafiz', simge: 'rahle', nl: 'Ezber-reiziger', tr: 'Ezber yolcusu', alt: { nl: 'goud', tr: 'altın' }, nasilNl: 'Lees alle dua’s en sûres van het jaar voor aan je leraar.', nasilTr: 'Yılın bütün dua ve sûrelerini hocana oku.', ilerleme: function () { return [ezberYerel.onay.length, Math.max(1, planListe().length)]; } },
    { id: 'yariyil', grup: 'hafiz', simge: 'hilal', nl: 'Halverwege', tr: 'Yarı yol', nasilNl: 'Lees alle dua’s en sûres tot en met week 15 voor aan je leraar.', nasilTr: '15. haftaya kadarki bütün dua ve sûreleri hocana oku.', ilerleme: function () { var l = planListe().filter(function (x) { return x.hafta <= 15; }).map(function (x) { return x.id; }); return [onayliSay(l), Math.max(1, l.length)]; } },
    { id: 'ayetel-kursi', grup: 'hafiz', simge: 'kalkan', nl: 'Âyete’l-Kürsî', tr: 'Âyete’l-Kürsî', nasilNl: 'Lees Âyete’l-Kürsî uit het hoofd voor aan je leraar.', nasilTr: 'Âyete’l-Kürsî’yi hocana ezberden oku.', kosul: function () { return onayliSay(['ayetel-kursi']) > 0; } },
    { id: 'tekrar-1', grup: 'hafiz', simge: 'tekrar', nl: 'Herhaler', tr: 'Tekrarcı', nasilNl: 'Doe de herhaling van de week.', nasilTr: 'Haftanın tekrarını yap.', ilerleme: function () { return [say(ezberYerel.tekrar), 1]; } },
    { id: 'tekrar-3', grup: 'hafiz', simge: 'tekrar', nl: 'Niets vergeten', tr: 'Unutmayan', nasilNl: 'Doe de herhaling in 3 verschillende weken.', nasilTr: '3 farklı haftada haftanın tekrarını yap.', ilerleme: function () { return [say(ezberYerel.tekrar), 3]; } },
    { id: 'namazda', grup: 'hafiz', simge: 'seccade', nl: 'In het gebed', tr: 'Namazda okudum', nasilNl: 'Lees een nieuwe sûre in je gebed en zet een vinkje.', nasilTr: 'Yeni bir sûreyi namazda oku ve işaretle.', ilerleme: function () { return [say(ezberYerel.namaz), 1]; } },
    { id: 'elifba-ilk', grup: 'elifba', simge: 'harf', nl: 'Eerste letter', tr: 'İlk harfim', nasilNl: 'Schrijf je eerste letter in Elif-Ba.', nasilTr: 'Elif-Ba’da ilk harfini yaz.', ilerleme: function () { return [Math.min(1, say(elifba.yaz)), 1]; } },
    { id: 'elifba-10', grup: 'elifba', simge: 'harf', nl: 'Tien letters', tr: 'On harf', nasilNl: 'Leer 10 letters: goed schrijven én herkennen.', nasilTr: '10 harf öğren: hem doğru yaz hem tanı.', ilerleme: function () { return [harfTamSay(), 10]; } },
    { id: 'elifba-kulak', grup: 'elifba', simge: 'kulak', nl: 'Goed oor', tr: 'İyi kulak', nasilNl: 'Haal 10 van 10 bij “Luister en vind”.', nasilTr: '“Dinle ve bul”da 10’da 10 yap.', kosul: function () { return !!elifba.kulak; } },
    { id: 'elifba-hareke', grup: 'elifba', simge: 'kitap', nl: 'Harekeler', tr: 'Harekeler', nasilNl: 'Haal 3 sterren bij “Welke hareke?”.', nasilTr: '“Hangi hareke?” oyununda 3 yıldız al.', kosul: function () { return !!elifba.hareke; } },
    { id: 'elifba-hece', grup: 'elifba', simge: 'hece', nl: 'Lettergrepen', tr: 'Heceleyen', nasilNl: 'Haal 3 sterren bij “Spel het woord”.', nasilTr: '“Kelimeyi hecele” oyununda 3 yıldız al.', kosul: function () { return !!elifba.hece; } },
    { id: 'elifba-cezm', grup: 'elifba', simge: 'cezm', nl: 'Cezm-vinder', tr: 'Cezm avcısı', nasilNl: 'Haal 3 sterren bij “Vind de cezm”.', nasilTr: '“Cezmli harfi bul” oyununda 3 yıldız al.', kosul: function () { return !!elifba.cezm; } },
    { id: 'elifba-hepsi', grup: 'elifba', simge: 'tac', nl: 'Elif-Ba klaar', tr: 'Elif-Ba tamam', nasilNl: 'Leer alle letters.', nasilTr: 'Bütün harfleri öğren.', ilerleme: function () { return [harfTamSay(), Math.max(1, harfListe().length)]; } },
    { id: 'devam', grup: 'devam', simge: 'takvimTik', nl: 'Volhouder', tr: 'Devamlı', nasilNl: 'Speel in 3 verschillende weken.', nasilTr: '3 farklı haftada oyna.', ilerleme: function () { return [say(rozet.haftalar), 3]; } },
    { id: 'odev', grup: 'devam', simge: 'defter', nl: 'Huiswerk klaar', tr: 'Ödev tamam', nasilNl: 'Maak al het huiswerk van één week af.', nasilTr: 'Bir haftanın bütün ödevlerini bitir.', ilerleme: function () { return [odevTamamHafta(), 1]; } },
    { id: 'odev-3', grup: 'devam', simge: 'defter', nl: 'Huiswerkheld', tr: 'Ödev ustası', nasilNl: 'Maak het huiswerk van 3 weken af.', nasilTr: '3 haftanın ödevlerini bitir.', ilerleme: function () { return [odevTamamHafta(), 3]; } },
  ];
  function rozetTamam(r) { if (r.kosul) return r.kosul(); var i = r.ilerleme(); return i[0] >= i[1]; }
  function rozetGrubu(r) { return r.bolum || (r.grup === 'bronz' || r.grup === 'gumus' || r.grup === 'altin' ? 'ogrenme' : r.grup); }
  function madalya(r, kazanildi, sinif) {
    return '<svg class="madalya' + (kazanildi ? '' : ' kilitli') + (sinif ? ' ' + sinif : '') + '" viewBox="0 0 64 64" aria-hidden="true" style="--rr:' + ROZET_RENK[r.grup] + '">' +
      '<g class="m-dis"><rect x="13" y="13" width="38" height="38" rx="4"/><rect x="13" y="13" width="38" height="38" rx="4" transform="rotate(45 32 32)"/></g>' +
      '<circle class="m-ic" cx="32" cy="32" r="17.5"/><g class="m-simge" transform="translate(20 20)">' + ROZET_SIMGE[r.simge] + '</g></svg>';
  }
  function rozetAdi(r) { return r.nl + (r.alt ? ' (' + r.alt.nl + ')' : ''); }
  function rozetAdiTr(r) { return r.tr + (r.alt ? ' (' + r.alt.tr + ')' : ''); }
  function haftaKodu(t) {
    var d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + 3 - (d.getDay() + 6) % 7);
    var y1 = new Date(d.getFullYear(), 0, 4);
    return d.getFullYear() + '-' + (1 + Math.round(((d - y1) / 864e5 - 3 + (y1.getDay() + 6) % 7) / 7));
  }
  // Bir şey yapıldı: kaydet, rozetlere bak
  function rozetOlay(tur, veri) {
    rozet.haftalar[haftaKodu(Date.now())] = 1;
    if (tur === 'sohbet') rozet.sohbet[veri] = 1;
    if (tur === 'zor') { rozet.zor.oyun = (rozet.zor.oyun || 0) + 1; rozet.zor.enIyi = Math.max(rozet.zor.enIyi || 0, veri.dogru || 0); }
    if (tur === 'canli') {
      rozet.canli.oyun = (rozet.canli.oyun || 0) + 1;
      if (veri.yer > 0 && (!rozet.canli.enIyiYer || veri.yer < rozet.canli.enIyiYer)) rozet.canli.enIyiYer = veri.yer;
    }
    yaz('dersler-rozet', rozet);
    rozetKontrol();
    sinifGonderSonra();             // giriş yapmış çocuğun ilerlemesi sınıf tablosuna
  }
  document.addEventListener('canli-bitti', function (e) { rozetOlay('canli', e.detail || {}); });
  var rozetSira = [], rozetGosteriliyor = false;
  function rozetKontrol(sessiz) {
    var yeni = [];
    ROZETLER.forEach(function (r) {
      if (rozet.k[r.id]) return;
      var tamam = false;
      try { tamam = rozetTamam(r); } catch (e) {}
      if (tamam) { rozet.k[r.id] = Date.now(); yeni.push(r); }
    });
    if (!yeni.length) return;
    yaz('dersler-rozet', rozet);
    if (sessiz) return;
    rozetSira.push(yeni.length > 1 ? { toplu: yeni, zaman: Date.now() } : { r: yeni[0], zaman: Date.now() });   // aynı anda kazanılanlar tek bildirimde
    rozetBildir();
  }
  var rozetKutu = document.createElement('div');
  rozetKutu.className = 'rozet-bildirim-yer';
  rozetKutu.setAttribute('role', 'status');
  document.body.appendChild(rozetKutu);
  function rozetBildir() {
    if (rozetGosteriliyor || !rozetSira.length) return;
    var x = rozetSira.shift();
    rozetGosteriliyor = true;
    var r = x.r || x.toplu[0], iki = x.toplu && x.toplu.length === 2;
    rozetKutu.innerHTML = '<a class="rozet-bildirim" href="#/rozetler">' + madalya(r, true) + '<span><small>' +
      (x.toplu ? x.toplu.length + ' nieuwe badges!<span class="tr" lang="tr"> · ' + x.toplu.length + ' yeni rozet!</span>' : 'Nieuwe badge!<span class="tr" lang="tr"> · Yeni rozet!</span>') +
      '</small><b>' + (iki ? esc(rozetAdi(x.toplu[0]) + ' + ' + rozetAdi(x.toplu[1])) : x.toplu ? 'Bekijk je badges' : esc(rozetAdi(r))) + '</b>' +
      '<small class="tr" lang="tr">' + (iki ? esc(rozetAdiTr(x.toplu[0]) + ' + ' + rozetAdiTr(x.toplu[1])) : x.toplu ? 'Rozetlerine bak' : esc(rozetAdiTr(r))) + '</small></span></a>';
    if (window.SES && Date.now() - x.zaman < 1500) SES.cal('rekor');      // sırada beklemiş bildirim ses çıkarmaz (oyunun ortasına düşmesin)
    setTimeout(function () {
      var el = rozetKutu.querySelector('.rozet-bildirim');
      if (el) el.classList.add('gidiyor');
      setTimeout(function () { rozetKutu.innerHTML = ''; rozetGosteriliyor = false; rozetBildir(); }, 350);
    }, 4200);
  }
  function rozetSeridi() {
    var kaz = ROZETLER.filter(function (r) { return rozet.k[r.id]; }).sort(function (a, b) { return rozet.k[b.id] - rozet.k[a.id]; });
    return '<a class="rozet-serit" href="#/rozetler"><span class="rs-madalyalar">' +
      (kaz.length ? kaz.slice(0, 3).map(function (r) { return madalya(r, true); }).join('') : madalya(ROZETLER[0], false)) + '</span>' +
      '<span class="rs-yazi">Mijn badges<small class="tr" lang="tr">Rozetlerim</small></span><span class="rs-sayi"><b>' + kaz.length + '</b> / ' + ROZETLER.length + '</span><span class="ok" aria-hidden="true">›</span></a>';
  }
  function rozetSayfasi() {
    document.title = 'Mijn badges · Ahi Evran Camii';
    ustGeri('#/', 'Alle weken', 'Tüm haftalar', 'Mijn badges', 'Rozetlerim');
    var kac = ROZETLER.filter(function (r) { return rozet.k[r.id]; }).length;
    var tarih = function (t) { var d = new Date(t); try { return d.toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' }) + ' · ' + d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }); } catch (e) { return ''; } };
    govde.innerHTML = '<div class="rozetler"><h1>Mijn badges<span class="tr" lang="tr"> · Rozetlerim</span></h1>' +
      '<p class="giris"><b>' + kac + ' / ' + ROZETLER.length + '</b> behaald. Speel de spellen, lees de verhalen en doe mee met de wedstrijden. ' +
      '<span class="tr" lang="tr">' + ROZETLER.length + ' rozetten ' + kac + ' tanesi kazanıldı. Oyunları oyna, hikâyeleri oku, yarışlara katıl.</span></p>' +
      ROZET_GRUP.map(function (g) {
        var l = ROZETLER.filter(function (r) { return rozetGrubu(r) === g.id; });
        return '<section class="rozet-grup"><h2>' + g.nl + '<span class="tr" lang="tr"> · ' + g.tr + '</span></h2><ul class="rozet-liste">' + l.map(function (r) {
          var k = rozet.k[r.id], i = !k && r.ilerleme ? r.ilerleme() : null;
          return '<li class="rozet-k' + (k ? ' kazanildi' : '') + '">' + madalya(r, !!k) +
            '<b>' + esc(rozetAdi(r)) + '</b><small class="tr" lang="tr">' + esc(rozetAdiTr(r)) + '</small>' +
            '<p class="nasil-k">' + esc(r.nasilNl) + '<span class="tr" lang="tr">' + esc(r.nasilTr) + '</span></p>' +
            (k ? '<p class="ne-zaman">✓ ' + tarih(k) + '</p>'
               : i ? '<p class="ilerleme"><span class="il-yol"><span style="width:' + Math.min(100, Math.round(100 * i[0] / i[1])) + '%"></span></span>' + Math.min(i[0], i[1]) + ' / ' + i[1] + '</p>' : '') +
            '</li>';
        }).join('') + '</ul></section>';
      }).join('') +
      '<p class="not">Je badges staan alleen op dit apparaat. <span class="tr" lang="tr">Rozetlerin sadece bu cihazda durur.</span></p></div>';
  }

  // =========================================================
  // Sayfalar
  // =========================================================
  // =========================================================
  // Ödevler: #/hafta-N/odev (hafta dosyasındaki odev: {...}).
  // Dört parça: ezber (haftanın ezber bloğu, âyet âyet dinle), tecvid avı (âyette kelime bul),
  // haftanın testi (haftanın bütün mini quiz sorularından 10 soru), hayatta uygula (görev).
  // Her şey sadece bu cihazda kalır (dersler-odev); hoca kimin yaptığını görmez, çocuk derste gösterir.
  // =========================================================
  var odevler = oku('dersler-odev', {});
  if (!odevler || typeof odevler !== 'object') odevler = {};
  var ODEV_TEST = 10, ODEV_GECER = 0.7;
  var VAKITLER = [{ tr: 'Sabah', nl: 'ochtend' }, { tr: 'Öğle', nl: 'middag' }, { tr: 'İkindi', nl: 'namiddag' }, { tr: 'Akşam', nl: 'avond' }, { tr: 'Yatsı', nl: 'nacht' }];
  function odevKayit(h) { if (!odevler[h.id] || typeof odevler[h.id] !== 'object') odevler[h.id] = {}; return odevler[h.id]; }
  function odevKaydet() { yaz('dersler-odev', odevler); rozetOlay('odev'); }
  function ezberBlogu(h) {
    var x = null;
    h.konular.forEach(function (k) { k.bloklar.forEach(function (b) { if (!x && b.tur === 'ezber') x = { konu: k, b: b }; }); });
    return x;
  }
  function haftaSorulari(h) {
    var l = [];
    h.konular.forEach(function (k) { k.bloklar.forEach(function (b) { if (b.tur === 'quiz') l = l.concat(b.sorular); }); });
    return l;
  }
  function gunAnahtari(t) { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Amsterdam', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(t)); }
  function odevGunleri(h) {                  // ödev haftasının 7 günü, haftanın açıldığı günden başlar
    var t = acilisi(h) || Date.now(), l = [];
    for (var i = 0; i < 7; i++) l.push({ anahtar: gunAnahtari(t + i * 864e5), t: t + i * 864e5 });
    return l;
  }
  function testAdet(h) { return Math.min(ODEV_TEST, haftaSorulari(h).length); }
  function gorevTamam(h) {
    var g = h.odev.gorev, k = odevKayit(h);
    if (g.tur === 'namaz') { var n = k.namaz || {}; return odevGunleri(h).every(function (d) { return (n[d.anahtar] || []).some(Boolean); }); }
    return (k.liste || []).filter(Boolean).length >= (g.enAz || 1);
  }
  function odevParcalari(h) {
    var o = h.odev || {}, k = odevKayit(h), l = [];
    if (ezberBlogu(h)) l.push({ id: 'ezber', tamam: !!k.ezber });
    if (o.tecvid && o.tecvid.length) l.push({ id: 'tecvid', tamam: o.tecvid.every(function (x, i) { return !!(k.tecvid && k.tecvid[i]); }) });
    if (testAdet(h)) l.push({ id: 'test', tamam: (k.test || 0) >= Math.ceil(testAdet(h) * ODEV_GECER) });
    if (o.gorev) l.push({ id: 'gorev', tamam: gorevTamam(h) });
    return l;
  }
  function odevDurum(h) { var l = odevParcalari(h); return { tamam: l.filter(function (x) { return x.tamam; }).length, toplam: l.length }; }
  function odevTamamHafta() {
    return D.sira.filter(function (id) {
      var h = D.haftalar[id]; if (!h || !h.odev || kilitli(h)) return false;
      var d = odevDurum(h); return d.toplam > 0 && d.tamam === d.toplam;
    }).length;
  }
  function odevTeslim(h) {                    // bir sonraki dersin günü
    var l = grupBul(h.grup) ? grupBul(h.grup).haftalar : D.sira, s = D.haftalar[l[l.indexOf(h.id) + 1]];
    var t = s && s.acilis ? acilisi(s) : (acilisi(h) ? acilisi(h) + 7 * 864e5 : 0);
    if (!t) return null;
    var g = { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/Amsterdam' };
    return { nl: new Intl.DateTimeFormat('nl-NL', g).format(new Date(t)), tr: new Intl.DateTimeFormat('tr-TR', g).format(new Date(t)) };
  }
  function odevSeridi(h) {
    if (!h.odev) return '';
    var d = odevDurum(h);
    return '<a class="yaris-serit odev-serit" href="#/' + esc(h.id) + '/odev"><span>Huiswerk van deze week · ' + d.tamam + '/' + d.toplam +
      '<small class="tr" lang="tr">Bu haftanın ödevleri · ' + d.tamam + '/' + d.toplam + '</small></span><span class="ok" aria-hidden="true">›</span></a>';
  }
  // ---- Veliler için: haftanın kontrol listesi (her hafta konulardan kendiliğinden kurulur) ----
  function veliMaddeleri(h) {
    if (!h || !h.konular) return [];
    var ez = ezberBlogu(h), konular = h.konular.filter(function (k) { return !ez || k !== ez.konu; });
    var l = [{ id: 'konu', nl: 'Ik heb met mijn kind gepraat over de onderwerpen van deze week: ' + konular.map(function (k) { return nl(k.kisa); }).join(', ') + '.',
      tr: 'Bu haftanın konularını çocuğumla konuştum: ' + konular.map(function (k) { return tr(k.kisa); }).join(', ') + '.', link: '#/' + h.id + '/' + konular[0].id }];
    if (ez) {
      l.push({ id: 'dinle', nl: 'We hebben samen geluisterd naar: ' + nl(ez.konu.ad) + '.', tr: 'Birlikte dinledik: ' + tr(ez.konu.ad) + '.', link: '#/' + h.id + '/' + ez.konu.id });
      l.push({ id: 'ezber', nl: 'Mijn kind heeft de ezber aan mij voorgelezen.', tr: 'Çocuğum ezberini bana okudu.' });
    }
    if (h.odev) l.push({ id: 'odev', nl: 'Ik heb gekeken of het huiswerk af is.', tr: 'Ödevlerinin bitip bitmediğine baktım.', link: '#/' + h.id + '/odev' });
    if (h.veli && h.veli.soru) l.push({ id: 'soru', nl: 'We hebben thuis deze vraag besproken: “' + h.veli.soru.nl + '”', tr: 'Evde bu soruyu konuştuk: “' + h.veli.soru.tr + '”' });
    return l;
  }
  function veliKayit(h) { var t = oku('dersler-veli', {}); return (t && t[h.id]) || {}; }
  function veliDurum(h) {
    var m = veliMaddeleri(h), k = veliKayit(h);
    return { toplam: m.length, tamam: m.filter(function (x) { return k[x.id]; }).length };
  }
  function veliSeridi(h) {
    if (!veliMaddeleri(h).length) return '';
    var d = veliDurum(h);
    return '<a class="yaris-serit odev-serit veli-serit" href="#/' + esc(h.id) + '/veli"><span>👪 Voor ouders · ' + d.tamam + '/' + d.toplam +
      '<small class="tr" lang="tr">Veliler için · ' + d.tamam + '/' + d.toplam + '</small></span><span class="ok" aria-hidden="true">›</span></a>';
  }
  function veliSayfasi(h) {
    document.title = 'Voor ouders · week ' + h.no + ' · Ahi Evran Camii';
    ust.className = 'ust';
    ust.innerHTML = '<div class="kap"><a class="geri" href="#/' + esc(h.id) + '">‹ Week ' + esc(h.no) + '<small class="tr" lang="tr">' + esc(h.no) + '. hafta</small></a>' +
      '<span class="marka kucuk">Voor ouders<small class="tr" lang="tr">Veliler için</small></span></div>';
    var m = veliMaddeleri(h), T = window.TABLO, hs = T && T.hesap(), cocuk = hs && hs.kullanici !== 'hoca';
    function ciz() {
      var k = veliKayit(h), d = veliDurum(h);
      govde.innerHTML = '<div class="odev veli"><h1>Week ' + esc(h.no) + ': thuis meedoen<span class="tr" lang="tr">' + esc(h.no) + '. hafta: evde birlikte</span></h1>' +
        '<p class="giris">Beste ouders, zo helpt u uw kind deze week. Vink af wat u gedaan heeft.<span class="tr" lang="tr">Değerli veliler, bu hafta çocuğunuza böyle destek olabilirsiniz. Yaptıklarınızı işaretleyin.</span></p>' +
        (cocuk ? '<p class="veli-bilgi gorur">✓ De leraar ziet hoeveel punten u heeft afgevinkt (alleen het aantal).<span class="tr" lang="tr">Hocamız kaç maddeyi işaretlediğinizi görür (sadece sayıyı).</span></p>'
               : '<p class="veli-bilgi">Uw vinkjes blijven op deze telefoon. Wilt u dat de leraar ze ziet? Open deze lijst op de telefoon waarop uw kind is ingelogd.<span class="tr" lang="tr">İşaretleriniz bu telefonda kalır. Hocanın görmesini istiyorsanız bu listeyi çocuğunuzun giriş yaptığı telefonda açın.</span></p>') +
        '<p class="veli-sayac" role="status">' + d.tamam + ' / ' + d.toplam + (d.tamam === d.toplam ? ' · Maşallah! Barakallahu fikum 🌟' : '') + '</p>' +
        '<ul class="veli-liste">' + m.map(function (x) {
          return '<li><button type="button" class="veli-madde" data-id="' + esc(x.id) + '" aria-pressed="' + (k[x.id] ? 'true' : 'false') + '">' + ODEV_TIK +
            '<span>' + esc(x.nl) + '<small class="tr" lang="tr">' + esc(x.tr) + '</small></span></button>' +
            (x.link ? '<a class="veli-git" href="' + esc(x.link) + '">Openen<small>Aç</small></a>' : '') + '</li>';
        }).join('') + '</ul></div>';
      govde.querySelectorAll('.veli-madde').forEach(function (b) {
        b.addEventListener('click', function () {
          var t = oku('dersler-veli', {}) || {}, kk = t[h.id] || {}, id = b.dataset.id;
          if (kk[id]) delete kk[id]; else kk[id] = 1;
          t[h.id] = kk; yaz('dersler-veli', t);
          var once = d.tamam; ciz();
          var yeni = veliDurum(h);
          if (yeni.tamam > once && window.SES) SES.cal(yeni.tamam === yeni.toplam ? 'rekor' : 'dogru');
          sinifGonderSonra();
        });
      });
    }
    ciz();
  }

  var ODEV_TIK = '<svg class="odev-tik" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M7.5 12.5l3 3 6-6.5"/></svg>';
  function odevBaslik(id, nlB, trB) { return '<h3 data-parca-baslik="' + id + '">' + ODEV_TIK + '<span>' + nlB + '<small class="tr" lang="tr">' + trB + '</small></span></h3>'; }

  function odevSayfasi(h) {
    document.title = 'Huiswerk week ' + h.no + ' · Ahi Evran Camii';
    ust.className = 'ust';
    ust.innerHTML = '<div class="kap"><a class="geri" href="#/' + esc(h.id) + '">‹ Week ' + esc(h.no) + '<small class="tr" lang="tr">' + esc(h.no) + '. hafta</small></a>' +
      '<span class="marka kucuk">Huiswerk<small class="tr" lang="tr">Ödev</small></span></div>';
    if (!h.odev) { govde.innerHTML = '<p class="giris">Deze week heeft geen huiswerk. <span class="tr" lang="tr">Bu haftanın ödevi yok.</span></p>'; return; }
    var o = h.odev, k = odevKayit(h), ez = ezberBlogu(h), n = testAdet(h), teslim = odevTeslim(h);
    var html = '<div class="odev"><h1>Huiswerk van week ' + esc(h.no) + '<span class="tr" lang="tr">' + esc(h.no) + '. haftanın ödevleri</span></h1>' +
      (teslim ? '<p class="giris">Maak het af vóór de les op ' + esc(teslim.nl) + '. <span class="tr" lang="tr">' + esc(teslim.tr) + ' dersine kadar bitir.</span></p>' : '') +
      girisUyarisi() + '<div class="odev-ozet" role="status"></div>';

    if (ez) html += '<section class="blok odev-parca renk-ezber" data-parca="ezber">' + odevBaslik('ezber', nl(ez.konu.ad), tr(ez.konu.ad)) +
      '<p>Luister naar elke âyet, zeg hem na en leer de sûre uit je hoofd. In de les lees je hem voor aan je leraar.<span class="tr" lang="tr">Her âyeti dinle, tekrar et ve sûreyi ezberle. Derste hocana ezberden okursun.</span></p>' +
      yardimciCiz(ez.b.ayetler) + ayetListesi(ez.b.ayetler) +
      '<button type="button" class="dugme secim ezberledim" aria-pressed="' + (k.ezber ? 'true' : 'false') + '">Ik ken hem uit mijn hoofd<small>Ezberledim</small></button>' +
      (haftaPlani(h) ? ' <button type="button" class="dugme secim namazda" aria-pressed="' + (ezberYerel.namaz[haftaPlani(h).id] ? 'true' : 'false') + '">Ik heb hem in het gebed gelezen<small>Namazda okudum</small></button>' +
        '<p class="not">Lees de nieuwe sûre deze week in je gebed. Dat is niet verplicht voor het huiswerk. <span class="tr" lang="tr">Yeni sûreyi bu hafta namazda oku. Ödev için şart değil.</span></p>' : '') +
      '</section>';

    if (o.tecvid && o.tecvid.length) html += '<section class="blok odev-parca renk-kuran" data-parca="tecvid">' + odevBaslik('tecvid', 'Tecvid-speurtocht', 'Tecvid avı') +
      '<p>Tik op de woorden die bij de regel horen en controleer.<span class="tr" lang="tr">Kurala uyan kelimelere dokun ve kontrol et.</span></p>' +
      o.tecvid.map(function (x, i) {
        var m = MEDD[x.hedef] || { ad: x.hedef };
        return '<div class="avci" data-i="' + i + '"><p class="avci-gorev"><b>Medd-i ' + esc(m.ad) + ': ' + x.dogru.length + (x.dogru.length > 1 ? ' woorden' : ' woord') + '</b>' +
          '<span class="tr" lang="tr">Medd-i ' + esc(m.ad) + ' olan ' + x.dogru.length + ' kelimeyi bul</span></p><p class="kaynak">' + esc(x.kaynak) + '</p>' +
          '<div class="avci-ayet" lang="ar">' + x.kelimeler.map(function (w, j) { return '<button type="button" class="avci-k ar" data-j="' + j + '" aria-pressed="false">' + esc(w) + '</button>'; }).join('') + '</div>' +
          '<div class="avci-sonuc" role="status"></div><button type="button" class="dugme kontrol">Controleer<small>Kontrol et</small></button></div>';
      }).join('') + '</section>';

    if (n) html += '<section class="blok odev-parca renk-siyer" data-parca="test">' + odevBaslik('test', 'Test van de week', 'Haftanın testi') +
      '<p>' + n + ' vragen over alle onderwerpen van deze week. Klaar als je er minstens ' + Math.ceil(n * ODEV_GECER) + ' goed hebt.<span class="tr" lang="tr">Haftanın bütün konularından ' + n + ' soru. En az ' + Math.ceil(n * ODEV_GECER) + ' doğru yapınca tamam.</span></p>' +
      '<p class="odev-en-iyi"></p><div class="oyun odev-test"><div class="oyun-ic"></div></div></section>';

    if (o.gorev) {
      var g = o.gorev;
      html += '<section class="blok odev-parca renk-ibadet" data-parca="gorev">';
      if (g.tur === 'namaz') {
        var bugun = gunAnahtari(Date.now()), nm = k.namaz || {};
        html += odevBaslik('gorev', 'Doe het: je gebeden deze week', 'Uygula: bu haftaki namazların') +
          '<p>Kruis elke dag aan welke gebeden je hebt gedaan. Dit is alleen voor jou, wees eerlijk. Klaar als je alle 7 dagen iets hebt ingevuld.<span class="tr" lang="tr">Her gün kıldığın vakitleri işaretle. Bu sadece senin için, dürüst ol. 7 günün hepsini doldurunca tamam.</span></p>' +
          '<div class="namaz-tablo" role="group" aria-label="Gebeden · Namazlar"><span></span>' + VAKITLER.map(function (v) { return '<span class="vakit-ad">' + v.tr + '<small>' + v.nl + '</small></span>'; }).join('') +
          odevGunleri(h).map(function (d) {
            var ileride = d.anahtar > bugun, l = nm[d.anahtar] || [];
            var adNl = new Intl.DateTimeFormat('nl-NL', { weekday: 'short', day: 'numeric', timeZone: 'Europe/Amsterdam' }).format(new Date(d.t));
            var adTr = new Intl.DateTimeFormat('tr-TR', { weekday: 'short', day: 'numeric', timeZone: 'Europe/Amsterdam' }).format(new Date(d.t));
            return '<span class="gun-ad' + (d.anahtar === bugun ? ' bugun' : '') + '">' + esc(adTr) + '<small>' + esc(adNl) + '</small></span>' +
              VAKITLER.map(function (v, vi) {
                return '<button type="button" class="vakit" data-gun="' + d.anahtar + '" data-v="' + vi + '" aria-pressed="' + (l[vi] ? 'true' : 'false') + '"' + (ileride ? ' disabled' : '') +
                  ' aria-label="' + esc(adTr) + ' ' + v.tr + '"></button>';
              }).join('');
          }).join('') + '</div><p class="namaz-say"></p>';
      } else {
        var ls = k.liste || [];
        html += odevBaslik('gorev', 'Doe het deze week', 'Bu hafta uygula') +
          '<p>Doe er minstens ' + (g.enAz || 1) + ' en tik aan wat je gedaan hebt.<span class="tr" lang="tr">En az ' + (g.enAz || 1) + ' tanesini yap ve yaptıklarını işaretle.</span></p>' +
          '<div class="gorev-liste">' + g.maddeler.map(function (m, i) {
            return '<button type="button" class="gorev" data-i="' + i + '" aria-pressed="' + (ls[i] ? 'true' : 'false') + '">' + ODEV_TIK + '<span>' + ikiSatir(m) + '</span></button>';
          }).join('') + '</div>';
      }
      html += '</section>';
    }
    govde.innerHTML = html + '<p class="odev-not">Alles blijft op dit apparaat. Laat het in de les aan je leraar zien.<span class="tr" lang="tr">Her şey bu cihazda kalır. Derste hocana göster.</span></p></div>';

    function guncelle() {
      var l = odevParcalari(h), d = l.filter(function (x) { return x.tamam; }).length;
      l.forEach(function (x) { var e = govde.querySelector('[data-parca="' + x.id + '"]'); if (e) e.classList.toggle('tamam', x.tamam); });
      govde.querySelector('.odev-ozet').innerHTML = d === l.length
        ? '<b>Alles klaar! Laat het in de les zien.</b><span class="tr" lang="tr">Hepsi tamam! Derste hocana göster.</span>'
        : '<b>' + d + ' van de ' + l.length + ' klaar</b><span class="tr" lang="tr">' + l.length + ' ödevden ' + d + '’i tamam</span>';
      govde.querySelector('.odev-ozet').classList.toggle('bitti', d === l.length);
      var ei = govde.querySelector('.odev-en-iyi');
      if (ei) ei.innerHTML = k.test ? 'Beste score: ' + k.test + ' / ' + n + '<span class="tr" lang="tr"> · En iyi: ' + k.test + ' / ' + n + '</span>' : '';
      var ns = govde.querySelector('.namaz-say');
      if (ns) {
        var t = 0; Object.keys(k.namaz || {}).forEach(function (g) { t += (k.namaz[g] || []).filter(Boolean).length; });
        ns.innerHTML = t + ' van de 35 gebeden<span class="tr" lang="tr"> · 35 vakitten ' + t + '’i</span>';
      }
    }

    var eb = govde.querySelector('.ezberledim');
    if (eb) eb.addEventListener('click', function () {
      k.ezber = !k.ezber; eb.setAttribute('aria-pressed', k.ezber ? 'true' : 'false');
      if (k.ezber && window.SES) SES.cal('dogru');
      odevKaydet(); guncelle();
    });
    var nb = govde.querySelector('.namazda');
    if (nb) nb.addEventListener('click', function () {
      var x = haftaPlani(h), v = !ezberYerel.namaz[x.id];
      nb.setAttribute('aria-pressed', v ? 'true' : 'false');
      if (v && window.SES) SES.cal('dogru');
      namazdaYaz(x, v);
    });

    govde.querySelectorAll('.avci').forEach(function (el) {
      var i = Number(el.dataset.i), x = o.tecvid[i], dugmeler = el.querySelectorAll('.avci-k'), sonuc = el.querySelector('.avci-sonuc'), kontrol = el.querySelector('.kontrol');
      function cozuldu() {
        dugmeler.forEach(function (b, j) { b.disabled = true; b.classList.toggle('dogru', x.dogru.indexOf(j) !== -1); b.classList.remove('yanlis'); b.setAttribute('aria-pressed', x.dogru.indexOf(j) !== -1 ? 'true' : 'false'); });
        sonuc.innerHTML = '<div class="geri-bildirim dogru"><b>Goed! · Doğru!</b>' + iki(x.aciklama) + '</div>';
        kontrol.remove();
      }
      if (k.tecvid && k.tecvid[i]) { cozuldu(); return; }
      dugmeler.forEach(function (b) {
        b.addEventListener('click', function () { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); b.classList.remove('yanlis'); sonuc.innerHTML = ''; });
      });
      kontrol.addEventListener('click', function () {
        var secili = [], yanlis = 0, eksik = 0;
        dugmeler.forEach(function (b, j) { if (b.getAttribute('aria-pressed') === 'true') secili.push(j); });
        secili.forEach(function (j) { if (x.dogru.indexOf(j) === -1) { yanlis++; dugmeler[j].classList.add('yanlis'); } });
        // Yanlış seçilenler kısa bir süre kırmızı görünür, sonra kendiliğinden kalkar: çocuk tek tek kapatmak zorunda kalmaz
        if (yanlis) setTimeout(function () {
          dugmeler.forEach(function (b) { if (b.classList.contains('yanlis')) { b.classList.remove('yanlis'); b.setAttribute('aria-pressed', 'false'); } });
        }, 1500);
        x.dogru.forEach(function (j) { if (secili.indexOf(j) === -1) eksik++; });
        if (!yanlis && !eksik) {
          if (!k.tecvid) k.tecvid = [];
          k.tecvid[i] = true; odevKaydet(); guncelle();
          if (window.SES) SES.cal('dogru');
          cozuldu();
          return;
        }
        if (window.SES) SES.cal('yanlis');
        sonuc.innerHTML = '<div class="geri-bildirim yanlis"><b>Nog niet · Henüz değil</b>' +
          (yanlis ? '<p>' + yanlis + (yanlis > 1 ? ' woorden passen' : ' woord past') + ' niet bij de regel (rood, verdwijnt zo).</p><p class="tr" lang="tr">' + yanlis + ' kelime kurala uymuyor (kırmızı, birazdan kalkar).</p>' : '') +
          (eksik ? '<p>Je mist nog ' + eksik + (eksik > 1 ? ' woorden' : ' woord') + '.</p><p class="tr" lang="tr">' + eksik + ' kelime daha var.</p>' : '') + '</div>';
      });
    });

    var te = govde.querySelector('.odev-test');
    if (te) quizKur(te, { sorular: haftaSorulari(h), goster: n }, {
      hafta: h.id, konu: 'odev', bi: 'test',
      bitince: function (dogru) { k.test = Math.max(k.test || 0, dogru); odevKaydet(); guncelle(); }
    });

    govde.querySelectorAll('.vakit').forEach(function (b) {
      b.addEventListener('click', function () {
        if (!k.namaz) k.namaz = {};
        var l = k.namaz[b.dataset.gun] || [false, false, false, false, false], v = Number(b.dataset.v);
        l[v] = !l[v]; k.namaz[b.dataset.gun] = l;
        b.setAttribute('aria-pressed', l[v] ? 'true' : 'false');
        odevKaydet(); guncelle();
      });
    });
    govde.querySelectorAll('.gorev').forEach(function (b) {
      b.addEventListener('click', function () {
        if (!k.liste) k.liste = [];
        var i = Number(b.dataset.i); k.liste[i] = !k.liste[i];
        b.setAttribute('aria-pressed', k.liste[i] ? 'true' : 'false');
        if (k.liste[i] && window.SES) SES.cal('adim');
        odevKaydet(); guncelle();
      });
    });
    guncelle();
  }

  // =========================================================
  // Sınıf tablosu ve gelişim (#/sinif). Sadece giriş yapan, listedeki çocuklar ve hoca görür.
  // Puan: yıldız x10, tecvid avı x10, haftanın testi doğru x5, Zor yarış doğru x5, ezber 50 (hoca onaylar);
  // Genel tabloda her rozet 20. Giriş yapmış çocuğun ilerlemesi kendiliğinden gönderilir.
  // Namaz çizelgesi ve "Ezberledim" gönderilmez; sadece bu cihazda kalır.
  // =========================================================
  var PUAN = { yildiz: 10, avci: 10, test: 5, zor: 5, ezber: 50, rozet: 20 };
  var sinifBen = null;                 // { uid, ad } ya da { uid, yok: true } (hoca ya da listede olmayan)
  var gonderZamani = null;
  function tabloHaftalari() { return grupHaftalari().map(function (id) { return D.haftalar[id]; }).filter(function (h) { return h && !kilitBekliyor(h); }); }
  function yerelIlerleme(h) {
    var k = odevler[h.id] || {};
    return { yildiz: haftaYildizi(h).kazanilan, avci: (k.tecvid || []).filter(Boolean).length, test: k.test || 0 };
  }
  function benKimim() {
    var T = window.TABLO, hs = T && T.hesap();
    if (!hs) return Promise.resolve(null);
    if (sinifBen && sinifBen.uid === hs.uid) return Promise.resolve(sinifBen.yok ? null : sinifBen);
    return T.ogrenci().then(function (o) { sinifBen = o; return o; }, function (e) {
      if (e && e.kod === 'LISTEDE_YOK') { sinifBen = { uid: hs.uid, yok: true }; return null; }
      throw e;
    });
  }
  // Giriş yapmış çocuk siteyi açınca günde bir kez "son giriş" yazılır (hoca kimin girdiğini görsün). Hata olursa sessizce geçer.
  function girisGunuYaz() {
    var T = window.TABLO, hs = T && T.hesap();
    if (!hs || hs.kullanici === 'hoca' || !T.sinif.girisYaz) return;
    var g = gunAnahtari(Date.now()), o = oku('dersler-giris-gunu', null);
    if (o && o.uid === hs.uid && o.gun === g) return;
    benKimim().then(function (ben) {
      if (!ben) return;
      return T.sinif.girisYaz(ben.uid).then(function () { yaz('dersler-giris-gunu', { uid: ben.uid, gun: g }); });
    }).catch(function () {});
  }
  function sinifGonderSonra() {
    girisGunuYaz();
    if (!window.TABLO || !TABLO.hesap()) return;
    clearTimeout(gonderZamani);
    gonderZamani = setTimeout(function () { sinifGonder(); }, 2000);
  }
  // Bu cihazdaki ilerlemeyi gönderir. Sunucudaki daha yüksekse onu korur (başka cihaz).
  function sinifGonder() {
    var T = window.TABLO;
    if (!T || !T.hesap()) return Promise.resolve(false);
    return benKimim().then(function (ben) {
      if (!ben) return false;
      var g = oku('dersler-gonderildi', {});
      if (!g || g.uid !== ben.uid) g = { uid: ben.uid, haftalar: {}, rozet: -1 };
      var isler = [];
      tabloHaftalari().forEach(function (h) {
        var y = yerelIlerleme(h), o = g.haftalar[h.id];
        if (!y.yildiz && !y.avci && !y.test) return;
        if (o && o.yildiz >= y.yildiz && o.avci >= y.avci && o.test >= y.test) return;
        isler.push(T.sinif.belge('haftalar/' + h.id + '/ilerleme/' + ben.uid).then(function (s) {
          s = s || {};
          var yeni = { ad: ben.ad, yildiz: Math.max(y.yildiz, s.yildiz || 0), avci: Math.max(y.avci, s.avci || 0), test: Math.max(y.test, s.test || 0) };
          return T.sinif.ilerlemeYaz(h.id, ben.uid, yeni).then(function () { g.haftalar[h.id] = { yildiz: yeni.yildiz, avci: yeni.avci, test: yeni.test }; });
        }));
      });
      // Veli kontrol listesi: sadece işaretli madde sayısı gider (azalırsa da güncellenir)
      if (!g.veli) g.veli = {};
      tabloHaftalari().forEach(function (h) {
        var v = veliDurum(h);
        if (!v.toplam || g.veli[h.id] === v.tamam || (!v.tamam && g.veli[h.id] === undefined)) return;
        isler.push(T.sinif.veliYaz(h.id, ben.uid, v.tamam, v.toplam).then(function () { g.veli[h.id] = v.tamam; }));
      });
      var benim = ROZETLER.filter(function (r) { return rozet.k[r.id]; }).map(function (r) { return r.id; });
      if (benim.length && benim.length !== g.rozet) {
        isler.push(T.sinif.belge('rozetler/' + ben.uid).then(function (s) {
          var l = benim.slice();
          ((s && s.liste) || []).forEach(function (x) { if (l.indexOf(x) === -1) l.push(x); });
          l = l.slice(0, 40);
          return T.sinif.rozetYaz(ben.uid, { ad: ben.ad, sayi: l.length, liste: l }).then(function () { g.rozet = benim.length; });
        }));
      }
      return Promise.all(isler).then(function () { yaz('dersler-gonderildi', g); return true; });
    }).catch(function () { return false; });
  }

  // Bütün haftaların satırlarını toplar: uid -> { uid, ad, kullanici, haftalar: { id: { yildiz, avci, test, zor, ezber } }, rozet, rozetler }
  function sinifVerisi(hocaMi) {
    var T = window.TABLO, haftalar = tabloHaftalari(), kisi = {};
    function al(uid, ad) {
      if (!kisi[uid]) kisi[uid] = { uid: uid, ad: ad || '', haftalar: {}, rozet: 0, rozetler: [], ezberler: [], ezberEk: 0 };
      if (ad && !kisi[uid].ad) kisi[uid].ad = ad;
      return kisi[uid];
    }
    function hafta(x, id) { if (!x.haftalar[id]) x.haftalar[id] = { yildiz: 0, avci: 0, test: 0, zor: 0, ezber: false }; return x.haftalar[id]; }
    var isler = [];
    haftalar.forEach(function (h) {
      isler.push(T.sinif.liste('haftalar/' + h.id + '/ilerleme').then(function (l) { l.forEach(function (d) { var w = hafta(al(d.id, d.ad), h.id); w.yildiz = d.yildiz || 0; w.avci = d.avci || 0; w.test = d.test || 0; }); }));
      if (h.zor && h.zor.length) isler.push(T.oku(h.id, 300, true).then(function (l) { l.forEach(function (d) { hafta(al(d.id, d.ad), h.id).zor = d.dogru || 0; }); }));
    });
    isler.push(T.sinif.liste('rozetler').then(function (l) { l.forEach(function (d) { var x = al(d.id, d.ad); x.rozet = d.sayi || 0; x.rozetler = d.liste || []; }); }));
    // Ezber onayları: bir tablo haftasının ezberi o haftaya, diğerleri (önceki dualar, sûreler) sadece genel puana
    isler.push(ezberOnaylari().then(function (s) {
      Object.keys(s).forEach(function (uid) {
        var x = al(uid, s[uid].ad); x.ezberler = s[uid].liste.slice(); x.ezberEk = 0;
        x.ezberler.forEach(function (id) {
          var o = planOge(id), h = o && planHaftasi(o);
          if (h && haftalar.indexOf(h) !== -1) hafta(x, h.id).ezber = true; else x.ezberEk++;
        });
      });
    }));
    if (hocaMi) haftalar.forEach(function (h) {
      isler.push(T.sinif.liste('haftalar/' + h.id + '/veli').then(function (l) { l.forEach(function (d) { hafta(al(d.id), h.id).veli = [d.sayi || 0, d.toplam || 0]; }); }, function () {}));   // kurallar yayınlanmadıysa boş geçer
    });
    if (hocaMi) isler.push(T.sinif.liste('girisler').then(function (l) { l.forEach(function (d) { al(d.id).sonGiris = d.son || null; }); }, function () {}));   // kurallar yayınlanmadıysa boş geçer
    if (hocaMi) isler.push(T.sinif.liste('ogrenciler').then(function (l) { l.forEach(function (d) { var x = al(d.id, d.ad); x.ad = d.ad; x.kullanici = d.kullanici || ''; x.listede = true; }); }));
    return Promise.all(isler).then(function () {
      var l = Object.keys(kisi).map(function (k) { return kisi[k]; });
      // Hoca listesi varsa listede olmayanlar (eski hesaplar) tabloda görünmez
      if (hocaMi) l = l.filter(function (x) { return x.listede; });
      return l;
    });
  }
  // Hoca listesinde: çocuğun siteye son girdiği gün
  function sonGirisYazi(t) {
    if (!t) return '<small class="son-giris yok">Nog nooit ingelogd · Hiç giriş yapmadı</small>';
    var gun = Math.round((Date.parse(gunAnahtari(Date.now())) - Date.parse(gunAnahtari(t))) / 864e5);
    var nl = gun <= 0 ? 'vandaag' : gun === 1 ? 'gisteren' : new Intl.DateTimeFormat('nl-NL', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'Europe/Amsterdam' }).format(new Date(t));
    var trr = gun <= 0 ? 'bugün' : gun === 1 ? 'dün' : new Intl.DateTimeFormat('tr-TR', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'Europe/Amsterdam' }).format(new Date(t));
    return '<small class="son-giris' + (gun > 7 ? ' eski' : '') + '">Laatst ingelogd: ' + esc(nl) + ' · Son giriş: ' + esc(trr) + '</small>';
  }
  function haftaPuani(w) { return w ? w.yildiz * PUAN.yildiz + w.avci * PUAN.avci + w.test * PUAN.test + w.zor * PUAN.zor + (w.ezber ? PUAN.ezber : 0) : 0; }
  function genelPuan(x) { return Object.keys(x.haftalar).reduce(function (t, id) { return t + haftaPuani(x.haftalar[id]); }, 0) + (x.ezberEk || 0) * PUAN.ezber + x.rozet * PUAN.rozet; }
  function haftaEnCok(h) {
    var o = h.odev || {};
    return { yildiz: haftaYildizi(h).toplam, avci: (o.tecvid || []).length, test: testAdet(h), zor: h.zor && h.zor.length ? Math.min(ZOR.tur, h.zor.length) : 0, ezber: !!ezberBlogu(h) };
  }

  var MADALYA_MINI = '<svg class="rozet-mini" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="14" r="6.5"/><path d="M8.5 3.5l3.5 5 3.5-5"/></svg>';
  function sinifSayfasi() {
    var T = window.TABLO;
    document.title = 'Mijn klas · Ahi Evran Camii';
    ust.className = 'ust';
    ust.innerHTML = '<div class="kap"><a class="geri" href="#/">‹ Alle weken<small class="tr" lang="tr">Tüm haftalar</small></a>' +
      '<span class="marka kucuk">Mijn klas<small class="tr" lang="tr">Sınıfım</small></span></div>';
    var gecerli = true, veri = [], gorunum = 'hafta', haftalar = tabloHaftalari(), secili = haftalar.length ? haftalar[haftalar.length - 1].id : null, odak = null, hocaMi = false, ben = null;
    temizlik.push(function () { gecerli = false; });
    function suAn() { return gecerli; }
    var bilgi = EZBER_GIZLILIK;
    if (!T) { govde.innerHTML = '<div class="sinif"><p class="uyari">' + baglantiHatasi() + '</p></div>'; return; }
    if (!T.hesap()) return girisEkrani();
    yukle();

    function girisEkrani(uyari) {
      govde.innerHTML = '<div class="sinif"><h1>Mijn klas<span class="tr" lang="tr">Sınıfım</span></h1>' +
        '<p class="giris">Log in en zie de ranglijst van de klas, je punten en hoe je groeit. Je gebruikersnaam en wachtwoord krijg je van je leraar.' +
        '<span class="tr" lang="tr">Giriş yap; sınıfın puan tablosunu, puanlarını ve gelişimini gör. Kullanıcı adını ve şifreni hocandan alırsın.</span></p>' +
        girisKutusu(uyari) + bilgi + '</div>';
      girisBagla(function () { sinifBen = null; if (suAn()) yukle(); }, girisEkrani, uyari);
    }
    function yukle() {
      govde.innerHTML = '<div class="sinif"><p class="sayac">Laden…<span class="tr" lang="tr"> · Yükleniyor…</span></p></div>';
      hocaMi = T.hesap().kullanici === 'hoca';
      (hocaMi ? Promise.resolve(null) : benKimim()).then(function (b) {
        ben = b;
        if (!hocaMi && !ben) return yokEkrani();
        return (hocaMi ? Promise.resolve() : sinifGonder()).then(function () { return sinifVerisi(hocaMi); }).then(function (l) {
          if (!suAn()) return;
          veri = l;
          if (!hocaMi && !veri.some(function (x) { return x.uid === ben.uid; })) veri.push({ uid: ben.uid, ad: ben.ad, haftalar: {}, rozet: 0, rozetler: [], ezberler: [], ezberEk: 0 });
          if (!hocaMi) kendiOnaylarim(veri.filter(function (x) { return x.uid === ben.uid; })[0].ezberler);
          odak = hocaMi ? odak : ben.uid;
          ciz();
        });
      }).catch(function (e) {
        if (!suAn()) return;
        if (e && (e.durum === 401 || e.kod === 'GIRIS_YOK')) return girisEkrani();
        govde.innerHTML = '<div class="sinif"><p class="uyari">' + baglantiHatasi(e) + '</p><button type="button" class="dugme kucuk yeniden">Opnieuw proberen<small>Tekrar dene</small></button></div>';
        govde.querySelector('.yeniden').addEventListener('click', yukle);
      });
    }
    function yokEkrani() {
      govde.innerHTML = '<div class="sinif"><h1>Mijn klas<span class="tr" lang="tr">Sınıfım</span></h1>' +
        '<p class="uyari">Je account staat nog niet in de klaslijst. Vraag het aan je leraar. <span class="tr" lang="tr">Hesabın henüz sınıf listesinde yok. Hocana söyle.</span></p>' +
        '<button type="button" class="dugme kucuk cikis">Uitloggen<small>Çıkış</small></button></div>';
      govde.querySelector('.cikis').addEventListener('click', function () { T.cikis(); sinifBen = null; girisEkrani(); });
    }
    function sirala() {
      return veri.map(function (x) { return { x: x, p: gorunum === 'genel' ? genelPuan(x) : haftaPuani(x.haftalar[secili]) }; })
        .sort(function (a, b) { return b.p - a.p || a.x.ad.localeCompare(b.x.ad, 'tr'); });
    }
    function ciz() {
      var l = sirala(), h = D.haftalar[secili], sira = 0, onceki = null;
      var satirlar = l.map(function (o, i) {
        if (o.p !== onceki) { sira = i + 1; onceki = o.p; }
        var w = o.x.haftalar[secili] || {}, benMi = !hocaMi && ben && o.x.uid === ben.uid;
        return '<li class="' + (benMi ? 'ben' : '') + (odak === o.x.uid ? ' odak' : '') + (sira === 1 && o.p > 0 ? ' s1' : '') + '" data-uid="' + esc(o.x.uid) + '">' +
          '<span class="sira-no">' + sira + '</span><button type="button" class="sinif-ad">' + esc(o.x.ad || '?') + (benMi ? '<small> · jij · sen</small>' : '') + '</button>' +
          '<span class="rozet-say" title="Badges · Rozetler">' + MADALYA_MINI + o.x.rozet + '</span>' +
          (hocaMi && gorunum === 'hafta' && veliMaddeleri(h || {}).length ? '<span class="veli-say' + (w.veli && w.veli[0] ? ' var' : '') + '" title="Ouders · Veli">👪 ' + (w.veli ? w.veli[0] + '/' + w.veli[1] : '–') + '</span>' : '') +
          (hocaMi && gorunum === 'hafta' && h && ezberBlogu(h) && haftaPlani(h) ? '<button type="button" class="ezber-onay" aria-pressed="' + (w.ezber ? 'true' : 'false') + '" aria-label="Ezber ' + esc(o.x.ad) + '">Ezber</button>' : '') +
          '<b class="sinif-puan">' + o.p + '</b></li>';
      }).join('');
      govde.innerHTML = '<div class="sinif">' +
        '<div class="sinif-bas"><h1>Mijn klas<span class="tr" lang="tr">Sınıfım</span></h1>' +
        '<p class="sinif-selam">' + (hocaMi ? 'Leraar · Hoca' : 'Selam, ' + esc(ben.ad) + '!') + ' <button type="button" class="dugme kucuk cikis">Uitloggen<small>Çıkış</small></button></p></div>' +
        '<div class="sinif-sekmeler" role="tablist">' +
        '<button type="button" role="tab" class="sinif-sekme" data-g="hafta" aria-selected="' + (gorunum === 'hafta') + '">Deze week<small>Bu hafta</small></button>' +
        '<button type="button" role="tab" class="sinif-sekme" data-g="genel" aria-selected="' + (gorunum === 'genel') + '">Alles samen<small>Genel</small></button></div>' +
        (gorunum === 'hafta' && haftalar.length > 1 ? '<div class="hafta-cipler">' + haftalar.map(function (x) {
          return '<button type="button" class="hafta-cip" data-h="' + esc(x.id) + '" aria-pressed="' + (x.id === secili) + '">Week ' + esc(x.no) + '<small>' + esc(x.no) + '. hafta</small></button>';
        }).join('') + '</div>' : '') +
        hedefCubugu(veri.reduce(function (t, x) { return t + (x.ezberler || []).length; }, 0)) +
        (hocaMi && ezberKuralYok ? '<p class="uyari">' + KURAL_UYARI + '</p>' : '') +
        (l.length ? '<ol class="sinif-tablo">' + satirlar + '</ol>' : '<p class="sayac">Nog niemand heeft punten. <span class="tr" lang="tr">Henüz kimsenin puanı yok.</span></p>') +
        (hocaMi ? '<p class="not">Tik op een naam om de groei en de ezberkaart te zien. Ezber: tik als je de sûre in de les hebt gehoord (+' + PUAN.ezber + ').<span class="tr" lang="tr">Gelişimini ve ezber karnesini görmek için bir isme dokun. Ezber: sûreyi derste dinlediysen dokun (+' + PUAN.ezber + ').</span></p>' : '') +
        '<div class="gelisim-yer"></div>' +
        (hocaMi ? hocaAraclari() : '') +
        puanAciklama() + bilgi + '</div>';
      gelisimCiz();
      govde.querySelector('.cikis').addEventListener('click', function () { T.cikis(); sinifBen = null; girisEkrani(); });
      govde.querySelectorAll('.sinif-sekme').forEach(function (b) { b.addEventListener('click', function () { gorunum = b.dataset.g; ciz(); }); });
      govde.querySelectorAll('.hafta-cip').forEach(function (b) { b.addEventListener('click', function () { secili = b.dataset.h; ciz(); }); });
      govde.querySelectorAll('.sinif-ad').forEach(function (b) {
        b.addEventListener('click', function () {
          var uid = b.closest('li').dataset.uid;
          if (!hocaMi && uid !== ben.uid) return;         // çocuk sadece kendi gelişimini açar
          odak = uid; ciz();
          var g = govde.querySelector('.gelisim'); if (g) g.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      });
      govde.querySelectorAll('.ezber-onay').forEach(function (b) {
        b.addEventListener('click', function () {
          var uid = b.closest('li').dataset.uid, x = veri.filter(function (y) { return y.uid === uid; })[0];
          var w = x.haftalar[secili] || (x.haftalar[secili] = { yildiz: 0, avci: 0, test: 0, zor: 0, ezber: false });
          var yeni = !w.ezber; b.disabled = true;
          ezberOnayYaz(x, haftaPlani(D.haftalar[secili]).id, yeni).then(function () { w.ezber = yeni; if (suAn()) ciz(); }, function (e) { b.disabled = false; alertYaz(ezberHatasi(e)); });
        });
      });
      if (hocaMi) hocaBagla();
    }
    function alertYaz(m) { var u = govde.querySelector('.sinif-uyari'); if (u) u.innerHTML = m; }
    function puanAciklama() {
      return '<details class="puan-nasil"><summary>Hoe verdien je punten?<span class="tr" lang="tr"> · Puan nasıl kazanılır?</span></summary><ul>' +
        '<li>Elke ster in een spel: ' + PUAN.yildiz + '<span class="tr" lang="tr">Oyunlarda her yıldız: ' + PUAN.yildiz + '</span></li>' +
        '<li>Huiswerk: elk gevonden tecvid-woord ' + PUAN.avci + ', elke goede vraag in de weektest ' + PUAN.test + '<span class="tr" lang="tr">Ödev: tecvid avında her bulduğun ' + PUAN.avci + ', haftanın testinde her doğru ' + PUAN.test + '</span></li>' +
        '<li>Moeilijke wedstrijd: elke goede vraag ' + PUAN.zor + '<span class="tr" lang="tr">Zor yarış: her doğru ' + PUAN.zor + '</span></li>' +
        '<li>Elke dua of sûre van je ezberkaart, als je hem in de les aan je leraar voorleest: ' + PUAN.ezber + '<span class="tr" lang="tr">Ezber karnendeki her dua ya da sûre, derste hocana okuyunca: ' + PUAN.ezber + '</span></li>' +
        '<li>Elke badge (alleen bij “Alles samen”): ' + PUAN.rozet + '<span class="tr" lang="tr">Her rozet (sadece “Genel”de): ' + PUAN.rozet + '</span></li></ul></details>';
    }
    function gelisimCiz() {
      var yer = govde.querySelector('.gelisim-yer'), x = veri.filter(function (y) { return y.uid === odak; })[0];
      if (!yer || !x) return;
      var enCok = 1, satir = haftalar.map(function (h) { var p = haftaPuani(x.haftalar[h.id]); enCok = Math.max(enCok, p); return { h: h, p: p }; });
      var h = D.haftalar[secili], w = (h && x.haftalar[h.id]) || { yildiz: 0, avci: 0, test: 0, zor: 0, ezber: false }, m = h ? haftaEnCok(h) : null;
      function kalem(ad, deger, en, puan) { return '<tr><th>' + ad + '</th><td>' + deger + (en != null ? ' / ' + en : '') + '</td><td class="p">' + puan + '</td></tr>'; }
      var kazanilan = ROZETLER.filter(function (r) { return x.rozetler.indexOf(r.id) !== -1; });
      yer.innerHTML = '<section class="blok gelisim"><h3>' + (hocaMi ? 'Groei van ' + esc(x.ad) : 'Jouw groei') + '<small class="tr" lang="tr">' + (hocaMi ? esc(x.ad) + ' · gelişimi' : 'Gelişimin') + '</small></h3>' +
        '<ol class="gelisim-cubuklar">' + satir.map(function (s) {
          return '<li><span class="gc-ad">Week ' + esc(s.h.no) + '</span><span class="gc-yol"><span class="gc-cubuk" style="width:' + Math.round(100 * s.p / enCok) + '%"></span></span><b>' + s.p + '</b></li>';
        }).join('') + '</ol>' +
        (h ? '<h4>Week ' + esc(h.no) + '<small class="tr" lang="tr">' + esc(h.no) + '. hafta</small></h4><table class="gelisim-tablo"><tbody>' +
          kalem('Sterren<small>Yıldızlar</small>', w.yildiz, m.yildiz, w.yildiz * PUAN.yildiz) +
          (m.avci ? kalem('Tecvid-speurtocht<small>Tecvid avı</small>', w.avci, m.avci, w.avci * PUAN.avci) : '') +
          (m.test ? kalem('Test van de week<small>Haftanın testi</small>', w.test, m.test, w.test * PUAN.test) : '') +
          (m.zor ? kalem('Moeilijke wedstrijd<small>Zor yarış</small>', w.zor, m.zor, w.zor * PUAN.zor) : '') +
          (m.ezber ? kalem('Ezber<small>' + (w.ezber ? 'hoca onayladı' : 'derste hocana oku') + '</small>', w.ezber ? '✓' : '–', null, w.ezber ? PUAN.ezber : 0) : '') +
          '</tbody><tfoot><tr><th>Totaal<small>Toplam</small></th><td></td><td class="p">' + haftaPuani(w) + '</td></tr></tfoot></table>' : '') +
        '<h4>Badges · ' + x.rozet + '<small class="tr" lang="tr">Rozetler · ' + x.rozet + '</small></h4>' +
        (kazanilan.length ? '<ul class="gelisim-rozetler">' + kazanilan.map(function (r) {
          return '<li>' + madalya(r, true) + '<b>' + esc(rozetAdi(r)) + '</b>' + (rozetAdiTr(r) !== rozetAdi(r) ? '<small class="tr" lang="tr">' + esc(rozetAdiTr(r)) + '</small>' : '') + '</li>';
        }).join('') + '</ul>' : '<p class="not">Nog geen badges. <span class="tr" lang="tr">Henüz rozet yok.</span></p>') +
        '<h4>Ezberkaart · ' + x.ezberler.length + ' / ' + planListe().length + '<small class="tr" lang="tr">Ezber karnesi · ' + x.ezberler.length + ' / ' + planListe().length + '</small></h4>' +
        (hocaMi ? '<p class="not">Tik op een dua of sûre die ' + esc(x.ad) + ' in de les heeft voorgelezen (+' + PUAN.ezber + '). Nog een keer tikken haalt het weg.<span class="tr" lang="tr">' + esc(x.ad) + ' derste hangi dua ya da sûreyi okuduysa ona dokun (+' + PUAN.ezber + '). Bir daha dokununca kalkar.</span></p>' : '') +
        karneIzgara(function (o) { return x.ezberler.indexOf(o.id) !== -1 ? 'onay' : (!hocaMi && ezberledimMi(o) ? 'ben' : 'yok'); }, hocaMi ? 'hoca' : 'cocuk') +
        '<p class="gelisim-linkler">' + (hocaMi ? (x.ezberler.length ? '<a class="dugme kucuk" href="#/ezber/belge/' + esc(x.uid) + '">Certificaat<small>Ezber belgesi</small></a>' : '')
          : '<a class="dugme kucuk" href="#/ezber">Mijn ezberkaart<small>Ezber karnem</small></a>') + '</p>' +
        '<p class="uyari karne-uyari" role="alert"></p>' +
        '</section>';
      if (hocaMi) yer.querySelectorAll('.ek-ic[data-id]').forEach(function (b) {
        b.addEventListener('click', function () {
          var id = b.dataset.id, yeni = x.ezberler.indexOf(id) === -1; b.disabled = true;
          ezberOnayYaz(x, id, yeni).then(function () {
            var o = planOge(id), hh = o && planHaftasi(o);
            if (hh && haftalar.indexOf(hh) !== -1) { var w2 = x.haftalar[hh.id] || (x.haftalar[hh.id] = { yildiz: 0, avci: 0, test: 0, zor: 0, ezber: false }); w2.ezber = yeni; }
            else x.ezberEk = Math.max(0, (x.ezberEk || 0) + (yeni ? 1 : -1));
            if (suAn()) ciz();
          }, function (e) { b.disabled = false; var u = yer.querySelector('.karne-uyari'); if (u) u.innerHTML = ezberHatasi(e); });
        });
      });
    }
    function hocaAraclari() {
      var kayitli = veri.slice().sort(function (a, b) { return a.ad.localeCompare(b.ad, 'tr'); });
      return '<section class="blok hoca-arac"><h3>Leerling toevoegen<small class="tr" lang="tr">Çocuk ekle</small></h3>' +
        '<form class="cocuk-form" novalidate autocomplete="off">' +
        '<label for="c-ad">Voornaam (zichtbaar in de lijst)<span class="tr" lang="tr"> · Ön ad (tabloda görünür)</span></label><input id="c-ad" type="text" maxlength="20">' +
        '<label for="c-kul">Gebruikersnaam<span class="tr" lang="tr"> · Kullanıcı adı</span></label><input id="c-kul" type="text" maxlength="30" autocapitalize="none" autocorrect="off" spellcheck="false">' +
        '<label for="c-sifre">Wachtwoord (minstens 6 tekens)<span class="tr" lang="tr"> · Şifre (en az 6 karakter)</span></label><input id="c-sifre" type="text" maxlength="40" autocapitalize="none" autocorrect="off" spellcheck="false">' +
        '<p class="uyari sinif-uyari" role="alert"></p><button type="submit" class="dugme ana">Toevoegen<small>Ekle</small></button></form><div class="yeni-cocuk" role="status"></div></section>' +
        '<section class="blok hoca-arac"><h3>Leerlingen · ' + kayitli.length + '<small class="tr" lang="tr">Çocuklar · ' + kayitli.length + '</small></h3>' +
        (kayitli.length ? '<ul class="cocuk-liste">' + kayitli.map(function (x) {
          return '<li data-uid="' + esc(x.uid) + '"><span><b>' + esc(x.ad) + '</b><small>' + esc(x.kullanici || '') + '</small>' + sonGirisYazi(x.sonGiris) + '</span><button type="button" class="dugme kucuk cocuk-cikar">Verwijderen<small>Listeden çıkar</small></button></li>';
        }).join('') + '</ul>' : '<p class="not">Nog geen leerlingen. <span class="tr" lang="tr">Henüz çocuk yok.</span></p>') + '</section>';
    }
    function hocaBagla() {
      var form = govde.querySelector('.cocuk-form'), adI = form.querySelector('#c-ad'), kulI = form.querySelector('#c-kul'), sifI = form.querySelector('#c-sifre'), elle = false;
      var MEYVE = ['elma', 'armut', 'kiraz', 'incir', 'limon', 'erik', 'ayva', 'dut', 'zeytin', 'hurma', 'nar', 'muz'];
      function sifreUret() { return MEYVE[Math.floor(Math.random() * MEYVE.length)] + (10 + Math.floor(Math.random() * 90)) + MEYVE[Math.floor(Math.random() * MEYVE.length)].charAt(0); }
      sifI.value = sifreUret();
      kulI.addEventListener('input', function () { elle = true; });
      adI.addEventListener('input', function () {
        if (elle) return;
        kulI.value = adI.value.toLocaleLowerCase('tr').replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ş/g, 's').replace(/ü/g, 'u').replace(/[^a-z0-9]/g, '');
      });
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var ad = adI.value.trim(), kul = kulI.value.trim().toLowerCase(), sf = sifI.value.trim(), u = form.querySelector('.uyari');
        if (!ad || !/^[a-z0-9._-]{2,30}$/.test(kul) || sf.length < 6) {
          u.innerHTML = 'Vul een voornaam, een gebruikersnaam (alleen a-z en cijfers) en een wachtwoord van minstens 6 tekens in. <span class="tr" lang="tr">Ön ad, kullanıcı adı (sadece a-z ve rakam) ve en az 6 karakterlik şifre yaz.</span>'; return;
        }
        if (kul === 'hoca') { u.innerHTML = '“hoca” is de naam van het leraaraccount. <span class="tr" lang="tr">“hoca” hoca hesabının adı, başka bir ad seç.</span>'; return; }
        var d = form.querySelector('button'); d.disabled = true; u.innerHTML = '';
        T.sinif.cocukEkle(kul, sf, ad).then(function (c) {
          veri.push({ uid: c.uid, ad: c.ad, kullanici: c.kullanici, listede: true, haftalar: {}, rozet: 0, rozetler: [] });
          ciz();
          var y = govde.querySelector('.yeni-cocuk');
          y.innerHTML = '<div class="geri-bildirim dogru"><b>' + esc(c.ad) + ' is toegevoegd · eklendi</b><p>Gebruikersnaam · Kullanıcı adı: <b>' + esc(c.kullanici) + '</b></p><p>Wachtwoord · Şifre: <b>' + esc(sf) + '</b></p>' +
            '<p class="tr" lang="tr">Bunu bir kâğıda yazıp çocuğa ver. Şifre bir daha gösterilmez.</p></div>';
          y.scrollIntoView({ block: 'center' });
        }, function (x) {
          d.disabled = false;
          u.innerHTML = /EMAIL_EXISTS/.test(x.kod) ? 'Deze gebruikersnaam bestaat al. Kies een andere. <span class="tr" lang="tr">Bu kullanıcı adı zaten var, başka bir ad seç.</span>'
            : /WEAK_PASSWORD/.test(x.kod) ? 'Het wachtwoord is te kort. <span class="tr" lang="tr">Şifre çok kısa.</span>'
            : /OPERATION_NOT_ALLOWED|ADMIN_ONLY/.test(x.kod) ? 'Nieuwe accounts maken staat uit in Firebase. <span class="tr" lang="tr">Firebase’de yeni hesap açma kapalı (Authentication ayarı).</span>'
            : baglantiHatasi(x);
        });
      });
      govde.querySelectorAll('.cocuk-cikar').forEach(function (b) {
        var emin = false;
        b.addEventListener('click', function () {
          if (!emin) { emin = true; b.classList.add('emin'); b.innerHTML = 'Zeker? Nog een keer tikken<small>Emin misin? Bir daha dokun</small>'; return; }
          var uid = b.closest('li').dataset.uid; b.disabled = true;
          T.sinif.cocukCikar(uid, D.sira.slice()).then(function () {
            veri = veri.filter(function (x) { return x.uid !== uid; }); if (odak === uid) odak = null; if (suAn()) ciz();
          }, function (e) { b.disabled = false; alertYaz(baglantiHatasi(e)); });
        });
      });
    }
  }
  function sinifSeridi() {
    var hs = window.TABLO && TABLO.hesap();
    return '<a class="yaris-serit sinif-serit" href="#/sinif"><span>Mijn klas: ranglijst en jouw groei<small class="tr" lang="tr">Sınıfım: puan tablosu ve gelişimin' + (hs ? '' : ' · giriş yap') + '</small>' +
      (hs && hs.kullanici !== 'hoca' ? '<small class="girdin">✓ Ingelogd als ' + esc(hs.kullanici) + ' · ' + esc(hs.kullanici) + ' olarak girdin</small>' : '') +
      '</span><span class="ok" aria-hidden="true">›</span></a>';
  }
  // Giriş yapmamış çocuğa: puanları sınıf tablosuna gitmez
  function girisUyarisi() {
    var T = window.TABLO;
    if (!T || T.hesap()) return '';
    return '<a class="giris-uyari" href="#/sinif"><b>⚠️ Je bent niet ingelogd: je punten gaan niet naar Mijn klas. Tik hier om in te loggen.</b>' +
      '<span class="tr" lang="tr">Giriş yapmadın: puanların Sınıfım tablosuna gitmez. Giriş yapmak için buraya dokun.</span></a>';
  }

  // =========================================================
  // EZBER KARNESİ (#/ezber): yıllık plandaki bütün dualar ve sûreler (ezber/plan.js)
  //   Bu cihazda (dersler-ezber): "Ezberledim", "Namazda okudum", haftanın tekrarı,
  //     son görülen hoca onayları (rozetler için). Sunucuya gitmez.
  //   Sunucuda: ezberler/<uid> { ad, liste, son }: hocanın derste dinleyip onayladıkları (sadece hoca yazar).
  //     Eski haftalık onaylar (haftalar/<hafta>/ezber/<uid>) de sayılır.
  // =========================================================
  function planListe() { return (D.ezberPlan && D.ezberPlan.liste) || []; }
  function planOge(id) { return planListe().filter(function (x) { return x.id === id; })[0] || null; }
  function noHaftasi(no) {
    var l = grupHaftalari().concat(D.sira);
    for (var i = 0; i < l.length; i++) { var h = D.haftalar[l[i]]; if (h && Number(h.no) === Number(no) && ezberBlogu(h)) return h; }
    for (i = 0; i < l.length; i++) { h = D.haftalar[l[i]]; if (h && Number(h.no) === Number(no)) return h; }
    return null;
  }
  function planHaftasi(x) { var h = x && noHaftasi(x.hafta); return h && ezberBlogu(h) ? h : null; }   // ezberi sitede olan hafta
  function haftaPlani(h) { return h ? planListe().filter(function (x) { return Number(x.hafta) === Number(h.no); })[0] || null : null; }
  function planAyetleri(x) {            // metin ve ses: sitedeki haftadan (açıksa), yoksa plan dosyasından
    var h = planHaftasi(x);
    if (h) return kilitli(h) ? null : ezberBlogu(h).b.ayetler;
    return x.ayetler || null;
  }
  function sonHaftaNo() {               // açık en yeni haftanın numarası
    var n = 0;
    D.sira.forEach(function (id) { var h = D.haftalar[id]; if (h && !kilitli(h)) n = Math.max(n, Number(h.no) || 0); });
    return n;
  }
  function kisaSureler() { return planListe().filter(function (x) { return x.tur === 'sure' && x.id !== 'fatiha'; }).map(function (x) { return x.id; }); }
  function onayliSay(l) { return l.filter(function (id) { return ezberYerel.onay.indexOf(id) !== -1; }).length; }
  function ezberledimMi(x) { var h = planHaftasi(x); return !!(ezberYerel.ez[x.id] || (h && odevler[h.id] && odevler[h.id].ezber)); }
  function ezberDurumu(x) { return ezberYerel.onay.indexOf(x.id) !== -1 ? 'onay' : ezberledimMi(x) ? 'ben' : 'yok'; }
  function ezberledimYaz(x, v) {
    if (v) ezberYerel.ez[x.id] = Date.now(); else delete ezberYerel.ez[x.id];
    var h = planHaftasi(x);
    if (h) { odevKayit(h).ezber = v; yaz('dersler-odev', odevler); }
    yaz('dersler-ezber', ezberYerel); rozetOlay('ezber');
  }
  function namazdaYaz(x, v) {
    if (v) ezberYerel.namaz[x.id] = Date.now(); else delete ezberYerel.namaz[x.id];
    yaz('dersler-ezber', ezberYerel); rozetOlay('ezber');
  }
  // Haftanın tekrarı: açık en yeni haftadan önceki, metni sitede olan bir ezber.
  // Takvim haftasına göre seçilir; o hafta herkes aynısını görür.
  function haftaninTekrari() {
    var son = sonHaftaNo();
    var aday = planListe().filter(function (x) { return Number(x.hafta) < son && planAyetleri(x); });
    if (!aday.length) return null;
    var k = haftaKodu(Date.now()), n = 0;
    for (var i = 0; i < k.length; i++) n = (n * 31 + k.charCodeAt(i)) % 9973;
    return aday[n % aday.length];
  }
  function tekrarEdildi() { return !!ezberYerel.tekrar[haftaKodu(Date.now())]; }
  function kendiOnaylarim(liste) {      // giriş yapmış çocuğun hoca onayları: rozetler için bu cihazda saklanır
    var l = (liste || []).filter(planOge);
    if (l.slice().sort().join() === ezberYerel.onay.slice().sort().join()) return;
    ezberYerel.onay = l; yaz('dersler-ezber', ezberYerel); rozetOlay('ezber');
  }

  // ---------- Sunucu: hoca onayları ----------
  var ezberKuralYok = false;            // Firestore'da yeni kurallar henüz yayınlanmamışsa ezberler okunamaz
  var KURAL_UYARI = 'De nieuwe regels staan nog niet in Firebase: open Firestore Database → Regels, plak firestore.rules en kies Publiceren.' +
    '<span class="tr" lang="tr">Yeni kurallar Firebase’de henüz yok: Firestore Database → Regels, firestore.rules dosyasını yapıştır ve Publiceren de.</span>';
  function ezberHatasi(e) { return e && e.durum === 403 ? KURAL_UYARI : baglantiHatasi(e); }
  function ezberOnaylari() {            // uid -> { ad, liste: [ezber] }
    var T = window.TABLO, s = {};
    function ekle(uid, ad, id) {
      if (!s[uid]) s[uid] = { ad: ad || '', liste: [] };
      if (ad && !s[uid].ad) s[uid].ad = ad;
      if (id && planOge(id) && s[uid].liste.indexOf(id) === -1) s[uid].liste.push(id);
    }
    var isler = [T.sinif.liste('ezberler').then(function (l) {
      ezberKuralYok = false;
      l.forEach(function (d) { ekle(d.id, d.ad); (d.liste || []).forEach(function (id) { ekle(d.id, d.ad, id); }); });
    }, function (e) { if (e && e.durum === 403) { ezberKuralYok = true; return; } throw e; })];
    tabloHaftalari().forEach(function (h) {
      var x = haftaPlani(h);
      if (!x || !ezberBlogu(h)) return;
      isler.push(T.sinif.liste('haftalar/' + h.id + '/ezber').then(function (l) { l.forEach(function (d) { if (d.tamam) ekle(d.id, d.ad, x.id); }); }));
    });
    return Promise.all(isler).then(function () { return s; });
  }
  // Hoca: bir ezberi onaylar ya da onayı kaldırır. Bütün liste yazılır; kaldırınca eski haftalık onay da silinir.
  function ezberOnayYaz(x, id, tamam) {
    var l = (x.ezberler || []).filter(function (i) { return i !== id; });
    if (tamam) l.push(id);
    var o = planOge(id), h = o && noHaftasi(o.hafta);
    return TABLO.sinif.ezberlerYaz(x.uid, x.ad, l, !tamam && h ? h.id : null).then(function () { x.ezberler = l; });
  }
  function hedefCubugu(toplam) {
    var h = (D.ezberPlan && D.ezberPlan.hedef) || 100, y = Math.min(100, Math.round(100 * toplam / h)), tam = toplam >= h;
    return '<div class="hedef' + (tam ? ' tam' : '') + '"><p class="hedef-bas"><b>Klasdoel: ' + toplam + ' / ' + h + ' ezbers' + (tam ? ' · gehaald!' : '') + '</b>' +
      '<span class="tr" lang="tr">Sınıf hedefi: ' + toplam + ' / ' + h + ' ezber' + (tam ? ' · ulaştık!' : '') + '</span></p>' +
      '<span class="hedef-yol" role="progressbar" aria-label="Klasdoel · Sınıf hedefi" aria-valuemin="0" aria-valuemax="' + h + '" aria-valuenow="' + Math.min(toplam, h) + '"><span style="width:' + y + '%"></span></span>' +
      '<p class="not">Alle dua’s en sûres die de leraar in de les heeft gehoord, van de hele klas samen. <span class="tr" lang="tr">Hocanın derste dinlediği bütün dua ve sûreler, bütün sınıfın toplamı.</span></p></div>';
  }
  var EZBER_GIZLILIK = '<p class="not sinif-gizlilik">Alleen voor de klas: je ziet dit pas als je bent ingelogd. Op de server staan je voornaam, je punten, je badges, welke dua’s en sûres je leraar in de les heeft gehoord en de dag dat je laatst op de site was en hoeveel punten je ouders hebben afgevinkt (alleen je leraar ziet die twee). Je gebedenlijst, “Ik ken hem uit mijn hoofd” en “In het gebed gelezen” blijven op je eigen apparaat.' +
    '<span class="tr" lang="tr">Sadece sınıf için: giriş yapınca görürsün. Sunucuda ön adın, puanların, rozetlerin, hocanın derste dinlediği dua ve sûreler siteye son girdiğin gün ve velilerinin kaç madde işaretlediği durur (bu ikisini sadece hocan görür). Namaz çizelgen, “Ezberledim” ve “Namazda okudum” sadece kendi cihazında kalır.</span></p>';

  // ---------- Ezber yardımcısı: kelimeleri gizle ----------
  var YARDIM = [['hepsi', 'Alles', 'Hepsi'], ['yari', 'Om en om', 'Bir atlayarak'], ['ilk', 'Eerste letter', 'İlk harfler'], ['gizli', 'Alles weg', 'Hepsi gizli']];
  // Âyet sesinin hızı: Normal ya da Yavaş (0,75). Seçim bu cihazda kalır.
  var HIZLAR = [[1, 'Normaal', 'Normal'], [0.75, '🐢 Langzaam', 'Yavaş']];
  function ayetHizi() { var h = oku('dersler-hiz', 1); return h === 0.75 ? 0.75 : 1; }
  function hizCiz() {
    var h = ayetHizi();
    return '<div class="y-hiz-satir" role="group" aria-label="Snelheid · Hız"><span class="y-hiz-ad">Snelheid<small class="tr" lang="tr">Hız</small></span>' + HIZLAR.map(function (x) {
      return '<button type="button" class="y-mod y-hiz" data-hiz="' + x[0] + '" aria-pressed="' + (x[0] === h) + '">' + x[1] + '<small>' + x[2] + '</small></button>';
    }).join('') + '</div>';
  }
  // Okuyan: hocanın kendi sesi (varsa) ya da kâri. Varsayılan hoca.
  function okuyan() { return oku('dersler-okuyan', 'hoca') === 'kari' ? 'kari' : 'hoca'; }
  function okuyanCiz(ayetler) {
    var var_ = (ayetler || []).some(function (a) { return a.ses && (window.HOCA_SES || {})['ayet/' + a.ses]; });
    if (!var_) return '';
    var o = okuyan();
    return '<div class="y-hiz-satir y-okuyan-satir" role="group" aria-label="Okuyan"><span class="y-hiz-ad">Wie leest?<small class="tr" lang="tr">Kim okusun?</small></span>' +
      '<button type="button" class="y-mod y-okuyan" data-o="hoca" aria-pressed="' + (o === 'hoca') + '">🎙️ ' + esc(window.HOCA_AD || 'Hoca') + '<small>Hocamın sesi</small></button>' +
      '<button type="button" class="y-mod y-okuyan" data-o="kari" aria-pressed="' + (o === 'kari') + '">Husarî<small>Kâri sesi</small></button></div>';
  }
  function yardimciCiz(ayetler) {
    return '<div class="yardimci" role="group" aria-label="Ezber yardımcısı"><p class="y-ad">Oefenen: verberg woorden<small class="tr" lang="tr">Ezber yardımcısı: kelimeleri gizle</small></p>' +
      '<div class="y-dugmeler">' + YARDIM.map(function (m, i) {
        return '<button type="button" class="y-mod" data-m="' + m[0] + '" aria-pressed="' + (i === 0) + '">' + m[1] + '<small>' + m[2] + '</small></button>';
      }).join('') + '</div>' + okuyanCiz(ayetler) + hizCiz() +
      '<p class="y-ipucu" hidden>Zeg de âyet uit je hoofd. Tik op een verborgen woord als je het niet meer weet. <span class="tr" lang="tr">Âyeti ezberden söyle. Hatırlamadığın gizli kelimeye dokun, görünür.</span></p></div>';
  }
  function ayetListesi(ayetler) {
    return '<ol class="ayetler">' + ayetler.map(function (a) {
      return '<li><p class="ar ayet" lang="ar">' + kw(a.ar) + '</p>' + ayetSesi(a) + ikiI(a) + '</li>';
    }).join('') + '</ol>';
  }
  var HAREKE = /[ً-ٰٟۖ-ۭ]/;
  function harfSonu(k, i) { i++; while (i < k.length && HAREKE.test(k.charAt(i))) i++; return i; }
  function ilkHarf(k) {                 // ilk harf ve harekeleri; "ال" ile başlıyorsa okunan ilk harf de (الْحَ، الرَّ)
    var i = harfSonu(k, 0);
    if ((k.charAt(0) === 'ا' || k.charAt(0) === 'ٱ') && k.charAt(i) === 'ل') { i = harfSonu(k, i); if (i < k.length) i = harfSonu(k, i); }
    return i;
  }
  // "İlk harfler": kelime ikiye bölünür. Birleşik yazı bozulmasın diye iki yanda görünmez birleştirici (ZWJ) var.
  function ilkBol(ol, ac) {
    ol.querySelectorAll('.ayet .kw').forEach(function (w) {
      if (ac && w.dataset.metin == null) {
        var t = w.textContent, s = t.replace(/\s+$/, ''), n = ilkHarf(s);
        w.dataset.metin = t;
        w.innerHTML = '<span class="h1">' + esc(s.slice(0, n)) + (n < s.length ? '‍' : '') + '</span>' +
          (n < s.length ? '<span class="h2">‍' + esc(s.slice(n)) + '</span>' : '') + esc(t.slice(s.length));
      } else if (!ac && w.dataset.metin != null) {
        w.textContent = w.dataset.metin; delete w.dataset.metin;
      }
    });
  }
  govde.addEventListener('click', function (e) {
    var hz = e.target.closest ? e.target.closest('.y-hiz') : null;
    if (hz) {
      var yeni = Number(hz.dataset.hiz) === 0.75 ? 0.75 : 1;
      yaz('dersler-hiz', yeni);
      govde.querySelectorAll('.y-hiz').forEach(function (d) { d.setAttribute('aria-pressed', Number(d.dataset.hiz) === yeni ? 'true' : 'false'); });
      if (kelimeSesi && kelimeSesi.getAttribute('data-ad').indexOf('ayet/') === 0) kelimeSesi.defaultPlaybackRate = kelimeSesi.playbackRate = yeni;   // çalarken de değişir
      return;
    }
    var ok_ = e.target.closest ? e.target.closest('.y-okuyan') : null;
    if (ok_) {
      yaz('dersler-okuyan', ok_.dataset.o === 'kari' ? 'kari' : 'hoca');
      kelimeSusur();
      govde.querySelectorAll('.y-okuyan').forEach(function (d) { d.setAttribute('aria-pressed', d.dataset.o === okuyan() ? 'true' : 'false'); });
      return;
    }
    var b = e.target.closest ? e.target.closest('.y-mod') : null;
    if (b) {
      var kok = b.closest('.blok'), ol = kok && kok.querySelector('.ayetler'), m = b.dataset.m;
      if (!ol) return;
      kok.querySelectorAll('.y-mod:not(.y-hiz):not(.y-okuyan)').forEach(function (d) { d.setAttribute('aria-pressed', d === b ? 'true' : 'false'); });
      ol.classList.remove('ym-yari', 'ym-ilk', 'ym-gizli');
      ol.querySelectorAll('.kw.ac').forEach(function (w) { w.classList.remove('ac'); });
      ilkBol(ol, m === 'ilk');
      if (m !== 'hepsi') ol.classList.add('ym-' + m);
      var ip = kok.querySelector('.y-ipucu'); if (ip) ip.hidden = m === 'hepsi';
      return;
    }
    if (kalem.acik) return;
    var w = e.target.closest ? e.target.closest('.ayetler.ym-yari .ayet .kw, .ayetler.ym-ilk .ayet .kw, .ayetler.ym-gizli .ayet .kw') : null;
    if (w) w.classList.toggle('ac');
  });

  // ---------- Karne kutuları ----------
  var EZBER_GRUP = [{ tur: 'dua', nl: 'Dua’s', tr: 'Dualar' }, { tur: 'sure', nl: 'Sûres', tr: 'Sûreler' }, { tur: 'ayet', nl: 'Âyets', tr: 'Âyetler' }];
  var DURUM = {
    onay: { nl: 'Leraar heeft gehoord', tr: 'Hoca dinledi', simge: '✓' },
    ben: { nl: 'Ik ken hem', tr: 'Ezberledim', simge: '★' },
    yok: { nl: 'Nog niet', tr: 'Henüz değil', simge: '' },
  };
  function ezberAdi(x) { return esc(nl(x.ad)) + (tr(x.ad) && tr(x.ad) !== nl(x.ad) ? '<small class="tr" lang="tr">' + esc(tr(x.ad)) + '</small>' : ''); }
  // durumu(x) -> onay | ben | yok.  kip: 'cocuk' (karneye götürür), 'hoca' (onay düğmesi), 'karne' (ezber sayfasına götürür)
  function karneIzgara(durumu, kip) {
    var son = sonHaftaNo();
    return EZBER_GRUP.map(function (g) {
      var l = planListe().filter(function (x) { return x.tur === g.tur; });
      if (!l.length) return '';
      return '<div class="karne-grup"><p class="karne-grup-ad">' + g.nl + '<span class="tr" lang="tr"> · ' + g.tr + '</span></p><ul class="karne">' + l.map(function (x) {
        var d = durumu(x), sonra = Number(x.hafta) > son;
        var ic = '<span class="ek-simge" aria-hidden="true">' + DURUM[d].simge + '</span><span class="ek-ad">' + ezberAdi(x) + '</span>' +
          '<span class="ek-alt">Week ' + esc(x.hafta) + ' · ' + DURUM[d].nl + '<span class="tr" lang="tr">' + DURUM[d].tr + '</span></span>';
        var sinif = 'ek-ic';
        return '<li class="ek d-' + d + (sonra ? ' sonra' : '') + '">' +
          (kip === 'hoca' ? '<button type="button" class="' + sinif + '" data-id="' + esc(x.id) + '" aria-pressed="' + (d === 'onay') + '">' + ic + '</button>'
            : kip === 'cocuk' ? '<span class="' + sinif + '">' + ic + '</span>'
            : '<a class="' + sinif + '" href="#/ezber/' + esc(x.id) + '">' + ic + '</a>') + '</li>';
      }).join('') + '</ul></div>';
    }).join('');
  }
  function ezberSeridi() {
    if (!planListe().length) return '';
    var n = planListe().filter(function (x) { return ezberDurumu(x) !== 'yok'; }).length, t = haftaninTekrari();
    return '<a class="yaris-serit ezber-serit" href="#/ezber"><span>Mijn ezberkaart · ' + n + ' / ' + planListe().length +
      '<small class="tr" lang="tr">Ezber karnem' + (t ? ' · haftanın tekrarı: ' + esc(tr(t.ad)) + (tekrarEdildi() ? ' ✓' : '') : '') + '</small></span><span class="ok" aria-hidden="true">›</span></a>';
  }

  // ---------- Sayfalar ----------
  function ezberSayfasi(a, b) {
    if (!planListe().length) { anaSayfa(); return; }
    if (a === 'belge') return ezberBelgesi(b);
    var x = a ? planOge(a) : null;
    if (x) return ezberDetay(x);
    ezberKarnesi();
  }
  function ezberKarnesi() {
    document.title = 'Mijn ezberkaart · Ahi Evran Camii';
    ustGeri('#/', 'Alle weken', 'Tüm haftalar', 'Ezberkaart', 'Ezber karnem');
    var T = window.TABLO, gecerli = true, sunucu = null, hesap = T && T.hesap();
    temizlik.push(function () { gecerli = false; });
    ciz();
    if (!hesap) return;
    var hocaMi = hesap.kullanici === 'hoca';
    (hocaMi ? Promise.resolve(null) : benKimim()).then(function (ben) {
      return ezberOnaylari().then(function (s) {
        if (!gecerli) return;
        if (ben) kendiOnaylarim(s[ben.uid] ? s[ben.uid].liste : []);
        var toplam = Object.keys(s).reduce(function (t, u) { return t + s[u].liste.length; }, 0);
        sunucu = { toplam: toplam, ben: ben, hocaMi: hocaMi };
        ciz();
      });
    }).catch(function (e) { if (gecerli) { sunucu = { hata: e }; ciz(); } });

    function ciz() {
      var l = planListe(), onay = l.filter(function (x) { return ezberDurumu(x) === 'onay'; }).length, ben = l.filter(function (x) { return ezberDurumu(x) === 'ben'; }).length;
      var t = haftaninTekrari(), ust2;
      if (!hesap) ust2 = '<a class="yaris-serit sinif-serit" href="#/sinif"><span>Log in en zie wat je leraar al heeft gehoord<small class="tr" lang="tr">Giriş yap, hocanın dinlediklerini gör</small></span><span class="ok" aria-hidden="true">›</span></a>';
      else if (!sunucu) ust2 = '<p class="sayac">Laden…<span class="tr" lang="tr"> · Yükleniyor…</span></p>';
      else if (sunucu.hata) ust2 = '<p class="uyari">' + baglantiHatasi(sunucu.hata) + '</p>';
      else ust2 = hedefCubugu(sunucu.toplam) + (sunucu.hocaMi && ezberKuralYok ? '<p class="uyari">' + KURAL_UYARI + '</p>' : '') +
        (sunucu.ben && onay ? '<p><a class="dugme kucuk" href="#/ezber/belge">Mijn certificaat<small>Ezber belgem</small></a></p>' : '');
      govde.innerHTML = '<div class="ezber-karne"><h1>Mijn ezberkaart<span class="tr" lang="tr">Ezber karnem</span></h1>' +
        '<p class="giris">Alle dua’s en sûres van dit jaar. Tik op een vakje: lees, luister en oefen. Ken je hem? Zet een ster. Lees je hem in de les voor aan je leraar, dan wordt het vakje groen. ' +
        '<span class="tr" lang="tr">Bu yılın bütün dua ve sûreleri. Bir kutuya dokun: oku, dinle, çalış. Ezberlediysen yıldız koy. Derste hocana okuyunca kutu yeşil olur.</span></p>' +
        ust2 +
        (t ? '<a class="tekrar-kart' + (tekrarEdildi() ? ' bitti' : '') + '" href="#/ezber/' + esc(t.id) + '"><span class="tk-simge" aria-hidden="true"><svg viewBox="0 0 24 24">' + ROZET_SIMGE.tekrar + '</svg></span>' +
          '<span><small>Herhaling van deze week<span class="tr" lang="tr"> · Bu haftanın tekrarı</span></small><b>' + ezberAdi(t) + '</b></span>' +
          '<span class="ok" aria-hidden="true">' + (tekrarEdildi() ? '✓' : '›') + '</span></a>' : '') +
        '<p class="karne-sayi"><b>' + onay + '</b> / ' + l.length + ' leraar heeft gehoord · <b>' + ben + '</b> ik ken hem' +
        '<span class="tr" lang="tr">' + l.length + ' ezberden ' + onay + ' tanesini hoca dinledi · ' + ben + ' tanesini ezberledim</span></p>' +
        '<ul class="karne-lejant"><li class="d-onay"><span class="ek-simge">✓</span>Leraar heeft gehoord<small class="tr" lang="tr">Hoca dinledi</small></li>' +
        '<li class="d-ben"><span class="ek-simge">★</span>Ik ken hem<small class="tr" lang="tr">Ezberledim</small></li>' +
        '<li class="d-yok"><span class="ek-simge"></span>Nog niet<small class="tr" lang="tr">Henüz değil</small></li></ul>' +
        karneIzgara(ezberDurumu, 'karne') + EZBER_GIZLILIK + '</div>';
    }
  }
  function ezberDetay(x) {
    document.title = nl(x.ad) + ' · Ezber · Ahi Evran Camii';
    ustGeri('#/ezber', 'Ezberkaart', 'Ezber karnem', 'Week ' + esc(x.hafta), esc(x.hafta) + '. hafta');
    var ay = planAyetleri(x), h = noHaftasi(x.hafta), t = haftaninTekrari(), tekrarBu = t && t.id === x.id;
    function ciz() {
      var d = ezberDurumu(x), tk = tekrarEdildi();
      govde.innerHTML = '<div class="ezber-detay renk-ezber"><h1>' + esc(nl(x.ad)) + (tr(x.ad) !== nl(x.ad) ? '<span class="tr" lang="tr">' + esc(tr(x.ad)) + '</span>' : '') + '</h1>' +
        '<p class="ek-durum d-' + d + '"><span class="ek-simge" aria-hidden="true">' + DURUM[d].simge + '</span>' + DURUM[d].nl + '<small class="tr" lang="tr">' + DURUM[d].tr + '</small></p>' +
        (tekrarBu ? '<div class="tekrar-not' + (tk ? ' bitti' : '') + '"><b>Herhaling van deze week<span class="tr" lang="tr"> · Bu haftanın tekrarı</span></b>' +
          '<p>Luister, zeg hem een paar keer op met de knoppen hieronder en tik dan op “Ik heb herhaald”. In de les mag iemand hem voorlezen.<span class="tr" lang="tr">Dinle, aşağıdaki düğmelerle birkaç kez tekrar et, sonra “Tekrar ettim”e dokun. Derste biri ezberden okuyacak.</span></p>' +
          '<button type="button" class="dugme secim tekrar-d" aria-pressed="' + tk + '"' + (tk ? ' disabled' : '') + '>' + (tk ? 'Herhaald ✓<small>Tekrar ettin ✓</small>' : 'Ik heb herhaald<small>Tekrar ettim</small>') + '</button></div>' : '') +
        (ay ? '<section class="blok ezber"><h3>Lees hardop en herhaal<small class="tr" lang="tr">Sesli oku ve tekrar et</small></h3>' + yardimciCiz(ay) + ayetListesi(ay) + '</section>'
          : '<p class="not ezber-yok">' + (h && kilitli(h)
            ? 'De tekst en het geluid komen met week ' + esc(x.hafta) + '. <span class="tr" lang="tr">Metin ve ses ' + esc(x.hafta) + '. haftayla gelir.</span>'
            : 'Deze tekst staat (nog) niet op de site. Leer hem in de les of uit je boekje. <span class="tr" lang="tr">Bu metin (henüz) sitede yok. Derste ya da kitabından öğren.</span>') + '</p>') +
        '<div class="ezber-dugmeler">' +
        (d !== 'onay' ? '<button type="button" class="dugme secim ezberledim" aria-pressed="' + (d === 'ben') + '">Ik ken hem uit mijn hoofd<small>Ezberledim</small></button> ' : '') +
        '<button type="button" class="dugme secim namazda" aria-pressed="' + !!ezberYerel.namaz[x.id] + '">Ik heb hem in het gebed gelezen<small>Namazda okudum</small></button></div>' +
        (d === 'onay' ? '' : '<p class="not">Lees hem in de les uit je hoofd voor aan je leraar. Dan wordt hij groen op je kaart (+' + PUAN.ezber + ' punten).<span class="tr" lang="tr">Derste hocana ezberden oku. Karnende yeşil olur (+' + PUAN.ezber + ' puan).</span></p>') +
        (h && !kilitli(h) ? '<p class="devam"><a class="dugme" href="#/' + esc(h.id) + '">Naar week ' + esc(h.no) + '<small>' + esc(h.no) + '. haftaya git</small></a></p>' : '') +
        '</div>';
      var eb = govde.querySelector('.ezberledim');
      if (eb) eb.addEventListener('click', function () { var v = !ezberledimMi(x); if (v && window.SES) SES.cal('dogru'); ezberledimYaz(x, v); ciz(); });
      govde.querySelector('.namazda').addEventListener('click', function () { var v = !ezberYerel.namaz[x.id]; if (v && window.SES) SES.cal('dogru'); namazdaYaz(x, v); ciz(); });
      var tb = govde.querySelector('.tekrar-d');
      if (tb) tb.addEventListener('click', function () {
        if (tekrarEdildi()) return;
        ezberYerel.tekrar[haftaKodu(Date.now())] = x.id;
        if (window.SES) SES.cal('rekor');
        yaz('dersler-ezber', ezberYerel); rozetOlay('ezber'); ciz();
      });
    }
    ciz();
  }
  // Ezber belgesi: hocanın dinlediği dualar ve sûreler. Çocuk kendi belgesini, hoca herkesinkini açar; ekranda yazdırılır, kaydedilmez.
  function ezberBelgesi(uid) {
    document.title = 'Ezbercertificaat · Ahi Evran Camii';
    ustGeri(uid ? '#/sinif' : '#/ezber', uid ? 'Mijn klas' : 'Ezberkaart', uid ? 'Sınıfım' : 'Ezber karnem', 'Certificaat', 'Ezber belgesi');
    var T = window.TABLO, gecerli = true, hs = T && T.hesap();
    temizlik.push(function () { gecerli = false; });
    if (!hs) { govde.innerHTML = '<div class="belge-sayfa"><p class="giris">Log eerst in. <span class="tr" lang="tr">Önce giriş yap.</span></p><a class="dugme ana" href="#/sinif">Inloggen<small>Giriş yap</small></a></div>'; return; }
    var hocaMi = hs.kullanici === 'hoca';
    govde.innerHTML = '<div class="belge-sayfa"><p class="sayac">Laden…<span class="tr" lang="tr"> · Yükleniyor…</span></p></div>';
    var kim = hocaMi
      ? (uid ? T.sinif.belge('ogrenciler/' + encodeURIComponent(uid)).then(function (o) { return o ? { uid: uid, ad: o.ad } : null; }) : Promise.resolve(null))
      : benKimim();
    kim.then(function (k) {
      if (!k) return null;
      return ezberOnaylari().then(function (s) { return { k: k, liste: s[k.uid] ? s[k.uid].liste : [] }; });
    }).then(function (r) {
      if (!gecerli) return;
      if (!r) { govde.innerHTML = '<div class="belge-sayfa"><p class="uyari">Deze leerling staat niet in de lijst. <span class="tr" lang="tr">Bu çocuk listede yok.</span></p></div>'; return; }
      if (!hocaMi) kendiOnaylarim(r.liste);
      var l = planListe().filter(function (x) { return r.liste.indexOf(x.id) !== -1; });
      var bugun = new Date(Date.now()), g = { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Amsterdam' };
      govde.innerHTML = '<div class="belge-sayfa">' +
        (l.length ? '<div class="belge-kagit"><div class="belge-ust">' + AMBLEM + '<span>Ahi Evran Camii<small>Hafta sonu dersleri · Weekendles</small></span></div>' +
          '<p class="belge-tur">Ezber belgesi<small>Ezbercertificaat</small></p>' +
          '<p class="belge-ad">' + esc(r.k.ad) + '</p>' +
          '<p class="belge-metin">aşağıdaki dua ve sûreleri hocasına ezberden okudu.<small>heeft deze dua’s en sûres uit het hoofd voorgelezen aan de leraar.</small></p>' +
          '<ol class="belge-liste">' + l.map(function (x) { return '<li>' + esc(tr(x.ad) || nl(x.ad)) + '</li>'; }).join('') + '</ol>' +
          '<p class="belge-sayi">' + l.length + ' / ' + planListe().length + '</p>' +
          '<div class="belge-alt"><span>Tarih · Datum<b>' + new Intl.DateTimeFormat('tr-TR', g).format(bugun) + '</b></span><span>Hoca · Leraar<b class="imza"></b></span></div></div>' +
          '<p class="belge-dugmeler"><button type="button" class="dugme ana yazdir">Afdrukken<small>Yazdır</small></button></p>'
          : '<p class="giris">Nog geen dua of sûre voorgelezen aan de leraar. Lees er een in de les voor, dan komt hij hier. <span class="tr" lang="tr">Hocana henüz dua ya da sûre okumadın. Derste oku, buraya gelir.</span></p>') +
        '</div>';
      var y = govde.querySelector('.yazdir'); if (y) y.addEventListener('click', function () { window.print(); });
    }).catch(function (e) {
      if (!gecerli) return;
      govde.innerHTML = '<div class="belge-sayfa"><p class="uyari">' + baglantiHatasi(e) + '</p></div>';
    });
  }

  // =========================================================
  // ELİF-BA (#/elifba): harfler, parmakla yazma, dinle ve bul, harekeler (elifba/harfler.js)
  //   Haftalara bağlı değil; her çocuk kendi hızında. İlerleme sadece bu cihazda (dersler-elifba).
  //   Ses: harfin ses dosyası varsa o (ses/harf/<id>.mp3, Arapça okunuş), yoksa cihazın Arapça sesi;
  //   harekeli heceler ses/hece/<id>-<ustun|esre|otre>.mp3;
  //   o da yoksa harfin adı yazılır.
  // =========================================================
  function harfListe() { return (D.elifba && D.elifba.harfler) || []; }
  function harfBul(id) { return harfListe().filter(function (h) { return h.id === id; })[0] || null; }
  function harfDurumu(h) {
    var c = elifba.yaz[h.id] || 0, d = elifba.dinle[h.id] || 0;
    return c >= 2 && d >= 2 ? 'tam' : (c >= 1 || d >= 1 ? 'ben' : 'yok');
  }
  function harfTamSay() { return harfListe().filter(function (h) { return harfDurumu(h) === 'tam'; }).length; }
  function elifbaKaydet() { yaz('dersler-elifba', elifba); }
  function arapcaSes() {
    try { return (window.speechSynthesis ? speechSynthesis.getVoices() : []).filter(function (v) { return /^ar/i.test(v.lang); })[0] || null; } catch (e) { return null; }
  }
  try { if (window.speechSynthesis) speechSynthesis.getVoices(); } catch (e) {}    // sesler geç yüklenir: önceden iste
  function harfKaydi(h) { return ((D.elifba && D.elifba.kayit) || []).indexOf(h.id) !== -1; }
  function sesVar(h) { return harfKaydi(h) || !!arapcaSes(); }
  // Harfin adını söyler. Ses yoksa false döner (o zaman ekranda adı gösterilir).
  // bitince: ses bitince (ya da çalamazsa) bir kez çağrılır; örneğin "aferin" sesi için.
  var harfSesi = null;
  function harfSoyle(h, bitince) {
    var oldu = false;
    function son() { if (!oldu && bitince) { oldu = true; bitince(); } }
    if (harfKaydi(h)) {
      kelimeSusur();                                   // âyet tekrarı açıksa sustur
      try {
        if (harfSesi) harfSesi.pause();
        var a = harfSesi = new Audio('ses/harf/' + h.id + '.mp3');
        a.addEventListener('ended', son); a.addEventListener('error', son);
        var p = a.play(); if (p && p.catch) p.catch(son);
      } catch (e) { son(); }
      return true;
    }
    var v = arapcaSes();
    if (!v) return false;
    try {
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(h.soyle); u.lang = v.lang; u.rate = 0.75;
      try { u.voice = v; } catch (e) {}
      u.onend = son; u.onerror = son;
      speechSynthesis.speak(u);
      return true;
    } catch (e) { return false; }
  }
  // Harekeli heceyi okur: ses/hece/<harf>-<ustun|esre|otre>.mp3 (bütün harflerde var, lamelif hariç).
  function heceSoyle(harfId, harekeId, bitince) {
    var oldu = false;
    function son() { if (!oldu && bitince) { oldu = true; bitince(); } }
    kelimeSusur();
    try {
      if (harfSesi) harfSesi.pause();
      var a = harfSesi = new Audio('ses/hece/' + harfId + '-' + harekeId + '.mp3');
      a.addEventListener('ended', son); a.addEventListener('error', son);
      var p = a.play(); if (p && p.catch) p.catch(son);
    } catch (e) { son(); }
  }
  // Harfin dört yazılışı: görünmez birleştiriciyle (ZWJ) başta, ortada, sonda biçimleri
  function harfBicimleri(h) {
    var z = '‍', a = h.ar;
    return [
      { nl: 'Alleen', tr: 'Tek başına', ar: a },
      { nl: 'Begin', tr: 'Başta', ar: h.baglanmaz ? a : a + z },
      { nl: 'Midden', tr: 'Ortada', ar: h.baglanmaz ? z + a : z + a + z },
      { nl: 'Eind', tr: 'Sonda', ar: z + a },
    ];
  }
  var HAREKELER = [
    { id: 'ustun', isaret: 'َ', ad: 'Üstün', nl: 'Een streepje boven de letter. Je leest de letter met een “a” of “e”.', tr: 'Harfin üstünde küçük eğik çizgi. Harf “e” ya da “a” sesiyle okunur.' },
    { id: 'esre', isaret: 'ِ', ad: 'Esre', nl: 'Een streepje onder de letter. Je leest de letter met een “i”.', tr: 'Harfin altında küçük eğik çizgi. Harf “i” ya da “ı” sesiyle okunur.' },
    { id: 'otre', isaret: 'ُ', ad: 'Ötre', nl: 'Een klein krulletje boven de letter. Je leest de letter met een “u” of “ü”.', tr: 'Harfin üstünde küçük vav gibi bir işaret. Harf “u” ya da “ü” sesiyle okunur.' },
  ];
  function elifbaSeridi() {
    if (!harfListe().length) return '';
    return '<a class="yaris-serit elifba-serit" href="#/elifba"><span>Elif-Ba: leer de letters<small class="tr" lang="tr">Elif-Ba: harfleri öğren · ' + harfTamSay() + ' / ' + harfListe().length + '</small></span>' +
      '<span class="elifba-serit-harf" aria-hidden="true" lang="ar">ا ب ت</span><span class="ok" aria-hidden="true">›</span></a>';
  }

  function elifbaSayfasi(a, b) {
    if (!harfListe().length) { anaSayfa(); return; }
    if (a === 'yaz') return elifbaYaz(harfBul(b) || harfListe()[0]);
    if (a === 'dinle') return elifbaDinle();
    if (a === 'hareke') return elifbaHareke();
    if (a === 'hece') return elifbaHece();
    if (a === 'cezm') return elifbaCezm();
    elifbaAna(a ? harfBul(a) : null);
  }
  var EB_DURUM = { tam: { nl: 'Geleerd', tr: 'Öğrendim', simge: '✓' }, ben: { nl: 'Bezig', tr: 'Çalışıyorum', simge: '★' }, yok: { nl: 'Nog niet', tr: 'Henüz değil', simge: '' } };
  function elifbaAna(acikHarf) {
    document.title = 'Elif-Ba · Ahi Evran Camii';
    ustGeri('#/', 'Alle weken', 'Tüm haftalar', 'Elif-Ba', 'Elif-Ba');
    var l = harfListe(), tam = harfTamSay();
    govde.innerHTML = '<div class="elifba"><h1>Elif-Ba<span class="tr" lang="tr">Harfleri öğren</span></h1>' +
      '<p class="giris">Tik op een letter: je hoort hoe hij heet. Schrijf hem met je vinger en speel de spelletjes. Een letter is groen als je hem goed schrijft én herkent. ' +
      '<span class="tr" lang="tr">Bir harfe dokun, adını duy. Parmağınla yaz, oyunları oyna. Harfi hem doğru yazınca hem de tanıyınca yeşil olur.</span></p>' +
      '<div class="eb-etkinlik">' +
      '<a class="eb-kart renk-kuran" href="#/elifba/yaz/' + esc((l.filter(function (h) { return (elifba.yaz[h.id] || 0) < 2; })[0] || l[0]).id) + '"><span class="eb-simge" aria-hidden="true">✍️</span><b>Schrijven</b><small class="tr" lang="tr">Parmağınla yaz</small></a>' +
      '<a class="eb-kart renk-siyer" href="#/elifba/dinle"><span class="eb-simge" aria-hidden="true">👂</span><b>Luister en vind</b><small class="tr" lang="tr">Dinle ve bul</small></a>' +
      '<a class="eb-kart renk-ezber" href="#/elifba/hareke"><span class="eb-simge" aria-hidden="true" lang="ar">بَ بِ بُ</span><b>Harekeler</b><small class="tr" lang="tr">Üstün, esre, ötre</small></a>' +
      (ebDers('hece') ? '<a class="eb-kart renk-ibadet" href="#/elifba/hece"><span class="eb-simge" aria-hidden="true" lang="ar">خَ لَ قَ</span><b>Lettergrepen</b><small class="tr" lang="tr">Hece okuma</small></a>' : '') +
      (ebDers('cezm') ? '<a class="eb-kart renk-kuran" href="#/elifba/cezm"><span class="eb-simge" aria-hidden="true" lang="ar">قُلْ</span><b>Cezm</b><small class="tr" lang="tr">Harfi sakin oku</small></a>' : '') +
      '</div>' +
      '<p class="karne-sayi"><b>' + tam + '</b> / ' + l.length + ' letters geleerd<span class="tr" lang="tr">' + l.length + ' harften ' + tam + ' tanesini öğrendin</span></p>' +
      '<ul class="karne-lejant"><li class="d-tam"><span class="ek-simge">✓</span>Geleerd<small class="tr" lang="tr">Öğrendim</small></li>' +
      '<li class="d-ben"><span class="ek-simge">★</span>Bezig<small class="tr" lang="tr">Çalışıyorum</small></li>' +
      '<li class="d-yok"><span class="ek-simge"></span>Nog niet<small class="tr" lang="tr">Henüz değil</small></li></ul>' +
      '<ul class="harf-tablo" dir="rtl">' + l.map(function (h) {
        var d = harfDurumu(h);
        return '<li class="harf-k d-' + d + '"><button type="button" class="harf-d" data-id="' + esc(h.id) + '" aria-label="' + esc(h.ad) + ' · ' + EB_DURUM[d].tr + '">' +
          '<span class="ar harf-ar" lang="ar">' + esc(h.ar) + '</span><span class="harf-ad">' + esc(h.ad) + '</span>' +
          (d !== 'yok' ? '<span class="harf-isaret" aria-hidden="true">' + EB_DURUM[d].simge + '</span>' : '') + '</button></li>';
      }).join('') + '</ul>' +
      '<p class="not">Alles blijft op dit apparaat. <span class="tr" lang="tr">Her şey bu cihazda kalır.</span></p></div>' +
      '<div class="harf-panel" role="dialog" aria-label="Harf" hidden></div>';
    var panel = govde.querySelector('.harf-panel');
    function panelAc(h, soyle) {
      var konustu = soyle ? harfSoyle(h) : true;
      govde.querySelectorAll('.harf-d').forEach(function (d) { d.classList.toggle('secili', d.dataset.id === h.id); });
      panel.innerHTML = '<button type="button" class="panel-kapat" aria-label="Sluiten · Kapat">×</button>' +
        '<div class="panel-bas"><span class="ar panel-harf" lang="ar">' + esc(h.ar) + '</span><span class="panel-ad"><b>' + esc(h.ad) + '</b>' +
        (konustu ? '' : '<small class="tr" lang="tr">Bu cihazda ses yok; hocan okusun.</small>') + '</span></div>' +
        '<ul class="bicimler">' + harfBicimleri(h).map(function (b) { return '<li><span class="ar" lang="ar">' + esc(b.ar) + '</span><small>' + b.nl + '<span class="tr" lang="tr">' + b.tr + '</span></small></li>'; }).join('') + '</ul>' +
        '<p class="panel-dugmeler"><button type="button" class="dugme panel-dinle">🔊 Luister<small>Dinle</small></button> ' +
        '<a class="dugme ana" href="#/elifba/yaz/' + esc(h.id) + '">✍️ Schrijven<small>Yaz</small></a></p>';
      panel.hidden = false;
      panel.querySelector('.panel-kapat').addEventListener('click', function () { panel.hidden = true; govde.querySelectorAll('.harf-d.secili').forEach(function (d) { d.classList.remove('secili'); }); });
      panel.querySelector('.panel-dinle').addEventListener('click', function () { harfSoyle(h); });
    }
    govde.querySelectorAll('.harf-d').forEach(function (d) {
      d.addEventListener('click', function () { panelAc(harfBul(d.dataset.id), true); });
    });
    if (acikHarf) panelAc(acikHarf, false);
  }

  // ---------- Parmakla yaz: harfin silik hâlinin üstünden geçilir, kaplama ve taşma ölçülür ----------
  function elifbaYaz(h) {
    document.title = h.ad + ' · Elif-Ba · Ahi Evran Camii';
    ustGeri('#/elifba', 'Elif-Ba', 'Elif-Ba', 'Schrijven', 'Parmağınla yaz');
    var l = harfListe(), i = l.indexOf(h), onceki = l[i - 1], sonraki = l[i + 1];
    var gecerli = true; temizlik.push(function () { gecerli = false; });
    govde.innerHTML = '<div class="yaz-sayfa"><h1><button type="button" class="yaz-baslik" aria-label="' + esc(h.ad) + ' · Luister · Dinle"><span class="ar" lang="ar">' + esc(h.ar) + '</span> ' + esc(h.ad) + ' <span class="yaz-hoparlor" aria-hidden="true">🔊</span></button></h1>' +
      '<p class="giris">Trek de letter over met je vinger. Vergeet de puntjes niet! <span class="tr" lang="tr">Harfin üstünden parmağınla geç. Noktalarını unutma!</span></p>' +
      '<div class="yaz-alan"><canvas class="yaz-rehber" aria-hidden="true"></canvas><canvas class="yaz-cizim" aria-label="Schrijfveld · Yazma alanı"></canvas></div>' +
      '<p class="yaz-dugmeler"><button type="button" class="dugme yaz-sil">Opnieuw<small>Sil</small></button> ' +
      '<button type="button" class="dugme yaz-dinle">🔊 Luister<small>Dinle</small></button> ' +
      '<button type="button" class="dugme ana yaz-bitti">Klaar<small>Bitti</small></button></p>' +
      '<p class="yaz-sonuc" aria-live="polite"></p>' +
      '<p class="yaz-gec">' + (onceki ? '<a class="dugme kucuk" href="#/elifba/yaz/' + esc(onceki.id) + '">‹ ' + esc(onceki.ad) + '</a>' : '') +
      (sonraki ? '<a class="dugme kucuk" href="#/elifba/yaz/' + esc(sonraki.id) + '">' + esc(sonraki.ad) + ' ›</a>' : '') + '</p></div>';
    var alan = govde.querySelector('.yaz-alan'), rehber = govde.querySelector('.yaz-rehber'), cizim = govde.querySelector('.yaz-cizim');
    var sonuc = govde.querySelector('.yaz-sonuc'), S = 0, dpr = Math.min(2, window.devicePixelRatio || 1), cizgiler = [], cizgi = null;
    var N = 64, maske = null;
    var stil = getComputedStyle(document.body);
    function renk(ad, yoksa) { return (stil.getPropertyValue(ad) || '').trim() || yoksa; }
    function yerlesim(ctx, boy) {      // harfi kutunun ortasına, kutunun %68'i kadar
      ctx.font = '700 100px Amiri'; ctx.direction = 'rtl'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      var m = ctx.measureText(h.ar), w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, y = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
      var k = boy * 0.68 / Math.max(w, y, 1);
      ctx.font = '700 ' + (100 * k) + 'px Amiri';
      m = ctx.measureText(h.ar); w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight; y = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
      return { x: (boy - w) / 2 + m.actualBoundingBoxLeft, y: (boy - y) / 2 + m.actualBoundingBoxAscent };
    }
    function hazirla() {
      if (!gecerli) return;
      S = Math.min(alan.clientWidth || 320, 440);
      [rehber, cizim].forEach(function (c) { c.width = S * dpr; c.height = S * dpr; c.style.width = S + 'px'; c.style.height = S + 'px'; });
      alan.style.height = S + 'px';
      var ctx = rehber.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, S, S);
      var p = yerlesim(ctx, S);
      ctx.fillStyle = renk('--acik', '#e8eef7'); ctx.fillText(h.ar, p.x, p.y);
      ctx.setLineDash([6, 6]); ctx.lineWidth = 2; ctx.strokeStyle = renk('--soluk', '#8a94a6'); ctx.strokeText(h.ar, p.x, p.y);
      var m = document.createElement('canvas'); m.width = N; m.height = N;
      var mc = m.getContext('2d'), mp = yerlesim(mc, N); mc.fillStyle = '#000'; mc.fillText(h.ar, mp.x, mp.y);
      var d = mc.getImageData(0, 0, N, N).data; maske = new Uint8Array(N * N);
      for (var j = 0; j < N * N; j++) maske[j] = d[j * 4 + 3] > 60 ? 1 : 0;
      ciz();
    }
    function ciz() {
      var ctx = cizim.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, S, S);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = S * 0.075; ctx.strokeStyle = renk('--kuran', '#1d5fd1');
      cizgiler.forEach(function (c) {
        ctx.beginPath(); ctx.moveTo(c[0][0], c[0][1]);
        c.forEach(function (n) { ctx.lineTo(n[0], n[1]); });
        if (c.length === 1) ctx.lineTo(c[0][0] + 0.1, c[0][1]);
        ctx.stroke();
      });
    }
    function nokta(e) { var r = cizim.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    cizim.style.touchAction = 'none';
    cizim.addEventListener('pointerdown', function (e) { e.preventDefault(); try { cizim.setPointerCapture(e.pointerId); } catch (x) {} cizgi = [nokta(e)]; cizgiler.push(cizgi); sonuc.textContent = ''; ciz(); });
    cizim.addEventListener('pointermove', function (e) { if (!cizgi) return; cizgi.push(nokta(e)); ciz(); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (o) { cizim.addEventListener(o, function () { cizgi = null; }); });
    function genislet(a, r) {
      var b = new Uint8Array(N * N);
      for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) {
        if (!a[y * N + x]) continue;
        for (var dy = -r; dy <= r; dy++) for (var dx = -r; dx <= r; dx++) { var X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < N && Y < N) b[Y * N + X] = 1; }
      }
      return b;
    }
    function puanla() {
      var c = document.createElement('canvas'); c.width = N; c.height = N;
      var ctx = c.getContext('2d'), k = N / S;
      ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = S * 0.075 * k; ctx.strokeStyle = '#000';
      cizgiler.forEach(function (cz) { ctx.beginPath(); ctx.moveTo(cz[0][0] * k, cz[0][1] * k); cz.forEach(function (n) { ctx.lineTo(n[0] * k, n[1] * k); }); if (cz.length === 1) ctx.lineTo(cz[0][0] * k + 0.1, cz[0][1] * k); ctx.stroke(); });
      var d = ctx.getImageData(0, 0, N, N).data, ciz2 = new Uint8Array(N * N);
      for (var j = 0; j < N * N; j++) ciz2[j] = d[j * 4 + 3] > 60 ? 1 : 0;
      var mG = genislet(maske, 2), cG = genislet(ciz2, 2), m = 0, mk = 0, cz = 0, ci = 0;
      for (j = 0; j < N * N; j++) { if (maske[j]) { m++; if (cG[j]) mk++; } if (ciz2[j]) { cz++; if (mG[j]) ci++; } }
      var kaplama = m ? mk / m : 0, isabet = cz ? ci / cz : 0;
      return { kaplama: kaplama, isabet: isabet, yildiz: kaplama >= 0.8 && isabet >= 0.75 ? 3 : kaplama >= 0.6 && isabet >= 0.6 ? 2 : kaplama >= 0.4 && isabet >= 0.5 ? 1 : 0 };
    }
    govde.querySelector('.yaz-sil').addEventListener('click', function () { cizgiler = []; sonuc.textContent = ''; ciz(); });
    function dinlet() { if (!harfSoyle(h)) sonuc.textContent = h.ad; }
    govde.querySelector('.yaz-dinle').addEventListener('click', dinlet);
    govde.querySelector('.yaz-baslik').addEventListener('click', dinlet);
    govde.querySelector('.yaz-bitti').addEventListener('click', function () {
      if (!cizgiler.length) { sonuc.innerHTML = 'Trek eerst de letter over. <span class="tr" lang="tr">Önce harfin üstünden geç.</span>'; return; }
      var p = puanla();
      sonuc.dataset.kaplama = p.kaplama.toFixed(2); sonuc.dataset.isabet = p.isabet.toFixed(2); sonuc.dataset.yildiz = p.yildiz;
      if (p.yildiz) {
        if ((elifba.yaz[h.id] || 0) < p.yildiz) { elifba.yaz[h.id] = p.yildiz; elifbaKaydet(); }
        // Önce harfin adı söylenir (ses dokunuşun içinde başlamalı, yoksa iPad susturur); ad bitince "aferin" sesi,
        // yıldızlar ve varsa rozet. Ses bitmezse en geç 2,5 sn sonra.
        var efekt = p.yildiz === 3 ? 'bitis' : 'dogru', yildiz = p.yildiz, verildi = false;
        var odul = function () {
          if (verildi) return; verildi = true;
          if (window.SES) SES.cal(efekt);
          yildizVer('elifba', 'yaz:' + h.id, yildiz);
        };
        if (harfSoyle(h, odul)) setTimeout(odul, 2500); else odul();
        sonuc.innerHTML = '<span class="yaz-ad"><span class="ar" lang="ar">' + esc(h.ar) + '</span> ' + esc(h.ad) + '</span>' + yildizSayac(p.yildiz, 3) + (p.yildiz === 3 ? ' Heel mooi! <span class="tr" lang="tr">Çok güzel!</span>'
          : p.kaplama < 0.8 ? ' Goed! Schrijf over de hele letter. <span class="tr" lang="tr">Güzel! Harfin tamamının üstünden geç.</span>'
          : ' Goed! Blijf op de letter. <span class="tr" lang="tr">Güzel! Harfin üstünde kal.</span>') +
          (sonraki ? ' <a class="dugme kucuk" href="#/elifba/yaz/' + esc(sonraki.id) + '">' + esc(sonraki.ad) + ' ›</a>' : '');
      } else {
        if (window.SES) SES.cal('yanlis');
        sonuc.innerHTML = 'Nog een keer! Volg de grijze letter. <span class="tr" lang="tr">Bir daha dene! Gri harfin üstünden git.</span>';
      }
    });
    (document.fonts && document.fonts.load ? document.fonts.load('700 100px Amiri', h.ar) : Promise.resolve()).then(hazirla, hazirla);
  }

  // ---------- Dinle ve bul: harfin adı söylenir, 3 harften doğrusu seçilir ----------
  function elifbaDinle() {
    document.title = 'Luister en vind · Elif-Ba · Ahi Evran Camii';
    ustGeri('#/elifba', 'Elif-Ba', 'Elif-Ba', 'Luister en vind', 'Dinle ve bul');
    var l = harfListe(), TUR = 10, n = 0, dogru = 0, ilk = true, hedef = null, sorulan = [];
    var gecerli = true; temizlik.push(function () { gecerli = false; });
    function sec() {
      var aday = l.filter(function (h) { return sorulan.indexOf(h.id) === -1; });
      hedef = aday[Math.floor(Math.random() * aday.length)]; sorulan.push(hedef.id);
      var benzer = (hedef.benzer || []).map(harfBul).filter(Boolean);
      var s = [hedef], b = benzer[Math.floor(Math.random() * benzer.length)];
      if (b) s.push(b);
      while (s.length < 3) { var r = l[Math.floor(Math.random() * l.length)]; if (s.indexOf(r) === -1) s.push(r); }
      return karistir(s);
    }
    function soru() {
      if (!gecerli) return;
      var secenek = sec(); ilk = true;
      var ses = sesVar(hedef);
      govde.innerHTML = '<div class="dinle-oyun"><p class="sayac">' + (n + 1) + ' van ' + TUR + '<span class="tr" lang="tr"> · ' + TUR + ' sorudan ' + (n + 1) + '.</span></p>' +
        '<h1>' + (ses ? 'Welke letter hoor je?<span class="tr" lang="tr">Hangi harfi duyuyorsun?</span>' : 'Waar is de <b class="hedef-ad">' + esc(hedef.ad) + '</b>?<span class="tr" lang="tr"><b class="hedef-ad">' + esc(hedef.ad) + '</b> hangisi?</span>') + '</h1>' +
        (ses ? '<p><button type="button" class="dugme ana buyuk tekrar-dinle">🔊 Luister nog een keer<small>Tekrar dinle</small></button></p>' : '') +
        '<ul class="dinle-secenek" dir="rtl">' + secenek.map(function (h) {
          return '<li><button type="button" class="dinle-d" data-id="' + esc(h.id) + '"><span class="ar" lang="ar">' + esc(h.ar) + '</span></button></li>';
        }).join('') + '</ul><p class="dinle-sonuc" aria-live="polite"></p></div>';
      if (ses) { harfSoyle(hedef); govde.querySelector('.tekrar-dinle').addEventListener('click', function () { harfSoyle(hedef); }); }
      govde.querySelectorAll('.dinle-d').forEach(function (d) {
        d.addEventListener('click', function () {
          if (d.disabled) return;
          if (d.dataset.id === hedef.id) {
            d.classList.add('dogru');
            govde.querySelectorAll('.dinle-d').forEach(function (x) { x.disabled = true; });
            if (ilk) { dogru++; elifba.dinle[hedef.id] = (elifba.dinle[hedef.id] || 0) + 1; elifbaKaydet(); }
            if (window.SES) SES.cal('dogru');
            govde.querySelector('.dinle-sonuc').innerHTML = '<b>' + esc(hedef.ad) + '</b> ✓';
            n++; setTimeout(function () { if (n < TUR) soru(); else bitir(); }, 900);
          } else {
            ilk = false; d.classList.add('yanlis'); d.disabled = true;
            if (window.SES) SES.cal('yanlis');
            if (sesVar(hedef)) harfSoyle(hedef);
          }
        });
      });
    }
    function bitir() {
      var y = dogru >= 9 ? 3 : dogru >= 7 ? 2 : dogru >= 5 ? 1 : 0;
      if (dogru === TUR) { elifba.kulak = true; elifbaKaydet(); }
      if (y) yildizVer('elifba', 'dinle', y); else rozetOlay('elifba');
      if (window.SES) SES.cal(y === 3 ? 'bitis' : 'adim');
      govde.innerHTML = '<div class="dinle-oyun bitti"><h1>' + dogru + ' van ' + TUR + ' goed<span class="tr" lang="tr">' + TUR + ' sorudan ' + dogru + ' doğru</span></h1>' +
        (y ? yildizSayac(y, 3) : '') +
        '<p><button type="button" class="dugme ana yeniden">Nog een keer<small>Tekrar oyna</small></button> <a class="dugme" href="#/elifba">Elif-Ba<small>Harfler</small></a></p></div>';
      govde.querySelector('.yeniden').addEventListener('click', function () { n = 0; dogru = 0; sorulan = []; soru(); });
    }
    soru();
  }

  // ---------- Harekeler: üstün, esre, ötre ve "hangi hareke?" oyunu ----------
  function elifbaHareke() {
    document.title = 'Harekeler · Elif-Ba · Ahi Evran Camii';
    ustGeri('#/elifba', 'Elif-Ba', 'Elif-Ba', 'Harekeler', 'Üstün, esre, ötre');
    var l = harfListe().filter(function (h) { return h.id !== 'lamelif'; }), harf = harfBul('be') || l[1];
    var gecerli = true; temizlik.push(function () { gecerli = false; });
    function ciz() {
      govde.innerHTML = '<div class="hareke-sayfa"><h1>Harekeler<span class="tr" lang="tr">Üstün, esre, ötre</span></h1>' +
        '<p class="giris">Kies een letter en tik op een kaart: je hoort hoe het tekentje de klank verandert. Zeg het na! <span class="tr" lang="tr">Bir harf seç, karta dokun: küçük işaretin sesi nasıl değiştirdiğini duy. Sen de tekrar et!</span></p>' +
        '<div class="hareke-harfler" dir="rtl">' + l.map(function (h) {
          return '<button type="button" class="hareke-harf' + (h === harf ? ' secili' : '') + '" data-id="' + esc(h.id) + '" aria-pressed="' + (h === harf) + '"><span class="ar" lang="ar">' + esc(h.ar) + '</span></button>';
        }).join('') + '</div>' +
        '<ul class="hareke-kartlar">' + HAREKELER.map(function (k) {
          return '<li><button type="button" class="hece-dinle" data-h="' + k.id + '" aria-label="' + esc(harf.ad + ' ' + k.ad) + ' – dinle"><span class="ar hece" lang="ar">' + esc(harf.ar + k.isaret) + '</span><span class="hece-hoparlor" aria-hidden="true">🔊</span></button><b>' + k.ad + '</b><p>' + k.nl + '<span class="tr" lang="tr">' + k.tr + '</span></p></li>';
        }).join('') + '</ul>' +
        '<p class="hece-hepsi"><button type="button" class="dugme ana hece-uc">🔊 Alle drie<small>Üçünü dinle</small></button></p>' +
        '<section class="blok hareke-oyun"><h3>Welke hareke?<small class="tr" lang="tr">Hangi hareke?</small></h3><div class="ho-yer"></div></section></div>';
      govde.querySelectorAll('.hareke-harf').forEach(function (b) { b.addEventListener('click', function () { harf = harfBul(b.dataset.id); ciz(); }); });
      function isikla(id) { govde.querySelectorAll('.hece-dinle').forEach(function (x) { x.classList.toggle('caliyor', x.dataset.h === id); }); }
      govde.querySelectorAll('.hece-dinle').forEach(function (b) {
        b.addEventListener('click', function () { isikla(b.dataset.h); heceSoyle(harf.id, b.dataset.h, function () { isikla(null); }); });
      });
      govde.querySelector('.hece-uc').addEventListener('click', function () {
        var sira = HAREKELER.map(function (k) { return k.id; }), i = 0;
        (function sonraki() {
          if (!gecerli || i >= sira.length) { isikla(null); return; }
          var id = sira[i++]; isikla(id);
          heceSoyle(harf.id, id, function () { setTimeout(sonraki, 350); });
        })();
      });
      oyun(govde.querySelector('.ho-yer'));
    }
    function oyun(yer) {
      var TUR = 10, n = 0, dogru = 0;
      function soru() {
        if (!gecerli) return;
        var h = l[Math.floor(Math.random() * l.length)], k = HAREKELER[Math.floor(Math.random() * 3)], ilk = true;
        yer.innerHTML = '<p class="sayac">' + (n + 1) + ' van ' + TUR + '</p><p class="ar hece buyuk" lang="ar">' + esc(h.ar + k.isaret) + '</p>' +
          '<div class="ho-secenek">' + HAREKELER.map(function (x) { return '<button type="button" class="dugme ho-d" data-id="' + x.id + '">' + x.ad + '</button>'; }).join(' ') + '</div><p class="ho-sonuc" aria-live="polite"></p>';
        yer.querySelectorAll('.ho-d').forEach(function (b) {
          b.addEventListener('click', function () {
            if (b.dataset.id === k.id) {
              if (ilk) dogru++;
              b.classList.add('dogru'); yer.querySelectorAll('.ho-d').forEach(function (x) { x.disabled = true; });
              if (window.SES) SES.cal('dogru');
              setTimeout(function () { if (gecerli) heceSoyle(h.id, k.id); }, 350);
              n++; setTimeout(function () { if (n < TUR) soru(); else bitir(); }, 1400);
            } else { ilk = false; b.classList.add('yanlis'); b.disabled = true; if (window.SES) SES.cal('yanlis'); }
          });
        });
      }
      function bitir() {
        var y = dogru >= 9 ? 3 : dogru >= 7 ? 2 : dogru >= 5 ? 1 : 0;
        if (y) yildizVer('elifba', 'hareke', y);
        if (y === 3) { elifba.hareke = true; elifbaKaydet(); rozetOlay('elifba'); }
        yer.innerHTML = '<p><b>' + dogru + ' van ' + TUR + ' goed</b><span class="tr" lang="tr"> · ' + TUR + ' sorudan ' + dogru + ' doğru</span></p>' + (y ? yildizSayac(y, 3) : '') +
          '<p><button type="button" class="dugme ana ho-yeniden">Nog een keer<small>Tekrar oyna</small></button></p>';
        yer.querySelector('.ho-yeniden').addEventListener('click', function () { n = 0; dogru = 0; soru(); });
      }
      soru();
    }
    ciz();
  }

  // =========================================================
  // ELİF-BA DERSLERİ (#/elifba/hece, #/elifba/cezm): Harekeler'den sonra. Veri: elifba/dersler.js.
  // Örnek kelimeler Kur'an'dan; kelimeye dokununca Quran.com'un kelime kaydı, heceye dokununca hece sesi çalar.
  // İlerleme sadece bu cihazda (dersler-elifba: hece, cezm).
  // =========================================================
  var HAREKE_ID = { 'َ': 'ustun', 'ِ': 'esre', 'ُ': 'otre' };
  function ebDers(id) { return (D.elifbaDers && D.elifbaDers[id]) || null; }
  function harfIdBul(c) {                              // hece sesi için harfin kimliği (أ → elif)
    if (c === 'أ' || c === 'إ') c = 'ا';
    var h = harfListe().filter(function (x) { return x.ar === c; })[0];
    return h ? h.id : null;
  }
  // Kelimeyi harf kümelerine böler: küme = harf + işaretleri. {…} içindeki harf sakin (cezmli).
  function harfKumeleri(yazi) {
    var l = [], sakin = false;
    Array.from(yazi).forEach(function (c) {
      if (c === '{') { sakin = true; return; }
      if (c === '}') { sakin = false; return; }
      if (/[ً-ٰ]/.test(c) && l.length) { l[l.length - 1].y += c; l[l.length - 1].isaret += c; return; }
      l.push({ y: c, harf: c, isaret: '', sakin: sakin });
    });
    l.forEach(function (k) { k.hareke = HAREKE_ID[k.isaret] || null; k.harfId = harfIdBul(k.harf); });
    return l;
  }
  // Kümeleri bitişik yazar; her küme ayrı <span> (boyanabilsin, dokunulabilsin), harfler ZWJ ile bitişik kalır
  function kumeCiz(kumeler, sakinRenkli, dokunulur) {
    return kumeler.map(function (k, i) {
      var t = k.y;
      if (i > 0 && ileri(kumeler[i - 1].y) && geri(k.y)) t = ZWJ + t;
      if (i < kumeler.length - 1 && ileri(k.y) && geri(kumeler[i + 1].y)) t = t + ZWJ;
      return '<span class="kume' + (sakinRenkli && k.sakin ? ' sukun' : '') + '" data-i="' + i + '"' +
        (dokunulur ? ' role="button" tabindex="0" aria-label="harf ' + (i + 1) + '"' : '') + '>' + esc(t) + '</span>';
    }).join('');
  }
  function duzYazi(yazi) { return yazi.replace(/[{}]/g, ''); }
  // Kelimenin sesini çalar, bitince haber verir (hece sesleriyle aynı çalarda: biri başlayınca öteki susar)
  function kelimeOku(ad, bitince) {
    var oldu = false;
    function son() { if (!oldu && bitince) { oldu = true; bitince(); } }
    kelimeSusur();
    try {
      if (harfSesi) harfSesi.pause();
      var a = harfSesi = sesYap('kelime/' + ad);
      a.addEventListener('ended', son); a.addEventListener('error', son);
      var p = a.play(); if (p && p.catch) p.catch(son);
    } catch (e) { son(); }
  }
  function ebYildiz(dogru, tur) { return dogru >= tur - 1 ? 3 : dogru >= tur - 3 ? 2 : dogru >= tur - 5 ? 1 : 0; }
  function ebBitir(yer, anahtar, dogru, tur, yeniden) {
    var y = ebYildiz(dogru, tur);
    if (y) yildizVer('elifba', anahtar, y);
    if (y === 3) { elifba[anahtar] = true; elifbaKaydet(); rozetOlay('elifba'); }
    if (window.SES) SES.cal(y === 3 ? 'bitis' : 'dogru');
    yer.innerHTML = '<p><b>' + dogru + ' van ' + tur + ' in één keer goed</b><span class="tr" lang="tr"> · ' + tur + ' kelimeden ' + dogru + ' tanesi ilk seferde doğru</span></p>' +
      (y ? yildizSayac(y, 3) : '') + '<p><button type="button" class="dugme ana eb-yeniden">Nog een keer<small>Tekrar oyna</small></button></p>';
    yer.querySelector('.eb-yeniden').addEventListener('click', yeniden);
  }
  function ebKaynak(k) {
    return '<p class="eb-anlam">' + esc(k.nl) + '<span class="tr" lang="tr">' + esc(k.tr) + '</span></p><p class="eb-kaynak">' + esc(k.kaynak) + '</p>';
  }

  // ---- Hece okuma: harekeli harfleri tek tek oku, sonra birleştir ----
  function elifbaHece() {
    document.title = 'Hece okuma · Elif-Ba · Ahi Evran Camii';
    ustGeri('#/elifba', 'Elif-Ba', 'Elif-Ba', 'Lettergrepen', 'Hece okuma');
    var ders = ebDers('hece'); if (!ders) { elifbaAna(null); return; }
    var gecerli = true; temizlik.push(function () { gecerli = false; });
    var l = ders.kelimeler.map(function (k) { return { k: k, kume: harfKumeleri(k.yazi) }; });
    govde.innerHTML = '<div class="eb-ders hece-sayfa"><h1>Lettergrepen lezen<span class="tr" lang="tr">Hece okuma</span></h1>' +
      '<p class="giris">Lees de letters met hun hareke één voor één en plak ze dan aan elkaar: zo lees je een woord uit de Koran. Tik op de lettergrepen en daarna op het woord. ' +
      '<span class="tr" lang="tr">Harekeli harfleri tek tek oku, sonra birleştir: Kur’an’dan bir kelime okumuş olursun. Önce hecelere, sonra kelimeye dokun.</span></p>' +
      '<ul class="eb-kelimeler">' + l.map(function (x, i) {
        return '<li data-i="' + i + '"><div class="hece-dizi" dir="rtl">' + x.kume.map(function (k, j) {
          return '<button type="button" class="hece-parca" data-j="' + j + '" aria-label="Lettergreep ' + (j + 1) + ' · hece ' + (j + 1) + '"><span class="ar eb-yazi" lang="ar">' + esc(k.y) + '</span></button>';
        }).join('') + '</div>' +
          '<button type="button" class="eb-kelime kelime-ses" data-ses="' + esc(x.k.ses) + '" aria-label="' + esc(x.k.tr) + ' · Luister · Dinle"><span class="ar eb-yazi" lang="ar">' + kumeCiz(x.kume) + '</span></button>' +
          ebKaynak(x.k) +
          '<button type="button" class="eb-adim">▶ Stuk voor stuk<small>Hece hece dinle</small></button></li>';
      }).join('') + '</ul>' +
      '<section class="blok eb-oyun"><h3>Spel het woord<small class="tr" lang="tr">Kelimeyi hecele</small></h3>' +
      '<p class="eb-oyun-not">Tik de lettergrepen in de goede volgorde, van rechts naar links. <span class="tr" lang="tr">Heceleri doğru sırayla dokun, sağdan sola.</span></p><div class="eb-oyun-yer"></div></section></div>';
    function isikla(li, j, hepsi) {
      li.querySelectorAll('.hece-parca').forEach(function (b) { b.classList.toggle('caliyor', +b.dataset.j === j); });
      li.querySelectorAll('.eb-kelime .kume').forEach(function (s) { s.classList.toggle('yak', hepsi || +s.dataset.i === j); });
      li.querySelector('.eb-kelime').classList.toggle('caliyor', !!hepsi);
    }
    govde.querySelectorAll('.eb-kelimeler li').forEach(function (li) {
      var x = l[+li.dataset.i];
      li.querySelectorAll('.hece-parca').forEach(function (b) {
        b.addEventListener('click', function () {
          var k = x.kume[+b.dataset.j]; isikla(li, +b.dataset.j);
          heceSoyle(k.harfId, k.hareke, function () { if (gecerli) isikla(li, -1); });
        });
      });
      li.querySelector('.eb-adim').addEventListener('click', function () {
        var j = 0;
        (function sonraki() {
          if (!gecerli) return;
          if (j < x.kume.length) {
            var k = x.kume[j]; isikla(li, j); j++;
            heceSoyle(k.harfId, k.hareke, function () { setTimeout(sonraki, 250); });
          } else {
            isikla(li, -1, true);
            setTimeout(function () { if (gecerli) kelimeOku(x.k.ses, function () { if (gecerli) isikla(li, -1); }); }, 200);
          }
        })();
      });
    });
    // Oyun: kelime yazılı; heceleri (ve iki yanıltıcı heceyi) karışık taşlardan doğru sırayla seç
    var yer = govde.querySelector('.eb-oyun-yer');
    function oyun() {
      var sira = karistir(l.slice()), TUR = Math.min(8, sira.length), n = 0, dogru = 0;
      function soru() {
        if (!gecerli) return;
        var x = sira[n], hata = 0, sonraki = 0;
        var taslar = x.kume.map(function (k) { return { y: k.y, k: k }; }), var_ = {};
        taslar.forEach(function (t) { var_[t.y] = true; });
        var yanilt = [];
        x.kume.forEach(function (k) {
          ['ustun', 'esre', 'otre'].forEach(function (h) {
            var y = k.harf + HAREKELER.filter(function (z) { return z.id === h; })[0].isaret;
            if (!var_[y] && k.harfId && yanilt.every(function (t) { return t.y !== y; })) yanilt.push({ y: y, k: { harf: k.harf, harfId: k.harfId, hareke: h }, yanlis: true });
          });
        });
        taslar = karistir(taslar.concat(karistir(yanilt).slice(0, 2)));
        yer.innerHTML = '<p class="sayac">' + (n + 1) + ' van ' + TUR + '</p>' +
          '<p class="eb-hedef ar eb-yazi" lang="ar">' + kumeCiz(x.kume) + '</p>' +
          '<div class="eb-taslar" dir="rtl">' + taslar.map(function (t, i) {
            return '<button type="button" class="hece-parca eb-tas" data-i="' + i + '"><span class="ar eb-yazi" lang="ar">' + esc(t.y) + '</span></button>';
          }).join('') + '</div><p class="eb-sonuc" aria-live="polite"></p>';
        yer.querySelectorAll('.eb-tas').forEach(function (b) {
          b.addEventListener('click', function () {
            var t = taslar[+b.dataset.i];
            if (sonraki >= x.kume.length || b.disabled) return;
            if (t.y === x.kume[sonraki].y) {
              b.disabled = true; b.classList.add('kullanildi');
              var s = yer.querySelector('.eb-hedef .kume[data-i="' + sonraki + '"]'); if (s) s.classList.add('tamam');
              sonraki++;
              if (sonraki < x.kume.length) { heceSoyle(t.k.harfId, t.k.hareke); return; }
              if (!hata) dogru++;
              n++;
              yer.querySelectorAll('.eb-tas').forEach(function (z) { z.disabled = true; });
              yer.querySelector('.eb-sonuc').innerHTML = '<b>' + (hata ? 'Goed!' : 'Heel goed!') + '</b> <span class="tr" lang="tr">' + (hata ? 'Doğru!' : 'Aferin!') + '</span> · ' + esc(x.k.tr);
              heceSoyle(t.k.harfId, t.k.hareke, function () {
                if (!gecerli) return;
                yer.querySelector('.eb-hedef').classList.add('caliyor');
                kelimeOku(x.k.ses, function () { if (gecerli) setTimeout(function () { if (n < TUR) soru(); else ebBitir(yer, 'hece', dogru, TUR, oyun); }, 700); });
              });
            } else {
              hata++; b.classList.remove('yanlis'); void b.offsetWidth; b.classList.add('yanlis');
              if (window.SES) SES.cal('yanlis');
            }
          });
        });
      }
      soru();
    }
    oyun();
  }

  // ---- Cezm: cezmli harf harekesizdir, kendinden önceki harfle birlikte okunur ----
  function elifbaCezm() {
    document.title = 'Cezm · Elif-Ba · Ahi Evran Camii';
    ustGeri('#/elifba', 'Elif-Ba', 'Elif-Ba', 'Cezm', 'Harfi sakin oku');
    var ders = ebDers('cezm'); if (!ders) { elifbaAna(null); return; }
    var gecerli = true; temizlik.push(function () { gecerli = false; });
    var l = ders.kelimeler.map(function (k) { return { k: k, kume: harfKumeleri(k.yazi) }; });
    var ilk = l[0], ik = ilk.kume;                     // örnek: قُ + لْ = قُلْ
    govde.innerHTML = '<div class="eb-ders cezm-sayfa"><h1>Cezm<span class="tr" lang="tr">Harfi sakin oku</span></h1>' +
      '<p class="giris">Het rondje boven een letter heet cezm. Die letter heeft geen klinker: je leest hem samen met de letter ervóór. ' +
      '<span class="tr" lang="tr">Harfin üstündeki küçük yuvarlağa cezm denir. Cezmli harfin harekesi yoktur; kendinden önceki harfle birlikte okunur.</span></p>' +
      '<div class="cezm-ornek" dir="rtl">' +
        '<button type="button" class="hece-parca cezm-hece" aria-label="Luister · Dinle"><span class="ar eb-yazi" lang="ar">' + esc(ik[0].y) + '</span></button>' +
        '<span class="cezm-arti" aria-hidden="true">+</span>' +
        '<span class="cezm-tek ar eb-yazi sukun" lang="ar">' + esc(ik[1].y) + '</span>' +
        '<span class="cezm-arti" aria-hidden="true">=</span>' +
        '<button type="button" class="eb-kelime kelime-ses" data-ses="' + esc(ilk.k.ses) + '" aria-label="' + esc(ilk.k.tr) + ' · Luister · Dinle"><span class="ar eb-yazi" lang="ar">' + kumeCiz(ik, true) + '</span></button>' +
      '<p class="cezm-not" dir="ltr"><span class="ar eb-yazi sukun" lang="ar">' + esc(ik[1].y) + '</span> Alleen lees je hem niet: hij hoort bij <span class="ar eb-yazi" lang="ar">' + esc(ik[0].y) + '</span>. <span class="tr" lang="tr">Tek başına okunmaz, <span class="ar eb-yazi" lang="ar">' + esc(ik[0].y) + '</span> ile birlikte okunur.</span></p>' +
      '</div>' +
      '<ul class="eb-kelimeler">' + l.map(function (x) {
        return '<li><button type="button" class="eb-kelime kelime-ses" data-ses="' + esc(x.k.ses) + '" aria-label="' + esc(x.k.tr) + ' · Luister · Dinle"><span class="ar eb-yazi" lang="ar">' + kumeCiz(x.kume, true) + '</span></button>' + ebKaynak(x.k) + '</li>';
      }).join('') + '</ul>' +
      '<section class="blok eb-oyun"><h3>Vind de cezm<small class="tr" lang="tr">Cezmli harfi bul</small></h3>' +
      '<p class="eb-oyun-not">Tik op de letter met een cezm. <span class="tr" lang="tr">Cezmli harfe dokun.</span></p><div class="eb-oyun-yer"></div></section></div>';
    govde.querySelector('.cezm-hece').addEventListener('click', function () { heceSoyle(ik[0].harfId, ik[0].hareke); });
    var yer = govde.querySelector('.eb-oyun-yer');
    function oyun() {
      var sira = karistir(l.slice()), TUR = Math.min(8, sira.length), n = 0, dogru = 0;
      function soru() {
        if (!gecerli) return;
        var x = sira[n], hata = 0, kalan = x.kume.filter(function (k) { return k.sakin; }).length, bitti = false;
        yer.innerHTML = '<p class="sayac">' + (n + 1) + ' van ' + TUR + '</p>' +
          '<p class="eb-hedef cezm-hedef ar eb-yazi" lang="ar">' + kumeCiz(x.kume, false, true) + '</p>' +
          '<p class="eb-sonuc" aria-live="polite">' + (kalan > 1 ? 'Er zijn ' + kalan + ' letters met een cezm. <span class="tr" lang="tr">Bu kelimede ' + kalan + ' cezmli harf var.</span>' : '') + '</p>';
        function dokun(s) {
          if (bitti || s.classList.contains('bulundu')) return;
          var k = x.kume[+s.dataset.i];
          if (k.sakin) {
            s.classList.add('sukun', 'bulundu'); kalan--;
            if (kalan > 0) { if (window.SES) SES.cal('dogru'); return; }
            bitti = true; if (!hata) dogru++; n++;
            yer.querySelector('.eb-sonuc').innerHTML = '<b>' + (hata ? 'Goed!' : 'Heel goed!') + '</b> <span class="tr" lang="tr">' + (hata ? 'Doğru!' : 'Aferin!') + '</span> · ' + esc(x.k.tr);
            yer.querySelector('.eb-hedef').classList.add('caliyor');
            kelimeOku(x.k.ses, function () { if (gecerli) setTimeout(function () { if (n < TUR) soru(); else ebBitir(yer, 'cezm', dogru, TUR, oyun); }, 700); });
          } else {
            hata++; s.classList.remove('yanlis'); void s.offsetWidth; s.classList.add('yanlis');
            if (window.SES) SES.cal('yanlis');
          }
        }
        yer.querySelectorAll('.eb-hedef .kume').forEach(function (s) {
          s.addEventListener('click', function () { dokun(s); });
          s.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); dokun(s); } });
        });
      }
      soru();
    }
    oyun();
  }

  // =========================================================
  // HOCALAR İÇİN (#/hocalar): siteyi derste nasıl kullanacakları. Hoca kodu burada yazılmaz.
  // =========================================================
  function hocaRehberi() {
    document.title = 'Hocalar için · Ahi Evran Camii';
    ustGeri('#/', 'Alle weken', 'Tüm haftalar', 'Hocalar için', 'Voor leraren');
    var M = [
      ['👥', 'Yaş grubunu seçin', 'Ana sayfanın altında iki grup var: 7–9 yaş ve 10–15 yaş. Tablet ya da telefon seçimi hatırlar. Konular Hollanda Diyanet Vakfı’nın yıllık planlarına göre; Kur’an ve ezber planı bütün yaşlar için ortak.', 'Kies onderaan de startpagina de leeftijdsgroep. Het apparaat onthoudt de keuze.'],
      ['🖥️', 'Dersi büyük ekranda sunun', 'Haftayı açın, üstteki sekmelerle konular arasında geçin. Sohbetler adım adım açılır, çocuklar cevap seçer. “Kalem” ile metinde işaret yapılır. Mini quizde geri düğmesi var. Her konunun sonunda yıldızlı oyunlar var.', 'Open de week op het grote scherm; de verhalen gaan stap voor stap.'],
      ['🔒', 'İlerideki haftalar', 'Haftalar çocuklara ders günü saat 13:00’te kendiliğinden açılır. Önceden bakmak için kilitli haftaya dokunun, “Hoca mısın?” kısmına hoca kodunu yazın. Kod sadece o tarayıcıda açar; “Kapat” ile kapanır. Kodu Mecit hocadan isteyin.', 'Toekomstige weken opent u met de leraarscode (vraag die aan Mecit hoca).'],
      ['🏁', 'Derste canlı yarış', 'Ana sayfada “Derste canlı yarış”. Hoca ekranında hafta, soru sayısı ve süre seçilir; çocuklar kendi telefonlarında kodu girip katılır. Doğru ve hızlı cevap çok puan getirir. Yarışı başlatmak için hoca hesabı gerekir; hesap için Mecit hocaya yazın.', 'Live wedstrijd: kinderen doen mee met hun telefoon. Voor het starten is een leraarsaccount nodig.'],
      ['📖', 'Ezber karnesi', 'Yıllık plandaki bütün dualar ve sûreler. Çocuk evde dinleyip çalışır, “Ezberledim” der. Derste size okuyunca “Sınıfım” sayfasında onaylarsınız; kutu yeşil olur. Her âyetin yanında “Dinle” ve “Tekrar” düğmesi var; “Tekrar” âyeti durmadan baştan okutur, kaç kez dinlediği yazar. Ezber yardımcısı kelimeleri gizleyerek ezberletir. Her hafta eski bir sûre “haftanın tekrarı” olur.', 'Ezberkaart: de leraar keurt in de les goed wat het kind uit het hoofd leest.'],
      ['📝', 'Ödevler', 'Her haftanın ödevi var: ezber, haftanın testi, hayatta uygulama görevleri (7–9 yaşta tecvid avı yok). Teslim bir sonraki ders. Çocuk derste telefonundan gösterir; ödev bilgisi sunucuya gitmez.', 'Huiswerk: het kind laat het in de les zien op de telefoon.'],
      ['✍️', 'Elif-Ba', 'Harf tablosu (dokununca adını söyler), parmakla harf yazma, “Dinle ve bul” ve harekeler oyunu. Haftalara bağlı değil; her çocuk kendi hızında. Harfin adı Arapça okunuşuyla (bâ, tâ, sâ, cîm) yapay zekâ sesiyle okunur; harfi çizip “Bitti” deyince de adı söylenir. Harekeler sayfasında her heceye (بَ بِ بُ) dokununca okunur. Harekeler’den sonra “Hece okuma” (heceleri birleştirip Kur’an kelimesi okuma) ve “Cezm” dersleri var; örnek kelimeler Kur’an’dan, dokununca okunur, her dersin bir oyunu ve rozeti var. Bir hoca kendi sesiyle okursa onunla değiştiririz.', 'Elif-Ba: letters, schrijven met de vinger, luister-en-vind en harekeler.'],
      ['🛡️', 'Gizlilik', 'Sunucuda sadece “Sınıfım”a giriş yapan çocukların ön adı, puanları, rozetleri ve hocanın ezber onayları durur; bunları sadece sınıf görür. Namaz çizelgesi, ödevler ve Elif-Ba ilerlemesi çocuğun cihazında kalır. Kur’an sesleri (âyetler ve kelimeler) sitede tutulmaz, Quran.com’un sunucusundan çalınır; dinlerken cihaz sesi oradan alır.', 'Privacy: alleen voornaam, punten, badges en ezber-goedkeuringen staan op de server.'],
    ];
    govde.innerHTML = '<div class="rehber"><h1>Hocalar için<span class="tr" lang="tr">Voor leraren</span></h1>' +
      '<p class="giris">Ahi Evran Camii hafta sonu dersleri için hazırlandı. Siteyi derste nasıl kullanabileceğiniz, kısaca.</p>' +
      '<ul class="rehber-liste">' + M.map(function (m) {
        return '<li><span class="rehber-simge" aria-hidden="true">' + m[0] + '</span><div><h2>' + m[1] + '</h2><p>' + m[2] + '</p><p class="tr" lang="nl">' + m[3] + '</p></div></li>';
      }).join('') + '</ul>' +
      '<p class="not">Bir şey eksikse ya da hata görürseniz Mecit hocaya yazın; site her hafta gelişiyor.</p></div>';
  }

  var AMBLEM = '<svg class="amblem" viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="12" fill="currentColor" opacity=".14"/>' +
    '<path fill="currentColor" d="M9 38v-9.5a10.5 10.5 0 0 1 21 0V38zM33 38V17l2.5-5 2.5 5v21zM6 38h36v2.5H6z"/>' +
    '<path class="hilal" d="M21.4 6.6a4.6 4.6 0 1 0 3.4 7.4 3.7 3.7 0 0 1-3.4-7.4z"/></svg>';

  // ---------- Yaş grupları ----------
  function grupListe() { return D.grup && D.grup.length ? D.grup : [{ id: 'hepsi', ad: { nl: '', tr: '' }, haftalar: D.sira }]; }
  function grupBul(id) { return grupListe().filter(function (g) { return g.id === id; })[0] || null; }
  function grupSecili() {
    var g = grupBul(oku('dersler-grup', ''));
    if (g) return g;
    var l = grupListe(); return grupBul('10-15') || l[l.length - 1];
  }
  function grupHaftalari(g) { return ((g || grupSecili()).haftalar || []).filter(function (id) { return D.haftalar[id]; }); }
  function grupAdi(h) { var g = h && grupBul(h.grup); return g && D.grup.length > 1 ? g : null; }
  function grupSecici() {
    if (!D.grup || D.grup.length < 2) return '';
    var s = grupSecili();
    return '<div class="grup-sec" role="group" aria-label="Leeftijd · Yaş grubu">' + D.grup.map(function (g) {
      return '<button type="button" class="grup-d g-' + esc(g.id) + '" data-g="' + esc(g.id) + '" aria-pressed="' + (g === s) + '">' +
        '<span class="grup-yas">' + esc(g.ad.nl) + '</span><small lang="tr">' + esc(g.ad.tr) + '</small></button>';
    }).join('') + '</div>';
  }

  // ---- Sınıf seçimi (örnek): her sınıfın kendi kartı ve hocası olur ----
  var SINIFLAR = [
    { id: 'CS1', gun: { nl: 'Zaterdagochtend 1', tr: 'Cumartesi sabah 1' }, hoca: 'Mecit Hoca', acik: true },
    { id: 'CS2', gun: { nl: 'Zaterdagochtend 2', tr: 'Cumartesi sabah 2' }, hoca: '' },
    { id: 'PS1', gun: { nl: 'Zondagochtend 1', tr: 'Pazar sabah 1' }, hoca: '' },
    { id: 'PS2', gun: { nl: 'Zondagochtend 2', tr: 'Pazar sabah 2' }, hoca: '' }
  ];
  function sinifBul(id) { return SINIFLAR.filter(function (c) { return c.id === id; })[0]; }
  function seciliSinif() { var c = sinifBul(oku('dersler-sinifkod', '')); return c && c.acik ? c : null; }

  function sinifSecimSayfasi(id) {
    document.title = 'Kies je klas · Sınıfını seç';
    ust.className = 'ust bant';
    ust.innerHTML = '<div class="kap"><a class="marka" href="#/siniflar">' + AMBLEM + '<span>Ahi Evran Camii<small>Weekendles<span class="tr" lang="tr"> · Hafta sonu dersleri</span></small></span></a></div>';
    var c = id && sinifBul(id);
    if (c && !c.acik) {
      govde.innerHTML = '<div class="ana sc-bekle"><span class="sc-kod buyuk">' + esc(c.id) + '</span>' +
        '<h1>' + esc(c.gun.nl) + '<span class="tr" lang="tr">' + esc(c.gun.tr) + '</span></h1>' +
        '<p class="giris">Deze klas gaat open zodra de leraar meedoet. <span class="tr" lang="tr">Bu sınıf, hocası katılınca açılacak.</span></p>' +
        '<div class="sc-liste"><h2 lang="tr">Hocası katılınca bu sınıfta:</h2><ul lang="tr">' +
        '<li>🔑 Hocanın kendi anahtarı olur; sınıfını sadece o yönetir.</li>' +
        '<li>📚 Haftanın konuları, oyunlar ve yarışlar hazır gelir (HDV planı).</li>' +
        '<li>🎙️ Ezber sûre ve duaları hocanın kendi sesiyle dinlenir.</li>' +
        '<li>🏆 Sınıfın kendi puan tablosu, rozetleri ve ezber karnesi olur.</li>' +
        '<li>👪 Veliler için haftalık liste; hoca sadece kaç madde işaretlendiğini görür.</li></ul></div>' +
        '<p class="devam"><a class="dugme" href="#/siniflar">‹ Andere klas<small>Başka sınıf seç</small></a></p></div>';
      return;
    }
    govde.innerHTML = '<div class="ana"><h1>Selam! Kies je klas<span class="tr" lang="tr"> · Sınıfını seç</span></h1>' +
      '<p class="giris">Kies één keer je klas; je telefoon onthoudt het. <span class="tr" lang="tr">Sınıfını bir kere seç; telefonun hatırlar.</span></p>' +
      '<div class="sc-kartlar">' + SINIFLAR.map(function (c) {
        return '<button type="button" class="sc-kart' + (c.acik ? ' acik' : '') + '" data-sc="' + esc(c.id) + '">' +
          '<span class="sc-kod">' + esc(c.id) + '</span><span class="sc-bilgi"><b>' + esc(c.gun.tr) + '</b>' +
          '<small>' + (c.acik ? esc(c.hoca) : 'Hocası katılınca açılacak') + '</small></span>' +
          '<span class="sc-durum">' + (c.acik ? 'Aç ›' : KILIT) + '</span></button>';
      }).join('') + '</div></div>';
    govde.querySelectorAll('.sc-kart').forEach(function (b) {
      b.addEventListener('click', function () {
        var c = sinifBul(b.dataset.sc);
        if (c.acik) { yaz('dersler-sinifkod', c.id); location.hash = '#/'; if (location.hash === '#/') yonlendir(); }
        else location.hash = '#/siniflar/' + c.id;
      });
    });
  }
  function sinifCipi() {
    var c = seciliSinif(); if (!c) return '';
    return '<a class="sc-cip" href="#/siniflar"><span class="sc-kod">' + esc(c.id) + '</span><span>' + esc(c.gun.tr) + ' · ' + esc(c.hoca) + '<small>Sınıfı değiştir</small></span></a>';
  }

  function anaSayfa() {
    if (!seciliSinif()) { sinifSecimSayfasi(); return; }
    document.title = 'Ahi Evran Camii · Haftalık Dersler';
    ust.className = 'ust bant';
    ust.innerHTML = '<div class="kap"><a class="marka" href="#/">' + AMBLEM + '<span>Ahi Evran Camii<small>Weekendles<span class="tr" lang="tr"> · Hafta sonu dersleri</span></small></span></a></div>';
    var ilk = true;                   // "Bu hafta" rozeti açık olan en yeni haftaya
    var grup = grupSecili(), gl = grupHaftalari(grup);
    var kartlar = gl.slice().reverse().map(function (id) {
      var h = D.haftalar[id];
      if (!h) return '';
      if (kilitli(h)) return kilitKarti(h);
      var yeni = ilk; ilk = false;
      var y = haftaYildizi(h);
      return '<div class="hafta-kart' + (yeni ? ' yeni' : '') + '">' +
        '<div class="hafta-no"><span>Week</span><b>' + esc(h.no) + '</b><small class="tr" lang="tr">' + esc(h.no) + '. hafta</small></div>' +
        '<div class="hafta-bilgi">' + (yeni ? '<span class="rozet">Deze week<span class="tr" lang="tr"> · Bu hafta</span></span>' : '') +
        (kilitBekliyor(h) ? '<span class="rozet kilit-rozet">' + KILIT + 'Leerlingen: op slot<span class="tr" lang="tr"> · Öğrencilere kilitli</span></span>' : '') +
        '<ul>' + h.konular.map(function (k) { return '<li class="renk-' + esc(k.renk) + '"><span class="nokta"></span>' + nl(k.ad) + '<small class="tr" lang="tr">' + tr(k.ad) + '</small></li>'; }).join('') + '</ul>' +
        '<div class="hafta-alt">' + yildizSayac(y.kazanilan, y.toplam) + '<span class="hafta-dugmeler">' +
        (h.odev ? '<a class="yaris-d odev-d" href="#/' + esc(h.id) + '/odev">Huiswerk<small>Ödev ' + odevDurum(h).tamam + '/' + odevDurum(h).toplam + '</small></a>' : '') +
        '<a class="yaris-d" href="#/' + esc(h.id) + '/yaris">Wedstrijd<small>Yarış</small></a>' +
        '<a class="basla" href="#/' + esc(h.id) + '">Open<small>Aç</small></a></span></div></div></div>';
    }).join('');
    govde.innerHTML = '<div class="ana"><h1>Selam! Kies een week<span class="tr" lang="tr"> · Bir hafta seç</span></h1>' +
      '<p class="giris">Lees de verhalen, markeer met de stift, verdien sterren en doe mee met de wedstrijd. <span class="tr" lang="tr">Hikâyeleri oku, kalemle işaretle, yıldız topla ve yarışa katıl.</span></p>' +
      (hatalar.length ? '<div class="hata">' + hatalar.map(esc).join('<br>') + '</div>' : '') +
      sinifCipi() + '<a class="yaris-serit canli-serit" href="#/canli"><span>Live wedstrijd in de les<small class="tr" lang="tr">Derste canlı yarış</small></span><span class="ok" aria-hidden="true">›</span></a>' +
      (D.tecvid ? '<a class="yaris-serit tecvid-serit" href="#/tecvid"><span>Tecvid: alle regels op één plek<small class="tr" lang="tr">Tecvid: bütün kurallar tek yerde</small></span><span class="ok" aria-hidden="true">›</span></a>' : '') +
      elifbaSeridi() + rozetSeridi() + ezberSeridi() + sinifSeridi() +
      grupSecici() +
      (kartlar || '<p class="grup-bos">De lessen voor ' + esc(grup.ad.nl) + ' komen binnenkort. De Koran, de ezberkaart en de tecvid kun je al gebruiken.' +
        '<span class="tr" lang="tr">' + esc(grup.ad.tr) + ' dersleri yakında geliyor. Kur’an, ezber karnesi ve tecvid şimdiden kullanılabilir.</span></p>') +
      '<p class="hoca-link"><a href="#/hocalar">Voor leraren<small class="tr" lang="tr">Hocalar için: siteyi derste kullanmak</small></a></p></div>';
    govde.querySelectorAll('.grup-d').forEach(function (b) {
      b.addEventListener('click', function () { yaz('dersler-grup', b.dataset.g); anaSayfa(); });
    });
  }

  function haftaSayfasi(h, konuId) {
    var konu = h.konular.filter(function (k) { return k.id === konuId; })[0] || h.konular[0];
    acik = { hafta: h.id, konu: konu.id };
    document.title = 'Week ' + h.no + ' · Ahi Evran Camii';
    ust.className = 'ust';
    ust.innerHTML = '<div class="kap"><a class="geri" href="#/">‹ Alle weken<small class="tr" lang="tr">Tüm haftalar</small></a>' +
      '<span class="marka kucuk">Week ' + esc(h.no) + (grupAdi(h) ? ' · ' + esc(grupAdi(h).ad.nl) : '') + '<small class="tr" lang="tr">' + esc(h.no) + '. hafta' + (grupAdi(h) ? ' · ' + esc(grupAdi(h).ad.tr) : '') + '</small></span></div>';
    var sekmeler = h.konular.map(function (k) {
      return '<a class="sekme renk-' + esc(k.renk) + '" href="#/' + esc(h.id) + '/' + esc(k.id) + '"' + (k === konu ? ' aria-current="page"' : '') + '>' +
        nl(k.kisa) + '<small lang="tr">' + tr(k.kisa) + '</small></a>';
    }).join('');
    var bloklar = konu.bloklar.map(function (b, bi) {
      return BLOK[b.tur] ? BLOK[b.tur](b, { bi: bi }) : '';
    }).join('');
    var i = h.konular.indexOf(konu), sonraki = h.konular[i + 1];
    govde.innerHTML = '<nav class="sekmeler" aria-label="Onderwerpen · Konular">' + sekmeler + '</nav>' +
      '<a class="yaris-serit" href="#/' + esc(h.id) + '/yaris"><span>Wedstrijd: wie weet het meeste?<small class="tr" lang="tr">Yarış: en çok kim biliyor?</small></span><span class="ok" aria-hidden="true">›</span></a>' +
      odevSeridi(h) + veliSeridi(h) +
      '<article class="konu renk-' + esc(konu.renk) + '"><header class="konu-bas"><h1>' + nl(konu.ad) + '</h1><p class="tr" lang="tr">' + tr(konu.ad) + '</p></header>' +
      bloklar +
      (sonraki ? '<p class="devam"><a class="dugme" href="#/' + esc(h.id) + '/' + esc(sonraki.id) + '">Volgende: ' + nl(sonraki.kisa) + '<small>Sıradaki: ' + tr(sonraki.kisa) + '</small></a></p>'
               : '<p class="devam"><a class="dugme ana" href="#/' + esc(h.id) + '/yaris">Klaar! Doe de wedstrijd<small>Bitti! Yarışa katıl</small></a></p>') +
      '</article>';
    bloklariKur(konu.bloklar, h.id, konu.id);
    isaretleriUygula(govde);
    kalemGoster(true);
  }

  function bloklariCiz(bloklar) {
    return bloklar.map(function (b, bi) { return BLOK[b.tur] ? BLOK[b.tur](b, { bi: bi }) : ''; }).join('');
  }
  // Sayfadaki oyunları çalıştırır. Yıldızlar "hafta:konu:blok" anahtarıyla saklanır (tecvid için hafta = 'tecvid').
  function bloklariKur(bloklar, haftaId, konuId) {
    kartlariBagla(govde);
    bloklar.forEach(function (b, bi) {
      var yer = { hafta: haftaId, konu: konuId, bi: bi };
      var s = govde.querySelector('[data-sohbet="' + bi + '"]'); if (s) sohbetKur(s, b, yer);
      var q = govde.querySelector('[data-quiz="' + bi + '"]'); if (q) quizKur(q, b, yer);
      var e = govde.querySelector('[data-ezber="' + bi + '"]'); if (e) ezberKur(e, b, yer);
      var si = govde.querySelector('[data-sirala="' + bi + '"]'); if (si) siralaKur(si, b, yer);
      var m = govde.querySelector('[data-medd="' + bi + '"]'); if (m) meddKur(m, b, yer);
      var sp = govde.querySelector('[data-surpriz="' + bi + '"]'); if (sp) surprizKur(sp);
      var ko = govde.querySelector('[data-kalkotur="' + bi + '"]'); if (ko) kalkoturKur(ko, b, yer);
    });
  }

  // =========================================================
  // Tecvid bölümü: bütün kurallar tek yerde (tecvid/kurallar.js)
  // =========================================================
  function ustGeri(geriAdres, geriNl, geriTr, adNl, adTr) {
    ust.className = 'ust';
    ust.innerHTML = '<div class="kap"><a class="geri" href="' + geriAdres + '">‹ ' + geriNl + '<small class="tr" lang="tr">' + geriTr + '</small></a>' +
      '<span class="marka kucuk">' + adNl + '<small class="tr" lang="tr">' + adTr + '</small></span></div>';
  }
  function tecvidKarisikBlok() {
    var gorulen = {}, kelimeler = [], turler = [];
    D.tecvid.kurallar.forEach(function (k) {
      if (kuralKilitli(k)) return;      // haftası henüz açılmadıysa kelimeleri de gelmez
      k.bloklar.forEach(function (b) {
        if (b.tur !== 'medd') return;
        b.kelimeler.forEach(function (w) {
          if (['elif', 'vav', 'ye'].indexOf(w.tur) !== -1 || gorulen[w.yazi]) return;
          gorulen[w.yazi] = 1; kelimeler.push(w);
          if (turler.indexOf(w.tur) === -1) turler.push(w.tur);
        });
      });
    });
    var sira = ['tabii', 'muttasil', 'munfasil', 'lazim', 'ariz', 'lin'];
    turler.sort(function (a, b) { return sira.indexOf(a) - sira.indexOf(b); });
    return { tur: 'medd', baslik: { nl: 'Gemengde herhaling: welke medd?', tr: 'Karışık tekrar: hangi med?' }, secenekler: turler, kelimeler: kelimeler, adet: turler.length * 3 };
  }
  function tecvidAna() {
    var T = D.tecvid;
    document.title = 'Tecvid · Ahi Evran Camii';
    ustGeri('#/', 'Alle weken', 'Tüm haftalar', 'Tecvidregels', 'Tecvid kuralları');
    var karisik = tecvidKarisikBlok();
    var ky = yildizlar['tecvid:karisik:0'] || 0;
    govde.innerHTML = '<div class="tecvid-ana"><h1>Tecvid: alle regels<span class="tr" lang="tr"> · Tecvid: bütün kurallar</span></h1>' +
      '<p class="giris">Alle regels die we in de les leerden, op volgorde. Elke regel heeft uitleg, voorbeelden en een spel. ' +
      '<span class="tr" lang="tr">Derste öğrendiğimiz bütün kurallar, sırasıyla. Her kuralın anlatımı, örnekleri ve oyunu var.</span></p>' +
      '<a class="zor-kart" href="#/tecvid/karisik"><span class="zor-yazi"><b>Gemengde herhaling<small class="tr" lang="tr">Karışık tekrar</small></b>' +
      '<span>' + karisik.adet + ' woorden van alle regels door elkaar. Goed om te oefenen voor een toets.<small class="tr" lang="tr">Bütün kurallardan karışık ' + karisik.adet + ' kelime. Sınavdan önce tekrar için.</small></span></span>' +
      '<span class="tecvid-y">' + yildizCiz(ky) + '</span><span class="ok" aria-hidden="true">›</span></a>' +
      '<ol class="kural-liste">' + T.kurallar.map(function (k, i) {
        var y = haftaYildizi({ id: 'tecvid', konular: [k] }), kilit = kuralKilitli(k);
        var alt = y.toplam ? yildizSayac(y.kazanilan, y.toplam) : '';
        if (kilit) {
          var a = acilisYazi(acilisi(kuralHaftasi(k)));
          kilitGorundu = true;
          alt = '<span class="rozet kilit-rozet">' + KILIT + 'Open vanaf ' + a.kisaNl + '<span class="tr" lang="tr"> · Açılış: ' + a.kisaTr + '</span></span>';
        }
        return '<li><a class="kural-kart' + (kilit ? ' kilitli' : '') + '" href="#/tecvid/' + esc(k.id) + '"><span class="kural-no">' + (i + 1) + '</span>' +
          '<span class="kural-bilgi"><b>' + nl(k.ad) + '</b><small class="tr" lang="tr">' + tr(k.ad) + '</small>' +
          '<span class="kural-alt">' + (k.hafta ? '<span class="rozet">Week ' + esc(k.hafta) + '<span class="tr" lang="tr"> · ' + esc(k.hafta) + '. hafta</span></span>' : '') +
          alt + '</span></span><span class="ok" aria-hidden="true">›</span></a></li>';
      }).join('') + '</ol></div>';
  }
  function tecvidKural(kural) {
    var T = D.tecvid, i = T.kurallar.indexOf(kural), onceki = T.kurallar[i - 1], sonraki = T.kurallar[i + 1];
    acik = { hafta: 'tecvid', konu: kural.id };
    document.title = nl(kural.ad) + ' · Tecvid';
    ustGeri('#/tecvid', 'Alle regels', 'Bütün kurallar', 'Regel ' + (i + 1), (i + 1) + '. kural');
    govde.innerHTML = '<article class="konu renk-kuran"><header class="konu-bas"><h1>' + nl(kural.ad) + '</h1><p class="tr" lang="tr">' + tr(kural.ad) + '</p></header>' +
      bloklariCiz(kural.bloklar) +
      '<nav class="kural-gezinti">' +
      (onceki ? '<a class="dugme" href="#/tecvid/' + esc(onceki.id) + '">‹ ' + nl(onceki.kisa) + '<small>' + tr(onceki.kisa) + '</small></a>' : '<span></span>') +
      (sonraki ? '<a class="dugme ana" href="#/tecvid/' + esc(sonraki.id) + '">' + nl(sonraki.kisa) + ' ›<small>' + tr(sonraki.kisa) + '</small></a>'
               : '<a class="dugme ana" href="#/tecvid/karisik">Gemengde herhaling ›<small>Karışık tekrar</small></a>') +
      '</nav></article>';
    bloklariKur(kural.bloklar, 'tecvid', kural.id);
    isaretleriUygula(govde);
    kalemGoster(true);
  }
  function tecvidKarisik() {
    acik = null;
    document.title = 'Gemengde herhaling · Tecvid';
    ustGeri('#/tecvid', 'Alle regels', 'Bütün kurallar', 'Herhaling', 'Karışık tekrar');
    var b = tecvidKarisikBlok();
    govde.innerHTML = '<article class="konu renk-kuran"><header class="konu-bas"><h1>Gemengde herhaling</h1><p class="tr" lang="tr">Karışık tekrar</p></header>' +
      '<p class="giris">Woorden van alle regels door elkaar. Elke keer andere woorden. <span class="tr" lang="tr">Bütün kurallardan karışık kelimeler. Her seferinde başka kelimeler gelir.</span></p>' +
      BLOK.medd(b, { bi: 0 }) + '</article>';
    bloklariKur([b], 'tecvid', 'karisik');
  }

  function yonlendir() {
    temizlik.forEach(function (f) { f(); });
    temizlik = [];
    kilitGorundu = false;
    kelimeSusur();
    var p = location.hash.split('/');
    var h = D.haftalar[p[1]];
    if (p[1] === 'tecvid' && D.tecvid) {
      var kural = D.tecvid.kurallar.filter(function (k) { return k.id === p[2]; })[0];
      if (kural && kuralKilitli(kural)) { acik = null; kalemGoster(false); kuralKilidi(kural); }
      else if (kural) tecvidKural(kural);
      else { acik = null; kalemGoster(false); if (p[2] === 'karisik') tecvidKarisik(); else tecvidAna(); }
    }
    else if (p[1] === 'siniflar') { acik = null; kalemGoster(false); sinifSecimSayfasi(p[2]); }
    else if (p[1] === 'canli') { acik = null; kalemGoster(false); canliSayfasi(); }
    else if (p[1] === 'rozetler') { acik = null; kalemGoster(false); rozetSayfasi(); }
    else if (p[1] === 'sinif') { acik = null; kalemGoster(false); sinifSayfasi(); }
    else if (p[1] === 'ezber') { acik = null; kalemGoster(false); ezberSayfasi(p[2], p[3]); }
    else if (p[1] === 'elifba') { acik = null; kalemGoster(false); elifbaSayfasi(p[2], p[3]); }
    else if (p[1] === 'hocalar') { acik = null; kalemGoster(false); hocaRehberi(); }
    else if (p[1] === 'surpriz') { acik = null; kalemGoster(false); surprizSayfasi(); }
    else if (!h) { acik = null; kalemGoster(false); anaSayfa(); }
    else if (kilitli(h)) { acik = null; kalemGoster(false); haftaKilidi(h); }
    else if (p[2] === 'yaris') { acik = null; kalemGoster(false); yarisSayfasi(h); }
    else if (p[2] === 'zor') { acik = null; kalemGoster(false); zorSayfasi(h); }
    else if (p[2] === 'odev') { acik = null; kalemGoster(false); odevSayfasi(h); }
    else if (p[2] === 'veli') { acik = null; kalemGoster(false); veliSayfasi(h); }
    else haftaSayfasi(h, p[2]);
    var kap = ust.querySelector('.kap');
    if (kap && window.SES) kap.appendChild(SES.dugme());
    hocaSeridi();
    acilistaYenile();
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', yonlendir);

  window.addEventListener('error', function (e) {
    var f = e.filename || '';
    if (f.indexOf('/haftalar/') !== -1) hatalar.push(f.split('/haftalar/')[1] + ', ' + e.lineno + '. satır: yazım hatası (' + e.message + ')');
    if (f.indexOf('/tecvid/') !== -1) hatalar.push('tecvid/' + f.split('/tecvid/')[1] + ', ' + e.lineno + '. satır: yazım hatası (' + e.message + ')');
  });

  document.addEventListener('DOMContentLoaded', function () {
    Promise.all(D.sira.map(function (id) {
      return new Promise(function (bitti) {
        var s = document.createElement('script');
        s.src = 'haftalar/' + id + '.js';
        s.onload = function () { if (!D.haftalar[id]) hatalar.push('haftalar/' + id + '.js içinde id, dosya adıyla aynı olmalı.'); bitti(); };
        s.onerror = function () { hatalar.push('haftalar/' + id + '.js bulunamadı.'); bitti(); };
        document.head.appendChild(s);
      });
    })).then(function () {
      grupListe().forEach(function (g) { (g.haftalar || []).forEach(function (id) { if (D.haftalar[id]) D.haftalar[id].grup = g.id; }); });
      D.sira.forEach(function (id) {
        var h = D.haftalar[id];
        if (h && h.acilis && isNaN(acilisi(h))) hatalar.push('haftalar/' + id + '.js: acilis yanlış yazılmış, örnek: 2026-11-28T13:00');
        // ortak: { hafta, konular }: başka bir grubun haftasındaki konular (Kur'an ve ezber planı 7–15 yaş için ortak)
        if (h && h.ortak) {
          var o = D.haftalar[h.ortak.hafta];
          if (!o) { hatalar.push('haftalar/' + id + '.js: ortak hafta bulunamadı (' + h.ortak.hafta + ')'); return; }
          (h.ortak.konular || []).forEach(function (kid) {
            var k = o.konular.filter(function (x) { return x.id === kid; })[0];
            if (k && !h.konular.some(function (x) { return x.id === kid; })) h.konular.push(k);
            else if (!k) hatalar.push('haftalar/' + id + '.js: ortak konu bulunamadı (' + kid + ')');
          });
        }
      });
      yonlendir();
      rozetKontrol();               // daha önce kazanılmış ama henüz verilmemiş rozetler
      sinifGonderSonra();           // giriş yapılmışsa bu cihazdaki ilerleme sınıf tablosuna
    });
  });
})();
