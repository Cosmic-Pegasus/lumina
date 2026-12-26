# Vesper reel: what was made and checked

**Idea.** "Samajh aa gaya" is Class 12's favourite lie. The two o's of *jhooth* are its eyes. They become the *aa*, watch three kinds of fake studying, go blank in front of the paper, and say the same words at the end when they are true.

**Real:** every screen, the Coulomb question and its steps come from vesper.co.in. **Staged:** the devices, the stairs, the lecture and the book page. No student numbers, ratings or results are claimed, and the film does not say every chapter is ready.

**Measured** (look.py, lint.mjs)
- G0 pass: 39.73 s, sound present. G2 pass: no empty frames. G5 pass, but that tool cannot see text drawn on a canvas.
- G3 reports a fail: "final shot 70 % of the film". The film is one continuous camera, so there is no last cut to measure from. The end hold itself is 1.17 s (limit 1.4).
- Motion 3.3 against a human median of 6.8: calmer than most reels by this measure, because grounds are flat and holds are readable.
- Loudness about -14 LUFS in both versions, peak below -1 dB.
- Speech recognition finds every line in the song mix except the whispered "Blank", which is also on screen.

**Voice.** ElevenLabs, model eleven_v4, voice "Shivani - Warm Hinglish Storyteller", one take (610 credits). `audio/cut.py` cuts it into lines, runs it 10 % faster and re-times the picture to her words. For another take: replace `audio/voice/take.mp3`, put its word times in `CUT` and `WORDS`, then `sh build.sh`.
