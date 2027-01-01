# La abeja en 3D. 1 unidad = 1 mm. Solo necesita Blender (numpy incluido). Lee datos.npz, ala1.png, ala2.png
import bpy,math,os,sys,json,time,numpy as np
from mathutils import Vector,Matrix
AQUI=os.path.dirname(os.path.abspath(__file__));D=bpy.data
V=lambda *a:np.array(a,float)
def sm(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def nrm(v):return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
def rotY(a):c,s=math.cos(a),math.sin(a);return np.array([[c,0,-s],[0,1,0],[s,0,c]])   # a>0: cabeza arriba
def rotX(a):c,s=math.cos(a),math.sin(a);return np.array([[1,0,0],[0,c,-s],[0,s,c]])
def rotZ(a):c,s=math.cos(a),math.sin(a);return np.array([[c,-s,0],[s,c,0],[0,0,1]])
def wob(t,f,s=0):return math.sin(t*f*6.283+s)*.6+math.sin(t*f*1.73*6.283+s*2.1+1)*.4
# ---------- nodos
def mat(name,fn):
    m=D.materials.new(name);m.use_nodes=True;t=m.node_tree;t.nodes.clear();n=N(t);sh=fn(n);o=t.nodes.new('ShaderNodeOutputMaterial');t.links.new(sh,o.inputs[0]);return m
class N:
    def __init__(s,t):s.t=t
    def put(s,i,v):
        if isinstance(v,bpy.types.NodeSocket):s.t.links.new(v,i)
        elif i.type=='RGBA':i.default_value=(*v[:3],1) if not np.isscalar(v) else (v,v,v,1)
        else:i.default_value=v
    def __call__(s,ty,ins={},**kw):
        n=s.t.nodes.new('ShaderNode'+ty)
        for k,v in kw.items():setattr(n,k,v)
        for k,v in ins.items():s.put(n.inputs[k],v)
        return n
    def m(s,op,a,b=0,c=None):
        n=s('Math',{0:a,1:b},operation=op)
        if c is not None:s.put(n.inputs[2],c)
        return n.outputs[0]
    def mix(s,f,a,b,blend='MIX'):
        n=s.t.nodes.new('ShaderNodeMix');n.data_type='RGBA';n.blend_type=blend
        for i,v in ((n.inputs[0],f),(n.inputs[6],a),(n.inputs[7],b)):s.put(i,v)
        return n.outputs[2]
    def rng(s,v,a,b,c=0,d=1):return s('MapRange',{0:v,1:a,2:b,3:c,4:d}).outputs[0]
    def attr(s,k):return s('Attribute',attribute_name=k)
    def noise(s,sc,det=3,vec=None):return s('TexNoise',{'Vector':vec or s('TexCoord').outputs['Object'],'Scale':sc,'Detail':det}).outputs[0]
    def bump(s,h,d,st=1):return s('Bump',{'Height':h,'Distance':d,'Strength':st}).outputs[0]
    def P(s,col,rough=.5,nor=None,**k):
        i={'Base Color':col,'Roughness':rough};i.update({a.replace('_',' '):b for a,b in k.items()})
        if nor is not None:i['Normal']=nor
        return s('BsdfPrincipled',i).outputs[0]
# ---------- geometria
def obj(name,data):o=D.objects.new(name,data);bpy.context.scene.collection.objects.link(o);return o
def mesh(name,v,f,mt=None,**attr):
    v=np.asarray(v,'f4');f=np.asarray(f,'i4');k=f.shape[1];assert np.isfinite(v).all(),name
    m=D.meshes.new(name);m.vertices.add(len(v));m.vertices.foreach_set('co',v.ravel());m.loops.add(f.size);m.loops.foreach_set('vertex_index',f.ravel())
    m.polygons.add(len(f));m.polygons.foreach_set('loop_start',np.arange(len(f))*k);m.polygons.foreach_set('use_smooth',np.ones(len(f),bool));m.update(calc_edges=True)
    for a,w in attr.items():
        w=np.asarray(w,'f4')
        if w.ndim==1:m.attributes.new(a,'FLOAT','POINT').data.foreach_set('value',w)
        else:m.attributes.new(a,'FLOAT_COLOR','POINT').data.foreach_set('color',np.c_[w,np.ones(len(w))].astype('f4').ravel())
    if mt:m.materials.append(mt)
    return m
def setv(me,v):
    v=np.asarray(v,'f4');assert np.isfinite(v).all(),me.name
    me.vertices.foreach_set('co',v.ravel());me.update()
def gridf(nu,nv,wrap=True):
    i=np.arange(nu*nv).reshape(nu,nv)
    if wrap:j=np.roll(i,-1,1);return np.stack([i[:-1],j[:-1],j[1:],i[1:]],-1).reshape(-1,4)
    return np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4)
def ellip(r,nu=40,nv=64):
    u=np.linspace(.002,np.pi-.002,nu);a=np.arange(nv)/nv*2*np.pi;U,A=np.meshgrid(u,a,indexing='ij')
    return np.stack([np.cos(U)*r[0],np.sin(U)*np.cos(A)*r[1],np.sin(U)*np.sin(A)*r[2]],-1).reshape(-1,3),gridf(nu,nv)
