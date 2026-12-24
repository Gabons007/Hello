import os as _os;BASE=_os.environ.get('MOTOR_DIR',_os.path.dirname(_os.path.abspath(__file__)))
import bpy,math,random,numpy as np,os
from mathutils import Vector,Matrix,Euler
from nz import *
D=bpy.data
def reset(w=540,h=960,spp=16,look='AgX - Medium High Contrast',exp=0):
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; r=s.render; r.engine='CYCLES';c=s.cycles
    r.resolution_x=w;r.resolution_y=h;r.fps=24;c.samples=spp;c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.denoising_input_passes='RGB_ALBEDO_NORMAL'
    c.use_adaptive_sampling=True;c.adaptive_threshold=.08;c.max_bounces=2;c.diffuse_bounces=1;c.glossy_bounces=2;c.transmission_bounces=0;c.transparent_max_bounces=4;c.adaptive_min_samples=6;c.denoising_quality='BALANCED'
    c.sample_clamp_indirect=4;c.sample_clamp_direct=30;c.caustics_reflective=False;c.caustics_refractive=False;r.use_persistent_data=True
    s.display_settings.display_device='sRGB';s.view_settings.view_transform='AgX'
    try:s.view_settings.look=look
    except Exception as e:print(e)
    s.view_settings.exposure=exp;r.image_settings.file_format='PNG';r.image_settings.compression=5
    return s
def link(o,col=None):(col or bpy.context.scene.collection).objects.link(o);return o
def mesh(name,v,f,mat=None,col=None,smooth=True):
    assert np.isfinite(v).all(),name
    m=D.meshes.new(name);v=np.asarray(v,'f4');f=np.asarray(f,'i4');k=f.shape[1]
    m.vertices.add(len(v));m.vertices.foreach_set('co',v.ravel());m.loops.add(f.size);m.loops.foreach_set('vertex_index',f.ravel())
    m.polygons.add(len(f));m.polygons.foreach_set('loop_start',np.arange(len(f))*k)
    m.polygons.foreach_set('use_smooth',np.full(len(f),smooth));m.update(calc_edges=True)
    if col is not None:
        a=m.color_attributes.new('Col','FLOAT_COLOR','POINT');a.data.foreach_set('color',np.c_[col,np.ones(len(v))].astype('f4').ravel())
    if mat:m.materials.append(mat)
    return m
def obj(name,me,loc=(0,0,0),rot=(0,0,0),sc=1):
    o=D.objects.new(name,me);o.location=loc;o.rotation_euler=rot;o.scale=(sc,)*3 if np.isscalar(sc) else sc;return link(o)
FASTTEX=True
_T=np.load(BASE+'/tiles.npz')
def img(k):
    if k in D.images:return D.images[k]
    a=_T[k];n=a.shape[0];i=D.images.new(k,n,n,float_buffer=True,is_data=True);i.pixels.foreach_set(np.concatenate([a.transpose(1,0,2),np.ones((n,n,1),'f4')],-1).ravel());i.pack();return i
