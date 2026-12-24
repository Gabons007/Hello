import sys;from props import *
W_,H_=540,960
def hgt(X,Y,hf):return hf
def ground(fn,x0,x1,y0,y1,nx,ny,m,powy=1):
    X,Y,F=grid(x0,x1,y0,y1,nx,ny,powy);Z=fn(X,Y);return obj('suelo',mesh('suelo',np.stack([X,Y,Z],-1).reshape(-1,3),F,m))
def cactusm():return mat('cac',lambda n:P(n,n.mix(n('TexNoise',{'Vector':n('TexCoord').outputs['Object'],'Scale':6,'Detail':5}).outputs[0],(.05,.075,.03),(.17,.19,.085)),.7))
def leafs():return mat('ram',lambda n:P(n,(.15,.11,.08),.9)),mat('hoja',lambda n:P(n,(.16,.17,.07),.7))
WARM=[(0,(1.0,.62,.34)),(.22,(.78,.55,.42)),(.5,(.33,.40,.52)),(1,(.09,.17,.36))]
def vegetate(fn,x,y,n,seed,avoid=1.6,ms=None,hmin=.25,**k):
    r=np.random.default_rng(seed);px=r.uniform(*x,n);py=r.uniform(*y,n);z=fn(px,py);ok=(z>hmin)&(np.abs(px)>avoid*(.6+py*.06));scatter(ms,np.c_[px,py,z][ok],seed,**k)
# A: descenso por el desierto hasta ver el lago
def A():
    FOG.update(col=(.95,.62,.38),d=420,h=60);s=reset(W_,H_,8,exp=.1);nf=125
    sd=(-.22,1,.13);sky(WARM,sd,(1,.55,.22),3,220,(.95,.72,.55),2.0,.50);sun(.42,math.pi*.93,6.5,(1,.66,.40),1)
    f=lambda X,Y:np.maximum(5.5-.13*Y,-1.2)*sm(-8,2,Y)*1.0+ (sm(2.5,16,np.abs(X))*3.2)*(1-sm(35,70,Y))+.35*fbm(np.stack([X*.22,Y*.22,0*X],-1),4)+.05*fbm(np.stack([X*1.6,Y*1.6,0*X],-1),4)
    ground(f,-40,40,-4,95,420,620,drygroundm(),1.5);water(3000,(.05,.05,.045),.5,.05)
    mountains(700,1500,-1400,1400,330,2,600,160)
    cm=cactusm();cs=[cactus(i,cm) for i in range(4)];mb,ml=leafs();sh=[shrub(i,mb,ml) for i in range(3)];rm=rockm();rs=[rock(i,rm,4) for i in range(4)]
    vegetate(f,(-22,22),(3,42),70,1,2.1,cs,smin=.6,smax=1.1,sink=.1);vegetate(f,(-14,14),(1,40),170,2,1.0,sh,smin=.7,smax=1.6);vegetate(f,(-10,10),(0,40),260,3,.5,rs,smin=.05,smax=.35)
    camera(26,[(0,(.3,-1.5,7.6)),(60,(.1,6,6.1)),(125,(0,15,4.6))],[(0,(-.3,14,6.0)),(125,(-.8,40,2.2))],shake=.10,nf=nf);return nf
# B: orilla
def shore(X,Y):return .30*sm(3.0,-3.5,Y)*1.7-.25+.10*fbm(np.stack([X*.35,Y*.35,0*X+3],-1),4)*1.2+.02*fbm(np.stack([X*2,Y*2,0*X],-1),3)-.8*sm(4,14,Y)
def B():
    FOG.update(col=(.80,.55,.42),d=260,h=45);s=reset(W_,H_,8,exp=.25);nf=96
    sd=(.25,1,.07);sky([(0,(1.0,.55,.30)),(.25,(.62,.42,.42)),(.55,(.24,.28,.42)),(1,(.06,.10,.24))],sd,(1,.5,.2),3,260,(.75,.50,.45),2.4,.47);sun(.36,math.pi*.04,4.5,(1,.58,.34),1.2)
    ground(shore,-14,14,-7,16,420,360,drygroundm(wetz=.12,crack=.8,scale=1.3));water(3000,(.012,.018,.018),1,.028,rings=((.9,7.5,.0022,16,9,2.2),))
    mountains(500,1200,-1100,1100,260,4,600,160)
    dm=mat('seco',lambda n:P(n,(.20,.165,.135),.85,bump(n,n('TexNoise',{'Vector':n('TexCoord').outputs['Object'],'Scale':12,'Detail':6}).outputs[0],.03)))
    for i,(x,y,h) in enumerate([(-3.0,8,1.1),(2.7,12,1.2),(-1.2,19,1.3),(5.5,22,1.4),(-6,26,1.5),(1.5,33,1.3),(-9,16,1.2)]):obj('t',deadtree(i+2,3.4,dm),(x,y,-.4),(0,0,i*1.3),h)
    rs=[rock(i,rockm((.25,.2,.15),(.1,.08,.06)),4) for i in range(4)];r=np.random.default_rng(5);x=r.uniform(-5,5,120);y=r.uniform(-5,3,120);scatter(rs,np.c_[x,y,shore(x,y)],5,.02,.13)
    croc((.9,7.4,-.075),-math.pi*.62,.12)
    camera(30,[(0,(-.5,-5.2,1.9)),(96,(-.1,-1.6,1.0))],[(0,(-.1,4,1.0)),(96,(.35,7,.55))],shake=.08,nf=nf);return nf
