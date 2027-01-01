"""Cetak cahaya ke tekstur, lalu ekspor GLB.
   blender -b porto.blend --python bake.py -- <folder> <siang|malam|kosong> <spp kamar> <spp meja> <spp latar> [atlas|semua] [ukuran]
   Atlas: kamar (ruang, taman, kursi, laci), meja (meja, rak, dan isinya), latar (lantai sekitar)."""
import bpy,sys,os,math; sys.dont_write_bytecode=True; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from mathutils import Vector as V, Matrix as M
A=sys.argv[sys.argv.index('--')+1:]; OUT,MODE=A[0],A[1]; sc=bpy.context.scene; vl=bpy.context.view_layer; O=bpy.data.objects
KOTAK=2048   # tiap atlas 4096 dicetak sebagai 4 ubin: sekali cetak 4096 macet di memori
S_=int(A[6]) if len(A)>6 else 4096; SIZE={'kamar':(S_,int(A[2])),'meja':(S_,int(A[3])),'latar':(1024,int(A[4]))}
R=math.radians
sc.camera=None
for o in [o for o in O if o.type=='CAMERA']: O.remove(o)
# ---------- pisah bagian diam jadi dua: yang di area meja (rapat) dan ruang
def only(*os_):
    bpy.ops.object.select_all(action='DESELECT')
    for o in os_: o.select_set(True)
    vl.objects.active=os_[0]
only(O['diam']); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.separate(type='LOOSE'); bpy.ops.object.mode_set(mode='OBJECT')
near=[];far=[]
for o in [o for o in bpy.context.selected_objects]:
    P=[o.matrix_world@V(c) for c in o.bound_box]; lo=[min(p[i] for p in P) for i in range(3)]; hi=[max(p[i] for p in P) for i in range(3)]
    desk=lo[1]>.95 and hi[1]<3.55 and lo[2]>2.0 and hi[0]<3.4 and lo[0]>-3.42 and hi[2]<6.0 and not(lo[0]>2.05 and hi[2]<4) 
    (near if desk else far).append(o)
for name,os_ in(('ruang',far),('area_meja',near)):
    only(*os_); bpy.ops.object.join(); o=vl.objects.active; o.name=o.data.name=name
FAR=['ruang','gorden_1','gorden_2','kursi_atas','laci_1','laci_2','laci_3','papan_proyek','papan_tentang','papan_kontak','daun_1','daun_2','monstera_taman','daun_4','tulip_1','tulip_2','tulip_3','semak_1','semak_2','lonceng']+[f'batu_{i}' for i in range(1,6)]
NEAR=['area_meja','laptop','keyboard','mouse','lampu','sampah','sampah_tutup','kotak_pos','surat','daruma','kucing','kucing_tangan','konsol','bonsai']+[f'buku_{i:02d}' for i in range(1,14)]
SETS={'kamar':[O[n] for n in FAR],'meja':[O[n] for n in NEAR],'latar':[O['latar']]}
