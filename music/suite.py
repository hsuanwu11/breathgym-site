"""休息畫面的其他音樂，全部原創。音色同 warm_light.py（MuseScore General SoundFont，MIT）。
執行：python3 music/suite.py xingzhou   → 〈行舟〉中國風，配市集長卷二（行船）
      python3 music/suite.py huguang    → 〈湖光〉配市集長卷三；huating → 〈華庭〉配市集長卷四
      python3 music/suite.py wanfeng    → 〈晚風〉沙發音樂、帶一點藍調，配海邊暮色"""
import subprocess
import sys

import numpy as np

import spring_water as s
import warm_light as w

SR, T = w.SR, w.T
rng = np.random.default_rng(21)
hum = lambda x: rng.normal(0, x)


def level(x, db, a, b):
    return x / np.sqrt((x[:, int(SR * a):int(SR * b)] ** 2).mean()) * 10 ** (db / 20)


def finish(parts, out, title, end):
    """parts：(聲音, 高頻上限, 殘響量)"""
    dry = sum(w.lowpass(x, f) for x, f, _ in parts)
    send = sum(w.lowpass(x, f) * r for x, f, r in parts)
    y = w.sosfilt(w.butter(2, 42, 'high', fs=SR, output='sos'), dry + w.hall(send), axis=1)
    n = np.arange(y.shape[1]) / SR
    y *= np.clip(n / .05, 0, 1) * np.cos(np.clip((n - end) / 5.6, 0, 1) * np.pi / 2) ** 2
    y = np.tanh(y / np.abs(y).max() * .95) * .7
    p = f'/tmp/{out}.mp3'
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af',
                    'volume=0dB', '-b:a', '192k', '-metadata', 'title=' + title, p], input=y.T.astype('f4').tobytes(), check=True)


def china(out, title, bpm, N, R, roots, fl, zh, bright=0.):
    """笛簫與古箏輪流主唱的中國風；最後一個和弦落在約 117 秒，餘音接到 2 分鐘"""
    B, n = 60 / bpm, len(roots)
    assert n == len(fl) == len(zh), (n, len(fl), len(zh))
    e0 = (n - 2) * N
    ck = lambda b: b * B if b < e0 else (b + .02 * (b - e0) ** 2) * B
    dyn = lambda i: .87 if i < n * .28 else .95 if i < n * .6 else 1.0 if i < n * .8 else .9
    F, Z, L, S = [], [], [], []
    for i in range(n):
        for b, d, p in w.notes(fl[i]):
            a = ck(i * N + b)
            if b == 0 and d >= 2 and i % 4 == 2:
                F.append((a - .09, .1, p + 2, 46, 0, 0))
            F.append((a + hum(.006), ck(i * N + b + d) - a - (.08 if d >= 2 else .015), p, (60 + (p - 72) * .3) * dyn(i), -.4 if d >= 2 else 0, .13 if d >= 1 else 0))
        for b, d, p in w.notes(zh[i]):
            Z.append((ck(i * N + b) + hum(.008), d * B + 1.5, p, 60 + (4 if b == 0 else 0) + hum(2), 0, .1 if d >= 2 else 0))
        if i == n - 1:
            for j, p in enumerate(R[roots[i]] + [R[roots[i]][2] + 12]):
                L.append((ck(i * N) + j * .13, 7, p, 42 - j, 0, 0))
                S.append((ck(i * N) - .2, 7, p, 48, 0, 0))
            continue
        sg = [(0, N, roots[i])] if isinstance(roots[i], str) else [(0, 2, roots[i][0]), (2, 2, roots[i][1])]
        for q, l, c in sg:
            t = R[c]
            pat = [(0, 0), (1, 1), (2, 2)] if zh[i] and i > 3 else [(0, 0), (.5, 1), (1, 2), (1.5, 3), (2, 4), (2.5, 3), (3, 2), (3.5, 3)] if N == 4 else [(0, 0), (.5, 1), (1, 2), (1.5, 3), (2, 2), (2.5, 1)]
            for b, k in pat:
                if b < l:
                    L.append((ck(i * N + q + b) + hum(.007), 2.4 if k else 3.2, t[k], ((50 if b == 0 else 40) + hum(2)) * dyn(i), 0, 0))
            if i >= 2:
                a = ck(i * N + q)
                S += [(a - .2, ck(i * N + q + l) - a + .4, p, 50, 0, 0) for p in t[1:4]]
    f, z = s.render('f', 73, F), s.mellow(s.render('z', 107, Z), 1500, .5)
    lo, st = s.mellow(s.render('l', 107, L), 1300, .5), s.render('s', 49, S)
    on = lambda x, db: x / np.sqrt((x ** 2).mean(0)[np.abs(x).max(0) > .004].mean()) * 10 ** (db / 20)
    finish([(on(f, -21), 3200, .42), (on(z, -22), 4600, .4), (on(lo, -26), 3000, .25), (on(st, -31 + bright), 1800, .4)], out, title, 122.5)


