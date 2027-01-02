# Planos del video del camaleon
import abeja3d as A,numpy as np,math,bpy,time
from abeja3d import *
A.piel=A.abeja=A.visceras=lambda:None
import camaleon3d as K
FPS=30;C=[(0,'s1'),(2.25,'s2'),(4.10,'s3'),(5.25,'s4'),(7.35,'s5'),(9.58,'s6'),(11.45,'s7'),(12.85,'s8'),(14.40,'s9'),(15.75,'s10'),(17.05,'s11'),(18.70,'s12'),(20.72,'s13'),(22.65,'s14')]
NF=766;INI=[round(a*FPS) for a,_ in C]+[NF]
def nuevo(g,o):G.setdefault(g,[]).append(o);return o
def ver(*gs):
    v={o.name for g in gs for o in G[g]}
    for g in G:
        for o in G[g]:o.hide_render=o.name not in v
def montar(*a):
    global Z,S,G,c1,c2
    info=A.montar(*a);Z,S=A.Z,A.S;G={};G['bk']=[o for o in D.objects if o.name.startswith('bk')]
    c1,c2=K.Cam('camA'),K.Cam('camB');G['c1'],G['c2']=c1.obs,c2.obs
    mundo();rama();hojas();cristales();canicas();semaforo();S.cycles.transmission_bounces=8;S.cycles.max_bounces=8;return info
def mundo():
    w=D.worlds.new('w2');S.world=w;w.use_nodes=True;t=w.node_tree;t.nodes.clear();n=N(t);Z['w']=W={}
    def rgb(k):q=n('RGB');W[k]=q.outputs[0];return q.outputs[0]
    def val(k):q=n('Value');W[k]=q.outputs[0];return q.outputs[0]
    z=n('SeparateXYZ',{0:n('TexCoord').outputs['Generated']}).outputs[2];amb=n.mix(n.rng(z,-.35,.6),rgb('abajo'),rgb('arriba'))
    wn=n('SeparateXYZ',{0:n('TexCoord').outputs['Window']});dx=n.m('SUBTRACT',wn.outputs[0],val('gx'));dy=n.m('MULTIPLY',n.m('SUBTRACT',wn.outputs[1],val('gy')),1.5)
    gl=n.m('EXPONENT',n.m('MULTIPLY',n.m('ADD',n.m('MULTIPLY',dx,dx),n.m('MULTIPLY',dy,dy)),val('gk')));bg=n.mix(gl,n.mix(n.rng(wn.outputs[1],.25,1),rgb('c1'),rgb('c2')),rgb('cg'))
    b=n('Background',{0:n.mix(n('LightPath').outputs['Is Camera Ray'],amb,bg),1:1.1});o=t.nodes.new('ShaderNodeOutputWorld');t.links.new(b.outputs[0],o.inputs[0])
HUM=dict(tarde=dict(c1=(.010,.035,.055),c2=(.016,.085,.105),cg=(.80,.30,.075),g=(.78,.52,-4.2),l=(1,1,1,1),a=1),
 mar=dict(c1=(.004,.030,.055),c2=(.006,.085,.135),cg=(.05,.40,.50),g=(.45,.60,-3.4),l=(1.1,.9,1.5,1.1),a=1),
 rojo=dict(c1=(.030,.006,.012),c2=(.035,.008,.022),cg=(.60,.085,.040),g=(.55,.5,-4.6),l=(1,1.1,.8,1),a=.8),
 selva=dict(c1=(.008,.035,.016),c2=(.020,.085,.040),cg=(.42,.55,.13),g=(.66,.70,-4.2),l=(1.1,1,.9,1),a=1),
 verdeX=dict(c1=(.002,.020,.014),c2=(.002,.030,.022),cg=(.02,.26,.10),g=(.5,.55,-4.),l=(.9,.5,1.6,1.),a=.8),
 fuego=dict(c1=(.028,.008,.004),c2=(.030,.010,.006),cg=(.50,.13,.02),g=(.5,.55,-4.),l=(1.,1.4,.4,.8),a=.8),
 mesa=dict(c1=(.030,.016,.010),c2=(.10,.045,.02),cg=(.55,.25,.09),g=(.5,.85,-3.5),l=(1.2,1.1,.9,1),a=1.1))
