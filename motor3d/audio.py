import numpy as np,subprocess
from scipy.signal import butter,sosfilt,sosfiltfilt
SR=48000;D=70.0;N=int(SR*D);r=np.random.default_rng(3);t=np.arange(N)/SR
def rd(f):
    a=np.frombuffer(subprocess.run(f'ffmpeg -v error -i {f} -ac 2 -ar {SR} -f f32le -',shell=True,capture_output=True).stdout,'f4').reshape(-1,2);o=np.zeros((N,2));n=min(N,len(a));o[:n]=a[:n];return o
def bp(x,lo,hi,o=2):return sosfiltfilt(butter(o,[lo/(SR/2),hi/(SR/2)],'band',output='sos'),x,axis=0)
def lp(x,h,o=2):return sosfiltfilt(butter(o,h/(SR/2),output='sos'),x,axis=0)
def env(pts):return np.interp(t,[a for a,_ in pts],[b for _,b in pts])[:,None]
def nz():return r.normal(size=(N,2))
V=rd('voz.mp3');M=rd('mus.mp3') if __import__('os').path.exists('mus.mp3') else np.zeros((N,2));X=np.zeros((N,2))
V=V/np.abs(V).max();ev=np.sqrt(lp((V**2).mean(1)[:,None],2.5).clip(1e-9));V=V*np.clip((.13/np.maximum(ev,.012))**.52,.6,3.0);V=np.tanh(V/np.percentile(np.abs(V),99.9)*.9)
slow=lambda f,s:(.6+.4*np.interp(t,np.arange(0,D+1,1/f),lp(np.random.default_rng(s).normal(size=len(np.arange(0,D+1,1/f)))[:,None],f*SR/2*.0+SR*.2)[:,0] if 0 else np.random.default_rng(s).random(len(np.arange(0,D+1,1/f)))*1.0))[:,None]
# viento desierto
X+=bp(nz(),180,700)*slow(.6,1)*env([(0,.5),(5,.5),(6,.2),(23.5,.12),(24.3,.5),(30,.5),(30.5,0),(37,0),(38,.45),(42,.45),(54,.5),(55,.15),(70,.1)])*.10
# agua de orilla
X+=bp(nz(),350,2600)*(slow(1.1,2)**3)*env([(0,0),(5,0),(5.6,.7),(12.7,.6),(13.5,.25),(17,.7),(23.6,.7),(24.2,0),(37,0),(37.6,.9),(42.6,.6),(43,0),(54.2,0),(54.8,.55),(66,.5),(69,.2)])*.075
# bajo el agua
uw=lp(nz(),260)*env([(0,0),(30.2,0),(30.6,1),(37.0,1),(37.4,0),(70,0)])*.16;X+=uw
for k in range(46):
    s=30.7+r.random()*6.1;n=int(SR*(.03+.05*r.random()));q=np.arange(n)/SR;f0=350+900*r.random();b=np.sin(2*np.pi*(f0*q+f0*6*q*q))*np.hanning(n);i=int(s*SR);p=r.random();X[i:i+n]+=(b[:,None]*np.array([p,1-p]))*.05*r.random()
# grillos (noche)
cr=np.sin(2*np.pi*4300*t)*(np.sin(2*np.pi*31*t)>0)*((t*1.6%1)<.42);cr2=np.sin(2*np.pi*4750*t)*(np.sin(2*np.pi*27*t)>0)*((t*1.23%1)<.5)
X+=np.stack([cr,cr2],-1)*env([(0,0),(54,0),(55,1),(60.8,1),(61.5,.35),(66,.2),(67.5,0),(70,0)])*.010
def hit(s,g=.5,f0=62,f1=30,d=1.5):
    n=int(SR*d*2);q=np.arange(n)/SR;b=np.sin(2*np.pi*(f1*q+(f0-f1)*.12*(1-np.exp(-q/.12))))*np.exp(-q/(d*.4));i=int(s*SR);n=min(n,N-i);X[i:i+n]+=b[:n,None]*g