def xingzhou():
    """三拍子，像小船輕輕搖；G 宮五聲。Tina 說原本有點悲傷：拿掉小調和弦、加快、句尾往上走"""
    A = ['0,2,74 2,1,71', '0,1.5,74 1.5,.5,76 2,1,79', '0,2,76 2,1,74', '0,2.8,71', '0,2,69 2,1,71', '0,1.5,74 1.5,.5,71 2,1,74', '0,1,76 1,1,74 2,1,71', '0,2.8,74']
    A2 = A[:6] + ['0,1,71 1,1,69 2,1,71', '0,2.8,67']
    X = ['0,1,76 1,1,79 2,1,76', '0,2.8,74', '0,1,71 1,1,74 2,1,76', '0,2.8,74', '0,2,76 2,1,79', '0,1,76 1,1,74 2,1,71', '0,1.5,69 1.5,.5,71 2,1,74', '0,2.8,67']
    RA, RX = ['G', 'G', 'C', 'G', 'D', 'G', 'C', 'G'], ['C', 'G', 'G', 'G', 'C', 'G', 'D', 'G']
    Rt = {'G': [43, 50, 55, 59, 62], 'D': [38, 45, 50, 57, 62], 'C': [48, 55, 60, 64, 67]}
    e = ['']
    china('xingzhou', '行舟', 76, 3, Rt, ['G', 'C', 'G', 'D'] + RA + RX + RA + RX + RA + RA[4:] + ['C', 'G'],
          e * 4 + A + X + e * 8 + X + A2 + e * 6, e * 3 + ['1,1,69 2,1,71'] + e * 16 + A2 + e * 16 + A2[4:] + ['0,1,67 1,1,71 2,1,74', ''])


def huguang():
    """〈湖光〉配湖上亭閣：安靜明亮，C 宮五聲"""
    A = ['0,1,67 1,1,69 2,2,72', '0,1.5,74 1.5,.5,72 2,2,76', '0,1,74 1,1,72 2,1,69 3,1,72', '0,3.5,67',
         '0,1,64 1,1,67 2,2,69', '0,1.5,72 1.5,.5,74 2,1,76 3,1,74', '0,1,72 1,.5,69 1.5,.5,72 2,2,74', '0,3.5,72']
    X = ['0,2,76 2,1,79 3,1,76', '0,1,74 1,1,72 2,2,74', '0,1.5,76 1.5,.5,74 2,1,72 3,1,69', '0,3.5,67',
         '0,1,69 1,1,72 2,2,76', '0,1,74 1,1,76 2,2,79', '0,1.5,76 1.5,.5,74 2,1,72 3,1,74', '0,3.5,72']
    RA, RX = ['C', 'C', 'F', 'C', 'C', 'C', 'G', 'C'], ['C', 'G', 'F', 'C', 'F', 'G', ('F', 'G'), 'C']
    Rt = {'C': [48, 55, 60, 64, 67], 'F': [41, 48, 57, 60, 65], 'G': [43, 50, 55, 62, 67]}
    e = ['']
    china('huguang', '湖光', 64, 4, Rt, ['C', 'F'] + RA + RX + RA + RA[4:] + ['F', 'C'],
          e * 10 + X + A + e * 6, e + ['2,1,64 3,1,67'] + A + e * 16 + A[4:] + ['0,1,69 1,1,72 2,2,76', ''])


