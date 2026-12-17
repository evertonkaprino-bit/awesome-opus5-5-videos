"""Trilha e mixagem do filme vertical "Maria – Padaria e Café" (v2) — 100% sintetizada (sem samples nem músicas de terceiros).

Lê src/timeline.json para que cada som caia no mesmo quadro da imagem (60 fps, 120 BPM = 1 batida a cada 30 quadros).
Gera public/audio.wav (48 kHz, estéreo).
"""
import json
import os
import wave

import numpy as np
from scipy.signal import fftconvolve, lfilter

HERE = os.path.dirname(os.path.abspath(__file__))
TL = json.load(open(os.path.join(HERE, "..", "src", "v2", "tl2.json")))
FPS = TL["fps"]
SR = 48000
DUR = TL["duration"] / FPS
N = int(SR * DUR)
rng = np.random.default_rng(11)

BUS = {k: (np.zeros((2, N)), np.zeros((2, N))) for k in ("mus", "fx")}
CUR = ["mus"]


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
    dry, wet = BUS[CUR[0]]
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


# ---------------- música (bus "mus"): original, 120 BPM ----------------
CHORDS = {"C": (36, [55, 60, 64, 67]), "Am": (33, [57, 60, 64, 69]), "F": (29, [53, 57, 60, 65]), "G": (31, [55, 59, 62, 67])}
BAR = 2.0
prog_bars = {0: "C", 1: "Am", 2: "F", 3: "G", 4: "C", 5: "Am", 6: "F", 7: "G", 8: "C", 9: "C"}
for b, ch in prog_bars.items():
    root, notes = CHORDS[ch]
    d = BAR + 0.7 if b < 9 else 1.2
    for m in notes:
        add(pad_note(midi(m), d), b * BAR, g=0.06 if b < 2 else 0.075, pan=rng.uniform(-0.3, 0.3), send=0.35)
for b, ch in prog_bars.items():
    if b < 1 or b > 8:
        continue
    root = CHORDS[ch][0]
    hits = [0, 1.0] if b not in (4, 5) else [0, 0.5, 1.0, 1.5]
    for h in hits:
        if b == 8 and h > 0:
            continue
        add(pluck(midi(root + 12), 0.5), b * BAR + h, g=0.2, pan=-0.05)
ARP = {"C": [72, 76, 79, 76], "Am": [69, 72, 76, 72], "F": [65, 69, 72, 69], "G": [67, 71, 74, 71]}
for b in [0, 1, 6, 7]:
    ch = prog_bars[b]
    for k in range(8):
        add(bell(midi(ARP[ch][k % 4]), 1.0, 0.5), b * BAR + k * 0.25, g=0.05 + (0.02 if k % 2 == 0 else 0), pan=-0.4 + 0.1 * (k % 4), send=0.45)
for b in range(1, 9):
    for k in range(8):
        t = b * BAR + k * 0.25
        add(shaker(0.07, 5200 + 500 * (k % 3)), t, g=(0.05 if 4 <= b <= 5 else 0.03) * (1.0 if k % 2 == 0 else 0.55), pan=0.5 if k % 2 else -0.5, send=0.2)
MEL = {4: [(0, 76), (1, 79), (2, 84), (3, 79)], 5: [(0, 81), (1, 79), (2, 76), (3, 72)], 6: [(0, 77), (1, 81), (2, 84), (3, 81)], 7: [(0, 79), (1, 83), (2, 86), (3, 83)]}
for b, notes in MEL.items():
    for beat, m in notes:
        add(bell(midi(m), 1.6), b * BAR + beat * 0.5, g=0.1, pan=0.12, send=0.5)

# ---------------- foley e eventos (bus "fx") ----------------
CUR[0] = "fx"
M = TL["marks"]
ST = {s["id"]: s for s in TL["stages"]}