def humor(k,k2=None,f=0.):
    a,b=HUM[k],HUM[k2 or k];W=Z['w'];mz=lambda p,q:tuple(np.array(p,float)*(1-f)+np.array(q,float)*f)
    for q in('c1','c2','cg'):W[q].default_value=(*mz(a[q],b[q]),1)
    W['gx'].default_value,W['gy'].default_value,W['gk'].default_value=mz(a['g'],b['g']);am=a['a']*(1-f)+b['a']*f
    W['abajo'].default_value=(.16*am,.10*am,.075*am,1);W['arriba'].default_value=tuple(.35*am*x+.02 for x in mz(a['c2'],b['c2']))+(1,)
    for (l,p),q in zip(Z['luces'],mz(a['l'],b['l'])):l.energy=p*q*1.15
def camara(to,hg,az,el,foco=None,blur=1.,sh=0,t=0):
    c=Z['cam'];to=np.array(to,float)+V(sh*wob(t,11),0,sh*wob(t,13,2));ds=hg/36*105;d=V(math.sin(az)*math.cos(el),-math.cos(az)*math.cos(el),math.sin(el));pos=to+d*ds;c.location=pos;c.rotation_euler=Vector(-d).to_track_quat('-Z','Y').to_euler()
    fo=to if foco is None else np.array(foco,float);c.data.dof.focus_distance=float((fo-pos)@(-d));c.data.dof.aperture_fstop=.13*ds/68/blur;c.data.clip_start=.3
def mezcla(a,b,k):return np.array(a,float)*(1-k)+np.array(b,float)*k
# ---------- decorado
def rama():
    mp=lambda n,a,b:n('Mapping',{0:n('TexCoord').outputs['Object'],3:(a,b,b)}).outputs[0]
    Z['M']['corteza']=mat('corteza',lambda n:n.P(n.mix(n.rng(n.noise(.8,6,mp(n,.35,1.6)),.35,.65),(.040,.020,.010),(.24,.14,.07)),.85,n.bump(n.noise(1.1,7,mp(n,.35,1.8)),.5,1.)))
    u=np.linspace(0,1,60);T=Tubo('rama',300,60,Z['M']['corteza']);x=-60+120*u;T.set(np.stack([x,2.0*(1-np.cos(np.maximum(abs(x)-9,0)*.06))*np.sign(x),-1.45-.9*(1-np.cos(np.maximum(abs(x)-9,0)*.09))],-1),lambda q:1.45+.10*np.sin(q*50)*(abs(q-.5)>.12));nuevo('rama',T.o)
    for x0,s in((-17,1),(19,-1)):T=Tubo('ramita',80,20,Z['M']['corteza']);T.set(np.stack([x0+6*u*s,1+9*u,-1.5+9*u**1.3],-1),lambda q:.75*(1-.7*q));nuevo('rama',T.o)
def hojas():
    def f(n):
        r=n.attr('uv2').outputs['Vector'];xy=n('SeparateXYZ',{0:r});x,y,_=xy.outputs;ve=n.m('SINE',n.m('MULTIPLY',n.m('ADD',x,n.m('MULTIPLY',n.m('ABSOLUTE',y),-.55)),30));nv=n.m('MAXIMUM',n.rng(ve,.86,.99),n.rng(n.m('ABSOLUTE',y),.05,.02));q=n('ObjectInfo').outputs['Random']
        c=n.mix(q,(.030,.155,.018),(.105,.300,.030));c=n.mix(n.m('MULTIPLY',nv,.55),c,(.30,.50,.12));p=n.P(c,.38,n.bump(n.m('ADD',n.m('MULTIPLY',nv,-.6),n.noise(3,3)),.10,.5),Coat_Weight=.35,Coat_Roughness=.2);t=n('BsdfTranslucent',{0:n.mix(.4,c,(.30,.62,.04))}).outputs[0]
        return n('MixShader',{0:.38,1:p,2:t}).outputs[0]
    m=Z['M']['hoja']=mat('hoja',f);nu,nv=50,21;u,v=np.meshgrid(np.linspace(0,1,nu),np.linspace(-1,1,nv),indexing='ij');w=np.sin(np.pi*u**.75)**.85*.30*(1-.35*u);P=np.stack([u,v*w,-.34*u*u+.16*abs(v)*w*2.2+.012*np.sin(u*30)*abs(v)],-1);me=mesh('hoja',P.reshape(-1,3),gridf(nu,nv,False),m,uv2=np.stack([u,v*.5,0*u],-1).reshape(-1,3))
    r=np.random.default_rng(5);Z['hoj']=[]
    def pon(g,p,s,rot):o=nuevo(g,obj('h',me));o.location=p;o.scale=(s,)*3;o.rotation_euler=rot;Z['hoj'].append((o,np.array(rot),r.uniform(0,6)))
    for _ in range(95):pon('hojas',(r.uniform(-26,26),r.uniform(5,24),r.uniform(-20,30)),r.uniform(9,17),(r.uniform(-.9,.9),r.uniform(-.7,.9),r.uniform(0,6.28)))
    for p,s,ro in(((-9,-3.5,-9),11,(.5,-.2,.3)),((3,-4.,-11),12,(.4,-.4,.9)),((12,-3,-8),10,(.6,-.3,2.5)),((-15,-2,-3),10,(.9,.1,1.2)),((14,1.5,12),11,(1.0,.5,3.4)),((-3,3.5,15),12,(1.1,.7,2.9)),((-13,3,13),10,(1.,.4,5.9))):pon('hojasF',p,s,ro)