# C: el ojo
def C():
    FOG.update(col=(.42,.32,.30),d=70,h=20);s=reset(W_,H_,8,exp=.35);nf=86
    sd=(-.5,1,.10);sky([(0,(.95,.48,.25)),(.25,(.45,.33,.36)),(.6,(.13,.17,.27)),(1,(.03,.06,.15))],sd,(1,.45,.18),3,120,(.6,.42,.40),2.2,.5);sun(.16,math.pi*.86,4.0,(1,.55,.28),2)
    water(800,(.010,.014,.012),2.2,.010,.5,rings=((1.0,0,.0009,42,11,.55),),fog=True)
    E,ey,li=croc((0,0,-.052),0,.10,.25);nfm=nf
    for f,v in ((0,0.03),(38,.03),(44,1.0),(66,1.0),(68,.1),(71,1.0),(86,1.05)):setlids(li,v,f)
    key(E,'location',[(0,-.060),(86,-.050)],idx=2);key(E,'location',[(0,-.05),(86,.03)],idx=0)
    area((2.2,1.6,1.2),(1,.1,.05),1.6,7,(1,.75,.5))
    camera(80,[(0,(1.62,1.05,.20)),(86,(1.36,.70,.125))],[(0,(1.03,.05,.07)),(40,(.99,.08,.062)),(86,(.975,.085,.060))],4.0,lambda f:(.985,.105,.06),shake=.006,nf=nf);return nf
# D: lago desde el aire
def D_():
    FOG.update(col=(.86,.66,.52),d=7500,h=420);s=reset(W_,H_,8,exp=.15);nf=101
    sd=(-.35,1,.16);sky(WARM,sd,(1,.6,.28),2.5,200,(1,.8,.66),1.8,.50);sun(.42,math.pi*.90,5.5,(1,.74,.50),1)
    water(20000,(.018,.062,.062),.02,1.2,.02,rough=.07)
    mountains(3600,7000,-6500,6500,1050,6,700,200,((.20,.15,.10),(.10,.12,.06)));
    def cut(X,Y,Z):return Z
    mountains(-400,3300,-4300,-1050,620,8,360,400,((.24,.18,.12),(.12,.14,.07)))
    mountains(-400,3300,1150,4300,560,9,360,400,((.24,.18,.12),(.12,.14,.07)))
    X,Y,F=grid(-900,900,1100,2100,500,300);r=np.hypot(X/620,(Y-1600)/170);nn=fbm(np.stack([X/170,Y/170,0*X],-1),6);Z=48*(1-r**2+.55*nn)
    def im(n):
        p=n('NewGeometry').outputs['Position'];z=n('SeparateXYZ',{0:p}).outputs[2];no=n('TexNoise',{'Vector':p,'Scale':.05,'Detail':10,'Roughness':.75}).outputs[0]
        return P(n,n.mix(n.ramp(n.m('ADD',n.m('DIVIDE',z,40),n.m('MULTIPLY',n.m('SUBTRACT',no,.5),1.2)),[(.10,0),(.22,1)]),(.55,.46,.33),n.mix(no,(.05,.07,.03),(.26,.22,.12))),.95,bump(n,no,6))
    obj('isla',mesh('isla',np.stack([X,Y,np.maximum(Z,-20)],-1).reshape(-1,3),F,mat('isla',im)))
    m=mat('ave',lambda n:P(n,(.85,.80,.78),.7),False);r=np.random.default_rng(2);ms=[]
    for i in range(8):
        a=math.sin(2*math.pi*i/8)*.62;b=a*.4-.15;c,s1=math.cos(a),math.sin(a);tx,tz=.55*c+.6*math.cos(b+a),.55*s1+.6*math.sin(b+a)
        v=[(.0,.45,0),(.07,.1,.03),(-.07,.1,.03),(0,-.5,0)];f_=[(0,2,3,1)]
        for q in (1,-1):k=len(v);v+=[(0,.16,.02),(0,-.14,.02),(q*.55*c,-.10,.55*s1),(q*.55*c,.20,.55*s1),(q*tx,-.10,tz),(q*tx,.0,tz)];f_+=[(k,k+1,k+2,k+3),(k+3,k+2,k+4,k+5)]
        ms.append(mesh('ave',np.array(v)*1.7,np.array(f_),m,smooth=False))
    for i in range(17):
        k=(i+1)//2;q=1 if i%2 else -1;o=obj('av',ms[0],(0,0,0),(0,0,-.25));p=np.array([-114+q*k*1.7+r.normal()*.5,-352-k*2.2+r.normal(),339+r.normal()*.8])
        o.location=p;o.keyframe_insert('location',frame=0);o.location=p+np.array([66,262,-24+r.normal()]);o.keyframe_insert('location',frame=nf)
        FISH.append((o,ms,r.random()*3+k*.5,2.6))
    camera(33,[(0,(-120,-420,350)),(101,(-60,-240,330))],[(0,(-40,1500,70)),(101,(10,1700,60))],shake=3,nf=nf);return nf
