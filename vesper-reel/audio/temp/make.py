"""Temporary voice, a line at a time (Microsoft, free): only until the ElevenLabs voice is recorded."""
import asyncio, edge_tts, subprocess, json
L = [('hook','Class 12 का सबसे बड़ा झूठ?','+8%'),('jhooth','समझ आ गया!','+4%'),('lec','Lecture देखा, two x पे.','+22%'),('s1','समझ आ गया.','+18%'),('sol','Solution पढ़ा.','+22%'),('s2','समझ आ गया!','+22%'),('hi','पूरी book highlight कर दी.','+26%'),('s3','समझ आ गया!','+28%'),
('paper','फिर paper सामने आया.','-4%'),('dimaag','और दिमाग़?','-6%'),('blank','Blank.','-10%'),('dekhna','क्योंकि देखना,','-2%'),('likhna','और ख़ुद लिखना,','-2%'),('alag','दो अलग चीज़ें हैं.','+0%'),
('vesper','इसलिए, Vesper.','+0%'),('board','Board का question, एक एक line में.','+10%'),('agli','अगली line?','+6%'),('bolo','पहले तुम बोलो.','+6%'),('tap','फिर tap करो.','+8%'),('kyun','और हर line के साथ, क्यों.','+6%'),
('paanch','पाँचों subjects.','+8%'),('phone','Phone पे, laptop पे.','+10%'),('free','Free!','+0%'),('isbaar','तो इस बार, समझ आ गया,','+0%'),('sach','सच में.','-6%')]
async def go():
    for i,t,r in L: await edge_tts.Communicate(t,'hi-IN-SwaraNeural',rate=r).save(f'temp/{i}.mp3')
asyncio.run(go()); d={}
for i,_,_ in L:
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'temp/{i}.mp3','-af','silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse','-ar','48000','-ac','1',f'temp/{i}.wav'],check=True)
    d[i]=round(float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'temp/{i}.wav'])),2)
print(d, sum(d.values()))
