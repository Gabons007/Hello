import json,numpy as np,scipy.io.wavfile as w,scipy.signal as sg
sr=48000;D=739/30;n=int(D*sr);t=np.arange(n)/sr;R=np.random.default_rng(3);_,v=w.read('voz.wav');v=v/32768;v=np.pad(v,(0,max(0,n-len(v))))[:n]
bp=lambda a,b,x:sg.lfilter(*sg.butter(2,[a/24000,b/24000],'band'),x);nz=lambda x:x/abs(x).max()
f=222+20*np.sin(6.283*5.3*t)+12*np.sin(6.283*1.9*t)
for a,b in((.75,2.7),(9.95,11.9)):f*=1+.28*np.clip((t-a)/(b-a),0,1)*(t<b)
ph=6.283*np.cumsum(f)/sr;z=nz(bp(160,2600,sg.sawtooth(ph)+.6*sg.sawtooth(ph*1.012)));e=np.zeros(n)
def seg(a,b,g0,g1):
  i,j=int(a*sr),min(n,int(b*sr));e[i:j]=np.linspace(g0,g1,j-i)
seg(0,2.7,.8,1);seg(2.7,3.36,1,.15);seg(7.62,9.9,.5,.8);seg(9.9,11.9,.8,1);seg(11.9,12.35,1,.4);seg(12.35,13.7,.7,.06);seg(19.13,20.52,.6,.08);seg(22.02,D,.95,.8)
z*=sg.fftconvolve(e,np.ones(1500)/1500,'same');dr=(np.sin(6.283*55*t)+.5*np.sin(6.283*82.5*t))*.5
fx=np.zeros(n);q=np.arange(int(.6*sr))/sr;N=R.normal(0,1,len(q))
def put(T,x,g):
  i=int(T*sr);m=min(len(x),n-i)
  if m>0 and i>=0:fx[i:i+m]+=g*x[:m]
hit=np.sin(6.283*(110*q-90*q*q))*np.exp(-q*9);snap=nz(bp(900,9000,N)*np.exp(-q*45));splat=nz(bp(250,1400,N)*np.exp(-q*16)*(1+.8*np.sin(q*190)));wh=nz(bp(400,4500,N)*np.sin(np.pi*np.clip(q/.28,0,1)));clk=nz(bp(1800,7000,N)*np.exp(-q*90));met=nz(sum(np.sin(6.283*h*q)*np.exp(-q*d) for h,d in((820,9),(1370,12),(2210,16),(3130,22))))
def tira(d,T,g):
  k=int(d*sr);c=R.random(k)<np.linspace(.0002,.0024,k);put(T,nz(bp(300,2200,c*R.normal(0,1,k)))*np.linspace(.2,1,k),g)
put(0,hit,.4)
tira(1.4,1.28,.28);tira(1.3,10.6,.32)
for T in(2.70,11.9):put(T,snap,.55);put(T,splat,.5);put(T,hit,.65)
put(3.66,hit,.75);put(3.66,splat,.15)
for c in(3.3,4.2,4.87,6.57,9.85,12.3,13.65,15.4,17.37,19.08,20.47,21.97):put(c,wh,.14)
for i in range(8):put(5.42+i/9.5+.03,clk,.16)
put(6.84,hit,.6);put(6.84,met,.16)
put(7.86,hit,.6);put(7.88,splat,.35)
for a in(8.87+.18,8.87+.18+.74):put(a,splat,.16);tira(.16,a-.1,.22)
for c in(22.85,23.45):put(c,np.concatenate([wh,wh*0]),.5)
B=1/2.3
for a,b in((13.7,15.45),(15.45,17.42),(17.42,19.13),(20.52,22.02)):
  for k in range(20):
    T=a+(k+.25)*B-.04
    if T<b-.05:put(T,np.sin(6.283*(70*q-60*q*q))*np.exp(-q*17),.5)
    if 17.42<=a<19 and T<b-.05:put(T+.05,nz(bp(200,900,N)*np.exp(-q*22)),.10)
g=sg.lfilter([1-np.exp(-1/(.35*sr))],[1,-np.exp(-1/(.35*sr))],(sg.fftconvolve(abs(v),np.ones(480)/480,'same')>.012).astype(float));duck=1-.70*np.clip(g*3,0,1)
m=v+(.22*z+.09*dr)*duck+fx*.55;pk=abs(m).max();print('pico',pk);w.write('mezcla_final.wav',sr,(np.tanh(m*1.0)/max(.98,np.tanh(pk))*.97*32767).astype(np.int16))
