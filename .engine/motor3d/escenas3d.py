# Todos los planos del video. Cada plano: (fotograma inicial, preparar, animar)
import abeja3d as A,numpy as np,math,bpy
from abeja3d import *
FPS=30;C=[(0,'s1'),(3.36,'s2'),(4.25,'s3'),(4.92,'s4'),(6.62,'s5'),(7.62,'s6'),(9.9,'s7'),(12.35,'s8'),(13.7,'s9'),(15.45,'s10'),(17.42,'s11'),(19.13,'s12'),(20.52,'s13'),(22.02,'s14')]
NF=739;INI=[round(a*FPS) for a,_ in C]+[NF]
def montar(*a):
    global Z,S,G
    info=A.montar(*a);Z,S=A.Z,A.S;M=Z['M'];G={}
    base=set(D.objects);G['dedo']=[Z['piel'],Z['vello']]
    bee=lambda B:[B['cuerpo'],B['cabezaE']]+[o for o in D.objects if o.parent in(B['cuerpo'],B['cabezaE'])]+[x for _,T in B['ant'] for x in(T.o,T.h)]+[B['abd'].o,B['abd'].h]+[x for p in B['patas'] for x in(p['T'].o,p['T'].h)]
    G['ab1']=bee(Z);Z['bs']=[Z]
    G['saco']=[Z['saco'],Z['g1'].o]+[h[0].o for h in Z['hilos']]+[p[2] for p in Z['plac']];G['agu']=[Z['agu'].o];G['cola']=[Z['g2'].o]+[h[1].o for h in Z['hilos']];G['gotas']=[g[0] for g in Z['gotas']];G['bk']=[o for o in D.objects if o.name.startswith('bk')]
    Z0=A.Z
    for k in (2,3):
        B={'M':M};A.Z=B;A.abeja();A.Z=Z0;G[f'ab{k}']=bee(B);Z['bs'].append(B)
    for l in G:G[l]=[o for o in G[l] if o]
    mundo();aguja();arpon();corte();chancla();return info
def nuevo(g,o):G.setdefault(g,[]).append(o);return o
def ver(*gs):
    v={o.name for g in gs for o in G[g]}
    for g in G:
        for o in G[g]:o.hide_render=o.name not in v
# ---------- fondo con humor propio por plano
def mundo():
    w=D.worlds.new('w2');S.world=w;w.use_nodes=True;t=w.node_tree;t.nodes.clear();n=N(t);Z['w']=W={}
    def rgb(k):q=n('RGB');W[k]=q.outputs[0];return q.outputs[0]
    def val(k):q=n('Value');W[k]=q.outputs[0];return q.outputs[0]
    z=n('SeparateXYZ',{0:n('TexCoord').outputs['Generated']}).outputs[2];amb=n.mix(n.rng(z,-.35,.6),rgb('abajo'),rgb('arriba'))
    wn=n('SeparateXYZ',{0:n('TexCoord').outputs['Window']});dx=n.m('SUBTRACT',wn.outputs[0],val('gx'));dy=n.m('MULTIPLY',n.m('SUBTRACT',wn.outputs[1],val('gy')),1.5)
    gl=n.m('EXPONENT',n.m('MULTIPLY',n.m('ADD',n.m('MULTIPLY',dx,dx),n.m('MULTIPLY',dy,dy)),val('gk')));bg=n.mix(gl,n.mix(n.rng(wn.outputs[1],.25,1),rgb('c1'),rgb('c2')),rgb('cg'))
    b=n('Background',{0:n.mix(n('LightPath').outputs['Is Camera Ray'],amb,bg),1:1.1});o=t.nodes.new('ShaderNodeOutputWorld');t.links.new(b.outputs[0],o.inputs[0])
HUM=dict(tarde=dict(c1=(.010,.035,.055),c2=(.016,.085,.105),cg=(.80,.30,.075),g=(.80,.47,-4.2),l=(1,1,1,1),a=1),
 noche=dict(c1=(.012,.008,.030),c2=(.010,.014,.045),cg=(.30,.10,.22),g=(.5,.55,-5.5),l=(.75,.9,1.5,.5),a=.6),
 rojo=dict(c1=(.030,.006,.012),c2=(.035,.008,.022),cg=(.75,.11,.045),g=(.5,.45,-5.),l=(.9,1.1,.8,1),a=.8),
 ambar=dict(c1=(.016,.009,.020),c2=(.010,.010,.030),cg=(.72,.25,.05),g=(.5,.55,-6.),l=(.8,1.3,1.2,.8),a=.7),
 mar=dict(c1=(.003,.030,.050),c2=(.010,.120,.165),cg=(.06,.42,.46),g=(.5,.80,-3.6),l=(.9,.35,2.2,1.2),a=1),
 verde=dict(c1=(.006,.022,.016),c2=(.005,.030,.032),cg=(.17,.30,.040),g=(.5,.60,-5.),l=(.95,1,1.1,1),a=.8),
 dia=dict(c1=(.10,.16,.17),c2=(.030,.16,.24),cg=(1.0,.55,.20),g=(.66,.62,-4.5),l=(1,1.2,1,1),a=1.2))
def humor(k):
    h=HUM[k];W=Z['w']
    for a in('c1','c2','cg'):W[a].default_value=(*h[a],1)
    W['gx'].default_value,W['gy'].default_value,W['gk'].default_value=h['g'];a=h['a']
    W['abajo'].default_value=(.16*a,.075*a,.075*a,1);W['arriba'].default_value=tuple(.35*a*x+.02 for x in h['c2'])+(1,)
    for (l,p),f in zip(Z['luces'],h['l']):l.energy=p*f
# ---------- piezas animadas
def camara(to,hg,az,el,foco=None,blur=1.,sh=0,t=0):
    c=Z['cam'];to=np.array(to,float)+V(sh*wob(t,11),0,sh*wob(t,13,2));ds=hg/36*105;d=V(math.sin(az)*math.cos(el),-math.cos(az)*math.cos(el),math.sin(el));pos=to+d*ds;c.location=pos;c.rotation_euler=Vector(-d).to_track_quat('-Z','Y').to_euler()
    fo=to if foco is None else np.array(foco,float);c.data.dof.focus_distance=float((fo-pos)@(-d));c.data.dof.aperture_fstop=.085*ds/68/blur;c.data.clip_start=.3
