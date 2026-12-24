from lib import *
import colorsys
def tubes(paths,ns=8,rib=0,ribn=8):
    V=[];F=[];n=0
    for P_,R in paths:
        P_=np.asarray(P_,float);k=len(P_);T=np.gradient(P_,axis=0);T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-9
        u=np.cross(T[0],[0.3,.9,.2]);u/=np.linalg.norm(u);a=np.linspace(0,2*np.pi,ns,endpoint=False)
        for i in range(k):
            u=u-T[i]*(u@T[i]);u/=np.linalg.norm(u);w=np.cross(T[i],u);r=R[i]*(1+rib*np.cos(a*ribn))
            V.append(P_[i]+np.outer(np.cos(a)*r,u)+np.outer(np.sin(a)*r,w))
        ix=n+np.arange(k*ns).reshape(k,ns);nx=np.roll(ix,-1,1);F.append(np.stack([ix[:-1],nx[:-1],nx[1:],ix[1:]],-1).reshape(-1,4));n+=k*ns
    return np.concatenate(V),np.concatenate(F)
def branch(r,p,d,L,rad,depth,out,spread=.6,up=.2,n=(2,3),shrink=.72,wob=.25,seg=5):
    pts=[p];q=p.copy();dd=d.copy()
    for i in range(seg):
        dd=dd+r.normal(size=3)*wob/seg**.5;dd[2]+=up/seg;dd/=np.linalg.norm(dd);q=q+dd*L/seg;pts.append(q.copy())
    out.append((pts,np.linspace(rad,rad*shrink,seg+1)))
    if depth:
        for _ in range(r.integers(n[0],n[1]+1)):
            e=dd+r.normal(size=3)*spread;e/=np.linalg.norm(e);t=r.integers(max(1,seg//2),seg+1);branch(r,pts[t],e,L*(.62+.3*r.random()),rad*shrink*.85,depth-1,out,spread,up,n,shrink,wob,seg)
def deadtree(seed,h=3,mat_=None):
    r=np.random.default_rng(seed);o=[];branch(r,np.zeros(3),np.array([.05,0,1.]),h*.45,h*.028,5,o,.55,.12,(2,3),.68,.3);v,f=tubes(o,6);return mesh('arbol',v,f,mat_)
def cactus(seed,mat_):
    r=np.random.default_rng(seed);o=[];H=2.2+2.2*r.random()
    def col(p,d,L,rad):
        n=14;t=np.linspace(0,1,n);pts=[p+np.array([d[0]*(1-np.exp(-3*a))*.35,d[1]*(1-np.exp(-3*a))*.35,a*L]) for a in t];o.append((pts,rad*np.sqrt(np.clip(1-(t*1.0)**10,.03,1))*(1+.05*np.sin(t*20))))
    col(np.zeros(3),np.zeros(3),H,.11)
    for _ in range(r.integers(3,8)):
        a=r.random()*6.28;z=H*(.18+.4*r.random());col(np.array([0,0,z]),np.array([np.cos(a),np.sin(a),0])*(1+r.random()*1.3),H*(.4+.4*r.random()),.08)
    v,f=tubes(o,32,.13,8);return mesh('cactus',v,f,mat_)
def shrub(seed,mb,ml):
    r=np.random.default_rng(seed);o=[]
    for _ in range(7):
        d=r.normal(size=3);d[2]=abs(d[2])+.5;d/=np.linalg.norm(d);branch(r,np.zeros(3),d,.38,.012,3,o,.7,.1,(2,3),.65,.4,4)
    v,f=tubes(o,4);tips=np.array([p[-1] for p,R in o if R[0]<.006]);tips=np.concatenate([tips+r.normal(size=tips.shape)*.035 for _ in range(7)])
    a=r.normal(size=(len(tips),3));a/=np.linalg.norm(a,axis=1,keepdims=True);b=np.cross(a,r.normal(size=a.shape));b/=np.linalg.norm(b,axis=1,keepdims=True)
    s=.022;q=np.stack([tips,tips+a*s+b*s*.4,tips+a*s*2,tips+a*s-b*s*.4],1).reshape(-1,3);n=len(v)
    m=mesh('mata',np.r_[v,q],np.r_[f,n+np.arange(len(q)).reshape(-1,4)],mb,smooth=False);m.materials.append(ml)
    mi=np.zeros(len(f)+len(tips),'i4');mi[len(f):]=1;m.polygons.foreach_set('material_index',mi);return m
def ico(sub):
    import bmesh;b=bmesh.new();bmesh.ops.create_icosphere(b,subdivisions=sub,radius=1);v=np.array([x.co[:] for x in b.verts]);f=np.array([[q.index for q in x.verts] for x in b.faces]);b.free();return v,f
def rock(seed,mat_,sub=5):
    v,f=ico(sub);o=seed*7.7;r=1+.45*fbm(v*.9+o,4)+.10*ridged(v*2.2+o,4);v=v*r[:,None]*np.array([1.2,.9,.65]);return mesh('roca',v,f,mat_)
def rockm(a=(.34,.27,.19),b=(.16,.12,.085)):
    def f(n):
        p=n('TexCoord').outputs['Object'];h=n('TexNoise',{'Vector':p,'Scale':5,'Detail':10,'Roughness':.65}).outputs[0]
        return P(n,n.mix(n.ramp(h,[(.35,0),(.65,1)]),b,a),.9,bump(n,h,.12))
    return mat('roca',f)
def drygroundm(sand=(.44,.33,.21),dark=(.20,.14,.09),crack=1.0,scale=1.0,wetz=None):
    def f(n):
        p=n('NewGeometry').outputs['Position'];ds=n('TexNoise',{'Vector':p,'Scale':1.5*scale,'Detail':3},).outputs[0]
        q=n('VectorMath',{0:p,1:n('VectorMath',{0:ds,3:.35/scale},operation='SCALE').outputs[0]},operation='ADD').outputs[0]
        e=n('TexVoronoi',{'Vector':q,'Scale':3.2*scale},feature='DISTANCE_TO_EDGE').outputs[0];e2=n('TexVoronoi',{'Vector':q,'Scale':9*scale},feature='DISTANCE_TO_EDGE').outputs[0]
        big=n('TexNoise',{'Vector':p,'Scale':.35*scale,'Detail':4}).outputs[0];fine=n('TexNoise',{'Vector':p,'Scale':38*scale,'Detail':6,'Roughness':.7}).outputs[0]
        k=n.m('MULTIPLY',n.ramp(e,[(0,0),(.045,1)]),n.ramp(e2,[(0,.55),(.035,1)]));msk=n.ramp(big,[(.40,0),(.52,crack)]);k=n.m('ADD',n.m('MULTIPLY',k,msk),n.m('SUBTRACT',1,msk))
        c=n.mix(n.ramp(big,[(.3,0),(.7,1)]),dark,sand);c=n.mix(.55,c,n.ramp(fine,[(.3,.35),(.7,1)]),'MULTIPLY');c=n.mix(1,c,n.ramp(k,[(0,.22),(1,1)]),'MULTIPLY');ro=.92
        if wetz is not None:
            z=n('SeparateXYZ',{0:p}).outputs[2];w=n.ramp(n.m('ADD',n.m('MULTIPLY',z,2.2),n.m('MULTIPLY',big,.15)),[(wetz,0),(wetz+.16,1)])
            c=n.mix(w,n.mix(1,c,(.36,.34,.32),'MULTIPLY'),c);ro=n.ramp(w,[(0,.22),(1,.92)])
        h=n.m('ADD',n.m('MULTIPLY',k,.6),n.m('MULTIPLY',fine,.4))
        return P(n,c,ro,bump(n,h,.05/scale))
    return mat('suelo',f)
def mountains(y0,y1,x0,x1,h,seed=0,nx=700,ny=260,col=((.17,.13,.085),(.10,.11,.055)),f=1.0,base=-4,axis=0,fn=None):
    X,Y,F=grid(x0,x1,y0,y1,nx,ny);s=h*2.2/f
    t=np.clip(np.sin(np.clip((Y-y0)/(y1-y0),0,1)*np.pi),0,1)**.8
    p=np.stack([X/s,Y/s,0*X+seed*3.3],-1);Z=base+h*t*(.35+.75*np.clip(fbm(p*.5+5,3)+.5,0,1.3))*(.45*ridged(p,8,.52))
    if fn is not None:Z=fn(X,Y,Z)
    def m(n):
        g=n('NewGeometry');sl=n('SeparateXYZ',{0:g.outputs['Normal']}).outputs[2];no=n('TexNoise',{'Vector':g.outputs['Position'],'Scale':60/h,'Detail':8,'Roughness':.7}).outputs[0]
        return P(n,n.mix(.6,n.mix(n.ramp(n.m('ADD',sl,n.m('MULTIPLY',no,.5)),[(.75,0),(1.1,1)]),*col),n.ramp(no,[(.3,.3),(.7,1)]),'MULTIPLY'),.95,bump(n,no,h*.02))
    return obj('mont',mesh('mont',np.stack([X,Y,Z],-1).reshape(-1,3),F,mat('mont',m)))
def scatter(ms,pts,seed=0,smin=.6,smax=1.3,sink=0):
    r=np.random.default_rng(seed)
    for p in pts:
        s=smin+(smax-smin)*r.random();obj('i',ms[r.integers(len(ms))],(p[0],p[1],p[2]-sink*s),(0,0,r.random()*6.28),s)
# ---------- coral
def caus(n,c):
    p=n('NewGeometry').outputs['Position'];t=anim(n,.35);a=n.wantcol
    def w(sc,r,rot):
        mp=n('Mapping',{0:p,3:(sc/16,)*3,2:(0,0,rot)});n.t.links.new(n('CombineXYZ',{0:n.m('MULTIPLY',t,r),1:n.m('MULTIPLY',t,r*.7)}).outputs[0],mp.inputs[1]);i=n.t.nodes.new('ShaderNodeTexImage');i.image=img('f1');i.interpolation='Linear'
        ds=n('Mapping',{0:p,3:(.06,)*3});j=n.t.nodes.new('ShaderNodeTexImage');j.image=img('rgb');n.t.links.new(ds.outputs[0],j.inputs[0]);v=n('VectorMath',{0:mp.outputs[0],1:n('VectorMath',{0:j.outputs[0],3:.05},operation='SCALE').outputs[0]},operation='ADD').outputs[0];n.t.links.new(v,i.inputs[0]);return i.outputs[0]
    k=n.m('MULTIPLY',n.m('POWER',w(2.0,.09,0),1.6),n.m('ADD',.25,w(2.6,-.07,.9)));k=n.m('ADD',.40,n.m('MULTIPLY',k,2.6))
    up=n.m('MAXIMUM',n('SeparateXYZ',{0:n('NewGeometry').outputs['Normal']}).outputs[2],0);k=n.m('ADD',n.m('MULTIPLY',k,up),n.m('SUBTRACT',1,up))
    return n.mix(1,c,n('CombineColor',{0:k,1:k,2:k}).outputs[0],'MULTIPLY')

def coralm(kind,c1,c2,fossil=False):
    def f(n):
        p=n('TexCoord').outputs['Object'];a=n('Attribute',attribute_name='Col').outputs['Fac'];no=n('TexNoise',{'Vector':p,'Scale':14,'Detail':8,'Roughness':.7}).outputs[0]
        c=n.mix(a,c2,c1);c=n.mix(.45,c,n.ramp(no,[(.3,.35),(.7,1)]),'MULTIPLY');v=n('TexVoronoi',{'Vector':p,'Scale':55}).outputs[0]
        k={} if fossil else {'Subsurface Weight':.0}
        return P(n,caus(n,c) if not fossil else c,.92 if fossil else .6,bump(n,n.m('ADD',v,n.m('MULTIPLY',no,1.6 if fossil else .3)),.012),**k)
    return mat('coral',f)
def brain(seed,m,fr=7,res=300,dep=.055):
    U,V=np.meshgrid(np.linspace(0,2*np.pi,res*2),np.linspace(.02,np.pi*.62,res),indexing='ij');d=np.stack([np.cos(U)*np.sin(V),np.sin(U)*np.sin(V),np.cos(V)],-1)
    o=seed*11.3;w=d+.10*np.stack([perlin(d*4+o),perlin(d*4+o+9),perlin(d*4+o+19)],-1);nn=perlin(w*fr+o);k=sm(.0,.30,np.abs(nn))
    r=1+.22*fbm(d*1.2+o,3)+dep*(k-.5);v=d*r[...,None]*np.array([1,1,.82]);i=np.arange(res*2*res).reshape(res*2,res);F=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4)
    return mesh('cerebro',v.reshape(-1,3),F,m,np.repeat(k.reshape(-1,1),3,1))
def staghorn(seed,m,h=.8):
    r=np.random.default_rng(seed);o=[]
    for _ in range(9):
        d=r.normal(size=3)*.8;d[2]=.9;d/=np.linalg.norm(d);branch(r,r.normal(size=3)*np.array([.12,.12,0]),d,h*.42,.045*h,3,o,.55,.25,(2,3),.8,.18,4)
    v,f=tubes(o,8);z=np.clip(v[:,2]/h,0,1)**1.5;return mesh('cuerno',v,f,m,np.repeat(z[:,None],3,1))
def table(seed,m):
    n,k=160,70;A,R=np.meshgrid(np.linspace(0,2*np.pi,n),np.linspace(0,1,k),indexing='ij');e=1+.16*perlin(np.stack([np.cos(A)*1.7,np.sin(A)*1.7,0*A+seed],-1))+.05*np.sin(A*23)
    x,y=np.cos(A)*R*e,np.sin(A)*R*e;z=.55+.10*R**2+.05*perlin(np.stack([x*14,y*14,0*x],-1));top=np.stack([x,y,z],-1);Rb=np.clip(R,0,1);bz=np.where(Rb<.18,0,.5+.10*Rb**2);bot=np.stack([x*.985,y*.985,np.where(Rb<.18,(Rb/.18)*.45,z-.05-.03*(1-Rb))],-1)
    i=np.arange(n*k).reshape(n,k);F=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4);c=np.r_[R.ravel(),R.ravel()*.4]
    return mesh('mesa',np.r_[top.reshape(-1,3),bot.reshape(-1,3)],np.r_[F[:,::-1],F+n*k],m,np.repeat(c[:,None],3,1))
