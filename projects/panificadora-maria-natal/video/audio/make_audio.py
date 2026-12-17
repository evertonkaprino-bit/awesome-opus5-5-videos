"""Trilha original da animação de Natal da Panificadora Maria — 100% sintetizada (sem samples nem músicas de terceiros).

Lê src/timeline.json para que cada som caia no mesmo quadro da imagem (60 fps, 120 BPM = 1 batida a cada 30 quadros).
Gera public/audio.wav (48 kHz, estéreo).
"""
import json
import os
import wave

import numpy as np
from scipy.signal import fftconvolve, lfilter

HERE = os.path.dirname(os.path.abspath(__file__))
TL = json.load(open(os.path.join(HERE, "..", "src", "timeline.json")))
FPS = TL["fps"]
SR = 48000
DUR = TL["duration"] / FPS
N = int(SR * DUR)
rng = np.random.default_rng(11)

dry = np.zeros((2, N))
wet = np.zeros((2, N))


def sec(f):
    return f / FPS


def tt(d):
    return np.arange(int(d * SR)) / SR


def midi(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def lp(x, fc, passes=1):
    a = np.exp(-2 * np.pi * fc / SR)
    for _ in range(passes):
        x = lfilter([1 - a], [1, -a], x)
    return x


def hp(x, fc, passes=1):
    for _ in range(passes):
        x = x - lp(x, fc)
    return x


def bp(x, lo, hi):
    return lp(hp(x, lo), hi)


def noise(d):
    return rng.standard_normal(int(d * SR))


def env_ad(n, a, r, curve=2.0):
    e = np.ones(n)
    na = max(1, int(a * SR))
    nr = max(1, int(r * SR))
    e[:na] = np.linspace(0, 1, na)
    if nr < n:
        e[-nr:] *= np.linspace(1, 0, nr) ** curve
    return e


def add(sig, at, g=1.0, pan=0.0, send=0.0):
    i = int(at * SR)
    if i >= N or i < -len(sig):
        return
    if i < 0:
        sig = sig[-i:]
        i = 0
    sig = sig[: N - i]
    pan_arr = pan if np.ndim(pan) else np.full(len(sig), pan)
    pan_arr = np.asarray(pan_arr)[: len(sig)]
    gl = np.sqrt((1 - pan_arr) / 2)
    gr = np.sqrt((1 + pan_arr) / 2)
    dry[0, i : i + len(sig)] += sig * g * gl
    dry[1, i : i + len(sig)] += sig * g * gr
    if send:
        wet[0, i : i + len(sig)] += sig * g * gl * send
        wet[1, i : i + len(sig)] += sig * g * gr * send


# ---------------- vozes ----------------
def bell(f, d=2.2, bright=1.0):
    t = tt(d)
    parts = [(1, 1.0, 1.0), (2.756, 0.34, 1.8), (5.404, 0.18 * bright, 2.8), (8.933, 0.08 * bright, 4.2)]
    s = np.zeros_like(t)
    for ratio, amp, dec in parts:
        s += amp * np.sin(2 * np.pi * f * ratio * t) * np.exp(-t * (5.2 / d) * dec)
    s *= np.minimum(1, t / 0.002)
    return s


def pluck(f, d=0.6):
    t = tt(d)
    s = np.sin(2 * np.pi * f * t) * np.exp(-t * 6.5) + 0.35 * np.sin(4 * np.pi * f * t) * np.exp(-t * 11) + 0.12 * np.sin(6 * np.pi * f * t) * np.exp(-t * 16)
    s += 0.08 * hp(noise(d), 2000) * np.exp(-t * 90)
    return s * np.minimum(1, t / 0.003)


def pad_note(f, d):
    t = tt(d)
    s = np.zeros_like(t)
    for det, amp in [(0.0, 1.0), (0.0035, 0.7), (-0.0035, 0.7)]:
        ff = f * (1 + det)
        s += amp * (np.sin(2 * np.pi * ff * t) + 0.25 * np.sin(4 * np.pi * ff * t) + 0.08 * np.sin(6 * np.pi * ff * t))
    s = lp(s, 1800)
    return s * env_ad(len(t), 0.55, min(0.9, d * 0.5), 1.2) / 2.2


def thump(f0=130, f1=52, d=0.2):
    t = tt(d)
    f = f1 + (f0 - f1) * np.exp(-t * 28)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 20)
    s += 0.5 * lp(noise(d), 900) * np.exp(-t * 60)
    return s


def click(d=0.05, fc=3500):
    t = tt(d)
    return hp(noise(d), fc) * np.exp(-t * 110)


