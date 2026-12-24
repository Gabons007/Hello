import numpy as np
from nz import *
# ruidos periodicos por espectro (enlosables)
def spec(n,cells,beta,seed,hi=1e9):
    r=np.random.default_rng(seed);k=np.hypot(*np.meshgrid(np.fft.fftfreq(n)*n,np.fft.fftfreq(n)*n,indexing='ij'));k[0,0]=1
    a=np.where(k<cells*.55,(k/(cells*.55))**3,1)*(np.maximum(k,cells)/cells)**(-beta)*np.exp(-(k/hi)**2)
    a=a*np.exp(-np.maximum(cells*.0,0));f=np.fft.ifft2(a*np.exp(2j*np.pi*r.random((n,n)))).real;f/=f.std();return f
def vor(n,cells,seed):
    r=np.random.default_rng(seed);g=np.stack(np.meshgrid(np.arange(cells),np.arange(cells),indexing='ij'),-1).reshape(-1,2)+r.random((cells*cells,2))
    P_=np.concatenate([g+np.array([a,b])*cells for a in(-1,0,1) for b in (-1,0,1)]);u=(np.arange(n)+.5)/n*cells;q=np.stack(np.meshgrid(u,u,indexing='ij'),-1).reshape(-1,2)
    d,i=cKDTree(P_).query(q,k=4,workers=-1);a=P_[i[:,0]];e=np.full(len(q),9.)
    for j in (1,2,3):
        b=P_[i[:,j]];m=(a+b)/2;w=b-a;w/=np.linalg.norm(w,axis=1,keepdims=True);e=np.minimum(e,((m-q)*w).sum(1))
    return d[:,0].reshape(n,n),e.reshape(n,n)
T={}
T['rough']=np.repeat((.5+.125*spec(2048,8,1.75,1))[...,None],3,2)
T['smooth']=np.repeat((.5+.125*spec(1024,8,2.6,2,40))[...,None],3,2)
T['rgb']=np.stack([.5+.125*spec(1024,8,2.6,k,40) for k in (3,4,5)],-1)
f,e=vor(2048,16,6);T['f1']=np.repeat(f[...,None],3,2);T['edge']=np.repeat(e[...,None],3,2)
np.savez('tiles.npz',**{k:v.astype('f4') for k,v in T.items()})
