/* ============================================================
   Hikmet Çocuk · Hikmet Kids: uygulama

   Herkes için Kur'an öğrenme uygulaması: Elif-Ba, tecvid, ezber, rozetler.
   Hesap yok, sunucu yok: ilerleme sadece bu cihazda saklanır.
   Kur'an sesleri Quran.com'un (Quran Foundation) sunucusundan çalınır.

   Diller: tr, en, nl, de. İlk açılışta seçilir, sonra üstteki dil düğmesiyle değişir.
     İçerik nesneleri { tr, en, nl, de }: yazi(x) seçili dili verir (yoksa en, yoksa tr).
     Arayüz yazıları L(nl, tr, en, de): sıra cami sitesindeki gibi, önce nl sonra tr.

   Adresler:
     #/                ana sayfa
     #/elifba/...      Elif-Ba: harfler, yazma, dinle ve bul, harekeler, hece, cezm
     #/tecvid          tecvid: bütün kurallar · #/tecvid/<id> bir kural · #/tecvid/karisik karışık tekrar
     #/ezber/...       ezber karnesi, bir dua ya da sûre, belge
     #/rozetler        rozetler
     #/hakkinda        hakkında, gizlilik, kaynaklar
     #/dil             dil seçimi

   Bu cihazda saklananlar (hiçbiri dışarı gönderilmez):
     hc-dil     seçilen dil
     hc-yildiz  oyunlardan kazanılan yıldızlar
     hc-isaret  kalemle yapılan renkli işaretler · hc-kalem son kalem rengi
     hc-rozet   rozetler ve onlar için sayılanlar
     hc-ezber   ezber karnesi: "Ezberledim", "Namazda okudum", haftanın tekrarı
     hc-elifba  Elif-Ba ilerlemesi
     hc-ses     ses efektleri açık mı
   ============================================================ */

