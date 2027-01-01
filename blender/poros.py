import bpy,sys,json; out=sys.argv[sys.argv.index('--')+1]
json.dump({o.name:[round(o.location.x,4),round(o.location.z,4),round(-o.location.y,4)] for o in bpy.data.objects if o.type=='MESH' and o.name not in('diam','latar')},open(out,'w'))