def wipe_sfx(stage, bell_note=None, shing_base=1.0):
    a, b = ST[stage]["wipe"]["range"]
    add(swoosh(0.6, 600, 7000, "in") * 1.0, sec(a) - 0.1, g=0.5, pan=-0.15, send=0.35)
    add(shing(0.9, shing_base), sec(a), g=0.5, pan=0.1, send=0.45)
    add(thump(110, 55, 0.3) * 0.6, sec(b) - 0.1, g=0.45)
    if bell_note:
        add(bell(midi(bell_note), 1.8), sec(a) + 0.02, g=0.13, send=0.5)


def bands_sfx(stage):
    a, b = ST[stage]["wipe"]["range"]
    for i in range(6):
        sgn = 1 if i % 2 else -1
        add(swoosh(0.24, 700, 6000, "in") * 0.9, sec(a + i * 2), g=0.38, pan=pan_sweep(int(0.24 * SR), -0.9 * sgn, 0.9 * sgn))
    add(thump(120, 60, 0.25) * 0.7, sec(a), g=0.4)


def jingle(at, n=8, g=0.1):
    for k in range(n):
        add(shaker(0.08, 5000 + 700 * (k % 3)), at + k * 0.05, g=g * (1 - k / (n * 1.4)), pan=rng.uniform(-0.8, 0.8), send=0.3)


# 0–0.9 s: o logotipo gira em 3D
add(swoosh(0.7, 300, 6500, "in") * 1.0, 0.0, g=0.5, pan=pan_sweep(int(0.7 * SR), -0.5, 0.0), send=0.3)
add(thump(120, 52, 0.4) * 0.7, sec(36), g=0.5)
add(bell(midi(84), 2.4), sec(36), g=0.14, send=0.55)
add(bell(midi(91), 2.0, 0.8), sec(36) + 0.03, g=0.08, pan=0.3, send=0.55)
add(shing(1.0, 1.0), sec(40), g=0.45, pan=0.2, send=0.5)  # reflexo varre a face
for k, m in enumerate([96, 91, 100, 88]):
    add(bell(midi(m), 1.4), sec(44) + k * 0.1, g=0.045, pan=rng.uniform(-0.7, 0.7), send=0.6)

# cortador estrela → filmagem real
wipe_sfx("footA", 79)
# guirlanda cai e balança
add(swoosh(0.4, 400, 3500, "in") * 0.7, sec(62), g=0.3, pan=0.0, send=0.2)
add(thump(160, 80, 0.25) * 0.6, sec(80), g=0.3)
jingle(sec(80), 10, 0.16)

# forno
wipe_sfx("oven", 76, 0.9)
d0, d1 = sec(M["ovenDoor"][0]), sec(M["ovenDoor"][1])
add(creak(d1 - d0 + 0.08), d0, g=0.5, pan=0.0, send=0.15)
add(thump(80, 40, 0.5) * 1.0, d1, g=0.75)
add(shing(0.8, 0.55), d1, g=0.3, send=0.4)
add(lp(noise(2.0), 700, 2) * env_ad(int(2.0 * SR), 0.35, 0.9, 1.0), d1 - 0.1, g=0.7)
for _ in range(45):
    add(click(0.02, rng.uniform(1500, 5000)) * rng.uniform(0.3, 1.0), rng.uniform(d1, sec(318)), g=0.1, pan=rng.uniform(-0.8, 0.8))
ta = sec(M["trayOut"][0])
add(bp(noise(0.9), 900, 4500) * env_ad(int(0.9 * SR), 0.06, 0.4, 1.0) * 0.55, ta, g=0.6, pan=pan_sweep(int(0.9 * SR), -0.2, 0.2))
add(hp(noise(1.6), 3000) * env_ad(int(1.6 * SR), 0.5, 0.7, 1.0) * 0.4, ta + 0.1, g=0.26, send=0.3)
for k, m in enumerate([67, 72, 76]):
    add(bell(midi(m), 2.0), sec(M["trayOut"][1]) + k * 0.12, g=0.11, pan=-0.2 + 0.2 * k, send=0.55)

