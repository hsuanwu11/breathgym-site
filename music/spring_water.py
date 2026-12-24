"""市集長卷的音樂〈春水〉：原創，D 宮五聲音階（宮商角徵羽），每分鐘 60 拍。
古箏與笛簫輪流唱旋律，同一時間只有一個主角，伴奏很少，避免混濁。
音色同 warm_light.py（MuseScore General SoundFont，MIT）。執行：python3 music/spring_water.py → /tmp/chunshui.mp3"""
import subprocess
import wave

import mido
import numpy as np

import warm_light as w

SR, T = w.SR, w.T
rng = np.random.default_rng(3)
R = {'D': [50, 57, 62, 64, 69], 'A': [45, 52, 57, 59, 64], 'B': [47, 54, 59, 62, 66], 'E': [40, 47, 52, 59, 64]}
A = ['0,1.5,69 1.5,.5,71 2,2,74', '0,1,76 1,.5,74 1.5,.5,71 2,2,69', '0,1,66 1,1,69 2,1.5,71 3.5,.5,69', '0,3,64 3,1,66',
     '0,1.5,69 1.5,.5,71 2,1,74 3,1,76', '0,1.5,78 1.5,.5,76 2,2,74', '0,1,71 1,.5,74 1.5,.5,71 2,1,69 3,1,66', '0,1,64 1,.5,66 1.5,.5,64 2,2,62']
RA = ['D', 'D', 'B', 'A', 'D', 'B', 'B', ('A', 'D')]
BB = ['0,2.5,78 2.5,.5,76 3,1,74', '0,1,76 1,.5,78 1.5,.5,74 2,2,76', '0,1.5,74 1.5,.5,76 2,2,71', '0,1,69 1,.5,71 1.5,.5,74 2,2,69',
      '0,1,66 1,1,69 2,1,71 3,1,74', '0,2.5,76 2.5,.5,78 3,1,76', '0,1,74 1,1,71 2,1.5,69 3.5,.5,71', '0,3.5,74']
RB = ['D', 'A', 'B', 'D', 'B', 'A', ('B', 'A'), 'D']
CODA = ['0,1.5,69 1.5,.5,66 2,2,64', '0,1,66 1,1,64 2,2,62', '']
roots = ['D', 'D'] + RA + RB + RA + ['A', ('A', 'D'), 'D']
zheng_mel = ['', '2,1,69 3,1,71'] + A + [''] * 16 + CODA
flute_mel = [''] * 10 + BB + A + [''] * 3
assert len(roots) == len(zheng_mel) == len(flute_mel) == 29


def clock(b):
    e = 104  # 整首放慢一點點，讓結尾接到 2 分鐘
    return 1.037 * (b if b < e else b + .012 * (b - e) ** 2)