def sponge(seed,m):
    r=np.random.default_rng(seed);o=[]
    for _ in range(6):
        a=r.random()*6.28;L=.35+.5*r.random();b=np.array([np.cos(a),np.sin(a),0])*.12;t=np.linspace(0,1,10);R=.055+.03*r.random()
        o.append(([b*(1+q*1.5)+np.array([0,0,q*L]) for q in t]+[b*2.5+np.array([0,0,L*(1-.3)])],list(R*(.8+.35*t))+[R*.5]))
    v,f=tubes(o,20);return mesh('esponja',v,f,m,np.repeat(np.clip(v[:,2:3],0,1),3,1))
def fan(seed,m):
    r=np.random.default_rng(seed);o=[]
    def g(p,a,L,rad,d):
        q=p+np.array([np.sin(a),0,np.cos(a)])*L;o.append(([p,(p+q)/2+np.array([0,r.normal()*.01,0]),q],[rad,rad*.9,rad*.8]))
        if d:
            for s in (-1,0,1):
                if s or r.random()<.7:g(q,a+s*(.33+.2*r.random()),L*(.75+.2*r.random()),rad*.74,d-1)
    g(np.zeros(3),0,.16,.016,6);v,f=tubes(o,5);return mesh('abanico',v,f,m,np.repeat(np.clip(v[:,2:3],0,1),3,1))
