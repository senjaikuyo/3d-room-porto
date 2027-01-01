import bpy,sys,os; sys.path.insert(0,os.path.dirname(__file__)); A=sys.argv[sys.argv.index('--')+1:]; sc=bpy.context.scene
sys.dont_write_bytecode=True
if A[1]=='malam': from malam import malam; malam()
p=bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type='OPTIX'; p.get_devices()
for d in p.devices: d.use=d.type=='OPTIX'
sc.cycles.device='GPU'; sc.cycles.samples=int(A[3])
for c in A[2].split(','):
    sc.camera=bpy.data.objects[c]; sc.render.resolution_x,sc.render.resolution_y=(1200,1040) if c=='full' else (1500,1000); sc.render.filepath=f'{A[0]}/{A[1]}-{c}.png'; bpy.ops.render.render(write_still=True)
