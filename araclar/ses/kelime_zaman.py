#!/usr/bin/env python3
"""Âyetlerde sarı kelime takibi için kelime zamanlarını Quran.com'dan alır.

tecvid/sesler.js içindeki her "ayet/<sûre>-<âyet>" kaydı Husarî'nin muallim sûre kaydından
çalınır. Quran.com aynı kayıt (okuyan 12) için her kelimenin başlangıç ve bitişini verir.
Bu betik o zamanları indirir ve tecvid/zamanlar.js dosyasını yazar:

    window.AYET_ZAMAN = { "110-1": [[0.0, 2.74], [2.74, 3.05], ...], ... }

Saniye cinsinden, sûre dosyasının başından; dizideki sıra âyetteki kelime sırasıdır.
Yeni bir sûre eklenince bu betiği yeniden çalıştır:  python3 araclar/ses/kelime_zaman.py
"""
import json
import os
import re
import subprocess

KOK = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OKUYAN = 12  # Mahmud Halil el-Husarî, muallim
ADRES = 'https://api.qurancdn.com/api/qdc/audio/reciters/{o}/audio_files?chapter={s}&segments=true'


def ayetler():
    metin = open(os.path.join(KOK, 'tecvid', 'sesler.js'), encoding='utf-8').read()
    return sorted({(int(s), int(a)) for s, a in re.findall(r'"ayet/(\d+)-(\d+)"', metin)})


def main():
    istenen = ayetler()
    sonuc = {}
    for sure in sorted({s for s, _ in istenen}):
        # curl ile indirilir (Python'un kendi isteğini sunucu reddediyor)
        veri = json.loads(subprocess.run(['curl', '-sf', '-m', '30', ADRES.format(o=OKUYAN, s=sure)],
                                         check=True, capture_output=True).stdout)
        for v in veri['audio_files'][0]['verse_timings']:
            s, a = (int(x) for x in v['verse_key'].split(':'))
            if (s, a) not in istenen:
                continue
            parcalar = sorted(v['segments'], key=lambda x: x[0])
            sonuc['%d-%d' % (s, a)] = [[round(p[1] / 1000, 2), round(p[2] / 1000, 2)] for p in parcalar if len(p) >= 3]
    satirlar = ',\n'.join('  "%s": %s' % (k, json.dumps(sonuc[k])) for k in sorted(sonuc, key=lambda k: tuple(int(x) for x in k.split('-'))))
    yazi = ('/* Âyetlerde sarı kelime takibi: her kelimenin sûre kaydındaki başı ve sonu (saniye).\n'
            '   Kaynak: Quran.com (Quran Foundation), Husarî muallim kaydının kelime zamanları.\n'
            '   Bu dosyayı elle değiştirme; araclar/ses/kelime_zaman.py yeniden yazar. */\n'
            'window.AYET_ZAMAN = {\n' + satirlar + '\n};\n')
    open(os.path.join(KOK, 'tecvid', 'zamanlar.js'), 'w', encoding='utf-8').write(yazi)
    print(len(sonuc), 'âyet yazıldı')


if __name__ == '__main__':
    main()
