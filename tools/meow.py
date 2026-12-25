# Gera sounds/miado-N.mp3: miados sintetizados (harmônicos passando por formantes que abrem de "mi" para "au").
# Uso: python3 tools/meow.py   (precisa de numpy e ffmpeg)
import os, subprocess, numpy as np
SR = 44100; out = os.path.join(os.path.dirname(__file__), '..', 'sounds'); os.makedirs(out, exist_ok=True)
def curve(points, n): t, v = zip(*points); x = np.linspace(0, 1, n); y = np.interp(x, t, v); k = np.hanning(n // 12 | 1); return np.convolve(np.pad(y, len(k) // 2, 'edge'), k / k.sum(), 'valid')[:n]
def meow(name, secs, pitch, f1, f2, amp, seed):
    n = int(SR * secs); rng = np.random.default_rng(seed); t = np.arange(n) / SR
    slow = np.interp(np.arange(n), np.arange(0, n + 900, 900), rng.normal(0, 1, len(np.arange(0, n + 900, 900))))
    f0 = curve(pitch, n) * (1 + .012 * np.sin(2 * np.pi * 6.5 * t) * np.linspace(0, 1, n) + .008 * slow); ph = 2 * np.pi * np.cumsum(f0) / SR
    F1, F2, A = curve(f1, n), curve(f2, n), curve(amp, n)
    env = lambda f: 1 / (1 + ((f - F1) / 260) ** 2) + .75 / (1 + ((f - F2) / 330) ** 2) + .22 / (1 + ((f - 4300) / 600) ** 2) + .02
    y = sum(np.where(k * f0 < 11000, np.sin(k * ph + k * k * .7) * env(k * f0) / k ** .55, 0) for k in range(1, 24))
    noise = rng.normal(0, 1, n); noise = noise - np.convolve(noise, np.ones(9) / 9, 'same')
    y = (y / np.abs(y).max() + .018 * noise) * A; y[-400:] *= np.linspace(1, 0, 400); y = np.tanh(y / np.abs(y).max() * 1.3) * .75
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '96k', f'{out}/{name}.mp3'], input=(y * 32767).astype('<i2').tobytes(), check=True)
meow('miado-1', .72, [(0, 520), (.22, 760), (.5, 700), (1, 470)], [(0, 480), (.35, 1250), (.65, 1150), (1, 620)], [(0, 2500), (.35, 2100), (.7, 1500), (1, 1050)], [(0, 0), (.08, .35), (.3, 1), (.65, .8), (1, 0)], 1)
meow('miado-2', .5, [(0, 640), (.35, 880), (.7, 830), (1, 690)], [(0, 520), (.45, 1200), (1, 800)], [(0, 2700), (.5, 2200), (1, 1500)], [(0, 0), (.1, .5), (.4, 1), (.7, .7), (1, 0)], 2)
meow('miado-3', 1.0, [(0, 480), (.18, 700), (.45, 730), (.75, 600), (1, 430)], [(0, 450), (.3, 1100), (.55, 1300), (1, 560)], [(0, 2400), (.3, 2150), (.65, 1500), (1, 950)], [(0, 0), (.07, .3), (.25, .9), (.55, 1), (.8, .55), (1, 0)], 3)