def viento(t):
    for o,ro,f in Z['hoj']:o.rotation_euler=tuple(ro+V(.05*wob(t,.5,f),.07*wob(t,.6,f+1),.04*wob(t,.4,f)))
def cristales():
    M=Z['M']
    def f(n):
        q=n('Value');Z['kx']=q.outputs[0];cr=n.t.nodes.new('ShaderNodeValToRGB');rn=n.attr('az').outputs['Fac'];n.t.links.new(n.m('ADD',q.outputs[0],n.m('MULTIPLY',n.m('SUBTRACT',rn,.5),.14)),cr.inputs[0]);e=cr.color_ramp.elements
        while len(e)<5:e.new(.5)
        for k,(p,c) in zip(e,((0,(.0,.16,.26)),(.22,(.005,.34,.035)),(.50,(.50,.46,.01)),(.75,(.90,.22,.005)),(1,(.85,.06,.005)))):k.position=p;k.color=(*c,1)
        c=cr.outputs[0];fa=n('LayerWeight',{0:.4}).outputs['Facing'];return n.P(c,.10,n.bump(n.noise(2.2,3),.03,.4),Transmission_Weight=.30,IOR=1.45,Coat_Weight=1.,Coat_Roughness=.03,Emission_Color=c,Emission_Strength=n.rng(fa,.1,1,.03,.75))
    m=mat('cristal',f);v,fc=ellip((1,1,1),18,24);r=np.random.default_rng(1);d=np.array([[1,0,0],[.5,.866,0],[-.5,.866,0],[0,0,1],[.6,.35,.72],[-.6,.35,.72],[0,-.69,.72]]);d=nrm(d);sup=(np.abs(v@d.T)**14).sum(1)**(-1/14);b=v*sup[:,None]*.46
    L=[]
    for k in range(5):
        for j in range(-11,12):
            for i in range(-8,9):L.append((i+.5*(j%2)+.5*(k%2),k*.816,j*.866+.289*(k%2)))
    L=np.array(L);n=len(L);R=[]
    for _ in range(n):
        q=r.normal(size=(3,3));Q,_r=np.linalg.qr(q);R.append(b@(np.eye(3)*.55+Q*.45) if False else b@Q.T)
    Z['cL'],Z['cV'],Z['cf']=L,np.array(R),r.uniform(0,6.28,(n,3));F=(fc[None]+np.arange(n)[:,None,None]*len(v)).reshape(-1,4);Z['cris']=nuevo('cris',obj('cris',mesh('cris',Z['cV'].reshape(-1,3),F,m,az=np.repeat(r.random(n),len(v)))))
def pon_cris(t,a,col,tem=.035,piv=(0,0,0)):
    Z['kx'].default_value=col;L=Z['cL']*a+np.sin(t*np.array([5.1,4.3,6.2])+Z['cf'])*tem*a;setv(Z['cris'].data,(Z['cV']+L[:,None]).reshape(-1,3))