def mezcla(a,b,k):return np.array(a,float)*(1-k)+np.array(b,float)*k
def dedo(t,ten,hin,hund=1.,rj=1.):
    """devuelve la z de la piel en el punto de la picadura"""
    dd=Z['dist'];k=ten*np.exp(-(dd/.85)**2)+.42*hin*np.exp(-(dd/(2.5+.8*max(0,hin-1)))**2)-.16*hund*np.exp(-(dd/.24)**2)*(1-.6*min(ten,1));setv(Z['piel'].data,Z['P0']+Z['n0']*k[:,None])
    red=np.clip(rj*(1.05*np.exp(-(dd/(1.5+1.1*hin))**2)+.45*np.exp(-(dd/(3.2+1.5*hin))**2))*(.75+.5*Z['mot'])*(.45+.55*min(hin,1)),0,1);Z['piel'].data.attributes['rojo'].data.foreach_set('value',red.astype('f4'))
    return Z['suelo'](0,0)[2]+ten+.42*hin
def latido(t,amp,con_v=2.3):la=(t*con_v)%1;return la,math.exp(-((la-.25)/.13)**2)
def saco(t,A0,inc,amp=.38,ext=.95):
    """aguijon corto + saco + placas. Devuelve la parte alta del saco y los ejes"""
    top=A0+inc*ext;Z['agu'].set([A0-inc*.55,A0+inc*.35,top],lambda u:np.interp(u,[0,.3,.55,.72,1],[.07,.10,.13,.23,.30]))
    la,con=latido(t,amp);sv=Z['uS'];z=sv[:,0];on=1-amp*con*np.exp(-((z-(.8-1.8*la))/.55)**2)*1.5-.35*amp*con;ax=np.cross(inc,V(0,1,0));ax/=np.linalg.norm(ax);ay=np.cross(inc,ax)
    L=.98*(1+.5*amp*con);rx=.72*on*(1-.34*np.clip(z*.5+.5,0,1)**2);cs=top+inc*(L*.80);setv(Z['saco'].data,cs+np.outer(z*L,inc)+np.outer(sv[:,1]*rx,ax)+np.outer(sv[:,2]*rx,ay))
    for s,v,o in Z['plac']:
        g=.10*math.sin(6.283*t*4.6+(s>0)*3.14);setv(o.data,top+inc*(.02+g)+np.outer(v[:,0],inc*.8+ax*.3)+np.outer(v[:,1],ay*s)+np.outer(v[:,2],ax)+ay*s*.33)
    return cs+inc*L*.86,ax,ay
def grum(t,u,f):return 1+.10*np.sin(u*f*.7+1)+.07*np.sin(u*f*1.7+t*3)
def tripa_tensa(t,sac,inc,E,te,cuello):
    D_=np.linalg.norm(E-sac);r0=.50/math.sqrt(1+D_/1.1);a,bb=sac-inc*.25,E-te*.5;sw=V(.10*wob(t,6),.16*wob(t,5,2),0)*min(1,D_/2);U=np.linspace(0,1,40)[:,None];c=a+(bb-a)*U+sw*np.sin(U*np.pi)
    f=lambda u:r0*grum(t,u,26)*(1+.55*np.exp(-u/.14))*(1-.68*cuello*np.exp(-((u-1)/.16)**2));Z['g1'].set(c[:23],f);Z['g2'].set(c[22:][::-1],f)
def tripa_saco(t,q,sac,inc,ax,ay):
    l=1.15+1.0*math.exp(-q*11);w=math.exp(-q*3.2);U=np.linspace(0,1,40)[:,None];up=inc*(1-.35*sm(0,.5,q));c=sac-inc*.25+up*l*U+(ax*(-.75)*sm(0,.45,q)+ay*.25*math.sin(q*26)*w+ax*.35*math.cos(q*24)*w)*U*U*l
    Z['g1'].set(c,lambda u:.30*grum(t,u,15)*np.interp(u,[0,.1,.75,.93,1],[1.3,1.05,.95,.75,.12]))
def tripa_cola(t,q,E,te,caida=V(-.5,0,-.75),l0=2.3):
    l=l0+1.0*math.exp(-q*8);U=np.linspace(0,1,40)[:,None];c=E-te*.5+nrm(te*.7+caida)*l*U+V(-.5*math.sin(q*17),.4*math.cos(q*15),0)*U*U*(.3+.7*math.exp(-q))
    Z['g2'].set(c,lambda u:.33*grum(t,u,19)*np.interp(u,[0,.1,.75,.93,1],[1.2,1.05,.9,.7,.10]))
def hilos(t,tb0,sac,inc,ax,ay,E,te,dt=(.5,.28,.10)):
    for (a1,a2,_,an,sl),d in zip(Z['hilos'],dt):
        tb=tb0-d;o=(ax*math.cos(an)+ay*math.sin(an));a=sac+o*.28-inc*.15;bb=E+o*.20-te*.25;U=np.linspace(0,1,24)[:,None];q2=max(0,t-tb)
        if t<tb:
            g=np.linalg.norm(bb-a);ss=sl*max(.08,1-g/3.4);c=a+(bb-a)*U+o*ss*np.sin(U*np.pi)+ay*.05*np.sin(U*9+t*30);a1.set(c[:13],.050);a2.set(c[12:][::-1],.050)
        else:
            l=.55+.9*math.exp(-q2*10);f=lambda u:.050*(1-.5*u);a1.set(a+(inc*.5+o*.8)*l*U-V(0,0,.55)*U*U*l*sm(0,.3,q2)+ay*.3*math.sin(q2*40)*math.exp(-q2*6)*U*U,f);a2.set(bb+(nrm(te)*.9+o*.4)*l*U+ay*.3*math.sin(q2*36)*math.exp(-q2*6)*U*U,f)
def gotas(q,sac,g=19):
    for o,v0,sc in Z['gotas']:
        o.hide_render=q<=0
        if q>0:o.location=sac+V(.3,0,1.9)+v0*q+V(0,0,-g)*q*q;o.scale=(1,1,1+.6*math.exp(-q*5))
