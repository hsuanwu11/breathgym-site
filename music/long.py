"""〈微光〉加長版，配十二星座合輯（263 秒）：主題與中段輪流，在小節線上接起來。
執行：python3 music/long.py（讀 layout/rest-audio/weiguang-piano.mp3）"""
import subprocess

import numpy as np

SR, BAR = 44100, 240 / 66
D = 'layout/rest-audio/weiguang-'
x = np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', D + 'piano.mp3', '-ar', str(SR), '-ac', '2', '-f', 'f32le', '-'],
                                 capture_output=True, check=True).stdout, 'f4').reshape(-1, 2)
# 小節：前奏 0–2、主題 2–10、主題變化 10–18、中段 18–26、尾段 26–
parts = [(0, 26), (2, 26), (2, 10), (18, 26), (26, None)]
n = int(.07 * SR)
at = lambda b: int((b * BAR - .03) * SR)
k = np.linspace(0, np.pi / 2, n)[:, None]
y = x[:at(26)]
for a, b in parts[1:]:
    z = x[at(a) - n:at(b) if b else None]
    y = np.concatenate([y[:-n], y[-n:] * np.cos(k) + z[:n] * np.sin(k), z[n:]])
y = y[:int(270 * SR)].astype('f4')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-b:a', '144k', D + 'long.mp3'], input=y.tobytes(), check=True)
e = lambda s: round(float(20 * np.log10(np.sqrt((y[int(s * SR):int((s + 2) * SR)] ** 2).mean()) + 1e-6)))
print('總長', round(len(y) / SR, 1), '每2秒（最後20秒）', [e(s) for s in range(248, 268, 2)])