# E1: ras de agua con arboles muertos y sal
def E1():
    FOG.update(col=(.92,.72,.58),d=120,h=25);s=reset(W_,H_,8,exp=.2);nf=96
    sd=(.1,1,.2);sky([(0,(1,.74,.55)),(.3,(.70,.62,.60)),(.6,(.34,.45,.60)),(1,(.12,.24,.46))],sd,(1,.7,.4),2,160,(1,.88,.78),2.2,.50);sun(.45,math.pi*.10,5,(1,.80,.58),1)
    water(2000,(.03,.075,.07),1.1,.022);mountains(420,1000,-900,900,210,3,500,140)
    salt=mat('sal',lambda n:P(n,n.mix(n.ramp(n('SeparateXYZ',{0:n('NewGeometry').outputs['Position']}).outputs[2],[(.10,0),(.34,1)]),(.82,.80,.76),(.19,.155,.125)),.75,bump(n,n('TexNoise',{'Vector':n('TexCoord').outputs['Object'],'Scale':16,'Detail':7}).outputs[0],.04)))
    r=np.random.default_rng(3);ts=[deadtree(i+10,3.6,salt) for i in range(7)]
    for i in range(46):
        y=3+i*1.05+r.random();x=(1 if i%2 else -1)*(1.5+r.random()*(2+y*.28));obj('t',ts[i%7],(x,y,-.25),(r.normal()*.1,r.normal()*.1,r.random()*6),.7+.6*r.random())
    def sf(X,Y):return .16*fbm(np.stack([X*.9,Y*.9,0*X+8],-1),5)-.01-.035*np.maximum(Y-2,0)
    sm_=mat('costra',lambda n:P(n,(.80,.77,.72),.6,bump(n,n('TexNoise',{'Vector':n('NewGeometry').outputs['Position'],'Scale':22,'Detail':9,'Roughness':.75}).outputs[0],.06)));ground(sf,-7,7,-1,9,420,320,sm_)
    camera(28,[(0,(-.25,-.8,.42)),(96,(.15,5.2,.62))],[(0,(.1,9,1.0)),(96,(.0,16,1.5))],shake=.05,nf=nf);return nf
# E2: cocodrilo en la orilla
def E2():
    FOG.update(col=(.80,.58,.44),d=110,h=20);s=reset(W_,H_,8,exp=.15);nf=70
    sd=(-.7,1,.16);sky(WARM,sd,(1,.55,.25),2.5,120,(.9,.68,.55),2.2,.5);sun(.42,-math.pi*.12,5.5,(1,.70,.44),1)
    g=lambda X,Y:.17*sm(2.0,-.4,Y)-.10+.05*fbm(np.stack([X*.5,Y*.5,0*X+3],-1),4)+.012*fbm(np.stack([X*4,Y*4,0*X],-1),3)-.6*sm(2,7,Y)
    ground(g,-7,7,-4,8,560,480,drygroundm(wetz=.18,crack=.9,scale=1.8));water(1500,(.012,.02,.02),1.3,.02);mountains(420,1000,-900,900,190,5,500,140)
    E,ey,li=croc((-.55,.55,.275),-.42,.22,.05,bend=.35);[setlids(li,v,f) for f,v in ((0,1),(40,1),(42,.05),(45,1),(70,1))]
    key(E,'location',[(0,-.62),(70,-.50)],idx=0);rs=[rock(i,rockm((.25,.2,.15),(.1,.08,.06)),4) for i in range(4)];r=np.random.default_rng(5);x=r.uniform(-4,4,90);y=r.uniform(-3,1.4,90);ok=np.hypot(x-.2,y-.4)>1.2;scatter(rs,np.c_[x,y,g(x,y)][ok],5,.015,.08)
    camera(42,[(0,(2.35,-1.75,.62)),(70,(1.95,-1.35,.42))],[(0,(.12,.25,.26)),(70,(.36,.12,.28))],3.2,lambda f:(.45,.10,.32),shake=.02,nf=nf);return nf
# F: coral fosil en el suelo
def fossils():
    fm=coralm('f',(.62,.53,.40),(.20,.15,.10),True);return [brain(1,fm,6),brain(2,fm,9)],[staghorn(3,fm),staghorn(4,fm)],[table(5,fm)],fm