def fishmesh(m,ph=0,tall=.42,L=1):
    n,k=40,20;t=np.linspace(0,1,n);h=tall*.5*np.sin(np.pi*np.clip(t,0,1)**.62)**.8*(1-t*.35)+.02*(t>.8);h[0]=.01;w=h*.32;a=np.linspace(0,2*np.pi,k,endpoint=False)
    v=[];f=[];c=[]
    X=.5-t
    for i in range(n):v+= [(X[i],np.cos(q)*w[i],np.sin(q)*h[i]) for q in a]
    ix=np.arange(n*k).reshape(n,k);nx=np.roll(ix,-1,1);f=list(np.stack([ix[:-1],nx[:-1],nx[1:],ix[1:]],-1).reshape(-1,4));b=len(v)
    def fin(p):
        nonlocal b;v.extend(p);f.append([b,b+1,b+2,b+3]);b+=4
    e=X[-1];fin([(e+.06,0,.03),(e-.22,0,.21),(e-.13,0,0),(e+.06,0,-.03)]);fin([(e+.06,0,.03),(e-.13,0,0),(e-.22,0,-.21),(e+.06,0,-.03)])
    fin([(.18,0,tall*.40),(.02,0,tall*.66),(-.24,0,tall*.52),(-.28,0,tall*.24)]);fin([(.05,0,-tall*.40),(-.08,0,-tall*.60),(-.25,0,-tall*.46),(-.28,0,-tall*.22)]);fin([(.16,.05,-.02),(.02,.16,-.05),(-.04,.14,-.10),(.10,.05,-.07)]);fin([(.16,-.05,-.02),(.02,-.16,-.05),(-.04,-.14,-.10),(.10,-.05,-.07)])
    v=np.array(v,float);s=np.clip(.35-v[:,0],0,2);v[:,1]+=.10*s**1.4*np.sin(ph-s*3.2);v*=L
    return mesh('pez',v,np.array(f),m)
