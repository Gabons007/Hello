# blender -b --factory-startup -P render_video.py -- carpeta muestras ini-fin ini-fin ...
import sys,os,json,time,traceback,ctypes
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H);a=sys.argv[sys.argv.index('--')+1:];F=os.path.join(H,a[0]);os.makedirs(F,exist_ok=True);R=os.path.join(H,'registro_'+a[0]+'.json')
FR=[i for r in a[2:] for i in range(int(r.split('-')[0]),int(r.split('-')[-1])+1)];L={'estado':'preparando','total':len(FR),'tiempos':{}}
try:ctypes.windll.kernel32.SetThreadExecutionState(0x80000001)   # que el PC no se suspenda mientras dura este render
except Exception:pass
def g():
    with open(R,'w') as f:json.dump(L,f)
g()
try:
    import escenas3d as E;L.update(E.montar(1080,1920,int(a[1]),True));L['estado']='renderizando';g()
    if L['dispositivo']=='CPU':L['estado']='SIN GPU: no renderizo'
    else:
        for i in FR:
            p=os.path.join(F,f'{i:04d}.jpg')
            if os.path.exists(p):continue
            t=time.time();E.fotograma(i,os.path.join(F,'tmp.jpg'));os.replace(os.path.join(F,'tmp.jpg'),p);L['tiempos'][i]=round(time.time()-t,2);g()
        L['estado']='terminado'
except Exception:L['estado']='error';L['error']=traceback.format_exc()
g()
