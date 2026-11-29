# Elif-Ba harf adlarının sesini üretir: ses/harf/<id>.mp3 (Türkçe Elif-Ba okunuşu: "Elif, Be, Te, Se, Cim …").
#
# Ses motoru: Piper (pip install piper-tts), Türkçe "fahrettin" sesi (tr_TR-fahrettin-medium; veri seti CC0).
# Model dosyaları (tr_TR-fahrettin-medium.onnx ve .onnx.json) rhasspy/piper-voices deposundan indirilir.
#
#   python3 harf_ses.py <model.onnx> <çıkış klasörü, ör. ../../ses/harf> [hız=1.35] [sadece=be,te]
#
# Tek heceli adlar ("Be.") tek başına söyletilince sonu kesik çıkıyor. Bu yüzden "Harfin adı: Be." cümlesi
# söyletilir ve iki noktadan sonraki duraklamadan itibaren son kelime kesilir. Duraklama çıkmazsa ya da kelime
# çok kısa kalırsa başka bir kalıpla yeniden denenir (ses motoru her seferinde biraz farklı okur).
# Sonra: başı ve sonu temizlenir, en yüksek nokta -1 dB'e getirilir, başa 60 ms, sona 200 ms sessizlik
# eklenir, 44,1 kHz mono 64 kbps mp3 yazılır (sitedeki diğer seslerle aynı biçim). Gerekenler: ffmpeg.
import sys, wave, struct, math, os, subprocess, tempfile
from piper import PiperVoice, SynthesisConfig

ADLAR = [('elif','Elif'),('be','Be'),('te','Te'),('se','Se'),('cim','Cim'),('ha','Ha'),('hi','Hı'),('dal','Dal'),
 ('zel','Zel'),('ra','Ra'),('ze','Ze'),('sin','Sin'),('shin','Şın'),('sad','Sad'),('dad','Dad'),('ti','Tı'),('zi','Zı'),
 ('ayn','Ayn'),('gayn','Gayn'),('fe','Fe'),('kaf','Kaf'),('kef','Kef'),('lam','Lam'),('mim','Mim'),('nun','Nun'),
 ('vav','Vav'),('he','He'),('lamelif','Lamelif'),('ye','Ye')]
KALIP = ['Harfin adı: {}.', 'Bu harfin adı: {}.', 'Adı: {}.', 'Harfin adı; {}.']

model, cikis = sys.argv[1], sys.argv[2]
hiz = float(sys.argv[3]) if len(sys.argv) > 3 else 1.35
sadece = sys.argv[4].split(',') if len(sys.argv) > 4 else None
v = PiperVoice.load(model)
cfg = SynthesisConfig(length_scale=hiz, noise_scale=0.5, noise_w_scale=0.6)
os.makedirs(cikis, exist_ok=True)
gecici = tempfile.mkdtemp()


def zarf(db):
    return ''.join(' ' if e < -50 else '.' if e < -35 else 'o' if e < -20 else 'O' for e in db)


def ffmpeg(*a):
    return subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-y', *a], capture_output=True, text=True).stderr


def kes(i, a):
    c = os.path.join(gecici, 'c.wav')
    for deneme in range(16):
        with wave.open(c, 'wb') as w:
            v.synthesize_wav(KALIP[deneme % len(KALIP)].format(a), w, syn_config=cfg)
        w = wave.open(c); n = w.getnframes(); sr = w.getframerate()
        x = struct.unpack('<%dh' % n, w.readframes(n)); hop = sr // 100
        db = [20 * math.log10(max(1e-9, math.sqrt(sum(s * s for s in x[k:k + hop]) / hop) / 32768)) for k in range(0, n - hop, hop)]
        sesli = [e > -45 for e in db]
        ilk = min(k for k, s in enumerate(sesli) if s)
        son = max(k for k, s in enumerate(sesli) if s)
        bosluk, k = [], ilk                      # iç sessizlikler: (başlangıç, uzunluk), 10 ms'lik çerçeve
        while k < son:
            if not sesli[k]:
                b = k
                while k < son and not sesli[k]: k += 1
                bosluk.append((b, k - b))
            k += 1
        if not bosluk: continue
        b, u = max(bosluk, key=lambda t: t[1])   # en uzun duraklama = iki noktadan sonrası
        if u < 7 or (son - (b + u)) < (17 if len(a) <= 2 else 22): continue
        bas = max(0, (b + u) * hop - int(0.03 * sr)); bit = min(n, (son + 4) * hop)
        kelime = os.path.join(gecici, i + '.wav')
        with wave.open(kelime, 'wb') as o:
            o.setnchannels(1); o.setsampwidth(2); o.setframerate(sr)
            o.writeframes(struct.pack('<%dh' % (bit - bas), *x[bas:bit]))
        temiz = os.path.join(gecici, i + '_t.wav')
        ffmpeg('-i', kelime, '-af', 'silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.03,areverse,'
               'silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.05,areverse,aresample=44100', '-ac', '1', temiz)
        tepe = float(ffmpeg('-i', temiz, '-af', 'volumedetect', '-f', 'null', '-').split('max_volume: ')[1].split(' dB')[0])
        ffmpeg('-i', temiz, '-af', f'volume={-1.0 - tepe:.2f}dB,adelay=60,apad=pad_dur=0.2', '-ac', '1', '-ar', '44100',
               '-c:a', 'libmp3lame', '-b:a', '64k', os.path.join(cikis, i + '.mp3'))
        print(f'{i:8s} deneme={deneme} duraklama={u * 10}ms kelime={(bit - bas) / sr:.2f}s  ' + zarf(db[bas // hop:bit // hop]))
        return
    print(i, 'OLMADI: elle bak')


for i, a in ADLAR:
    if not sadece or i in sadece: kes(i, a)
