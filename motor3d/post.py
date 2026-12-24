import cv2,numpy as np,subprocess,sys,os,json,math
from PIL import Image,ImageDraw,ImageFont
W,H=1080,1920;FPS=24
SH=[('A',0,125),('B',125,221),('C',221,306),('D',306,407),('E1',407,502),('E2',502,570),('F',570,728),('G',728,828),('H',828,892),('I',892,1022),('J1',1022,1170),('J2',1170,1301),('K',1301,1464),('L',1464,1668)]
TXT=["¿Qué pasaría si caminaras hasta quedar...","cuarenta metros por debajo del mar?","No te ahogarías.","Llegarías a la orilla de un lago.","Y algo te estaría mirando...","desde el agua.","Es el Lago Enriquillo,","en el suroeste de República Dominicana.","Su agua llegó a ser casi tres veces más salada que el océano.","Y ahí dentro...","viven cocodrilos.","¿Y qué hace agua de mar en pleno desierto?","Mira el suelo.","Eso no es piedra...","es coral.","Hace nueve mil años, este desierto era una bahía del Caribe.","Había arrecifes.","Había peces.","Hasta que la tierra que arrastraba un río cerró la salida...","y el mar quedó atrapado.","Mucho después,","los taínos tallaron caras en ese mismo coral.","Se llaman Las Caritas.","Y todavía miran al lago,","que hoy lleva el nombre de un cacique:","Enriquillo.","Y cada noche,","cuando sale la luna...","los cocodrilos siguen ahí.","Por debajo del mar.","¿Te atreverías a acercarte a la orilla?","Cuéntamelo.","Mándaselo al que dice que no le teme a nada.","Y sígueme."]
KEY={'cuarenta','metros','mar','mirando','enriquillo','cocodrilos','coral','caritas','atrapado','salada','peces','taínos','luna','caribe'}
F_=lambda s,f='Poppins-Bold':ImageFont.truetype(f'/usr/share/fonts/truetype/google-fonts/{f}.ttf',s)
seg=json.load(open('seg.json'));assert len(seg)==len(TXT),(len(seg),len(TXT))
CH=[]
for (a,b,_),tx in zip(seg,TXT):
    w=tx.split();L=[len(x)+2 for x in w];c=np.cumsum([0]+L)/sum(L);T=[(x,a+(b-a)*c[i],a+(b-a)*c[i+1]) for i,x in enumerate(w)]
    g=[];cur=[]
    for x in T:
        cur.append(x)
        if len(cur)>=4 or sum(len(q[0]) for q in cur)>17:g.append(cur);cur=[]
    if cur:
        if g and len(cur)==1 and len(cur[0][0])<5:g[-1]+=cur
        else:g.append(cur)
    CH+=g
fo=F_(74)
def group(g,act,sc=1.0):
    """capa RGBA de un grupo con la palabra activa resaltada"""
    im=Image.new('RGBA',(W,330));d=ImageDraw.Draw(im);sp=20;lines=[[]];lw=0
    for i,(x,_,_) in enumerate(g):
        ww=fo.getlength(x)
        if lw+ww>880 and lines[-1]:lines.append([]);lw=0
        lines[-1].append((i,x,ww));lw+=ww+sp
    y=165-len(lines)*47
    for ln in lines:
        x0=(W-sum(q[2] for q in ln)-sp*(len(ln)-1))/2
        for i,x,ww in ln:
            col=(255,214,64,255) if i==act else (255,255,255,255)
            d.text((x0,y),x,font=fo,fill=col,stroke_width=5,stroke_fill=(10,12,18,235));x0+=ww+sp
        y+=94
    a=np.array(im).astype('f4');sh=cv2.GaussianBlur(a[...,3],(0,0),13)*.75;al=a[...,3:]/255;out=np.dstack([a[...,:3]*al,np.maximum(a[...,3],sh)/255]);return out[...,[2,1,0,3]]
_c={}
def cap(t):
    t+=.07
    for k,g in enumerate(CH):
        end=min(g[-1][2]+.25,CH[k+1][0][1] if k+1<len(CH) else 99)
        if g[0][1]<=t<end:
            act=max([i for i,q in enumerate(g) if q[1]<=t],default=0)
            if (k,act) not in _c:_c.clear();_c[k,act]=group(g,act)
            return _c[k,act],min(1,(t-g[0][1])/.12)
    return None,0
def blend(f,l,y,al=1,x=0):
    h,w=l.shape[:2];r=f[y:y+h,x:x+w];a=l[...,3:]*al;r*=(1-a);r+=l[...,:3]*al
