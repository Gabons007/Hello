import json,re,numpy as np,scipy.io.wavfile as w
sr,x=w.read('voz0.wav');x=x.astype(float)/32768
h=480;n=len(x)//h;r=np.sqrt((x[:n*h].reshape(n,h)**2).mean(1));q=r<max(r)*0.018
cuts=[];i=0
while i<n:
  if q[i]:
    j=i
    while j<n and q[j]:j+=1
    a,b=i*.01,j*.01
    keep=0.0 if i==0 else (0.25 if j>=n else 0.24)
    if b-a>keep+.03:
      if i==0: cuts.append((a,b-.02))
      elif j>=n: cuts.append((a+keep,b))
      else: cuts.append((a+keep*.55,b-keep*.45))
    i=j
  else:i+=1
def m(t):
  return t-sum(min(t,b)-a for a,b in cuts if t>a)
out=[];p=0
for a,b in cuts: out.append(x[int(p*sr):int(a*sr)]);p=b
out.append(x[int(p*sr):])
y=np.concatenate(out);f=96
k=0
for o in out[:-1]:
  k+=len(o);y[max(0,k-f):k]*=np.linspace(1,0,len(y[max(0,k-f):k]));y[k:k+f]*=np.linspace(0,1,len(y[k:k+f]))
w.write('voz.wav',sr,(y*32767).astype(np.int16))
W=[v for v in json.load(open('words.json')) if v['type']=='word']
words=[];segs=[];c=[]
for v in W:
  words.append(dict(w=v['text'],s=max(0,m(v['start'])-.09),e=max(.02,m(v['end'])-.09)));c.append(v['text'])
  if re.search(r'[.?!]$',v['text']):segs.append(dict(txt=' '.join(c)));c=[]
d=len(y)/sr+.25
json.dump(dict(dur=d,segs=segs,words=words),open('align.json','w'),ensure_ascii=False)
print(len(x)/sr,'->',d,'cortes',len(cuts))
print(' '.join(f"{v['w']}@{v['s']:.2f}" for v in words))
