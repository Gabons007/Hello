import numpy as np
rng=np.random.default_rng(7)
P=np.arange(256);rng.shuffle(P);P=np.concatenate([P,P,P]).astype(np.int32)
G=rng.normal(size=(256,3));G/=np.linalg.norm(G,axis=1,keepdims=True);G=G.astype(np.float32)
def perlin(p):
    p=np.asarray(p,np.float32); i=np.floor(p).astype(np.int32); f=p-i; i&=255
    u=f*f*f*(f*(f*6-15)+10); out=0
    for a in (0,1):
        for b in (0,1):
            for c in (0,1):
                h=P[P[P[i[...,0]+a]+i[...,1]+b]+i[...,2]+c]&255
                g=G[h]; d=g[...,0]*(f[...,0]-a)+g[...,1]*(f[...,1]-b)+g[...,2]*(f[...,2]-c)
                w=(u[...,0] if a else 1-u[...,0])*(u[...,1] if b else 1-u[...,1])*(u[...,2] if c else 1-u[...,2])
                out=out+w*d
    return out*1.6
def fbm(p,o=5,g=.5,l=2.03):
    p=np.asarray(p,np.float32);s=0;a=1
    for k in range(o): s=s+a*perlin(p+k*17.3);p=p*l;a*=g
    return s
def ridged(p,o=6,g=.5):
    p=np.asarray(p,np.float32);s=0;a=1;w=1
    for k in range(o):
        n=(1-np.abs(perlin(p+k*9.1)))**2*w; s=s+a*n; w=np.clip(n*1.6,0,1); p=p*2.07;a*=g
    return s
from scipy.spatial import cKDTree
def voro(p,cell,seed=1,jit=.9,stretch=(1,1,1)):
    """F1,F2-F1 en unidades de celda, id"""
    q=np.asarray(p,np.float32)/cell/np.array(stretch,np.float32)
    lo=np.floor(q.min(0)).astype(int)-1;hi=np.ceil(q.max(0)).astype(int)+1
    # solo celdas ocupadas
    k=np.unique(np.floor(q).astype(int),axis=0)
    off=np.stack(np.meshgrid([-1,0,1],[-1,0,1],[-1,0,1],indexing='ij'),-1).reshape(-1,3)
    k=np.unique((k[:,None]+off[None]).reshape(-1,3),axis=0)
    r=np.random.default_rng(seed);pts=k+.5+(r.random(k.shape)-.5)*jit
    d,ix=cKDTree(pts).query(q,k=2,workers=-1)
    return d[:,0],d[:,1]-d[:,0],ix[:,0]
def sm(a,b,x): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
