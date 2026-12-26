"""Two mixes on the picture's own clock: out/mix-songs.wav and out/mix-voice.wav.
Voice: audio/voice/<id>.wav when it is there (the ElevenLabs take), otherwise audio/temp/<id>.wav."""
import json, re, sys, subprocess
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt, resample_poly
R = Path(__file__).resolve().parent.parent; SR = 48000; rng = np.random.default_rng(12)
import soundfile as sf
tl = (R / 'src/timeline.js').read_text(encoding='utf8'); CK = json.loads((R / 'audio/clock.json').read_text()); DUR = CK['dur']; N = int(DUR * SR)
LINES = list(CK['at'].items())
from scipy.interpolate import PchipInterpolator
_g = np.arange(0, DUR, 1 / 240); _p = PchipInterpolator(CK['film'], CK['pic'])(_g); T = lambda v: float(np.interp(v, _p, _g))  # picture time -> film time
db = lambda v: 10 ** (v / 20)
def filt(x, lo, hi): return sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), x, axis=0)
def read(p):
    x, sr = sf.read(p, always_2d=True)
    if sr != SR: x = resample_poly(x, SR, sr)
    return np.repeat(x, 2, 1) if x.shape[1] == 1 else x[:, :2]
def put(buf, x, t, g=0, pan=0):
    i = int(t * SR); 
    if i < 0: x = x[-i:]; i = 0
    n = min(len(x), N - i)
    if n > 0: buf[i:i + n] += x[:n] * db(g) * np.array([min(1, 1 - pan), min(1, 1 + pan)])
# ---- voice, each line at the same loudness
voice = np.zeros((N, 2)); real = (R / 'audio/voice').exists()
for id_, t in LINES:
    x = read(R / ('audio/voice' if real else 'audio/temp') / f'{id_}.wav'); x = x + .55 * filt(x, 2200, 5200); y = filt(x, 300, 3800); a = np.abs(y[:, 0]); loud = np.sqrt((y[a > a.max() * .08] ** 2).mean())
    put(voice, x * db(-20) / loud, t, {'blank': -7, 'dekhna': -1, 'sach': 0}.get(id_, 0))
