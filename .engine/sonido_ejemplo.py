import json,numpy as np,scipy.io.wavfile as w,scipy.signal as sg
sr=48000;D=json.load(open('align.json'))['dur'];n=int(D*sr);t=np.arange(n)/sr;R=np.random.default_rng(3)
_,v=w.read('voz.wav');v=v/32768;v=np.pad(v,(0,max(0,n-len(v))))[:n]
# zumbido: dientes de sierra ~215 Hz con vibrato; solo cuando la abeja está en plano
f=215+14*np.sin(2*np.pi*5.3*t)+9*np.sin(2*np.pi*.9*t);ph=2*np.pi*np.cumsum(f)/sr
z=sg.sawtooth(ph)+.6*sg.sawtooth(ph*1.012);b,a=sg.butter(2,[160/24000,2400/24000],'band');z=sg.lfilter(b,a,z);z/=abs(z).max()
e=np.zeros(n)
for A,B,g in [(0,3.3,1),(7.6,12.16,.8),(12.16,12.7,.45),(19.13,20.5,.6),(22.02,D,.85)]: e[int(A*sr):int(B*sr)]=g
e=sg.fftconvolve(e,np.ones(1500)/1500,'same')
dr=(np.sin(2*np.pi*55*t)+.5*np.sin(2*np.pi*82.5*t))*.5
beat=np.zeros(n)
for k in np.arange(13.9,22.0,.349*2):
  i=int(k*sr);m=min(n-i,int(.25*sr));q=np.arange(m)/sr;beat[i:i+m]+=np.sin(2*np.pi*(70*q-60*q*q))*np.exp(-q*17)
amb=.20*z*e+.10*dr+.42*beat
env=np.abs(v);atk=np.exp(-1/(.004*sr));rel=np.exp(-1/(.35*sr));gate=sg.lfilter([1-rel],[1,-rel],(sg.fftconvolve(env,np.ones(480)/480,'same')>.012).astype(float));duck=1-.74*np.clip(gate*3,0,1)
fx=np.zeros(n)
def put(T,x,g):
  i=int(T*sr);m=min(len(x),n-i);fx[i:i+m]+=g*x[:m]
q=np.arange(int(.5*sr))/sr
hit=np.sin(2*np.pi*(110*q-90*q*q))*np.exp(-q*9)
wh=sg.lfilter(*sg.butter(2,[500/24000,5000/24000],'band'),R.normal(0,1,len(q)))*np.sin(np.pi*np.clip(q/.28,0,1));wh/=abs(wh).max()
snap=sg.lfilter(*sg.butter(2,900/24000,'high'),R.normal(0,1,len(q)))*np.exp(-q*40);snap/=abs(snap).max()
for T in (0,.85,3.66,7.9,12.16): put(T,hit,.55)
for T in (1.5,4.2,4.87,6.57,9.85,13.65,15.4,17.37,20.47,21.97): put(T,wh,.16)
put(12.16,snap,.5);put(2.6,snap,.25)
for i in range(5): put(5.47+i/6,snap,.14)
m=v+amb*duck+fx*.6
w.write('mezcla.wav',sr,(np.clip(m/max(1,abs(m).max()),-1,1)*32767).astype(np.int16))