def shaker(d=0.06, fc=5500):
    t = tt(d)
    return hp(noise(d), fc) * np.exp(-t * 55) * np.minimum(1, t / 0.004)


def swoosh(d, lo, hi, shape="mid"):
    x = bp(noise(d), lo, hi)
    n = len(x)
    u = np.linspace(0, 1, n)
    e = np.sin(np.pi * u) ** (1.6 if shape == "mid" else 1.0)
    if shape == "in":
        e = u ** 2.2 * (1 - u) ** 0.4
    return x * e


def shing(d=0.7, base=1.0):
    t = tt(d)
    s = np.zeros_like(t)
    for fr, a in [(2100, 1), (3170, 0.8), (4470, 0.6), (6040, 0.5), (7900, 0.35)]:
        s += a * np.sin(2 * np.pi * fr * base * t) * np.exp(-t * 9)
    return s * np.minimum(1, t / 0.003) * 0.35


def creak(d):
    t = tt(d)
    f = 70 + 60 * np.abs(np.sin(2 * np.pi * 2.3 * t)) + 25 * np.sin(2 * np.pi * 7 * t)
    ph = np.cumsum(f) / SR
    saw = (ph % 1) * 2 - 1
    s = bp(saw * (0.6 + 0.4 * rng.random(len(t))), 140, 900)
    sq = np.sin(2 * np.pi * np.cumsum(850 + 420 * np.sin(2 * np.pi * 1.7 * t)) / SR) * 0.07
    return (s * 0.9 + sq) * env_ad(len(t), 0.05, 0.12, 1.0)


def pan_sweep(n, a, b):
    return np.linspace(a, b, n)


# ---------------- harmonia ----------------
CHORDS = {  # compasso (2 s) → (raiz do baixo, notas do pad)
    "C": (36, [55, 60, 64, 67]),
    "Am": (33, [57, 60, 64, 69]),
    "F": (29, [53, 57, 60, 65]),
    "G": (31, [55, 59, 62, 67]),
}
BAR = 2.0
prog_bars = {1: "C", 2: "Am", 3: "F", 4: "G", 5: "C", 6: "Am", 7: "F", 8: "G", 9: "C", 10: "C"}
prog_bars[0] = None


def bar_start(b):
    return b * BAR


# pad
for b, ch in prog_bars.items():
    if not ch:
        continue
    root, notes = CHORDS[ch]
    d = BAR + 0.7 if b < 10 else 3.0
    gain = 0.055 if b < 3 else 0.07
    for m in notes:
        add(pad_note(midi(m), d), bar_start(b), g=gain, pan=rng.uniform(-0.3, 0.3), send=0.35)

# baixo (pizzicato): batidas 1 e 3; colcheias na parte do desfile
for b, ch in prog_bars.items():
    if not ch or b < 1 or b > 9:
        continue
    root = CHORDS[ch][0]
    hits = [0, 1.0] if b < 5 or b > 6 else [0, 0.5, 1.0, 1.5]
    for h in hits:
        if b == 9 and h > 0:
            continue
        add(pluck(midi(root + 12), 0.5), bar_start(b) + h, g=0.2, pan=-0.05)
        if b >= 5 and b <= 6:
            add(pluck(midi(root + 24), 0.3), bar_start(b) + h + 0.25, g=0.06, pan=0.1)

# arpejo de caixinha de música (colcheias) nos compassos 1–2 e 7–8
ARP = {"C": [72, 76, 79, 76], "Am": [69, 72, 76, 72], "F": [65, 69, 72, 69], "G": [67, 71, 74, 71]}
for b in [1, 7, 8]:
    ch = prog_bars[b]
    for k in range(8):
        add(bell(midi(ARP[ch][k % 4]), 1.0, 0.5), bar_start(b) + k * 0.25, g=0.05 + (0.02 if k % 2 == 0 else 0), pan=-0.4 + 0.1 * (k % 4), send=0.45)

# guizos (sleigh bells) — colcheias; mais cheios no desfile
for b in range(1, 9):
    for k in range(8):
        t = bar_start(b) + k * 0.25
        if t < 2.0 or t > 20.0:
            continue
        accent = 1.0 if k % 2 == 0 else 0.55
        g = (0.05 if 5 <= b <= 6 else 0.03) * accent
        add(shaker(0.07, 5200 + 500 * (k % 3)), t, g=g, pan=0.5 if k % 2 else -0.5, send=0.2)