def bicho(B,t,T,Rm,E=None,te=None,ala=1.,pies='aire',luch=1.,est=1.,lift=.62,spr=.50,abre=None,cab=(0,0,0)):
    T=np.asarray(T,float);MB=Matrix([[*Rm[i],T[i]] for i in range(3)]+[[0,0,0,1]]);B['cuerpo'].matrix_world=MB;loc=lambda p:T+Rm@np.asarray(p,float);m=max(luch,.3) if luch else 0
    H=B['cabezaE'];H.rotation_euler=(.10*wob(t,2.3)*m+cab[0],.12*wob(t,3.1,2)*m+cab[1],.10*wob(t,2.7,4)*(luch>0)+cab[2]);hM=np.array(MB@Matrix.LocRotScale(H.location,H.rotation_euler,None))
    for s,a in B['ant']:
        w=.25*wob(t,3.9,s*2)*(luch>0);w2=.35*wob(t,3.1,s)*(luch>0);p=np.array([(1.25,s*.28,.20),(1.75,s*.55,1.0+.3*w),(2.05,s*.95,1.95+w),(2.95,s*(1.35+.3*w2),1.75+w),(3.9,s*(1.75+w2),1.05+w2),(4.5,s*(2.0+w2),.35+w2)]);p=np.c_[p,np.ones(6)]@hM.T
        a.set(p[:,:3],lambda u:np.interp(u,[0,.03,.34,.38,.42,.97,1],[.15,.12,.11,.17,.15,.13,.02])*(1+.07*np.sin(u*95)*(u>.4)))
    if E is None:E=loc((-8.3,.15*wob(t,2,1)*luch,-1.5));te=nrm(Rm@V(-.85,0,-.5))
    dA=Rm@V(-1,0,-.05);AA=loc((-1.75,0,-.15));B['abd'].set(bez(AA,AA+dA*3.6+Rm@V(0,0,.9),E-te*3.4,E),lambda u:perfil(u)[0]*est*(1+.018*math.sin(t*40)*np.sin(u*9)*(luch>0)),Rm@V(0,1,0))
    for p in B['patas']:
        i,s=p['i'],p['s'];h=loc(p['h']);aire=loc(V([2.6,.4,-2.2][i],s*[2.0,2.9,2.4][i],[-4.0,-4.9,-5.1][i])+luch*V(.9*wob(t,6.3,i+s),.45*wob(t,5.2,i*2+s),.8*wob(t,7.1,i*3+s)));k=1.;f0=aire
        if pies=='muerta':k=1.;aire=loc(V([1.9,.2,-1.5][i],s*[.55,.9,.6][i],[-3.9,-4.5,-4.3][i])+.18*V(wob(t,8,i+s),wob(t,7,i*2+s),wob(t,9,i))*math.exp(-t*1.5))
        elif isinstance(pies,tuple):k=pies[1](i,s);f0=Z['suelo'](pies[0]+p['pie'][0],p['pie'][1])+V(0,0,.08)
        f=f0*(1-k)+aire*k+V(0,0,1.0)*math.sin(k*np.pi);l=p['L']*(.52 if k<1 else .46)
        if np.linalg.norm(f-h)>l*2*.99:f=h+nrm(f-h)*l*2*.99
        up=nrm(Rm@V([.55,0,-.55][i],s*.8,.9 if pies!='muerta' else .25));kn=ik(h,f,l*.92,l*1.08,up);out=nrm(Rm@V([.9,.3,-.8][i],s*.75,0)*V(1,1,.3));dn=V(0,0,-1) if pies!='muerta' else Rm@V(0,0,-.3)-out*1.3
        tar=f+out*.95-dn*.02+dn*.55*k;tar2=f+out*1.55+dn*.03+dn*1.0*k
        p['T'].set([h,h*.5+kn*.5+up*.10,kn,kn*.45+f*.55+up*.06,f+V(0,0,.10),tar,tar2],p['rad'],V(.3,.2,1))
    F=S.frame_current
    for o,s,w in B['alas']:
        o.animation_data_clear()
        for dt in (-.5,-.25,0,.25,.5) if ala>0 else (0,):
            ph=6.283*((F+1)/30*13.7+dt*.62)+.5*w;fl=math.sin(ph)*ala;o.rotation_euler=(s*(.22*math.cos(ph)*ala-.05),lift+.55*fl-.08*w,-s*(spr+.55*ala-.12*w));o.keyframe_insert('rotation_euler',frame=F+dt)
    return loc,E,te
# ---------- aguijon macro con ganchos. Punta en z=0, hacia arriba hasta z=1 (escala L)
NG=8
def cono(base,tip,r,curv,n=9,m=10):
    """gancho curvo: base->tip"""
    u=np.linspace(0,1,n);d=tip-base;C_=base+np.outer(u,d)+np.outer(np.sin(u*np.pi)*.0+u*u-u,curv);T=nrm(np.gradient(C_,axis=0));s=nrm(np.cross(T,V(0,1,0)));b=np.cross(T,s);a=np.arange(m)/m*6.283;R=r*(1-u)**.75+.0006
    return (C_[:,None]+R[:,None,None]*(s[:,None]*np.cos(a)[None,:,None]+b[:,None]*np.sin(a)[None,:,None])).reshape(-1,3)
def aguja():
    M=Z['M']
    M['quit']=mat('quit',lambda n:n.P(n.mix(n.rng(n.noise(2.2,4),.3,.7),(.24,.080,.016),(.36,.135,.030)),n.rng(n.noise(9,3),.3,.7,.14,.34),n.bump(n.noise(11,4),.03,.35),Subsurface_Weight=.35,Subsurface_Radius=(1,.4,.1),Subsurface_Scale=.35,Coat_Weight=1.,Coat_Roughness=.06))
    M['gancho']=mat('gancho',lambda n:n.P(n.mix(n.rng(n.noise(3,3),.3,.7),(.34,.075,.012),(.60,.20,.04)),.16,Subsurface_Weight=.3,Subsurface_Radius=(1,.35,.1),Subsurface_Scale=.25,Coat_Weight=1.,Coat_Roughness=.05))
    Z['ej']=[Tubo('ag_eje',160,40,M['quit']) for _ in range(1)];Z['lan']=[Tubo('ag_lan',160,24,M['quit']) for _ in (0,1)]
    for T in Z['ej']+Z['lan']:nuevo('aguja',T.o)
    Z['gan']=[]
    for s in (1,-1):
        for i in range(NG):Z['gan'].append((s,i,nuevo('aguja',obj('gancho',mesh('gancho',np.zeros((90,3)),gridf(9,10),M['gancho'])))))
