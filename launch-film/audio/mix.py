"""Score and sounds for the film, made from nothing but numpy: a plucked string (the thread), breath, wood and paper.
python mix.py [voice.wav]  ->  mix.wav   With a recorded voice, everything else steps back while it speaks."""
import sys, re, json, subprocess, pathlib
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
HERE = pathlib.Path(__file__).parent; SR = 48000
T = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', "import('%s').then(m=>console.log(JSON.stringify({...m.T,DUR:m.DUR})))" % (HERE.parent / 'src/timeline.js').as_uri()]))
DUR = T['DUR']; N = int(DUR * SR); rng = np.random.default_rng(12)
dry = np.zeros((N, 2)); wet = np.zeros((N, 2)); music = np.zeros((N, 2)); mwet = np.zeros((N, 2))
def bp(x, lo, hi, o=2):
    k = [lo, hi] if lo and hi else (hi or lo); return sosfilt(butter(o, k, 'bandpass' if lo and hi else ('lowpass' if hi else 'highpass'), fs=SR, output='sos'), x)
def put(bus, x, t, g=1.0, pan=0.0, send=0.0, wbus=None):
    i = int(round(t * SR)); 
    if i < 0: x = x[-i:]; i = 0
    n = min(len(x), N - i)
    if n <= 0: return
    a = np.stack([x[:n] * np.cos((pan + 1) * np.pi / 4), x[:n] * np.sin((pan + 1) * np.pi / 4)], 1) * g * 1.2; bus[i:i + n] += a
    if send: wbus[i:i + n] += a * send
tt = lambda d: np.arange(int(d * SR)) / SR
def pluck(f, d=2.0, bright=0.5, damp=0.996):  # Karplus-Strong
    p = SR / f; n = int(p); b = rng.uniform(-1, 1, n); b = bp(np.tile(b, 3), None, 900 + 9000 * bright, 1)[n:2 * n]; y = np.zeros(int(d * SR)); y[:n] = b - b.mean(); s = 0.5
    # period by period, so numpy does the work
    L = len(y); i = n; prev = y[:n].copy()
    while i < L:
        cur = damp * (s * prev + (1 - s) * np.roll(prev, 1)); m = min(n, L - i); y[i:i + m] = cur[:m]; prev = cur; i += n
    y *= np.minimum(1, (L - np.arange(L)) / (0.05 * SR)); return y / (np.abs(y).max() + 1e-9)
def noise(d): return rng.standard_normal(int(d * SR))
def swish(d, lo, hi, peak=0.6):  # a moving band of air
    x = noise(d); t = np.linspace(0, 1, len(x)); out = np.zeros_like(x); K = 7
    for k in range(K):
        f = lo * (hi / lo) ** (k / (K - 1)); c = k / (K - 1); out += bp(x, f * 0.75, f * 1.3) * np.exp(-((t - c) * 3.6) ** 2)
    e = np.where(t < peak, (t / peak) ** 2, ((1 - t) / (1 - peak)) ** 1.6); return out * e / (np.abs(out * e).max() + 1e-9)
def thump(f=52, d=0.7): t = tt(d); return np.sin(2 * np.pi * (f * t + 26 * (1 - np.exp(-t * 26)) / 26 * 1.8)) * np.exp(-t * 6.5) + 0.25 * bp(noise(d), None, 500) * np.exp(-t * 40)
def tick(f=1900, d=0.05): t = tt(d); return (np.sin(2 * np.pi * f * t) * 0.6 + bp(noise(d), 1500, 6000) * 0.5) * np.exp(-t * 110)
def wood(f=430): t = tt(0.22); return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.71 * t) * np.exp(-t * 40)) * np.exp(-t * 26)
def tabla(f=165, bend=0.0, d=0.45): t = tt(d); return (np.sin(2 * np.pi * (f * t + bend * t * t)) + 0.35 * np.sin(2 * np.pi * f * 2.0 * t)) * np.exp(-t * 10) + 0.12 * bp(noise(d), 1200, 5000) * np.exp(-t * 90)
def scratch(d): x = bp(noise(d), 1400, 7200); t = tt(d); return x * (0.35 + 0.65 * np.abs(np.sin(np.pi * t / d * 8))) * np.minimum(1, t * 90) * np.minimum(1, (d - t) * 60) / 3
def paper(d=0.35): x = bp(noise(d), 900, 9000); t = tt(d); return x * np.exp(-t * 13) * (0.4 + 0.6 * (rng.random(len(x)) > 0.6)) / 3
def pad(fs, d, a=0.8, r=1.2, cut=900):
    t = tt(d); y = sum(np.sin(2 * np.pi * f * (1 + k * 0.0016) * t + rng.random() * 6) / (h ** 1.5) for f0 in fs for h in (1, 2, 3, 4) for k in (-1, 0, 1) for f in [f0 * h]); return bp(y, None, cut) * np.clip(t / a, 0, 1) ** 1.5 * np.clip((d - t) / r, 0, 1) ** 1.3 / (len(fs) * 3)