# melodia (compassos 5–9), original
MEL = {
    5: [(0, 76), (1, 79), (2, 84), (3, 79)],
    6: [(0, 81), (1, 79), (2, 76), (3, 72)],
    7: [(0, 77), (1, 81), (2, 84), (3, 81)],
    8: [(0, 79), (1, 83), (2, 86), (3, 83)],
}
for b, notes in MEL.items():
    for beat, m in notes:
        add(bell(midi(m), 1.6), bar_start(b) + beat * 0.5, g=0.11, pan=0.12, send=0.5)

# ---------------- foley e eventos ----------------
M = TL["marks"]

# 0–1 s: peneira + farinha caindo
t0, t1 = 0.0, M["cutToSnow"] / FPS
x = bp(noise(t1 + 0.4), 2500, 9000)
tx = tt(t1 + 0.4)
shake = 0.55 + 0.45 * np.abs(np.sin(2 * np.pi * 9.5 * tx))
add(x * shake * np.minimum(1, tx / 0.05) * 0.35, 0.0, g=0.5, pan=0.0, send=0.15)
for k in range(10):
    add(click(0.04, 2500) * 0.5, 0.05 + k * 0.1 + rng.uniform(-0.01, 0.01), g=0.18, pan=rng.uniform(-0.2, 0.2))
add(lp(noise(0.9), 260, 2) * env_ad(int(0.9 * SR), 0.1, 0.4, 1.0) * 0.5, 0.0, g=0.5, pan=0.0)  # corpo do jato

# corte farinha → neve (nuvem de pó)
add(swoosh(0.5, 300, 4500, "mid") * 0.9, sec(M["cutToSnow"]) - 0.22, g=0.5, send=0.4)
add(thump(95, 60, 0.3) * 0.5, sec(M["cutToSnow"]) - 0.02, g=0.5)

# vento suave + neve (1–3.4 s)
wind = lp(noise(3.0), 420, 2)
tw = tt(3.0)
add(wind * (0.5 + 0.5 * np.sin(2 * np.pi * tw / 3.0 * 0.5 + 0.5)) * env_ad(len(tw), 0.8, 1.0, 1.0), 1.0, g=0.6, pan=0.0)

# letreiro acende (f94–99) + luzes correndo
add(click(0.05, 2000) * 1.0, sec(94), g=0.35, pan=-0.1)
t = tt(0.55)
add((np.sin(2 * np.pi * 120 * t) * 0.5 + np.sin(2 * np.pi * 240 * t) * 0.25) * np.exp(-t * 6) * np.minimum(1, t / 0.02), sec(94), g=0.12)
add(bell(midi(84), 1.6), sec(96), g=0.13, pan=-0.1, send=0.5)
for i, f in enumerate(np.arange(70, 180, 7.5)):
    add(click(0.03, 4500) * 0.6, sec(f), g=0.07, pan=-0.6 + 1.2 * ((i % 22) / 22.0))

# cortador estrela (180–216): shing + varrida
add(swoosh(0.6, 600, 7000, "in") * 1.0, sec(M["starWipe"][0]) - 0.05, g=0.5, pan=-0.2, send=0.35)
add(shing(0.9), sec(M["starWipe"][0]), g=0.5, pan=0.1, send=0.45)
add(thump(110, 55, 0.3) * 0.6, sec(M["starWipe"][1]) - 0.1, g=0.5)

# rolo de massa (f186–224)
tr = tt(0.7)
rumble = lp(noise(0.7), 340, 2) * (0.6 + 0.4 * np.sin(2 * np.pi * 11 * tr))
add(rumble * env_ad(len(tr), 0.05, 0.2, 1.0), sec(M["pin"][0]), g=1.1, pan=pan_sweep(len(tr), -0.7, 0.7))

# estampas: cortador desce (whoosh) + batida + farinha + salto + pouso
pent = [72, 76, 81, 76, 84, 81]
for i, s in enumerate(TL["stamps"]):
    ts = sec(s["f"])
    px = (s["cut"][0] / 1920) * 2 - 1
    add(swoosh(0.22, 800, 5000, "in") * 0.7, ts - 0.2, g=0.35, pan=px * 0.6, send=0.1)
    add(thump(135 + 8 * i, 58, 0.22) * 0.9, ts, g=0.62, pan=px * 0.6)
    add(shing(0.35, 1.0 + 0.05 * i) * 0.45, ts + 0.005, g=0.35, pan=px * 0.6, send=0.3)
    add(hp(noise(0.22), 1800) * np.exp(-tt(0.22) * 16) * 0.7, ts + 0.01, g=0.28, pan=px * 0.5)
    add(bell(midi(pent[i]), 1.4), ts, g=0.15, pan=px * 0.4, send=0.5)
    hop = ts + 12 / FPS
    add(swoosh(0.38, 400, 3000, "mid") * 0.5, hop, g=0.26, pan=pan_sweep(int(0.38 * SR), px * 0.6, (s["slot"][0] / 1920) * 2 - 1))
    add(click(0.06, 1500) * 0.9 + 0.5 * thump(420, 260, 0.06), ts + 38 / FPS, g=0.2, pan=(s["slot"][0] / 1920) * 2 - 1)

