# Note for the next edit

- `sh build.sh` makes everything again (about five minutes). `sh build.sh audio/voice.wav` puts a recorded voice in and lowers the music under it.
- Every time lives in `src/timeline.js`: when the voice is recorded, set each word's start there. The picture, music and subtitles follow.
- `src/paths.js` is the thread, `src/film.js` the world and camera, `src/props.js` the notes, lecture and calendar, `audio/mix.py` the score and sounds.
- The site screens in `ui/` are recorded from the real build by `capture/capture.mjs` (site served on localhost:5179). They carry the date of the recording ("in 54 days" was true on 24 December 2026). Record again if the film goes out much later.
- **The voice is still missing.** ElevenLabs was busy. Chosen: Shivani, Warm Hinglish Storyteller, `u85ZUJcrmMUUrog2JcvZ`, model `eleven_v4`.

## The script, as the voice should read it
सच बोलना… Chapter one, कितनी बार शुरू किया? हर बार नया plan. हर बार वही page. चार घंटे का lecture, 2x पे. Notes, PDFs, screenshots. सब है. बस याद… कुछ नहीं. और sixteen February को, Physics का paper है. … सब उलझा हुआ है ना? बस… एक सिरा चाहिए. ये रहा. … ये है Vesper. पूरा chapter, एक-एक step में. हर answer, line by line. और हर line के साथ, क्यों. पाँचों subjects. Phone पे, laptop पे. Free. तो इस बार… Chapter one, आख़िरी बार. vesper.co.in