NP=6
def hairs(name,n,mt,rad,tip=.15):
    c=D.hair_curves.new(name);c.add_curves([NP]*n);c.materials.append(mt)
    w=np.repeat(np.broadcast_to(rad,(n,))[:,None],NP,1)*np.linspace(1,tip,NP)
    if 'radius' not in c.attributes:c.attributes.new('radius','FLOAT','POINT')
    c.attributes['radius'].data.foreach_set('value',w.astype('f4').ravel());return obj(name,c)
def setc(o,P):
    c=o.data;P=np.asarray(P,'f4');assert np.isfinite(P).all(),o.name
    c.attributes['position'].data.foreach_set('vector',P.ravel());c.update_tag()
def strand(root,d,L,bend):
    """root,d,bend (n,3) L (n,) -> (n,NP,3)"""
    s=np.linspace(0,1,NP)[None,:,None];L=np.asarray(L)[:,None,None]
    return root[:,None]+L*(d[:,None]*s+bend[:,None]*s*s)
class Tubo:
    """tubo que sigue una polilinea, con pelos opcionales"""
    def __init__(s,name,nu,nv,mt,hair=None,seed=0,**attr):
        s.nu,s.nv=nu,nv;s.a=np.arange(nv)/nv*2*np.pi;s.o=obj(name,mesh(name,np.zeros((nu*nv,3)),gridf(nu,nv),mt,**attr));s.h=None
        if hair:
            r=np.random.default_rng(seed);n=hair['n'];s.hu=hair['u'](r,n);s.ha=r.uniform(0,2*np.pi,n);s.hl=hair['L'](r,s.hu);s.ht=hair.get('tilt',.9)+r.normal(0,.22,n);s.hs=r.normal(0,.25,n);s.h=hairs(name+'_pelo',n,hair['m'],hair['r'])
    def set(s,path,rad,side=None,flat=1.0):
        path=np.asarray(path,float);d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(path,axis=0),axis=1))];d/=max(d[-1],1e-9);u=np.linspace(0,1,s.nu)
        C=np.stack([np.interp(u,d,path[:,k]) for k in range(3)],-1)
        for _ in range(3):C[1:-1]=(C[:-2]+2*C[1:-1]+C[2:])/4
        T=nrm(np.gradient(C,axis=0));S=np.asarray(side if side is not None else (0.13,1,.07),float)
        S=nrm(S[None]-(T@S)[:,None]*T);B=np.cross(T,S)
        r=rad(u) if callable(rad) else np.broadcast_to(rad,u.shape);ca,sa=np.cos(s.a),np.sin(s.a)
        v=C[:,None]+r[:,None,None]*(S[:,None]*ca[None,:,None]+B[:,None]*sa[None,:,None]*flat);setv(s.o.data,v.reshape(-1,3));s.C,s.T,s.r=C,T,r
        if s.h:
            I=lambda q:np.stack([np.interp(s.hu,u,q[:,k]) for k in range(3)],-1)
            c,t,sd,b=I(C),nrm(I(T)),I(S),I(B);rr=np.interp(s.hu,u,r);n=nrm(sd*np.cos(s.ha)[:,None]+b*np.sin(s.ha)[:,None]*flat)
            tg=np.cross(t,n);dr=nrm(n+t*s.ht[:,None]+tg*s.hs[:,None]);setc(s.h,strand(c+n*rr[:,None]*.97,dr,s.hl,t*.35-n*.12))
    def vis(s,v):
        for o in (s.o,s.h):
            if o:o.hide_render=not v
def bez(P0,P1,P2,P3,n=60):
    t=np.linspace(0,1,n)[:,None];return (1-t)**3*P0+3*(1-t)**2*t*P1+3*(1-t)*t*t*P2+t**3*P3
# ================= ESCENA =================
def montar(W=1080,H=1920,spp=96,gpu=True):
    global S,Z
    bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;r=S.render;r.engine='CYCLES';c=S.cycles
    info={'dispositivo':'CPU','gpus':[]}
    if gpu:
        p=bpy.context.preferences.addons['cycles'].preferences
        for ty in ('OPTIX','CUDA'):
            try:p.compute_device_type=ty;p.get_devices()
            except Exception as e:info['error_'+ty]=str(e);continue
            g=[d for d in p.devices if d.type==ty]
            if g:
                for d in p.devices:d.use=d.type==ty
                c.device='GPU';info.update(dispositivo=ty,gpus=[d.name for d in g]);break
    r.resolution_x,r.resolution_y,r.resolution_percentage,r.fps=W,H,100,30;c.samples=spp;c.use_adaptive_sampling=True;c.adaptive_threshold=.03
    c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.denoising_input_passes='RGB_ALBEDO_NORMAL'
    try:c.denoising_use_gpu=info['dispositivo']!='CPU'
    except Exception:pass
    c.max_bounces=6;c.diffuse_bounces=2;c.glossy_bounces=3;c.transmission_bounces=6;c.transparent_max_bounces=14;c.sample_clamp_indirect=6;c.caustics_reflective=c.caustics_refractive=False
    r.use_persistent_data=True;r.use_motion_blur=True;r.motion_blur_shutter=.55
    try:S.cycles_curves.shape='RIBBONS'
    except Exception:pass
    S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=.15
    r.image_settings.file_format='JPEG';r.image_settings.quality=96
    Z={}
    materiales();piel();abeja();visceras();luces();camara();return info