def huating():
    """〈華庭〉配宮苑：典雅、稍微大氣，F 宮五聲"""
    A = ['0,2,69 2,1,72 3,1,74', '0,1.5,77 1.5,.5,74 2,2,72', '0,1,74 1,1,72 2,1,69 3,1,67', '0,1,69 1,1,72 2,2,67',
         '0,2,65 2,1,67 3,1,69', '0,1.5,72 1.5,.5,74 2,2,77', '0,1,74 1,1,72 2,1,69 3,1,67', '0,3.5,65']
    X = ['0,1.5,77 1.5,.5,79 2,2,77', '0,1,74 1,1,77 2,2,74', '0,1.5,72 1.5,.5,74 2,1,77 3,1,74', '0,3.5,72',
         '0,2,74 2,1,72 3,1,69', '0,1,67 1,1,69 2,2,72', '0,1,74 1,1,77 2,1,74 3,1,72', '0,3.5,72']
    RA = ['F', ('Bb', 'F'), ('Bb', 'C'), ('F', 'C'), 'F', ('F', 'Bb'), ('Bb', 'C'), 'F']
    RX = ['F', 'Bb', 'F', 'F', ('Bb', 'F'), ('C', 'F'), 'Bb', 'C']
    Rt = {'F': [41, 48, 53, 57, 60], 'Bb': [46, 53, 58, 62, 65], 'C': [48, 55, 60, 64, 67]}
    e = ['']
    china('huating', '華庭', 66, 4, Rt, ['F', ('Bb', 'C')] + RA + RA + RX + RA[4:] + ['F', ('Bb', 'C'), 'F'],
          e * 2 + A + e * 8 + X + A[4:] + e * 3, e + ['2,1,65 3,1,67'] + e * 8 + A + e * 12 + ['0,1,69 1,1,72 2,2,77', '0,2,74 2,2,72', ''], bright=2)


def wanfeng():
    """每分鐘 68.5 拍、輕微搖擺的沙發音樂。鋼琴唱旋律，電鋼琴墊和弦，低音提琴與很輕的刷子鼓"""
    B = 60 / 68.5
    V = {'F': (41, [57, 60, 64, 67]), 'Dm': (38, [53, 57, 60, 64]), 'Gm': (43, [58, 62, 65, 69]), 'C': (36, [58, 62, 64, 69]), 'Csus': (36, [58, 62, 65, 67]),
         'Am': (45, [55, 60, 64]), 'Bb': (46, [57, 62, 65]), 'Bbm': (46, [55, 61, 65]), 'D7': (38, [54, 60, 64])}
    A = ['0,1.5,72 2,.67,69 2.67,1.33,72', '0,2,76 2,.67,74 2.67,1.33,72', '0,1,70 1,.67,69 1.67,.33,70 2,2,74', '0,1.67,72 1.67,.33,69 2,2,67',
         '0,1.5,72 2,.67,76 2.67,1.33,79', '0,2,77 2,.67,76 2.67,1.33,72', '0,1,74 1,.67,70 1.67,.33,69 2,2,67', '0,2,65 3,1,67']
    CA = ['F', 'Dm', 'Gm', 'C', 'Am', 'Dm', 'Gm', 'Csus']
    A2 = A[:6] + ['0,1,74 1,1,70 2,.67,69 2.67,1.33,67', '0,3,69']
    C2 = CA[:6] + [('Gm', 'C'), 'F']
    X = ['0,1.5,74 2,.67,77 2.67,1.33,74', '0,2,76 2,.67,72 2.67,1.33,69', '0,1,70 1,1,74 2,2,77', '0,3,76',
         '0,1.5,77 2,.67,74 2.67,1.33,72', '0,2,73 2,1,72 3,1,70', '0,2,72 2,1,69 3,1,66', '0,2,70 2,1.5,67']
    CX = ['Bb', 'Am', 'Gm', 'F', 'Bb', 'Bbm', ('Am', 'D7'), ('Gm', 'Csus')]
    ch = ['F', 'Gm'] + CA + C2 + CX + CA[:4] + [('Gm', 'C'), 'F'] + ['Bbm', 'F']
    me = ['', '3,.67,67 3.67,.33,69'] + A + A2 + X + A[:4] + ['0,1,74 1,1,70 2,1,69 3,1,67', '0,3,72'] + ['1,1,70 2,.33,68 2.33,1.67,67', '0,4,69']
    assert len(ch) == len(me) == 34
    ck = lambda b: b * B if b < 128 else (b + .02 * (b - 128) ** 2) * B
    dyn = lambda i: .85 if i < 10 else .94 if i < 18 else 1.02 if i < 26 else .86
    M, E, D = [], [], []
    for i in range(34):
        for b, d, p in w.notes(me[i]):
            a = ck(i * 4 + b)
            if b == 0 and d >= 1.5 and i in (6, 14, 22, 30):  # 藍調的小倚音
                M.append((a - .07, .12, p - 1, 40))
            M.append((a + .015 + hum(.012), d * B + .15, p, (56 + (p - 72) * .7 + (3 if b == 0 else 0) + hum(3)) * dyn(i)))
        for q, l, c in w.seg(ch[i]):
            bass, v = V[c]
            a = ck(i * 4 + q)
            if i == 33:
                E += [(a + j * .06, 9, p, 50) for j, p in enumerate([53, 57, 60, 64, 67])]
                D.append((a, 6, 41, 52))
                continue
            for j, p in enumerate(v):
                E.append((a + j * .012 + hum(.004), l * B * .96, p, (46 + hum(2)) * dyn(i)))
                if l == 4 and i % 2 == 0:
                    E.append((ck(i * 4 + 2.67) + j * .01, 1.0, p, (34 + hum(2)) * dyn(i)))
            if i >= 2:
                D.append((a, (1.8 if l == 4 else 1.7) * B, bass, 60 * dyn(i)))
                if l == 4:
                    D.append((ck(i * 4 + 2), 1.5 * B, bass + 7 if bass < 43 else bass - 5, 52 * dyn(i)))
                    D.append((ck(i * 4 + 3.67), .3 * B, bass + (12 if bass < 40 else 0), 40 * dyn(i)))
    drums(ck, B)
    p, e, d = w.render('p', 0, M), w.render('e', 4, E), w.render('d', 32, D)
    k = read('k')
    # 結尾弦樂長音，接到 2 分鐘
    a = ck(33 * 4)
    g = w.render('g', 49, [(ck(30 * 4) - .3, a - ck(30 * 4) + .5, n, 40) for n in (53, 57, 60)] + [(a - .3, 9, n, 62) for n in (41, 53, 57, 60, 64)])
    g = g / np.abs(g).max() * .13
    finish([(level(p, -20, 10, 80), 3800, .3), (level(e, -25, 10, 80), 2200, .3), (level(d, -25, 10, 80), 1200, .05), (level(k, -38, 10, 80), 3500, .3), (g, 1900, .4)],
           'wanfeng', '晚風', 122.5)


