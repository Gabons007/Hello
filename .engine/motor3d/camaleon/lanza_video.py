# Se ejecuta dentro de Blender: arranca el render del camaleon en segundo plano
import bpy,subprocess
H=r'G:\Videos3D\camaleon'
p=subprocess.Popen([bpy.app.binary_path,'-b','--factory-startup','-P',H+r'\render_video.py','--','fin','72','0-765'],stdout=open(H+r'\salida_video.txt','w'),stderr=subprocess.STDOUT,creationflags=0x08000000)
print('lanzado',p.pid)