def pon_aguja(P,L,t,ext=1.,inc=V(0,0,1),giro=0.,bom=0.,tension=0.):
    """ext 0..NG ganchos desplegados; bom = vaiven de las lancetas"""
    ax=nrm(np.cross(V(0,1,0),inc));ay=np.cross(inc,ax);R=np.stack([ax,ay,inc],-1)@rotZ(giro);w=lambda p:P+(np.asarray(p)*L)@R.T;zz=np.linspace(0,1,40)
    rad=lambda u:L*np.interp(u,[0,.02,.10,.35,.62,.74,.86,1],[.002,.012,.030,.046,.060,.100,.125,.110]);Z['ej'][0].set(w(np.stack([0*zz,.018+0*zz,zz],-1)),rad,R@V(1,0,0),.85)
    for k,T in enumerate(Z['lan']):
        s=1-2*k;o=bom*.030*math.sin(6.283*t*2.3+k*math.pi);x=s*np.interp(zz,[0,.1,.35,.7,1],[.002,.016,.026,.034,.05]);T.set(w(np.stack([x,-.018-.016*np.minimum(zz*4,1),zz*.94+.005+o],-1)),lambda u:L*np.interp(u,[0,.02,.1,.35,.75,1],[.001,.010,.022,.030,.036,.030]),R@V(1,0,0))
    for s,i,ob in Z['gan']:
        o=bom*.030*math.sin(6.283*t*2.3+(0 if s>0 else math.pi));h=.055+.068*i+.02*(s<0);e=float(np.clip(ext-i,0,1));e=e*e*(3-2*e)*(1+.25*math.sin(min(e,1)*math.pi));r=np.interp(h,[0,.1,.35,.7],[.012,.036,.056,.066]);big=.055+.040*math.sin((i+1)/NG*2.4)
        b=V(s*r*.72,-.020,h+o);tp=V(s*(r*.72+big*(.12+.88*e)*(1+.25*tension)),-.030,h+o+big*(1.25-.35*e-.35*tension));setv(ob.data,w(cono(b,tp,.0195,V(-s*.03,0,.045))))
# ---------- arpon de hierro
def arpon():
    M=Z['M'];M['hierro']=mat('hierro',lambda n:n.P(n.mix(n.rng(n.noise(1.1,6),.42,.62),(.42,.46,.49),(.20,.085,.035)),n.rng(n.noise(2.5,5),.3,.7,.22,.55),n.bump(n.noise(3,6),.10,.5),Metallic=n.rng(n.noise(1.1,6),.45,.62,1,.25)))
    M['madera']=mat('madera',lambda n:n.P(n.mix(n.noise(2.0,5,n('Mapping',{0:n('TexCoord').outputs['Object'],3:(4,4,.25)}).outputs[0]),(.11,.045,.016),(.42,.21,.085)),.55,n.bump(n.noise(3,5,n('Mapping',{0:n('TexCoord').outputs['Object'],3:(5,5,.2)}).outputs[0]),.08,.7)))
    M['cuerda']=mat('cuerda',lambda n:n.P((.55,.42,.24),.8,n.bump(n.noise(9,3),.08,.8)))
    c=D.curves.new('punta','CURVE');c.dimensions='2D';c.fill_mode='BOTH';c.extrude=.16;c.bevel_depth=.17;c.bevel_resolution=1
    q=[(0,0),(.75,1.7),(1.85,3.15),(.72,2.80),(.48,3.9),(.42,5.6),(-.42,5.6),(-.48,3.9),(-.72,2.80),(-1.85,3.15),(-.75,1.7)];sp=c.splines.new('POLY');sp.points.add(len(q)-1)
    for a,b in zip(sp.points,q):a.co=(*b,0,1)
    sp.use_cyclic_u=True;c.materials.append(M['hierro']);E=Z['arpon']=nuevo('arpon',obj('arpon',None));o=nuevo('arpon',obj('punta',c));o.rotation_euler=(math.pi/2,0,0);o.parent=E
    def tub(nm,p,r,m,nu=40,nv=32):T=Tubo(nm,nu,nv,M[m]);T.set(p,r);T.o.parent=E;nuevo('arpon',T.o)
    zs=np.linspace(0,1,30)[:,None];tub('asta',V(0,0,4.6)+V(0,0,22)*zs,.56,'madera',120);tub('casq',V(0,0,4.5)+V(0,0,1.3)*zs,lambda u:.66+.05*np.sin(u*3.1),'hierro')
    a=np.linspace(0,2*np.pi*9,400);tub('cuerda',np.stack([.66*np.cos(a),.66*np.sin(a),6.0+a/(2*np.pi)*.20],-1),.11,'cuerda',900,10)