class N:
    """constructor breve de nodos"""
    def __init__(s,t):s.t=t
    def __call__(s,ty,ins={},**kw):
        if ty in('TexNoise','TexVoronoi') and FASTTEX:return s.tile(ty,ins,**kw)
        n=s.t.nodes.new('ShaderNode'+ty)
        for k,v in kw.items():setattr(n,k,v)
        for k,v in ins.items():
            i=n.inputs[k]
            if isinstance(v,bpy.types.NodeSocket):s.t.links.new(v,i)
            else:i.default_value=v if not(isinstance(v,tuple) and len(v)==3 and i.type=='RGBA') else (*v,1)
        return n
    def tile(s,ty,ins,noise_dimensions=None,feature=None,voronoi_dimensions=None):
        sc=ins.get('Scale',5);det=ins.get('Detail',2);W=ins.get('W');v=ins['Vector']
        if ty=='TexNoise':k,c=('rough' if det>3 else 'smooth'),8
        else:k,c=('edge' if feature=='DISTANCE_TO_EDGE' else 'f1'),16
        if s.wantcol:k='rgb';c=8
        def one(k,off=None,r=0,proj='BOX'):
            mp=s('Mapping',{0:v,3:(sc/c,)*3,2:(0,0,r)})
            if off is not None:s.t.links.new(off,mp.inputs[1])
            i=s.t.nodes.new('ShaderNodeTexImage');i.image=img(k);i.projection=proj;i.interpolation='Cubic' if proj=='FLAT' else 'Linear'
            if proj=='BOX':i.projection_blend=.25
            s.t.links.new(mp.outputs[0],i.inputs[0]);return i
        if W is None:return one(k)
        a=one(k,s('CombineXYZ',{0:s.m('MULTIPLY',W,.045),1:s.m('MULTIPLY',W,.03)}).outputs[0],0,'FLAT');b=one(k,s('CombineXYZ',{0:s.m('MULTIPLY',W,-.035),1:s.m('MULTIPLY',W,.05)}).outputs[0],1.1,'FLAT')
        class R:pass
        o=R();o.outputs=[s.m('ADD',s.m('MULTIPLY',a.outputs[0],.7),s.m('MULTIPLY',b.outputs[0],.7),None)];return o
    wantcol=False
    def m(s,op,a,b=0,c=None):
        i={0:a,1:b}
        if c is not None:i[2]=c
        return s('Math',i,operation=op).outputs[0]
    def mix(s,f,a,b,blend='MIX'):
        n=s.t.nodes.new('ShaderNodeMix');n.data_type='RGBA';n.blend_type=blend
        for i,v in ((n.inputs[0],f),(n.inputs[6],a),(n.inputs[7],b)):
            if isinstance(v,bpy.types.NodeSocket):s.t.links.new(v,i)
            else:i.default_value=v if np.isscalar(v) else (*v,1)
        return n.outputs[2]
    def ramp(s,f,stops):
        n=s.t.nodes.new('ShaderNodeValToRGB');s.t.links.new(f,n.inputs[0]);e=n.color_ramp.elements
        while len(e)<len(stops):e.new(.5)
        for k,(p,c) in zip(e,stops):k.position=p;k.color=(*c,1) if not np.isscalar(c) else (c,c,c,1)
        return n.outputs[0]
FOG=dict(col=(.6,.55,.5),d=1e9,h=None)
def mat(name,fn,fog=True):
    m=D.materials.new(name)
    m.use_nodes=True
    t=m.node_tree;t.nodes.clear();n=N(t);sh=fn(n);out=t.nodes.new('ShaderNodeOutputMaterial')
    if fog and FOG['d']<1e8:
        cd=n('CameraData').outputs['View Distance'];f=n.m('SUBTRACT',1,n.m('EXPONENT',n.m('DIVIDE',cd,-FOG['d'])))
        if FOG['h']:
            z=n('SeparateXYZ',{0:n('NewGeometry').outputs['Position']}).outputs[2]
            f=n.m('MULTIPLY',f,n.m('EXPONENT',n.m('DIVIDE',n.m('MAXIMUM',z,0),-FOG['h'])))
        lp=n('LightPath');f=n.m('MULTIPLY',f,n.m('MAXIMUM',lp.outputs['Is Camera Ray'],n.m('MULTIPLY',lp.outputs['Is Glossy Ray'],.6)))
        em=n('Emission',{'Color':FOG['col'],'Strength':1.0});sh=n('MixShader',{0:f,1:sh,2:em.outputs[0]}).outputs[0]
    t.links.new(sh,out.inputs[0]);return m
def P(n,col,rough=.7,normal=None,**k):
    i={'Base Color':col,'Roughness':rough};i.update(k)
    if normal is not None:i['Normal']=normal
    return n('BsdfPrincipled',i).outputs[0]
def bump(n,h,dist,st=1,nr=None):
    i={'Height':h,'Distance':dist,'Strength':st}
    if nr is not None:i['Normal']=nr
    return n('Bump',i).outputs[0]
def anim(n,rate,base=0):
    v=n.t.nodes.new('ShaderNodeValue').outputs[0];d=v.driver_add('default_value').driver;d.type='SCRIPTED';d.expression=f'{base}+frame/24*{rate}';return v
def key(o,path,vals,interp='BEZIER',idx=-1):
    for f,v in vals:
        if idx>=0:getattr(o,path)[idx]=v
        else:setattr(o,path,v)
        o.keyframe_insert(path,frame=f,index=idx)
