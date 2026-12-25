"""〈星海〉第三版：電影配樂風格，鋼琴、鋼片琴（celesta）、弦樂。原創，不引用、不模仿任何現成配樂。配十二星座合輯。90 秒的版本 Tina 說可以，重複三次配滿 4 分 23 秒（速度快 2.5%，剛好在結束時收尾）。
第二版副歌 Tina 說不好聽、記不住。這版副歌八小節全部用同一個節奏（長、短、短、長），單數小節往上問、雙數小節往下答：
D 往上 → 答；再往上高一點 → 答；飄到降 B（神祕感）→ 答；最高 → 回家。
24 小節＝90 秒：前段 4－副歌 8－間段 4－副歌 8。三種樂器從頭都在，音量平順。執行：python3 music/xinghai.py（90 秒）或 python3 music/xinghai.py 3（合輯用）→ /tmp/xinghai.mp3"""
import sys

import numpy as np

import suite
import warm_light as w

REP = int(sys.argv[1]) if len(sys.argv) > 1 else 1
N = 24 * REP
B = 60 / 64 if REP == 1 else 263.33 / N / 4
if REP > 1:
    w.T = 272
rng = np.random.default_rng(77)
hum = lambda x: rng.normal(0, x)
# 低音, 弦樂, 鋼片琴
C = {'D': (38, [50, 57, 62, 66], [74, 78, 81, 76]), 'A': (37, [52, 57, 61, 64], [73, 76, 81, 83]), 'A7': (33, [52, 57, 61, 64], [73, 76, 81, 83]),
     'G': (43, [50, 55, 59, 62], [74, 79, 83, 81]), 'Bb': (34, [53, 58, 62, 65], [74, 77, 82, 72]), 'F': (41, [53, 57, 60, 65], [72, 77, 81, 79])}
V = ['0,2,69 2,1,66 3,1,69', '0,3,71 3,1,69', '0,2,69 2,1,66 3,1,69', '0,3,71 3,1,73']
H = ['0,1,74 1,.5,76 1.5,.5,78 2,2,81', '0,1,81 1,.5,78 1.5,.5,76 2,2,76', '0,1,74 1,.5,76 1.5,.5,78 2,2,83', '0,1,81 1,.5,79 1.5,.5,78 2,2,78',
     '0,1,74 1,.5,77 1.5,.5,79 2,2,82', '0,1,81 1,.5,79 1.5,.5,77 2,2,77', '0,1,74 1,.5,79 1.5,.5,81 2,2,83', '0,1,81 1,.5,78 1.5,.5,76 2,2,74']
mel = (V + H + V + H) * REP
bars = (['D', 'G', 'D', ('G', 'A7')] + ['D', 'A', 'G', 'D', 'Bb', 'F', 'G', ('A7', 'D')]) * 2 * REP
assert len(mel) == len(bars) == N
hook = lambda i: i % 12 >= 4
ck = lambda b: b * B if b < 4 * N - 6 else (b + .025 * (b - 4 * N + 6) ** 2) * B
dyn = lambda i: .9 if not hook(i) else .98 if i % 24 < 12 else 1.03
PT = [[(.5, 0), (1, 1), (1.5, 2), (2.5, 3), (3, 2), (3.5, 1)], [(0, 2), (.5, 1), (1.5, 3), (2, 2), (3, 0), (3.5, 1)]]

if __name__ == '__main__':
    M, L, K, S, Q, O = [], [], [], [], [], []
    for i, m in enumerate(mel):
        last = i == N - 1
        for b, d, p in w.notes(m):
            c = [c for a, l, c in w.seg(bars[i]) if a <= b < a + l][0]
            if d >= 1 and any((p - x) % 12 in (1, 11) for x in C[c][1]):
                print('半音碰撞 小節', i + 1, b, p, c)
            end = last and b == 2
            t = ck(i * 4 + b)
            M.append((t + hum(.009), 7 if end else d * B + .05, p, (59 + (p - 76) * .4 + (4 if d == 2 else 0) + hum(2)) * dyn(i)))
            if hook(i):
                K.append((t + hum(.008), 5 if end else min(d * B, 1.6), p, (43 + hum(2)) * dyn(i)))
                O.append((t - .05, 7 if end else d * B + .06, p - 12, (50 if i % 24 > 12 else 42) * dyn(i)))
        for q, l, c in w.seg(bars[i]):
            r, v, ce = C[c]
            a, z = ck(i * 4 + q), ck(i * 4 + q + l)
            end = last and q == 2
            lo = r + 12 if r < 40 else r
            pat = [(0, lo), (.5, lo + 7), (1, lo + 12)] if end else [(0, lo), (.5, lo + 7), (1, lo + 12), (1.5, lo + 7), (2, lo + 12 + (4 if lo + 16 < 66 else 0)), (2.5, lo + 12), (3, lo + 7), (3.5, lo + 12)] if hook(i) else [(0, lo), (1, lo + 7), (2, lo + 12)]
            for b, p in pat:
                if b < l:
                    L.append((ck(i * 4 + q + b) + hum(.008), 7 if end else z - ck(i * 4 + q + b) - .04, p, (39 - (4 if b % 1 else 0) + hum(1.5)) * dyn(i)))
            for b, k in ([(1, 1), (1.5, 2)] if end else [(2.5, 1), (3, 2), (3.5, 3)] if hook(i) else PT[i % 2]):
                if b < l:
                    K.append((ck(i * 4 + q + b) + hum(.008), 5 if end else min(1.3, z - ck(i * 4 + q + b) - .03), ce[k], (40 + hum(3)) * dyn(i)))
            for j, p in enumerate(v):
                S.append((a - (.12 if i or q else 0), 8 if end else z - a + .1, p, 48 * dyn(i)))
            Q.append((a - (.08 if i or q else 0), 8 if end else z - a + .04, r + 12 if r < 38 else r, 46 * dyn(i)))
    R = lambda n, p, e: w.render(n, p, e)
    m, l, k, s, q, o = R('xm', 0, M), R('xl', 0, L), R('xk', 8, K), R('xs', 49, S), R('xq', 42, Q), R('xo', 49, O)
    f = suite.level
    suite.finish([(f(m, -19, 20, 80), 4300, .32), (f(l, -27.5, 20, 80), 2000, .25), (f(w.lowpass(k, 4200), -27, 20, 80), 3000, .42), (f(s, -27.5, 20, 80), 2200, .42), (f(o, -28, 20, 80), 1900, .42), (f(q, -30, 20, 80), 1300, .2)],
                 'xinghai', '星海', 96 if REP == 1 else 266)