m = lambda n: 440 * 2 ** ((n - 69) / 12)

# ---- the problem: writing, scratching out, faster and faster
for i, (a, b, c) in enumerate(T['rows']):
    a = max(a, 0.0)
    if b > a + .1: put(dry, scratch(b - a) * 0.5, a, 0.10, -0.2, 0.1, wet)
    if c > b: s = max(b, 0.62) if i == 0 else b; put(dry, scratch(c - s), s, 0.34 + 0.02 * i, 0.15, 0.12, wet)
    put(music, pluck(m([50, 50, 53, 50, 56, 53, 49][i]), 1.6, 0.25), a if i else 0.0, 0.30, 0, 0.35, mwet)
put(dry, thump(60, 0.4), 0.0, 0.35)
put(music, pad([m(38), m(45)], 9.4, 3, 0.05, 420), 4.2, 0.22)
t0, k = 4.8, 0
while t0 < 13.2: # a clock that hurries
    put(dry, tick(2100 if k % 2 else 1700), t0, 0.10 + 0.012 * k ** 0.5 * 3, 0.25 * (-1) ** k, 0.2, wet); t0 += 0.6 if t0 < 8.3 else (0.3 if t0 < 11.4 else 0.15); k += 1
for i, n in enumerate([50, 50, 51, 50, 50, 53, 51, 50, 50, 51, 53, 54, 56, 57]): put(music, pluck(m(n), 1.2, 0.18), 5.4 + i * 0.6 - max(0, i - 9) * 0.06, 0.24, -0.15, 0.3, mwet)
for i, h in enumerate([6.65, 7.75, 8.35, 8.8, 9.25, 9.5, 9.75, 9.95]): put(dry, swish(0.5, 500, 3000, 0.9), h - 0.5, 0.10, (-1) ** i * 0.5); put(dry, paper(), h, 0.5, (-1) ** i * 0.3, 0.2, wet); put(dry, thump(95, 0.25), h, 0.22)
x = pad([m(50), m(51), m(56)], 3.3, 3.1, 0.02, 1500); put(music, x, 10.25, 0.26)
# ---- the date
put(dry, swish(0.5, 300, 1600, 0.95), T['date'] - 0.22, 0.2); hit = T['date'] + 0.28
put(dry, thump(44, 1.3), hit, 0.95, 0, 0.35, wet); put(dry, wood(180), hit, 0.35, 0, 0.3, wet); put(dry, paper(0.5), hit, 0.4)
# ---- almost nothing: one slow clock, then the one end
room = bp(noise(DUR), 60, 420) / 3; put(dry, room, 0, 0.012)
for i, s in enumerate([14.35, 15.05, 15.75]): put(dry, tick(1700), s, 0.12 - 0.02 * i, 0, 0.7, wet)
put(music, pad([m(62)], 4.4, 2.0, 0.6, 700), 16.5, 0.075, 0, 0.8, mwet)
put(music, pluck(m(62), 2.4, 0.15), 19.0, 0.16, 0.1, 0.9, mwet); put(music, pluck(m(69), 3, 0.35), 20.55, 0.34, 0.15, 0.9, mwet)
# ---- the pull
put(dry, swish(0.62, 250, 6500, 0.8), T['pull'], 0.42, 0.1, 0.3, wet)
for i in range(16): put(dry, pluck(m(50 + [0, 7, 12, 16, 19, 24][i % 6] + 0), 0.5, 0.7), T['pull'] + 0.62 * (i / 16) ** 0.8, 0.07 + 0.006 * i, -0.6 + i * 0.08, 0.3, wet)
D0, B = 21.6, 0.6
put(dry, thump(49, 1.1), D0, 0.75, 0, 0.2, wet)
chords = [[50, 57, 62, 66], [47, 54, 62, 66], [43, 50, 59, 62], [45, 52, 61, 64]]  # D, Bm, G, A
lead = {0: 74, 1.5: 73, 2: 69, 3: 66, 4: 66, 4.5: 69, 5: 74, 5.5: 78}
for bar in range(7):
    c = chords[bar % 4]; s = D0 + bar * 4 * B
    if s > 37: break
    put(music, pad([m(n) for n in c], 4 * B + 0.5, 0.25, 0.5, 1100), s, 0.17, 0, 0.5, mwet)
    for b in range(4): put(music, pluck(m(c[0] - 12 if b % 2 == 0 else c[0] - 5), 0.7, 0.12, 0.992), s + b * B, 0.34)
    for e in range(8): put(music, pluck(m([c[1], c[2], c[3], c[2] + 12][e % 4]), 1.1, 0.45), s + e * B / 2, 0.15 + 0.04 * (e % 2 == 0), 0.45 * (-1) ** e, 0.4, mwet)
    if 27.0 < s + 1.2 < 30.6: continue  # lighter while the phone is read
    for e, (f, g) in enumerate([(98, .5), (0, 0), (330, .2), (165, .3), (98, .3), (330, .2), (165, .4), (330, .16)]):
        if f: put(music, tabla(f, 40 if f < 100 else 0), s + e * B / 2, g * 0.72, 0.15, 0.15, mwet)
