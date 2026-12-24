import numpy as np
from nz import *
from skimage.measure import marching_cubes
S=np.array([ # x,w,h,c
[-2.30,.006,.02,.01],[-2.0,.02,.05,.01],[-1.6,.04,.08,.01],[-1.2,.075,.105,.01],[-.8,.125,.13,.0],[-.4,.21,.155,.0],[0,.26,.17,.0],[.3,.25,.165,.0],
[.55,.19,.14,.005],[.72,.155,.118,.012],[.85,.168,.108,.02],[.95,.158,.094,.022],[1.03,.125,.075,.018],[1.13,.108,.062,.008],[1.25,.093,.050,.0],[1.36,.090,.046,-.003],[1.45,.076,.042,-.004],[1.52,.079,.043,-.002],[1.58,.064,.036,-.004],[1.625,.028,.018,-.006],[1.64,.003,.003,-.006]])
from scipy.interpolate import PchipInterpolator as PI
W,H,C=[PI(S[:,0],S[:,i]) for i in (1,2,3)]
def bendy(x): return 0*x
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
def smax(a,b,k): return -smin(-a,-b,k)
def cap(p,a,b,r1,r2):
    a=np.array(a,np.float32);b=np.array(b,np.float32);ba=b-a;pa=p-a
    h=np.clip((pa@ba)/(ba@ba),0,1);return np.linalg.norm(pa-h[...,None]*ba,axis=-1)-(r1+(r2-r1)*h)
def mouthz(x): return -.012+.010*np.sin((x-1.02)*17)*sm(1.0,1.15,x)+.03*sm(1.0,.82,x)
def sdf(p):
    x,y,z=p[...,0],p[...,1],p[...,2]; xc=np.clip(x,-2.3,1.64)
    w,h,c=W(xc).astype('f4'),H(xc).astype('f4'),C(xc).astype('f4')
    n=2+.9*sm(.7,.9,x)            # cabeza mas cuadrada
    ay=np.abs(y)
    r=(np.abs(ay/w)**n+np.abs((z-c)/h)**n)**(1/n)
    d=(r-1)*np.minimum(w,h); d=np.maximum(d,np.abs(x-xc)-.001)
    q=np.stack([x,ay,z],-1)
    # crestas de los ojos, mesa del craneo, narinas
    e=np.linalg.norm((q-np.array([.965,.078,.108],'f4'))/np.array([1.5,1,1],'f4'),axis=-1)-.036
    d=smin(d,e,.035)
    br=cap(q,(.90,.082,.128),(1.02,.066,.122),.012,.010); d=smin(d,br,.018)
    t=np.maximum(np.maximum(np.abs(x-.84)-.075,ay-.088),np.abs(z-.118)-.012); d=smin(d,t,.03)
    rid=cap(q,(1.03,.05,.082),(1.22,.026,.042),.012,.007); d=smin(d,rid,.03)
    nb=np.linalg.norm((q-np.array([1.545,.018,.036],'f4'))/np.array([1.5,1.2,1],'f4'),axis=-1)-.018; d=smin(d,nb,.022)
    nh=np.linalg.norm((q-np.array([1.55,.021,.056],'f4'))/np.array([1.5,.8,1.3],'f4'),axis=-1)-.0065; d=smax(d,-nh,.004)
    # cuenca del ojo
    so=np.linalg.norm(q-np.array([.972,.112,.112],'f4'),axis=-1)-.024; d=smax(d,-so,.008)
    # boca
    g=np.abs(z-mouthz(x))-.0035; g=np.maximum(g,.80-x); inner=np.maximum(g,-(d+.014)); 
    d=smax(d,-np.maximum(g,-(d+.016)),.005)
    # mandibula: papada
    # patas
    for sx,a,b,cc,f in (('f',(.42,.17,-.04),(.36,.36,-.08),(.50,.42,-.19),(.62,.46,-.20)),('b',(-.42,.15,-.04),(-.34,.38,-.05),(-.52,.44,-.18),(-.36,.52,-.20))):
        k=.075 if sx=='b' else .058
        l=np.minimum(cap(q,a,b,k*1.15,k*.8),cap(q,b,cc,k*.8,k*.5)); l=smin(l,cap(q,cc,f,k*.45,k*.3),.03)
        for t_ in (-.09,-.03,.04,.10): l=smin(l,cap(q,cc,(f[0]+.04-abs(t_)*.4,f[1]+t_,-.205),.016,.007),.012)
        d=smin(d,l,.05)
    return d
