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
# ---------- latar: cukup piringan datar
g=O['latar']; z=-1.6
# ---------- buang sisi yang tidak akan pernah menghadap kamera (batas putar di web: lihat src/kamera.js)
cams=[V((-.3,.8,2.2))+V((math.cos(R(e))*math.cos(R(a)),math.cos(R(e))*math.sin(R(a)),math.sin(R(e))))*d for a in range(-92,3,9) for e in(3,20,40,62) for d in(7,40)]+[V((-.4,2.2,3.8))+V((math.cos(R(e))*math.cos(R(a)),math.cos(R(e))*math.sin(R(a)),math.sin(R(e))))*4.5 for a in range(-92,3,9) for e in(3,25,50,62)]
import bmesh
ALAS={'laptop','keyboard','sampah','area_meja','mouse','kotak_pos','kucing','konsol','bonsai'}|{f'buku_{i:02d}' for i in range(1,14)}
SPIN={'monstera_taman','kursi_atas','laci_1','laci_2','laci_3','sampah_tutup','mouse','surat','daruma','kucing_tangan','lonceng'}
cut=0
for s in('kamar','meja'):
    for o in SETS[s]:
        bm=bmesh.new(); bm.from_mesh(o.data); mw=o.matrix_world; dead=[]
        for f in bm.faces:
            if o.name in ALAS and f.normal.z<-.9 and (o.name!='area_meja' or 2.74<(mw@f.verts[0].co).z<3.2): dead.append(f); continue
            if o.name in SPIN: continue
            n=f.normal; c=[mw@v.co for v in f.verts]
            if not any(n.dot(k-c[0])>-.02*(k-c[0]).length for k in cams): dead.append(f)
        cut+=len(dead); bmesh.ops.delete(bm,geom=dead,context='FACES'); bm.to_mesh(o.data); bm.free()
print('BUANG',cut)
# ---------- UV
W={'ruang':1.0,'area_meja':1.35,'keyboard':1.25,'laptop':1.25,'lampu':.75,'kursi_atas':1.1,'papan_proyek':1.7,'papan_tentang':1.7,'papan_kontak':1.7,'mouse':1.4,'daruma':1.15,'kucing':1.15,'konsol':1.25,'kotak_pos':1.2}
for s in('kamar','meja'):
    os_=SETS[s]
    for o in os_:
        while o.data.uv_layers: o.data.uv_layers.remove(o.data.uv_layers[0])
        o.data.uv_layers.new(name='UVMap')
    only(*os_); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=R(62),island_margin=.0,area_weight=.3,scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT')
    # samakan kerapatan antar benda, lalu beri bobot
    for o in os_:
        me=o.data; uv=me.uv_layers[0].data; a3=sum(p.area for p in me.polygons); a2=0
        for p in me.polygons:
            q=[uv[i].uv for i in p.loop_indices]; a2+=abs(sum(q[i].x*q[(i+1)%len(q)].y-q[(i+1)%len(q)].x*q[i].y for i in range(len(q))))/2
        k=math.sqrt(a3/max(a2,1e-9))*.02*W.get(o.name,1)
        big=o.name=='ruang'; idx=me.materials.find('rumput') if big else -1
        low={me.materials.find(n) for n in('rumput','alas')} if big else set()
        for p in me.polygons:
            f=k*(.55 if p.material_index in low else 1)
            for i in p.loop_indices: uv[i].uv*=f
    only(*os_); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT')
    bpy.ops.uv.pack_islands(margin=.0011,rotate=True,scale=True,shape_method='AABB'); bpy.ops.object.mode_set(mode='OBJECT')
    tot=0
    for o in os_:
        uv=o.data.uv_layers[0].data
        for p in o.data.polygons:
            q=[uv[i].uv for i in p.loop_indices]; tot+=abs(sum(q[i].x*q[(i+1)%len(q)].y-q[(i+1)%len(q)].x*q[i].y for i in range(len(q))))/2
    print('UV',s,'terpakai',round(tot,3))
RAD=15
bm=bmesh.new(); bmesh.ops.create_circle(bm,cap_ends=True,segments=64,radius=RAD); me=bpy.data.meshes.new('tanah'); bm.to_mesh(me); bm.free(); t=O.new('tanah',me); sc.collection.objects.link(t); t.location=(-.2,.8,z+.002); t.data.materials.append(bpy.data.materials['latar'])
u=me.uv_layers.new(name='UVMap').data
for l in me.loops: c=me.vertices[l.vertex_index].co; u[l.index].uv=(c.x/RAD/2+.5,c.y/RAD/2+.5)
SETS['latar']=[t]; g.hide_render=False
# ---------- ekspor (posisi tertutup). Normal tidak ikut: cahayanya sudah tercetak.
if True:
    only(*[o for s in SETS.values() for o in s]); 
    keep={}
    for s in SETS.values():
        for o in s: keep[o.name]=[m for m in o.data.materials]
    tmp={s:bpy.data.materials.new('m_'+s) for s in SETS}
    for i,s in enumerate(SETS): tmp[s].use_nodes=True; tmp[s].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(i/4,0,0,1)
    cp=[]
    for s,os_ in SETS.items():
        for o in os_:
            c=o.copy(); c.data=o.data.copy(); c.data.materials.clear(); c.data.materials.append(tmp[s]); sc.collection.objects.link(c); nm=o.name; o.name='_'+nm; c.name=nm; cp.append((c,o,nm))
            for a in [a.name for a in c.data.attributes if a.name in('oco','ornd')]: c.data.attributes.remove(c.data.attributes[a])
    only(*[c for c,_,_ in cp]); bpy.ops.export_scene.gltf(filepath=OUT+f'/mentah-{MODE}.glb',export_format='GLB',use_selection=True,export_normals=False,export_materials='EXPORT',export_yup=True,export_apply=False,export_animations=False,export_attributes=False)
    for c,o,nm in cp: O.remove(c); o.name=nm