# café
bands_sfx("coffee")
mi = sec(M["mugIn"][0])
add(swoosh(0.35, 300, 3000, "in") * 0.8, mi, g=0.35, pan=0.0)
add(thump(150, 70, 0.3) * 0.9, sec(M["mugIn"][1]) - 0.06, g=0.55)
add(bell(midi(88), 1.2, 1.0), sec(M["mugIn"][1]) - 0.04, g=0.12, pan=0.2, send=0.5)  # tim da caneca no pires
add(hp(noise(2.2), 3500) * env_ad(int(2.2 * SR), 0.7, 1.0, 1.0) * 0.4, sec(M["mugIn"][1]), g=0.2, send=0.3)
add(thump(400, 220, 0.08) * 0.6, sec(M["mugIn"][1]) + 0.35, g=0.25, pan=0.4)
add(thump(380, 200, 0.08) * 0.6, sec(M["mugIn"][1]) + 0.48, g=0.2, pan=-0.4)

# desfile: cada item cruza o centro → passada + nota (estéreo segue a imagem)
L = TL["lanes"]
CEN = 540
P0, P1 = M["paradeStart"], M["paradeEnd"]
wipe_sfx("parade", 81, 1.1)
cross = []
for idx, it in enumerate(TL["items"]):
    lane = L[it["lane"]]
    prev = None
    for f in np.arange(P0, P1, 0.25):
        t = (f - P0) / FPS
        xx = ((it["x0"] + lane["v"] * t) % lane["period"]) - 240
        if prev is not None and abs(xx - prev) < 300 and (prev - CEN) * (xx - CEN) <= 0:
            cross.append((f / FPS, np.sign(lane["v"]), idx))
        prev = xx
cross.sort()
scale = [72, 76, 79, 81, 84, 79, 76, 81]
for k, (tc, direction, idx) in enumerate(cross):
    n = int(0.42 * SR)
    add(swoosh(0.42, 500, 5500, "mid") * 0.8, tc - 0.2, g=0.3, pan=pan_sweep(n, -0.7 * -direction, 0.7 * -direction), send=0.1)
    add(bell(midi(scale[k % len(scale)] + (12 if direction > 0 else 0)), 1.2, 0.8), tc - 0.02, g=0.09, pan=-0.35 * direction, send=0.4)
F = L["F"]
for it in TL["foreground"]:
    prev = None
    for f in np.arange(P0, P1, 0.25):
        t = (f - P0) / FPS
        xx = ((it["x0"] + F["v"] * t) % F["period"]) - 300
        if prev is not None and abs(xx - prev) < 700 and (prev - CEN) * (xx - CEN) <= 0:
            add(swoosh(0.55, 120, 1800, "mid") * 1.0, f / FPS - 0.27, g=0.55, pan=pan_sweep(int(0.55 * SR), 0.85, -0.85), send=0.15)
        prev = xx

# segunda filmagem
wipe_sfx("footB", 79, 0.85)
jingle(sec(ST["footB"]["from"] + 8), 8, 0.12)

# coroa
bands_sfx("wreath")
ring_scale = [72, 74, 76, 79, 81, 84, 86, 88, 91, 93, 96, 91]
for slot in range(12):
    tl_ = (M["ringStart"] + slot * 3 + 28) / FPS
    ang = np.deg2rad(-90 + slot * 30)
    p = float(np.cos(ang)) * 0.6
    add(swoosh(0.3, 600, 5000, "mid") * 0.6, tl_ - 0.3, g=0.15, pan=pan_sweep(int(0.3 * SR), np.sign(p) * -0.9, p))
    add(bell(midi(ring_scale[slot]), 1.4, 1.0), tl_, g=0.1, pan=p, send=0.55)
    add(click(0.05, 1200) * 0.8 + 0.4 * thump(300, 160, 0.05), tl_, g=0.1, pan=p)
add(lp(noise(1.6), 3500, 2) * env_ad(int(1.6 * SR), 0.5, 0.6, 1.0) * 0.3, sec(M["ringStart"] + 20), g=0.3, send=0.2)
add(swoosh(0.5, 200, 4000, "in") * 0.9, sec(M["badgeIn"][0]) - 0.05, g=0.4, pan=0.0, send=0.3)
add(thump(100, 48, 0.4) * 0.8, sec(M["badgeIn"][1]), g=0.5)
add(shing(1.0, 0.9), sec(M["badgeIn"][1]) - 0.3, g=0.4, pan=-0.2, send=0.5)
add(swoosh(0.4, 300, 2500, "in") * 0.9, sec(M["bow"] - 12), g=0.4, pan=-0.1)
add(thump(190, 90, 0.25) * 0.7, sec(M["bow"] + 10), g=0.5)
add(bell(midi(67), 1.8), sec(M["bow"] + 10), g=0.12, send=0.5)