# ---------- corte de la piel
def corte():
    M=Z['M'];d=np.load(os.path.join(AQUI,'datos.npz'));h=d['h'];i0=260;nx,ny=480,300;dx=.04004;H=h[i0:i0+nx,300:300+ny].copy();H-=H.mean();X=(np.arange(nx)-nx/2)*dx;Y=np.arange(ny)*.0382;top=H*1.2+.10*np.sin(X*.55+1)[:,None]-.010*Y[None]**2
    Z['cx'],Z['ctop'],Z['cY']=X,top,Y;XX,YY=np.meshgrid(X,Y,indexing='ij')
    Z['cP']=np.stack([XX,YY,top],-1).reshape(-1,3);Z['cpiel']=nuevo('corte',obj('cpiel',mesh('cpiel',Z['cP'],gridf(nx,ny,False)[:,::-1],M['piel'],cav=d['cav'][i0:i0+nx,300:300+ny].ravel(),mot=d['mot'][i0:i0+nx,300:300+ny].ravel(),rojo=np.zeros(nx*ny))))
    # cara del corte
    nz=330;dep=np.linspace(0,1,nz)**1.15*13;DX,DP=np.meshgrid(X,dep,indexing='ij');r=np.random.default_rng(3)
    on=lambda f,s:np.sin(DX*f+s)+.6*np.sin(DX*f*2.3+s*2)+.35*np.sin(DX*f*4.1+s*3+DP)
    fib=sum(np.sin(DP*(4+k)+on(.5+.13*k,k)*1.3)/(k+1) for k in range(4));y=-.05*fib*sm(.9,1.6,DP)*(1-sm(5,6.3,DP))*.6-.10*(1-sm(0,.16,DP))+.16*(1-sm(0,.10,DP))+.25*sm(5.6,6.5,DP);Z['cF']=np.stack([DX,y,top[:,:1]-DP],-1).reshape(-1,3);Z['cdep']=DP.ravel()
    epi=.95+.22*np.sin(DX*5.2)+.10*np.sin(DX*9.1+1)+.06*np.sin(DX*17)
    def carne(n):
        ca=n.attr('capa').outputs['Fac'];fi=n.attr('fib').outputs['Fac'];g=n.attr('grasa').outputs['Fac'];ve=n.attr('ven').outputs['Fac'];no=n.noise(1.3,5);rj=n.attr('rojo').outputs['Fac']
        ep=n.mix(n.rng(no,.3,.7),(.66,.33,.19),(.50,.20,.12));de=n.mix(n.rng(fi,-1.2,1.2),(.70,.21,.17),(.88,.42,.34));de=n.mix(n.m('MULTIPLY',rj,.7),de,(.62,.03,.03));c=n.mix(ca,ep,de);c=n.mix(g,c,(.62,.20,.10))
        c=n.mix(n.m('MULTIPLY',ve,.92),c,(.52,.80,.05));em=n.mix(ve,(0,0,0),(.30,.62,.02))
        return n.P(c,.30,n.bump(n.noise(6,5),.10,.6),Subsurface_Weight=.45,Subsurface_Radius=(1,.35,.2),Subsurface_Scale=.35,Coat_Weight=.8,Coat_Roughness=.12,Emission_Color=em,Emission_Strength=.75)
    M['carne']=mat('carne',carne);Z['cara']=nuevo('corte',obj('cara',mesh('cara',Z['cF'],gridf(nx,nz,False),M['carne'],capa=sm(-.06,.06,DP-epi).ravel(),fib=fib.ravel(),grasa=sm(5.4,6.2,DP+.25*np.sin(DX*1.3)).ravel(),ven=np.zeros(nx*nz),rojo=np.zeros(nx*nz))))
    M['grasa']=mat('grasa',lambda n:n.P(n.mix(n.rng(n.noise(.9,3),.3,.7),(.86,.56,.14),(.95,.74,.32)),.24,n.bump(n.noise(3,3),.08,.5),Subsurface_Weight=.7,Subsurface_Radius=(1,.6,.2),Subsurface_Scale=.4,Coat_Weight=1.,Coat_Roughness=.08))
    P=[];
    for _ in range(4000):
        p=V(r.uniform(-9,9),0,r.uniform(-12.5,-6.9));rr=r.uniform(.55,.95)
        if all(np.hypot(*(p-q)[[0,2]])>(rr+qr)*.86 for q,qr in P):P.append((p,rr))
    v,f=ellip((1,1,1),28,36)
    for p,rr in P:o=nuevo('corte',obj('grasa',mesh('grasa',v*V(rr,rr*.75,rr*r.uniform(.85,1.05)),f,M['grasa'])));o.location=p+V(0,.25,0)
    M['vaso']=mat('vaso',lambda n:n.P((.52,.012,.012),.18,Subsurface_Weight=.4,Subsurface_Scale=.2,Coat_Weight=1.));M['vena']=mat('vena',lambda n:n.P((.10,.07,.24),.2,Coat_Weight=1.,Subsurface_Weight=.3,Subsurface_Scale=.2))
    u=np.linspace(0,1,60)
    for z0,a,rr,m,sg in((-5.0,.35,.17,'vaso',1),(-5.55,.30,.20,'vena',2),):
        T=Tubo('vaso',160,14,M[m]);T.set(np.stack([-9.5+19*u,-.02+0*u,z0+a*np.sin(u*9+sg)],-1),rr);nuevo('corte',T.o)
    for k in range(7):
        x0=(-7.5,-5.6,-3.6,2.6,4.1,5.9,7.7)[k];T=Tubo('cap',60,8,M['vaso' if k%2 else 'vena']);T.set(np.stack([x0+.5*np.sin(u*3+k),-.03+0*u,-5.1+3.6*u+.15*np.sin(u*11+k)],-1),lambda q:.085*(1-.55*q));nuevo('corte',T.o)
    for x0 in(-6.6,-3.0,6.8):
        T=Tubo('pelo',80,10,M['ppata']);T.set(np.stack([x0+1.9*u+.9*u*u,-.06+.9*np.maximum(u-.5,0),-4.1+7.4*u],-1),lambda q:np.interp(q,[0,.05,.1,.55,1],[.16,.18,.09,.075,.01]));nuevo('corte',T.o)
    for i in range(6):g=nuevo('veneno',obj('ven',mesh('ven',v*.105,f,mat('ven',lambda n:n.P((.6,.9,.08),.05,Emission_Color=(.45,.85,.03),Emission_Strength=1.6)))));Z.setdefault('vd',[]).append(g)
def pon_corte(ten,ven=0.,t=0.,rj=0.,prof=3.):
    X=Z['cx'];P=Z['cP'];g=ten*np.exp(-(np.hypot(P[:,0],P[:,1])/1.0)**2)-.14*np.exp(-(np.hypot(P[:,0],P[:,1])/.28)**2);q=P.copy();q[:,2]+=g;setv(Z['cpiel'].data,q)
    F=Z['cF'];d=Z['cdep'];x=F[:,0];k=ten*np.exp(-(x/(1.0+.25*d))**2)*np.exp(-d/2.6);q=F.copy();q[:,2]+=k-.14*np.exp(-(x/.28)**2)*np.exp(-d/.3);q[:,1]+=.16*np.exp(-(x/.26)**2)*(d<prof);setv(Z['cara'].data,q)
    an=np.arctan2(d-prof,x);rr=np.hypot(x,(d-prof)*1.15);lim=ven*(1+.07*np.sin(an*3+t*1.3+1)+.06*np.sin(an*5-t)+.035*np.sin(an*11-t*2)+.02*np.sin(an*23+1));v=1-sm(lim*.55,lim*1.05+.01,rr)**.8 if ven>0 else 0*x
    Z['cara'].data.attributes['ven'].data.foreach_set('value',np.asarray(v,'f4'));Z['cara'].data.attributes['rojo'].data.foreach_set('value',(rj*np.exp(-(x/2.4)**2)*np.exp(-(np.maximum(d-prof,0)/2.)**2)).astype('f4'));Z['cpiel'].data.attributes['rojo'].data.foreach_set('value',(rj*np.exp(-(np.hypot(P[:,0],P[:,1])/2.6)**2)).astype('f4'))
    return float(np.interp(0,X,Z['ctop'][:,0]))+ten
