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