# sino final + luzinhas
bt = sec(M["bell"])
add(bell(midi(72), 6.0, 1.0), bt, g=0.2, send=0.6)
add(bell(midi(84), 5.0, 0.8), bt, g=0.14, send=0.6)
add(bell(midi(79), 4.2, 0.8), bt + 0.02, g=0.09, pan=0.2, send=0.6)
add(thump(100, 50, 0.4) * 0.5, bt, g=0.35)
for i, (m, p) in enumerate([(96, 0.5), (91, -0.4), (100, 0.2), (88, -0.2), (103, 0.4), (96, -0.5), (100, 0.3)]):
    add(bell(midi(m), 1.6, 1.0), bt + 0.1 + i * 0.083, g=0.05, pan=p, send=0.6)

# ---------------- narração ----------------
import subprocess, tempfile

voice_src = os.path.join(HERE, "..", "public", "voice", "narracao.mp3")
tmp = tempfile.mktemp(suffix=".wav")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", voice_src, "-ar", str(SR), "-ac", "1", "-c:a", "pcm_s16le", tmp], check=True)
with wave.open(tmp) as w:
    v = np.frombuffer(w.readframes(w.getnframes()), dtype="<i2").astype(np.float64) / 32768
os.remove(tmp)
v = hp(v, 85, 2)
v = v / np.abs(v).max()
voice = np.zeros((2, N))
st = int(TL["narrationStart"] * SR)
seg = v[: N - st]
voice[0, st : st + len(seg)] = seg
voice[1, st : st + len(seg)] = seg
# reverb bem leve na voz (cola na trilha)
vwet = np.zeros((2, N))
vwet[:, :] = voice * 0.10

# ---------------- ducking: a música abaixa enquanto a voz fala ----------------
act = np.zeros(N)
for _, a, b in TL["words"]:
    i0 = int((a + TL["narrationStart"] - 0.18) * SR)
    i1 = int((b + TL["narrationStart"] + 0.35) * SR)
    act[max(0, i0) : min(N, i1)] = 1.0
act = lp(act, 6, 2)
act = np.clip(act / max(1e-9, act.max()), 0, 1)
duck_mus = 1.0 - 0.58 * act
duck_fx = 1.0 - 0.38 * act

# ---------------- mix ----------------
t_ir = tt(2.2)
ir = np.stack([rng.standard_normal(len(t_ir)) * np.exp(-t_ir * 2.6) for _ in range(2)])
ir = lp(ir, 5200)
ir /= np.sqrt((ir ** 2).sum(axis=1, keepdims=True))


def render(bus):
    dry, wet = BUS[bus]
    rev = np.stack([fftconvolve(wet[c], ir[c])[:N] for c in range(2)])
    return dry + rev * 0.7


mus = render("mus") * duck_mus
fx = render("fx") * duck_fx
vrev = np.stack([fftconvolve(vwet[c], ir[c])[:N] for c in range(2)])
mix = voice * 1.0 + vrev * 0.5 + mus * 0.5 + fx * 0.55
mix[:, : int(0.01 * SR)] *= np.linspace(0, 1, int(0.01 * SR))
mix[:, -int(0.9 * SR) :] *= np.linspace(1, 0, int(0.9 * SR)) ** 1.5
peak = np.abs(mix).max()
mix = mix / peak * 0.89
pcm = (mix.T * 32767).astype("<i2")
out = os.path.join(HERE, "..", "public", "audio2_raw.wav")
with wave.open(out, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print(f"audio2_raw.wav: {DUR:.2f} s, pico {peak:.2f} → 0.89, travessias: {len(cross)}")
