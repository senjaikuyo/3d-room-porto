import bpy, bmesh, math, sys, random, os
from mathutils import Vector as V, Matrix as M, geometry
A=sys.argv[sys.argv.index('--')+1:]; OUT,MOTIF=A[0],A[1]
GR={}; _seen=set(); PIV={}
def mark(name,piv=None):
    """Semua benda baru sejak mark terakhir masuk grup `name`."""
    new=[o for o in bpy.data.objects if o.name not in _seen]; _seen.update(o.name for o in new)
    GR.setdefault(name,[]).extend(o for o in new if o.type in('MESH','CURVE','FONT') and not o.hide_render)
    if piv is not None: PIV[name]=V(piv)
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene; col=sc.collection
R=math.radians
# ---------- materials
def lin(h): 
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return [x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c]+[1]
MAT={}
def mat(name,hexc,rough=.72,emit=0):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=lin(hexc); b.inputs['Roughness'].default_value=rough
    if emit: b.inputs['Emission Color'].default_value=lin(hexc); b.inputs['Emission Strength'].default_value=emit
    MAT[name]=m; return m
def wood(name,a,b,axis='X'):
    m=mat(name,a,.8); nt=m.node_tree; N=nt.nodes; L=nt.links; p=N['Principled BSDF']
    tc=N.new('ShaderNodeAttribute'); tc.attribute_name='oco'; oi=N.new('ShaderNodeAttribute'); oi.attribute_name='ornd'; ad=N.new('ShaderNodeVectorMath'); ad.operation='ADD'
    L.new(tc.outputs['Vector'],ad.inputs[0]); L.new(oi.outputs['Vector'],ad.inputs[1])
    mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value={'X':(.22,1,1),'Y':(1,.22,1),'Z':(1,1,.22)}[axis]
    no=N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=1.5; no.inputs['Detail'].default_value=1; no.inputs['Distortion'].default_value=.6
    ma=N.new('ShaderNodeMath'); ma.operation='MULTIPLY'; ma.inputs[1].default_value=7; pp=N.new('ShaderNodeMath'); pp.operation='PINGPONG'; pp.inputs[1].default_value=.5
    r=N.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].color=lin(a); e[1].color=lin(b); e[0].position=.0; e[1].position=.42
    L.new(ad.outputs[0],mp.inputs[0]); L.new(mp.outputs[0],no.inputs['Vector']); L.new(no.outputs[0],ma.inputs[0]); L.new(ma.outputs[0],pp.inputs[0]); L.new(pp.outputs[0],r.inputs[0]); L.new(r.outputs[0],p.inputs['Base Color'])
def picture(name,file,sx,sy,ox,oy,rough=.85):
    m=mat(name,'#FFFFFF',rough); N=m.node_tree.nodes; L=m.node_tree.links; a=N.new('ShaderNodeAttribute'); a.attribute_name='oco'
    mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(sx,sy,0); mp.inputs['Location'].default_value=(ox,oy,0); im=N.new('ShaderNodeTexImage'); im.image=bpy.data.images.load(MOTIF+'/'+file); im.extension='EXTEND'
    L.new(a.outputs['Vector'],mp.inputs[0]); L.new(mp.outputs[0],im.inputs[0]); L.new(im.outputs[0],N['Principled BSDF'].inputs['Base Color'])
picture('alas_naga','alas.png',1/3.75,1/1.5,.5,.5); picture('kain','gorden.png',1,1,0,0,.8)
mat('dinding','#E9CDA6',.8); mat('panel','#F3E9DB',.7); wood('kayu','#97552C','#AC6A3C'); wood('kayuY','#97552C','#AC6A3C','Y'); wood('kayuZ','#97552C','#AC6A3C','Z'); wood('meja','#BC8648','#CB985B')
mat('emas','#D8922A',.8); mat('marun','#96304A'); mat('gelap','#3D3646',.6); mat('gelap2','#544B5E',.65); mat('navy','#2F3D66',.85); mat('awan','#E6D2AC')
mat('abu','#ABA3A8'); mat('laci','#EDDDBE'); mat('muka','#B98052'); mat('biru','#3F74B4'); mat('hijau','#7E9B5C'); mat('daun','#5F8F45'); mat('rumput','#7C9A50',.9); mat('batu','#C9BFB0',.85); mat('alas','#B5A797',.85)
mat('kenop','#E0A63C',.6); mat('kertas','#F3E7CF'); mat('layar','#2C2A40',.5,.5); mat('huruf','#4A2320'); mat('t1','#F2C46B',.6,1.1); mat('t2','#EADFD3',.6,.9); mat('t3','#86B4E0',.6,1.0); mat('cahaya','#FFD08A',.5,7); mat('latar','#DDC3A6',1)
