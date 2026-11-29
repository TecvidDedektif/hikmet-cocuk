# Husarî'nin muallim kaydında bir âyetin ya da kelimelerin yerini (saniye) Quran.com'un kelime zamanlarından bulur;
# çıktıyı tecvid/sesler.js içindeki SES_KAYNAK listesine eklersin. Ses dosyası indirilmez, kesilmez.
#
#   python3 husari_zaman.py 112:1            → "ayet/112-1": [112, baş, son]
#   python3 husari_zaman.py 36:14:8-9        → "36-14-8-9": [36, baş, son]   (iki kelime birlikte)
#
# Quran.com zamanları bazen bir kelimeyi kısa alır; listeye eklemeden önce dinle (sitede "Dinle" düğmesi).
# Uçlara pay: başa 0,03 sn, sona 0,08 sn. Âyetin ortasında uzun durak varsa iki parça yaz:
# [sûre, baş1, son1, baş2, son2] (site araya 0,7 sn koyar).
import sys, json, urllib.request
for arg in sys.argv[1:]:
    p = arg.split(':'); s, a = int(p[0]), int(p[1])
    u = 'https://api.qurancdn.com/api/qdc/audio/reciters/12/audio_files?chapter=%d&segments=true' % s
    v = {x['verse_key']: x for x in json.load(urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0 (husari_zaman.py)'})))['audio_files'][0]['verse_timings']}['%d:%d' % (s, a)]
    if len(p) == 2:
        bas, son, ad = v['timestamp_from'] / 1000, v['timestamp_to'] / 1000, 'ayet/%d-%d' % (s, a)
    else:
        k = [int(x) for x in p[2].split('-')]; seg = {int(x[0]): x for x in v['segments']}
        bas, son, ad = seg[k[0]][1] / 1000 - 0.03, seg[k[-1]][2] / 1000 + 0.08, '%d-%d-%s' % (s, a, p[2])
    print('  "%s": [%d, %.3f, %.3f],' % (ad, s, bas, son))
