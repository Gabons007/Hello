# Hornea lo que necesita scipy/cv2 (piel, poros, alas) -> datos.npz + png. Solo se ejecuta una vez.
import numpy as np,cv2
from nz import *
from scipy.spatial import cKDTree
R=9.0;X0,X1=-15,25;nx,na=1000,760;a0,a1=np.radians(-112),np.radians(72)
x=np.linspace(X0,X1,nx);a=np.linspace(a0,a1,na);X,A=np.meshgrid(x,a,indexing='ij');S=A*R
p=np.stack([X,S,0*X],-1).reshape(-1,3).astype('f4')
def edge(cell,seed,st=(1,1,1),warp=.25):
    q=p.copy();w=perlin(p/cell*.6+seed*7);w2=perlin(p/cell*.6+seed*7+50);q[:,0]+=w*cell*warp;q[:,1]+=w2*cell*warp
    d,e,_=voro(q,cell,seed,.95,st);return e
e1=edge(.72,3,(.75,1.35,1),.35);e2=edge(.30,4);e3=edge(.13,5)
h=.034*sm(0,.38,e1)+.018*sm(0,.40,e2)+.006*sm(0,.5,e3)
# pliegues transversales suaves
c=X+1.1*perlin(np.stack([S*.16,X*.1,0*X],-1))+.35*perlin(np.stack([S*.7,X*.4,0*X+3],-1))
cr=0
for k,(cx,d,w) in enumerate([(-9.5,.16,.35),(-6.2,.12,.22),(12.2,.13,.25),(16.5,.2,.4),(8.6,.06,.18),(-3.0,.05,.15)]): cr=cr-d*np.exp(-((c-cx)/w)**2)
h=h+cr.ravel()+.16*perlin(p*.22+9)+.05*fbm(p*.9+20,3)
# poros
r=np.random.default_rng(5);g=np.stack(np.meshgrid(np.arange(X0,X1,1.35),np.arange(a0*R,a1*R,1.35),indexing='ij'),-1).reshape(-1,2);g=g+r.uniform(-.55,.55,g.shape)
d,i=cKDTree(g).query(p[:,:2]);rp=r.uniform(.07,.15,len(g))[i];pit=np.exp(-(d/rp)**2);rim=np.exp(-((d-rp*2.1)/(rp*.9))**2)
h=h-.09*pit+.018*rim
cav=np.clip(.38*(1-sm(0,.30,e1))+.22*(1-sm(0,.35,e2))+0.55*pit-cr.ravel()*3,0,1)
mot=.5+.30*fbm(p*.55+3,4)+.12*perlin(p*3+8)
np.savez_compressed('datos.npz',x=x.astype('f4'),a=a.astype('f4'),h=h.reshape(nx,na).astype('f4'),cav=cav.reshape(nx,na).astype('f2'),mot=mot.reshape(nx,na).astype('f2'),poros=g.astype('f4'),R=R)
# alas: R=vena, G=alfa (x a lo largo; raiz en x=0)
def wing(name,out,veins,W=1600,H=640):
    SS=2;im=np.zeros((H*SS,W*SS),np.uint8);o=np.array(out,float)
    from scipy.interpolate import splprep,splev
    tck,_=splprep(np.r_[o,o[:1]].T,s=0,per=1);P=np.array(splev(np.linspace(0,1,500),tck)).T
    T=lambda q:(np.array(q)*[W*SS,H*SS]).astype(np.int32)
    cv2.fillPoly(im,[T(P)],255);v=np.zeros_like(im)
    cv2.polylines(v,[T(P)],True,150,int(5*SS))
    for w,l in veins:
        l=np.array(l,float);k=min(3,len(l)-1);tc,_=splprep(l.T,s=0,k=k);q=np.array(splev(np.linspace(0,1,80),tc)).T
        cv2.polylines(v,[T(q)],False,255,int(w*SS),cv2.LINE_AA)
    v=cv2.bitwise_and(v,im);f=lambda z:cv2.resize(z,(W,H),interpolation=cv2.INTER_AREA)
    cv2.imwrite(name,np.dstack([np.zeros((H,W),np.uint8),f(im),f(v)]))
wing('ala1.png',[(.01,.44),(.2,.20),(.5,.085),(.78,.07),(.95,.20),(.985,.40),(.90,.62),(.70,.82),(.48,.90),(.25,.74),(.08,.54)],
 [(13,[(0,.44),(.2,.21),(.5,.10),(.74,.085)]),(9,[(0,.47),(.25,.33),(.47,.24),(.6,.13)]),(8,[(.0,.48),(.25,.47),(.45,.50),(.56,.55)]),(7,[(.05,.5),(.25,.63),(.45,.72),(.62,.80)]),
  (7,[(.40,.27),(.41,.38),(.44,.50)]),(7,[(.44,.25),(.55,.27),(.70,.27),(.86,.16)]),(6,[(.44,.38),(.58,.42),(.72,.42),(.83,.33)]),(6,[(.45,.50),(.60,.56),(.70,.56)]),(6,[(.57,.27),(.57,.35),(.58,.42)]),(6,[(.68,.275),(.72,.35),(.72,.42)]),(6,[(.58,.42),(.585,.5),(.60,.56)]),(6,[(.72,.42),(.71,.5),(.70,.56)]),(6,[(.27,.47),(.29,.56),(.30,.65)]),(6,[(.50,.52),(.50,.62),(.47,.73)]),(6,[(.6,.56),(.62,.68),(.60,.79)])])
wing('ala2.png',[(.01,.36),(.25,.20),(.55,.14),(.85,.22),(.985,.42),(.88,.66),(.62,.84),(.35,.82),(.12,.58)],
 [(11,[(0,.36),(.25,.215),(.5,.16)]),(8,[(0,.4),(.3,.36),(.55,.36),(.85,.36)]),(7,[(.05,.45),(.3,.55),(.5,.62),(.7,.74)]),(6,[(.42,.36),(.44,.48),(.45,.60)]),(6,[(.3,.55),(.34,.68),(.38,.8)])])