def canicas():
    M=Z['M'];gl=mat('vidrio',lambda n:n.P((.93,.98,.97),.02,Transmission_Weight=1.,IOR=1.45,Coat_Weight=.5));v,f=ellip((1,1,1),28,40);me=mesh('can',v,f,gl)
    u,w=np.meshgrid(np.linspace(-1,1,30),np.linspace(-1,1,9),indexing='ij');h=.62*np.sqrt(1-u*u*.98);an=u*2.6;P=np.stack([w*h*np.cos(an),w*h*np.sin(an),u*.74],-1).reshape(-1,3);col=[(.95,.12,.03),(.03,.45,.10),(.02,.28,.75),(.98,.50,.02),(.85,.85,.80),(.02,.60,.62)];cm=[mesh('rem',P,gridf(30,9,False),mat('rem',lambda n,c=c:n.P(c,.3,Coat_Weight=.5,Emission_Color=c,Emission_Strength=.25))) for c in col]
    r=np.random.default_rng(3);Z['can']=[]
    for k in(0,1):
        for j in range(9 if k==0 else 8):
            for i in range(7 if (j+k)%2==0 else 6):
                p=V((i-3+(.5 if (j+k)%2 else 0))*2.0,(j-4+(.5 if k else 0))*1.732+(0 if k==0 else .289),1+k*1.64)
                if abs(p[0])>6.1:continue
                o=nuevo('can',obj('can',me));q=nuevo('can',obj('rem',cm[r.integers(6)]));q.rotation_euler=tuple(r.uniform(0,6,3));Z['can'].append((o,q,p,k,j,r.uniform(0,.25)))
    w=mat('caja',lambda n:n.P(n.mix(n.rng(n.noise(.5,6,n('Mapping',{0:n('TexCoord').outputs['Object'],3:(.35,2.2,2.2)}).outputs[0]),.3,.7),(.16,.065,.022),(.48,.24,.09)),.5,n.bump(n.noise(.8,5,n('Mapping',{0:n('TexCoord').outputs['Object'],3:(.35,3,3)}).outputs[0]),.10,.7),Coat_Weight=.25))
    def caja(c,s):
        x=V(-1,1);q=np.array([(a,b,d) for a in x for b in x for d in x])*np.array(s)/2;f=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)];o=nuevo('can',obj('tabla',mesh('tabla',q,f,w)));o.location=c;o.data.polygons.foreach_set('use_smooth',np.zeros(6,bool));b=o.modifiers.new('b','BEVEL');b.width=.14;b.segments=3
    caja((0,0,-.45),(15.6,17.6,.9));[caja((s*7.45,0,1.3),(.9,17.6,4.4)) for s in(1,-1)];[caja((0,s*8.35,1.3),(14.0,.9,4.4)) for s in(1,-1)]
    me2=mesh('mesa',[(-90,-90,-.905),(90,-90,-.905),(90,90,-.905),(-90,90,-.905)],[(0,1,2,3)],mat('mesa',lambda n:n.P((.075,.030,.014),.35,n.bump(n.noise(.6,4),.05,.4))));nuevo('can',obj('mesa',me2))
def semaforo():
    neg=mat('negro',lambda n:n.P((.020,.022,.024),.38,n.bump(n.noise(6,2),.02,.4),Coat_Weight=.4));am=mat('marco',lambda n:n.P((.85,.42,.02),.4,Coat_Weight=.4));E=Z['sem']=nuevo('sem',obj('sem',None))
    def sq(nm,s,c,m,e=6.):
        v,f=ellip((1,1,1),60,80);q=v*(np.abs(v)**e).sum(1)[:,None]**(-1/e)*np.array(s);o=nuevo('sem',obj(nm,mesh(nm,q,f,m)));o.location=c;o.parent=E;return o
    sq('caj',(2.5,1.5,7.2),(0,0,0),neg);sq('mar',(3.0,.5,7.8),(0,1.1,0),am);T=Tubo('palo',20,30,neg);T.set([(0,1,-7),(0,1,-50)],.75);T.o.parent=E;nuevo('sem',T.o);Z['foco']=[]
    for z,c in((4.5,(1,.030,.010)),(0,(1,.48,.01)),(-4.5,(.02,.95,.16))):
        h={}
        def f(n,c=c):q=n('Value');h['v']=q.outputs[0];vo=n('TexVoronoi',{'Vector':n('TexCoord').outputs['Object'],'Scale':3.2,'Randomness':.0}).outputs[0];return n.P(tuple(.25*x+.01 for x in c),.15,n.bump(vo,.08,.5),Coat_Weight=1.,Emission_Color=c,Emission_Strength=q.outputs[0])
        v,fc=ellip((1.75,.7,1.75),40,48);o=nuevo('sem',obj('luz',mesh('luz',v,fc,mat('luz',f))));o.location=(0,-1.35,z);o.parent=E;Z['foco'].append(h['v'])
        a=np.linspace(-.25,math.pi+.25,30);q=np.stack([np.stack([np.cos(a)*(2.05),0*a-1.3-d*2.1*np.clip(np.sin(a)+.35,0,1),np.sin(a)*2.05+z],-1) for d in(0,.5,1)]);o=nuevo('sem',obj('vis',mesh('vis',q.reshape(-1,3),gridf(3,30,False),neg)));o.parent=E;m=o.modifiers.new('s','SOLIDIFY');m.thickness=.16
