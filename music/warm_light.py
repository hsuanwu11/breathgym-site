"""休息畫面音樂〈微光〉：原創旋律與和聲。
樂器音色用 MuseScore General SoundFont（MIT 授權與公有領域取樣，可自由使用、可商用）。
需要：fluidsynth、musescore-general-soundfont、mido、scipy、ffmpeg
執行：python3 music/warm_light.py → /tmp/weiguang-piano.mp3、/tmp/weiguang-guitar.mp3"""
import subprocess
import wave

import mido
import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

SR = 44100
T = 128
BPM = 66
B = 60 / BPM
SF = '/usr/share/sounds/sf3/MuseScore_General_Full.sf3'
rng = np.random.default_rng(5)

# 和弦：低音、中音（分解和弦）、弦樂
C = {
    'G': (43, [50, 55, 59], [55, 62, 67, 71]),
    'D/F#': (42, [50, 57, 62], [54, 62, 66, 69]),
    'Em': (40, [47, 55, 59], [55, 59, 64, 71]),
    'Bm': (47, [54, 59, 62], [54, 59, 62, 66]),
    'C': (48, [55, 60, 64], [55, 60, 64, 67]),
    'G/B': (47, [55, 59, 62], [55, 59, 62, 67]),
    'Am': (45, [52, 57, 60], [57, 60, 64, 67]),
    'D': (50, [57, 62, 66], [57, 62, 66, 69]),
    'Dsus': (50, [57, 62, 67], [57, 62, 67, 69]),
    'Cmaj': (48, [55, 59, 64], [55, 59, 64, 67]),
}
A = ['G', 'D/F#', 'Em', 'Bm', 'C', 'G/B', 'Am', 'D']
BS = ['C', 'D', 'Bm', 'Em', 'C', 'G/B', 'Am', ('Dsus', 'D')]
bars = (['G', 'Cmaj'] + A + A[:6] + [('Am', 'D'), 'G'] + BS
        + ['G', 'D/F#', 'Em', 'Bm', 'C', ('Am', 'D'), 'G'])

# 旋律：每小節一串「第幾拍,長度,音高」
MA = ['0,2,71 2,1,74 3,1,79',
      '0,1.5,78 1.5,.5,76 2,2,74',
      '0,1,76 1,.5,74 1.5,.5,71 2,2,74',
      '0,1.5,74 1.5,.5,71 2,2,69',
      '0,1,67 1,1,72 2,1.5,76 3.5,.5,74',
      '0,2,74 2,1,71 3,1,67',
      '0,1,69 1,1,72 2,1.5,71 3.5,.5,69',
      '0,3,69 3,1,71']
MA2 = MA[:6] + ['0,1,72 1,1,71 2,1.5,69 3.5,.5,66', '0,3.5,67']
MB = ['0,1.5,76 1.5,.5,74 2,2,79',
      '0,1.5,78 1.5,.5,76 2,2,74',
      '0,1,74 1,1,78 2,1.5,81 3.5,.5,79',
      '0,3,79 3,1,76',
      '0,1.5,76 1.5,.5,74 2,1,72 3,1,76',
      '0,1.5,74 1.5,.5,71 2,2,67',
      '0,1,69 1,1,71 2,1,72 3,1,76',
      '0,2,74 2,1.5,69 3.5,.5,69']
MC = MA[:4] + ['0,1,67 1,1,72 2,2,76', '0,1,72 1,1,71 2,1,69 3,1,66', '0,4,67']
mel = ['', '3,1,74'] + MA + MA2 + MB + MC
assert len(bars) == len(mel) == 33


def notes(s):
    return [tuple(map(float, x.split(','))) for x in s.split()]


def clock(b):
    """拍 → 秒；最後三小節稍微放慢"""
    e = 120
    return b * B if b < e else e * B + (b - e) * B + .018 * (b - e) ** 2 * B


def dyn(i):
    if i < 2:
        return .75
    if i < 10:
        return .86
    if i < 18:
        return .93
    if i < 26:
        return 1.04
    return .86 - .03 * max(0, i - 29)


def hum(s):
    return rng.normal(0, s)


