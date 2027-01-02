import json,numpy as np,scipy.io.wavfile as w,scipy.signal as sg
sr=48000;D=766/30;n=int(D*sr);t=np.arange(n)/sr;R=np.random.default_rng(3);_,v=w.read('voz.wav');v=v/32768;v=np.pad(v,(0,max(0,n-len(v))))[:n]
bp=lambda a,b,x:sg.lfilter(*sg.butter(2,[a/24000,b/24000],'band'),x);nz=lambda x:x/abs(x).max()
# ambiente de selva: aire + grillos + algun pajaro
air=nz(bp(200,1400,R.normal(0,1,n)))*.35;gr=np.sin(6.283*4300*t)*(np.sin(6.283*23*t)>.2)*(np.sin(6.283*1.3*t)>-.2);gr=sg.lfilter(*sg.butter(2,3000/24000,'high'),gr)*.10
bed=air+gr;e=np.full(n,.5)
def seg(a,b,g0,g1):
  i,j=int(a*sr),min(n,int(b*sr));e[i:j]=np.linspace(g0,g1,j-i)
seg(4.1,11.45,.18,.12);seg(12.85,14.4,.12,.12);seg(15.75,20.72,1,1)
bed*=sg.fftconvolve(e,np.ones(4000)/4000,'same');pad=sum(np.sin(6.283*f*t+k)*(.6+.4*np.sin(6.283*.17*t+k)) for k,f in enumerate((55,82.5,110,164.8)))*.12
fx=np.zeros(n);q=np.arange(int(1.2*sr))/sr;N=R.normal(0,1,len(q))
def put(T,x,g):
  i=int(T*sr);m=min(len(x),n-i)
  if m>0 and i>=0:fx[i:i+m]+=g*x[:m]
hit=np.sin(6.283*(110*q-60*q*q*(q<.9)))*np.exp(-q*9);wh=nz(bp(400,4500,N)*np.sin(np.pi*np.clip(q/.28,0,1)))
bell=lambda f,d=7:sum(np.sin(6.283*f*m*q)*np.exp(-q*d*m**.6)/m for m in(1,2.76,5.4))/1.6
glas=lambda f:nz(np.sin(6.283*f*q)*np.exp(-q*45)+.6*np.sin(6.283*f*2.31*q)*np.exp(-q*70)+.3*bp(3000,9000,N)*np.exp(-q*160))
def barr(d,f0,f1):
  k=int(d*sr);x=np.arange(k)/sr;f=f0*(f1/f0)**(x/d);ph=6.283*np.cumsum(f)/sr;return (np.sin(ph)+.5*np.sin(2.01*ph))*np.sin(np.pi*x/d)**.7
hiss=nz(bp(1800,8000,R.normal(0,1,int(.95*sr)))*np.r_[np.linspace(0,1,int(.06*sr)),np.linspace(1,.0,int(.95*sr)-int(.06*sr))]**1.3)
put(0,hit,.45);put(.35,barr(1.3,180,520),.13)                       # cambio de color
for c in(2.2,4.05,5.2,7.3,9.53,11.4,12.8,14.35,15.7,17.0,18.65,20.67,22.6):put(c,wh,.13)
put(2.45,barr(1.3,520,200),.10);put(4.3,barr(1.0,120,900),.14);put(5.25,hit,.4)
for i in range(16):put(5.3+i*.125+R.uniform(0,.05),bell(R.choice([1568,1760,2093,2349,2637])),.05)
for i in range(34):put(7.55+R.uniform(0,1.25)**1.0,glas(R.uniform(2400,4200)),.10)
put(9.68,barr(.75,700,330),.10);put(10.45,hit,.5);put(10.45,bell(1046),.10)
put(11.9,hiss,.42);put(11.95,hit,.4)
put(12.95,barr(1.0,300,1100),.13)
for i in range(7):put(13.0+i*.13,bell(900+150*i),.06)
put(14.45,barr(1.0,200,620),.14);put(14.4,hit,.35)
put(17.70,hiss,.30);put(17.95,hiss,.28);put(17.75,hit,.45)
put(21.24,glas(1500),.14);put(21.72,glas(1300),.2);put(21.72,hit,.55);put(21.70,hiss,.28)
put(22.9,barr(.8,200,560),.10);put(23.85,barr(.7,560,210),.08)
g=sg.lfilter([1-np.exp(-1/(.35*sr))],[1,-np.exp(-1/(.35*sr))],(sg.fftconvolve(abs(v),np.ones(480)/480,'same')>.012).astype(float));duck=1-.65*np.clip(g*3,0,1)
m=v+(.16*bed+.10*pad)*duck+fx*.50*(1-.25*np.clip(g*3,0,1));pk=abs(m).max();print('pico',pk);w.write('mezcla_final.wav',sr,(np.tanh(m)/max(.98,np.tanh(pk))*.97*32767).astype(np.int16))