def F():
    FOG.update(col=(.95,.74,.55),d=90,h=22);s=reset(W_,H_,8,exp=.0);nf=159
    sd=(-.6,1,.33);sky([(0,(1,.76,.54)),(.3,(.66,.62,.62)),(.6,(.30,.44,.64)),(1,(.09,.22,.48))],sd,(1,.7,.4),1.6,150,(1,.9,.8),2,.53);sun(.42,math.pi*.80,5.5,(1,.80,.58),.8)
    f=lambda X,Y:.30*fbm(np.stack([X*.25,Y*.25,0*X+2],-1),4)+.045*fbm(np.stack([X*1.5,Y*1.5,0*X],-1),4)+sm(5,30,np.abs(X))*2.5
    ground(f,-26,26,-3,60,460,560,drygroundm(scale=1.2),1.7);mountains(260,800,-800,800,190,7,500,140)
    B_,S_,T_,fm=fossils();r=np.random.default_rng(2)
    for (x,y,k,sc) in [(.15,3.4,0,.42),(-.75,3.9,1,.30),(1.15,4.4,1,.36),(-1.5,5.4,0,.55),(2.2,6.4,0,.6),(.4,6.6,1,.5),(-3,8,0,.8),(3.5,10,1,.9),(-.9,10,0,.7)]:obj('b',B_[k],(x,y,float(f(np.float32(x),np.float32(y)))-.08*sc),(r.normal()*.2,r.normal()*.2,r.random()*6),sc)
    for i in range(46):
        y=2.4+r.random()**1.5*14;x=r.uniform(-1,1)*(1.2+y*.4)
        if np.hypot(x-.15,y-3.4)<.55:continue
        obj('s',S_[i%2],(x,y,float(f(np.float32(x),np.float32(y)))-.05),(r.normal()*.5,r.normal()*.5,r.random()*6),.35+.4*r.random())
    rs=[rock(i,fm,4) for i in range(3)];x=r.uniform(-6,6,420);y=2+r.random(420)**1.6*16;scatter(rs,np.c_[x,y,f(x,y)],6,.012,.075)
    cm=cactusm();cs=[cactus(i,cm) for i in range(3)];vegetate(f,(-20,20),(10,45),45,4,2.2,cs,hmin=-9,smin=.7,smax=1.2,sink=.1)
    z=float(f(np.float32(.15),np.float32(3.4)))
    camera(35,[(0,(-.3,-1.2,1.75)),(70,(-.1,.9,1.15)),(100,(0.05,1.95,z+.80)),(159,(.12,2.50,z+.60))],[(0,(0,9,1.4)),(66,(.05,5.2,.55)),(100,(.15,3.4,z+.12)),(159,(.15,3.38,z+.16))],5.6,lambda t:(.15,3.2,z+.25) if t>85 else (.15,3.2+(85-t)*.05,z+.25),shake=.03,nf=nf);return nf
# arrecife
def reefscene(seed,water_=True):
    r=np.random.default_rng(seed);f=lambda X,Y:.6*fbm(np.stack([X*.18,Y*.18,0*X+seed],-1),4)+.9*sm(1.2,6,np.abs(X))*(.6+.6*perlin(np.stack([X*.3,Y*.3,0*X+5],-1)))+.03*fbm(np.stack([X*3,Y*3,0*X],-1),3)
    sm_=mat('arena',lambda n:P(n,caus(n,n.mix(n('TexNoise',{'Vector':n('NewGeometry').outputs['Position'],'Scale':2,'Detail':6}).outputs[0],(.42,.36,.25),(.75,.68,.52))),.9,bump(n,n('TexNoise',{'Vector':n('NewGeometry').outputs['Position'],'Scale':18,'Detail':5}).outputs[0],.03)))
    ground(f,-16,16,-3,34,360,420,sm_,1.3)
    C=lambda a,b:coralm('c',a,b)
    Bm=[brain(1,C((.62,.50,.16),(.12,.16,.04)),6),brain(2,C((.70,.32,.20),(.25,.06,.05)),8),brain(3,C((.35,.52,.30),(.06,.14,.10)),5)]
    Sm=[staghorn(1,C((.95,.72,.42),(.45,.24,.08))),staghorn(2,C((.72,.50,.80),(.28,.12,.38))),staghorn(3,C((.55,.68,.90),(.10,.16,.36)))]
    Tm=[table(1,C((.55,.62,.34),(.20,.22,.08))),table(2,C((.62,.42,.30),(.25,.12,.08)))];Pm=[sponge(1,C((.95,.55,.12),(.5,.16,.04))),sponge(2,C((.70,.22,.50),(.25,.05,.2)))];Fm=[fan(1,C((.62,.18,.55),(.35,.08,.32))),fan(2,C((.90,.55,.16),(.5,.2,.05)))]
    fz=lambda x,y:float(f(np.float32(x),np.float32(y)))
    for i in range(210):
        y=1.0+r.random()**1.4*24;x=(1 if r.random()<.5 else -1)*(.75+abs(r.normal())*(1.2+y*.16));k=r.choice(5,p=[.27,.35,.12,.13,.13]);sc={0:.25+.45*r.random(),1:.6+.7*r.random(),2:.5+.6*r.random(),3:.6+.6*r.random(),4:.9+.7*r.random()}[k]
        obj('c',[Bm,Sm,Tm,Pm,Fm][k][r.integers(len([Bm,Sm,Tm,Pm,Fm][k]))],(x,y,fz(x,y)-.05),(r.normal()*.12,r.normal()*.12,r.random()*6.28 if k<4 else r.normal()*.5),sc)
    return f,fz,r