def materiales():
    M=Z['M']={}
    def skin(n):
        cav=n.attr('cav').outputs['Fac'];mo=n.attr('mot').outputs['Fac'];red=n.attr('rojo').outputs['Fac']
        col=n.mix(n.rng(mo,.15,.85),(.42,.185,.085),(.60,.315,.165));col=n.mix(n.m('MULTIPLY',cav,.62),col,(.17,.055,.025));col=n.mix(n.m('MULTIPLY',red,.80),col,(.62,.085,.050))
        no=n.noise(22,5);b=n.bump(n.m('ADD',n.m('MULTIPLY',no,.7),n.m('MULTIPLY',n.noise(70,2),.3)),.020,.6)
        return n.P(col,n.rng(no,.3,.7,.38,.58),b,Subsurface_Weight=.55,Subsurface_Radius=(1.0,.36,.16),Subsurface_Scale=.55,Coat_Weight=.12,Coat_Roughness=.35)
    M['piel']=mat('piel',skin)
    def hair(a,b,tr=.35,ro=.35):
        def f(n):
            k=n('HairInfo');c=n.mix(k.outputs['Random'],a,b);c=n.mix(n.rng(k.outputs['Intercept'],0,.5,.55,0),c,tuple(x*.35 for x in a))
            p=n.P(c,ro,Specular_IOR_Level=.5);t=n('BsdfTranslucent',{0:c}).outputs[0];return n('MixShader',{0:tr,1:p,2:t}).outputs[0]
        return f
    M['vello']=mat('vello',hair((.05,.022,.010),(.13,.065,.03),.2));M['torax']=mat('torax',hair((.50,.27,.075),(.86,.60,.26),.45));M['cabeza']=mat('cabeza',hair((.30,.17,.06),(.66,.45,.20),.4))
    M['corto']=mat('corto',hair((.42,.25,.09),(.85,.66,.36),.4));M['pata']=mat('patap',hair((.10,.05,.02),(.40,.24,.09),.3))
    def abd(n):
        b=n.attr('banda').outputs['Fac'];no=n.noise(5,4);k=n.rng(n.m('ADD',b,n.m('MULTIPLY',n.m('SUBTRACT',no,.5),.35)),.42,.58)
        am=n.mix(n.rng(no,.3,.7),(.62,.235,.020),(.80,.38,.045));col=n.mix(k,am,(.020,.009,.005))
        return n.P(col,n.rng(no,.3,.7,.22,.38),n.bump(n.noise(26,3),.012,.5),Subsurface_Weight=.12,Subsurface_Radius=(1,.45,.1),Subsurface_Scale=.3,Coat_Weight=.5,Coat_Roughness=.15)
    M['abd']=mat('abd',abd)
    M['cutic']=mat('cutic',lambda n:n.P((.018,.010,.007),.33,n.bump(n.noise(14,4),.03,.5),Coat_Weight=.4,Coat_Roughness=.2))
    M['ppata']=mat('ppata',lambda n:n.P(n.mix(n.rng(n.noise(1.2,2),.35,.65),(.030,.013,.006),(.13,.050,.014)),.3,n.bump(n.noise(18,3),.015,.5),Coat_Weight=.4))
    def ojo(n):
        v=n('TexVoronoi',{'Vector':n('TexCoord').outputs['Object'],'Scale':13.0,'Randomness':.25}).outputs[0]
        return n.P((.010,.006,.006),.16,n.bump(n.m('SUBTRACT',1,v),.02,.55),Coat_Weight=1.0,Coat_Roughness=.05)
    M['ojo']=mat('ojo',ojo)
    def ala(f):
        def g(n):
            i=D.images.load(os.path.join(AQUI,f));i.colorspace_settings.name='Non-Color';tx=n('TexImage',{0:n('UVMap').outputs[0]});tx.image=i;tx.extension='CLIP';sp=n('SeparateColor',{0:tx.outputs[0]});vn,al=sp.outputs[0],sp.outputs[1]
            fr=n('LayerWeight',{0:.35}).outputs['Facing'];wr=n.noise(1.6,3);bp=n.bump(wr,.15,.5)
            gl=n.P((.62,.56,.46),.12,bp,Thin_Film_Thickness=n.rng(wr,.3,.7,260,520),Thin_Film_IOR=1.5,Coat_Weight=.6,Coat_Roughness=.06)
            mem=n('MixShader',{0:n.m('ADD',.07,n.m('MULTIPLY',fr,.26)),1:n('BsdfTransparent',{0:(.97,.94,.88)}).outputs[0],2:gl}).outputs[0]
            ve=n.P((.10,.045,.016),.4);s=n('MixShader',{0:n.m('MULTIPLY',vn,.95),1:mem,2:ve}).outputs[0]
            return n('MixShader',{0:al,1:n('BsdfTransparent',{0:(1,1,1)}).outputs[0],2:s}).outputs[0]
        return g
    M['ala1']=mat('ala1',ala('ala1.png'));M['ala2']=mat('ala2',ala('ala2.png'))
    def carne(a,b,sc=.35):
        return lambda n:n.P(n.mix(n.rng(n.noise(3.2,4),.35,.68),a,b),.22,n.bump(n.noise(7,3),.06,.7),Subsurface_Weight=.75,Subsurface_Radius=(1,.35,.2),Subsurface_Scale=sc,Coat_Weight=1.0,Coat_Roughness=.05)
    M['tripa']=mat('tripa',carne((.62,.10,.07),(.86,.42,.30)));M['hilo']=mat('hilo',carne((.88,.74,.58),(.95,.85,.70),.2))
    M['saco']=mat('saco',lambda n:n.P(n.mix(n.rng(n.noise(2.4,4),.38,.66),(.84,.55,.14),(.70,.25,.06)),.14,n.bump(n.noise(5,3),.05,.5),Subsurface_Weight=.9,Subsurface_Radius=(1,.75,.3),Subsurface_Scale=.5,Coat_Weight=1.0,Coat_Roughness=.03))
    M['aguijon']=mat('aguijon',lambda n:n.P(n.mix(n.rng(n.noise(3,2),.3,.7),(.16,.05,.012),(.34,.13,.03)),.2,Coat_Weight=.8,Subsurface_Weight=.2,Subsurface_Scale=.1))
    M['gota']=mat('gota',lambda n:n.P((.92,.66,.42),.05,Transmission_Weight=.7,IOR=1.35,Coat_Weight=1.))