def chip(big,small,icon=None):
    f1,f2=F_(50),F_(29,'Poppins-Medium');w=int(max(f1.getlength(big),f2.getlength(small)))+90;im=Image.new('RGBA',(w,150));d=ImageDraw.Draw(im)
    d.rounded_rectangle((0,0,w-1,149),26,fill=(8,14,22,150));d.rounded_rectangle((0,26,9,124),4,fill=(255,214,64,255));d.text((42,16),big,font=f1,fill=(255,255,255,255));d.text((43,88),small,font=f2,fill=(230,226,214,255))
    a=np.array(im).astype('f4');al=a[...,3:]/255;return np.dstack([a[...,:3]*al,al[...,0]])[...,[2,1,0,3]]
CP=[(12.95,16.8,chip('LAGO ENRIQUILLO','Suroeste de República Dominicana')),(17.3,20.8,chip('CASI 3 VECES MÁS SALADO','Su récord frente al océano')),(28.95,30.3,chip('CORAL FÓSIL','En pleno desierto')),(30.75,34.4,chip('HACE 9.000 AÑOS','Aquí había una bahía del Caribe')),(47.1,53.9,chip('LAS CARITAS','Petroglifos taínos tallados en coral')),(65.0,69.0,chip('DATO REAL','Medio Ambiente RD · Servicio Geológico Nacional'))]
def depth(t):
    v=-40*np.clip((t-.25)/4.3,0,1)**.8;im=Image.new('RGBA',(560,230));d=ImageDraw.Draw(im);f1,f2=F_(120),F_(31,'Poppins-Medium');s=f'{v:.0f} m'.replace('-','−') if v<-.5 else '0 m'
    d.rounded_rectangle((0,0,559,229),32,fill=(8,14,22,135));d.text((280,88),s,font=f1,fill=(255,214,64,255),anchor='mm');d.text((280,186),'RESPECTO AL NIVEL DEL MAR',font=f2,fill=(255,255,255,255),anchor='mm')
    a=np.array(im).astype('f4');al=a[...,3:]/255;return np.dstack([a[...,:3]*al,al[...,0]])[...,[2,1,0,3]]
# --- imagen
class Shot:
    def __init__(s,n):
        s.n=n;s.fs=sorted(int(x[:4]) for x in os.listdir(f'fr/{n}') if len(x)==8);s.c={};s.fl={};s.dis=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
    def im(s,f):
        if f not in s.c:
            if len(s.c)>3:s.c.pop(min(s.c))
            s.c[f]=cv2.imread(f'fr/{s.n}/{f:04d}.png')
        return s.c[f]
    def get(s,f):
        a=max([x for x in s.fs if x<=f]);b=min([x for x in s.fs if x>=f],default=a)
        if a==b or b<f:return s.im(a).astype('f4')
        A,B=s.im(a),s.im(b);k=(f-a)/(b-a)
        if (a,b) not in s.fl:
            s.fl.clear();ga,gb=[cv2.cvtColor(q,cv2.COLOR_BGR2GRAY) for q in (A,B)];s.fl[a,b]=(s.dis.calc(ga,gb,None),s.dis.calc(gb,ga,None))
        f1,f2=s.fl[a,b];h,w=A.shape[:2];X,Y=np.meshgrid(np.arange(w,dtype='f4'),np.arange(h,dtype='f4'))
        def g(I,fx,q):
            mx,my=X-fx[...,0]*q,Y-fx[...,1]*q;v=np.clip(np.minimum(np.minimum(mx,w-1-mx),np.minimum(my,h-1-my))+1,0.002,1);return cv2.remap(I,mx,my,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).astype('f4'),v[...,None]
        wa,va=g(A,f1,k);wb,vb=g(B,f2,1-k);va=va*(1-k);vb=vb*k;return (wa*va+wb*vb)/(va+vb)
yy,xx=np.mgrid[0:H,0:W].astype('f4');vig=(1-.34*np.clip(np.hypot((xx-W/2)/(W*.78),(yy-H/2)/(H*.66)),0,1.3)**2.6)[...,None]
rg=np.random.default_rng(1);GR=[cv2.GaussianBlur(rg.normal(size=(H,W)).astype('f4'),(0,0),.8)[...,None]*6.5 for _ in range(6)]
hy,hx=yy[::4,::4],xx[::4,::4]
def rays(t):
    a=np.arctan2(hx-W*.62,hy+520);s=np.zeros_like(a)
    for k,(f,v,p) in enumerate([(23,.35,0),(41,-.5,1.7),(67,.7,4)]):s+=np.maximum(np.sin(a*f+t*v+p),0)**3*(1-.2*k)
    s*=np.clip(1-hy/(H*.80),0,1)**1.3;return cv2.resize(cv2.GaussianBlur(s,(0,0),3),(W,H))[...,None]*np.array([58,62,40],'f4')*.62