def uw(col=(.035,.26,.36),exp=.3,d=13):
    FOG.update(col=col,d=d,h=None)
def caustic(h=7,st=1.0):
    def f(n):
        p=n('NewGeometry').outputs['Position'];ds=n('TexNoise',{'Vector':p,'Scale':.8,'W':anim(n,.35)},noise_dimensions='4D').outputs['Color'];q=n('VectorMath',{0:p,1:n('VectorMath',{0:ds,3:.9},operation='SCALE').outputs[0]},operation='ADD').outputs[0]
        def w(s,r):return n('TexVoronoi',{'Vector':q,'Scale':s,'W':anim(n,r)},voronoi_dimensions='4D',feature='SMOOTH_F1').outputs[0]
        k=n.m('MULTIPLY',n.m('POWER',w(1.5,.55),2.4),n.m('ADD',.35,w(2.3,.7)));k=n.m('MINIMUM',n.m('ADD',.22,n.m('MULTIPLY',k,3.2)),1)
        lp=n('LightPath').outputs['Is Shadow Ray'];c=n.mix(lp,(1,1,1),n('CombineColor',{0:k,1:k,2:k}).outputs[0]);return n('BsdfTransparent',{0:c}).outputs[0]
    X,Y,F_=grid(-60,60,-60,80,2,2);o=obj('caus',mesh('caus',np.c_[X.ravel(),Y.ravel(),X.ravel()*0+h],F_,mat('caus',f,False)));return o
def school(n,center,box,vel,kind,L,seed,nf,var=.25):
    r=np.random.default_rng(seed);m=fishm(kind);K=8;ms=[fishmesh(m,2*np.pi*i/K,.46 if kind else .40) for i in range(K)];v=np.array(vel,float);yaw=math.atan2(v[1],v[0])
    for i in range(n):
        p=np.array(center)+r.uniform(-1,1,3)*np.array(box);ph=r.random()*K;s=L*(.8+.5*r.random());sp=1+var*r.normal()*.5;rr=r.random()*6
        for f in range(0,nf+1,2):pass
        o=obj('pz',ms[0],p,(0,0,yaw),s);o['ph']=ph
        for f in range(0,nf+1,6):
            t=f/24;q=p+v*t*sp+np.array([.10*math.sin(t*.9+rr),.12*math.cos(t*.8+rr),.07*math.sin(t*1.1+rr)]);o.location=q;o.keyframe_insert('location',frame=f);o.rotation_euler=(0,-.12*math.cos(t*1.1+rr),yaw+.14*math.cos(t*.9+rr));o.keyframe_insert('rotation_euler',frame=f)
        FISH.append((o,ms,ph,2.0+r.random()))
FISH=[]
def _fish(sc,*a):
    for o,ms,ph,w in FISH:o.data=ms[int((ph+sc.frame_current/24*w*8/1.6))%8]
def uwsky(c1=(.10,.55,.62),c2=(.02,.16,.26)):
    sky([(0,c2),(.5,(.05,.32,.42)),(.8,c1),(1,(.55,1.1,1.05))],(.1,.35,1),(.7,1,.9),4,60)
def G():
    uw();s=reset(W_,H_,8,exp=.55);nf=100;uwsky();sun(1.15,1.2,7,(.75,1,.92),1);f,fz,r=reefscene(4)
    school(26,(-1.2,7,2.0),(2.2,2.5,.8),(.55,-.10,0),0,.26,1,nf);school(14,(2.4,5.5,1.3),(1.6,1.5,.5),(-.45,.12,0),1,.24,2,nf);school(40,(1,14,3.4),(5,3,.8),(-.6,0,0),2,.3,3,nf)
    camera(24,[(0,(-.25,-1.6,1.75)),(100,(.1,2.4,1.45))],[(0,(.0,6,1.3)),(100,(.15,10,1.5))],shake=.10,nf=nf);return nf
def H():
    uw(d=11);s=reset(W_,H_,8,exp=.55);nf=66;uwsky();sun(1.15,1.2,7,(.75,1,.92),1);f,fz,r=reefscene(9)
    school(16,(-1.9,3.6,1.35),(1.5,1.0,.55),(.85,-.12,.02),1,.34,5,nf);school(12,(-2.6,5.2,1.9),(1.8,1.2,.6),(.8,-.05,0),0,.32,6,nf);school(3,(-1.1,1.95,1.25),(.7,.25,.22),(.62,-.03,.0),1,.36,7,nf)
    camera(38,[(0,(-.1,-.9,1.15)),(66,(.35,-.4,1.25))],[(0,(-.25,3.4,1.25)),(66,(.15,3.6,1.3))],2.8,3.2,shake=.06,nf=nf);return nf