# ---------- chancla
def chancla():
    M=Z['M'];M['suela']=mat('suela',lambda n:n.P((.02,.30,.34),.55,n.bump(n.noise(1.5,2),.1,.5)));M['tira']=mat('tira',lambda n:n.P((.90,.42,.03),.35,Coat_Weight=.4))
    a=np.linspace(0,2*np.pi,48,endpoint=False);x=12*np.cos(a);w=4.2+.9*np.cos(a)-1.0*np.exp(-((x+1.5)/3.5)**2);c=D.curves.new('suela','CURVE');c.dimensions='2D';c.fill_mode='BOTH';c.extrude=.7;c.bevel_depth=.25;sp=c.splines.new('POLY');sp.points.add(47)
    for p,xx,yy in zip(sp.points,x,w*np.sin(a)):p.co=(xx,yy,0,1)
    sp.use_cyclic_u=True;c.materials.append(M['suela']);E=Z['chan']=nuevo('chancla',obj('chancla',None));o=nuevo('chancla',obj('suela',c));o.parent=E;u=np.linspace(0,1,30)
    for s in(1,-1):T=Tubo('tira',60,14,M['tira']);T.set(np.stack([7.5-9.5*u,s*4.4*np.sin(u*1.57)**.8,.9+3.4*np.sin(u*np.pi)**.8],-1),lambda q:.50+.35*np.sin(q*3.1),V(0,0,1),.45);T.o.parent=E;nuevo('chancla',T.o)
# ================= PLANOS: f(lt) =================
def tiron(t,TR,t0,cam=None):
    """la abeja tira hasta romperse en TR. Compartido por s1 y s7"""
    e=TR/2.12;q=max(0,t-TR);roto=t>=TR;tir=sm(t0,TR,t)*(1+.05*wob(t,3.1));luch=sm(0,.15,t+.2)*(1-.55*sm(TR-.22,TR,t))*(0 if roto else 1)
    T=V(5.9,0,4.75)+V(1.6,0,8.9)*tir+luch*V(.17*wob(t,4.3),.24*wob(t,3.7,2),.17*wob(t,5.1,4));pit=.34+.62*tir+luch*.060*wob(t,4.7,1);rol=luch*.10*wob(t,3.3,3);yaw=luch*.09*wob(t,2.9,5)
    if roto:T=V(7.5,0,13.65)+V(7.5*q+4*q*q,-1.5*q,15*q+8*q*q);pit=.96+.3*q;rol=.8*q;yaw=-.3*q
    Rm=rotZ(yaw)@rotY(pit)@rotX(rol);ten=.75*tir*(1+.10*wob(t,5,1)) if not roto else .75*math.exp(-q*9)*math.cos(q*42);z0=dedo(t,ten,.25+.75*sm(0,TR+.9,t))
    inc=nrm(V(.16+.10*tir,0,1)) if not roto else nrm(V(.16+.22*math.exp(-q*6)*math.cos(q*30),.06*math.sin(q*22)*math.exp(-q*4),1));sac,ax,ay=saco(t,V(0,0,z0),inc,.38 if roto else .16);loc=lambda p:T+Rm@np.asarray(p,float)
    if not roto:sep=nrm(V(.10+.50*tir,0,1));E=sac+sep*(.12+.25*tir+3.0*sm(t0+.3*e,TR,t)**1.15)+luch*V(.06*wob(t,4.1),.10*wob(t,3.7,2),0);te=-sep
    else:kk=math.exp(-q*8);E=loc((-7.5-1.4*kk*math.cos(q*16),.25*math.sin(q*18),-1.9+2.36*kk));te=nrm(Rm@V(-.75,0,-.65))
    if not roto:tripa_tensa(t,sac,inc,E,te,sm(TR-.57,TR,t))
    else:tripa_saco(t,q,sac,inc,ax,ay);tripa_cola(t,q,E,te)
    hilos(t,TR,sac,inc,ax,ay,E,te);gotas(q,sac);ts=lambda i,s:sm(x:=t0+(TR-t0)*[.16,.45,.68][i]+.14*(s>0),x+.16,t)
    bicho(Z,t,T,Rm,E,te,1 if roto else .25+.75*sm(.25,.6,abs(math.sin(t*2.6+.9))),(5.9,ts),luch,1-.10*tir*(not roto));return q,tir,luch,sac,E,T
BEE=('ab1','cola');FUERA=('dedo','bk','saco','agu')
S1T=2.70
def s1(t):
    ver(*BEE,*FUERA,'gotas');humor('tarde');q,tir,lu,sac,E,T=tiron(t,S1T,.75);k1=sm(.7,S1T,t);k2=sm(S1T+.02,S1T+.60,t);to=mezcla(mezcla((4.5,0,4.3),(4.4,0,7.7),k1),(.35,0,2.15),k2);hg=(25.5+5.5*k1)*(1-k2)+10.5*k2
    f=mezcla((4,-1.4,4.6),(E+sac)*.5 if q==0 else sac,sm(.9,2.,t));camara(to,hg,.40-.05*t,.20+.03*k1+.04*k2,f,1+.3*k2,.22*math.exp(-q*9) if q>0 else .035*lu,t)