def fishm(kind=0):
    def f(n):
        g=n('TexCoord').outputs['Object'];s=n('SeparateXYZ',{0:g});x,z=s.outputs[0],s.outputs[2]
        if kind==0:c=n.mix(n.ramp(z,[(-.0,0),(.12,1)]),(.85,.62,.05),(.04,.16,.55));c=n.mix(n.ramp(x,[(.0,1),(.0001,1)]) if 0 else 0,c,c)
        elif kind==1:
            no=n('TexNoise',{'Vector':g,'Scale':9,'Detail':5}).outputs[0];xx=n.m('ADD',x,n.m('MULTIPLY',n.m('SUBTRACT',no,.5),.05));w=n.m('MULTIPLY',z,.22)
            st=n.ramp(n.m('ADD',n.m('SINE',n.m('ADD',n.m('MULTIPLY',xx,40),1.1)),w),[(.35,0),(.62,1)]);st=n.m('MULTIPLY',st,n.ramp(x,[(.0,1),(.27,1),(.29,0)]));st=n.m('MULTIPLY',st,n.ramp(n.m('ADD',x,.5),[(.12,0),(.17,1)]))
            c=n.mix(n.ramp(n.m('ADD',z,.5),[(.52,0),(.66,1)]),(.62,.70,.74),(.80,.66,.10));c=n.mix(n.ramp(n('TexVoronoi',{'Vector':g,'Scale':42}).outputs[0],[(.1,0),(.7,.55)]),c,(.22,.32,.36));c=n.mix(st,c,(.015,.022,.035));c=n.mix(n.ramp(n.m('ADD',x,.5),[(.0,1),(.10,0)]),c,(.16,.22,.26))
        else:c=n.mix(n.ramp(z,[(-.1,0),(.15,1)]),(.75,.8,.85),(.12,.2,.28))
        d=n('VectorMath',{0:n.t.nodes[-1].outputs[0] if 0 else g,1:(.36,0,.035)},operation='SUBTRACT').outputs[0];q=n('SeparateXYZ',{0:d});r=n.m('SQRT',n.m('ADD',n.m('POWER',q.outputs[0],2),n.m('POWER',q.outputs[2],2)))
        c=n.mix(n.m('LESS_THAN',r,.032),c,(.9,.85,.6));c=n.mix(n.m('LESS_THAN',r,.020),c,(.003,.003,.003))
        return P(n,c,.3,None,**{'Specular IOR Level':.7})
    return mat('pez',f)