def whoosh(s,d=.9,g=.10):
    n=int(SR*d);w=bp(r.normal(size=(n,2)),300,3800)*(np.linspace(0,1,n)**2.5*np.minimum(1,(1-np.linspace(0,1,n))*14))[:,None];i=int((s-d)*SR);X[i:i+n]+=w*g*2
def growl(s,d,g):
    n=int(SR*d);q=np.arange(n)/SR;p=np.cumsum(27+5*np.sin(q*3.1)+np.interp(q,np.arange(0,d+.2,.05),r.normal(size=len(np.arange(0,d+.2,.05)))*2.5))/SR;b=((p%1)<.10)*1.-.1;b=bp(np.stack([b,b],-1),60,520)*np.sin(np.pi*q/d)[:,None]**.7;i=int(s*SR);n=min(n,N-i);X[i:i+n]+=b[:n]*g
def splash(s,g=.25,d=1.3):
    n=int(SR*d);q=np.arange(n)/SR;w=bp(r.normal(size=(n,2)),250,5000)*(np.minimum(q/.05,1)*np.exp(-q/.32))[:,None];i=int(s*SR);n=min(n,N-i);X[i:i+n]+=w[:n]*g
hit(.05,.35);hit(9.2,.35);hit(11.05,.38,75,32);growl(11.1,1.7,.22);hit(12.95,.4);whoosh(12.95,.8,.07);growl(21.9,1.9,.30);whoosh(30.4,1.3,.16);hit(30.4,.45);splash(30.4,.16);whoosh(37.2,1.1,.12);hit(40.7,.40);hit(42.8,.3);whoosh(42.8,.6,.05);hit(54.4,.45);hit(61.2,.5);growl(64.9,2.0,.32);splash(67.65,.35,1.8);hit(67.7,.7,70,26,2.0)
if not M.any():
    for f0,a in ((55,.5),(82.5,.28),(110,.2),(164.8,.09)):
        for ch in (0,1):M[:,ch]+=a*np.sin(2*np.pi*f0*(1+.0016*(ch-.5))*t+ch)*(.65+.35*np.sin(2*np.pi*t/(9+f0*.05)+f0))
    M=lp(M,420)
# ducking por la voz
e=lp(np.abs(V).max(1)[:,None],6);du=1-.62*np.clip(e/.045,0,1);du=lp(du,3)
fade=env([(0,0),(.25,1),(68.7,1),(69.9,0)])
g=.85 if __import__('os').path.exists('mus.mp3') else .20
M/=np.abs(M).max()+1e-9
mix=V*1.0/np.abs(V).max()*.85+(M*g*du+X*.85*(.55+.45*du))*fade
mix=np.tanh(mix*.95);mix.astype('f4').tofile('mix.raw')
subprocess.run(f'ffmpeg -v error -y -f f32le -ar {SR} -ac 2 -i mix.raw -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar {SR} -f f32le ln.raw',shell=True)
from scipy.ndimage import maximum_filter1d,gaussian_filter1d
a=np.fromfile('ln.raw','f4').reshape(-1,2).copy();a[:4800]*=np.linspace(0,1,4800)[:,None]
q=maximum_filter1d(np.abs(a).max(1),961);a*=gaussian_filter1d(np.minimum(1,.74/np.maximum(q,1e-6)),160)[:,None];a.astype('f4').tofile('m.raw')
subprocess.run(f'ffmpeg -v error -y -f f32le -ar {SR} -ac 2 -i m.raw mix.wav',shell=True)
v=V/np.abs(V).max()*.85;b=(M*g*du+X*.85)*fade
for a,c in ((0,5),(9,12.5),(17,21),(31,37),(47,52),(55,60),(61,66)):
    q=lambda z:20*np.log10(np.sqrt((z[int(a*SR):int(c*SR)]**2).mean())+1e-7);print(a,f'voz {q(v):.1f} musica {q(M*g*du):.1f} efectos {q(X*.85):.1f}')