for i, n in enumerate([62, 66, 69, 74, 78, 81]): put(music, pluck(m(n), 2, 0.5), T['sign'][0] + i * (T['sign'][1] - T['sign'][0]) / 6, 0.2, -0.3 + i * 0.1, 0.5, mwet)
for i, s in enumerate(T['steps']): put(music, pluck(m([62, 66, 69, 74][i]), 1.8, 0.6), s, 0.32, -0.2 + i * 0.12, 0.5, mwet); put(dry, wood([240, 300, 360, 480][i]), s, 0.28, 0, 0.2, wet); put(dry, thump(80, 0.2), s, 0.2)
put(dry, swish(0.5, 700, 4000, 0.7), T['laptop'] - 0.35, 0.10, 0.3); put(dry, tick(2600), T['laptop'], 0.25)
for i, s in enumerate(T['taps']): put(dry, tick(1500, 0.08), s, 0.42); put(dry, wood(620), s, 0.16, 0, 0.3, wet); put(music, pluck(m([74, 78, 81][i]), 1.8, 0.4), s + 0.12, 0.2, 0.2, 0.6, mwet)
put(dry, swish(0.8, 300, 2500, 0.5), 30.75, 0.14)
for i, s in enumerate(T['subjects'][1:]): put(dry, swish(0.45, 400 + 150 * i, 3600, 0.35), s - 0.08, 0.13, (-1) ** i * 0.4, 0.2, wet); put(music, pluck(m([69, 74, 78, 81][i]), 1.6, 0.6), s, 0.26, (-1) ** i * 0.25, 0.5, mwet)
put(dry, scratch(T['chapter'][1] - T['chapter'][0]) * 0.5, T['chapter'][0], 0.10)
# ---- home
E = (T['vee'][0] + T['vee'][1]) / 2; put(music, pad([m(50), m(57), m(62), m(66), m(69)], DUR - E, 0.5, 2.2, 1500), E, 0.27, 0, 0.7, mwet); put(dry, thump(46, 1.2), E + 0.05, 0.45, 0, 0.3, wet)
for i, n in enumerate([62, 66, 69, 74, 78]): put(music, pluck(m(n), 2.4, 0.45), T['name'][0] + i * 0.15, 0.2, -0.2 + i * 0.1, 0.6, mwet)
put(music, pluck(m(86), 2, 0.6), T['name'][1] - 0.02, 0.18, 0.1, 0.8, mwet); put(music, pluck(m(50), 2, 0.3), T['url'], 0.34, 0, 0.5, mwet); put(music, pluck(m(74), 2, 0.4), T['url'], 0.2, 0, 0.5, mwet)
# ---- a room, and the hard silence after the date
ir = noise(1.9) * np.exp(-tt(1.9) * 3.6); ir2 = noise(1.9) * np.exp(-tt(1.9) * 3.6); ir, ir2 = [bp(v, 250, 5200) / np.sqrt((v ** 2).sum()) for v in (ir, ir2)]
rev = lambda b: np.stack([fftconvolve(b[:, 0], ir)[:N], fftconvolve(b[:, 1], ir2)[:N]], 1)
t = np.arange(N) / SR; cut = np.where((t > hit) & (t < 16.45), 0.0, 1.0); cut = np.convolve(cut, np.ones(480) / 480, 'same')[:, None]; tail = np.where((t > hit) & (t < 16.45), np.exp(-(t - hit) * 2.4), 1.0)[:, None]
mus = music * cut + rev(mwet) * 0.9 * tail; fx = (dry + rev(wet) * 0.9 * tail)
voice = np.zeros((N, 2))
if len(sys.argv) > 1:
    v, sr = sf.read(sys.argv[1]); v = v.mean(1) if v.ndim > 1 else v
    if sr != SR: import soxr; v = soxr.resample(v, sr, SR)
    v = v[:N]; voice[:len(v)] = (v / np.abs(v).max() * 0.9)[:, None]
    e = np.convolve(np.abs(voice[:, 0]), np.ones(9600) / 9600, 'same'); duck = 1 - 0.62 * np.clip(e / 0.05, 0, 1); mus *= duck[:, None]; fx *= (1 - 0.35 * np.clip(e / 0.05, 0, 1))[:, None]
out = mus + fx * 0.9 + voice; out *= np.clip((DUR - t) / 0.25, 0, 1)[:, None]; out = np.tanh(out * 1.15 / max(1e-6, np.percentile(np.abs(out), 99.95)) * 0.8)
sf.write(HERE / 'mix.wav', out * 0.89, SR); print('mix.wav', round(DUR, 2), 's; quietest half second after the date:', round(float(np.sqrt((out[int(15.8 * SR):int(16.3 * SR)] ** 2).mean())), 4), ' loud part:', round(float(np.sqrt((out[int(24 * SR):int(27 * SR)] ** 2).mean())), 3))