def muerta(t):
    f=min(1,t/.30);z=Z['suelo'](3.,-1.5)[2]+2.25;q=max(0,t-.30);bo=.9*abs(math.sin(q*9))*math.exp(-q*7);T=V(3.2,-1.5,z+15*(1-f*f)+bo);Rm=rotZ(-.25+.5*(1-f))@rotY(-.05+.5*(1-f)+.10*math.sin(q*16)*math.exp(-q*6))@rotX(math.pi*(.95-.25*(1-f)))
    dedo(t,0,.0,0,0);loc=lambda p:T+Rm@np.asarray(p,float);E=loc((-8.5,0,.1+.6*math.exp(-q*7)*math.sin(q*18)));te=nrm(Rm@V(-1,0,.12));_=bicho(Z,t,T,Rm,E,te,0,'muerta',0 if t>.3 else .6,1,-.10,1.05);tripa_cola(t,.25+q,E,te,V(-.3,-.3,-.25) if t>.3 else V(0,0,.6),1.7)
    for (a1,a2,_,an,sl) in Z['hilos']:U=np.linspace(0,1,24)[:,None];o=V(0,math.cos(an),math.sin(an)*.5);a2.set(E+o*.2+(te*.8+o*.4)*.8*U+V(0,0,-.2)*U*U,.045)
    return T,Rm,loc,q
def s2(t):
    ver('dedo','bk',*BEE);humor('noche');T,Rm,loc,q=muerta(t);camara((2.2,-1.2,3.0),29-4.5*sm(.1,.9,t),.30,.30,(1.5,-2.5,1.6),1.1,.35*math.exp(-q*9)*(t>.3),t)
def s3(t):
    ver('dedo','bk',*BEE);humor('noche');T,Rm,loc,q=muerta(t+.89);e=loc((3.1,1.3,-.35));camara(e+V(.15,0,-.1),7.2-2.6*sm(0,.5,t),.62+.05*t,.16,e+V(.1,-.35,0),.55)
def s4(t):
    ver('aguja');humor('ambar');g=-.30+.22*t;pon_aguja(V(0,0,0),20,t,np.clip((t-.50)*9.5,0,NG),giro=g,bom=.25);k=sm(0,1.5,t);camara(mezcla((0,0,5.0),(0,0,5.9),k),mezcla(13.5,19.5,sm(.35,1.3,t)),.15,.10,(0,-.6,6),.75)
def s5(t):
    ver('aguja','arpon');humor('mar');pon_aguja(V(-3.4,0,-2.),20,t,NG,giro=.12,inc=nrm(V(.05,0,1)),bom=.1);f=min(1,t/.22);q=max(0,t-.22);E=Z['arpon'];E.location=(3.35,0,-2.0+30*(1-f)**1.5+.5*math.sin(q*30)*math.exp(-q*9));E.rotation_euler=(0,-.05+.03*math.sin(q*24)*math.exp(-q*6),-.35+.5*t);E.scale=(1.35,)*3
    camara((.1,0,4.6),26.5-1.5*t,.10-.10*t,.06,(0,-.6,4),.7,.5*math.exp(-q*8)*(t>.22),t)
AGL=4.3
def s6(t):
    ver('corte','aguja','ab1');humor('tarde');d=mezcla(-1.3,3.0,sm(.04,.32,t));tp=max(0,math.sin((t-1.25)*8.5)) if t>1.25 else 0;ten=-.35*math.exp(-((t-.24)/.10)**2)+.95*tp;z0=pon_corte(ten,0,t,.55*sm(.3,1.2,t));tz=-d+(z0-ten)*1+.80*tp
    inc=nrm(V(.04+.05*tp,0,1));P=V(0,-.16,tz);pon_aguja(P,AGL,t,NG if d>0 else 2,inc=inc,bom=.5,tension=tp);top=P+inc*AGL*.97;T=top+V(3.5,0,7.0+.7*tp)+V(.1*wob(t,5),.1*wob(t,4),.1*wob(t,6));pit=.90+.08*tp;sep=nrm(V(.25,0,1));bicho(Z,t,T,rotY(pit)@rotX(.05*wob(t,4)),top+sep*.02,-sep,.7 if t>1.2 else .25,'aire',1.)
    k=sm(.1,.9,t);camara(mezcla((.7,0,2.6),(.35,0,.5),k),mezcla(17.5,13.8,k),.10,.13,(0,-.4,-1),.45,.35*math.exp(-((t-.30)/.10)**2)+.06*tp,t)
S7T=2.0
def s7(t):
    ver(*BEE,*FUERA,'gotas');humor('rojo');q,tir,lu,sac,E,T=tiron(t,S7T,.05);k=sm(0,S7T,t);to=mezcla((1.6,0,2.9),(2.0,0,5.1),k);to=mezcla(to,(.4,0,2.9),sm(S7T,S7T+.4,t))
    camara(to,mezcla(12.5,15.5,k)-2.5*sm(S7T,S7T+.4,t),-.42+.10*t,.13,sac if q>0 else (sac+E)*.5+V(0,-.3,0),.95,.30*math.exp(-q*8) if q>0 else .05*lu+.06*k,t)
def clavado(t,hin,q=3.,amp=.38,rj=1.):
    z0=dedo(t,0,hin,1,rj);inc=nrm(V(.16+.02*wob(t,2.3),.03*wob(t,1.9,2),1));sac,ax,ay=saco(t,V(0,0,z0),inc,amp);tripa_saco(t,q,sac,inc,ax,ay);hilos(t+50,0,sac,inc,ax,ay,sac+V(0,0,50),V(0,0,-1));return sac,inc,z0
def s8(t):
    ver(*BEE,*FUERA);humor('dia');sac,inc,z0=clavado(t,1.0,.3+t);k=t/1.35;T=mezcla((6.5,5,9.5),(37,31,7.5),k**1.1)+V(.5*wob(t,2),.5*wob(t,2.4,1),.5*wob(t,2.1,2));Rm=rotZ(.45)@rotY(.45)@rotX(.15*wob(t,2));loc,E,te=bicho(Z,t,T,Rm);tripa_cola(t,.6+t,E,te)
    for a1,a2,_,an,sl in Z['hilos']:a2.set(E+np.linspace(0,1,24)[:,None]*(te*.9+V(0,math.cos(an)*.4,-.3)),.045)
    camara(mezcla((3.3,1,4.6),(2.4,.6,4.0),k),16.5,-.85+.06*t,.10,sac-inc*.6,.6)
def s9(t):
    ver('dedo','bk','saco','agu');humor('noche');sac,inc,z0=clavado(t,1.1);camara(V(0,0,z0+1.75),11-3.2*sm(0,1.7,t),-.35+.40*t,.16,sac-inc*.9+V(0,-.5,0),.8,.05*latido(t,1)[1],t)