# ---------- dedo
def piel():
    d=np.load(os.path.join(AQUI,'datos.npz'));x,a,h,R=d['x'],d['a'],d['h'],float(d['R']);X,A=np.meshgrid(x,a,indexing='ij')
    # el dedo se afina un poco hacia la punta (+x)
    Rx=R*(1-.0035*(X+15));r=Rx+h;n=np.stack([0*X,np.sin(A),np.cos(A)],-1);P=np.stack([X,np.sin(A)*r,np.cos(A)*r-R],-1)
    nx,na=X.shape;dist=np.hypot(X,A*R);Z['P0']=P.reshape(-1,3);Z['n0']=n.reshape(-1,3);Z['dist']=dist.ravel();Z['X']=X
    Z['piel']=obj('piel',mesh('piel',Z['P0'],gridf(nx,na,False)[:,::-1],Z['M']['piel'],cav=d['cav'].ravel(),mot=d['mot'].ravel(),rojo=np.zeros(nx*na)))
    Z['mot']=d['mot'].ravel().astype(float)
    def suelo(px,py):
        """punto de la piel bajo (x,y)"""
        ang=math.asin(np.clip(py/R,-1,1));i=np.searchsorted(x,px);j=np.searchsorted(a,ang);return Z['P0'].reshape(nx,na,3)[min(i,nx-1),min(j,na-1)].copy()
    Z['suelo']=suelo;rs=np.random.default_rng(8);g=d['poros'].astype(float);g=g[rs.random(len(g))<.40];q=np.hypot(g[:,0],g[:,1]);g=g[(q>1.5)&(abs(g[:,1]/R)<1.75)]
    i=np.clip(np.searchsorted(x,g[:,0]),0,nx-1);j=np.clip(np.searchsorted(a,g[:,1]/R),0,na-1);ro=P[i,j];nn=n[i,j];m=len(g)
    along=V(1,0,0)[None]+np.stack([0*q[:m] if False else np.zeros(m),np.cos(g[:,1]/R),-np.sin(g[:,1]/R)],-1)*rs.normal(.25,.35,m)[:,None]
    along=nrm(along);L=rs.uniform(1.6,4.2,m);e=rs.uniform(.55,1.0,m)[:,None]
    Z['velloP']=strand(ro-nn*.06,nrm(nn*e+along*.55),L,along*.35-nn*.30);Z['vello']=hairs('vello',m,Z['M']['vello'],rs.uniform(.016,.030,m));setc(Z['vello'],Z['velloP'])
# ---------- abeja
def perfil(u):
    """radio del abdomen y banda de color; u=0 cintura, 1 punta"""
    env=np.interp(u,[0,.03,.09,.2,.36,.52,.68,.82,.92,.975,1],[.30,.62,1.30,1.86,2.10,2.08,1.86,1.42,.92,.50,.30])
    e=np.array([0,.14,.33,.51,.68,.83,1.0]);k=np.clip(np.searchsorted(e,u,side='right')-1,0,5);f=(u-e[k])/(e[k+1]-e[k])
    lip=.030*f**2-.045*np.exp(-f/.07)*(k>0);return env*(1+lip),np.where(f<.02,1,sm(.40,.62,f)),f,k