# ================= PLANOS =================
TODO=('rama','bk')
def s1(t):
    ver('c1',*TODO);humor('mar');e=.27+.85*sm(.25,1.75,t);c1.pose(t,e,ojos=((.5*math.sin(t*2.1),.15),(-.3,.1)),cab=(-.16-.10*sm(0,2,t),.04,0),hin=.5*sm(.3,1.5,t));k=sm(0,2.3,t);camara(mezcla((3.2,-.5,5.2),(5.2,-.5,6.0),k),mezcla(30.5,25.5,k),.86-.10*t,.10,c1.ojo3[1]*.0+c1.ojo3[-1],.55)
def s2(t):
    ver('c1',*TODO);humor('tarde');c1.pose(t+3,1.02-1.02*sm(.15,1.55,t),ojos=((0,0),(-.55+1.1*sm(.35,.75,t)-.5*sm(1.2,1.5,t),.25*math.sin(t*3))));k=sm(0,1.85,t);camara(mezcla((8.6,-2,7.3),(6.6,-2,7.3),k),mezcla(11.5,13.5,k),.28-.18*t,.06,c1.ojo3[-1]+V(0,-1.2,0),.5)
def s3(t):
    ver('c1',*TODO);humor('tarde');c1.pose(t+5,0);k=sm(0,1.15,t)**1.2;h=math.exp(math.log(13)*(1-k)+math.log(1.9)*k);camara((.1,-1.75,9.2),h,.10,.12,(.1,-1.80,9.2),.30)
def s4(t):
    ver('cris');humor('verdeX');pon_cris(t,1.12,.13+.03*math.sin(t*2));k=t/2.1;camara(mezcla((-1.5,0,-1.2),(1.2,0,1.0),k),mezcla(8.0,11.5,sm(0,2,t)),-.50+.42*k,.26-.20*k,mezcla((-1.5,-.3,-1.2),(1.2,-.3,1.),k),.8)
def s5(t):
    ver('can');humor('mesa')
    for o,q,p,k,j,d in Z['can']:
        z=p[2]
        if k==1:
            x=max(0,t-.10-d*2.2-.09*j);f=min(1,x/.24);z=p[2]+(1-f*f)*17+.55*abs(math.sin(max(0,x-.24)*15))*math.exp(-max(0,x-.24)*9)
        o.location=q.location=(p[0],p[1],z)
    camara((0,.3,1.6),mezcla(26,22,sm(0,2.2,t)),.42-.16*t,1.02-.06*t,(0,-.5,2.4),.55,.12*math.exp(-abs(t-.7)*4),t)
def s6(t):
    ver('cris');humor('verdeX');k=sm(.10,.85,t);pon_cris(t,mezcla(1.32,1.0,k)+.012*math.sin(t*9)*math.exp(-t),mezcla(.42,.22,k),.03);camara((0,0,0),11.5-1.6*sm(0,1.8,t),.18-.16*t,.10,(0,-.4,0),.6)
def s7(t):
    ver('c1',*TODO);humor('tarde');b=sm(.42,.68,t);c1.pose(t*1.6+2,.10+.12*sm(.6,1.4,t),boca=b*(.92+.08*math.sin(t*30)),hin=sm(.3,.8,t),ojos=((-.5,.1),(-.55+.2*sm(.1,.3,t),.05)),cab=(-.42,-.05-.12*b,.02*math.sin(t*31)*b));camara(mezcla((8.0,-1.6,6.6),(8.6,-2.,6.4),sm(0,1,t)),mezcla(17,13.2,sm(.2,.8,t)),.62,.05,c1.ojo3[-1],.5,.10*b*math.exp(-max(0,t-.5)*3),t)
def s8(t):
    ver('cris');k=sm(.12,1.05,t);humor('verdeX','fuego',k);pon_cris(t,mezcla(1.0,1.42,k)+.03*math.sin(t*16)*math.exp(-t*2)*k,mezcla(.22,.82,k),.03+.03*k);camara((0,0,0),mezcla(9.6,10.6,k),-.05+.20*t,.08,(0,-.4,0),.6)
