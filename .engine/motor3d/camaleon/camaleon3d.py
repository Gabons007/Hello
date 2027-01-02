# Camaleon 3D sobre el motor de la abeja (nodos, mallas, tubos). Mira a +x, rama a lo largo de x con la parte alta en z=0
import abeja3d as A
from abeja3d import *
LT=34.0;NU,NV=620,168
KX=np.array([ 12.0,11.85,11.5,10.8, 9.6, 8.2, 6.8, 5.6, 4.9, 4.2, 3.0, 1.0,-1.5,-4.0,-6.4,-8.4,-10.2,-12.])
KZ=np.array([ 6.35,6.38,6.42,6.5, 6.75,7.1, 7.35,7.4, 7.3, 7.1, 6.8, 6.6, 6.6, 6.5, 6.25,5.9, 5.55,5.2])
KU=np.array([ .05,.42,.78,1.15,1.65,2.35,3.3, 4.25,4.5, 3.6, 3.3, 3.95,4.25,4.0, 3.1, 2.15,1.55,1.25])
KD=np.array([ .05,.36,.66,.95, 1.25,1.5, 1.75,1.95,2.15,2.45,3.0, 3.75,4.0, 3.75,2.95,2.05,1.5, 1.25])
KW=np.array([ .02,.48,.85,1.2, 1.65,2.0, 2.15,1.95,1.75,1.7, 1.85,2.25,2.45,2.35,2.0, 1.6, 1.3, 1.12])
def pk(x,K):
    o=np.argsort(KX);from_=np.interp(x,KX[o],K[o]);return from_
