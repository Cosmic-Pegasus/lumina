"""Cuts the ElevenLabs take into lines and writes src/clock.js: film time -> picture time, so every picture lands on its spoken word."""
import re, json, subprocess
from pathlib import Path
import numpy as np, soundfile as sf
from scipy.interpolate import PchipInterpolator
R = Path(__file__).resolve().parent.parent; V = R / 'audio/voice'; SR = 48000; PACE = 1.1
# start and end of each line in the take, from ElevenLabs' own word times
CUT = dict(hook=(.08, 2.72), jhooth=(3.44, 4.32), lec=(4.56, 6.12), s1=(6.24, 7.12), sol=(7.28, 8.08), s2=(8.24, 9.36), hi=(9.52, 11.04), s3=(11.2, 12.28), paper=(12.56, 14.44), dimaag=(14.72, 15.6), blank=(17.0, 17.5), dekhna=(18.32, 19.56), likhna=(19.76, 20.88), alag=(21.12, 22.36), vesper=(22.8, 24.16), board=(24.32, 26.44), agli=(26.64, 27.36), bolo=(27.52, 28.48), tap=(28.64, 29.52), kyun=(29.68, 31.44), paanch=(31.87, 32.84), phone=(32.96, 34.52), free=(34.56, 35.04), isbaar=(35.5, 37.76), sach=(37.82, 38.56))
# picture moment -> the word (its time in the take) it belongs to
WORDS = [('hook', .08, 1.04), ('hook', .42, 1.44), ('hook', .76, 1.8), ('hook', 1.12, 1.98), ('lec', 4.46, 5.44), ('paper', 10.78, 13.28), ('dimaag', 12.14, 14.88), ('likhna', 16.45, 20.24), ('alag', 17.6, 21.36), ('vesper', 19.72, 23.44), ('board', 22.0, 25.52), ('tap', 25.95, 28.8), ('kyun', 28.05, 31.12), ('phone', 32.0, 33.6), ('isbaar', 34.98, 36.453)]
tl = (R / 'src/timeline.js').read_text(encoding='utf8'); L = [(a, float(b)) for a, b in re.findall(r"\['(\w+)', ([\d.]+),", tl)]; END = 38.9
pcm = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', str(V / 'take.mp3'), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
at, start, prev = {}, .04, None
for i, (id_, pic) in enumerate(L):
    a, b = CUT[id_]; lo = max(a - .05, CUT[L[i - 1][0]][1] + .02 if i else 0); hi = min(b + .1, CUT[L[i + 1][0]][0] - .02 if i + 1 < len(L) else 99); x = pcm[int(lo * SR):int(hi * SR)].copy()
    e = np.convolve(np.abs(x), np.ones(480) / 480, 'same'); on = np.flatnonzero(e > e.max() * .035); p, q = max(0, on[0] - 480), min(len(x), on[-1] + 1900); x = x[p:q]; f = 360; x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
    sf.write(V / 'raw.wav', x, SR); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(V / 'raw.wav'), '-af', f'atempo={PACE}', '-ar', str(SR), str(V / f'{id_}.wav')], check=True)
    d = len(x) / SR / PACE; at[id_] = (start, lo + p / SR, d); slot = (L[i + 1][1] if i + 1 < len(L) else END) - pic + (.27 if id_ == 'hook' else 0); start += max(slot, d + .06); print(f'{id_:7} film {at[id_][0]:6.2f}  picture {pic:6.2f}  long {d:.2f}  slot {slot:.2f}')
(V / 'raw.wav').unlink(); pts = [(0, -.62)] + [(at[i][0], p) for i, p in L if i != 'hook'] + [(at[i][0] + (w - at[i][1]) / PACE, p) for i, p, w in WORDS]
s0 = at['sach'][0]; pts += [(s0 + END - 36.15, END)]; pts.sort(); F, P = map(np.array, zip(*pts)); keep = np.r_[True, np.diff(F) > .1]; F, P = F[keep], P[keep]; assert (np.diff(P) > 0).all(), pts
DUR = round(F[-1] * 30) / 30; c = PchipInterpolator(F, P); g = np.arange(0, DUR + .2, 1 / 60); y = c(np.minimum(g, F[-1])); r = np.diff(P) / np.diff(F); print('film', DUR, 's | picture speed', r.min().round(2), 'to', r.max().round(2)); print([(float(F[i].round(2)), float(P[i].round(2)), float(r[i].round(2))) for i in range(len(r)) if not .7 < r[i] < 1.5])
(R / 'src/clock.js').write_text('// Written by audio/cut.py. Film seconds (60 per second) -> picture seconds.\nexport const FILM = %.4f;\nconst C = %s;\nexport const clock = (t) => { const f = Math.max(0, Math.min(C.length - 1.001, t * 60)), i = Math.floor(f); return C[i] + (C[i + 1] - C[i]) * (f - i); };\n' % (DUR, json.dumps([round(float(v), 4) for v in y])))
(R / 'audio/clock.json').write_text(json.dumps(dict(dur=DUR, film=F.tolist(), pic=P.tolist(), at={k: v[0] for k, v in at.items()})))