def abeja():
    M=Z['M'];B=Z['cuerpo']=obj('cuerpo',None);r=np.random.default_rng(2)
    def rig(name,rad,mt,loc,rot=None,par=B,nu=40,nv=64):
        v,f=ellip(rad,nu,nv)
        if rot is not None:v=v@rot.T
        o=obj(name,mesh(name,v+np.array(loc),f,mt));o.parent=par;return o
    def pelo(name,n,rad,loc,mt,L,w,back=.5,keep=None,par=B,seed=0):
        q=np.random.default_rng(seed);d=nrm(q.normal(size=(n*2,3)))
        if keep:d=d[keep(d)]
        d=d[:n];n=len(d);ro=d*np.array(rad);nn=nrm(d/np.array(rad));dr=nrm(nn+q.normal(0,.28,(n,3))+V(-back,0,.05))
        o=hairs(name,n,M[mt],w);setc(o,strand(ro*.98+np.array(loc),dr,q.uniform(*L,n),V(-.25,0,-.18)[None]+q.normal(0,.12,(n,3))));o.parent=par;return o
    rig('torax',(2.15,1.95,1.9),M['cutic'],(0,0,0));pelo('torax_p',9000,(2.15,1.95,1.9),(0,0,0),'torax',(.55,1.05),.021,.35,seed=1)
    Hd=Z['cabezaE']=obj('cabezaE',None);Hd.parent=B;Hd.location=(2.55,0,-.25)
    rig('cabeza',(.85,1.55,1.45),M['cutic'],(.55,0,-.25),None,Hd)
    pelo('cabeza_p',2600,(.85,1.55,1.45),(.55,0,-.25),'cabeza',(.28,.62),.016,-.1,lambda d:(abs(d[:,1])<.74),Hd,3)
    for s in (1,-1):
        rig('ojo',(.52,.50,1.12),M['ojo'],(.60,s*1.27,-.10),rotX(s*-.16)@rotZ(s*.28),Hd,60,90)
        for k in (-1,0):rig('ocelo',(.13,.13,.13),M['ojo'],(.72,s*.22*(-k),1.17+.1*(k==0)),None,Hd,12,16)
        rig('mandib',(.28,.20,.55),M['ppata'],(.95,s*.34,-1.62),rotX(s*.35),Hd,16,20)
    Z['ant']=[(s,Tubo('antena',46,12,M['ppata'])) for s in (1,-1)]
    # abdomen
    nu,nv=260,96;u=np.linspace(0,1,nu);rr,band,f,k=perfil(u);Z['abd']=Tubo('abdomen',nu,nv,M['abd'],dict(n=9000,u=lambda q,n:np.clip(q.random(n)**.9,0.01,.97),L=lambda q,uu:np.where(perfil(uu)[2]<.30,q.uniform(.22,.48,len(uu)),q.uniform(.07,.20,len(uu)))*np.where(uu<.15,2.0,1),m=M['corto'],r=.011,tilt=1.5),4,banda=np.repeat(band,nv))
    # patas: (cadera local, lado, pie x, pie y, largo)
    Z['patas']=[]
    for i,(hx,fx,fy) in enumerate([(1.25,3.1,2.7),(.25,.6,3.9),(-.75,-2.1,3.3)]):
        for s in (1,-1):
            L=[5.6,6.4,7.6][i];rad=lambda uu,i=i:np.interp(uu,[0,.06,.22,.34,.37,.50,.62,.66,.70,.80,.9,1],np.array([.20,.30,.30,.17,.15,.27+.07*(i==2),.30+.14*(i==2),.15,.17+.10*(i==2),.12,.09,.02]))*(1+.10*(uu>.68)*np.sin(uu*150))
            T=Tubo(f'pata{i}{s}',110,16,M['ppata'],dict(n=900,u=lambda q,n:q.uniform(.02,.97,n),L=lambda q,uu:q.uniform(.16,.42,len(uu))*np.where(uu>.72,.5,1),m=M['pata'],r=.010,tilt=1.0),20+i*2+(s>0))
            Z['patas'].append(dict(T=T,rad=rad,h=V(hx,s*1.0,-1.45),s=s,i=i,pie=(fx,s*fy),L=L))
    Z['alas']=[]
    for w,(nm,l,an,bx,bz) in enumerate([('ala1',9.6,3.7,.35,1.45),('ala2',6.8,2.7,-.55,1.30)]):
        for s in (1,-1):
            g=40;U,Vv=np.meshgrid(np.linspace(0,1,g),np.linspace(0,1,g//2),indexing='ij');y=(.44-Vv)*an
            v=np.stack([-U*l,s*(-y),.35*np.sin(U*3.0)-.22*(Vv-.4)**2*4+.05*np.sin(Vv*25+U*4)*U],-1).reshape(-1,3);fc=gridf(g,g//2,False);me=mesh(nm,v,fc,M[nm])
            uv=me.uv_layers.new(name='uv');t=np.stack([U,1-Vv],-1).reshape(-1,2)[fc.ravel()];uv.data.foreach_set('uv',t.astype('f4').ravel())
            o=obj(nm,me);o.parent=B;o.location=(bx,s*1.25,bz);o.rotation_mode='XYZ';Z['alas'].append((o,s,w))
# ---------- visceras, aguijon y saco
def visceras():
    M=Z['M'];v,f=ellip((1,1,1),60,64);Z['uS']=v;Z['saco']=obj('saco',mesh('saco',v,f,M['saco']))
    Z['agu']=Tubo('aguijon',50,20,M['aguijon']);Z['plac']=[]
    for s in (1,-1):q,ff=ellip((.34,.10,.22),20,24);Z['plac'].append((s,q,obj('placa',mesh('placa',q,ff,M['aguijon']))))
    Z['g1']=Tubo('tripa_ab',150,28,M['tripa']);Z['g2']=Tubo('tripa_ar',150,28,M['tripa'])
    Z['hilos']=[(Tubo('hilo_ab',70,10,M['hilo']),Tubo('hilo_ar',70,10,M['hilo']),tb,an,sl) for tb,an,sl in ((1.62,.6,.9),(1.84,2.9,.5),(2.02,4.7,.3))]
    r=np.random.default_rng(12);Z['gotas']=[]
    for i in range(16):
        v,f=ellip((1,1,1),16,20);k=r.uniform(.05,.15);Z['gotas'].append((obj('gota',mesh('gota',v*k,f,M['gota'])),r.normal(0,1,3)*V(5,4,3.5)+V(1.5,-1,5),r.uniform(.25,.75)))
def luces():
    w=D.worlds.new('w');S.world=w;w.use_nodes=True;t=w.node_tree;t.nodes.clear();n=N(t)
    z=n('SeparateXYZ',{0:n('TexCoord').outputs['Generated']}).outputs[2];cr=t.nodes.new('ShaderNodeValToRGB');t.links.new(n.rng(z,-.45,.75),cr.inputs[0]);e=cr.color_ramp.elements
    while len(e)<4:e.new(.5)
    for k,(p,c) in zip(e,((0,(.030,.020,.045)),(.34,(.33,.115,.085)),(.52,(.085,.17,.20)),(1,(.03,.085,.14)))):k.position=p;k.color=(*c,1)
    wn=n('SeparateXYZ',{0:n('TexCoord').outputs['Window']});dx=n.m('SUBTRACT',wn.outputs[0],.80);dy=n.m('MULTIPLY',n.m('SUBTRACT',wn.outputs[1],.47),1.5)
    gl=n.m('EXPONENT',n.m('MULTIPLY',n.m('ADD',n.m('MULTIPLY',dx,dx),n.m('MULTIPLY',dy,dy)),-4.2));bg=n.mix(gl,n.mix(n.rng(wn.outputs[1],.25,1),(.010,.035,.055),(.016,.085,.105)),(.80,.30,.075))
    b=n('Background',{0:n.mix(n('LightPath').outputs['Is Camera Ray'],cr.outputs[0],bg),1:1.1});o=t.nodes.new('ShaderNodeOutputWorld');t.links.new(b.outputs[0],o.inputs[0])
    def area(loc,to,size,p,col):
        l=D.lights.new('a','AREA');l.energy=p;l.size=size;l.color=col;q=obj('a',l);q.location=loc;q.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler();q.visible_camera=False;Z.setdefault('luces',[]).append((l,p))
    area((-16,-26,34),(2,0,3),16,26000,(1,.90,.78));area((26,30,26),(2,0,5),14,34000,(1,.72,.42));area((-30,22,12),(2,0,4),12,11000,(.50,.78,1));area((24,-30,6),(2,0,4),20,4200,(.80,.88,1))
    # manchas de luz desenfocadas al fondo
    r=np.random.default_rng(4)
    for i in range(13):
        c=[(1,.62,.25),(.35,.85,.75),(1,.35,.22)][i%3];m=mat('bk',lambda n,c=c:n('Emission',{0:c,1:float(r.uniform(.5,1.5))}).outputs[0]);v,f=ellip((1.1,1.1,1.1),12,16);o=obj('bk',mesh('bk',v,f,m));o.location=(r.uniform(-75,40),r.uniform(65,90),r.uniform(-22,42));o.visible_diffuse=o.visible_glossy=False
def camara():
    c=D.cameras.new('c');c.sensor_fit='VERTICAL';c.sensor_height=36;c.lens=105;c.clip_start=.5;c.clip_end=500;c.dof.use_dof=True;o=Z['cam']=obj('cam',c);S.camera=o;c.dof.aperture_blades=0
# ================= ANIMACION (t en segundos) =================
TR=2.12   # se rompe
def ik(h,f,l1,l2,up):
    d=f-h;L=np.linalg.norm(d);L2=min(L,(l1+l2)*.995);e=d/L;a=(l1*l1-l2*l2+L2*L2)/(2*L2);b=math.sqrt(max(l1*l1-a*a,1e-4));n=up-e*(up@e);n/=np.linalg.norm(n);return h+e*a+n*b
def pose(t):
    M=Z;q=max(0,t-TR);tir=sm(.55,TR,t)*(1+.05*wob(t,3.1));roto=t>=TR
    luch=sm(0,.15,t+.2)*(1-.55*sm(1.9,TR,t))*(0 if roto else 1)
    # --- cuerpo
    T=V(5.9,0,4.75)+V(1.6,0,8.9)*tir+luch*V(.17*wob(t,4.3),.24*wob(t,3.7,2),.17*wob(t,5.1,4));pit=.34+.62*tir+luch*.060*wob(t,4.7,1);rol=luch*.10*wob(t,3.3,3);yaw=luch*.09*wob(t,2.9,5)
    if roto:T=V(7.5,0,13.65)+V(7.5*q+4*q*q,-1.5*q,15*q+8*q*q);pit=.96+.3*q;rol=.8*q;yaw=-.3*q
    Rm=rotZ(yaw)@rotY(pit)@rotX(rol);b=M['cuerpo'];MB=Matrix([[*Rm[i],T[i]] for i in range(3)]+[[0,0,0,1]]);b.matrix_world=MB;loc=lambda p:T+Rm@np.asarray(p,float)
    M['cabezaE'].rotation_euler=(.10*wob(t,2.3)*max(luch,.3),.12*wob(t,3.1,2)*max(luch,.3),.10*wob(t,2.7,4))
    for s,A in M['ant']:
        hM=np.array(MB@Matrix.LocRotScale(M['cabezaE'].location,M['cabezaE'].rotation_euler,None));w=.25*wob(t,3.9,s*2);w2=.35*wob(t,3.1,s)
        p=np.array([(1.25,s*.28,.20),(1.75,s*.55,1.0+.3*w),(2.05,s*.95,1.95+w),(2.95,s*(1.35+.3*w2),1.75+w),(3.9,s*(1.75+w2),1.05+w2),(4.5,s*(2.0+w2),.35+w2)]);p=np.c_[p,np.ones(6)]@hM.T
        A.set(p[:,:3],lambda u:np.interp(u,[0,.03,.34,.38,.42,.97,1],[.15,.12,.11,.17,.15,.13,.02])*(1+.07*np.sin(u*95)*(u>.4)))
    # --- piel: se levanta con el tiron, hinchazon y rojez
    ten=.75*tir*(1+.10*wob(t,5,1)) if not roto else .75*math.exp(-q*9)*math.cos(q*42);hin=.25+.75*sm(.0,3.0,t);pul=.5+.5*math.sin(6.283*(t*2.3))
    dd=M['dist'];k=ten*np.exp(-(dd/.85)**2)+.42*hin*np.exp(-(dd/2.5)**2)-.16*np.exp(-((dd-.0)/.24)**2)*(1-.6*tir);P=M['P0']+M['n0']*k[:,None];setv(M['piel'].data,P)
    red=np.clip((1.05*np.exp(-(dd/(1.5+1.1*hin))**2)+.45*np.exp(-(dd/(3.2+1.5*hin))**2))*(.75+.5*M['mot'])*(.45+.55*hin),0,1);M['piel'].data.attributes['rojo'].data.foreach_set('value',red.astype('f4'))
    pk=M['suelo'](0,0)[2];z0=pk+ten+.42*hin
    # --- aguijon + saco
    inc=V(.16+.10*tir,0,1) if not roto else V(.16+.22*math.exp(-q*6)*math.cos(q*30),.06*math.sin(q*22)*math.exp(-q*4),1);inc=inc/np.linalg.norm(inc)
    A0=V(0,0,z0);top=A0+inc*.95;M['agu'].set([A0-inc*.55,A0+inc*.35,top],lambda u:np.interp(u,[0,.3,.55,.72,1],[.07,.10,.13,.23,.30])*(1+.0*u))
    la=(t*2.3)%1;con=math.exp(-((la-.25)/.13)**2);ks=.55+.45*sm(1.0,TR,t);amp=.38 if roto else .16
    sv=M['uS'];z=sv[:,0];on=1-amp*con*np.exp(-((z-(.8-1.8*la))/.55)**2)*1.5-.07*amp*5*con;ax=np.cross(inc,V(0,1,0));ax/=np.linalg.norm(ax);ay=np.cross(inc,ax)
    L=.98*(1+.5*amp*con);rx=.72*on*(1-.34*np.clip(z*.5+.5,0,1)**2);cs=top+inc*(L*.80);setv(M['saco'].data,cs+np.outer(z*L,inc)+np.outer(sv[:,1]*rx,ax)+np.outer(sv[:,2]*rx,ay));sac=cs+inc*L*.86
    for s,v,o in M['plac']:
        g=.10*math.sin(6.283*t*4.6+(s>0)*3.14);setv(o.data,top+inc*(.02+g)+np.outer(v[:,0],inc*.8+ax*.3)+np.outer(v[:,1],ay*s)+np.outer(v[:,2],ax)+ay*s*.33)
    # --- abdomen
    dirA=Rm@V(-1,0,-.05)
    if not roto:
        gap=.12+.25*tir+3.0*sm(.80,TR,t)**1.15;sep=V(.10+.50*tir,0,1);sep/=np.linalg.norm(sep);E=sac+sep*gap+luch*V(.06*wob(t,4.1),.10*wob(t,3.7,2),0);te=-sep
    else:
        kk=math.exp(-q*8);E=loc((-7.5-1.4*kk*math.cos(q*16),.25*math.sin(q*18),-1.9+2.36*kk));te=nrm(Rm@V(-.75,0,-.65))
    AA=loc((-1.75,0,-.15));P3=bez(AA,AA+dirA*3.6+Rm@V(0,0,.9),E-te*3.4,E)
    est=1-.10*tir*(not roto);M['abd'].set(P3,lambda u:perfil(u)[0]*est*(1+.018*math.sin(t*40)*np.sin(u*9)),Rm@V(0,1,0))
    # --- tripa
    def grum(u,f):return 1+.10*np.sin(u*f*.7+1)+.07*np.sin(u*f*1.7+t*3)
    if not roto:
        D_=np.linalg.norm(E-sac);r0=.50/math.sqrt(1+D_/1.1);a,bb=sac-inc*.25,E-te*.5;sw=V(.10*wob(t,6),.16*wob(t,5,2),0)*min(1,D_/2);U=np.linspace(0,1,40)[:,None];c=a+(bb-a)*U+sw*np.sin(U*np.pi)
        ne=.62*sm(1.55,TR,t);f=lambda u:r0*grum(u,26)*(1+.55*np.exp(-u/.14))*(1-ne*np.exp(-((u-1)/.16)**2));m=23
        M['g1'].set(c[:m],lambda u:f(u));M['g2'].set(c[m-1:][::-1],lambda u:f(u))
    else:
        l=1.15+1.0*math.exp(-q*11);w=math.exp(-q*3.2);U=np.linspace(0,1,40)[:,None];up=inc*(1-.35*sm(0,.5,q));c=sac-inc*.25+up*l*U+(ax*(-.75)*sm(0,.45,q)+ay*.25*math.sin(q*26)*w+ax*.35*math.cos(q*24)*w)*U*U*l
        M['g1'].set(c,lambda u:.30*grum(u,15)*np.interp(u,[0,.1,.75,.93,1],[1.3,1.05,.95,.75,.12]))
        l=2.3+1.0*math.exp(-q*8);dn=nrm(te*.7+V(-.5,0,-.75));c=E-te*.5+dn*l*U+V(-.5*math.sin(q*17),.4*math.cos(q*15),0)*U*U
        M['g2'].set(c,lambda u:.33*grum(u,19)*np.interp(u,[0,.1,.75,.93,1],[1.2,1.05,.9,.7,.10]))
    for a1,a2,tb,an,sl in M['hilos']:
        o=(ax*math.cos(an)+ay*math.sin(an));a=sac+o*.28-inc*.15;bb=E+o*.20-te*.25;U=np.linspace(0,1,24)[:,None];q2=max(0,t-tb)
        if t<tb:
            g=np.linalg.norm(bb-a);ss=sl*max(.08,1-g/3.4);c=a+(bb-a)*U+o*ss*np.sin(U*np.pi)+ay*.05*np.sin(U*9+t*30);a1.set(c[:13],.050);a2.set(c[12:][::-1],.050)
        else:
            l=.55+.9*math.exp(-q2*10);c=a+(inc*.5+o*.8)*l*U-V(0,0,.55)*U*U*l*sm(0,.3,q2)+ay*.3*math.sin(q2*40)*math.exp(-q2*6)*U*U;a1.set(c,lambda u:.050*(1-.5*u));c=bb+(nrm(te)*.9+o*.4)*l*U+ay*.3*math.sin(q2*36)*math.exp(-q2*6)*U*U;a2.set(c,lambda u:.050*(1-.5*u))
    for o,v0,sc in M['gotas']:
        o.hide_render=not roto
        if roto:o.location=sac+V(.3,0,1.9)+v0*q+V(0,0,-19)*q*q;o.scale=(1,1,1+.6*math.exp(-q*5))
    # --- patas
    for p in M['patas']:
        i,s=p['i'],p['s'];h=loc(p['h']);px,py=p['pie'];f0=M['suelo'](5.9+px,py)+V(0,0,.08)
        ts=[.80,1.25,1.62][i]+.14*(s>0);k=sm(ts,ts+.16,t);aire=loc(V([2.6,.4,-2.2][i],s*[2.0,2.9,2.4][i],[-4.0,-4.9,-5.1][i])+V(.9*wob(t,6.3,i+s),.45*wob(t,5.2,i*2+s),.8*wob(t,7.1,i*3+s)))
        f=f0*(1-k)+aire*k+V(0,0,1.0)*math.sin(k*np.pi);l=p['L']*(.52 if k<1 else .46)
        if np.linalg.norm(f-h)>l*2*.99:f=h+nrm(f-h)*l*2*.99
        up=nrm(Rm@V([.55,0,-.55][i],s*.8,.9));kn=ik(h,f,l*.92,l*1.08,up);out=nrm(V(Rm[0,0]*[.9,.3,-.8][i],s*.75,0));tar=f+out*.95+V(0,0,.02-.55*k);tar2=f+out*1.55+V(0,0,-.03-1.0*k)
        p['T'].set([h,h*.5+kn*.5+up*.10,kn,kn*.45+f*.55+up*.06,f+V(0,0,.10),tar,tar2],p['rad'],V(.3,.2,1))
    # --- alas (claves a medio fotograma para el desenfoque)
    F=S.frame_current;on=1 if roto else .25+.75*sm(.25,.6,abs(math.sin(t*2.6+.9)))
    for o,s,w in M['alas']:
        o.animation_data_clear()
        for j,dt in enumerate((-.5,-.25,0,.25,.5)):
            ph=6.283*(t*13.7+dt*.62)+.5*w;fl=math.sin(ph)*on;o.rotation_euler=(s*(.22*math.cos(ph)*on-.05),.62+.55*fl-.08*w,-s*(.50+.55*on-.12*w));o.keyframe_insert('rotation_euler',frame=F+dt)
    # --- camara
    c=M['cam'];k1=sm(.5,TR,t);k2=sm(TR+.02,TR+.62,t);to=V(4.5,0,4.3)*(1-k1)+V(4.4,0,7.7)*k1;hg=25.5+5.5*k1
    to=to*(1-k2)+V(.35,0,2.15)*k2;hg=hg*(1-k2)+10.5*k2;az=.40-.10*t*.5;el=.20+.03*k1+.04*k2;ds=hg/36*105;sh=(.22*math.exp(-q*9) if roto else .035*luch)
    d=V(math.sin(az)*math.cos(el),-math.cos(az)*math.cos(el),math.sin(el));to=to+V(sh*wob(t,11),0,sh*wob(t,13,2));pos=to+d*ds;c.location=pos;c.rotation_euler=Vector(-d).to_track_quat('-Z','Y').to_euler()
    fo=(E*.5+sac*.5) if t<TR else sac;fo=V(4.0,-1.4,4.6)*(1-sm(.6,1.6,t))+fo*sm(.6,1.6,t);c.data.dof.focus_distance=float((fo-pos)@(-d));c.data.dof.aperture_fstop=.085*ds/68*(1-.25*k2)
def fotograma(i,ruta,fps=30):
    S.frame_set(i);pose(i/fps);S.render.filepath=ruta;t=time.time();bpy.ops.render.render(write_still=True);return time.time()-t