SP=[(rg.random()*W,rg.random()*H,rg.random()*2+1,rg.random()*6) for _ in range(70)]
def frame(n,sh,fr,f0,f1,k):
    t=k/FPS;im=cv2.resize(sh.get(fr),(W,H),interpolation=cv2.INTER_LANCZOS4)
    bl=cv2.GaussianBlur(im,(0,0),2.2);im=im+(im-bl)*.75
    sm=cv2.resize(im,(W//8,H//8),interpolation=cv2.INTER_AREA);gl=cv2.resize(cv2.GaussianBlur(np.maximum(sm-165,0),(0,0),7),(W,H));im=(im*.86+gl*.18) if n=='K' else im+gl*.55
    if n in 'GH':
        im+=rays(t)
        lay=np.zeros((H//2,W//2),'f4')
        for x,y,r,p in SP:cv2.circle(lay,(int((x+18*math.sin(t*.7+p)+t*9)%W)//2,int((y+14*math.cos(t*.6+p)-t*12)%H)//2),int(r),.5,-1)
        im+=cv2.resize(cv2.GaussianBlur(lay,(0,0),1.3),(W,H))[...,None]*70
    x=np.clip(im/255,0,1);x=x+(x*x*(3-2*x)-x)*(.30 if n in 'KL' else .38)
    lum=x.mean(2,keepdims=True)
    if n in ('A','B','C','D','E1','E2','F','I','J1','J2'):x=lum+(x-lum)*1.16;x=x*(1+(1-lum)*np.array([.05,.0,-.04],'f4')+lum*np.array([-.05,.0,.05],'f4'))
    if n=='D':x=np.clip((x-.15)/.80,0,1);q=x.mean(2,keepdims=True);x=np.clip(q+(x-q)*1.08,0,1);x=x+(x*x*(3-2*x)-x)*.45
    elif n in 'GH':x=lum+(x-lum)*1.12
    im=np.clip(x,0,1)*255*vig
    if k-f0<5 and n in('G',):im=im+(5-(k-f0))/5*np.array([205,190,120],'f4')
    if f1-k<=3 and n=='F':im=im*.9+(4-(f1-k))*np.array([24,22,14],'f4')
    im+=GR[k%6]*(1.0-.4*np.clip(im.mean(2,keepdims=True)/255,0,1))
    if n=='A' and t<5.1:
        d=depth(t);a=min(1,(5.1-t)/.3);blend(im,d,300,a,260)
    for a,b,l in CP:
        if a<=t<b:q=min(1,(t-a)/.3,(b-t)/.3);q=q*q*(3-2*q);blend(im,l,300,q,int((W-l.shape[1])/2-40*(1-q)))
    c,p=cap(t)
    if c is not None:
        s=.86+.14*(1-(1-p)**3);y=1330 if n=='K' else 1235
        if s<.999:c=cv2.warpAffine(c,np.array([[s,0,W/2*(1-s)],[0,s,165*(1-s)]],'f4'),(W,330))
        blend(im,c,y,min(1,.3+p))
    if t>68.6:im*=max(0,1-(t-68.6)/.8)
    return np.clip(im,0,255).astype('u1')
def run(names):
    for n,a,b in SH:
        if names and n not in names:continue
        s=Shot(n);p=subprocess.Popen(f'ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s {W}x{H} -r {FPS} -i - -c:v libx264 -preset fast -crf 19 -maxrate 14M -bufsize 20M -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -video_track_timescale 24000 cl/{n}_t.mp4',shell=True,stdin=subprocess.PIPE)
        for k in range(a,b):p.stdin.write(frame(n,s,k-a,a,b,k).tobytes())
        p.stdin.close();assert p.wait()==0;os.rename(f'cl/{n}_t.mp4',f'cl/{n}.mp4');print(n,'ok',flush=True)
if __name__=='__main__':
    os.makedirs('cl',exist_ok=True)
    if sys.argv[1]=='test':
        for q in sys.argv[2:]:
            k=int(float(q)*FPS)
            for n,a,b in SH:
                if a<=k<b:cv2.imwrite(f'st/p_{q}.jpg',frame(n,Shot(n),k-a,a,b,k))
    else:run([] if sys.argv[1]=='all' else sys.argv[1:])