# I: el mar se retira y queda atrapado
def I_():
    FOG.update(col=(.95,.60,.38),d=140,h=30);s=reset(W_,H_,8,exp=.15);nf=132
    sd=(-.2,1,.13);sky(WARM,sd,(1,.52,.22),3,220,(.95,.70,.55),2.2,.5,crate=.10);sun(.38,math.pi*.92,6,(1,.64,.38),1)
    f=lambda X,Y:.7*fbm(np.stack([X*.16,Y*.16,0*X+4],-1),4)+sm(3,14,np.abs(X))*1.6-.9*sm(9,40,Y)+.04*fbm(np.stack([X*2,Y*2,0*X],-1),4)
    ground(f,-34,34,-4,90,440,560,drygroundm((.55,.44,.30),(.26,.19,.12),scale=.9,wetz=-9),1.6);mountains(420,1100,-1000,1000,240,2,500,140)
    r=np.random.default_rng(8);a=coralm('s',(.72,.60,.44),(.26,.18,.11),True);b=coralm('s2',(.66,.46,.34),(.25,.14,.09),True);L=[brain(1,a,6),brain(2,b,8),staghorn(1,a),staghorn(2,b),table(1,a),table(2,b),staghorn(6,a)]
    for i in range(150):
        y=1.4+r.random()**1.5*26;x=(1 if r.random()<.5 else -1)*(.55+abs(r.normal())*(1.0+y*.17));k=r.integers(7);obj('c',L[k],(x,y,float(f(np.float32(x),np.float32(y)))-.05),(r.normal()*.1,r.normal()*.1,r.random()*6),(.3+.45*r.random()) if k<2 else .7+.6*r.random())
    w=water(3000,(.03,.10,.10),1.2,.03,.5,rough=.04);key(w,'location',[(0,1.18),(118,-.55),(132,-.6)],idx=2)
    camera(27,[(0,(0,-2.4,1.75)),(132,(.1,.2,1.55))],[(0,(0,7,1.0)),(132,(.05,8,.75))],shake=.05,nf=nf);return nf
# J: Las Caritas
def faces(X,Z,L):
    d=np.zeros_like(X)
    def g(q,w):return np.exp(-(q/w)**2)
    for (cx,cz,r,t,ra) in L:
        x=(X-cx)/r;z=(Z-cz)/r;c,s_=np.cos(ra),np.sin(ra);x,z=x*c+z*s_,-x*s_+z*c;wob=.05*perlin(np.stack([x*2.5,z*2.5,0*x+cx*9],-1));x=x+wob;z=z-wob;W=.105
        ol=np.sqrt((x/ (.95 if t%2 else .86))**2+z**2)-1;m=np.abs(x)<2.4;k=g(ol,W)
        for sx in (-1,1):
            e=np.hypot(x-sx*.38,(z-.28))
            k=np.maximum(k,np.clip(1.15-(e/.20)**3,0,1) if t!=2 else np.maximum(g(e-.20,.085),np.clip(1-(e/.07)**2,0,1)))
        mo=np.hypot(x/1.7,(z+.42)/.75)
        k=np.maximum(k,np.clip(1.1-(mo/.21)**3,0,1) if t in(0,2) else g(z+.42-.10*np.cos(x*2.2)*-1,.08)*(np.abs(x)<.42))
        if t==3 or t==0:
            an=np.arctan2(x,z);rr=np.hypot(x,z);ray=g(((an*9/np.pi)%1-.5)*rr*np.pi/9,.055)*(rr>1.08)*(rr<1.42)*(z>.1);k=np.maximum(k,ray)
        if t==1:k=np.maximum(k,g(x,.06)*(z>-.12)*(z<.12)*.8)
        d=np.maximum(d,k*sm(2.0,1.7,np.hypot(x,z))*r)
    return d