# bandeja sai da bancada (f372–404) + cortador árvore (390–426)
add(bp(noise(0.55), 1200, 5000) * env_ad(int(0.55 * SR), 0.04, 0.3, 1.0) * 0.45, sec(372), g=0.6, pan=pan_sweep(int(0.55 * SR), 0.2, 0.9))
add(swoosh(0.7, 500, 6500, "in") * 1.0, sec(M["treeWipe"][0]) - 0.05, g=0.5, send=0.35)
add(shing(1.0, 0.8), sec(M["treeWipe"][0]), g=0.5, send=0.5)
add(bell(midi(79), 1.8), sec(M["treeWipe"][0]), g=0.13, send=0.5)

# forno: porta (f446–482) rangido, baque, calor, brasa
d0, d1 = sec(M["ovenDoor"][0]), sec(M["ovenDoor"][1])
add(creak(d1 - d0 + 0.08), d0, g=0.5, pan=0.0, send=0.15)
add(thump(80, 40, 0.5) * 1.0, d1, g=0.75)
add(shing(0.8, 0.55), d1, g=0.3, send=0.4)
add(lp(noise(2.4), 700, 2) * env_ad(int(2.4 * SR), 0.35, 1.0, 1.0), d1 - 0.1, g=0.75)  # sopro de calor
for _ in range(60):
    tc = rng.uniform(d1, 10.0)
    add(click(0.02, rng.uniform(1500, 5000)) * rng.uniform(0.3, 1.0), tc, g=0.1, pan=rng.uniform(-0.8, 0.8))
# bandeja desliza para fora (f480–540) + vapor
add(bp(noise(1.0), 900, 4500) * env_ad(int(1.0 * SR), 0.06, 0.4, 1.0) * 0.55, sec(480), g=0.6, pan=pan_sweep(int(1.0 * SR), -0.2, 0.2))
add(hp(noise(2.0), 3000) * env_ad(int(2.0 * SR), 0.6, 0.8, 1.0) * 0.4, sec(500), g=0.28, send=0.3)
for k, m in enumerate([67, 72, 76]):  # "calorzinho": três notas quando a bandeja chega
    add(bell(midi(m), 2.0), sec(520) + k * 0.12, g=0.12, pan=-0.2 + 0.2 * k, send=0.55)

# faixas (f596–616): cinco passadas rápidas, alternando lados
for i in range(5):
    tb = sec(M["bands"][0] + i * 2)
    sgn = 1 if i % 2 else -1
    add(swoosh(0.24, 700, 6000, "in") * 0.9, tb, g=0.4, pan=pan_sweep(int(0.24 * SR), -0.9 * sgn, 0.9 * sgn))
add(thump(120, 60, 0.25) * 0.7, sec(M["bands"][0]), g=0.45)

# desfile: cada item cruza o centro → nota + passada (estéreo segue a imagem)
L = TL["lanes"]
cross = []
for idx, it in enumerate(TL["items"]):
    lane = L[it["lane"]]
    prev = None
    for f in np.arange(M["parade"][0], M["parade"][1], 0.25):
        t = (f - M["parade"][0]) / FPS
        xx = ((it["x0"] + lane["v"] * t) % lane["period"]) - 240
        if prev is not None and abs(xx - prev) < 300 and (prev - 960) * (xx - 960) <= 0:
            cross.append((f / FPS, np.sign(lane["v"]), idx))
        prev = xx
cross.sort()
scale = [72, 76, 79, 81, 84, 79, 76, 81]
for k, (tc, direction, idx) in enumerate(cross):
    n = int(0.42 * SR)
    add(swoosh(0.42, 500, 5500, "mid") * 0.8, tc - 0.2, g=0.3, pan=pan_sweep(n, -0.7 * -direction, 0.7 * -direction), send=0.1)
    add(bell(midi(scale[k % len(scale)] + (12 if direction > 0 else 0)), 1.2, 0.8), tc - 0.02, g=0.09, pan=-0.35 * direction, send=0.4)
