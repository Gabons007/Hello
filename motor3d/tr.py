import sherpa_onnx,numpy as np,wave,re,subprocess,json
o=subprocess.run("ffmpeg -i voz.mp3 -af silencedetect=n=-38dB:d=0.22 -f null - 2>&1 | grep -oE 'silence_(start|end): [0-9.]+'",shell=True,capture_output=True,text=True).stdout
n=[float(x.split()[1]) for x in o.splitlines()]
b=[0]+n+[67.63]; seg=[(b[i],b[i+1]) for i in range(0,len(b)-1,2) if b[i+1]-b[i]>.15]
w=wave.open('voz16.wav');a=np.frombuffer(w.readframes(-1),np.int16).astype('f4')/32768
d='wm/sherpa-onnx-whisper-small/small-'
R=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=d+'encoder.int8.onnx',decoder=d+'decoder.int8.onnx',tokens=d+'tokens.txt',language='es',num_threads=2)
out=[]
for s,e in seg:
    st=R.create_stream();st.accept_waveform(16000,np.concatenate([np.zeros(4000,'f4'),a[int(max(0,s-.08)*16000):int((e+.08)*16000)],np.zeros(6000,'f4')]));R.decode_stream(st)
    print(f'{s:.2f} {e:.2f} {st.result.text}');out.append((s,e,st.result.text))
json.dump(out,open('seg.json','w'))