def camera(lens,track,look,fstop=None,focus=None,sensor=24,roll=0,shake=.0,nf=100,seed=0):
    """track/look: listas (frame,(x,y,z)); interpolacion suave horneada"""
    c=D.cameras.new('c');c.sensor_fit='VERTICAL';c.sensor_height=36;c.lens=lens;c.clip_end=20000;c.clip_start=.01;o=D.objects.new('cam',c);link(o);bpy.context.scene.camera=o
    from scipy.interpolate import PchipInterpolator as PI
    def I(k):
        if len(k)==1:return lambda f:np.array(k[0][1],float)
        g=PI([a for a,_ in k],np.array([b for _,b in k],float));return lambda f:g(np.clip(f,k[0][0],k[-1][0]))
    A,B=I(track),I(look);q=None
    for f in range(0,nf+1):
        p,l=A(f),B(f);t=f/24+seed*10
        p=p+shake*np.array([perlin([t*.5,.3,seed]),perlin([.7,t*.6,seed]),perlin([1.3,seed,t*.5])]);l=l+shake*.6*np.array([perlin([t*.7,5.3,seed]),0,perlin([4.3,seed,t*.7])])
        o.location=p;e=(Vector(l)-Vector(p)).to_track_quat('-Z','Y');e=e@Euler((0,0,roll)).to_quaternion()
        o.rotation_mode='QUATERNION'
        if q and q.dot(e)<0:e=-e
        q=e;o.rotation_quaternion=e;o.keyframe_insert('location',frame=f);o.keyframe_insert('rotation_quaternion',frame=f)
        if fstop:
            c.dof.use_dof=True;c.dof.aperture_fstop=fstop;fo=focus(f) if callable(focus) else focus;c.dof.focus_distance=float(np.linalg.norm(np.array(fo)-p)) if np.ndim(fo) else fo;c.dof.keyframe_insert('focus_distance',frame=f)
    return o
def sun(el,az,st,col=(1,.9,.75),ang=1.5):
    l=D.lights.new('sun','SUN');l.energy=st;l.color=col;l.angle=math.radians(ang);o=D.objects.new('sun',l);link(o)
    d=Vector((math.cos(az)*math.cos(el),math.sin(az)*math.cos(el),math.sin(el)));o.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler();return o
def area(loc,look,size,power,col=(1,1,1)):
    l=D.lights.new('a','AREA');l.energy=power;l.size=size;l.color=col;o=D.objects.new('a',l);o.location=loc;o.rotation_euler=(Vector(look)-Vector(loc)).to_track_quat('-Z','Y').to_euler();link(o);o.visible_camera=False;return o
def ramp_(x,stops):
    x=np.clip(x,0,1);p=[a for a,_ in stops];return np.stack([np.interp(x,p,[c[i] for _,c in stops]) for i in range(3)],-1)