def build(vox=.006,x0=-2.32,x1=1.66,legs=True):
    xs=np.arange(x0,x1,vox,'f4'); V=[];F=[];n=0
    ys=np.arange(-.68,.68,vox,'f4');zs=np.arange(-.23,.20,vox,'f4')
    D=np.empty((len(xs),len(ys),len(zs)),'f4')
    for i in range(0,len(xs),40):
        p=np.stack(np.meshgrid(xs[i:i+40],ys,zs,indexing='ij'),-1); D[i:i+40]=sdf(p)
    v,f,nn,_=marching_cubes(D,0,spacing=(vox,)*3); v+=np.array([x0,-.68,-.23],'f4')
    nrm=-nn if False else nn
    # normal por gradiente (exterior)
    e=.004; N=np.stack([sdf(v+np.eye(3,dtype='f4')[k]*e)-sdf(v-np.eye(3,dtype='f4')[k]*e) for k in range(3)],-1);N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9
    x,y,z=v.T; up=np.clip(N[:,2],0,1)
    head=sm(.70,.80,x); cav=np.zeros(len(v)); disp=np.zeros(len(v))
    # escamas de flancos
    f1,f2,_=voro(v,.026,3,.7,(1.3,1,1)); e1=sm(0,.28,f2); s1=(e1-.6)*.0045
    f1b,f2b,idb=voro(v,.0155,5,.9); e2=sm(0,.16,f2b); s2=(e2-.6)*.0030
    big1,big2,_=voro(v,.05,9,1); s2=s2+(sm(0,.12,big2)-.7)*.0016
    legz=sm(.27,.33,np.abs(y))
    disp+=s1*(1-head)*(1-.5*legz)+s2*head; cav+=(1-e1)*(1-head)+(1-e2)*.8*head
    # osteodermos: filas en y, placas en x
    w=W(np.clip(x,-2.3,1.6)); back=sm(.35,.75,up)*(1-sm(.60,.70,x))*(1-legz)*sm(-1.25,-1.0,x)
    pit=.075; rows=3
    a=np.abs(y)/np.maximum(w,.05)*rows*1.05; ri=np.floor(a); fy=(a-ri-.5)*2
    u=x/pit; fu=((u%1)-.5)*2
    plate=(1-sm(.72,.98,np.abs(fy)))*(1-sm(.75,.98,np.abs(fu)))
    keel=np.clip(1-np.abs(fy)*1.7,0,1)*np.clip(1-((fu+.35)/1.25)**2,0,1)
    disp=disp*(1-back*.7)+back*(plate*.006+keel*.020*(ri<rows)); cav=cav*(1-back)+back*(1-plate)
    # nuca
    for (nx,ny,rad) in ((.62,.035,.03),(.62,.10,.028),(.56,.035,.03),(.56,.095,.026)):
        r=np.hypot((x-nx)/1.2,np.abs(y)-ny)/rad; disp+=np.clip(1-r*r,0,1)*.020*sm(.3,.7,up)
    # cresta de la cola
    tl=sm(-.75,-1.0,x); two=1-sm(-1.45,-1.6,x)*1; 
    off=np.where(x>-1.55,W(np.clip(x,-2.3,1.6))*.62,0)
    ff=((x/.068)%1); saw=np.where(ff<.75,ff/.75,(1-ff)/.25)
    cr=np.clip(1-np.abs(np.abs(y)-off)/.014,0,1)*sm(.1,.4,N[:,2]+.2)*tl
    vv=v+N*disp[:,None]; vv[:,2]+=cr*saw*(.052*np.clip((x+2.35)/.5,0.3,1))
    # onda grande de piel
    vv+=N*(fbm(v*9,3)*.004)[:,None]
    # color
    n1=fbm(v*7,4); n2=fbm(v*30,3); band=sm(.1,.6,np.sin(x*17+n1*2)*.6+n1*.6)
    top=np.array([.105,.098,.060]);drk=np.array([.035,.034,.024]);bel=np.array([.46,.40,.26])
    t=sm(-.55,.35,N[:,2]+n1*.25)[:,None]
    col=bel*(1-t)+top*t; col=col*(1-.65*(band*t[:,0])[:,None])+drk*.65*(band*t[:,0])[:,None]
    col*=(1+.45*n2)[:,None]; col*=(1-.72*np.clip(cav,0,1))[:,None]
    # comisura rosada-oscura de la boca
    m=np.exp(-((z-mouthz(x))/.006)**2)*sm(.79,.84,x); col=col*(1-.75*m)[:,None]
    return vv.astype('f4'),f[:,::-1],np.clip(col,.004,1).astype('f4')
def teeth():
    out=[];r=np.random.default_rng(4)
    for side in (1,-1):
        for x in np.arange(.98,1.60,.026):
            up=r.random()<.5; L=(.016+.012*r.random())*(1.5 if abs(x-1.46)<.02 or abs(x-1.27)<.02 else 1)
            y=float(W(x))*.985-.002; out.append((x+r.random()*.006,side*y,float(mouthz(x))+(.004 if up else -.004),L,-1 if up else 1))
    return out
if __name__=='__main__':
    import time;t=time.time();v,f,c=build(.0046);np.savez('croc.npz',v=v,f=f,c=c);print(v.shape,f.shape,time.time()-t)