FL=[(0,1.75,.42,0,.05),(-1.12,1.35,.33,1,-.08),(1.08,1.28,.35,2,.1),(-.55,.62,.29,2,.06),(.55,.55,.31,1,-.1),(-1.25,2.35,.30,2,.12),(1.05,2.32,.34,3,-.06),(-.15,2.85,.30,1,.04),(-1.75,.55,.27,0,0),(1.75,.60,.28,3,.1),(-2.2,1.75,.33,3,-.1),(2.15,1.75,.32,1,.0),(.0,-.15,.27,3,0),(-2.3,2.8,.28,1,0),(2.2,2.9,.3,0,0)]
def wall(nx=1500,nz=1500,x=3.4,z0=-1,z1=4.4):
    X,Z,F_=grid(-x,x,z0,z1,nx,nz);p=np.stack([X,Z,0*X],-1)
    big=.34*fbm(p*.55+3,4);f1,f2,_=voro(np.c_[X.ravel(),Z.ravel(),0*X.ravel()],.11,4,1);pit=np.clip(1-f1/.42,0,1).reshape(X.shape);f1,f2,_=voro(np.c_[X.ravel(),Z.ravel(),0*X.ravel()],.032,6,1);pit2=np.clip(1-f1/.5,0,1).reshape(X.shape)
    pm=sm(-.15,.35,fbm(p*1.1+9,3));g=faces(X,Z,FL);sf=1-.75*np.clip(g/.12,0,1)
    n2=fbm(p*7,5);Y=-(big+.022*n2-.055*pit*pm*sf-.012*pit2*sf-.17*g)
    cav=np.clip(pit*pm*.8+pit2*.35+np.clip(g/.30,0,1)*.95,0,1);tone=.75+.5*fbm(p*.9+21,4)
    base=np.array([.60,.47,.32])*np.clip(tone,.35,1.3)[...,None];c=base*(1-.62*cav[...,None])*(1+.25*n2[...,None])
    def m(n):
        a=n('Attribute',attribute_name='Col').outputs[0];no=n('TexNoise',{'Vector':n('TexCoord').outputs['Object'],'Scale':70,'Detail':6,'Roughness':.7}).outputs[0];return P(n,a,.93,bump(n,no,.008))
    return obj('pared',mesh('pared',np.stack([X,Y,Z],-1).reshape(-1,3),F_,mat('pared',m),np.clip(c,.02,1).reshape(-1,3)))
def J1():
    FOG.update(d=1e9);s=reset(W_,H_,8,exp=.1);nf=149;sky([(0,(.55,.45,.40)),(1,(.18,.26,.42))],st=.55);wall()
    l=sun(.3,-.35,6,(1,.62,.34),.6);l.rotation_mode='QUATERNION'
    for f in range(0,nf+1,4):
        t=f/nf;az=-.12-.55*t;el=.55-.30*t;d=Vector((math.cos(az)*math.cos(el),math.sin(az)*math.cos(el),math.sin(el)));l.rotation_quaternion=(-d).to_track_quat('-Z','Y');l.keyframe_insert('rotation_quaternion',frame=f)
    camera(36,[(0,(-.75,-2.0,1.25)),(75,(-.1,-2.6,1.6)),(149,(.35,-3.5,1.55))],[(0,(-.15,0,1.70)),(149,(.05,0,1.45))],shake=.04,nf=nf);return nf
def J2():
    # caras en primer plano mirando al lago
    FOG.update(col=(.95,.62,.42),d=420,h=70);s=reset(W_,H_,8,exp=.15);nf=131
    sd=(-.35,1,.12);sky(WARM,sd,(1,.55,.25),3,200,(.95,.70,.58),2.0,.48);sun(.40,math.pi*.95,5.5,(1,.64,.38),1)
    w=wall(1100,1100);w.rotation_euler=(0,0,math.radians(-62));w.location=(2.15,3.4,-.2);area((-2.6,.5,3.2),(1.6,3.2,1.5),2.0,150,(1,.62,.38))
    f=lambda X,Y:-.55-.05*Y+.12*fbm(np.stack([X*.6,Y*.6,0*X],-1),5)-7*sm(9,60,Y);ground(f,-40,40,-3,110,420,460,drygroundm((.50,.39,.26),(.24,.17,.11),.3),1.7)
    ws=water(5000,(.05,.075,.07),.12,.35,.1,rough=.05,z=-8);mountains(1300,2600,-2600,2600,480,6,600,160)
    cm=cactusm();cs=[cactus(i,cm) for i in range(4)];mb,ml=leafs();sh=[shrub(i,mb,ml) for i in range(3)];r=np.random.default_rng(3);x=r.uniform(-14,3,70);y=r.uniform(6,40,70);scatter(cs,np.c_[x,y,f(x,y)],3,.5,1,.1);x=r.uniform(-7,3,110);y=r.uniform(2.5,30,110);scatter(sh,np.c_[x,y,f(x,y)],4,.6,1.4)
    camera(27,[(0,(-.9,-1.2,1.35)),(131,(-.35,.35,1.6))],[(0,(.9,4,1.25)),(131,(.2,7,1.0))],shake=.05,nf=nf);return nf
# K: luna
def moon(loc,R,st=3.2):
    def f(n):
        p=n('TexCoord').outputs['Object'];a=n('TexNoise',{'Vector':p,'Scale':1.3/R,'Detail':4,'Roughness':.5}).outputs[0];b=n('TexNoise',{'Vector':p,'Scale':6/R,'Detail':8,'Roughness':.65}).outputs[0]
        v=n('TexVoronoi',{'Vector':p,'Scale':5/R}).outputs[0];c=n.mix(n.ramp(a,[(.42,0),(.60,1)]),(.36,.36,.38),(1,.96,.86));c=n.mix(.5,c,n.ramp(b,[(.3,.55),(.65,1)]),'MULTIPLY');c=n.mix(.25,c,n.ramp(v,[(.05,1.0),(.18,.8),(.5,1)]),'MULTIPLY');return n('Emission',{0:c,1:st}).outputs[0]
    v,fc=ico(5);return obj('luna',mesh('luna',v*R,fc,mat('luna',f,False)),loc)
