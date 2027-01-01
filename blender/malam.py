"""Ubah cahaya siang jadi malam. Dipakai oleh preview dan bake."""
import bpy
def malam():
    nt=bpy.context.scene.world.node_tree; bg=nt.nodes['Background']
    for l in list(bg.inputs[0].links): nt.links.remove(l)
    bg.inputs[0].default_value=(.15,.18,.50,1); bg.inputs[1].default_value=.75
    bpy.data.lights['meja'].energy=85
    def emit(n,s): bpy.data.materials[n].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=s
    emit('cahaya',14); emit('layar',.7)
    for n in('t1','t2','t3'): emit(n,1.6)
    bpy.data.materials['latar'].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.23,.17,.29,1)
    b=bpy.data.lights.new('bulan','SUN'); b.energy=.55; b.angle=.5; b.color=(.62,.70,1); q=bpy.data.objects.new('bulan',b); bpy.context.scene.collection.objects.link(q); q.rotation_euler=(.85,0,.62)
    s=bpy.data.lights.new('layar','AREA'); s.size=1.3; s.energy=9; s.color=(.72,.78,1); o=bpy.data.objects.new('layar',s); bpy.context.scene.collection.objects.link(o); o.location=(-.45,2.45,3.9); o.rotation_euler=(1.15,0,0)
    # cahaya hangat tipis ke papan nama, supaya tulisannya tetap terbaca
    from mathutils import Vector as V
    p=bpy.data.lights.new('papan','AREA'); p.size=1.2; p.energy=55; p.color=(1,.70,.42); o=bpy.data.objects.new('papan',p); bpy.context.scene.collection.objects.link(o); o.location=(-1.6,-3.6,4.0); o.rotation_euler=(V((-3.85,-2.5,2.6))-o.location).to_track_quat('-Z','Y').to_euler()