def sky(stops,sundir=None,glow=(1,.6,.3),gs=2,gp=60,cloud=None,cscale=2.2,cov=.52,stars=False,st=1,cl2=.35,crate=.004,amb=1.9,seed=0):
    w,h=2048,1024;U,V=np.meshgrid((np.arange(w)+.5)/w,(np.arange(h)+.5)/h);ph=(U-.5)*2*np.pi;th=(V-.5)*np.pi
    d=np.stack([np.cos(th)*np.cos(ph)*1,-np.cos(th)*np.sin(ph)*1,np.sin(th)],-1).astype('f4')
    zz=np.maximum(d[...,2],0);c=ramp_(zz**.5,stops);g=np.array(glow)
    if sundir is not None:
        q=np.array(sundir,float);q/=np.linalg.norm(q);dt=np.maximum(d@q.astype('f4'),0);c=c+((dt**gp*gs+dt**6*gs*.12)[...,None]*g)
    if stars:
        r=np.random.default_rng(1);n=2600;s=np.zeros((h,w));sy=r.integers(h//2+20,h-1,n);sx=r.integers(0,w,n);s[sy,sx]=r.random(n)**5*7;c=c+s[...,None]*np.array([.9,.95,1.1])*sm(.05,.3,zz)[...,None]
    if cloud:
        p=np.stack([d[...,0]/(zz+.12),d[...,1]/(zz+.12),0*zz+seed*3.7],-1);wq=perlin(p*1.1+30);p=p+.12*np.stack([wq,-wq,0*wq],-1)
        no=.5+.30*fbm(p*cscale*.62,8,.56);k=sm(cov,cov+.17,no)*sm(0,.09,zz);t=1-(1-cl2)*sm(cov+.04,cov+.30,no);cc=np.array(cloud)*t[...,None]
        if sundir is not None:
            rim=1-sm(cov+.02,cov+.16,no);cc=cc*(1-(dt**4)[...,None])+(dt**4)[...,None]*g*(.55+2.4*rim[...,None]*dt[...,None]**8+.35)*1.3
        c=c*(1-k[...,None])+cc*k[...,None]
    i=D.images.new('sky',w,h,float_buffer=True,is_data=True);i.pixels.foreach_set(np.concatenate([c*st,np.ones((h,w,1))],-1).astype('f4').ravel());i.pack()
    W=D.worlds.new('w');bpy.context.scene.world=W;W.use_nodes=True;t=W.node_tree;t.nodes.clear();n=N(t);mp=n('Mapping',{0:n('TexCoord').outputs['Generated']})
    dr=mp.inputs[2].driver_add('default_value',2).driver;dr.type='SCRIPTED';dr.expression=f'frame/24*{crate}'
    e=t.nodes.new('ShaderNodeTexEnvironment');e.image=i;t.links.new(mp.outputs[0],e.inputs[0]);lp=n('LightPath')
    b=n('Background',{0:e.outputs[0],1:n.m('ADD',1,n.m('MULTIPLY',lp.outputs['Is Diffuse Ray'],amb-1))});o=t.nodes.new('ShaderNodeOutputWorld');t.links.new(b.outputs[0],o.inputs[0]);W.cycles.sampling_method='NONE'
def grid(x0,x1,y0,y1,nx,ny,powy=1):
    X,Y=np.meshgrid(np.linspace(x0,x1,nx),y0+(y1-y0)*np.linspace(0,1,ny)**powy,indexing='ij');i=np.arange(nx*ny).reshape(nx,ny)
    return X.astype('f4'),Y.astype('f4'),np.stack([i[:-1,:-1],i[1:,:-1],i[1:,1:],i[:-1,1:]],-1).reshape(-1,4)
def water(size=4000,col=(.012,.022,.020),sc=1.0,h=.02,rate=.35,rough=.03,center=(0,0),rings=(),z=0,swell=.0,fog=True):
    def f(n):
        p=n('NewGeometry').outputs['Position'];ns=[]
        def no(s,d,r,st=(1,1,1)):
            q=n('Mapping',{0:p,3:st}).outputs[0]
            return n('TexNoise',{'Vector':q,'W':anim(n,r),'Scale':s,'Detail':d,'Roughness':.5},noise_dimensions='4D').outputs[0]
        H=n.m('ADD',n.m('MULTIPLY',no(.9*sc,2,rate,(1,1.8,1)),1.0),n.m('MULTIPLY',no(4.5*sc,3,rate*1.8,(1,1.6,1)),.26))
        H=n.m('MULTIPLY',H,h)
        for (cx,cy,amp,k,sp,rad) in rings:
            dd=n('VectorMath',{0:p,1:(cx,cy,0)},operation='DISTANCE').outputs['Value']
            wv=n.m('SINE',n.m('SUBTRACT',n.m('MULTIPLY',dd,k),anim(n,sp)));H=n.m('ADD',H,n.m('MULTIPLY',wv,n.m('MULTIPLY',amp,n.m('EXPONENT',n.m('DIVIDE',dd,-rad)))))
        cd=n('CameraData').outputs['View Distance'];fade=n.m('DIVIDE',1,n.m('ADD',1,n.m('DIVIDE',cd,60)))
        return P(n,col,rough,bump(n,H,1.0,fade),IOR=1.33)
    X,Y,F=grid(-size,size,-size,size,2,2);return obj('agua',mesh('agua',np.c_[X.ravel(),Y.ravel(),np.zeros(4)],F,mat('agua',f,fog)),(0,0,z))
def crocmat(wetz=None,wet=.30):
    def f(n):
        c=n('Attribute',attribute_name='Col').outputs[0];p=n('TexCoord').outputs['Object']
        no=n('TexNoise',{'Vector':p,'Scale':160,'Detail':3}).outputs[0];v=n('TexVoronoi',{'Vector':p,'Scale':190}).outputs[0]
        h=n.m('ADD',n.m('MULTIPLY',no,.5),n.m('MULTIPLY',v,.5))
        c=n.mix(.35,c,n.ramp(no,[(.3,.25),(.7,1)]),'MULTIPLY')
        return P(n,c,n.ramp(no,[(.3,wet),(.75,wet+.25)]),bump(n,h,.0016,.7),**{'Coat Weight':.35,'Coat Roughness':.12})
    return mat('croc',f)
def eyemat(shine=0):
    def f(n):
        g=n('TexCoord').outputs['Object'];s=n('SeparateXYZ',{0:g});x=n.m('DIVIDE',s.outputs[0],.024);z=n.m('DIVIDE',s.outputs[2],.024)
        r=n.m('SQRT',n.m('ADD',n.m('MULTIPLY',x,x),n.m('MULTIPLY',z,z)))
        sl=n.m('ADD',n.m('POWER',n.m('DIVIDE',x,.13),2),n.m('POWER',n.m('DIVIDE',z,.74),2))
        ang=n.m('ARCTAN2',z,x);fib=n('TexNoise',{'Vector':n('CombineXYZ',{0:n.m('MULTIPLY',ang,7),1:n.m('MULTIPLY',r,2)}).outputs[0],'Scale':3,'Detail':4}).outputs[0]
        ir=n.mix(n.ramp(fib,[(.3,0),(.7,1)]),(.16,.10,.015),(.75,.55,.12));ir=n.mix(n.ramp(r,[(.35,0),(.85,1)]),ir,(.10,.10,.03))
        c=n.mix(n.ramp(sl,[(.75,0),(1.0,1)]),(.001,.001,.001),ir);c=n.mix(n.ramp(r,[(.84,0),(.93,1)]),c,(.015,.012,.008))
        k={'Coat Weight':1.0,'Coat Roughness':.02,'Specular IOR Level':.6}
        if shine:k['Emission Color']=n.mix(1,c,(1,.75,.35),'MULTIPLY');k['Emission Strength']=shine
        return P(n,c,.25,None,**k)
    return mat('ojo',f)
_C=None
def croc(loc=(0,0,0),rz=0,wet=.3,shine=0,rx=0,ry=0,teeth_on=True,name='croc',bend=0):
    """devuelve (vacio,ojos,parpados)"""
    global _C
    if _C is None:
        d=np.load(BASE+'/croc.npz');_C=(d['v'],d['f'],d['c'])
    v,f,c=_C
    v=v.copy()
    if bend:
        t=np.clip(-v[:,0]-.1,0,None);v[:,1]+=bend*np.sin(t*1.9)*t*.35
    cm=crocmat(wet=wet);o=obj(name,mesh(name,v,f,cm,c));E=obj(name+'_e',None,loc,(rx,ry,rz));o.parent=E;eyes=[]
    U,V=np.meshgrid(np.linspace(0,2*np.pi,49),np.linspace(0,np.pi,33),indexing='ij');sv=np.stack([np.cos(U)*np.sin(V),np.sin(U)*np.sin(V),np.cos(V)],-1)*.0245;i=np.arange(49*33).reshape(49,33);sf=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4)
    em=eyemat(shine);me=mesh('ojo',sv.reshape(-1,3),sf,em)
    lidm=mat('parp',lambda n:P(n,n.mix(n('TexVoronoi',{'Vector':n('TexCoord').outputs['Object'],'Scale':260}).outputs[0],(.03,.028,.018),(.14,.12,.07)),.4,bump(n,n('TexVoronoi',{'Vector':n('TexCoord').outputs['Object'],'Scale':260}).outputs[0],.002)))
    hv=sv*1.09;half=sf[(hv.reshape(-1,3)[sf][:,:,2].mean(1)>0)];lm=mesh('parp',hv.reshape(-1,3),half,lidm)
    lids=[]
    for s in (1,-1):
        e=obj('ojo',me,(.970,s*.0935,.1115),(0,0,(-.42 if s>0 else math.pi+.42)));e.parent=E;eyes.append(e)
        for k in (1,-1):
            l=obj('parp',lm,(.970,s*.0935,.1115));l.parent=E;l.rotation_mode='XYZ';l['s']=s;l['k']=k;lids.append(l)
    # dientes
    if teeth_on:
        from croc import teeth as T
        tm=mat('diente',lambda n:P(n,(.62,.55,.38),.25,None,**{'Coat Weight':.5}));a=np.linspace(0,2*np.pi,9)[:-1];cv=np.r_[np.c_[np.cos(a)*.0052,np.sin(a)*.0052,0*a],np.c_[np.cos(a)*.0036,np.sin(a)*.0036,0*a+.55],[[0,0,1]]];cf=[(j,(j+1)%8,8+(j+1)%8,8+j) for j in range(8)]+[(8+j,8+(j+1)%8,16,16) for j in range(8)]
        for (x,y,z,L,dr) in T():
            q=cv.copy();q[:,2]*=L;t=obj('d',mesh('d',q,cf,tm),(x,y,z),(0 if dr>0 else math.pi,0,0));t.parent=E
    return E,eyes,lids
def setlids(lids,op,frame=None):
    """op 0 cerrado .. 1 abierto. parpado sup rota sobre el eje x local"""
    for l in lids:
        s,k=l['s'],l['k'];a=op*(math.radians(30) if k>0 else math.radians(36))
        yaw=-.42 if s>0 else math.pi+.42
        l.rotation_euler=((a if k>0 else math.pi-a+0),0,yaw) if True else 0
        # hemisferio k>0 cubre arriba; girar hacia atras lo abre
        if frame is not None:l.keyframe_insert('rotation_euler',frame=frame)
def render(path,frame):
    s=bpy.context.scene;s.frame_set(frame);s.render.filepath=path;bpy.ops.render.render(write_still=True)