def read(name):
    import wave
    f = wave.open(f'/tmp/{name}.wav')
    x = np.frombuffer(f.readframes(f.getnframes()), '<i2').reshape(-1, 2).T / 32768
    o = np.zeros((2, SR * T))
    n = min(o.shape[1], x.shape[1])
    o[:, :n] = x[:, :n]
    return o


def drums(ck, B):
    import mido
    mid = mido.MidiFile(ticks_per_beat=480)
    tr = mido.MidiTrack()
    mid.tracks.append(tr)
    tr.append(mido.MetaMessage('set_tempo', tempo=500000))
    tr.append(mido.Message('program_change', program=40, channel=9))
    ev = []
    for i in range(2, 32):
        for b, n, v in ((0, 51, 40), (1, 44, 42), (1, 51, 46), (1.67, 51, 30), (2, 51, 40), (3, 44, 42), (3, 51, 46), (3.67, 51, 30)):
            a = ck(i * 4 + b) + hum(.006)
            ev += [(a, mido.Message('note_on', note=n, velocity=int(v + hum(3)), channel=9)), (a + .3, mido.Message('note_off', note=n, channel=9))]
    last = 0
    for a, m in sorted(ev, key=lambda z: z[0]):
        k = max(last, round(a * 960))
        tr.append(m.copy(time=k - last))
        last = k
    mid.save('/tmp/k.mid')
    subprocess.run(['fluidsynth', '-ni', '-q', '-R', '0', '-C', '0', '-g', '.8', '-r', str(SR), '-F', '/tmp/k.wav', w.SF, '/tmp/k.mid'],
                   check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


if __name__ == '__main__':
    for name in sys.argv[1:]:
        globals()[name]()