def K():
    FOG.update(col=(.045,.075,.12),d=150,h=25);s=reset(W_,H_,8,exp=.40);nf=163
    md=(.0,1,.17);sky([(0,(.10,.15,.23)),(.3,(.035,.065,.12)),(1,(.008,.016,.04))],md,(.55,.7,.95),1.0,90,(.10,.14,.20),2.0,.50,True,cl2=.5)
    moon((0,3000,560),330);sun(.18,math.pi/2,1.1,(.62,.75,1),1.5)
    water(4000,(.004,.007,.010),1.1,.020,.4,rings=((.35,4.2,.0014,20,8,1.6),(-1.5,7.5,.0014,16,8,1.8)));mountains(700,1500,-1500,1500,150,3,600,140,((.03,.03,.03),(.02,.025,.02)))
    dm=mat('seco',lambda n:P(n,(.05,.05,.05),.9));
    for i,(x,y,h) in enumerate([(-3.6,13,1.2),(4.4,16,1.5),(-7,24,1.6),(8.5,30,1.7)]):obj('t',deadtree(i+2,3.4,dm),(x,y,-.4),(0,0,i*1.3),h)
    for i,(x,y,a,z0,dx,dy) in enumerate([(.15,4.9,-2.25,-.055,-.5,-.55),(-1.35,8.2,-1.2,-.06,.30,-.5),(1.9,11.5,-2.7,-.05,-.7,-.2),(-3.0,16,-.6,-.045,.8,-.2)]):
        E,ey,li=croc((x,y,z0),a,.08,7,name=f'k{i}',teeth_on=i==0,bend=.3);setlids(li,1.5);E.keyframe_insert('location',frame=0);E.location=(x+dx,y+dy,z0+.01);E.keyframe_insert('location',frame=nf)
        for fc in E.animation_data.action.layers[0].strips[0].channelbags[0].fcurves:
            for k in fc.keyframe_points:k.interpolation='LINEAR'
    area((1.6,1.2,1.0),(.2,4,.1),1.2,9,(.6,.75,1))
    camera(34,[(0,(0,-.6,.95)),(163,(0,1.3,.42))],[(0,(0,9,1.55)),(163,(-.05,6,.62))],shake=.03,nf=nf);return nf
# L: de frente, se acerca y se hunde
def L_():
    FOG.update(col=(.05,.08,.12),d=45,h=12);s=reset(W_,H_,10,exp=.0);nf=206
    md=(.25,1,.30);sky([(0,(.12,.17,.25)),(.3,(.04,.07,.13)),(1,(.01,.018,.045))],md,(.55,.7,.95),1.2,60,(.12,.16,.22),2,.48,True)
    sun(.55,math.pi*.40,2.2,(.62,.76,1),2);area((-1.9,.9,.8),(0,1.7,.05),1.4,9,(1,.50,.22))
    water(1500,(.004,.007,.009),2.0,.010,.5,rings=((0,1.4,.0010,34,10,.6),))
    E,ey,li=croc((0,4.6,-.048),-math.pi/2,.30,5);[setlids(li,v,f) for f,v in ((0,1.2),(96,1.2),(98,.05),(101,1.2),(176,1.2),(186,.7))]
    key(E,'location',[(0,4.75),(150,2.62),(206,2.36)],idx=1);key(E,'location',[(0,-.05),(158,-.046),(200,-.24)],idx=2)
    camera(74,[(0,(.10,-.35,.24)),(206,(0,-.05,.165))],[(0,(0,3.2,.085)),(206,(0,2.6,.045))],7.0,lambda f:float(np.interp(f,[0,150,206],[3.75,1.45,1.25])),shake=.008,nf=nf);return nf
ALL=dict(A=A,B=B,C=C,D=D_,E1=E1,E2=E2,F=F,G=G,H=H,I=I_,J1=J1,J2=J2,K=K,L=L_)
def go(name):
    nf=ALL[name]()
    bpy.context.scene.cycles.adaptive_threshold=.12;bpy.context.scene.cycles.denoising_quality='BALANCED'
    if FISH:bpy.app.handlers.frame_change_pre.append(_fish)
    return nf
if __name__=='__main__':
    import time
    for a in sys.argv[1:]:
        nm,*fr=a.split(':');FISH.clear();bpy.app.handlers.frame_change_pre.clear();t=time.time();nf=go(nm);t1=time.time()
        for q in (fr or ['.3','.95']):
            k=int(nf*float(q));t2=time.time();render(BASE+f'/st/{nm}_{q}.png',k);print('##',nm,k,f'montaje {t1-t:.0f}s render {time.time()-t2:.1f}s',flush=True)