S_=np.concatenate([np.linspace(0,.9,46),np.linspace(.9,24,330)[1:],np.linspace(24,24+LT,NU-46-329+1)[1:]])   # longitud desde el morro
XB=12-np.minimum(S_,24);TAIL=np.maximum(S_-24,0)
def suav(v,k=7):
    w=np.ones(k)/k;p=np.pad(v,k//2,mode='edge');return np.convolve(p,w,'valid')
PR={k:(lambda q:np.where(S_<1.2,q,suav(suav(q,9),9)))(pk(XB,K)) for k,K in dict(z=KZ,u=KU,d=KD,w=KW).items()}
rt=lambda s:1.18*(1-s/LT)**.85+.07
for k in 'udw':PR[k]=np.where(TAIL>0,rt(TAIL),PR[k])
a_=np.linspace(-np.pi,np.pi,NV,endpoint=False)   # 0 = lomo, +-pi = vientre
NB=10;AL=1.82
def angulos():
    """filas extra en la linea de la boca (solo cabeza)"""
    h=NV//2;j=np.arange(h+1);j0,j1=h//2+2,h//2+2+NB
    ang=np.where(j<=j0,j/j0*AL,np.where(j<j1,AL,AL+(j-j1)/(h-j1)*(np.pi-AL)));f=np.clip((j-j0)/(j1-j0),0,1);lab=(j>=j0)&(j<=j1)
    return ang,f,lab,(j>j1-1)
aB,fB,lB,_=angulos();jj=np.abs(np.arange(NV)-NV//2);SG=np.where(np.arange(NV)-NV//2<0,-1.,1.);SG[NV//2]=0
AU=jj/(NV//2)*np.pi;ABO=aB[jj];FB=fB[jj];LB=lB[jj]
KH=(1-sm(4.6,6.0,S_))[:,None]                      # 1 en la cabeza
ANG=AU[None]*(1-KH)+ABO[None]*KH
def seccion(hin=0.,res=0.):
    u,d,w=PR['u']*(1+.06*hin*(TAIL==0)*sm(6,10,S_)),PR['d']*(1+.17*hin*(TAIL==0)*sm(6,10,S_)),PR['w']*(1+(.22*res-.10*hin)*(TAIL==0)*sm(7,11,S_))
    c,s=np.cos(ANG),np.sin(ANG);p=1+.55*(TAIL==0)*sm(3.5,7,S_);y=SG[None]*w[:,None]*np.where(c>0,np.abs(s)**p[:,None],np.abs(s)**(1+.25*(p[:,None]-1)));z=np.where(c>0,u[:,None],d[:,None])*c
    cr=np.exp(-(AU[None]/.16)**2)*(.42*(1-sm(0,26,TAIL))*sm(7.2,9,S_))[:,None]*(np.abs(((S_*1.35)%1)-.5)*2)[:,None];z=z+cr*1.25
    gu=np.exp(-((np.pi-AU[None])/.16)**2)*(.30*sm(3,5,S_)*(1-sm(15,19,S_)))[:,None]*(np.abs(((S_*1.6)%1)-.5)*2)[:,None];z=z-gu
    br=np.exp(-((AU[None]-.95)/.22)**2)*(.34*sm(.6,2,S_)*(1-sm(6.5,7.6,S_)))[:,None];y=y*(1+br*.55);z=z+br*.5   # arista de la ceja
    return y,z
def centro(cola=1.,y0=-3.2,t=0.):
    C=np.zeros((NU,3));C[:,0]=XB;C[:,2]=PR['z'];i0=np.searchsorted(S_,24);s=TAIL[i0:]
    k=.050+.0085*s*cola*(1+.05*math.sin(t*1.7))+.55*cola*sm(17,LT,s)**2*.62;ds=np.diff(np.r_[0,s]);ph=math.pi+.16+np.cumsum(k*ds);C[i0:,0]=-12+np.cumsum(np.cos(ph)*ds);C[i0:,2]=5.2+np.cumsum(np.sin(ph)*ds);C[i0:,1]=y0*sm(0,15,s)+.3*np.sin(s*.3+t*1.3)*sm(8,20,s)
    return C
def skinmat(M,nm):
    """piel con dos estados; M[nm+'_e'] = valor de excitacion 0..1"""
    def f(n):
        q=n('Value');M[nm+'_e']=q.outputs[0];r=n.attr('rest').outputs['Vector'];xy=n('SeparateXYZ',{0:r});x,y,z=xy.outputs
        v=n('TexVoronoi',{'Vector':r,'Scale':2.9,'Randomness':.7});rc=n('SeparateColor',{0:v.outputs['Color']}).outputs[0];d=v.outputs['Distance'];v2=n('TexVoronoi',{'Vector':r,'Scale':.62,'Randomness':1.});tub=n.rng(v2.outputs['Distance'],.10,.30,1,0)
        no=n.noise(.55,3,r);no2=n.noise(1.7,4,r)
        onda=n.m('ADD',n.m('MULTIPLY',n.rng(x,-14,12,1,0),.42),n.m('ADD',n.m('MULTIPLY',rc,.20),n.m('MULTIPLY',no,.30)));e=n.rng(n.m('SUBTRACT',n.m('MULTIPLY',q.outputs[0],1.95),onda),-.02,.55);e=n.m('MULTIPLY',e,n.m('MULTIPLY',e,n.m('SUBTRACT',3,n.m('MULTIPLY',2,e))))
        b=n.m('SINE',n.m('ADD',n.m('ADD',n.m('MULTIPLY',x,1.28),n.m('MULTIPLY',no,4.2)),n.m('MULTIPLY',z,.16)));bar=n.m('MULTIPLY',n.rng(b,.15,.55),n.rng(x,4.6,2.6))
        st=n.m('MULTIPLY',n.rng(n.m('ABSOLUTE',n.m('SUBTRACT',n.m('ADD',z,n.m('MULTIPLY',no,1.2)),7.9)),.25,.75,1,0),n.m('MULTIPLY',n.rng(x,7.5,6.),n.rng(x,-10,-7)))
        be=n.rng(z,5.2,2.6);rr=n.rng(no2,.56,.66)
        g=n.mix(n.rng(no2,.3,.7),(.045,.235,.022),(.120,.400,.040));g=n.mix(bar,g,(.008,.150,.120));g=n.mix(n.m('MULTIPLY',be,.6),g,(.30,.50,.14));g=n.mix(st,g,(.30,.66,.50));g=n.mix(n.m('MULTIPLY',rr,.30),g,(.30,.06,.015))
        o=n.mix(n.rng(no2,.3,.7),(.80,.185,.010),(.95,.420,.022));o=n.mix(bar,o,(.50,.018,.006));o=n.mix(n.m('MULTIPLY',be,.6),o,(.98,.62,.14));o=n.mix(st,o,(.98,.84,.56));o=n.mix(n.m('MULTIPLY',rr,.55),o,(.62,.02,.008))
        me=n.mix(n.m('MULTIPLY',e,2),g,(.62,.52,.030));c=n.mix(n.rng(e,.45,1),me,o);c=n.mix(n.m('MULTIPLY',tub,.35),c,(.85,.90,.60));c=n.mix(n.rng(rc,0,1,0,.22),c,(.02,.03,.01));c=n.mix(n.rng(d,.36,.62,0,.62),c,(.010,.014,.004))
        bo=n.attr('boca').outputs['Fac'];c=n.mix(n.rng(bo,.15,.6),c,(.72,.16,.13));ri=n.attr('anillo').outputs['Fac'];c=n.mix(n.m('MULTIPLY',ri,.55),c,(.02,.02,.008))
        h=n.m('ADD',n.rng(n.m('MULTIPLY',d,d),.02,.34,1,0),n.m('MULTIPLY',tub,.9));h=n.m('ADD',h,n.m('MULTIPLY',n.noise(9,3,r),.18))
        return n.P(c,n.rng(rc,0,1,.40,.60),n.bump(h,.16,.9),Subsurface_Weight=.16,Subsurface_Radius=(1,.6,.25),Subsurface_Scale=.5,Coat_Weight=.14,Coat_Roughness=.35)
    M[nm]=mat(nm,f)
class Cam:
    def __init__(s,nm):
        M=A.Z['M'];skinmat(M,nm);s.m=M[nm];s.e=M[nm+'_e'];s.nm=nm;s.obs=[];y,z=seccion();rest=np.stack([np.broadcast_to((12-S_)[:,None],y.shape),y,z+np.where(TAIL>0,6.,PR['z'])[:,None]],-1).reshape(-1,3)
        bo=(LB[None]*KH*np.clip(np.sin(FB*np.pi)*3.2,0,1)[None]).ravel();f=gridf(NU,NV)[:,::-1];s.o=s.add(obj(nm,mesh(nm,rest,f,s.m,rest=rest,boca=bo,anillo=np.zeros(NU*NV))))
        # ojos: torreta conica + globo. Eje local = +x
        v,f=ellip((1,1,1),60,96);th=np.arccos(np.clip(v[:,0],-1,1));r=1.42*(1+.10*np.exp(-(th/.55)**2))*(1+.010*np.cos(th*30)*(th<1.5));s.vt=v*r[:,None];an=(.5-.5*np.cos(th*30))*(th<1.4)*(th>.33)*.45+1.2*np.exp(-((th-.42)/.07)**2)
        v2,f2=ellip((1,1,1),40,48);t2=np.arccos(np.clip(v2[:,0],-1,1));s.vg=v2*.56+V(1.13,0,0);s.ojos=[]
        if 'iris' not in M:M['iris']=mat('iris',lambda n:n.P(n.mix(n.rng(n.attr('th').outputs['Fac'],.50,.56),(.004,.004,.005),n.mix(n.rng(n.attr('th').outputs['Fac'],.80,.90),(.85,.42,.05),(.02,.012,.006))),.08,Coat_Weight=1.,Coat_Roughness=.02))
        for k in (1,-1):
            a=s.add(obj('torreta',mesh('torreta',s.vt,f,s.m,rest=s.vt*1.0+V(8.4,k*9,7.5),boca=0*th,anillo=an)));b=s.add(obj('globo',mesh('globo',s.vg,f2,M['iris'],th=t2)));s.ojos.append((k,a,b))
        v,f=ellip((1,1,1),30,40);s.vl=v*V(2.9,1.05,.50)*(1-.25*np.clip(v[:,:1],0,1)*V(0,1,0));s.len=s.add(obj('lengua',mesh('lengua',s.vl,f,M.setdefault('lengua',mat('lengua',lambda n:n.P((.74,.20,.16),.28,n.bump(n.noise(5,3),.05,.6),Subsurface_Weight=.5,Subsurface_Radius=(1,.35,.2),Subsurface_Scale=.4,Coat_Weight=.8,Coat_Roughness=.12))))))
        s.pat=[];M.setdefault('una',mat('una',lambda n:n.P((.10,.07,.04),.25,Coat_Weight=.6)))
        for i,(hx,hz) in enumerate([(2.7,5.5),(-6.6,5.3)]):
            for k in (1,-1):
                mk=lambda q,nu,nv,sd:s.tub(f'{nm}_{q}{i}{k}',nu,nv,V(3.+i*9-sd*2,k*12.+sd,4.5),.0)
                s.pat.append(dict(i=i,k=k,h=V(hx,k*1.55,hz),l=mk('pata',90,40,0),d=[mk('dedoA',44,26,1),mk('dedoB',44,26,2)],u=[s.add(Tubo('una',14,10,M['una'])) for _ in range(4)]))
        s.tubos=[x for p in s.pat for x in [p['l']]+p['d']+p['u']]
    def add(s,o):s.obs.append(o.o if isinstance(o,Tubo) else o);return o
    def tub(s,nm,nu,nv,off,_):
        u=np.linspace(0,1,nu);a=np.arange(nv)/nv*2*np.pi;U,Q=np.meshgrid(u,a,indexing='ij');r=np.stack([np.cos(Q)*.85+off[0],off[1]+U*11,np.sin(Q)*.85+5.6],-1).reshape(-1,3)
        return s.add(Tubo(nm,nu,nv,s.m,rest=r,boca=np.zeros(nu*nv),anillo=np.zeros(nu*nv)))
    def pose(s,t,exc=0.,T=(0,0,0),yaw=0.,boca=0.,hin=0.,cab=(0,0,0),ojos=((0,0),(0,0)),cola=1.,bal=1.,y0=-3.2,esc=1.,pisa=0.):
        s.e.default_value=exc;T=np.array(T,float);R=rotZ(yaw)*esc;W=lambda p:T+np.asarray(p,float)@R.T
        sw=bal*V(.30*wob(t,.45),.10*wob(t,.38,2),.12*wob(t,.9,1));res=.5+.5*math.sin(t*2*np.pi*.55)
        y,z=seccion(hin,.25*res);C=centro(cola,y0,t);i0=np.searchsorted(S_,24);g=np.gradient(C,axis=0);Tn=nrm(g);Tn[:i0-14]=V(-1,0,0);Sd=np.broadcast_to(V(0,1,0),C.shape);Sd=nrm(Sd-(Sd*Tn).sum(1,keepdims=True)*Tn);B=np.cross(Sd,Tn);B=np.where(B[:,2:3]<0,B,B);B[:i0-14]=V(0,0,1)
        P=C[:,None]+y[...,None]*Sd[:,None]+z[...,None]*B[:,None]
        # boca: gira lo que queda por debajo del labio y hunde las filas interiores
        Hx,Hz=7.0,6.15;an=.62*boca;lo=np.where(LB,FB,(ABO>AL+1e-6)*1.)[None]*KH*sm(5.2,3.6,S_)[:,None]if False else np.where(LB,FB,(ABO>AL+1e-6)*1.)[None]*(1-sm(4.3,6.2,S_))[:,None]
        ca,sa=np.cos(an*lo),np.sin(an*lo);dx,dz=P[...,0]-Hx,P[...,2]-Hz;P[...,0]=Hx+dx*ca+dz*sa;P[...,2]=Hz+dz*ca-dx*sa
        ins=np.clip(np.sin(FB*np.pi)*2.6,0,1)[None]*LB[None]*KH;bb=min(1,boca*2.2);P[...,1]*=1-ins*(.12+.88*bb);P[...,0]=P[...,0]*(1-ins*bb)+(Hx+.6+(P[...,0]-Hx)*.10)*ins*bb
        # cuello
        Rc=rotZ(cab[0])@rotY(cab[1])@rotX(cab[2]);pv=V(4.0,0,6.9);k=sm(2.6,6.4,P[...,0])[...,None]*(TAIL==0)[:,None,None];P=P*(1-k)+((P-pv)@Rc.T+pv)*k
        w_=(1-np.clip(TAIL/20,0,1)*.4)[:,None,None];s.L=W;setv(s.o.data,W(P+sw*w_).reshape(-1,3));cz=lambda p:(np.asarray(p)-pv)@Rc.T+pv+sw
        q=s.vl*(.02+.98*min(1,boca*2.5))+V(8.7,0,5.72)-V(Hx,0,Hz);ca,sa=math.cos(an),math.sin(an);q=np.stack([Hx+q[:,0]*ca+q[:,2]*sa,q[:,1],Hz+q[:,2]*ca-q[:,0]*sa],-1);setv(s.len.data,W((q-pv)@Rc.T+pv+sw));s.boca3=W(cz(V(11,0,6.3)));s.ojo3={}
        for (k,a,b),(az,el) in zip(s.ojos,ojos):
            base=rotZ(k*(math.pi/2-.30))@rotY(.10);mv=rotZ(k*-az)@rotY(el);Ro=Rc@base@mv;c=V(8.25,k*1.62,7.95);Q=s.vt@(Ro).T+(c-pv)@Rc.T+pv+sw;setv(a.data,W(Q));setv(b.data,W(s.vg@Ro.T+(c-pv)@Rc.T+pv+sw));s.ojo3[k]=W((c-pv)@Rc.T+pv+sw)
        for p in s.pat:
            i,k=p['i'],p['k'];h=p['h']+sw+V(0,k*.1*hin,0);px=[4.7,-5.0][i]+[.9,-.9][i]*(k>0)*1.4;up=pisa*max(0,math.sin(t*5+i*3.1+(k>0)*3.1));f=V(px+.5*up,k*.55,.75+1.3*up);el=V((h[0]+f[0])/2+[-1.9,1.6][i],k*3.9,3.5+.5*up)+sw*.5
            p['l'].set([W(q) for q in (h-V(0,k*.9,-.3),h+V(0,k*.5,0),h*.45+el*.55+V(0,k*.25,.35),el,el*.5+f*.5+V(0,k*.35,.1),f+V(0,k*.25,.35),f)],lambda u:esc*np.interp(u,[0,.15,.38,.52,.62,.80,.93,1],[1.25,1.15,.86,.66,.72,.60,.58,.66]),W(V(1,0,0))-W(V(0,0,0)))
            for j,D_ in enumerate(p['d']):
                sg=k if j==0 else -k;aa=np.linspace(.0,2.25 if j==0 else 1.9,9);rr=1.95;c=V(f[0]+[.22,-.22][j],0,-1.45+1.3*up);q=np.stack([c[0]+0*aa+[.35,-.35][j]*aa*.3,sg*np.sin(aa)*rr+k*.35*(1-aa/2.2),c[2]+np.cos(aa)*rr+.25*np.exp(-aa*2)],-1);D_.set([W(x) for x in q],lambda u:esc*np.interp(u,[0,.25,.75,.93,1],[.62,.60,.50,.40,.20]),W(V(1,0,0))-W(V(0,0,0)))
                for m in (0,1):
                    e=q[-1]+V([-.24,.24][m],0,0);d=nrm(q[-1]-q[-2]);inw=nrm(c-q[-1]);p['u'][j*2+m].set([W(e-d*.15),W(e+d*.28-inw*.05),W(e+d*.55+inw*.25)],lambda u:esc*(.17*(1-u)**.8+.01))
    def ver(s,v):
        for o in s.obs:o.hide_render=not v
