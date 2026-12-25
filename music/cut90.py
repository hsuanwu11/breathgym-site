"""把 2 分鐘的音樂做成 90 秒版：不加快，只拿掉一段重複的旋律，在小節線上接起來。
〈春水〉的兩個檔案 2026-12-25 依 Tina 再調小 15%、前 8 秒淡入（開頭的古箏太突然），重做時記得一起處理。
執行：python3 music/cut90.py（讀寫 layout/rest-audio/）"""
import subprocess

import numpy as np

SR = 44100
D = 'layout/rest-audio/'
# 檔名：(每小節秒數, 從第幾小節前, 拿到第幾小節前)
CUT = {'weiguang-piano': (240 / 66, 10, 18), 'chunshui': (4 * 1.037, 18, 26), 'xingzhou': (180 / 76, 36, 48),
       'moxiang': (240 / 66, 12, 20), 'wanfeng': (240 / 68.5, 10, 18), 'nuanyang': (240 / 68, 10, 18), 'tiaotiao': (3.75, 16, 24)}
for f, (bar, a, b) in CUT.items():
    x = np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f'{D}{f}.mp3', '-ar', str(SR), '-ac', '2', '-f', 'f32le', '-'],
                                     capture_output=True, check=True).stdout, 'f4').reshape(-1, 2)
    n = int(.07 * SR)
    i, j = int((a * bar - .03) * SR), int((b * bar - .03) * SR)  # 在下一個重拍之前接好
    k = np.linspace(0, np.pi / 2, n)[:, None]
    y = np.concatenate([x[:i - n], x[i - n:i] * np.cos(k) + x[j - n:j] * np.sin(k), x[j:]])
    t = np.arange(len(y)) / SR
    y = y * np.cos(np.clip((t - 91) / 4.5, 0, 1) * np.pi / 2)[:, None] ** 2
    y = y[:int(96 * SR)].astype('f4')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-b:a', '144k', f'{D}{f}-90.mp3'],
                   input=y.tobytes(), check=True)
    e = [round(float(20 * np.log10(np.sqrt((y[int(s * SR):int((s + 2) * SR)] ** 2).mean()) + 1e-6))) for s in range(78, 95, 2)]
    c = i / SR
    z = [round(float(20 * np.log10(np.sqrt((y[int((c + q) * SR):int((c + q + .1) * SR)] ** 2).mean()) + 1e-6))) for q in (-.4, -.3, -.2, -.1, 0, .1, .2, .3)]
    print(f, '接點', round(c, 1), '前後', z, ' 78秒起每2秒', e)
