
import sys,os,time;from shots import *
# un render cada N fotogramas; post.py interpola el resto
STEP=dict(A=3,B=2,C=2,D=2,E1=2,E2=3,F=3,G=2,H=2,I=3,J1=3,J2=3,K=2,L=2)
for nm in sys.argv[1:]:
    FISH.clear();bpy.app.handlers.frame_change_pre.clear();d=f'fr/{nm}';os.makedirs(d,exist_ok=True)
    nf=go(nm);r=bpy.context.scene.render;r.image_settings.file_format='PNG';r.image_settings.compression=1
    t=time.time();k=0
    for f in range(0,nf+STEP[nm],STEP[nm]):
        p=BASE+f'/{d}/{f:04d}.png'
        if os.path.exists(p):continue
        render(p[:-4]+'_t.png',f);os.rename(p[:-4]+'_t.png',p);k+=1
    print('##',nm,k,f'{time.time()-t:.0f}s',flush=True)
