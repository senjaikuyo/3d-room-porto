"""EXR hasil cetak -> bersihkan bintik (OIDN) -> warna AgX -> PNG."""
import bpy,sys; import numpy as np; A=sys.argv[sys.argv.index('--')+1:]; IN,OUT=A[0],A[1]
for f in A[2:]:
    bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
    im=bpy.data.images.load(f'{IN}/{f}.exr'); im.colorspace_settings.name='sRGB'  # Blender menyimpan EXR hasil bake dalam sRGB
    # Isi sela kosong dengan warna tetangganya, supaya tepi potongan tidak jadi garis hitam.
    w,h=im.size; a=np.empty(w*h*4,np.float32); im.pixels.foreach_get(a); a=a.reshape(h,w,4); m=(a[...,:3].max(2)>1e-5).astype(np.float32); tk=[(a[...,:3]*m[...,None],m)]
    while tk[-1][1].shape[0]>1:
        c,k=tk[-1]; s=lambda x:x[0::2,0::2]+x[1::2,0::2]+x[0::2,1::2]+x[1::2,1::2]; c,k=s(c),s(k); n=np.maximum(k,1); tk.append((c/n[...,None],np.minimum(k,1)))
    p=tk[-1][0]
    for c,k in reversed(tk[:-1]):
        p=p.repeat(2,0).repeat(2,1)
        for ax in(0,1): p=(np.roll(p,1,ax)+2*p+np.roll(p,-1,ax))/4   # dihaluskan: isian kotak-kotak bikin OIDN menyisakan bintik
        p=np.where(k[...,None]>0,c,p)
    a[...,:3]=p; im.pixels.foreach_set(a.ravel()); im.update()
    t=bpy.data.node_groups.new('olah','CompositorNodeTree'); sc.compositing_node_group=t; t.interface.new_socket('Image',in_out='OUTPUT',socket_type='NodeSocketColor')
    i=t.nodes.new('CompositorNodeImage'); i.image=im; d=t.nodes.new('CompositorNodeDenoise'); o=t.nodes.new('NodeGroupOutput')
    t.links.new(i.outputs[0],d.inputs[0]); t.links.new(d.outputs[0],o.inputs[0])
    sc.camera=bpy.data.objects.new('c',bpy.data.cameras.new('c')); sc.collection.objects.link(sc.camera)
    sc.render.engine='BLENDER_WORKBENCH'; sc.render.use_compositing=True; sc.render.resolution_x,sc.render.resolution_y=im.size; sc.render.resolution_percentage=100
    sc.view_settings.view_transform='AgX'; sc.view_settings.exposure=-.3; sc.render.dither_intensity=1
    sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGB'; sc.render.image_settings.compression=15; sc.render.filepath=f'{OUT}/{f}.png'; bpy.ops.render.render(write_still=True)
