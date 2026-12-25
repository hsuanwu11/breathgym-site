"""〈星海〉第二版：電影配樂風格，鋼琴、鋼片琴（celesta）、弦樂。原創，不引用、不模仿任何現成配樂。配遠山星空二。
第一版 Tina 聽不出主題，也沒有好聽的副歌；這版是 主歌 8 小節－副歌 8－主歌 8－副歌 8。
副歌的主題只有一句：往上三個音、停在高處，再輕輕落下兩個音。第一次在 D 大調，第二次移到遠方的降 B（宇宙的神祕感），第三次回到 D 收尾。
三種樂器從第一小節就都在，起伏平順，不會突然變大聲。每分鐘 64 拍、32 小節＝120 秒；
90 秒版拿掉第 17–24 小節（第二段主歌），變成 主歌－副歌－副歌。執行：python3 music/xinghai.py → /tmp/xinghai.mp3"""
import numpy as np

import suite
import warm_light as w

B = 60 / 64
rng = np.random.default_rng(77)
hum = lambda x: rng.normal(0, x)
# 低音, 弦樂, 鋼片琴（根、三、五、九度混用）
C = {'D': (38, [50, 57, 62, 66], [74, 78, 81, 76]), 'Bb': (34, [53, 58, 62, 65], [74, 77, 82, 72]), 'F': (41, [53, 57, 60, 65], [72, 77, 81, 79]),
     'G': (43, [50, 55, 59, 62], [74, 79, 83, 81]), 'A': (33, [52, 57, 61, 64], [73, 76, 81, 83]), 'C': (36, [52, 55, 60, 64], [72, 76, 79, 74])}
V = ['0,2,69 2,1,66 3,1,69', '0,3,71 3,1,69', '0,2,69 2,1,66 3,1,69', '0,3,74 3,1,71', '0,2,70 2,1,74 3,1,72', '0,3,72 3,1,69', '0,2,71 2,1,74 3,1,71', '0,2,73 2,2,76']
H = ['0,1.5,78 1.5,.5,79 2,2,81', '0,1,76 1,3,74', '0,1.5,77 1.5,.5,79 2,2,82', '0,1,79 1,3,77', '0,1.5,78 1.5,.5,79 2,2,81', '0,1,76 1,1,74 2,1,79 3,1,83', '0,1.5,81 1.5,.5,79 2,1,78 3,1,76']
mel = V + H + ['0,3,74'] + V + H + ['0,4,74']
bars = 'D G D G Bb F G A D G Bb F D G A D'.split() * 2
assert len(mel) == len(bars) == 32
hook = lambda i: i % 16 >= 8
ck = lambda b: b * B if b < 120 else (b + .02 * (b - 120) ** 2) * B
dyn = lambda i: .87 + .01 * (i % 8) if not hook(i) else 1.0 if i < 16 else 1.05 if i < 30 else .95
PT = [[(.5, 0), (1, 1), (1.5, 2), (2.5, 3), (3, 2), (3.5, 1)], [(0, 2), (.5, 1), (1.5, 3), (2, 2), (3, 0), (3.5, 1)], [(.5, 1), (1.5, 2), (2, 3), (2.5, 1), (3.5, 0)]]

if __name__ == '__main__':
    M, L, K, S, Q = [], [], [], [], []
    for i, m in enumerate(mel):
        r, v, ce = C[bars[i]]
        a, z = ck(i * 4), ck(i * 4 + 4)
        last = i == 31
        for b, d, p in w.notes(m):
            if d >= 1 and any((p - x) % 12 in (1, 11) for x in v):
                print('半音碰撞 小節', i + 1, b, p, bars[i])
            M.append((ck(i * 4 + b) + hum(.01), 7 if last else d * B + .05, p, (56 + (p - 74) * .5 + hum(2)) * dyn(i)))
        # 左手：主歌慢慢的，副歌改成流動的八分音符；只到小節結束，不拖到下一個和弦
        lo = r + 12 if r < 40 else r
        for b, p in (((0, lo), (1, lo + 7), (2, lo + 12)) if last or not hook(i) else ((0, lo), (.5, lo + 7), (1, lo + 12), (1.5, lo + 7), (2, lo + 16), (2.5, lo + 12), (3, lo + 7), (3.5, lo + 12))):
            L.append((ck(i * 4 + b) + hum(.008), (7 if last else z - ck(i * 4 + b) - .04), p, (40 - (3 if b % 1 else 1) * 2 + hum(1.5)) * dyn(i)))
        # 鋼片琴：主歌輕輕閃爍；副歌跟著鋼琴唱主題，長音時在上面回應
        if last:
            ks = [(0, ce[0], 5), (.5, ce[1], 5), (1, ce[2], 5)]
        elif hook(i):
            ks = [(b, p, d * B) for b, d, p in w.notes(m)]
            ks += [(b, ce[k], .9) for b, k in ([(2, 0), (2.5, 1), (3, 2)] if i % 8 in (1, 3) else [(2.5, 1), (3, 0)] if i % 8 in (0, 2, 4) else [])]
        else:
            ks = [(b, ce[k], 1.3) for b, k in PT[(i * 2 + i // 4) % 3]]
        for b, p, d in ks:
            t = ck(i * 4 + b)
            K.append((t + hum(.008), d if last else min(d, z - t - .03), p, (48 + hum(3)) * dyn(i)))
        for j, p in enumerate(v):
            S.append((a - (.12 if i else 0), (8 if last else z - a + .1), p, (50 if j else 46) * dyn(i)))
        Q.append((a - (.08 if i else 0), 8 if last else z - a + .04, r + 12 if r < 38 else r, 46 * dyn(i)))
    R = lambda n, p, e: w.render(n, p, e)
    m, l, k, s, q = R('xm', 0, M), R('xl', 0, L), R('xk', 8, K), R('xs', 49, S), R('xq', 42, Q)
    f = suite.level
    suite.finish([(f(m, -19.5, 15, 80), 4300, .34), (f(l, -27.5, 15, 80), 2000, .25), (f(w.lowpass(k, 4200), -27.5, 15, 80), 3000, .45), (f(s, -26.5, 15, 80), 2400, .42), (f(q, -30, 15, 80), 1300, .2)],
                 'xinghai', '星海', 122.5)