def s10(t):
    ver('dedo','bk','saco','agu');humor('verde');sac,inc,z0=clavado(t,1.1,amp=.34);k=sm(0,1.5,t);camara(mezcla(sac+V(-.2,0,.35),V(.12,0,z0+1.75),k),5.6-.5*t,.55-.28*t,.14,sac-inc*.9+V(.2,-.55,0),.55,.03*latido(t,1)[1],t)
def s11(t):
    ver('corte','aguja','saco','veneno');humor('verde');la,con=latido(t,1);z0=pon_corte(.10*con,.35+2.55*sm(0,1.75,t)+.15*con,t,.9);inc=nrm(V(.05,0,1));P=V(0,-.16,z0-3.0);pon_aguja(P,AGL,t,NG,inc=inc,bom=1.);top=P+inc*AGL*.95;sac,ax,ay=saco(t,top-inc*.95,inc,.34);tripa_saco(t,3.,sac,inc,ax,ay);hilos(t+50,0,sac,inc,ax,ay,sac+V(0,0,50),V(0,0,-1))
    for i,o in enumerate(Z['vd']):u=(t*1.25+i/6)%1;o.location=P+inc*AGL*(.86*(1-u))+V(0,-.20,0);o.scale=(.85,.7,1.35)
    camara(mezcla((.1,0,.4),(.1,0,-.6),sm(0,1.7,t)),15.5-1.6*sm(0,1.7,t),-.10+.06*t,.12,(0,-.3,-1),.45,.05*con,t)
def s12(t):
    ver('dedo','bk',*BEE);humor('dia');dedo(t,0,0,0,0);k=t/1.4;T=mezcla((5,2,12),(20,24,22),k**1.25)+V(.5*wob(t,2),.5*wob(t,2.4,1),.6*wob(t,2.1,2));Rm=rotZ(.75+.2*wob(t,1.2))@rotY(.38)@rotX(.20*wob(t,1.7));loc,E,te=bicho(Z,t,T,Rm);tripa_cola(t,.6+t,E,te)
    for a1,a2,_,an,sl in Z['hilos']:a2.set(E+np.linspace(0,1,24)[:,None]*(te*.9+V(0,math.cos(an)*.4,-.3)),.045)
    camara(mezcla((3.5,2,10.5),(10,8,13),k),25+5*k,-.50,.12,T,.8)
def s13(t):
    ver('dedo','bk','saco','agu');humor('rojo');la,con=latido(t,1);sac,inc,z0=clavado(t,1.0+1.15*sm(0,1.4,t)+.06*con,amp=.36,rj=1.15);camara((.1,0,z0+.9),19-6.5*sm(0,1.35,t),.30-.18*t,.52,sac-inc*.9,.7,.07*con,t)
def s14(t):
    N_=(NF-INI[13])/FPS;ver('dedo','bk','saco','agu',*BEE,'ab2','ab3','chancla');humor('tarde');r=max(0,N_-t);k=sm(0,1.1,r);far=min(1,r/1.1)**1.3
    off=V(-3.5*far+2.2*far*math.sin(t*3.1),5*far+1.5*far*math.cos(t*2.7),9.5*far+1.0*far*math.sin(t*4.3));tt=-r;lu=1.
    T=V(5.9,0,4.75)+V(.17*wob(tt,4.3),.24*wob(tt,3.7,2),.17*wob(tt,5.1,4))*sm(0,.15,tt+.2)+off;pit=.34+.06*wob(tt,4.7,1)*(r<.05)+.10*far;Rm=rotZ(.25*far*math.sin(t*2.2))@rotY(pit)@rotX(.25*far*math.sin(t*3.3));z0=dedo(t,0,.25*(1-sm(0,.35,r)),1-sm(0,.2,r),1-sm(0,.35,r));inc=nrm(V(.16,0,1));sac,ax,ay=saco(tt,V(0,0,Z['suelo'](0,0)[2]+.42*.25)+off,inc,.16);sep=nrm(V(.10,0,1));E=sac+sep*.12;tripa_tensa(tt,sac,inc,E,-sep,0);hilos(tt,50,sac,inc,ax,ay,E,-sep)
    bicho(Z,tt,T,Rm,E,-sep,max(sm(0,.5,r),.9*(r>.1)+.25*(r<=.1)),(5.9,lambda i,s:sm(.10,.45,r)),1.)
    hu=sm(1.0,2.0,t)
    for j,B in enumerate(Z['bs'][1:]):
        w=t*(2.7+.5*j)+j*2.9+.6;P=V(5+9.5*math.cos(w)*(1+hu),24+7*math.sin(w)+6*j,17+j*7+2.5*math.sin(w*1.7+j)+15*hu*(1+.4*j));v=V(-math.sin(w),.63*math.cos(w),0);bicho(B,t+j*3,P,rotZ(math.atan2(v[1],v[0]))@rotY(.25+.1*math.sin(w*2))@rotX(.3))
    F=S.frame_current;o=Z['chan'];o.animation_data_clear()
    for dt in(-.5,0,.5):
        x=t+dt*.6/FPS;u=float(np.interp(x,[.78,.93,1.20,1.32,1.45,1.58,1.86,2.0],[0,.40,.60,1,1,.60,.40,0]));o.location=mezcla((52,17,20),(-44,14,15),u)+V(0,0,-5*math.sin(u*math.pi)+2);o.rotation_euler=(1.30,-.95*(u-.5)*2+.25,-.25+.25*math.sin(x*9));o.keyframe_insert('location',frame=F+dt);o.keyframe_insert('rotation_euler',frame=F+dt)
    o.scale=(1.05,)*3;camara(mezcla((4.5,0,4.3),(4.5,2,9.5),k),25.5+11*k,.40,.20,mezcla((4,-1.4,4.6),T,min(1,far*1.5)),1-.4*k)
def fotograma(i,ruta):
    k=max(j for j in range(len(C)) if INI[j]<=i);S.frame_set(i);globals()[C[k][1]]((i-INI[k])/FPS);S.render.filepath=ruta;t=time.time();bpy.ops.render.render(write_still=True);return time.time()-t