# figurantes desfocados em primeiro plano: "fwoom" grave
F = L["F"]
for it in TL["foreground"]:
    prev = None
    for f in np.arange(M["parade"][0], M["parade"][1], 0.25):
        t = (f - M["parade"][0]) / FPS
        xx = ((it["x0"] + F["v"] * t) % F["period"]) - 520
        if prev is not None and abs(xx - prev) < 600 and (prev - 960) * (xx - 960) <= 0:
            tc = f / FPS
            n = int(0.55 * SR)
            add(swoosh(0.55, 120, 1800, "mid") * 1.0, tc - 0.27, g=0.55, pan=pan_sweep(n, 0.85, -0.85), send=0.15)
        prev = xx

# coroa: cada item pousa no anel, notas subindo em pentatônica (arpejo) — 12 itens
ring_scale = [72, 74, 76, 79, 81, 84, 86, 88, 91, 93, 96, 91]
for slot in range(12):
    tl = (M["wreath"][0] + slot * 3 + 56) / FPS
    ang = np.deg2rad(-90 + slot * 30)
    p = float(np.cos(ang)) * 0.6
    add(bell(midi(ring_scale[slot]), 1.4, 1.0), tl, g=0.12, pan=p, send=0.55)
    add(click(0.05, 1200) * 0.8 + 0.4 * thump(300, 160, 0.05), tl, g=0.12, pan=p)
add(lp(noise(1.7), 3500, 2) * env_ad(int(1.7 * SR), 0.5, 0.6, 1.0) * 0.3, sec(M["wreath"][0]) + 0.1, g=0.3, send=0.2)  # folhas
for i in range(10):
    add(swoosh(0.3, 600, 5000, "mid") * 0.6, sec(M["wreath"][0]) + i * 0.1, g=0.15, pan=rng.uniform(-0.8, 0.8))

# laço cai (f892–918)
add(swoosh(0.4, 300, 2500, "in") * 0.9, sec(M["bow"] - 14), g=0.4, pan=-0.2)
add(thump(190, 90, 0.25) * 0.7, sec(M["bow"] + 12), g=0.5, pan=-0.2)
add(bell(midi(67), 1.8), sec(M["bow"] + 12), g=0.12, pan=-0.2, send=0.5)

# vela acende (f936–952) + luzinhas
add(hp(noise(0.5), 1800) * np.exp(-tt(0.5) * 5) * np.minimum(1, tt(0.5) / 0.03) * 0.8, sec(M["candle"]) - 0.1, g=0.25)
add(lp(noise(0.5), 500) * np.exp(-tt(0.5) * 7) * 0.9, sec(M["candle"]), g=0.3)
for k in range(12):
    add(bell(midi(84 + [0, 4, 7, 12][k % 4]), 0.9, 0.6), sec(M["candle"]) + 0.05 + k * 0.045, g=0.045, pan=rng.uniform(-0.8, 0.8), send=0.55)

# título (f1000–1080): subida e sino final (f1080 = 18.0 s)
add(swoosh(0.9, 200, 5000, "in") * 0.8, sec(1000) - 0.1, g=0.35, send=0.3)
bt = sec(M["bell"])
add(bell(midi(72), 6.0, 1.0), bt, g=0.2, send=0.6)
add(bell(midi(84), 5.0, 0.8), bt, g=0.14, send=0.6)
add(bell(midi(79), 4.2, 0.8), bt + 0.02, g=0.09, pan=0.2, send=0.6)
add(thump(100, 50, 0.4) * 0.5, bt, g=0.35)
for i, (m, p) in enumerate([(96, 0.5), (91, -0.4), (100, 0.2), (88, -0.2), (103, 0.4)]):
    add(bell(midi(m), 1.6, 1.0), bt + 0.1 + i * 0.083, g=0.05, pan=p, send=0.6)

# ---------------- mix ----------------
t_ir = tt(2.2)
ir = np.stack([rng.standard_normal(len(t_ir)) * np.exp(-t_ir * 2.6) for _ in range(2)])
ir = lp(ir, 5200)
ir /= np.sqrt((ir ** 2).sum(axis=1, keepdims=True))
rev = np.stack([fftconvolve(wet[c], ir[c])[:N] for c in range(2)])
mix = dry + rev * 0.7

# fade-in curto e saída suave
mix[:, : int(0.01 * SR)] *= np.linspace(0, 1, int(0.01 * SR))
mix[:, -int(0.9 * SR) :] *= np.linspace(1, 0, int(0.9 * SR)) ** 1.5
peak = np.abs(mix).max()
mix = mix / peak * 0.89
pcm = (mix.T * 32767).astype("<i2")
out = os.path.join(HERE, "..", "public", "audio.wav")
with wave.open(out, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
rms = np.sqrt((mix ** 2).mean())
print(f"audio.wav: {DUR:.2f} s, pico {peak:.2f} → 0.89, rms {rms:.3f}, cruzamentos do desfile: {len(cross)}")