voice = sosfilt(butter(2, 90, 'high', fs=SR, output='sos'), voice, axis=0)
# ---- recorded sounds, placed so the attack lands on the frame
IDX = json.loads((R / 'audio/sfx/sfx.json').read_text()); C = {}
def rec(id_, rate=1):
    if id_ not in C:
        x = read(R / 'audio' / IDX[id_]['src']); C[id_] = (x / np.abs(x).max(), IDX[id_].get('leadMs', 0) / 1000)
    x, lead = C[id_]
    if rate != 1: k = np.arange(0, len(x) - 1, rate); x = np.stack([np.interp(k, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
    return x, lead / rate
fx = np.zeros((N, 2))
def hit(id_, t, g, pan=0, rate=1, dur=None):
    t = T(t)
    x, lead = rec(id_, rate); x = x.copy()
    if dur: n = min(len(x), int((lead + dur) * SR)); x = x[:n]; f = min(n, int(.03 * SR)); x[-f:] *= np.linspace(1, 0, f)[:, None]
    put(fx, x, t - lead, g, pan)
# ---- made here: air that rushes past with the camera, a pencil on paper, a low push under the big landings
def air(t0, t1, g, lo=180, hi=2600, back=False):
    t0, t1 = T(t0), T(t1)
    d = t1 - t0 + .25; n = int(d * SR); u = np.linspace(0, 1, n); pk = .62; e = np.where(u < pk, (u / pk) ** 2.6, (1 - (u - pk) / (1 - pk)) ** 1.8); z = rng.standard_normal((n, 2)); out = np.zeros((n, 2)); K = 14
    for k in range(K):  # the pitch rises towards the middle of the move, then falls
        c = k / (K - 1); f = lo * (hi / lo) ** (np.sin(np.pi * min(1, c * 1.05)) if not back else c); w = np.clip(1 - np.abs(u * (K - 1) - k), 0, 1)[:, None]; out += filt(z, f * .6, f * 1.5) * w * (400 / f) ** .3
    put(fx, out / np.abs(out).max() * e[:, None], t0 - .05, g)
def pencil(t0, t1, g, rate=9, pan=0):
    t0, t1 = T(t0), T(t1)
    n = int((t1 - t0) * SR); u = np.arange(n) / SR; s = np.abs(np.sin(np.pi * rate * u + .9 * np.sin(5.1 * u))) ** .7; z = filt(rng.standard_normal((n, 2)), 1900, 6800) + .5 * filt(rng.standard_normal((n, 2)), 500, 1100)
    e = np.minimum(1, np.minimum(u / .02, (n / SR - u) / .05)); put(fx, z / np.abs(z).max() * (s * e * (.75 + .25 * np.sin(37 * u)))[:, None], t0, g, pan)
def low(t, g, f=58, d=.42):
    t = T(t)
    u = np.arange(int(d * SR)) / SR; x = np.sin(2 * np.pi * (f * u + 34 * .05 * (1 - np.exp(-u / .05)))) * np.exp(-u / (d / 4)) * np.minimum(1, u / .003); put(fx, np.stack([x, x], 1), t, g)
POP, KNOCK, TICK, CLICK, SLICE = 'kenney-interface-bong_001', 'mixkit-2182', 'kenney-interface-tick_001', 'mixkit-3124', 'mixkit-2384'
# the lie
hit(TICK, .72, -15); low(.84, -9); hit('mixkit-2070', .86, -14); hit(POP, 1.36, -13, rate=1.25); hit(TICK, 1.72, -13, -.3); hit(TICK, 2.06, -13, .3, 1.2)
hit(POP, 2.42, -10, -.2); hit(POP, 2.54, -10, .2, 1.18); air(2.95, 3.62, -11)
# the lecture
pencil(3.55, 4.95, -21, 13); air(4.38, 4.72, -15, 500, 5200)
t, k = 3.6, .2
while t < 5.4: hit(TICK, t, -22 + (t - 3.6) * 2.4, rate=1 + (t - 3.6) * .22); t += k; k = max(.045, k * .9)
hit(POP, 5.2, -12, rate=1.1); hit(POP, 5.32, -12, rate=1.25); air(5.36, 5.95, -12)
# the solution, the book
for i in range(3): hit('mixkit-1530', 6.14 + i * .24, -16, -.2 + i * .2, 1.5, .24)
hit(POP, 6.96, -12, rate=1.2); hit(POP, 7.06, -12, rate=1.35); air(7.32, 7.8, -13, 260, 3600); hit('kenney-rpg-bookflip2', 7.56, -10)
for i in range(9): hit('mixkit-1530', 7.8 + 1.0 * (1 - (1 - i / 9) ** 1.35), -16, (i % 2) * .4 - .2, 1.7 + .06 * i, .16)
hit(POP, 9.0, -12, rate=1.3); hit(POP, 9.1, -12, rate=1.45); air(9.48, 10.0, -13, 300, 3000)
# the paper, and nothing
air(11.0, 11.42, -13, 160, 1500, True); low(11.42, -5, 50, .6); hit('mixkit-2070', 11.42, -8); hit(SLICE, 11.42, -8); hit(TICK, 12.6, -18)
for i in range(13): hit('mixkit-1125', 12.86 + i * .033 + rng.random() * .03, -20 - i * .3, rng.random() - .5, .8 + rng.random() * .5)
hit(TICK, 13.52, -20, rate=.8); hit(TICK, 13.88, -23, -.4, .7); hit(TICK, 14.34, -23, .4, .7); hit(TICK, 14.6, -20, rate=.8)
# the turn
hit(POP, 15.12, -13, rate=.9); hit(TICK, 16.2, -18); pencil(16.42, 17.3, -17, 7); hit(POP, 17.44, -15, rate=.8); air(18.4, 19.12, -12, 110, 1500)
pencil(19.12, 20.1, -18, 7); hit(POP, 19.86, -11, rate=1.6); air(20.15, 20.95, -16, 200, 1600); hit('kenney-rpg-cloth4', 20.62, -13)
for a in (26.3, 28.55): hit('mixkit-2997', a, -9, dur=.22); hit('kenney-rpg-cloth4', a + .16, -16, rate=1.3)
for i, a in enumerate((27.6, 27.9, 29.0)): hit(CLICK, a, -16, rate=1 + i * .06)
# out into the world
air(29.28, 30.2, -11, 120, 1700)
for i, d in enumerate((.1, 0, .13, .26)): hit(KNOCK, 29.94 + d, -14, (-.6, .1, .35, .7)[i], .8 + i * .08)
low(30.0, -10); air(30.95, 31.5, -13); air(31.85, 32.36, -14); low(33.12, -7); hit('mixkit-2070', 33.12, -10); air(33.55, 34.2, -12, 200, 2600, True)
hit(TICK, 34.8, -18); hit(POP, 35.06, -10, -.2); hit(POP, 35.18, -10, .2, 1.18); pencil(36.1, 36.62, -18, 8); hit(CLICK, 36.52, -12)
air(36.86, 37.4, -15, 300, 3200); pencil(37.0, 37.73, -18, 8); hit(POP, 37.68, -8, rate=1.6)
# the room itself, so that silence is an exam hall and not a gap in the file
tone = filt(rng.standard_normal((N, 2)), 90, 900); fx += tone / np.abs(tone).max() * db(-44)
# ---- songs: one is stuck on the same second and a half while nothing is learnt; the other starts when the pen does
def song(p, frm, at, to, g, fin, fout):
    x = read(p); a = int(frm * SR); x = x[a:a + int((to - at) * SR)].copy(); n = len(x); u = np.arange(n) / SR; x *= (np.minimum(1, u / fin) * np.minimum(1, (n / SR - u) / fout))[:, None]; b = np.zeros((N, 2)); put(b, x, at, g); return b
music = song(R / 'audio/songs/stuck.wav', 229.03 - 215, 0, T(13.42), -7, .004, .012) + song(R / 'audio/songs/less.wav', 9.6 - T(20) + T(14.85), T(14.85), DUR, -8.5, .25, .5)
e = np.abs(voice).max(1); h = 480; e = np.array([e[i:i + h].max() for i in range(0, N, h)]); lv = np.zeros(len(e)); s = 0
for i, v in enumerate(e): tgt = min(1, v / db(-24)); s += (tgt - s) * (.35 if tgt > s else .035); lv[i] = s
lv = np.interp(np.arange(len(lv)) + 6, np.arange(len(lv)), lv)  # makes way 60 ms before she speaks
fx *= db(-4.5 * np.interp(np.arange(N), np.arange(len(lv)) * h, lv))[:, None]
duck = db(-12 * np.interp(np.arange(N), np.arange(len(lv)) * h, lv)); mid = filt(music, 450, 4200); music = (music - .72 * mid * np.interp(np.arange(N), np.arange(len(lv)) * h, lv)[:, None]) * duck[:, None]
def limit(x, c=.89): # look-ahead 4 ms
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    g = np.minimum(1, c / np.maximum(1e-9, np.abs(x).max(1))); return x * uniform_filter1d(minimum_filter1d(g, 385), 193)[:, None]
(R / 'out').mkdir(exist_ok=True); rms = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
for name, x in (('songs', voice + fx * db(-1) + music), ('voice', voice + fx * db(1.5))): sf.write(R / f'out/mix-{name}.wav', limit(x * db(3)), SR, subtype='PCM_24')
ts = lambda v: f"{int(v // 3600):02}:{int(v % 3600 // 60):02}:{int(v % 60):02},{int(round(v % 1 * 1000)) % 1000:03}"
say = [(CK['at'][k], s) for k, s in re.findall(r"\['(\w+)', [\d.]+, '([^']+)'\]", tl)]; (R / 'subtitles_hinglish.srt').write_text('\n'.join(f"{i + 1}\n{ts(float(a))} --> {ts(min(float(a) + 2.2, float(say[i + 1][0]) - .04 if i + 1 < len(say) else DUR - 1.5))}\n{b}\n" for i, (a, b) in enumerate(say)), encoding='utf8')
print('voice:', 'ElevenLabs' if real else 'TEMPORARY', f'| rms voice {rms(voice):.1f}  fx {rms(fx):.1f}  music {rms(music):.1f} dB')
if '--check' in sys.argv:
    b = lambda x: filt(x, 300, 3800)
    v, m = b(voice), b(music + fx * db(-1))
    for id_, t in LINES:
        i, j = int(t * SR), int(t * SR) + sf.info(str(R / f'audio/voice/{id_}.wav')).frames; print(f"{id_:7} voice {rms(v[i:j]):6.1f}  under it {rms(m[i:j]):6.1f}  clear by {rms(v[i:j]) - rms(m[i:j]):5.1f} dB")