def s9(t):
    ver('c1',*TODO);humor('mar');c1.pose(t+4,1.28*sm(.0,1.05,t)+.10,hin=.6+.4*sm(.2,.9,t),boca=.25*sm(.8,1.2,t),ojos=((-.3,.1),(-.3,.1)),cab=(-.15,-.08,0));camara(mezcla((2.0,-.5,5.4),(1.2,-.5,5.2),sm(0,1.3,t)),mezcla(30,35,sm(0,1.3,t)),.42+.14*t,.07,(4,-2,7),.5)
def s10(t):
    ver('c1','rama','hojas','hojasF');viento(t);humor('selva');c1.pose(t+7,1.25,hin=.6,ojos=((.3,0),(.45*math.sin(t*4),.1)),cab=(-.25,0,0));camara(mezcla((1.5,-.5,5.0),(3.0,-.5,5.6),sm(0,1.3,t)),40-4.5*t,.50-.1*t,.09,c1.ojo3[-1],.55)
def s11(t):
    ver('c1','c2','rama','hojas');viento(t+9);humor('selva');a=sm(0,.45,t);q=.35*sm(.75,.95,t)*math.exp(-max(0,t-.95)*3);b2=sm(.65,.85,t)
    c1.pose(t+2,1.25,T=(-13.0+q,0,0),hin=.9,boca=sm(.9,1.1,t)*.9,ojos=((-.5,0),(-.55,0)),cab=(0,-.05,0),y0=-3);c2.pose(t+9,1.25,T=(13.4+9*(1-a)-q*.6,.2,0),yaw=math.pi,hin=.9,boca=b2*.9,ojos=((-.5,0),(-.55,0)),cab=(0,-.05,0),pisa=1-a)
    camara((.2,-.5,6.9),mezcla(40,34.5,sm(0,1.5,t)),.03+.05*t,.05,(-3,-2,7),.45,.10*b2*math.exp(-max(0,t-.8)*3),t)
def s12(t):
    ver('c1','rama','hojas','hojasF');viento(t+4);humor('selva');c1.pose(t*.7+12,0,hin=-.2,bal=1.3,ojos=((.1,.1),(-.3+.9*sm(.5,.9,t),.15)),cab=(-.1,.05,0));camara(mezcla((1.0,-.5,4.8),(4.2,-.5,6.0),sm(0,2,t)),mezcla(38,26,sm(0,2,t)),.55,.08,c1.ojo3[-1],.5)
def s13(t):
    ver('c1','rama','bk','sem');humor('mar');r=sm(1.00,1.06,t);a=1-sm(.52,.58,t);m=(1-a)*(1-r)
    for v,x in zip(Z['foco'],(r,m,a)):v.default_value=.03+3.2*x
    Z['sem'].location=(2.2,9.0,16.2);Z['sem'].rotation_euler=(0,0,.55);Z['sem'].scale=(.85,)*3
    c1.pose(t+15,1.40*sm(.05,.85,t),hin=sm(.1,.8,t),boca=.95*sm(.95,1.12,t),ojos=((-.4,0),(-.5,.05)),cab=(-.30,-.06,0));camara(mezcla((3.0,0,8.6),(3.4,0,8.9),sm(0,1.5,t)),mezcla(37,34,sm(0,1.8,t)),.66,.06,c1.ojo3[-1],.35,.10*math.exp(-abs(t-1.05)*7),t)
def s14(t):
    N_=(NF-INI[13])/FPS;ver('c1',*TODO);humor('tarde','mar',sm(1.6,N_,t));e=float(np.interp(t,[0,.25,.95,1.15,1.85,2.1,N_],[0,0,1.3,1.3,0,0,.27]));f=sm(1.9,N_,t)
    c1.pose(mezcla(t+20,0,0)*(1-f)+(t-N_)*f,e,ojos=((.5*(1-f)*math.sin(t*3),.15),(mezcla(.35,-.3,f),.1)),cab=(mezcla(-.62,-.16,f),.04,.16*math.sin(t*2.4)*(1-f)),boca=.30*sm(.5,.9,t)*(1-sm(1.3,1.7,t)));camara(mezcla((7.0,-.5,6.6),(3.2,-.5,5.2),f),mezcla(21,30.5,f),mezcla(.92,.86,f),.10,c1.ojo3[-1],.55)
def fotograma(i,ruta):
    k=max(j for j in range(len(C)) if INI[j]<=i);S.frame_set(i);globals()[C[k][1]]((i-INI[k])/FPS);S.render.filepath=ruta;t=time.time();bpy.ops.render.render(write_still=True);return time.time()-t