def render(name, prog, ev):
    """ev：(開始, 長度, 音高, 力度, 滑音起點半音, 吟揉深度半音)；每個音輪流用不同頻道，滑音才不會影響前一個音"""
    mid = mido.MidiFile(ticks_per_beat=480)
    tr = mido.MidiTrack()
    mid.tracks.append(tr)
    tr.append(mido.MetaMessage('set_tempo', tempo=500000))
    chans = [c for c in range(16) if c != 9]
    m = [(0, 0, mido.Message('program_change', program=prog, channel=c)) for c in chans]
    for i, (a, d, p, v, sl, vib) in enumerate(sorted(ev)):
        c = chans[i % 15]
        a = max(.02, a)

        def bend(at, semi):
            m.append((at, 1, mido.Message('pitchwheel', channel=c, pitch=int(np.clip(semi / 2 * 8191, -8191, 8191)))))
        bend(a - .004, sl)
        if sl:
            for q in np.linspace(0, 1, 14):
                bend(a + .05 + q * .16, sl * (1 - q * q * (3 - 2 * q)))
        if vib:
            for q in np.arange(.38, d, .02):
                bend(a + q, vib * min(1, (q - .38) / .5) * np.sin(2 * np.pi * 4.9 * (q - .38)))
        m.append((a, 3, mido.Message('note_on', note=int(p), velocity=int(np.clip(v, 8, 110)), channel=c)))
        m.append((a + d, 2, mido.Message('note_off', note=int(p), channel=c)))
    last = 0
    for a, _, x in sorted(m, key=lambda z: (z[0], z[1])):
        k = max(last, round(a * 960))
        tr.append(x.copy(time=k - last))
        last = k
    mid.save(f'/tmp/{name}.mid')
    subprocess.run(['fluidsynth', '-ni', '-q', '-R', '0', '-C', '0', '-g', '.8', '-r', str(SR), '-F', f'/tmp/{name}.wav',
                    w.SF, f'/tmp/{name}.mid'], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    f = wave.open(f'/tmp/{name}.wav')
    x = np.frombuffer(f.readframes(f.getnframes()), '<i2').reshape(-1, 2).T / 32768
    o = np.zeros((2, SR * T))
    k = min(o.shape[1], x.shape[1])
    o[:, :k] = x[:, :k]
    return o


def hum(s):
    return rng.normal(0, s)


def zheng():
    ev = []
    for i, s in enumerate(zheng_mel):
        for b, d, p in w.notes(s):
            a = clock(i * 4 + b)
            slide = -2 if d >= 1.5 and int(p) in (71, 66, 76, 78) else 0
            ev.append((a + hum(.008), min(3.4, d + 1.6), p, 60 + (4 if b == 0 else 0) + hum(2), slide, .12 if d >= 2 else 0))
    # 刮奏：開頭與結尾各一次，很輕
    run = [45, 47, 50, 52, 54, 57, 59, 62, 64, 66, 69, 71]
    for j, p in enumerate(run):
        ev.append((.5 + 1.5 * (j / 11) ** .85, 3.4, p, 32 + j, 0, 0))
    e = clock(112)
    for j, p in enumerate([38, 50, 57, 62, 66, 69, 74]):
        ev.append((e + j * .14, 7, p, 36 - j, 0, 0))
    return ev


def zheng_low():
    ev = []
    for i, r in enumerate(roots):
        if i in (0, 28):
            continue
        for s, l, c in w.seg(r):
            t = R[c]
            pat = ([(0, 0), (1, 1), (2, 2)] if zheng_mel[i] else [(0, 0), (.5, 1), (1, 2), (1.5, 3), (2, 4), (2.5, 3), (3, 2), (3.5, 1)])
            for b, k in pat:
                if b < l:
                    a = clock(i * 4 + s + b)
                    ev.append((a + hum(.007), 2.6 if k else 3.6, t[k], (50 if b == 0 else 41) + hum(2), 0, 0))
    return ev


def flute():
    ev = []
    for i, s in enumerate(flute_mel):
        for b, d, p in w.notes(s):
            a = clock(i * 4 + b)
            if d >= 2 and b == 0 and i % 4 in (0, 2):  # 倚音
                ev.append((a - .09, .1, p + (3 if p % 12 in (11, 6) else 2), 50, 0, 0))
            ev.append((a + hum(.006), clock(i * 4 + b + d) - a - (.09 if b + d >= 4 or d >= 2 else .015), p,
                       62 + (p - 72) * .5 + (3 if b == 0 else 0), -.5 if d >= 1.5 else 0, .14 if d >= 1 else 0))
    return ev


def mellow(x, cut, shelf):
    """讓古箏變柔：削掉撥弦瞬間的尖銳，再把高頻收掉（Tina：古箏太尖）"""
    e = np.abs(x).max(0)
    fast = w.sosfilt(w.butter(1, 60, fs=SR, output='sos'), e) + 1e-5
    slow = w.sosfilt(w.butter(1, 5, fs=SR, output='sos'), e) + 1e-5
    g = w.sosfilt(w.butter(1, 80, fs=SR, output='sos'), np.minimum(1, (slow * 1.6 / fast)) ** .7)
    y = w.sosfilt(w.butter(2, cut, fs=SR, output='sos'), x * np.clip(g, .2, 1), axis=1)
    return y + shelf * w.lowpass(x, 700)


def strings():
    ev = []
    for i, r in enumerate(roots):
        if i < 2:
            continue
        for s, l, c in w.seg(r):
            a = clock(i * 4 + s)
            e = clock(i * 4 + s + l) if i < 28 else a + 9
            for k in (0, 1, 2):
                ev.append((a - .2, e - a + .4, R[c][k], 48 if i < 10 else 54 if i < 27 else 66, 0, 0))
    return ev


if __name__ == '__main__':
    z, lo, f, st = render('z', 107, zheng()), render('zl', 107, zheng_low()), render('fl', 73, flute()), render('sg', 49, strings())
    st[:, int(SR * 114):] *= 1 + 1.8 * np.clip((np.arange(st.shape[1] - int(SR * 114)) / SR) / 3, 0, 1)
    z, lo = mellow(z, 1500, .5), mellow(lo, 1300, .5)
    lvl = lambda x, db, f0, f1: x / np.sqrt((x[:, int(SR * f0):int(SR * f1)] ** 2).mean()) * 10 ** (db / 20)
    z, f = lvl(z, -22, 8, 40), lvl(f, -21.5, 42, 100)
    lo, st = lvl(lo, -27, 40, 100), lvl(st, -33, 40, 100)
    # master 會再依 40–90 秒正規化，所以直接在這裡混音
    dry = sum(w.lowpass(x, c) for x, c in ((z, 4600), (f, 3600), (lo, 3000), (st, 1800)))
    send = w.lowpass(z, 4600) * .42 + w.lowpass(f, 3600) * .42 + w.lowpass(lo, 3000) * .2 + st * .4
    y = w.sosfilt(w.butter(2, 45, 'high', fs=SR, output='sos'), dry + w.hall(send), axis=1)
    n = np.arange(y.shape[1]) / SR
    y *= np.clip(n / .05, 0, 1) * np.cos(np.clip((n - 122.5) / 5.2, 0, 1) * np.pi / 2) ** 2
    y = np.tanh(y / np.abs(y).max() * .95) * .75
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-b:a', '192k',
                    '-metadata', 'title=春水', '/tmp/chunshui.mp3'], input=y.T.astype('f4').tobytes(), check=True)