window.DERS = {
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
  var acik = null;        // açık sayfa (kalem işaretleri için): { hafta, konu }
  var temizlik = [];      // sayfa değişince durdurulacak sayaçlar
  var azHareket = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  // =========================================================
  // Yardımcılar
  // =========================================================
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function karistir(l) {
    var a = l.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function oku(anahtar, yoksa) { try { return JSON.parse(localStorage.getItem(anahtar) || 'null') || yoksa; } catch (e) { return yoksa; } }
  function yaz(anahtar, deger) { try { localStorage.setItem(anahtar, JSON.stringify(deger)); } catch (e) {} }

  // ---------- Dil ----------
  var DILLER = [['tr', 'Türkçe'], ['en', 'English'], ['nl', 'Nederlands'], ['de', 'Deutsch']];
  var DIL = oku('hc-dil', '');
  if (!DILLER.some(function (x) { return x[0] === DIL; })) DIL = '';
  // Arayüz yazısı: L(nl, tr, en, de)
  function L(n, t, e, d) { var m = { nl: n, tr: t, en: e, de: d }; return m[DIL || 'en'] || e || t; }
  // İçerik: { tr, en, nl, de } ya da düz yazı
  function yazi(x) { return typeof x === 'string' ? x : (x && (x[DIL] || x.en || x.tr || x.nl)) || ''; }
  function iki(x, etiket) { etiket = etiket || 'p'; return '<' + etiket + '>' + yazi(x) + '</' + etiket + '>'; }
  function ikiSatir(x) { return yazi(x); }

  // Kaynak gösterimi: İngilizce ve Almancada sûrenin uluslararası adı ve numarası ("Yâsîn 79" -> "Yasin 36:79")
  var SURE_AD = { 'Fâtiha': [1, 'Al-Fatiha'], 'Bakara': [2, 'Al-Baqara'], 'Nisâ': [4, 'An-Nisa'], 'En’âm': [6, 'Al-An‘am'], 'Hûd': [11, 'Hud'],
    'Kehf': [18, 'Al-Kahf'], 'Yâsîn': [36, 'Yasin'], 'Fetih': [48, 'Al-Fath'], 'Zâriyât': [51, 'Adh-Dhariyat'], 'Hâkka': [69, 'Al-Haqqa'],
    'Müzzemmil': [73, 'Al-Muzzammil'], 'Müddessir': [74, 'Al-Muddaththir'], 'Nâziât': [79, 'An-Nazi‘at'], 'Abese': [80, '‘Abasa'],
    'İnfitâr': [82, 'Al-Infitar'], 'Bürûc': [85, 'Al-Buruj'], 'Târık': [86, 'At-Tariq'], 'A’lâ': [87, 'Al-A‘la'], 'Gâşiye': [88, 'Al-Ghashiya'],
    'Duhâ': [93, 'Ad-Duha'], 'İnşirâh': [94, 'Ash-Sharh'], 'Alak': [96, 'Al-‘Alaq'], 'Beyyine': [98, 'Al-Bayyina'], 'Kâfirûn': [109, 'Al-Kafirun'],
    'Nasr': [110, 'An-Nasr'], 'Tebbet': [111, 'Al-Masad'], 'İhlâs': [112, 'Al-Ikhlas'], 'Felak': [113, 'Al-Falaq'], 'Nâs': [114, 'An-Nas'],
    'Fîl': [105, 'Al-Fil'], 'Kureyş': [106, 'Quraysh'], 'Kevser': [108, 'Al-Kawthar'], 'Mâûn': [107, 'Al-Ma‘un'], 'Asr': [103, 'Al-‘Asr'] };
  function kaynakYaz(k) {
    if (!k || DIL === 'tr' || DIL === 'nl') return k || '';
    if (k === 'Ebû Dâvûd, Nesâî') return 'Abu Dawud, an-Nasa’i';
    var m = /^(.+?) (\d+(?:[–-]\d+)?)$/.exec(k), x = m && SURE_AD[m[1]];
    return x ? x[1] + ' ' + x[0] + ':' + m[2] : k;
  }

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
  function ikiI(x) { return '<p>' + kw(yazi(x)) + '</p>'; }

  // ---------- Yıldızlar: sadece bu cihazda saklanır ----------
  var yildizlar = oku('hc-yildiz', {});
  function yildizVer(hafta, anahtar, adet) {
    var k = hafta + ':' + anahtar;
    if ((yildizlar[k] || 0) < adet) { yildizlar[k] = adet; yaz('hc-yildiz', yildizlar); }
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
    return '<span class="yildizlar" aria-label="' + n + ' / ' + (toplam || 3) + ' ' + L('sterren', 'yıldız', 'stars', 'Sterne') + '">' + s + '</span>';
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
          (m.kaynak ? '<p class="kaynak">' + esc(kaynakYaz(m.kaynak)) + '</p>' : '') + '</div></li>';
      }).join('') + '</ul></section>';
  };

  function anlamKutu(an) {
    return '<div class="anlam-kutu"><h4>' + ikiSatir(an.baslik) + '</h4><ul>' +
      an.eslesmeler.map(function (e) { return '<li><b>' + yazi(e[0]) + '</b> = ' + yazi(e[1]) + '</li>'; }).join('') +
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
      ekle((a.ters ? '<b class="etiket">' + L('Plottwist!', 'Ters köşe!', 'Plot twist!', 'Überraschung!') + '</b>' : '') + ikiI(a) +
        (a.kaynak ? '<p class="kaynak">' + esc(kaynakYaz(a.kaynak)) + '</p>' : ''), a.ters ? 'ters' : a.ders ? 'ders' : '');
      if (!a.cevaplar) { devam(); return; }
      alt.innerHTML = '<p class="sayac">' + L('Wat denk jij?', 'Sen ne dersin?', 'What do you think?', 'Was meinst du?') + '</p><div class="cevaplar">' +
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
        alt.innerHTML = (b.anlam ? anlamKutu(b.anlam) : '') + '<button type="button" class="dugme bastan">' + L('Opnieuw lezen', 'Baştan oku', 'Read again', 'Noch einmal lesen') + '</button>';
        if (yer) rozetOlay('sohbet', yer.hafta + ':' + yer.konu + ':' + yer.bi);
        alt.querySelector('.bastan').addEventListener('click', function () { basla(); kok.scrollIntoView({ block: 'start', behavior: azHareket ? 'auto' : 'smooth' }); odak(); });
        return;
      }
      alt.innerHTML = '<button type="button" class="dugme ana">' + (b.adimlar[i].ters ? L('En toen?', 'Peki sonra?', 'And then?', 'Und dann?') : L('Verder', 'Devam', 'Next', 'Weiter')) + '</button>';
      alt.querySelector('button').addEventListener('click', function () { adim(); gorunsun(); odak(); });
    }
    function basla() { balonlar.innerHTML = ''; i = 0; adim(); }
    basla();
  }

  BLOK.kartlar = function (b) {
    return '<section class="blok"><h3>' + ikiSatir(b.baslik || { nl: 'Draai de kaartjes om', tr: 'Kartları çevir', en: 'Flip the cards', de: 'Dreh die Karten um' }) + '</h3>' +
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
    return '<section class="blok oyun" data-quiz="' + yer.bi + '"><h3>' + ikiSatir(b.baslik || { nl: 'Mini-quiz', tr: 'Mini quiz', en: 'Mini quiz', de: 'Mini-Quiz' }) + '</h3><div class="oyun-ic"></div></section>';
  };
  // Soruda alıntılanan âyet ya da kelime: Latin okunuş değil, Arapçası gösterilir (soru.ar)
  function soruAr(ar) { return ar ? '<p class="ar soru-ar" lang="ar">' + esc(ar) + '</p>' : ''; }
  // Seçenek Arapça bir kelime olabilir: { ar: '...' }
  function secenekYazi(x) { return x && x.ar ? '<span class="ar secenek-ar" lang="ar">' + esc(x.ar) + '</span>' : ikiSatir(x); }
  // Havuzdan her seferinde "goster" kadar soru gelir (varsayılan 6). Cevaplanan soruya "Geri" ile dönülür:
  // seçilen cevap ve açıklama görünür ama değiştirilemez (yıldızlar adil kalsın).
  var QUIZ_ADET = 6;
  function quizKur(kok, b, yer) {
    var ic = kok.querySelector('.oyun-ic'), sorular, cevaplar;
    function goster(i) {
      var s = sorular[i], c = cevaplar[i], cevapli = c !== undefined, son = i + 1 === sorular.length;
      ic.innerHTML = '<p class="sayac">' + L('Vraag', 'Soru', 'Question', 'Frage') + ' ' + (i + 1) + ' / ' + sorular.length + '</p>' +
        '<div class="soru">' + soruAr(s.ar) + iki(s.soru) + '</div><div class="secenekler">' +
        s.karisik.map(function (x, j) {
          var sinif = !cevapli ? '' : x.dogru ? ' dogru' : j === c ? ' yanlis' : '';
          return '<button type="button" class="secenek' + sinif + '" data-j="' + j + '" data-d="' + (x.dogru ? 1 : 0) + '"' + (cevapli ? ' disabled' : '') + '>' + secenekYazi(x.x) + '</button>';
        }).join('') + '</div>' +
        '<div class="sonuc" role="status">' + (cevapli ? '<div class="geri-bildirim ' + (s.karisik[c].dogru ? 'dogru' : 'yanlis') + '"><b>' + (s.karisik[c].dogru ? L('Goed!', 'Doğru!', 'Correct!', 'Richtig!') : L('Bijna!', 'Neredeyse!', 'Almost!', 'Fast!')) + '</b>' +
          (s.aciklama ? iki(s.aciklama) : '') + '</div>' : '') + '</div>' +
        '<div class="quiz-gezinti">' + (i > 0 ? '<button type="button" class="dugme quiz-geri">‹ ' + L('Terug', 'Geri', 'Back', 'Zurück') + '</button>' : '') +
        (cevapli ? '<button type="button" class="dugme ana sonraki">' + (son ? L('Uitslag', 'Sonuç', 'Result', 'Ergebnis') : L('Volgende', 'Sonraki', 'Next', 'Weiter') + ' ›') + '</button>' : '') + '</div>';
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
        '<p>' + (y === 3 ? L('Alles goed!', 'Hepsi doğru!', 'All correct!', 'Alles richtig!') : y >= 1 ? L('Goed bezig!', 'Güzel gidiyorsun!', 'Good job!', 'Gut gemacht!') : L('Lees het nog eens en probeer opnieuw.', 'Bir daha oku ve tekrar dene.', 'Read it again and try once more.', 'Lies es noch einmal und versuch es wieder.')) + '</p>' +
        '<div class="quiz-gezinti"><button type="button" class="dugme quiz-geri">‹ ' + L('Antwoorden bekijken', 'Cevaplara bak', 'See the answers', 'Antworten ansehen') + '</button>' +
        '<button type="button" class="dugme ana tekrar">' + L('Opnieuw', 'Tekrar', 'Again', 'Nochmal') + '</button></div></div>';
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
    return '<section class="blok ezber"><h3>' + ikiSatir(b.baslik) + '</h3>' + yardimciCiz() +
      '<ol class="ayetler">' + b.ayetler.map(function (a) {
        return '<li><p class="ar ayet" lang="ar">' + kw(a.ar) + '</p>' + ayetSesi(a) + ikiI(a) + '</li>';
      }).join('') + '</ol></section>' +
      '<section class="blok oyun" data-ezber="' + yer.bi + '"><h3>' + L('Zet de âyets in de goede volgorde', 'Âyetleri doğru sıraya diz', 'Put the verses in the right order', 'Bring die Verse in die richtige Reihenfolge') + '</h3><div class="oyun-ic"></div></section>';
  };
  function ezberKur(kok, b, yer) {
    var ic = kok.querySelector('.oyun-ic'), sira, hata;
    function basla() {
      sira = 0; hata = 0;
      var karisik = karistir(b.ayetler.map(function (a, i) { return { a: a, i: i }; }));
      ic.innerHTML = '<p class="sayac">' + L('Tik op de âyet die nu komt.', 'Sıradaki âyete dokun.', 'Tap the verse that comes next.', 'Tippe auf den nächsten Vers.') + '</p>' +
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
        (hata === 0 ? L('Zonder fout!', 'Hatasız!', 'No mistakes!', 'Fehlerfrei!') : hata + ' ' + L('keer mis.', 'yanlış.', 'mistakes.', 'Fehler.')) +
        '</p><button type="button" class="dugme ana tekrar">' + L('Opnieuw', 'Tekrar', 'Again', 'Nochmal') + '</button></div>';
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
      ic.innerHTML = '<p class="sayac">' + L('Tik op de stap die nu komt.', 'Sıradaki adıma dokun.', 'Tap the step that comes next.', 'Tippe auf den nächsten Schritt.') + '</p>' +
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
        (hata === 0 ? L('Zonder fout!', 'Hatasız!', 'No mistakes!', 'Fehlerfrei!') : hata + ' ' + L('keer mis.', 'yanlış.', 'mistakes.', 'Fehler.')) +
        '</p><button type="button" class="dugme ana tekrar">' + L('Opnieuw', 'Tekrar', 'Again', 'Nochmal') + '</button></div>';
      ic.querySelector('.tekrar').addEventListener('click', basla);
    }
    basla();
  }

  // ---------- Medd oyunu ----------
  var MEDD = {
    elif: { ad: { tr: 'Elif', nl: 'Elif', en: 'Alif', de: 'Alif' },
      ipucu: { nl: 'Na üstün', tr: 'Üstünden sonra', en: 'After fatha', de: 'Nach Fatha' },
      neden: { nl: 'De letter ervoor heeft een üstün: de elif maakt een lange “â”. Medd-i Tabiî, 2 tellen.', tr: 'Önceki harf üstünlü: elif uzun bir “â” sesi verir. Medd-i Tabiî, 2 hareke.',
        en: 'The letter before it has a fatha: the alif makes a long “aa”. Natural madd (madd tabi‘i), 2 counts.', de: 'Der Buchstabe davor hat ein Fatha: das Alif macht ein langes „aa“. Natürliches Madd (Madd Tabi‘i), 2 Zählzeiten.' } },
    vav: { ad: { tr: 'Vav', nl: 'Vav', en: 'Waw', de: 'Waw' },
      ipucu: { nl: 'Na ötre', tr: 'Ötreden sonra', en: 'After damma', de: 'Nach Damma' },
      neden: { nl: 'De letter ervoor heeft een ötre: de vav maakt een lange “û”. Medd-i Tabiî, 2 tellen.', tr: 'Önceki harf ötreli: vav uzun bir “û” sesi verir. Medd-i Tabiî, 2 hareke.',
        en: 'The letter before it has a damma: the waw makes a long “oo”. Natural madd (madd tabi‘i), 2 counts.', de: 'Der Buchstabe davor hat ein Damma: das Waw macht ein langes „uu“. Natürliches Madd (Madd Tabi‘i), 2 Zählzeiten.' } },
    ye: { ad: { tr: 'Ye', nl: 'Ye', en: 'Ya', de: 'Ya' },
      ipucu: { nl: 'Na esre', tr: 'Esreden sonra', en: 'After kasra', de: 'Nach Kasra' },
      neden: { nl: 'De letter ervoor heeft een esre: de ye maakt een lange “î”. Medd-i Tabiî, 2 tellen.', tr: 'Önceki harf esreli: ye uzun bir “î” sesi verir. Medd-i Tabiî, 2 hareke.',
        en: 'The letter before it has a kasra: the ya makes a long “ee”. Natural madd (madd tabi‘i), 2 counts.', de: 'Der Buchstabe davor hat ein Kasra: das Ya macht ein langes „ii“. Natürliches Madd (Madd Tabi‘i), 2 Zählzeiten.' } },
    tabii: { ad: { tr: 'Tabiî', nl: 'Tabiî', en: 'Tabi‘i', de: 'Tabi‘i' },
      ipucu: { nl: 'Geen hemze', tr: 'Hemze yok', en: 'No hamza', de: 'Kein Hamza' },
      neden: { nl: 'Na de med-letter komt geen hemze: Medd-i Tabiî, 2 tellen.', tr: 'Med harfinden sonra hemze yok: Medd-i Tabiî, 2 hareke.',
        en: 'No hamza comes after the madd letter: natural madd (madd tabi‘i), 2 counts.', de: 'Nach dem Madd-Buchstaben kommt kein Hamza: natürliches Madd (Madd Tabi‘i), 2 Zählzeiten.' } },
    muttasil: { ad: { tr: 'Muttasıl', nl: 'Muttasıl', en: 'Muttasil', de: 'Muttasil' },
      ipucu: { nl: 'Eén hokje', tr: 'Tek kutu', en: 'One box', de: 'Ein Kästchen' },
      neden: { nl: 'Med-letter en hemze in hetzelfde woord: Muttasıl, 4 tellen.', tr: 'Med harfi ile hemze aynı kelimede: Muttasıl, 4 hareke.',
        en: 'The madd letter and the hamza are in the same word: madd muttasil, 4 counts.', de: 'Madd-Buchstabe und Hamza stehen im selben Wort: Madd Muttasil, 4 Zählzeiten.' } },
    munfasil: { ad: { tr: 'Munfasıl', nl: 'Munfasıl', en: 'Munfasil', de: 'Munfasil' },
      ipucu: { nl: 'Twee hokjes', tr: 'İki kutu', en: 'Two boxes', de: 'Zwei Kästchen' },
      neden: { nl: 'Med-letter aan het einde, hemze in het volgende woord: Munfasıl, 4 tellen.', tr: 'Med harfi kelime sonunda, hemze sonraki kelimede: Munfasıl, 4 hareke.',
        en: 'The madd letter is at the end of a word and the hamza is in the next word: madd munfasil, 4 counts.', de: 'Der Madd-Buchstabe steht am Wortende, das Hamza im nächsten Wort: Madd Munfasil, 4 Zählzeiten.' }, kopru: true },
    ariz: { ad: { tr: 'Ârız', nl: 'Ârız', en: '‘Arid', de: '‘Arid' },
      ipucu: { nl: 'Stoppen aan het eind', tr: 'Durakta (vakıf)', en: 'Stopping at the end', de: 'Anhalten am Ende' },
      neden: { nl: 'Na de med-letter komt de laatste letter. Stop je daar, dan wordt die letter sakin: Medd-i ‘Ârız. Je mag 2, 4 of 6 tellen rekken; hier rekken we 4. Lees je door zonder te stoppen, dan is het een gewone Tabiî.', tr: 'Med harfinden sonra son harf gelir. Orada durunca o harf sakin olur: Medd-i Ârız. 2, 4 ya da 6 hareke uzatılabilir; burada 4 hareke uzatıyoruz. Durmadan devam edersen normal tabiî med gibi okunur.',
        en: 'After the madd letter comes the last letter. If you stop there, that letter gets a sukun: madd ‘arid. You may stretch 2, 4 or 6 counts; here we stretch 4. If you read on without stopping, it is a normal natural madd.', de: 'Nach dem Madd-Buchstaben kommt der letzte Buchstabe. Hältst du dort an, bekommt er ein Sukun: Madd ‘Arid. Du darfst 2, 4 oder 6 Zählzeiten dehnen; hier dehnen wir 4. Liest du ohne Anhalten weiter, ist es ein normales natürliches Madd.' } },
    lazim: { ad: { tr: 'Lâzım', nl: 'Lâzım', en: 'Lazim', de: 'Lazim' },
      ipucu: { nl: 'Şedde of sukûn', tr: 'Şedde ya da sükûn', en: 'Shadda or sukun', de: 'Schadda oder Sukun' },
      neden: { nl: 'Na de med-letter komt een şedde of sukûn: Lâzım, 6 tellen.', tr: 'Med harfinden sonra şedde ya da sükûn: Lâzım, 6 hareke.',
        en: 'After the madd letter comes a shadda or a sukun: madd lazim, 6 counts.', de: 'Nach dem Madd-Buchstaben kommt ein Schadda oder ein Sukun: Madd Lazim, 6 Zählzeiten.' } },
    lin: { ad: { tr: 'Lîn', nl: 'Lîn', en: 'Leen', de: 'Lin' },
      ipucu: { nl: 'Zachte letter + stop', tr: 'Lîn harfi + durak', en: 'Soft letter + stop', de: 'Weicher Buchstabe + Halt' },
      neden: { nl: 'Een sakin vav of ye na een üstün is een zachte letter (lîn). Stop je op de letter erna, dan wordt die sakin: Medd-i Lîn. Je mag 2, 4 of 6 tellen rekken. Lees je door zonder te stoppen, dan rek je niet.', tr: 'Üstünden sonra gelen sakin vav ya da ye lîn harfidir. Ondan sonraki harfte durunca o harf sakin olur: Medd-i Lîn. 2, 4 ya da 6 hareke uzatılabilir. Durmadan devam edersen uzatılmaz.',
        en: 'A waw or ya with sukun after a fatha is a soft letter (leen). If you stop on the letter after it, that letter gets a sukun: madd leen. You may stretch 2, 4 or 6 counts. If you read on without stopping, you do not stretch.', de: 'Ein Waw oder Ya mit Sukun nach einem Fatha ist ein weicher Buchstabe (Lin). Hältst du beim Buchstaben danach an, bekommt er ein Sukun: Madd Lin. Du darfst 2, 4 oder 6 Zählzeiten dehnen. Liest du ohne Anhalten weiter, wird nicht gedehnt.' } },
  };
  function meddDugmeleri(secenekler) {
    return '<div class="secenekler uc">' + secenekler.map(function (t) {
      return '<button type="button" class="secenek" data-t="' + t + '">' + yazi(MEDD[t].ad) + '<small>' + yazi(MEDD[t].ipucu) + '</small></button>';
    }).join('') + '</div>';
  }
  function meddAciklama(k) {
    return iki(MEDD[k.tur].neden) + '<p class="anlam">' + L('Betekenis', 'Anlamı', 'Meaning', 'Bedeutung') + ': ' + esc(yazi(k)) + '</p>';
  }
  BLOK.medd = function (b, yer) {
    return '<section class="blok oyun" data-medd="' + yer.bi + '"><h3>' + ikiSatir(b.baslik) + '</h3><div class="oyun-ic"></div></section>';
  };
  function meddKur(kok, b, yer) {
    var ic = kok.querySelector('.oyun-ic'), liste, sira, dogru;
    function soru() {
      var k = liste[sira], ses = sesAdi(k.yazi);     // ses varsa kelimeye dokununca okunur (Quran.com kelime kaydı ya da Husarî)
      ic.innerHTML = '<p class="sayac">' + L('Woord', 'Kelime', 'Word', 'Wort') + ' ' + (sira + 1) + ' / ' + liste.length + '</p>' +
        '<div class="medd-kelime">' + (ses ? '<button type="button" class="kelime-yer kelime-ses" data-ses="' + esc(ses) + '" aria-label="' + esc(k.okunus || '') + ' · ' + L('Luister', 'Dinle', 'Listen', 'Anhören') + '">' : '<div class="kelime-yer">') +
          kelimeCiz(k.yazi, 'med') + (ses ? '</button>' : '</div>') +
          '<p class="kaynak">' + esc(kaynakYaz(k.kaynak)) + (ses ? ' <span class="kelime-ses-ipucu" aria-hidden="true">' + DINLE_SVG + '</span>' : '') + '</p></div>' +
        meddDugmeleri(b.secenekler) + '<div class="sonuc" role="status"></div>';
      ic.querySelectorAll('.secenek').forEach(function (d) {
        d.addEventListener('click', function () {
          var iyi = d.dataset.t === k.tur;
          if (iyi) dogru++;
          if (window.SES) SES.cal(iyi ? 'dogru' : 'yanlis');
          ic.querySelectorAll('.secenek').forEach(function (x) { x.disabled = true; if (x.dataset.t === k.tur) x.classList.add('dogru'); else if (x === d) x.classList.add('yanlis'); });
          ic.querySelector('.kelime-yer').innerHTML = kelimeCiz(k.yazi, true, MEDD[k.tur].kopru);
          ic.querySelector('.sonuc').innerHTML = '<div class="geri-bildirim ' + (iyi ? 'dogru' : 'yanlis') + '"><b>' + (iyi ? L('Goed!', 'Doğru!', 'Correct!', 'Richtig!') : L('Bijna!', 'Neredeyse!', 'Almost!', 'Fast!')) + '</b>' +
            meddAciklama(k) + dinleDugmesi(k.yazi) + '</div>' +
            '<button type="button" class="dugme ana sonraki">' + (sira + 1 < liste.length ? L('Volgende', 'Sonraki', 'Next', 'Weiter') : L('Uitslag', 'Sonuç', 'Result', 'Ergebnis')) + '</button>';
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
        '<button type="button" class="dugme ana tekrar">' + L('Opnieuw', 'Tekrar', 'Again', 'Nochmal') + '</button></div>';
      ic.querySelector('.tekrar').addEventListener('click', basla);
    }
    function basla() { liste = b.adet ? dengeliSec(b.kelimeler, b.adet, 'tur') : karistir(b.kelimeler); sira = 0; dogru = 0; soru(); }
    basla();
  }

  // Listeden her gruptan eşit sayıda rastgele öğe seçer (karışık tekrar: her med türünden eşit).
  function dengeliSec(havuz, adet, alan) {
    var gruplar = {}, adlar = [], l = [], i = 0;
    karistir(havuz).forEach(function (z) { var a = z[alan]; if (!gruplar[a]) { gruplar[a] = []; adlar.push(a); } gruplar[a].push(z); });
    adet = Math.min(adet, havuz.length);
    while (l.length < adet) { var g = gruplar[adlar[i++ % adlar.length]]; if (g.length) l.push(g.shift()); }
    return karistir(l);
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
  var KURAN_SES = { wbw: 'https://audio.qurancdn.com/wbw/', husari: 'https://download.quranicaudio.com/qdc/khalil_al_husary/muallim/' };
  function uc(n) { return ('00' + n).slice(-3); }
  function sesAdresi(ad) {
    var i = ad.indexOf('/'), tur = i === -1 ? 'kelime' : ad.slice(0, i), id = ad.slice(i + 1);
    if (tur !== 'kelime' && tur !== 'ayet') return { ad: ad, src: 'ses/' + ad + '.mp3' };
    // Âyetler sadece SES_KAYNAK'taki sûre kaydı parçalarından çalınır (Quran.com); listede olmayan âyetin düğmesi çıkmaz.
    var k = (window.SES_KAYNAK || {})[tur === 'ayet' ? 'ayet/' + id : id], p = id.split('-');
    if (k) return { ad: tur + '/' + id, src: KURAN_SES.husari + k[0] + '.mp3', parca: k.length > 3 ? [[k[1], k[2]], [k[3], k[4]]] : [[k[1], k[2]]] };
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
    a.addEventListener('playing', function () {
      birak();
      izle = setInterval(function () {
        if (a.currentTime < s.parca[i][1] - 0.01) return;
        birak(); asilDur();
        if (i + 1 < s.parca.length) {
          i++;
          ara = setTimeout(function () { try { a.currentTime = s.parca[i][0]; } catch (e) {} var p = a.play(); if (p && p.catch) p.catch(function () {}); }, 700);
        } else { i = 0; a.dispatchEvent(new Event('ended')); }
      }, 25);
    });
    return a;
  }
  function sesAdi(yazi) { return window.KELIME_SES && window.KELIME_SES[yazi]; }
  function dinleDugmesi(yazi, sinif) { return sesDugmesi(sesAdi(yazi), sinif); }
  function sesDugmesi(a, sinif) {
    return a ? '<button type="button" class="dinle' + (sinif ? ' ' + sinif : '') + '" data-ses="' + esc(a) + '" aria-label="' + L('Luister', 'Dinle', 'Listen', 'Anhören') + '">' + DINLE_SVG + '<span>' + L('Luister', 'Dinle', 'Listen', 'Anhören') + '</span></button>' : '';
  }
  // Âyetin "Dinle" ve "Tekrar" düğmeleri. Tekrar: âyet durmadan baştan çalar, düğmede kaç kez çaldığı yazar;
  // düğmeye yine dokununca, başka bir ses başlayınca ya da sayfa değişince durur.
  function ayetSesi(a) {
    if (!a.ses || !(window.SES_KAYNAK || {})['ayet/' + a.ses]) return '';
    return '<span class="ayet-ses">' + sesDugmesi('ayet/' + a.ses, 'ayet-dinle') +
      '<button type="button" class="dinle tekrarla" data-ses="ayet/' + esc(a.ses) + '" aria-pressed="false" aria-label="' + L('Herhalen', 'Tekrar et', 'Repeat', 'Wiederholen') + '">' + TEKRAR_SVG +
      '<span>' + L('Herhaal', 'Tekrar', 'Repeat', 'Wiederholen') + '</span><b class="kac" aria-hidden="true"></b></button></span>';
  }
  function kelimeSusur() {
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
      if (dugme) { dugme.classList.add('caliyor'); if (tekrar) dugme.setAttribute('aria-pressed', 'true'); }
      var cal = function () {
        kac++;
        if (tekrar && dugme) { var k = dugme.querySelector('.kac'); if (k) k.textContent = kac + '×'; }
        a.basaSar();
        var p = a.play(); if (p && p.catch) p.catch(function () { if (kelimeSesi === a) kelimeSusur(); });
      };
      a.addEventListener('ended', function () {
        if (kelimeSesi !== a) return;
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
  BLOK.ornekler = function (b) {
    return '<section class="blok ornekler"><h3>' + ikiSatir(b.baslik || { nl: 'Voorbeelden', tr: 'Örnekler', en: 'Examples', de: 'Beispiele' }) + '</h3>' +
      '<p class="renk-anahtar">' + L('<span class="med">blauw</span> med-letter · <span class="hemze">rood</span> hemze · <span class="sukun">paars</span> sukûn of şedde',
        '<span class="med">mavi</span> med harfi · <span class="hemze">kırmızı</span> hemze · <span class="sukun">mor</span> sükûn ya da şedde',
        '<span class="med">blue</span> madd letter · <span class="hemze">red</span> hamza · <span class="sukun">purple</span> sukun or shadda',
        '<span class="med">blau</span> Madd-Buchstabe · <span class="hemze">rot</span> Hamza · <span class="sukun">lila</span> Sukun oder Schadda') + '</p>' +
      '<div class="ornek-liste">' + b.kelimeler.map(function (k) {
        return '<div class="ornek">' + kelimeCiz(k.yazi, true, MEDD[k.tur] && MEDD[k.tur].kopru) +
          '<p>' + esc(yazi(k)) + '</p>' +
          '<p class="kaynak">' + esc(kaynakYaz(k.kaynak)) + '</p>' + dinleDugmesi(k.yazi) + '</div>';
      }).join('') + '</div></section>';
  };

  // =========================================================
  // İşaret kalemi
  // Kalem açıkken: kelimeye dokun ya da parmağını cümlenin üstünden
  // yana doğru kaydır. Aşağı yukarı kaydırma sayfayı kaydırır.
  // İşaretler konu konu bu cihazda saklanır.
  // =========================================================
  var KALEM_RENKLERI = [L('Geel', 'Sarı', 'Yellow', 'Gelb'), L('Groen', 'Yeşil', 'Green', 'Grün'), L('Roze', 'Pembe', 'Pink', 'Rosa'), L('Blauw', 'Mavi', 'Blue', 'Blau')];
  var isaretler = oku('hc-isaret', {});
  var kalem = { acik: false, renk: 1 };   // renk 0 = silgi
  (function () { var r = Number(oku('hc-kalem', 1)); if (r >= 1 && r <= 4) kalem.renk = r; })();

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
    yaz('hc-isaret', isaretler);
    rozetKontrol();
    // Aynı cümle sayfada iki kez varsa (baştan okunan sohbet gibi) ikisi de aynı görünsün
    govde.querySelectorAll('.ik[data-ik="' + el.dataset.ik + '"]').forEach(function (es) {
      if (es === el) return;
      for (var n = 0; n < es.children.length; n++) boya(es.children[n], Number(d.charAt(n)) || 0);
    });
  }

  var KALEM_SVG = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M14.5 3.5l6 6-9 9H5.5v-6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path class="iz" d="M4 21.5h10" fill="none" stroke-width="3" stroke-linecap="round"/></svg>';
  function kalemCiz() {
    kalemKutu.innerHTML = '<button type="button" class="kalem-ac" aria-expanded="false">' + KALEM_SVG + '<span>' + L('Stift', 'Kalem', 'Marker', 'Stift') + '</span></button>' +
      '<div class="kalem-cubuk" hidden><div class="kap">' +
      '<div class="kalem-ust"><p class="kalem-ipucu">' + L('Tik op een woord of veeg over de zin.', 'Kelimeye dokun ya da cümlenin üstünden kaydır.', 'Tap a word or swipe over the sentence.', 'Tippe auf ein Wort oder wische über den Satz.') + '</p>' +
      '<button type="button" class="arac kalem-kapat">' + L('Klaar', 'Bitti', 'Done', 'Fertig') + '</button></div>' +
      '<div class="kalem-dugmeler" role="toolbar" aria-label="' + L('Markeerstift', 'İşaret kalemi', 'Highlighter', 'Textmarker') + '">' +
      KALEM_RENKLERI.map(function (ad, i) { return '<button type="button" class="renk m' + (i + 1) + '" data-r="' + (i + 1) + '" aria-label="' + ad + '" aria-pressed="false"></button>'; }).join('') +
      '<button type="button" class="arac silgi" data-r="0" aria-pressed="false">' + L('Gum', 'Silgi', 'Eraser', 'Radierer') + '</button>' +
      '<button type="button" class="arac temizle">' + L('Wis alles', 'Hepsini sil', 'Clear all', 'Alles löschen') + '</button>' +
      '</div></div></div>';
    kalemKutu.querySelector('.kalem-ac').addEventListener('click', function () { kalemAc(true); });
    kalemKutu.querySelector('.kalem-kapat').addEventListener('click', function () { kalemAc(false); });
    kalemKutu.querySelectorAll('[data-r]').forEach(function (d) {
      d.addEventListener('click', function () {
        kalem.renk = Number(d.dataset.r);
        if (kalem.renk) yaz('hc-kalem', kalem.renk);
        kalemGuncelle();
      });
    });
    var temizle = kalemKutu.querySelector('.temizle'), eminMi = null;
    temizle.addEventListener('click', function () {
      if (!eminMi) {   // yanlışlıkla silinmesin diye iki dokunuş
        temizle.innerHTML = L('Zeker?', 'Emin misin?', 'Sure?', 'Sicher?');
        temizle.classList.add('emin');
        eminMi = setTimeout(sifirla, 3000);
        return;
      }
      delete isaretler[sayfaAnahtari()];
      yaz('hc-isaret', isaretler);
      govde.querySelectorAll('.kw').forEach(function (w) { boya(w, 0); });
      sifirla();
    });
    function sifirla() { clearTimeout(eminMi); eminMi = null; temizle.innerHTML = L('Wis alles', 'Hepsini sil', 'Clear all', 'Alles löschen'); temizle.classList.remove('emin'); }
    kalemGuncelle();
  }
  function kalemGuncelle() {
    kalemKutu.querySelectorAll('[data-r]').forEach(function (d) { d.setAttribute('aria-pressed', String(Number(d.dataset.r) === kalem.renk)); });
    kalemKutu.setAttribute('data-renk', kalem.renk);
  }
  function kalemAc(ac) {
    kalem.acik = ac;
    if (ac && !kalem.renk) kalem.renk = Number(oku('hc-kalem', 1)) || 1;   // silgide kalmasın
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
  // Rozetler: haftalar boyunca oyunlardan, hikâyelerden ve yarışlardan kazanılır.
  // Sadece bu cihazda saklanır (dersler-rozet); hiçbir yere gönderilmez.
  //   k        kazanılan rozetler: { id: zaman }
  //   sohbet   sonuna kadar okunan hikâyeler: { "hafta:konu:blok": 1 }
  //   zor      zor yarış: { oyun, enIyi (doğru sayısı) }
  //   canli    canlı yarış: { oyun, enIyiYer }
  //   haftalar oyun oynanan takvim haftaları: { "2026-47": 1 }
  // =========================================================
  var rozet = oku('hc-rozet', {});
  ['k', 'sohbet', 'haftalar'].forEach(function (a) { if (!rozet[a] || typeof rozet[a] !== 'object') rozet[a] = {}; });
  // Ezber karnesi (bu cihazda): ez = Ezberledim, namaz = Namazda okudum, tekrar = { takvim haftası: ezber }
  var ezberYerel = oku('hc-ezber', {});
  if (!ezberYerel || typeof ezberYerel !== 'object') ezberYerel = {};
  ['ez', 'namaz', 'tekrar'].forEach(function (a) { if (!ezberYerel[a] || typeof ezberYerel[a] !== 'object') ezberYerel[a] = {}; });
  var elifba = oku('hc-elifba', {});
  if (!elifba || typeof elifba !== 'object') elifba = {};
  ['yaz', 'dinle'].forEach(function (a) { if (!elifba[a] || typeof elifba[a] !== 'object') elifba[a] = {}; });
  var ROZET_RENK = { ogrenme: 'var(--ibadet)', tecvid: 'var(--kuran)', yaris: 'var(--siyer)', devam: 'var(--ezber)', hafiz: '#0e8f86', elifba: '#e8590c', bronz: '#b9733a', gumus: '#8b98aa', altin: '#e2a500' };
  var ROZET_GRUP = [
    { id: 'ogrenme', ad: { nl: 'Leren', tr: 'Öğrenme', en: 'Learning', de: 'Lernen' } },
    { id: 'elifba', ad: { nl: 'Elif-Ba', tr: 'Elif-Ba', en: 'Alphabet', de: 'Alphabet' } },
    { id: 'tecvid', ad: { nl: 'Tecvid', tr: 'Tecvid', en: 'Tajweed', de: 'Tadschwid' } },
    { id: 'hafiz', ad: { nl: 'Uit het hoofd', tr: 'Ezber', en: 'Memorising', de: 'Auswendig' } },
    { id: 'devam', ad: { nl: 'Volhouden', tr: 'Devamlılık', en: 'Keep going', de: 'Dranbleiben' } },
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
  function bloklarHepsi() {             // tecvid kurallarının oyun blokları
    var l = [];
    if (D.tecvid) D.tecvid.kurallar.forEach(function (k) {
      k.bloklar.forEach(function (b, bi) { l.push({ a: 'tecvid:' + k.id + ':' + bi, tur: b.tur }); });
    });
    return l;
  }
  function tamYildizVar(tur) { return bloklarHepsi().some(function (x) { return x.tur === tur && (yildizlar[x.a] || 0) >= 3; }); }
  function toplamYildiz() { return Object.keys(yildizlar).reduce(function (t, k) { return t + (Number(yildizlar[k]) || 0); }, 0); }
  function tecvidTam() {                // { tam: tamamlanan kural sayısı, hepsi: yıldızlı kural sayısı }
    var tam = 0, hepsi = 0;
    if (D.tecvid) D.tecvid.kurallar.forEach(function (k) {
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
  function ezberSay(l) { return l.filter(function (id) { return ezberYerel.ez[id]; }).length; }
  var BRONZ = { nl: 'brons', tr: 'bronz', en: 'bronze', de: 'Bronze' }, GUMUS = { nl: 'zilver', tr: 'gümüş', en: 'silver', de: 'Silber' }, ALTIN = { nl: 'goud', tr: 'altın', en: 'gold', de: 'Gold' };
  // ilerleme: [şimdiki, hedef]
  var ROZETLER = [
    { id: 'ilk-adim', grup: 'ogrenme', simge: 'filiz', ad: { nl: 'Eerste stap', tr: 'İlk adım', en: 'First step', de: 'Erster Schritt' },
      nasil: { nl: 'Verdien je eerste ster in een spel.', tr: 'Bir oyunda ilk yıldızını kazan.', en: 'Earn your first star in a game.', de: 'Verdiene deinen ersten Stern in einem Spiel.' },
      kosul: function () { return toplamYildiz() > 0; } },
    { id: 'tam-puan', grup: 'ogrenme', simge: 'yildiz', ad: { nl: 'Foutloos', tr: 'Tam puan', en: 'Full marks', de: 'Volle Punktzahl' },
      nasil: { nl: 'Haal 3 sterren in een spel.', tr: 'Bir oyunda 3 yıldız al.', en: 'Get 3 stars in a game.', de: 'Hol 3 Sterne in einem Spiel.' },
      kosul: function () { return Object.keys(yildizlar).some(function (k) { return yildizlar[k] >= 3; }); } },
    { id: 'isaret', grup: 'ogrenme', simge: 'kalem', ad: { nl: 'Markeerder', tr: 'İşaretçi', en: 'Highlighter', de: 'Markierer' },
      nasil: { nl: 'Markeer 20 woorden met de stift.', tr: 'Kalemle 20 kelime işaretle.', en: 'Highlight 20 words with the marker.', de: 'Markiere 20 Wörter mit dem Stift.' },
      ilerleme: function () { return [isaretliKelime(), 20]; } },
    { id: 'yildiz-25', grup: 'bronz', bolum: 'ogrenme', simge: 'ucYildiz', ad: { nl: 'Sterrenjager', tr: 'Yıldız avcısı', en: 'Star hunter', de: 'Sternejäger' }, alt: BRONZ,
      nasil: { nl: 'Verzamel 25 sterren.', tr: '25 yıldız topla.', en: 'Collect 25 stars.', de: 'Sammle 25 Sterne.' },
      ilerleme: function () { return [toplamYildiz(), 25]; } },
    { id: 'yildiz-50', grup: 'gumus', bolum: 'ogrenme', simge: 'ucYildiz', ad: { nl: 'Sterrenjager', tr: 'Yıldız avcısı', en: 'Star hunter', de: 'Sternejäger' }, alt: GUMUS,
      nasil: { nl: 'Verzamel 50 sterren.', tr: '50 yıldız topla.', en: 'Collect 50 stars.', de: 'Sammle 50 Sterne.' },
      ilerleme: function () { return [toplamYildiz(), 50]; } },
    { id: 'yildiz-100', grup: 'altin', bolum: 'ogrenme', simge: 'ucYildiz', ad: { nl: 'Sterrenjager', tr: 'Yıldız avcısı', en: 'Star hunter', de: 'Sternejäger' }, alt: ALTIN,
      nasil: { nl: 'Verzamel 100 sterren.', tr: '100 yıldız topla.', en: 'Collect 100 stars.', de: 'Sammle 100 Sterne.' },
      ilerleme: function () { return [toplamYildiz(), 100]; } },
    { id: 'elifba-ilk', grup: 'elifba', simge: 'harf', ad: { nl: 'Eerste letter', tr: 'İlk harfim', en: 'First letter', de: 'Erster Buchstabe' },
      nasil: { nl: 'Schrijf je eerste letter in Elif-Ba.', tr: 'Elif-Ba’da ilk harfini yaz.', en: 'Write your first letter in the alphabet.', de: 'Schreib deinen ersten Buchstaben im Alphabet.' },
      ilerleme: function () { return [Math.min(1, say(elifba.yaz)), 1]; } },
    { id: 'elifba-10', grup: 'elifba', simge: 'harf', ad: { nl: 'Tien letters', tr: 'On harf', en: 'Ten letters', de: 'Zehn Buchstaben' },
      nasil: { nl: 'Leer 10 letters: goed schrijven én herkennen.', tr: '10 harf öğren: hem doğru yaz hem tanı.', en: 'Learn 10 letters: write them well and recognise them.', de: 'Lerne 10 Buchstaben: richtig schreiben und erkennen.' },
      ilerleme: function () { return [harfTamSay(), 10]; } },
    { id: 'elifba-kulak', grup: 'elifba', simge: 'kulak', ad: { nl: 'Goed oor', tr: 'İyi kulak', en: 'Good ear', de: 'Gutes Gehör' },
      nasil: { nl: 'Haal 10 van 10 bij “Luister en vind”.', tr: '“Dinle ve bul”da 10’da 10 yap.', en: 'Get 10 out of 10 in “Listen and find”.', de: 'Schaffe 10 von 10 bei „Hören und finden“.' },
      kosul: function () { return !!elifba.kulak; } },
    { id: 'elifba-hareke', grup: 'elifba', simge: 'kitap', ad: { nl: 'Harekeler', tr: 'Harekeler', en: 'Vowel marks', de: 'Vokalzeichen' },
      nasil: { nl: 'Haal 3 sterren bij “Welke hareke?”.', tr: '“Hangi hareke?” oyununda 3 yıldız al.', en: 'Get 3 stars in “Which vowel mark?”.', de: 'Hol 3 Sterne bei „Welches Vokalzeichen?“.' },
      kosul: function () { return !!elifba.hareke; } },
    { id: 'elifba-hece', grup: 'elifba', simge: 'hece', ad: { nl: 'Lettergrepen', tr: 'Heceleyen', en: 'Syllable reader', de: 'Silbenleser' },
      nasil: { nl: 'Haal 3 sterren bij “Spel het woord”.', tr: '“Kelimeyi hecele” oyununda 3 yıldız al.', en: 'Get 3 stars in “Build the word”.', de: 'Hol 3 Sterne bei „Bau das Wort“.' },
      kosul: function () { return !!elifba.hece; } },
    { id: 'elifba-cezm', grup: 'elifba', simge: 'cezm', ad: { nl: 'Cezm-vinder', tr: 'Cezm avcısı', en: 'Sukun finder', de: 'Sukun-Finder' },
      nasil: { nl: 'Haal 3 sterren bij “Vind de cezm”.', tr: '“Cezmli harfi bul” oyununda 3 yıldız al.', en: 'Get 3 stars in “Find the sukun”.', de: 'Hol 3 Sterne bei „Finde das Sukun“.' },
      kosul: function () { return !!elifba.cezm; } },
    { id: 'elifba-hepsi', grup: 'elifba', simge: 'tac', ad: { nl: 'Elif-Ba klaar', tr: 'Elif-Ba tamam', en: 'Alphabet done', de: 'Alphabet geschafft' },
      nasil: { nl: 'Leer alle letters.', tr: 'Bütün harfleri öğren.', en: 'Learn all the letters.', de: 'Lerne alle Buchstaben.' },
      ilerleme: function () { return [harfTamSay(), Math.max(1, harfListe().length)]; } },
    { id: 'med', grup: 'tecvid', simge: 'buyutec', ad: { nl: 'Medd-detective', tr: 'Med dedektifi', en: 'Madd detective', de: 'Madd-Detektiv' },
      nasil: { nl: 'Haal 3 sterren in een “Welke medd?”-spel.', tr: 'Bir “Hangi med?” oyununda 3 yıldız al.', en: 'Get 3 stars in a “Which madd?” game.', de: 'Hol 3 Sterne in einem „Welches Madd?“-Spiel.' },
      kosul: function () { return tamYildizVar('medd'); } },
    { id: 'tecvid-3', grup: 'tecvid', simge: 'pusula', ad: { nl: 'Tecvid-reiziger', tr: 'Tecvid yolcusu', en: 'Tajweed traveller', de: 'Tadschwid-Reisender' },
      nasil: { nl: 'Haal alle sterren bij 3 tecvidregels.', tr: '3 tecvid kuralının bütün yıldızlarını al.', en: 'Get all the stars in 3 tajweed rules.', de: 'Hol alle Sterne bei 3 Tadschwid-Regeln.' },
      ilerleme: function () { return [tecvidTam().tam, 3]; } },
    { id: 'tecvid-hepsi', grup: 'tecvid', simge: 'tac', ad: { nl: 'Tecvid-meester', tr: 'Tecvid ustası', en: 'Tajweed master', de: 'Tadschwid-Meister' },
      nasil: { nl: 'Haal alle sterren bij alle tecvidregels.', tr: 'Bütün tecvid kurallarının bütün yıldızlarını al.', en: 'Get all the stars in all the tajweed rules.', de: 'Hol alle Sterne bei allen Tadschwid-Regeln.' },
      ilerleme: function () { var t = tecvidTam(); return [t.tam, Math.max(1, t.hepsi)]; } },
    { id: 'karisik', grup: 'tecvid', simge: 'karisik', ad: { nl: 'Alles door elkaar', tr: 'Karışık şampiyonu', en: 'Mix champion', de: 'Mix-Champion' },
      nasil: { nl: 'Haal 3 sterren in de gemengde herhaling.', tr: 'Karışık tekrarda 3 yıldız al.', en: 'Get 3 stars in the mixed review.', de: 'Hol 3 Sterne in der gemischten Wiederholung.' },
      kosul: function () { return (yildizlar['tecvid:karisik:0'] || 0) >= 3; } },
    { id: 'ezber-ilk', grup: 'hafiz', simge: 'rahle', ad: { nl: 'Eerste ezber', tr: 'İlk ezber', en: 'First by heart', de: 'Erstes auswendig' },
      nasil: { nl: 'Leer je eerste dua of sûre uit het hoofd en zet het vinkje.', tr: 'İlk duanı ya da sûreni ezberle ve işaretle.', en: 'Learn your first dua or surah by heart and tick it.', de: 'Lerne dein erstes Bittgebet oder deine erste Sure auswendig und hake es ab.' },
      ilerleme: function () { return [Math.min(1, say(ezberYerel.ez)), 1]; } },
    { id: 'namaz-sureleri', grup: 'hafiz', simge: 'kitap', ad: { nl: 'Klaar voor het gebed', tr: 'Namaz sûreleri', en: 'Ready to pray', de: 'Bereit fürs Gebet' },
      nasil: { nl: 'Leer Fâtiha en 3 korte sûres uit het hoofd.', tr: 'Fâtiha’yı ve 3 kısa sûreyi ezberle.', en: 'Learn al-Fatiha and 3 short surahs by heart.', de: 'Lerne al-Fatiha und 3 kurze Suren auswendig.' },
      ilerleme: function () { return [Math.min(1, ezberSay(['fatiha'])) + Math.min(3, ezberSay(kisaSureler())), 4]; } },
    { id: 'ezber-5', grup: 'bronz', bolum: 'hafiz', simge: 'rahle', ad: { nl: 'Ezber-reiziger', tr: 'Ezber yolcusu', en: 'Memory traveller', de: 'Auswendig-Reisender' }, alt: BRONZ,
      nasil: { nl: 'Leer 5 dua’s of sûres uit het hoofd.', tr: '5 dua ya da sûre ezberle.', en: 'Learn 5 duas or surahs by heart.', de: 'Lerne 5 Bittgebete oder Suren auswendig.' },
      ilerleme: function () { return [say(ezberYerel.ez), 5]; } },
    { id: 'ezber-10', grup: 'gumus', bolum: 'hafiz', simge: 'rahle', ad: { nl: 'Ezber-reiziger', tr: 'Ezber yolcusu', en: 'Memory traveller', de: 'Auswendig-Reisender' }, alt: GUMUS,
      nasil: { nl: 'Leer 10 dua’s of sûres uit het hoofd.', tr: '10 dua ya da sûre ezberle.', en: 'Learn 10 duas or surahs by heart.', de: 'Lerne 10 Bittgebete oder Suren auswendig.' },
      ilerleme: function () { return [say(ezberYerel.ez), 10]; } },
    { id: 'ezber-hepsi', grup: 'altin', bolum: 'hafiz', simge: 'rahle', ad: { nl: 'Ezber-reiziger', tr: 'Ezber yolcusu', en: 'Memory traveller', de: 'Auswendig-Reisender' }, alt: ALTIN,
      nasil: { nl: 'Leer alle dua’s en sûres van de lijst uit het hoofd.', tr: 'Listedeki bütün dua ve sûreleri ezberle.', en: 'Learn all the duas and surahs on the list by heart.', de: 'Lerne alle Bittgebete und Suren der Liste auswendig.' },
      ilerleme: function () { return [ezberSay(planListe().map(function (x) { return x.id; })), Math.max(1, planListe().length)]; } },
    { id: 'tekrar-1', grup: 'hafiz', simge: 'tekrar', ad: { nl: 'Herhaler', tr: 'Tekrarcı', en: 'Reviser', de: 'Wiederholer' },
      nasil: { nl: 'Doe de herhaling van de week.', tr: 'Haftanın tekrarını yap.', en: 'Do the review of the week.', de: 'Mach die Wiederholung der Woche.' },
      ilerleme: function () { return [say(ezberYerel.tekrar), 1]; } },
    { id: 'tekrar-3', grup: 'hafiz', simge: 'tekrar', ad: { nl: 'Niets vergeten', tr: 'Unutmayan', en: 'Never forgets', de: 'Vergisst nichts' },
      nasil: { nl: 'Doe de herhaling in 3 verschillende weken.', tr: '3 farklı haftada haftanın tekrarını yap.', en: 'Do the review in 3 different weeks.', de: 'Mach die Wiederholung in 3 verschiedenen Wochen.' },
      ilerleme: function () { return [say(ezberYerel.tekrar), 3]; } },
    { id: 'namazda', grup: 'hafiz', simge: 'seccade', ad: { nl: 'In het gebed', tr: 'Namazda okudum', en: 'Read in prayer', de: 'Im Gebet gelesen' },
      nasil: { nl: 'Lees een nieuwe sûre in je gebed en zet een vinkje.', tr: 'Yeni bir sûreyi namazda oku ve işaretle.', en: 'Recite a new surah in your prayer and tick it.', de: 'Lies eine neue Sure im Gebet und hake sie ab.' },
      ilerleme: function () { return [say(ezberYerel.namaz), 1]; } },
    { id: 'devam', grup: 'devam', simge: 'takvimTik', ad: { nl: 'Volhouder', tr: 'Devamlı', en: 'Steady learner', de: 'Dranbleiber' },
      nasil: { nl: 'Speel in 3 verschillende weken.', tr: '3 farklı haftada oyna.', en: 'Play in 3 different weeks.', de: 'Spiel in 3 verschiedenen Wochen.' },
      ilerleme: function () { return [say(rozet.haftalar), 3]; } },
    { id: 'devam-10', grup: 'devam', simge: 'takvimYildiz', ad: { nl: 'Trouwe leerling', tr: 'Sadık öğrenci', en: 'Faithful learner', de: 'Treuer Schüler' },
      nasil: { nl: 'Speel in 10 verschillende weken.', tr: '10 farklı haftada oyna.', en: 'Play in 10 different weeks.', de: 'Spiel in 10 verschiedenen Wochen.' },
      ilerleme: function () { return [say(rozet.haftalar), 10]; } },
  ];
  function rozetTamam(r) { if (r.kosul) return r.kosul(); var i = r.ilerleme(); return i[0] >= i[1]; }
  function rozetGrubu(r) { return r.bolum || (r.grup === 'bronz' || r.grup === 'gumus' || r.grup === 'altin' ? 'ogrenme' : r.grup); }
  function madalya(r, kazanildi, sinif) {
    return '<svg class="madalya' + (kazanildi ? '' : ' kilitli') + (sinif ? ' ' + sinif : '') + '" viewBox="0 0 64 64" aria-hidden="true" style="--rr:' + ROZET_RENK[r.grup] + '">' +
      '<g class="m-dis"><rect x="13" y="13" width="38" height="38" rx="4"/><rect x="13" y="13" width="38" height="38" rx="4" transform="rotate(45 32 32)"/></g>' +
      '<circle class="m-ic" cx="32" cy="32" r="17.5"/><g class="m-simge" transform="translate(20 20)">' + ROZET_SIMGE[r.simge] + '</g></svg>';
  }
  function rozetAdi(r) { return yazi(r.ad) + (r.alt ? ' (' + yazi(r.alt) + ')' : ''); }
  function haftaKodu(t) {
    var d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + 3 - (d.getDay() + 6) % 7);
    var y1 = new Date(d.getFullYear(), 0, 4);
    return d.getFullYear() + '-' + (1 + Math.round(((d - y1) / 864e5 - 3 + (y1.getDay() + 6) % 7) / 7));
  }
  // Bir şey yapıldı: kaydet, rozetlere bak
  function rozetOlay(tur, veri) {
    rozet.haftalar[haftaKodu(Date.now())] = 1;
    if (tur === 'sohbet') rozet.sohbet[veri] = 1;
    yaz('hc-rozet', rozet);
    rozetKontrol();
  }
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
    yaz('hc-rozet', rozet);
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
      (x.toplu ? x.toplu.length + ' ' + L('nieuwe badges!', 'yeni rozet!', 'new badges!', 'neue Abzeichen!') : L('Nieuwe badge!', 'Yeni rozet!', 'New badge!', 'Neues Abzeichen!')) +
      '</small><b>' + (iki ? esc(rozetAdi(x.toplu[0]) + ' + ' + rozetAdi(x.toplu[1])) : x.toplu ? L('Bekijk je badges', 'Rozetlerine bak', 'See your badges', 'Sieh dir deine Abzeichen an') : esc(rozetAdi(r))) + '</b></span></a>';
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
      '<span class="rs-yazi">' + L('Mijn badges', 'Rozetlerim', 'My badges', 'Meine Abzeichen') + '</span><span class="rs-sayi"><b>' + kaz.length + '</b> / ' + ROZETLER.length + '</span><span class="ok" aria-hidden="true">›</span></a>';
  }
  function rozetSayfasi() {
    var baslik = L('Mijn badges', 'Rozetlerim', 'My badges', 'Meine Abzeichen');
    document.title = baslik + ' · ' + UYGULAMA_ADI();
    ustGeri('#/', baslik);
    var kac = ROZETLER.filter(function (r) { return rozet.k[r.id]; }).length;
    var tarih = function (t) { try { return new Date(t).toLocaleDateString(DIL || 'en', { day: 'numeric', month: 'long' }); } catch (e) { return ''; } };
    govde.innerHTML = '<div class="rozetler"><h1>' + baslik + '</h1>' +
      '<p class="giris">' + L('<b>' + kac + ' / ' + ROZETLER.length + '</b> behaald. Speel de spellen, schrijf letters en leer sûres uit het hoofd.',
        ROZETLER.length + ' rozetten <b>' + kac + '</b> tanesi kazanıldı. Oyunları oyna, harf yaz, sûre ezberle.',
        '<b>' + kac + ' / ' + ROZETLER.length + '</b> earned. Play the games, write letters and learn surahs by heart.',
        '<b>' + kac + ' / ' + ROZETLER.length + '</b> verdient. Spiel die Spiele, schreib Buchstaben und lerne Suren auswendig.') + '</p>' +
      ROZET_GRUP.map(function (g) {
        var l = ROZETLER.filter(function (r) { return rozetGrubu(r) === g.id; });
        return '<section class="rozet-grup"><h2>' + yazi(g.ad) + '</h2><ul class="rozet-liste">' + l.map(function (r) {
          var k = rozet.k[r.id], i = !k && r.ilerleme ? r.ilerleme() : null;
          return '<li class="rozet-k' + (k ? ' kazanildi' : '') + '">' + madalya(r, !!k) +
            '<b>' + esc(rozetAdi(r)) + '</b>' +
            '<p class="nasil-k">' + esc(yazi(r.nasil)) + '</p>' +
            (k ? '<p class="ne-zaman">✓ ' + tarih(k) + '</p>'
               : i ? '<p class="ilerleme"><span class="il-yol"><span style="width:' + Math.min(100, Math.round(100 * i[0] / i[1])) + '%"></span></span>' + Math.min(i[0], i[1]) + ' / ' + i[1] + '</p>' : '') +
            '</li>';
        }).join('') + '</ul></section>';
      }).join('') +
      '<p class="not">' + L('Je badges staan alleen op dit apparaat.', 'Rozetlerin sadece bu cihazda durur.', 'Your badges are only stored on this device.', 'Deine Abzeichen sind nur auf diesem Gerät gespeichert.') + '</p></div>';
  }

  // =========================================================
  // Sayfalar
  // =========================================================
  // =========================================================
  // EZBER KARNESİ (#/ezber): dualar ve sûreler (ezber/plan.js)
  //   Bu cihazda (hc-ezber): ez = "Ezberledim", namaz = "Namazda okudum", tekrar = { takvim haftası: ezber }.
  //   Sunucuya hiçbir şey gitmez. Metni olmayan ezberler listede görünmez.
  // =========================================================
  function planListe() { return ((D.ezberPlan && D.ezberPlan.liste) || []).filter(function (x) { return x.ayetler && x.ayetler.length; }); }
  function planOge(id) { return planListe().filter(function (x) { return x.id === id; })[0] || null; }
  function kisaSureler() { return planListe().filter(function (x) { return x.tur === 'sure' && x.id !== 'fatiha'; }).map(function (x) { return x.id; }); }
  function ezberledimMi(x) { return !!ezberYerel.ez[x.id]; }
  function ezberDurumu(x) { return ezberledimMi(x) ? 'ben' : 'yok'; }
  function ezberledimYaz(x, v) {
    if (v) ezberYerel.ez[x.id] = Date.now(); else delete ezberYerel.ez[x.id];
    yaz('hc-ezber', ezberYerel); rozetOlay('ezber');
  }
  function namazdaYaz(x, v) {
    if (v) ezberYerel.namaz[x.id] = Date.now(); else delete ezberYerel.namaz[x.id];
    yaz('hc-ezber', ezberYerel); rozetOlay('ezber');
  }
  // Haftanın tekrarı: ezberlediklerinden biri. Takvim haftasına göre seçilir, hafta boyunca aynı kalır.
  function haftaninTekrari() {
    var aday = planListe().filter(ezberledimMi);
    if (aday.length < 2) return null;
    var k = haftaKodu(Date.now()), n = 0;
    for (var i = 0; i < k.length; i++) n = (n * 31 + k.charCodeAt(i)) % 9973;
    return aday[n % aday.length];
  }
  function tekrarEdildi() { return !!ezberYerel.tekrar[haftaKodu(Date.now())]; }

  // ---------- Ezber yardımcısı: kelimeleri gizle ----------
  var YARDIM = [['hepsi', L('Alles', 'Hepsi', 'All', 'Alles')], ['yari', L('Om en om', 'Bir atlayarak', 'Every other', 'Jedes zweite')],
    ['ilk', L('Eerste letter', 'İlk harfler', 'First letters', 'Erste Buchstaben')], ['gizli', L('Alles weg', 'Hepsi gizli', 'All hidden', 'Alles weg')]];
  function yardimciCiz() {
    return '<div class="yardimci" role="group" aria-label="' + L('Oefenen', 'Ezber yardımcısı', 'Practice', 'Üben') + '"><p class="y-ad">' +
      L('Oefenen: verberg woorden', 'Ezber yardımcısı: kelimeleri gizle', 'Practice: hide words', 'Üben: Wörter verstecken') + '</p>' +
      '<div class="y-dugmeler">' + YARDIM.map(function (m, i) {
        return '<button type="button" class="y-mod" data-m="' + m[0] + '" aria-pressed="' + (i === 0) + '">' + m[1] + '</button>';
      }).join('') + '</div>' +
      '<p class="y-ipucu" hidden>' + L('Zeg de âyet uit je hoofd. Tik op een verborgen woord als je het niet meer weet.', 'Âyeti ezberden söyle. Hatırlamadığın gizli kelimeye dokun, görünür.',
        'Say the verse from memory. Tap a hidden word if you forget it.', 'Sag den Vers auswendig. Tippe auf ein verstecktes Wort, wenn du es vergessen hast.') + '</p></div>';
  }
  function ayetListesi(ayetler) {
    return '<ol class="ayetler">' + ayetler.map(function (a) {
      return '<li><p class="ar ayet" lang="ar">' + kw(a.ar) + '</p>' + ayetSesi(a) + ikiI(a) + '</li>';
    }).join('') + '</ol>';
  }
  var HAREKE = /[ً-ٰٟۖ-ۭ]/;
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
    var b = e.target.closest ? e.target.closest('.y-mod') : null;
    if (b) {
      var kok = b.closest('.blok'), ol = kok && kok.querySelector('.ayetler'), m = b.dataset.m;
      if (!ol) return;
      kok.querySelectorAll('.y-mod').forEach(function (d) { d.setAttribute('aria-pressed', d === b ? 'true' : 'false'); });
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
  var EZBER_GRUP = [{ tur: 'dua', ad: L('Dua’s', 'Dualar', 'Duas', 'Bittgebete') }, { tur: 'sure', ad: L('Sûres', 'Sûreler', 'Surahs', 'Suren') }, { tur: 'ayet', ad: L('Âyets', 'Âyetler', 'Verses', 'Verse') }];
  var DURUM = {
    ben: { ad: L('Ik ken hem', 'Ezberledim', 'I know it', 'Kann ich'), simge: '★' },
    yok: { ad: L('Nog niet', 'Henüz değil', 'Not yet', 'Noch nicht'), simge: '' },
  };
  function ezberAdi(x) { return esc(yazi(x.ad)); }
  function karneIzgara() {
    return EZBER_GRUP.map(function (g) {
      var l = planListe().filter(function (x) { return x.tur === g.tur; });
      if (!l.length) return '';
      return '<div class="karne-grup"><p class="karne-grup-ad">' + g.ad + '</p><ul class="karne">' + l.map(function (x) {
        var d = ezberDurumu(x);
        return '<li class="ek d-' + d + '"><a class="ek-ic" href="#/ezber/' + esc(x.id) + '"><span class="ek-simge" aria-hidden="true">' + DURUM[d].simge + '</span>' +
          '<span class="ek-ad">' + ezberAdi(x) + '</span><span class="ek-alt">' + DURUM[d].ad + (ezberYerel.namaz[x.id] ? ' · ' + L('in het gebed', 'namazda', 'in prayer', 'im Gebet') : '') + '</span></a></li>';
      }).join('') + '</ul></div>';
    }).join('');
  }
  function ezberSeridi() {
    if (!planListe().length) return '';
    var n = planListe().filter(ezberledimMi).length, t = haftaninTekrari();
    return '<a class="yaris-serit ezber-serit" href="#/ezber"><span>' + L('Mijn ezberkaart', 'Ezber karnem', 'My memorisation card', 'Meine Auswendig-Karte') + ' · ' + n + ' / ' + planListe().length +
      '<small>' + (t ? L('Herhaling van deze week', 'Haftanın tekrarı', 'Review of the week', 'Wiederholung der Woche') + ': ' + ezberAdi(t) + (tekrarEdildi() ? ' ✓' : '')
        : L('Dua’s en sûres: luisteren, oefenen, uit het hoofd leren', 'Dualar ve sûreler: dinle, çalış, ezberle', 'Duas and surahs: listen, practise, learn by heart', 'Bittgebete und Suren: hören, üben, auswendig lernen')) +
      '</small></span><span class="ok" aria-hidden="true">›</span></a>';
  }

  // ---------- Sayfalar ----------
  function ezberSayfasi(a) {
    if (!planListe().length) { anaSayfa(); return; }
    if (a === 'belge') return ezberBelgesi();
    var x = a ? planOge(a) : null;
    if (x) return ezberDetay(x);
    ezberKarnesi();
  }
  function ezberKarnesi() {
    var baslik = L('Mijn ezberkaart', 'Ezber karnem', 'My memorisation card', 'Meine Auswendig-Karte');
    document.title = baslik + ' · ' + UYGULAMA_ADI();
    ustGeri('#/', baslik);
    var l = planListe(), ben = l.filter(ezberledimMi).length, t = haftaninTekrari();
    govde.innerHTML = '<div class="ezber-karne"><h1>' + baslik + '</h1>' +
      '<p class="giris">' + L('Tik op een vakje: lees, luister en oefen. Ken je hem uit je hoofd? Zet een ster.',
        'Bir kutuya dokun: oku, dinle, çalış. Ezberlediysen yıldız koy.',
        'Tap a box: read, listen and practise. Know it by heart? Give it a star.',
        'Tippe auf ein Kästchen: lesen, hören, üben. Kannst du es auswendig? Gib ihm einen Stern.') + '</p>' +
      (t ? '<a class="tekrar-kart' + (tekrarEdildi() ? ' bitti' : '') + '" href="#/ezber/' + esc(t.id) + '"><span class="tk-simge" aria-hidden="true"><svg viewBox="0 0 24 24">' + ROZET_SIMGE.tekrar + '</svg></span>' +
        '<span><small>' + L('Herhaling van deze week', 'Bu haftanın tekrarı', 'Review of the week', 'Wiederholung der Woche') + '</small><b>' + ezberAdi(t) + '</b></span>' +
        '<span class="ok" aria-hidden="true">' + (tekrarEdildi() ? '✓' : '›') + '</span></a>' : '') +
      '<p class="karne-sayi"><b>' + ben + '</b> / ' + l.length + ' ' + L('uit het hoofd', 'ezberlendi', 'learnt by heart', 'auswendig gelernt') + '</p>' +
      karneIzgara() +
      (ben ? '<p><a class="dugme kucuk" href="#/ezber/belge">' + L('Mijn certificaat', 'Ezber belgem', 'My certificate', 'Meine Urkunde') + '</a></p>' : '') +
      '<p class="not">' + L('Je vinkjes blijven alleen op dit apparaat.', 'İşaretlerin sadece bu cihazda kalır.', 'Your ticks stay only on this device.', 'Deine Häkchen bleiben nur auf diesem Gerät.') + '</p></div>';
  }
  function ezberDetay(x) {
    document.title = yazi(x.ad) + ' · ' + UYGULAMA_ADI();
    ustGeri('#/ezber', L('Ezberkaart', 'Ezber karnem', 'Memorisation card', 'Auswendig-Karte'));
    var t = haftaninTekrari(), tekrarBu = t && t.id === x.id;
    function ciz() {
      var d = ezberDurumu(x), tk = tekrarEdildi();
      govde.innerHTML = '<div class="ezber-detay renk-ezber"><h1>' + ezberAdi(x) + '</h1>' +
        '<p class="ek-durum d-' + d + '"><span class="ek-simge" aria-hidden="true">' + DURUM[d].simge + '</span>' + DURUM[d].ad + '</p>' +
        (tekrarBu ? '<div class="tekrar-not' + (tk ? ' bitti' : '') + '"><b>' + L('Herhaling van deze week', 'Bu haftanın tekrarı', 'Review of the week', 'Wiederholung der Woche') + '</b>' +
          '<p>' + L('Luister, zeg hem een paar keer op met de knoppen hieronder en tik dan op “Ik heb herhaald”.', 'Dinle, aşağıdaki düğmelerle birkaç kez tekrar et, sonra “Tekrar ettim”e dokun.',
            'Listen, say it a few times with the buttons below and then tap “I have reviewed it”.', 'Hör zu, sag ihn mit den Knöpfen unten ein paar Mal auf und tippe dann auf „Ich habe wiederholt“.') + '</p>' +
          '<button type="button" class="dugme secim tekrar-d" aria-pressed="' + tk + '"' + (tk ? ' disabled' : '') + '>' +
          (tk ? L('Herhaald', 'Tekrar ettin', 'Reviewed', 'Wiederholt') + ' ✓' : L('Ik heb herhaald', 'Tekrar ettim', 'I have reviewed it', 'Ich habe wiederholt')) + '</button></div>' : '') +
        '<section class="blok ezber"><h3>' + L('Lees hardop en herhaal', 'Sesli oku ve tekrar et', 'Read aloud and repeat', 'Lies laut und wiederhole') + '</h3>' + yardimciCiz() + ayetListesi(x.ayetler) + '</section>' +
        '<div class="ezber-dugmeler">' +
        '<button type="button" class="dugme secim ezberledim" aria-pressed="' + (d === 'ben') + '">' + L('Ik ken hem uit mijn hoofd', 'Ezberledim', 'I know it by heart', 'Ich kann es auswendig') + '</button> ' +
        '<button type="button" class="dugme secim namazda" aria-pressed="' + !!ezberYerel.namaz[x.id] + '">' + L('Ik heb hem in het gebed gelezen', 'Namazda okudum', 'I recited it in prayer', 'Ich habe es im Gebet gelesen') + '</button></div>' +
        '<p class="not">' + L('Lees hem uit je hoofd voor aan je ouders of je leraar.', 'Ezberden annene, babana ya da hocana oku.', 'Recite it from memory to your parents or your teacher.', 'Sag es auswendig deinen Eltern oder deinem Lehrer auf.') + '</p>' +
        '</div>';
      govde.querySelector('.ezberledim').addEventListener('click', function () { var v = !ezberledimMi(x); if (v && window.SES) SES.cal('dogru'); ezberledimYaz(x, v); ciz(); });
      govde.querySelector('.namazda').addEventListener('click', function () { var v = !ezberYerel.namaz[x.id]; if (v && window.SES) SES.cal('dogru'); namazdaYaz(x, v); ciz(); });
      var tb = govde.querySelector('.tekrar-d');
      if (tb) tb.addEventListener('click', function () {
        if (tekrarEdildi()) return;
        ezberYerel.tekrar[haftaKodu(Date.now())] = x.id;
        if (window.SES) SES.cal('rekor');
        yaz('hc-ezber', ezberYerel); rozetOlay('ezber'); ciz();
      });
    }
    ciz();
  }
  // Ezber belgesi: çocuğun "Ezberledim" dediği dualar ve sûreler. Ad yazılır ama kaydedilmez; ekranda yazdırılır.
  function ezberBelgesi() {
    var baslik = L('Ezbercertificaat', 'Ezber belgesi', 'Memorisation certificate', 'Auswendig-Urkunde');
    document.title = baslik + ' · ' + UYGULAMA_ADI();
    ustGeri('#/ezber', L('Ezberkaart', 'Ezber karnem', 'Memorisation card', 'Auswendig-Karte'));
    var l = planListe().filter(ezberledimMi);
    var g = { day: 'numeric', month: 'long', year: 'numeric' }, bugun;
    try { bugun = new Intl.DateTimeFormat(DIL || 'en', g).format(new Date()); } catch (e) { bugun = ''; }
    govde.innerHTML = '<div class="belge-sayfa">' +
      (l.length ? '<label class="belge-ad-gir">' + L('Je naam (wordt niet bewaard)', 'Adın (kaydedilmez)', 'Your name (not saved)', 'Dein Name (wird nicht gespeichert)') +
        '<input type="text" class="belge-ad-kutu" maxlength="40" autocomplete="off"></label>' +
        '<div class="belge-kagit"><div class="belge-ust">' + AMBLEM + '<span>' + UYGULAMA_ADI() + '</span></div>' +
        '<p class="belge-tur">' + baslik + '</p>' +
        '<p class="belge-ad"></p>' +
        '<p class="belge-metin">' + L('heeft deze dua’s en sûres uit het hoofd geleerd.', 'aşağıdaki dua ve sûreleri ezberledi.', 'has learnt these duas and surahs by heart.', 'hat diese Bittgebete und Suren auswendig gelernt.') + '</p>' +
        '<ol class="belge-liste">' + l.map(function (x) { return '<li>' + ezberAdi(x) + '</li>'; }).join('') + '</ol>' +
        '<p class="belge-sayi">' + l.length + ' / ' + planListe().length + '</p>' +
        '<div class="belge-alt"><span>' + L('Datum', 'Tarih', 'Date', 'Datum') + '<b>' + bugun + '</b></span><span>' + L('Handtekening', 'İmza', 'Signature', 'Unterschrift') + '<b class="imza"></b></span></div></div>' +
        '<p class="belge-dugmeler"><button type="button" class="dugme ana yazdir">' + L('Afdrukken', 'Yazdır', 'Print', 'Drucken') + '</button></p>'
        : '<p class="giris">' + L('Je hebt nog geen dua of sûre als “uit het hoofd” gemarkeerd.', 'Henüz hiçbir dua ya da sûreyi “Ezberledim” diye işaretlemedin.', 'You have not marked any dua or surah as “by heart” yet.', 'Du hast noch kein Bittgebet und keine Sure als „auswendig“ markiert.') + '</p>') +
      '</div>';
    var kutu = govde.querySelector('.belge-ad-kutu'), ad = govde.querySelector('.belge-ad');
    if (kutu) kutu.addEventListener('input', function () { ad.textContent = kutu.value; });
    var y = govde.querySelector('.yazdir'); if (y) y.addEventListener('click', function () { window.print(); });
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
  function elifbaKaydet() { yaz('hc-elifba', elifba); }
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
      { ad: L('Alleen', 'Tek başına', 'Alone', 'Allein'), ar: a },
      { ad: L('Begin', 'Başta', 'Start', 'Anfang'), ar: h.baglanmaz ? a : a + z },
      { ad: L('Midden', 'Ortada', 'Middle', 'Mitte'), ar: h.baglanmaz ? z + a : z + a + z },
      { ad: L('Eind', 'Sonda', 'End', 'Ende'), ar: z + a },
    ];
  }
  var HAREKELER = [
    { id: 'ustun', isaret: 'َ', ad: L('Üstün', 'Üstün', 'Fatha', 'Fatha'), aciklama: L('Een streepje boven de letter. Je leest de letter met een “a” of “e”.', 'Harfin üstünde küçük eğik çizgi. Harf “e” ya da “a” sesiyle okunur.',
      'A small slanted line above the letter. You read the letter with an “a”.', 'Ein kleiner schräger Strich über dem Buchstaben. Du liest den Buchstaben mit einem „a“.') },
    { id: 'esre', isaret: 'ِ', ad: L('Esre', 'Esre', 'Kasra', 'Kasra'), aciklama: L('Een streepje onder de letter. Je leest de letter met een “i”.', 'Harfin altında küçük eğik çizgi. Harf “i” ya da “ı” sesiyle okunur.',
      'A small slanted line below the letter. You read the letter with an “i”.', 'Ein kleiner schräger Strich unter dem Buchstaben. Du liest den Buchstaben mit einem „i“.') },
    { id: 'otre', isaret: 'ُ', ad: L('Ötre', 'Ötre', 'Damma', 'Damma'), aciklama: L('Een klein krulletje boven de letter. Je leest de letter met een “u” of “ü”.', 'Harfin üstünde küçük vav gibi bir işaret. Harf “u” ya da “ü” sesiyle okunur.',
      'A small curl like a waw above the letter. You read the letter with a “u”.', 'Ein kleiner Haken wie ein Waw über dem Buchstaben. Du liest den Buchstaben mit einem „u“.') },
  ];
  function elifbaSeridi() {
    if (!harfListe().length) return '';
    return '<a class="yaris-serit elifba-serit" href="#/elifba"><span>' + L('Elif-Ba: leer de letters', 'Elif-Ba: harfleri öğren', 'Alphabet: learn the letters', 'Alphabet: lerne die Buchstaben') + '<small>' + harfTamSay() + ' / ' + harfListe().length + ' ' + L('letters geleerd', 'harf öğrenildi', 'letters learnt', 'Buchstaben gelernt') + '</small></span>' +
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
  var EB_DURUM = { tam: { ad: L('Geleerd', 'Öğrendim', 'Learnt', 'Gelernt'), simge: '✓' }, ben: { ad: L('Bezig', 'Çalışıyorum', 'Practising', 'Am Üben'), simge: '★' }, yok: { ad: L('Nog niet', 'Henüz değil', 'Not yet', 'Noch nicht'), simge: '' } };
  var EB_AD = L('Elif-Ba', 'Elif-Ba', 'Alphabet', 'Alphabet');
  function elifbaAna(acikHarf) {
    document.title = EB_AD + ' · ' + UYGULAMA_ADI();
    ustGeri('#/', EB_AD);
    var l = harfListe(), tam = harfTamSay();
    govde.innerHTML = '<div class="elifba"><h1>' + L('Elif-Ba: leer de letters', 'Elif-Ba: harfleri öğren', 'Learn the Arabic letters', 'Lerne die arabischen Buchstaben') + '</h1>' +
      '<p class="giris">' + L('Tik op een letter: je hoort hoe hij heet. Schrijf hem met je vinger en speel de spelletjes. Een letter is groen als je hem goed schrijft én herkent.',
        'Bir harfe dokun, adını duy. Parmağınla yaz, oyunları oyna. Harfi hem doğru yazınca hem de tanıyınca yeşil olur.',
        'Tap a letter to hear its name. Write it with your finger and play the games. A letter turns green when you write it well and recognise it.',
        'Tippe auf einen Buchstaben und hör seinen Namen. Schreib ihn mit dem Finger und spiel die Spiele. Ein Buchstabe wird grün, wenn du ihn gut schreibst und erkennst.') + '</p>' +
      '<div class="eb-etkinlik">' +
      '<a class="eb-kart renk-kuran" href="#/elifba/yaz/' + esc((l.filter(function (h) { return (elifba.yaz[h.id] || 0) < 2; })[0] || l[0]).id) + '"><span class="eb-simge" aria-hidden="true">✍️</span><b>' + L('Schrijven', 'Parmağınla yaz', 'Write', 'Schreiben') + '</b><small>' + L('met je vinger', 'harf harf', 'with your finger', 'mit dem Finger') + '</small></a>' +
      '<a class="eb-kart renk-siyer" href="#/elifba/dinle"><span class="eb-simge" aria-hidden="true">👂</span><b>' + L('Luister en vind', 'Dinle ve bul', 'Listen and find', 'Hören und finden') + '</b><small>' + L('welke letter hoor je?', 'hangi harfi duyuyorsun?', 'which letter do you hear?', 'welchen Buchstaben hörst du?') + '</small></a>' +
      '<a class="eb-kart renk-ezber" href="#/elifba/hareke"><span class="eb-simge" aria-hidden="true" lang="ar">بَ بِ بُ</span><b>' + L('Harekeler', 'Harekeler', 'Vowel marks', 'Vokalzeichen') + '</b><small>' + L('üstün, esre, ötre', 'üstün, esre, ötre', 'fatha, kasra, damma', 'Fatha, Kasra, Damma') + '</small></a>' +
      (ebDers('hece') ? '<a class="eb-kart renk-ibadet" href="#/elifba/hece"><span class="eb-simge" aria-hidden="true" lang="ar">خَ لَ قَ</span><b>' + L('Lettergrepen', 'Hece okuma', 'Syllables', 'Silben') + '</b><small>' + L('lees een woord', 'kelime oku', 'read a word', 'lies ein Wort') + '</small></a>' : '') +
      (ebDers('cezm') ? '<a class="eb-kart renk-kuran" href="#/elifba/cezm"><span class="eb-simge" aria-hidden="true" lang="ar">قُلْ</span><b>' + L('Cezm', 'Cezm', 'Sukun', 'Sukun') + '</b><small>' + L('letter zonder klinker', 'harfi sakin oku', 'a letter without a vowel', 'Buchstabe ohne Vokal') + '</small></a>' : '') +
      '</div>' +
      '<p class="karne-sayi"><b>' + tam + '</b> / ' + l.length + ' ' + L('letters geleerd', 'harf öğrenildi', 'letters learnt', 'Buchstaben gelernt') + '</p>' +
      '<ul class="karne-lejant"><li class="d-tam"><span class="ek-simge">✓</span>' + EB_DURUM.tam.ad + '</li>' +
      '<li class="d-ben"><span class="ek-simge">★</span>' + EB_DURUM.ben.ad + '</li>' +
      '<li class="d-yok"><span class="ek-simge"></span>' + EB_DURUM.yok.ad + '</li></ul>' +
      '<ul class="harf-tablo" dir="rtl">' + l.map(function (h) {
        var d = harfDurumu(h);
        return '<li class="harf-k d-' + d + '"><button type="button" class="harf-d" data-id="' + esc(h.id) + '" aria-label="' + esc(h.ad) + ' · ' + EB_DURUM[d].ad + '">' +
          '<span class="ar harf-ar" lang="ar">' + esc(h.ar) + '</span><span class="harf-ad">' + esc(h.ad) + '</span>' +
          (d !== 'yok' ? '<span class="harf-isaret" aria-hidden="true">' + EB_DURUM[d].simge + '</span>' : '') + '</button></li>';
      }).join('') + '</ul>' +
      '<p class="not">' + L('Alles blijft op dit apparaat.', 'Her şey bu cihazda kalır.', 'Everything stays on this device.', 'Alles bleibt auf diesem Gerät.') + '</p></div>' +
      '<div class="harf-panel" role="dialog" aria-label="' + L('Letter', 'Harf', 'Letter', 'Buchstabe') + '" hidden></div>';
    var panel = govde.querySelector('.harf-panel');
    function panelAc(h, soyle) {
      var konustu = soyle ? harfSoyle(h) : true;
      govde.querySelectorAll('.harf-d').forEach(function (d) { d.classList.toggle('secili', d.dataset.id === h.id); });
      panel.innerHTML = '<button type="button" class="panel-kapat" aria-label="' + L('Sluiten', 'Kapat', 'Close', 'Schließen') + '">×</button>' +
        '<div class="panel-bas"><span class="ar panel-harf" lang="ar">' + esc(h.ar) + '</span><span class="panel-ad"><b>' + esc(h.ad) + '</b>' +
        (konustu ? '' : '<small>' + L('Dit apparaat heeft geen geluid hiervoor.', 'Bu cihazda ses yok.', 'This device has no sound for this.', 'Dieses Gerät hat dafür keinen Ton.') + '</small>') + '</span></div>' +
        '<ul class="bicimler">' + harfBicimleri(h).map(function (b) { return '<li><span class="ar" lang="ar">' + esc(b.ar) + '</span><small>' + b.ad + '</small></li>'; }).join('') + '</ul>' +
        '<p class="panel-dugmeler"><button type="button" class="dugme panel-dinle">🔊 ' + L('Luister', 'Dinle', 'Listen', 'Anhören') + '</button> ' +
        '<a class="dugme ana" href="#/elifba/yaz/' + esc(h.id) + '">✍️ ' + L('Schrijven', 'Yaz', 'Write', 'Schreiben') + '</a></p>';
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
    document.title = h.ad + ' · ' + EB_AD + ' · ' + UYGULAMA_ADI();
    ustGeri('#/elifba', EB_AD);
    var l = harfListe(), i = l.indexOf(h), onceki = l[i - 1], sonraki = l[i + 1];
    var gecerli = true; temizlik.push(function () { gecerli = false; });
    govde.innerHTML = '<div class="yaz-sayfa"><h1><button type="button" class="yaz-baslik" aria-label="' + esc(h.ad) + ' · ' + L('Luister', 'Dinle', 'Listen', 'Anhören') + '"><span class="ar" lang="ar">' + esc(h.ar) + '</span> ' + esc(h.ad) + ' <span class="yaz-hoparlor" aria-hidden="true">🔊</span></button></h1>' +
      '<p class="giris">' + L('Trek de letter over met je vinger. Vergeet de puntjes niet!', 'Harfin üstünden parmağınla geç. Noktalarını unutma!', 'Trace the letter with your finger. Don’t forget the dots!', 'Fahr den Buchstaben mit dem Finger nach. Vergiss die Punkte nicht!') + '</p>' +
      '<div class="yaz-alan"><canvas class="yaz-rehber" aria-hidden="true"></canvas><canvas class="yaz-cizim" aria-label="Schrijfveld · Yazma alanı"></canvas></div>' +
      '<p class="yaz-dugmeler"><button type="button" class="dugme yaz-sil">' + L('Opnieuw', 'Sil', 'Clear', 'Löschen') + '</button> ' +
      '<button type="button" class="dugme yaz-dinle">🔊 ' + L('Luister', 'Dinle', 'Listen', 'Anhören') + '</button> ' +
      '<button type="button" class="dugme ana yaz-bitti">' + L('Klaar', 'Bitti', 'Done', 'Fertig') + '</button></p>' +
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
      if (!cizgiler.length) { sonuc.innerHTML = L('Trek eerst de letter over.', 'Önce harfin üstünden geç.', 'First trace the letter.', 'Fahr zuerst den Buchstaben nach.'); return; }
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
        sonuc.innerHTML = '<span class="yaz-ad"><span class="ar" lang="ar">' + esc(h.ar) + '</span> ' + esc(h.ad) + '</span>' + yildizSayac(p.yildiz, 3) + (p.yildiz === 3 ? ' ' + L('Heel mooi!', 'Çok güzel!', 'Beautiful!', 'Sehr schön!')
          : p.kaplama < 0.8 ? ' ' + L('Goed! Schrijf over de hele letter.', 'Güzel! Harfin tamamının üstünden geç.', 'Good! Trace the whole letter.', 'Gut! Fahr den ganzen Buchstaben nach.')
          : ' ' + L('Goed! Blijf op de letter.', 'Güzel! Harfin üstünde kal.', 'Good! Stay on the letter.', 'Gut! Bleib auf dem Buchstaben.')) +
          (sonraki ? ' <a class="dugme kucuk" href="#/elifba/yaz/' + esc(sonraki.id) + '">' + esc(sonraki.ad) + ' ›</a>' : '');
      } else {
        if (window.SES) SES.cal('yanlis');
        sonuc.innerHTML = L('Nog een keer! Volg de grijze letter.', 'Bir daha dene! Gri harfin üstünden git.', 'Try again! Follow the grey letter.', 'Noch einmal! Folge dem grauen Buchstaben.');
      }
    });
    (document.fonts && document.fonts.load ? document.fonts.load('700 100px Amiri', h.ar) : Promise.resolve()).then(hazirla, hazirla);
  }

  // ---------- Dinle ve bul: harfin adı söylenir, 3 harften doğrusu seçilir ----------
  function elifbaDinle() {
    document.title = L('Luister en vind', 'Dinle ve bul', 'Listen and find', 'Hören und finden') + ' · ' + UYGULAMA_ADI();
    ustGeri('#/elifba', EB_AD);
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
      govde.innerHTML = '<div class="dinle-oyun"><p class="sayac">' + (n + 1) + ' / ' + TUR + '</p>' +
        '<h1>' + (ses ? L('Welke letter hoor je?', 'Hangi harfi duyuyorsun?', 'Which letter do you hear?', 'Welchen Buchstaben hörst du?')
          : L('Waar is de <b class="hedef-ad">' + esc(hedef.ad) + '</b>?', '<b class="hedef-ad">' + esc(hedef.ad) + '</b> hangisi?', 'Where is <b class="hedef-ad">' + esc(hedef.ad) + '</b>?', 'Wo ist <b class="hedef-ad">' + esc(hedef.ad) + '</b>?')) + '</h1>' +
        (ses ? '<p><button type="button" class="dugme ana buyuk tekrar-dinle">🔊 ' + L('Luister nog een keer', 'Tekrar dinle', 'Listen again', 'Noch einmal hören') + '</button></p>' : '') +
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
      govde.innerHTML = '<div class="dinle-oyun bitti"><h1>' + dogru + ' / ' + TUR + ' ' + L('goed', 'doğru', 'correct', 'richtig') + '</h1>' +
        (y ? yildizSayac(y, 3) : '') +
        '<p><button type="button" class="dugme ana yeniden">' + L('Nog een keer', 'Tekrar oyna', 'Play again', 'Nochmal spielen') + '</button> <a class="dugme" href="#/elifba">' + EB_AD + '</a></p></div>';
      govde.querySelector('.yeniden').addEventListener('click', function () { n = 0; dogru = 0; sorulan = []; soru(); });
    }
    soru();
  }

  // ---------- Harekeler: üstün, esre, ötre ve "hangi hareke?" oyunu ----------
  function elifbaHareke() {
    document.title = L('Harekeler', 'Harekeler', 'Vowel marks', 'Vokalzeichen') + ' · ' + UYGULAMA_ADI();
    ustGeri('#/elifba', EB_AD);
    var l = harfListe().filter(function (h) { return h.id !== 'lamelif'; }), harf = harfBul('be') || l[1];
    var gecerli = true; temizlik.push(function () { gecerli = false; });
    function ciz() {
      govde.innerHTML = '<div class="hareke-sayfa"><h1>' + L('Harekeler: üstün, esre, ötre', 'Harekeler: üstün, esre, ötre', 'Vowel marks: fatha, kasra, damma', 'Vokalzeichen: Fatha, Kasra, Damma') + '</h1>' +
        '<p class="giris">' + L('Kies een letter en tik op een kaart: je hoort hoe het tekentje de klank verandert. Zeg het na!', 'Bir harf seç, karta dokun: küçük işaretin sesi nasıl değiştirdiğini duy. Sen de tekrar et!',
          'Choose a letter and tap a card: hear how the little mark changes the sound. Say it after me!', 'Wähle einen Buchstaben und tippe auf eine Karte: Hör, wie das kleine Zeichen den Klang verändert. Sprich es nach!') + '</p>' +
        '<div class="hareke-harfler" dir="rtl">' + l.map(function (h) {
          return '<button type="button" class="hareke-harf' + (h === harf ? ' secili' : '') + '" data-id="' + esc(h.id) + '" aria-pressed="' + (h === harf) + '"><span class="ar" lang="ar">' + esc(h.ar) + '</span></button>';
        }).join('') + '</div>' +
        '<ul class="hareke-kartlar">' + HAREKELER.map(function (k) {
          return '<li><button type="button" class="hece-dinle" data-h="' + k.id + '" aria-label="' + esc(harf.ad + ' ' + k.ad) + ' · ' + L('Luister', 'Dinle', 'Listen', 'Anhören') + '"><span class="ar hece" lang="ar">' + esc(harf.ar + k.isaret) + '</span><span class="hece-hoparlor" aria-hidden="true">🔊</span></button><b>' + k.ad + '</b><p>' + k.aciklama + '</p></li>';
        }).join('') + '</ul>' +
        '<p class="hece-hepsi"><button type="button" class="dugme ana hece-uc">🔊 ' + L('Alle drie', 'Üçünü dinle', 'All three', 'Alle drei') + '</button></p>' +
        '<section class="blok hareke-oyun"><h3>' + L('Welke hareke?', 'Hangi hareke?', 'Which vowel mark?', 'Welches Vokalzeichen?') + '</h3><div class="ho-yer"></div></section></div>';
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
        yer.innerHTML = '<p><b>' + dogru + ' / ' + TUR + ' ' + L('goed', 'doğru', 'correct', 'richtig') + '</b></p>' + (y ? yildizSayac(y, 3) : '') +
          '<p><button type="button" class="dugme ana ho-yeniden">' + L('Nog een keer', 'Tekrar oyna', 'Play again', 'Nochmal spielen') + '</button></p>';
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
    yer.innerHTML = '<p><b>' + dogru + ' / ' + tur + ' ' + L('in één keer goed', 'ilk seferde doğru', 'right first time', 'beim ersten Mal richtig') + '</b></p>' +
      (y ? yildizSayac(y, 3) : '') + '<p><button type="button" class="dugme ana eb-yeniden">' + L('Nog een keer', 'Tekrar oyna', 'Play again', 'Nochmal spielen') + '</button></p>';
    yer.querySelector('.eb-yeniden').addEventListener('click', yeniden);
  }
  function ebKaynak(k) {
    return '<p class="eb-anlam">' + esc(yazi(k)) + '</p><p class="eb-kaynak">' + esc(kaynakYaz(k.kaynak)) + '</p>';
  }

  // ---- Hece okuma: harekeli harfleri tek tek oku, sonra birleştir ----
  function elifbaHece() {
    document.title = L('Lettergrepen lezen', 'Hece okuma', 'Reading syllables', 'Silben lesen') + ' · ' + UYGULAMA_ADI();
    ustGeri('#/elifba', EB_AD);
    var ders = ebDers('hece'); if (!ders) { elifbaAna(null); return; }
    var gecerli = true; temizlik.push(function () { gecerli = false; });
    var l = ders.kelimeler.map(function (k) { return { k: k, kume: harfKumeleri(k.yazi) }; });
    govde.innerHTML = '<div class="eb-ders hece-sayfa"><h1>' + L('Lettergrepen lezen', 'Hece okuma', 'Reading syllables', 'Silben lesen') + '</h1>' +
      '<p class="giris">' + L('Lees de letters met hun hareke één voor één en plak ze dan aan elkaar: zo lees je een woord uit de Koran. Tik op de lettergrepen en daarna op het woord.',
        'Harekeli harfleri tek tek oku, sonra birleştir: Kur’an’dan bir kelime okumuş olursun. Önce hecelere, sonra kelimeye dokun.',
        'Read the letters with their vowel marks one by one, then join them: you have read a word from the Quran. Tap the syllables, then the word.',
        'Lies die Buchstaben mit ihren Vokalzeichen einzeln und verbinde sie dann: So liest du ein Wort aus dem Koran. Tippe zuerst auf die Silben, dann auf das Wort.') + '</p>' +
      '<ul class="eb-kelimeler">' + l.map(function (x, i) {
        return '<li data-i="' + i + '"><div class="hece-dizi" dir="rtl">' + x.kume.map(function (k, j) {
          return '<button type="button" class="hece-parca" data-j="' + j + '" aria-label="Lettergreep ' + (j + 1) + ' · hece ' + (j + 1) + '"><span class="ar eb-yazi" lang="ar">' + esc(k.y) + '</span></button>';
        }).join('') + '</div>' +
          '<button type="button" class="eb-kelime kelime-ses" data-ses="' + esc(x.k.ses) + '" aria-label="' + esc(yazi(x.k)) + ' · ' + L('Luister', 'Dinle', 'Listen', 'Anhören') + '"><span class="ar eb-yazi" lang="ar">' + kumeCiz(x.kume) + '</span></button>' +
          ebKaynak(x.k) +
          '<button type="button" class="eb-adim">▶ ' + L('Stuk voor stuk', 'Hece hece dinle', 'Syllable by syllable', 'Silbe für Silbe') + '</button></li>';
      }).join('') + '</ul>' +
      '<section class="blok eb-oyun"><h3>' + L('Spel het woord', 'Kelimeyi hecele', 'Build the word', 'Bau das Wort') + '</h3>' +
      '<p class="eb-oyun-not">' + L('Tik de lettergrepen in de goede volgorde, van rechts naar links.', 'Heceleri doğru sırayla dokun, sağdan sola.', 'Tap the syllables in the right order, from right to left.', 'Tippe die Silben in der richtigen Reihenfolge an, von rechts nach links.') + '</p><div class="eb-oyun-yer"></div></section></div>';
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
              yer.querySelector('.eb-sonuc').innerHTML = '<b>' + (hata ? L('Goed!', 'Doğru!', 'Correct!', 'Richtig!') : L('Heel goed!', 'Aferin!', 'Well done!', 'Super!')) + '</b> · ' + esc(yazi(x.k));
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
    document.title = L('Cezm', 'Cezm', 'Sukun', 'Sukun') + ' · ' + UYGULAMA_ADI();
    ustGeri('#/elifba', EB_AD);
    var ders = ebDers('cezm'); if (!ders) { elifbaAna(null); return; }
    var gecerli = true; temizlik.push(function () { gecerli = false; });
    var l = ders.kelimeler.map(function (k) { return { k: k, kume: harfKumeleri(k.yazi) }; });
    var ilk = l[0], ik = ilk.kume;                     // örnek: قُ + لْ = قُلْ
    govde.innerHTML = '<div class="eb-ders cezm-sayfa"><h1>' + L('Cezm: letter zonder klinker', 'Cezm: harfi sakin oku', 'Sukun: a letter without a vowel', 'Sukun: Buchstabe ohne Vokal') + '</h1>' +
      '<p class="giris">' + L('Het rondje boven een letter heet cezm. Die letter heeft geen klinker: je leest hem samen met de letter ervóór.',
        'Harfin üstündeki küçük yuvarlağa cezm denir. Cezmli harfin harekesi yoktur; kendinden önceki harfle birlikte okunur.',
        'The little circle above a letter is called sukun. That letter has no vowel: you read it together with the letter before it.',
        'Der kleine Kreis über einem Buchstaben heißt Sukun. Dieser Buchstabe hat keinen Vokal: Du liest ihn zusammen mit dem Buchstaben davor.') + '</p>' +
      '<div class="cezm-ornek" dir="rtl">' +
        '<button type="button" class="hece-parca cezm-hece" aria-label="' + L('Luister', 'Dinle', 'Listen', 'Anhören') + '"><span class="ar eb-yazi" lang="ar">' + esc(ik[0].y) + '</span></button>' +
        '<span class="cezm-arti" aria-hidden="true">+</span>' +
        '<span class="cezm-tek ar eb-yazi sukun" lang="ar">' + esc(ik[1].y) + '</span>' +
        '<span class="cezm-arti" aria-hidden="true">=</span>' +
        '<button type="button" class="eb-kelime kelime-ses" data-ses="' + esc(ilk.k.ses) + '" aria-label="' + esc(yazi(ilk.k)) + ' · ' + L('Luister', 'Dinle', 'Listen', 'Anhören') + '"><span class="ar eb-yazi" lang="ar">' + kumeCiz(ik, true) + '</span></button>' +
      '<p class="cezm-not" dir="ltr"><span class="ar eb-yazi sukun" lang="ar">' + esc(ik[1].y) + '</span> ' + L('Alleen lees je hem niet: hij hoort bij <span class="ar eb-yazi" lang="ar">' + esc(ik[0].y) + '</span>.',
        'Tek başına okunmaz, <span class="ar eb-yazi" lang="ar">' + esc(ik[0].y) + '</span> ile birlikte okunur.',
        'You do not read it alone: it goes with <span class="ar eb-yazi" lang="ar">' + esc(ik[0].y) + '</span>.',
        'Allein liest du ihn nicht: Er gehört zu <span class="ar eb-yazi" lang="ar">' + esc(ik[0].y) + '</span>.') + '</p>' +
      '</div>' +
      '<ul class="eb-kelimeler">' + l.map(function (x) {
        return '<li><button type="button" class="eb-kelime kelime-ses" data-ses="' + esc(x.k.ses) + '" aria-label="' + esc(yazi(x.k)) + ' · ' + L('Luister', 'Dinle', 'Listen', 'Anhören') + '"><span class="ar eb-yazi" lang="ar">' + kumeCiz(x.kume, true) + '</span></button>' + ebKaynak(x.k) + '</li>';
      }).join('') + '</ul>' +
      '<section class="blok eb-oyun"><h3>' + L('Vind de cezm', 'Cezmli harfi bul', 'Find the sukun', 'Finde das Sukun') + '</h3>' +
      '<p class="eb-oyun-not">' + L('Tik op de letter met een cezm.', 'Cezmli harfe dokun.', 'Tap the letter with a sukun.', 'Tippe auf den Buchstaben mit Sukun.') + '</p><div class="eb-oyun-yer"></div></section></div>';
    govde.querySelector('.cezm-hece').addEventListener('click', function () { heceSoyle(ik[0].harfId, ik[0].hareke); });
    var yer = govde.querySelector('.eb-oyun-yer');
    function oyun() {
      var sira = karistir(l.slice()), TUR = Math.min(8, sira.length), n = 0, dogru = 0;
      function soru() {
        if (!gecerli) return;
        var x = sira[n], hata = 0, kalan = x.kume.filter(function (k) { return k.sakin; }).length, bitti = false;
        yer.innerHTML = '<p class="sayac">' + (n + 1) + ' van ' + TUR + '</p>' +
          '<p class="eb-hedef cezm-hedef ar eb-yazi" lang="ar">' + kumeCiz(x.kume, false, true) + '</p>' +
          '<p class="eb-sonuc" aria-live="polite">' + (kalan > 1 ? L('Er zijn ' + kalan + ' letters met een cezm.', 'Bu kelimede ' + kalan + ' cezmli harf var.', 'This word has ' + kalan + ' letters with a sukun.', 'Dieses Wort hat ' + kalan + ' Buchstaben mit Sukun.') : '') + '</p>';
        function dokun(s) {
          if (bitti || s.classList.contains('bulundu')) return;
          var k = x.kume[+s.dataset.i];
          if (k.sakin) {
            s.classList.add('sukun', 'bulundu'); kalan--;
            if (kalan > 0) { if (window.SES) SES.cal('dogru'); return; }
            bitti = true; if (!hata) dogru++; n++;
            yer.querySelector('.eb-sonuc').innerHTML = '<b>' + (hata ? L('Goed!', 'Doğru!', 'Correct!', 'Richtig!') : L('Heel goed!', 'Aferin!', 'Well done!', 'Super!')) + '</b> · ' + esc(yazi(x.k));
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
  // Ad, simge, üst şerit
  // =========================================================
  function UYGULAMA_ADI() { return DIL === 'tr' ? 'Hikmet Çocuk' : 'Hikmet Kids'; }
  var AMBLEM = '<svg class="amblem" viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="12" fill="currentColor" opacity=".14"/>' +
    '<path fill="currentColor" d="M7 14.5c5.6-2 11-1.4 16 1.8v19.2c-5-3-10.4-3.6-16-1.6zM41 14.5c-5.6-2-11-1.4-16 1.8v19.2c5-3 10.4-3.6 16-1.6z"/>' +
    '<path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M12 37.5l24 6.5M36 37.5l-24 6.5"/>' +
    '<path class="hilal" d="M24.6 3.6a4.4 4.4 0 1 0 3.3 7.1 3.6 3.6 0 0 1-3.3-7.1z"/></svg>';
  var DUNYA = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.9 5.6 3.9 9s-1.3 6.4-3.9 9c-2.6-2.6-3.9-5.6-3.9-9S9.4 5.6 12 3z"/></svg>';
  function dilDugmesi() {
    return '<a class="dil-d" href="#/dil" aria-label="' + L('Taal', 'Dil', 'Language', 'Sprache') + '">' + DUNYA + '<span>' + (DIL || 'en').toUpperCase() + '</span></a>';
  }
  function ustArac() {               // sağ üst: dil ve ses düğmeleri
    var kap = ust.querySelector('.kap');
    if (!kap) return;
    var y = document.createElement('span');
    y.className = 'ust-arac';
    y.innerHTML = dilDugmesi();
    if (window.SES) y.appendChild(SES.dugme());
    kap.appendChild(y);
  }
  function ustGeri(geriAdres, ad) {
    ust.className = 'ust';
    ust.innerHTML = '<div class="kap"><a class="geri" href="' + geriAdres + '">‹ ' + L('Terug', 'Geri', 'Back', 'Zurück') + '</a>' +
      '<span class="marka kucuk">' + ad + '</span></div>';
  }
  function altYazi() {
    var alt = document.getElementById('alt');
    if (!alt) return;
    alt.innerHTML = '<p>' + L('Geen account, geen reclame. Je voortgang blijft op dit apparaat.', 'Hesap yok, reklam yok. İlerlemen bu cihazda kalır.',
      'No account, no ads. Your progress stays on this device.', 'Kein Konto, keine Werbung. Dein Fortschritt bleibt auf diesem Gerät.') +
      ' <a href="#/hakkinda">' + L('Over deze app en privacy', 'Uygulama hakkında ve gizlilik', 'About this app and privacy', 'Über diese App und Datenschutz') + '</a></p>' +
      '<p class="kunye">' + L('Koranrecitatie via Quran.com (Quran Foundation).', 'Kur’an sesleri Quran.com’dan (Quran Foundation).', 'Quran recitation via Quran.com (Quran Foundation).', 'Koranrezitation über Quran.com (Quran Foundation).') + '</p>';
  }

  // =========================================================
  // Dil seçimi (#/dil). İlk açılışta da bu sayfa gelir.
  // =========================================================
  function dilSayfasi() {
    document.title = 'Hikmet Kids · Hikmet Çocuk';
    ust.className = 'ust bant';
    ust.innerHTML = '<div class="kap"><span class="marka">' + AMBLEM + '<span>Hikmet Kids<small>Hikmet Çocuk</small></span></span></div>';
    govde.innerHTML = '<div class="dil-sayfa"><h1>Choose your language<small lang="tr">Dilini seç</small><small lang="nl">Kies je taal</small><small lang="de">Wähle deine Sprache</small></h1>' +
      '<ul class="dil-liste">' + DILLER.map(function (d) {
        return '<li><button type="button" class="dil-sec" data-dil="' + d[0] + '" lang="' + d[0] + '" aria-pressed="' + (d[0] === DIL) + '"><b>' + d[1] + '</b><span>' + d[0].toUpperCase() + '</span></button></li>';
      }).join('') + '</ul></div>';
    govde.querySelectorAll('.dil-sec').forEach(function (b) {
      b.addEventListener('click', function () {
        yaz('hc-dil', b.dataset.dil);
        location.hash = '#/';
        location.reload();
      });
    });
  }

  // =========================================================
  // Hakkında ve gizlilik (#/hakkinda): mağazalar için de bu sayfanın metni kullanılır.
  // =========================================================
  function hakkindaSayfasi() {
    var baslik = L('Over deze app', 'Uygulama hakkında', 'About this app', 'Über diese App');
    document.title = baslik + ' · ' + UYGULAMA_ADI();
    ustGeri('#/', baslik);
    var M = [
      ['📖', L('Wat is het?', 'Nedir?', 'What is it?', 'Was ist das?'),
        L('Een gratis app waarmee kinderen de Koran leren lezen: de Arabische letters (Elif-Ba), de tecvidregels en dua’s en sûres uit het hoofd. Met spelletjes, sterren en badges.',
          'Çocukların Kur’an okumayı öğrendiği ücretsiz bir uygulama: Arap harfleri (Elif-Ba), tecvid kuralları, dua ve sûre ezberi. Oyunlar, yıldızlar ve rozetlerle.',
          'A free app that helps children learn to read the Quran: the Arabic letters, the tajweed rules, and duas and surahs by heart. With games, stars and badges.',
          'Eine kostenlose App, mit der Kinder den Koran lesen lernen: die arabischen Buchstaben, die Tadschwid-Regeln und Bittgebete und Suren auswendig. Mit Spielen, Sternen und Abzeichen.')],
      ['🛡️', L('Privacy', 'Gizlilik', 'Privacy', 'Datenschutz'),
        L('Er is geen account en we verzamelen geen gegevens. Sterren, badges, markeringen en je ezberkaart blijven alleen op dit apparaat. Er zit geen reclame en geen analysesoftware in de app.',
          'Hesap yok, hiçbir bilgi toplanmaz. Yıldızlar, rozetler, işaretler ve ezber karnen sadece bu cihazda kalır. Uygulamada reklam ve analiz yazılımı yok.',
          'There is no account and we collect no data. Stars, badges, highlights and your memorisation card stay on this device only. There are no ads and no analytics in the app.',
          'Es gibt kein Konto und wir sammeln keine Daten. Sterne, Abzeichen, Markierungen und deine Auswendig-Karte bleiben nur auf diesem Gerät. Die App enthält keine Werbung und keine Analyse-Software.')],
      ['🔊', L('Koranrecitatie', 'Kur’an sesleri', 'Quran recitation', 'Koranrezitation'),
        L('Als je een Koranfragment afspeelt, haalt je apparaat het geluid op bij de server van Quran.com (Quran Foundation). Losse woorden komen uit de woord-voor-woord-opnames van Quran.com; âyets van Mahmud Halil el-Husarî (muallim). De letter- en lettergreepklanken zitten in de app.',
          'Bir Kur’an sesini dinlediğinde cihazın sesi Quran.com’un (Quran Foundation) sunucusundan alır. Tek kelimeler Quran.com’un kelime kelime kaydından, âyetler Mahmud Halil el-Husarî’nin öğretici (muallim) kıraatinden. Harf ve hece sesleri uygulamanın içinde.',
          'When you play a piece of Quran recitation, your device fetches the audio from the Quran.com (Quran Foundation) server. Single words come from the Quran.com word-by-word recordings; verses are recited by Mahmoud Khalil Al-Husary (muallim). The letter and syllable sounds are inside the app.',
          'Wenn du eine Koranstelle abspielst, holt dein Gerät den Ton vom Server von Quran.com (Quran Foundation). Einzelne Wörter stammen aus den Wort-für-Wort-Aufnahmen von Quran.com, Verse rezitiert Mahmoud Khalil Al-Husary (muallim). Die Buchstaben- und Silbenklänge sind in der App.')],
      ['👪', L('Voor ouders', 'Anne ve babalar için', 'For parents', 'Für Eltern'),
        L('De betekenissen van âyets en dua’s zijn een uitleg van de betekenis, geen vervanging van de Arabische tekst. Laat je kind de sûres ook voorlezen aan jou of aan een leraar.',
          'Âyet ve duaların anlamları, anlamın açıklamasıdır; Arapça metnin yerini tutmaz. Çocuğunun sûreleri sana ya da bir hocaya da okumasını sağla.',
          'The meanings of verses and duas explain the meaning; they do not replace the Arabic text. Let your child also recite the surahs to you or to a teacher.',
          'Die Bedeutungen der Verse und Bittgebete erklären den Sinn; sie ersetzen den arabischen Text nicht. Lass dein Kind die Suren auch dir oder einem Lehrer vortragen.')],
    ];
    govde.innerHTML = '<div class="rehber"><h1>' + baslik + '</h1>' +
      '<ul class="rehber-liste">' + M.map(function (m) {
        return '<li><span class="rehber-simge" aria-hidden="true">' + m[0] + '</span><div><h2>' + m[1] + '</h2><p>' + m[2] + '</p></div></li>';
      }).join('') + '</ul>' +
      '<p class="not">' + L('Lettertypen: Amiri, Scheherazade New, Figtree en Bricolage Grotesque (SIL Open Font License).', 'Yazı tipleri: Amiri, Scheherazade New, Figtree ve Bricolage Grotesque (SIL Open Font License).',
        'Fonts: Amiri, Scheherazade New, Figtree and Bricolage Grotesque (SIL Open Font License).', 'Schriftarten: Amiri, Scheherazade New, Figtree und Bricolage Grotesque (SIL Open Font License).') + '</p>' +
      '<p class="not">' + L('Een fout gezien? Meld het ons:', 'Bir hata mı gördün? Bize bildir:', 'Spotted a mistake? Let us know:', 'Einen Fehler gefunden? Sag uns Bescheid:') +
      ' <a href="https://github.com/TecvidDedektif/hikmet-cocuk/issues" target="_blank" rel="noopener">GitHub</a></p>' +
      '<p><a class="dugme" href="#/dil">' + DUNYA + ' ' + L('Taal wijzigen', 'Dili değiştir', 'Change language', 'Sprache ändern') + '</a></p></div>';
  }

  // =========================================================
  // Ana sayfa
  // =========================================================
  function anaSayfa() {
    document.title = UYGULAMA_ADI();
    ust.className = 'ust bant';
    ust.innerHTML = '<div class="kap"><a class="marka" href="#/">' + AMBLEM + '<span>' + UYGULAMA_ADI() +
      '<small>' + L('Leer de Koran lezen', 'Kur’an okumayı öğren', 'Learn to read the Quran', 'Lerne den Koran lesen') + '</small></span></a></div>';
    govde.innerHTML = '<div class="ana"><h1>' + L('Selam! Wat ga je vandaag leren?', 'Selam! Bugün ne öğreneceksin?', 'Salam! What will you learn today?', 'Salam! Was lernst du heute?') + '</h1>' +
      '<p class="giris">' + L('Begin bij de letters, ontdek de tecvid en leer dua’s en sûres uit het hoofd. Verdien sterren en badges.',
        'Harflerle başla, tecvidi keşfet, dua ve sûre ezberle. Yıldız ve rozet topla.',
        'Start with the letters, discover tajweed and learn duas and surahs by heart. Earn stars and badges.',
        'Fang mit den Buchstaben an, entdecke Tadschwid und lerne Bittgebete und Suren auswendig. Sammle Sterne und Abzeichen.') + '</p>' +
      (hatalar.length ? '<div class="hata">' + hatalar.map(esc).join('<br>') + '</div>' : '') +
      elifbaSeridi() +
      (D.tecvid ? '<a class="yaris-serit tecvid-serit" href="#/tecvid"><span>' + L('Tecvid: de regels van het mooie lezen', 'Tecvid: güzel okumanın kuralları', 'Tajweed: the rules of beautiful recitation', 'Tadschwid: die Regeln des schönen Lesens') +
        '<small>' + L('Uitleg, voorbeelden en spelletjes', 'Anlatım, örnekler ve oyunlar', 'Explanations, examples and games', 'Erklärungen, Beispiele und Spiele') + '</small></span><span class="ok" aria-hidden="true">›</span></a>' : '') +
      ezberSeridi() + rozetSeridi() + '</div>';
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
    });
  }

  // =========================================================
  // Tecvid bölümü: bütün kurallar tek yerde (tecvid/kurallar.js)
  // =========================================================
  var TECVID_AD = L('Tecvid', 'Tecvid', 'Tajweed', 'Tadschwid');
  function tecvidKarisikBlok() {
    var gorulen = {}, kelimeler = [], turler = [];
    D.tecvid.kurallar.forEach(function (k) {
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
    return { tur: 'medd', baslik: { nl: 'Gemengde herhaling: welke medd?', tr: 'Karışık tekrar: hangi med?', en: 'Mixed review: which madd?', de: 'Gemischte Wiederholung: welches Madd?' },
      secenekler: turler, kelimeler: kelimeler, adet: turler.length * 3 };
  }
  function tecvidAna() {
    var T = D.tecvid;
    document.title = TECVID_AD + ' · ' + UYGULAMA_ADI();
    ustGeri('#/', TECVID_AD);
    var karisik = tecvidKarisikBlok();
    var ky = yildizlar['tecvid:karisik:0'] || 0;
    govde.innerHTML = '<div class="tecvid-ana"><h1>' + L('Tecvid: alle regels', 'Tecvid: bütün kurallar', 'Tajweed: all the rules', 'Tadschwid: alle Regeln') + '</h1>' +
      '<p class="giris">' + L('De regels op volgorde. Elke regel heeft uitleg, voorbeelden en een spel.', 'Kurallar sırasıyla. Her kuralın anlatımı, örnekleri ve oyunu var.',
        'The rules in order. Each rule has an explanation, examples and a game.', 'Die Regeln der Reihe nach. Jede Regel hat eine Erklärung, Beispiele und ein Spiel.') + '</p>' +
      '<a class="zor-kart" href="#/tecvid/karisik"><span class="zor-yazi"><b>' + L('Gemengde herhaling', 'Karışık tekrar', 'Mixed review', 'Gemischte Wiederholung') + '</b>' +
      '<span>' + L(karisik.adet + ' woorden van alle regels door elkaar.', 'Bütün kurallardan karışık ' + karisik.adet + ' kelime.', karisik.adet + ' words from all the rules, mixed up.', karisik.adet + ' Wörter aus allen Regeln, gemischt.') + '</span></span>' +
      '<span class="tecvid-y">' + yildizCiz(ky) + '</span><span class="ok" aria-hidden="true">›</span></a>' +
      '<ol class="kural-liste">' + T.kurallar.map(function (k, i) {
        var y = haftaYildizi({ id: 'tecvid', konular: [k] });
        return '<li><a class="kural-kart" href="#/tecvid/' + esc(k.id) + '"><span class="kural-no">' + (i + 1) + '</span>' +
          '<span class="kural-bilgi"><b>' + yazi(k.ad) + '</b>' +
          '<span class="kural-alt">' + (y.toplam ? yildizSayac(y.kazanilan, y.toplam) : '') + '</span></span><span class="ok" aria-hidden="true">›</span></a></li>';
      }).join('') + '</ol></div>';
  }
  function tecvidKural(kural) {
    var T = D.tecvid, i = T.kurallar.indexOf(kural), onceki = T.kurallar[i - 1], sonraki = T.kurallar[i + 1];
    acik = { hafta: 'tecvid', konu: kural.id };
    document.title = yazi(kural.ad) + ' · ' + TECVID_AD;
    ustGeri('#/tecvid', L('Regel', 'Kural', 'Rule', 'Regel') + ' ' + (i + 1) + ' / ' + T.kurallar.length);
    govde.innerHTML = '<article class="konu renk-kuran"><header class="konu-bas"><h1>' + yazi(kural.ad) + '</h1></header>' +
      bloklariCiz(kural.bloklar) +
      '<nav class="kural-gezinti">' +
      (onceki ? '<a class="dugme" href="#/tecvid/' + esc(onceki.id) + '">‹ ' + yazi(onceki.kisa) + '</a>' : '<span></span>') +
      (sonraki ? '<a class="dugme ana" href="#/tecvid/' + esc(sonraki.id) + '">' + yazi(sonraki.kisa) + ' ›</a>'
               : '<a class="dugme ana" href="#/tecvid/karisik">' + L('Gemengde herhaling', 'Karışık tekrar', 'Mixed review', 'Gemischte Wiederholung') + ' ›</a>') +
      '</nav></article>';
    bloklariKur(kural.bloklar, 'tecvid', kural.id);
    isaretleriUygula(govde);
    kalemGoster(true);
  }
  function tecvidKarisik() {
    acik = null;
    var ad = L('Gemengde herhaling', 'Karışık tekrar', 'Mixed review', 'Gemischte Wiederholung');
    document.title = ad + ' · ' + TECVID_AD;
    ustGeri('#/tecvid', TECVID_AD);
    var b = tecvidKarisikBlok();
    govde.innerHTML = '<article class="konu renk-kuran"><header class="konu-bas"><h1>' + ad + '</h1></header>' +
      '<p class="giris">' + L('Woorden van alle regels door elkaar. Elke keer andere woorden.', 'Bütün kurallardan karışık kelimeler. Her seferinde başka kelimeler gelir.',
        'Words from all the rules, mixed up. Different words every time.', 'Wörter aus allen Regeln, gemischt. Jedes Mal andere Wörter.') + '</p>' +
      BLOK.medd(b, { bi: 0 }) + '</article>';
    bloklariKur([b], 'tecvid', 'karisik');
  }

  // =========================================================
  // Yönlendirme
  // =========================================================
  var hatalar = [];
  function yonlendir() {
    temizlik.forEach(function (f) { f(); });
    temizlik = [];
    kelimeSusur();
    var p = location.hash.split('/');
    acik = null;
    kalemGoster(false);
    if (!DIL || p[1] === 'dil') { dilSayfasi(); window.scrollTo(0, 0); return; }
    if (p[1] === 'tecvid' && D.tecvid) {
      var kural = D.tecvid.kurallar.filter(function (k) { return k.id === p[2]; })[0];
      if (kural) tecvidKural(kural);
      else if (p[2] === 'karisik') tecvidKarisik();
      else tecvidAna();
    }
    else if (p[1] === 'rozetler') rozetSayfasi();
    else if (p[1] === 'ezber') ezberSayfasi(p[2]);
    else if (p[1] === 'elifba') elifbaSayfasi(p[2], p[3]);
    else if (p[1] === 'hakkinda') hakkindaSayfasi();
    else anaSayfa();
    ustArac();
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', yonlendir);

  window.addEventListener('error', function (e) {
    var f = e.filename || '';
    ['tecvid/', 'elifba/', 'ezber/'].forEach(function (k) {
      if (f.indexOf('/' + k) !== -1) hatalar.push(k + f.split('/' + k)[1] + ', ' + e.lineno + ': ' + e.message);
    });
  });

  document.addEventListener('DOMContentLoaded', function () {
    document.documentElement.lang = DIL || 'en';
    // Harf adları: İngilizce ve Almancada Arapça adları (Alif, Ba, Ta …), öbür dillerde Elif-Ba adları
    harfListe().forEach(function (h) { if (h[DIL]) h.ad = h[DIL]; });
    altYazi();
    yonlendir();
    rozetKontrol(true);             // daha önce kazanılmış ama henüz kaydedilmemiş rozetler (sessizce)
  });
})();
