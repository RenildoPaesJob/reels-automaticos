"""Trilha synthwave original (livre de direitos) + SFX sincronizados com os cortes."""
import sys
import numpy as np
import wave

SR = 48000
DUR = float(sys.argv[1])
CUTS = [float(x) for x in sys.argv[2].split(",")]   # inícios das cenas (s)
OUT = sys.argv[3]

t = np.arange(int(SR * DUR)) / SR
mix = np.zeros_like(t)
BPM = float(sys.argv[4]) if len(sys.argv) > 4 else 120
SEMI = 2 ** ((float(sys.argv[5]) if len(sys.argv) > 5 else 0) / 12)
beat = 60 / BPM
rng = np.random.default_rng(7)          # determinístico


def add(sig, start):
    i = int(start * SR)
    if i >= len(mix):
        return
    n = min(len(sig), len(mix) - i)
    mix[i:i + n] += sig[:n]


def env(n, a=0.005, r=0.2):
    e = np.ones(n)
    na = max(1, int(a * SR))
    e[:na] = np.linspace(0, 1, na)
    e *= np.exp(-np.arange(n) / (r * SR))
    return e


def kick():
    n = int(0.35 * SR)
    tt = np.arange(n) / SR
    f = 50 + 110 * np.exp(-tt * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.001, 0.12) * 0.9


def hat():
    n = int(0.06 * SR)
    x = rng.standard_normal(n)
    x = np.diff(np.concatenate([[0], x]))       # agudo
    return x * env(n, 0.001, 0.015) * 0.12


def saw(freq, n):
    tt = np.arange(n) / SR
    return 2 * ((tt * freq) % 1.0) - 1


def lowpass(x, cutoff):
    a = np.exp(-2 * np.pi * cutoff / SR)
    y = np.zeros_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc = (1 - a) * x[i] + a * acc
        y[i] = acc
    return y


# progressão Am - F - C - G (1 compasso cada)
ROOTS = [r * SEMI for r in [110.0, 87.31, 130.81, 98.0]]
CHORDS = [[f * SEMI for f in c] for c in [[220, 261.63, 329.63], [174.61, 220, 261.63], [261.63, 329.63, 392], [196, 246.94, 293.66]]]
bar = 4 * beat
start_music = 0.0

nb = int(DUR / beat) + 1
for b in range(nb):
    tb = start_music + b * beat
    add(kick(), tb)
    add(hat(), tb + beat / 2)
    # baixo em colcheias
    root = ROOTS[int(tb / bar) % 4]
    for k in range(2):
        n = int(beat / 2 * SR)
        note = lowpass(saw(root * (2 if k else 1), n), 700) * env(n, 0.004, 0.18) * 0.28
        add(note, tb + k * beat / 2)

# pad
nbar = int(DUR / bar) + 1
for i in range(nbar):
    n = int(bar * SR)
    tt = np.arange(n) / SR
    pad = sum(np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 1.003 * tt) for f in CHORDS[i % 4])
    e = np.minimum(1, tt / 0.3) * np.minimum(1, (bar - tt) / 0.3)
    add(pad * e * 0.045, i * bar)

# SFX: whoosh antes de cada corte + impacto no corte
for c in CUTS[1:]:
    n = int(0.35 * SR)
    noise = rng.standard_normal(n)
    sweep = np.linspace(0, 1, n) ** 2
    wh = lowpass(noise, 2500) * sweep * 0.35
    add(wh, c - 0.35)
    m = int(0.6 * SR)
    tt = np.arange(m) / SR
    boom = np.sin(2 * np.pi * (45 + 60 * np.exp(-tt * 18)) * tt) * env(m, 0.001, 0.25) * 0.8
    add(boom, c)
# impacto forte no primeiro "19"
m = int(0.8 * SR)
tt = np.arange(m) / SR
add(np.sin(2 * np.pi * (40 + 80 * np.exp(-tt * 14)) * tt) * env(m, 0.001, 0.35), 0.1)

# fade out final e normalização
fade = int(0.6 * SR)
mix[-fade:] *= np.linspace(1, 0, fade)
mix = np.tanh(mix * 1.2)
mix /= np.max(np.abs(mix)) + 1e-9
mix *= 0.89
pcm = (mix * 32767).astype(np.int16)
stereo = np.column_stack([pcm, pcm]).ravel()
with wave.open(OUT, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(stereo.tobytes())
print("ok", OUT, DUR)