def render(name, prog, ev):
    """ev：(開始秒, 長度秒, 音高, 力度)"""
    mid = mido.MidiFile(ticks_per_beat=480)
    tr = mido.MidiTrack()
    mid.tracks.append(tr)
    tr.append(mido.MetaMessage('set_tempo', tempo=500000))
    m = [(0, 0, mido.Message('program_change', program=prog))]
    for a, d, p, v in ev:
        a = max(.02, a)
        v = int(np.clip(v, 8, 110))
        m.append((a, 3, mido.Message('note_on', note=int(p), velocity=v)))
        m.append((a + d, 2, mido.Message('note_off', note=int(p))))
    last = 0
    for a, _, x in sorted(m, key=lambda z: (z[0], z[1])):
        k = round(a * 960)
        tr.append(x.copy(time=k - last))
        last = k
    mid.save(f'/tmp/{name}.mid')
    subprocess.run(['fluidsynth', '-ni', '-q', '-R', '0', '-C', '0', '-g', '.8', '-r', str(SR),
                    '-F', f'/tmp/{name}.wav', SF, f'/tmp/{name}.mid'],
                   check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    w = wave.open(f'/tmp/{name}.wav')
    x = np.frombuffer(w.readframes(w.getnframes()), '<i2').reshape(-1, 2).T / 32768
    o = np.zeros((2, SR * T))
    k = min(o.shape[1], x.shape[1])
    o[:, :k] = x[:, :k]
    return o


def seg(b):
    return [(0, 4, b)] if isinstance(b, str) else [(0, 2, b[0]), (2, 2, b[1])]


def melody(v, over=.12):
    out = []
    for i, s in enumerate(mel):
        for b, d, p in notes(s):
            a, e = clock(i * 4 + b), clock(i * 4 + b + d)
            out.append((a + .012 + hum(.009), e - a + over, p,
                        (v + (p - 72) * .9 + (3 if b == 0 else 0) + hum(2)) * dyn(i)))
    return out


def arp(v, pat, ring):
    out = []
    for i, b in enumerate(bars):
        if i == 32:
            for j, p in enumerate([43, 50, 55, 59, 62]):
                out.append((clock(128) + j * .09, 7, p, v * .85))
            break
        for s, l, c in seg(b):
            bass, mid, _ = C[c]
            top = mid[0] + 12 if mid[0] + 12 < 70 else mid[0]
            tones = [bass] + mid + [top]
            end = clock(i * 4 + s + l)
            for j, k in enumerate(pat[:int(l * 2)]):
                a = clock(i * 4 + s + j * .5)
                out.append((a + hum(.008), end - a + ring, tones[k],
                            (v + (5 if j == 0 else -3 if j % 2 else 0) + hum(2)) * dyn(i)))
    return out


def pad(v, frm=2):
    out = []
    x = .35
    for i, b in enumerate(bars):
        if i < frm:
            continue
        for s, l, c in seg(b):
            a = clock(i * 4 + s)
            e = clock(i * 4 + s + l) if i < 32 else a + 6
            for p in C[c][2]:
                out.append((a - x * .5, e - a + x, p, v * dyn(i)))
    return out


def bassline(v, frm=10):
    out = []
    for i, b in enumerate(bars):
        if i < frm:
            continue
        for s, l, c in seg(b):
            a = clock(i * 4 + s)
            e = clock(i * 4 + s + l) if i < 32 else a + 6
            out.append((a - .05, e - a, C[c][0], v * dyn(i)))
    return out


def lowpass(x, f):
    return sosfilt(butter(1, f, fs=SR, output='sos'), x, axis=1)


def hall(x):
    """柔和的廳堂殘響"""
    k = int(3.6 * SR)
    t = np.arange(k) / SR
    g = np.random.default_rng(9)
    o = np.zeros_like(x)
    band = butter(2, [250, 4200], 'band', fs=SR, output='sos')
    for c in (0, 1):
        ir = sosfilt(band, g.normal(size=k) * np.exp(-t * 2.0) * (1 - np.exp(-t / .012)))
        ir = np.concatenate([np.zeros(int(.022 * SR)), ir])
        ir /= np.sqrt((ir ** 2).sum())
        o[c] = fftconvolve(x[c] * .75 + x[1 - c] * .25, ir)[:x.shape[1]]
    return o


def master(stems, out, title):
    """stems：(聲音, 音量 dB, 殘響量, 高頻上限)"""
    dry = np.zeros((2, SR * T))
    send = np.zeros_like(dry)
    for x, db, wet, f in stems:
        x = lowpass(x, f)
        x = x / np.sqrt((x[:, SR * 40:SR * 90] ** 2).mean()) * 10 ** (db / 20)
        dry += x
        send += x * wet
    y = sosfilt(butter(2, 38, 'high', fs=SR, output='sos'), dry + hall(send), axis=1)
    n = np.arange(y.shape[1]) / SR
    y *= np.clip(n / .05, 0, 1) * np.cos(np.clip((n - 122.5) / 5.2, 0, 1) * np.pi / 2) ** 2
    y = np.tanh(y / np.abs(y).max() * .95) * .62
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2',
                    '-i', '-', '-b:a', '192k', '-metadata', 'title=' + title, out],
                   input=y.T.astype('f4').tobytes(), check=True)


if __name__ == '__main__':
    strings = render('str', 49, pad(46))
    cello = render('cel', 42, bassline(44))
    piano_mel = render('pm', 0, melody(57))
    piano_arp = render('pl', 0, arp(40, [0, 1, 2, 3, 4, 3, 2, 1], .25))
    master([(piano_mel, -20, .30, 4200), (piano_arp, -24, .26, 2600),
            (strings, -29, .5, 3000), (cello, -31, .35, 1600)],
           '/tmp/weiguang-piano.mp3', '微光（鋼琴）')
    guitar_arp = render('gl', 24, arp(52, [0, 2, 3, 4, 2, 3, 4, 3], .3))
    guitar_mel = render('gm', 24, melody(70))
    harp_mel = render('hm', 46, melody(50, .8))
    master([(guitar_mel, -20, .34, 4600), (guitar_arp, -23.5, .26, 3400), (harp_mel, -29, .5, 3600),
            (strings, -28, .5, 2800), (cello, -31, .35, 1600)],
           '/tmp/weiguang-guitar.mp3', '微光（吉他）')