# ---------- cetak
if MODE=='malam': from malam import malam; malam()
sc.render.engine='CYCLES'; p=bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type='OPTIX'; p.get_devices()
for d in p.devices: d.use=d.type=='OPTIX'
print('ALAT',[(d.name,d.type,d.use) for d in p.devices]); sc.cycles.device='GPU'; print('BERSIH BAWAAN',sc.cycles.use_denoising); sc.cycles.use_denoising=False; sc.cycles.use_adaptive_sampling=False; sc.cycles.max_bounces=4; sc.render.use_persistent_data=True
b=sc.render.bake; b.margin=8; b.margin_type='EXTEND'; b.use_selected_to_active=False
sc.render.image_settings.file_format='OPEN_EXR'; sc.render.image_settings.color_depth='16'; sc.render.image_settings.color_mode='RGB'
def target(img):
    for m in bpy.data.materials:
        if not m.node_tree: continue
        n=m.node_tree.nodes.get('cetak') or m.node_tree.nodes.new('ShaderNodeTexImage'); n.name='cetak'; n.image=img; m.node_tree.nodes.active=n
def joined(os_,pos=None):
    cp=[]
    for o in os_:
        c=o.copy(); c.data=o.data.copy(); sc.collection.objects.link(c); o.hide_render=True; c.hide_render=False
        if pos and o.name in pos: c.location=o.location+V(pos[o.name])
        cp.append(c)
    vl.update(); only(*cp); bpy.ops.object.join() if len(cp)>1 else None; return vl.objects.active
# laci dan tutup dicetak dalam posisi terbuka supaya bagian dalamnya tidak hitam
OPEN={'laci_1':(0,-.95,0),'laci_2':(0,-.95,0),'laci_3':(0,-.95,0),'surat':(.2,-.41,0),'sampah_tutup':(0,0,.5)}
import time; import numpy as np
# Mode 'kosong' untuk animasi masuk: ruang dicetak tanpa barang, barangnya dicetak terpisah-pisah di luar kamar.
KOSONG=MODE=='kosong'
if KOSONG:
    GERAK=[o for s in('kamar','meja') for o in SETS[s] if o.name not in('ruang','area_meja')]; OPEN={}
    for i,o in enumerate(GERAK):
        P=[o.matrix_world@V(c) for c in o.bound_box]; c=sum(P,V())/8; OPEN[o.name]=((i%11-5)*3.4-c.x,-10-(i//11)*3.6-c.y,-1.55-min(p.z for p in P))
for s,os_ in SETS.items():
    if len(A)>5 and A[5]!='semua' and s not in A[5].split(','): continue
    g.hide_render=s=='latar'; t0=time.time(); size,spp=SIZE[s]; img=bpy.data.images.new(s,size,size,alpha=False,float_buffer=True); img.colorspace_settings.name='Linear Rec.709'; target(img)
    if KOSONG:
        for o in GERAK: o.hide_render=True
    main=[o for o in os_ if o.name not in OPEN]; mv=[o for o in os_ if o.name in OPEN]
    sc.cycles.samples=spp; n=max(1,size//KOTAK); buf=np.zeros((size,size,4),np.float32); s1=size//n
    if n>1: bpy.data.images.remove(img)
    for ty in range(n):
        for tx in range(n):
            if n>1: img=bpy.data.images.new('ubin',s1,s1,alpha=False,float_buffer=True); img.colorspace_settings.name='Linear Rec.709'; target(img)
            for grup,pos in((main,None),(mv,OPEN)):
                if not grup: continue
                for o in mv:   # tutup disingkirkan dulu supaya dalam kotak dan tempat sampah kena cahaya
                    if o.name.endswith('_tutup') and not KOSONG: o.hide_render=pos is None
                j=joined(grup,pos); uv=j.data.uv_layers[0].data; a=np.empty(len(uv)*2,np.float32); uv.foreach_get('uv',a); a=a.reshape(-1,2)*n-(tx,ty); uv.foreach_set('uv',a.ravel().astype(np.float32)); j.data.update()
                b.use_clear=pos is None; bpy.ops.object.bake(type='COMBINED'); O.remove(j)
                if pos is None:
                    for o in main: o.hide_render=False
            for o in mv: o.hide_render=KOSONG
            px=np.empty(s1*s1*4,np.float32); img.pixels.foreach_get(px); buf[ty*s1:(ty+1)*s1,tx*s1:(tx+1)*s1]=px.reshape(s1,s1,4)
            if n>1: bpy.data.images.remove(img); print('UBIN',s,tx,ty,round(time.time()-t0),flush=True)
    if n>1: img=bpy.data.images.new(s,size,size,alpha=False,float_buffer=True); img.colorspace_settings.name='Linear Rec.709'
    img.pixels.foreach_set(buf.ravel())
    img.filepath_raw=f'{OUT}/{s}-{MODE}.exr'; img.file_format='OPEN_EXR'; img.save(); bpy.data.images.remove(img); print('CETAK',s,MODE,round(time.time()-t0),'dtk',flush=True)
