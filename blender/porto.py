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
mat('kenop','#E0A63C',.6); mat('kertas','#F3E7CF'); mat('layar','#2C2A40',.5,.5); mat('huruf','#2A1110'); mat('t1','#F2C46B',.6,1.1); mat('t2','#EADFD3',.6,.9); mat('t3','#86B4E0',.6,1.0); mat('cahaya','#FFD08A',.5,7); mat('latar','#DDC3A6',1)
# ---------- helpers
def finish(o,m,bev=0,seg=3,ang=35,parent=None):
    if m: o.data.materials.append(MAT[m])
    if o.type=='MESH':
        o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons))
        b=o.modifiers.new('b','BEVEL'); b.width=max(bev,.0001); b.segments=seg if bev else 1; b.limit_method='ANGLE'; b.angle_limit=R(ang); b.harden_normals=True; b.use_clamp_overlap=True
    if parent: o.parent=parent
    return o
def mesh(name,vs,fs):
    me=bpy.data.meshes.new(name); me.from_pydata(vs,[],fs); o=bpy.data.objects.new(name,me); col.objects.link(o)
    bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free(); return o
def prism(name,pts,h,m,at=(0,0,0),rot=(0,0,0),bev=.03,seg=3,parent=None):
    n=len(pts); o=mesh(name,[(x,y,0) for x,y in pts]+[(x,y,h) for x,y in pts],[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)])
    o.location=at; o.rotation_euler=rot; return finish(o,m,bev,seg,parent=parent)
def box(name,s,at,m,bev=.03,rot=(0,0,0),seg=3,parent=None):   # at = centre of the bottom
    x,y,z=s; return prism(name,[(-x/2,-y/2),(x/2,-y/2),(x/2,y/2),(-x/2,y/2)],z,m,at,rot,bev,seg,parent)
def rr(x,y,r,k=5):
    p=[]
    for cx,cy,a0 in((x/2-r,y/2-r,0),(-x/2+r,y/2-r,90),(-x/2+r,-y/2+r,180),(x/2-r,-y/2+r,270)):
        p+=[(cx+r*math.cos(R(a0+90*i/k)),cy+r*math.sin(R(a0+90*i/k))) for i in range(k+1)]
    return p
def rbox(name,s,r,at,m,bev=.03,rot=(0,0,0),seg=3,parent=None): return prism(name,rr(s[0],s[1],r),s[2],m,at,rot,bev,seg,parent)
def lathe(name,prof,at,m,rot=(0,0,0),k=32,bev=0,parent=None):
    vs=[];fs=[]
    for r,z in prof: vs+=[(r*math.cos(2*math.pi*i/k),r*math.sin(2*math.pi*i/k),z) for i in range(k)]
    for j in range(len(prof)-1): fs+=[(j*k+i,j*k+(i+1)%k,(j+1)*k+(i+1)%k,(j+1)*k+i) for i in range(k)]
    fs+=[tuple(range(k))[::-1],tuple(range((len(prof)-1)*k,len(prof)*k))]
    o=mesh(name,vs,fs); o.location=at; o.rotation_euler=rot; return finish(o,m,bev,parent=parent)
def tube(name,pts,r,m,smooth=False,parent=None):
    c=bpy.data.curves.new(name,'CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=2; c.use_fill_caps=True; c.resolution_u=7
    if smooth:
        s=c.splines.new('BEZIER'); s.bezier_points.add(len(pts)-1)
        for b,p in zip(s.bezier_points,pts): b.co=p; b.handle_left_type=b.handle_right_type='AUTO'
    else:
        s=c.splines.new('POLY'); s.points.add(len(pts)-1)
        for b,p in zip(s.points,pts): b.co=(*p,1)
    o=bpy.data.objects.new(name,c); col.objects.link(o); c.materials.append(MAT[m]); o.parent=parent; return o
def ball(name,r,at,m,sc3=(1,1,1),rot=(0,0,0),parent=None,cut=None):
    me=bpy.data.meshes.new(name); bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=24,v_segments=16,radius=r)
    if cut is not None: bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,0,cut),plane_no=(0,0,-1),clear_outer=True)
    bm.to_mesh(me); bm.free(); o=bpy.data.objects.new(name,me); col.objects.link(o); o.scale=sc3; o.location=at; o.rotation_euler=rot; return finish(o,m,parent=parent)
def empty(at,rot=(0,0,0)):
    e=bpy.data.objects.new('e',None); col.objects.link(e); e.location=at; e.rotation_euler=rot; return e
# ---------- shell: interior x -3.5..3.5, y -2.2..3.5
X0,X1,Y0,Y1,T,H=-3.5,3.5,-1.65,3.5,.42,6.75
w=prism('dinding',[(X0-T,Y0),(X0,Y0),(X0,Y1),(X1,Y1),(X1,Y1+T),(X0-T,Y1+T)],H+.45,'dinding',(0,0,-.45),bev=.1,seg=5)
WY0,WY1,WZ0,WZ1=-.6,1.15,2.75,5.35
c=box('cut',(2,WY1-WY0,WZ1-WZ0),(X0-.2,(WY0+WY1)/2,WZ0),None,0); c.modifiers.clear(); c.hide_render=True
bo=w.modifiers.new('bo','BOOLEAN'); bo.object=c; bo.solver='EXACT'; w.modifiers.move(1,0)
lis=.24
prism('lis',[(X0-T-lis,Y0-lis),(X0+.16,Y0-lis),(X0+.16,Y1-.16),(X0-T-lis,Y1+T+lis)],.52,'kayuY',(0,0,H+.12),bev=.075,seg=4); prism('lis',[(X0+.16,Y1-.16),(X1+lis,Y1-.16),(X1+lis,Y1+T+lis),(X0-T-lis,Y1+T+lis)],.52,'kayu',(0,0,H+.12),bev=.075,seg=4)
prism('lis2',[(X0-T-.12,Y0-.12),(X0+.08,Y0-.12),(X0+.08,Y1-.08),(X0-T-.12,Y1+T+.12)],.2,'kayuY',(0,0,H-.06),bev=.05); prism('lis2',[(X0+.08,Y1-.08),(X1+.12,Y1-.08),(X1+.12,Y1+T+.12),(X0-T-.12,Y1+T+.12)],.2,'kayu',(0,0,H-.06),bev=.05)
cx,cy=(X0-T+X1)/2,(Y0+Y1+T)/2; dx,dy=X1-X0+T,Y1+T-Y0
box('plint',(dx+.02,dy+.02,.62),(cx,cy,-.8),'dinding',.11,seg=5)
box('alas',(dx+.55,dy+.55,.55),(cx,cy,-1.3),'alas',.11,seg=5)
n=6; pw=(Y1-Y0)/n
for i in range(n):
    y=Y0+pw*(i+.5); off=[2.1,-1.0,.6][i%3]; cuts=[X0,off,X1]
    for a,b in zip(cuts,cuts[1:]): box('papan',(b-a-.025,pw-.025,.2),((a+b)/2,y,-.17),'kayu',.028)
box('skirtL',(.1,Y1-Y0-.1,.3),(X0+.05,(Y0+Y1)/2,.03),'panel',.03); box('skirtB',(5.6,.1,.3),(-.7,Y1-.05,.03),'panel',.03)
# ---------- window + curtain (left wall)
fy=(WY0+WY1)/2; ww=WY1-WY0; wh=WZ1-WZ0; fx=X0-.1
for y in(WY0+.07,WY1-.07): box('kusen',(.3,.16,wh),(fx,y,WZ0),'kayuZ',.03)
for z in(WZ0,WZ0+wh/2-.06,WZ1-.15): box('kusen',(.27,ww,.14),(fx,fy,z),'kayuY',.03)
box('ambang',(.62,ww+.4,.14),(X0+.08,fy,WZ0-.12),'kayuY',.04)
tube('rel',[(X0+.34,-1.42,6.12),(X0+.34,2.45,6.12)],.06,'gelap2')
for y in(-1.45,2.48): ball('ujung',.12,(X0+.34,y,6.12),'gelap2')
for y in(-.35,1.1): box('gantung',(.34,.1,.1),(X0+.17,y,6.07),'gelap2',.02)
mark('diam')
def curtain(name,y0,y1,tie,folds):
    nu,nv=folds*10,34; vs=[];fs=[]; ztop,zbot=6.03,.22; zt=2.35
    for j in range(nv+1):
        z=ztop+(zbot-ztop)*j/nv; d=abs(z-zt)
        pin=math.exp(-(d/(.95 if z>zt else .7))**2); sp=1-.52*pin
        for i in range(nu+1):
            u=i/nu; y=y0+(y1-y0)*u; y=tie+(y-tie)*sp
            a=.12*(1-.35*pin)*(1+.12*math.sin(3*u*6.28)); ph=2*math.pi*folds*u
            vs.append((X0+.34+a*math.sin(ph)+.03*math.sin(ph*2+z)-.1*pin*0,y+.018*math.cos(ph),z))
    for j in range(nv):
        for i in range(nu): k=j*(nu+1)+i; fs.append((k,k+1,k+nu+2,k+nu+1))
    o=mesh('gorden',vs,fs); o.data.materials.append(MAT['kain']); o.data.polygons.foreach_set('use_smooth',[True]*len(fs))
    s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.05; s.offset=0
    at=o.data.attributes.new('oco','FLOAT_VECTOR','POINT')
    for q in range(len(vs)): at.data[q].vector=((q%(nu+1))/nu,1-(q//(nu+1))/nv,0)
    hw=(y1-y0)/2*.5
    o=rbox('tali',(.42,hw*2+.1,.2),.17,(X0+.34,tie+((y0+y1)/2-tie)*.48,zt-.1),'marun',.05)
    mark(name,(X0+.34,(y0+y1)/2,6.12)); k=folds
    for i in range(k): lathe('cincin',[(.075,-.03),(.1,-.03),(.1,.03),(.075,.03)],(X0+.34,y0+(y1-y0)*(i+.5)/k,6.12),'kenop',(R(90),0,0),24)
    mark('diam')
curtain('gorden_1',-1.38,-.3,-1.2,5); curtain('gorden_2',1.2,2.38,2.15,5)
# ---------- wall panels (back wall): one tile, repeated
ts=1.06; pts=[(0,0),(.42,0),(1,0),(1,.36),(1,1),(.58,1),(0,1),(0,.64),(.3,.3),(.72,.24),(.52,.56),(.8,.72),(.24,.78),(.47,.86)]
hz=[.05,.05,.05,.05,.05,.05,.05,.05,.36,.16,.06,.37,.2,.32]
v2,_,tri,*_=geometry.delaunay_2d_cdt([V(p) for p in pts],[],[],0,1e-5)
def hh(p): return hz[min(range(len(pts)),key=lambda i:(V(pts[i])-p).length)]
for r in range(2):
    for q in range(6):
        k=(r*3+q*1)%4
        vs=[]
        for p in v2:
            x,y=p.x-.5,p.y-.5
            for _ in range(k): x,y=-y,x
            d=hh(p)*.6
            if -2.72+q*ts+x*ts>1.7 and 3.2+r*ts+y*ts<3.4: d=.03   # rata di belakang laci supaya tidak menembusnya
            vs.append((x*ts,-d,y*ts))
        o=mesh('panel',vs,tri); 
        if o.data.polygons[0].normal.y>0: o.data.flip_normals()
        o.data.materials.append(MAT['panel']); o.location=(-2.72+q*ts,Y1,3.2+r*ts)
# ---------- shelf
SZ=5.02; box('rak',(6.2,.98,.2),(.12,Y1-.5,SZ),'kayu',.03)
for x in(-2.1,2.35):
    box('siku',(.13,.1,.62),(x,Y1-.06,SZ-.64),'panel',.025); box('siku',(.13,.82,.09),(x,Y1-.45,SZ-.09),'panel',.025)
    tube('siku',[(x,Y1-.1,SZ-.55),(x,Y1-.7,SZ-.09)],.045,'panel')
top=SZ+.2; x=-2.82; mark('diam'); nb=0
def book(x,t,h,m,tilt=0):
    global nb
    e=empty((x,Y1-.86,top),(0,tilt,0)); d=.7
    for s in(0,t-.035): box('sampul',(.035,d,h),(s+.0175,d/2,0),m,.01,parent=e)
    box('punggung',(t,.045,h),(t/2,.0225,0),m,.016,parent=e); box('kertas',(t-.06,d-.07,h-.07),(t/2,d/2+.005,.035),'kertas',.008,parent=e)
    nb+=1; lm='awan' if m not in('awan','kertas','laci') else 'marun'
    for z in(.16,.22,h-.24): box('garis',(t*.96,.012,.028),(t/2,-.004,z),lm,.003,parent=e)
    if t>=.2 and not tilt: box('hias',(.075,.012,.075),(t/2,-.004,h*.55),lm,.003,(0,R(45),0),parent=e)
    mark(f'buku_{nb:02d}',(x+t/2,Y1-.5,top))
B=[(.2,1.2,'marun'),(.17,1.2,'marun'),(.22,1.2,'marun'),(.17,1.03,'awan'),(.2,1.03,'awan'),(.24,1.2,'navy'),(.18,1.2,'navy'),(.2,1.03,'biru'),(.17,1.03,'biru'),(.22,.88,'hijau'),(.18,.88,'hijau'),(.2,1.03,'emas')]
for t,h,m in B: book(x,t,h,m); x+=t+.012
book(x+.245,.19,1.03,'marun',R(-13))
GR['_lewat']=[]   # lima barang lama di sini sudah diganti; angka acaknya tetap dipakai supaya serat kayu lain tidak berubah
# ---------- desk
DX0,DX1,DY0,DY1,DZ=-2.85,2.05,1.0,3.42,2.4
box('meja',(DX1-DX0,DY1-DY0,.36),((DX0+DX1)/2,(DY0+DY1)/2,DZ),'meja',.05,seg=4)
for xx in(DX0+.3,DX1-.3): box('kaki',(.26,DY1-DY0-.35,DZ-.03),(xx,(DY0+DY1)/2+.06,.03),'gelap',.04)
box('sekat',(DX1-DX0-.8,.14,1.1),((DX0+DX1)/2,DY1-.35,DZ-1.12),'gelap',.03)
D=DZ+.36
box('pita',(DX1-DX0-.5,.05,.12),((DX0+DX1)/2,DY0+.16,DZ-.11),'gelap2',.02)
for xx in(DX0+.3,DX1-.3):
    for yy in(DY0+.35,DY1-.25): lathe('kakiK',[(0,0),(.09,0),(.09,.05),(0,.05)],(xx,yy,-.005),'gelap2',bev=.012,k=20)
lathe('lubangkabel',[(0,-.02),(.13,-.02),(.13,.02),(.09,.028),(.08,.006),(0,.006)],(-1.8,DY1-.24,D),'gelap2',k=28)
rbox('alasmeja',(3.75,1.5,.035),.14,(-.4,1.88,D),'alas_naga',.012)
# stand + laptop
LX,LY=-.45,2.4
rbox('dudukan',(1.95,1.1,.08),.12,(LX,LY,D+.3),'gelap',.03)
for s in(-1,1): tube('kakiD',[(LX+s*.78,LY-.4,D+.3),(LX+s*.78,LY-.4,D+.09),(LX+s*.78,LY+.4,D+.09),(LX+s*.78,LY+.4,D+.3)],.05,'gelap')
for s in(-1,1): box('bibir',(.3,.07,.12),(LX+s*.5,LY-.55,D+.32),'gelap',.025)
for s in range(5): box('celah',(.9,.05,.012),(LX,LY-.3+s*.15,D+.372),'gelap2',.004)
mark('diam'); e=empty((LX,LY-.02,D+.39)); LW,LD=1.75,1.12
rbox('laptop',(LW,LD,.09),.09,(0,0,0),'gelap2',.03,parent=e); rbox('dek',(LW-.18,.52,.012),.04,(0,.17,.087),'gelap',.004,parent=e); rbox('touch',(.52,.3,.01),.04,(0,-.33,.087),'gelap',.004,parent=e)
for r in range(4):
    for q in range(13): box('tl',(.105,.095,.018),(-.72+q*.12,.355-r*.12+.01,.095),'gelap2',.012,seg=2,parent=e)
for q in(-.42,-.27): box('port',(.012,.1,.03),(LW/2,q+.35,.032),'layar',.004,parent=e)
box('port',(.012,.07,.03),(-LW/2,.2,.032),'layar',.004,parent=e); box('spasi',(.5,.075,.018),(-.1,-.125+.0,.095),'gelap2',.012,seg=2,parent=e)
for q in(-.72,-.6,-.48,.24,.36,.48,.6,.72): box('tl',(.105,.075,.018),(q,-.125,.095),'gelap2',.012,seg=2,parent=e)
s=empty((0,LD/2-.03,.09),(R(-14),0,0)); s.parent=e
prism('layar',rr(LW,1.16,.09),.075,'gelap2',(0,.0375,.58),(R(90),0,0),.028,parent=s); prism('kaca',rr(LW-.14,1.0,.04),.01,'layar',(0,-.036,.59),(R(90),0,0),.002,parent=s)
ball('kamera',.014,(0,-.036,1.125),'abu',parent=s); tube('engsel',[(-.5,0,.0),(.5,0,.0)],.04,'gelap',parent=s)
box('sisi',(.34,.008,.92),(-.6,-.049,.13),'gelap2',.002,parent=s)
for i,l in enumerate((.2,.15,.22,.17,.2)): box('b',(l,.008,.035),(-.74+l/2,-.057,.92-i*.115),'t2',.004,parent=s)
for i,(o_,l,m) in enumerate(((0,.32,'t1'),(.08,.55,'t2'),(.08,.42,'t3'),(.16,.5,'t2'),(.16,.3,'t1'),(.08,.24,'t3'),(0,.62,'t2'),(.08,.36,'t1'))): box('b',(l,.008,.038),(-.33+o_+l/2,-.05,.95-i*.108),m,.004,parent=s)
mark('laptop',(LX,LY,D+.38))
tube('kabel',[(LX-.88,LY+.2,D+.44),(LX-1.2,LY+.28,D+.3),(LX-1.35,LY+.55,D+.1),(LX-1.35,DY1-.24,D+.0)],.028,'gelap',True)
# keyboard
mark('diam')
e=empty((-.55,1.55,D+.035)); KW,KD=1.85,.76
rbox('kb',(KW,KD,.13),.08,(0,0,0),'panel',.035,parent=e)
u=.111; rows=[[1]*13,[1]*13+[1.0],[1.5]+[1]*12+[.5],[1.75]+[1]*11+[1.25],[1.25,1.25,1.25,5.5,1.25,1.25,1.25,1]]
for r,row in enumerate(rows):
    x=-KW/2+.095; tot=sum(row); f=(KW-.19)/14
    for q,wk in enumerate(row):
        m='gelap' if wk==5.5 or(r==2 and q==13) else 'laci' if wk!=1 else 'panel'
        m='kenop' if r==0 and q==0 else m; o=rbox('k',(wk*f-.016,.108,.085),.022,(x+wk*f/2,KD/2-.13-r*.124,.115),m,.026,seg=2,parent=e); x+=wk*f
lathe('kenop',[(0,0),(.062,0),(.062,.1),(0,.1)],(KW/2-.155,KD/2-.13,.125),'kenop',bev=.016,parent=e)
for q in(-1,1): box('kakikb',(.2,.08,.03),(q*.7,.3,-.0),'gelap2',.01,parent=e)
mark('keyboard',(-.55,1.55,D+.035))
tube('kabelkb',[(-.2,2.05,D+.09),(-.2,2.3,D+.07),(-.2,2.75,D+.03),(-.2,DY1,D+.03)],.024,'gelap',True)
# mouse
mark('diam')
e=empty((.8,1.6,D+.035),(0,0,R(8))); ball('mouse',.2,(0,0,0),'gelap',(.82,1.28,.86),parent=e,cut=0); lathe('roda',[(0,-.025),(.045,-.025),(.045,.025),(0,.025)],(0,.12,.145),'kenop',(0,R(90),0),20,.008,parent=e)
P_=[(0,.2*1.28*math.cos(a),.2*.86*math.sin(a)+.0015) for a in[.18+q*.11 for q in range(11)]]; tube('garis',P_,.0045,'gelap2',parent=e)
P_=[(.2*.82*math.sin(a),.055,.2*.86*.965*math.cos(a)+.0015) for a in[-1.35+q*.18 for q in range(16)]]; tube('garis',P_,.0045,'gelap2',parent=e)
for q in(-.06,.02): box('sampingM',(.02,.065,.028),(-.158,q,.055),'abu',.008,parent=e)
mark('mouse',(.8,1.6,D+.035))
# bin
bx,by=1.02,2.85
lathe('sampah',[(0,0),(.27,0),(.3,.03),(.322,.5),(.333,.51),(.334,.55),(.326,.56),(.33,.64),(.33,.66),(.3,.66),(.29,.5),(0,.5)],(bx,by,D),'abu'); mark('sampah',(bx,by,D))
lathe('sampahT',[(0,.675),(.345,.675),(.345,.86),(.31,.93),(.2,.96),(0,.965)],(bx,by,D),'abu',bev=.0); rbox('ayun',(.36,.3,.02),.09,(bx,by-.02,D+.955),'laci',.008); mark('sampah_tutup',(bx,by+.33,D+.68))
# lamp
c0=V((1.75,3.0,D)); el=V((1.72,3.0,D+1.5)); hd=V((.7,2.82,D+2.02))
box('jepit',(.28,.3,.12),c0,'gelap',.03); lathe('poros',[(0,0),(.085,0),(.085,.24),(0,.24)],c0+V((0,0,.1)),'gelap2',bev=.02); base=c0+V((0,0,.32))
def arm(a,b):
    d=(b-a).normalized(); s=d.cross(V((0,1,0))).normalized()*.062
    for k in(-1,1): tube('lengan',[a+s*k,b+s*k],.033,'gelap')
arm(base,el); arm(el,hd)
for p,r in((base,.115),(el,.13),(hd,.115)): lathe('sendi',[(0,-.09),(r,-.09),(r,.09),(0,.09)],p,'gelap2',(R(90),0,0),32,.02); lathe('baut',[(0,.0),(.045,0),(.045,.03),(0,.03)],p+V((0,-.09,0)),'kenop',(R(90),0,0),20,.008)
def spring(a,b,n=9):
    d=b-a; z=d.normalized(); x_=z.cross(V((0,1,0))).normalized(); y_=z.cross(x_); tube('pegas',[a+d*(q/(n*8))+(x_*math.cos(q*math.pi/4)+y_*math.sin(q*math.pi/4))*.032 for q in range(n*8+1)],.0085,'abu')
spring(base.lerp(el,.14),base.lerp(el,.46)); spring(el.lerp(hd,.14),el.lerp(hd,.42))
lathe('sekrup',[(0,-.52),(.075,-.52),(.075,-.47),(.028,-.47),(.028,-.36),(0,-.36)],c0,'gelap2',k=20); box('jepitB',(.24,.26,.06),c0+V((0,0,-.42)),'gelap',.02)
bar=empty(hd+V((-.9,-.04,.02)),(0,R(-3),0)); rbox('batang',(1.72,.24,.15),.06,(0,0,-.05),'gelap',.035,parent=bar); rbox('nyala',(1.56,.15,.02),.05,(0,0,-.062),'cahaya',.006,parent=bar); lathe('tombol',[(0,0),(.035,0),(.035,.02),(0,.02)],(.7,0,.098),'kenop',k=18,parent=bar)
mark('lampu',c0)
# ---------- drawers
QX,QY=2.79,2.68; o=box('laci',(1.26,1.48,2.95),(QX,QY,.03),'laci',.05,seg=4); box('laciT',(1.34,1.56,.13),(QX,QY,2.95),'laci',.045)
for i in range(3):
    c=box('rongga',(1.02,1.4,.78),(QX,QY-.1,.22+i*.92),None,0); c.hide_render=True; c.modifiers.clear(); bo=o.modifiers.new('bo','BOOLEAN'); bo.object=c; bo.solver='EXACT'; o.modifiers.move(len(o.modifiers)-1,i)
mark('diam')
for i in range(3):
    z=.2+i*.92; rbox('muka',(1.06,.12,.82),.045,(QX,QY-.74,z),'muka',.035); rbox('gagang',(.42,.1,.09),.04,(QX,QY-.84,z+.56),'laci',.025)
    box('dasar',(.94,1.2,.05),(QX,QY-.1,z+.06),'laci',.01); box('blk',(.94,.05,.5),(QX,QY+.48,z+.06),'laci',.01)
    for s in(-1,1): box('sisiL',(.05,1.2,.5),(QX+s*.46,QY-.1,z+.06),'laci',.01)
    mark(f'laci_{3-i}',(QX,QY-.74,z+.41))
# ---------- chair
e=empty((-1.5,-.3,0),(0,0,R(-22)))
prism('dudukK',rr(1.5,1.42,.32),.16,'gelap2',(0,0,1.42),bev=.06,seg=5,parent=e); prism('empuk',rr(1.46,1.38,.36),.34,'gelap',(0,0,1.56),bev=.155,seg=8,parent=e)
prism('sandar',rr(1.36,1.5,.36),.4,'gelap',(0,-.58,2.95),(R(97),0,0),.185,9,parent=e)
tube('tulang',[(0,-.35,1.46),(0,-.82,1.5),(0,-1.0,1.8),(0,-1.0,2.6)],.12,'gelap2',True,parent=e)
mark('kursi_atas',(-1.5,-.3,1.42))
lathe('poros',[(0,.5),(.13,.5),(.13,.95),(.085,.97),(.085,1.44),(0,1.44)],(0,0,0),'gelap2',bev=.015,parent=e)
for i in range(5):
    a=R(72*i+18); c_,s_=math.cos(a),math.sin(a); tube('kakiK',[(0,0,.6),(c_*.4,s_*.4,.56),(c_*.78,s_*.78,.36)],.085,'gelap2',True,parent=e)
    lathe('roda',[(0,-.09),(.15,-.09),(.15,.09),(0,.09)],(c_*.8,s_*.8,.18),'gelap',(R(90),0,a+R(30)),28,.035,parent=e)
mark('diam')
# ---------- garden
GZ=-1.28; o=lathe('taman',[(0,0),(6.55,0),(6.7,.09),(6.62,.24),(6.3,.3),(0,.3)],(cx,cy,GZ-.3),'rumput',k=80,bev=.05); o.scale=(.87,.79,1); o.location.x-=.35; o.location.y-=.2
def rock(x,y,s,seed):
    me=bpy.data.meshes.new('batu'); bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=2,radius=1); rnd=random.Random(seed)
    of=[(V((rnd.uniform(-1,1),rnd.uniform(-1,1),rnd.uniform(-1,1))).normalized(),rnd.uniform(-.16,.2)) for _ in range(7)]
    for v in bm.verts: v.co*=1+sum(k*max(0,v.co.normalized().dot(d))**2 for d,k in of)
    bm.to_mesh(me); bm.free(); o=bpy.data.objects.new('batu',me); col.objects.link(o); o.location=(x,y,GZ+s*.18); o.scale=(s,s*.8,s*.52); o.rotation_euler=(0,0,rnd.uniform(0,3)); o.data.materials.append(MAT['batu']); o.data.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); m=o.modifiers.new('s','SUBSURF'); m.levels=m.render_levels=1
def leaf(x,y,h,az,lean):
    vs=[];fs=[]; nu,nv=8,14
    for j in range(nv+1):
        t=j/nv; wd=.2*h*math.sin(math.pi*min(1,t*.93+.05))**.8*(1-t*.25)
        for i in range(nu+1): q=i/nu*2-1; vs.append((q*wd,.28*wd*q*q+lean*h*t*t,h*t))
    for j in range(nv):
        for i in range(nu): k=j*(nu+1)+i; fs.append((k,k+1,k+nu+2,k+nu+1))
    o=mesh('daun',vs,fs); o.data.materials.append(MAT['daun']); o.data.polygons.foreach_set('use_smooth',[True]*len(fs)); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.07; s.offset=0; b=o.modifiers.new('b','BEVEL'); b.width=.025; b.segments=2
    o.location=(x,y,GZ-.05); o.rotation_euler=(0,0,az)
mark('diam')
for q in((-2.35,-2.75,.5,1),(-.5,-2.75,.36,2),(4.5,-.5,.5,3),(4.5,1.5,.38,4),(2.05,-3.2,.44,5)): rock(*q); mark(f'batu_{q[3]}',(q[0],q[1],GZ))
for x,y,h,az,l in((-1.6,-2.6,1.2,.6,.1),(-1.35,-2.75,.85,1.3,.2),(-1.75,-2.9,.65,-.2,.2)): leaf(x,y,h,az,l)
mark('daun_1',(-1.55,-2.75,GZ))
for x,y,h,az,l in((4.35,.25,1.1,.9,.1),(4.5,.55,.8,1.6,.2),(4.35,.8,.6,.2,.2)): leaf(x,y,h,az,l)
mark('daun_2',(4.4,.5,GZ))
# ---------- signpost, parallel to the left wall
PX,PY=-3.85,-2.85
box('tiang',(.24,.24,5.5),(PX,PY,GZ-.1),'kayuZ',.06)
# Huruf papan sama dengan judul di web. Disalin dulu ke folder sementara, karena Blender menolak alamat yang terlalu panjang.
import shutil
F=os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../node_modules/@fontsource/cherry-bomb-one/files/cherry-bomb-one-latin-400-normal.woff2'))
font=bpy.data.fonts.load(shutil.copy('\\\\?\\'+F if os.name=='nt' else F,os.path.join(bpy.app.tempdir,'papan.woff2')))
for i,(t,tl) in enumerate((('Projects',3),('About',-3),('Contact',2))):
    mark('diam'); e=empty((PX+.2,PY,3.6-i*.98),(R(tl),0,0)); box('papanN',(.16,1.95,.74),(0,0,-.37),'kayuY',.05,parent=e)
    c=bpy.data.curves.new('teks','FONT'); c.body=t; c.size=.53; c.align_x='CENTER'; c.align_y='CENTER'; c.extrude=.018; c.bevel_depth=.006; c.bevel_resolution=1; c.resolution_u=4
    c.font=font
    o=bpy.data.objects.new('teks',c); col.objects.link(o); c.materials.append(MAT['huruf']); o.parent=e; o.location=(.1,0,.035); o.rotation_euler=(R(90),0,R(90)); mark(('papan_proyek','papan_tentang','papan_kontak')[i],(PX,PY,3.6-i*.98))
# ---------- tanaman tambahan (31 Des 2026). Ditaruh paling akhir supaya pola kayu benda lain tidak berubah
TANAM=set()
def tulip(n,x,y,isi):
    for dx,dy,h,m in isi:
        tube('tangkai',[(x+dx,y+dy,GZ-.05),(x+dx*1.15,y+dy*1.1,GZ+h*.55),(x+dx*1.3,y+dy*1.2,GZ+h)],.035,'daun',True)
        for i in range(3):
            a=R(120*i+40*dx*9); ball('kelopak',.17,(x+dx*1.3+.055*math.cos(a),y+dy*1.2+.055*math.sin(a),GZ+h+.12),m,(.78,.52,1.12),(0,.0,a+R(90)))
        leaf(x+dx*.8,y+dy*.8,h*.72,dx*7+1,.22)
    mark(n,(x,y,GZ)); TANAM.add(n)
tulip('tulip_1',.95,-2.95,((-.26,.05,.92,'marun'),(.05,-.12,.72,'emas'),(.3,.1,1.02,'marun')))
tulip('tulip_2',4.4,-1.75,((-.2,.2,.8,'emas'),(.12,-.08,.98,'marun'),(-.12,-.32,.66,'emas')))
tulip('tulip_3',-3.05,-3.15,((-.2,.1,.76,'marun'),(.16,-.04,.94,'emas')))
def semak(n,x,y,isi):
    for dx,dy,z,r in isi:
        me=bpy.data.meshes.new('semak'); bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=2,radius=r)
        for v in bm.verts: q=v.co.normalized(); v.co*=1+.035*math.sin(q.x*7+dx*9)*math.sin(q.y*6+q.z*5)
        bm.to_mesh(me); bm.free(); o=bpy.data.objects.new('semak',me); col.objects.link(o); o.location=(x+dx,y+dy,GZ+z); o.data.materials.append(MAT['hijau']); o.data.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    mark(n,(x,y,GZ)); TANAM.add(n)
semak('semak_1',-4.95,-1.55,((0,0,.36,.52),(.38,-.34,.24,.36),(-.1,-.5,.2,.3)))
semak('semak_2',4.62,2.75,((0,0,.34,.46),(.06,-.46,.24,.34),(-.05,.42,.22,.32)))
for x,y,h,az,l in((-.05,-3.5,.62,.9,.18),(.15,-3.62,.48,1.9,.2),(-.2,-3.66,.42,0,.2)): leaf(x,y,h,az,l)
mark('daun_4',(0,-3.6,GZ)); TANAM.add('daun_4')
mat('daunM','#4F8443',.75); mat('tulangM','#8DB26A',.75)
def bilah(s):
    """Daun monstera: jantung lebar dengan belahan membulat, melengkung ke bawah di ujung."""
    N=80; out=[]
    for i in range(N):
        a=2*math.pi*i/N; k=abs((a+math.pi)%(2*math.pi)-math.pi)   # 0 = ujung daun
        r=.52*(1+.12*math.exp(-(k/.3)**2)+.16*math.exp(-((k-2.4)/.5)**2)-.46*math.exp(-((k-math.pi)/.24)**2))
        for c,dp in((.66,.50),(1.2,.58),(1.74,.52)): r*=1-dp*math.exp(-(abs(k-c)/.075)**2.6)
        out.append(V((r*math.sin(a)*.98,.5+r*math.cos(a))))
    ins=[V((x,y)) for y in(.22,.4,.58,.76,.9) for x in(-.2,0,.2) if not(y>.85 and x)]
    v2,_,tri,*_=geometry.delaunay_2d_cdt(out+ins,[],[list(range(N))],1,1e-5)
    f=lambda x,y:.16*abs(x)**1.3-.30*max(0,y-.25)**2
    return [(p.x*s,p.y*s,f(p.x,p.y)*s) for p in v2],tri,f
def monstera(n,x,y,z0,isi,mulai=.05,tebal=.045,piv=None):
    """isi: (arah derajat, jauh, tinggi pangkal daun, besar daun, dongak derajat)"""
    for az,far,hi,s,dg_ in isi:
        a=R(az); d=V((math.cos(a),math.sin(a),0)); o0=V((x,y,z0)); q=o0+d*far+V((0,0,hi))
        tube('tangkai',[o0+d*mulai,o0+d*far*.45+V((0,0,hi*.62)),q],.028+.012*s,'tulangM',True)
        vs,tri,f=bilah(s); o=mesh('monstera',vs,tri)
        if sum(p.normal.z for p in o.data.polygons)<0: o.data.flip_normals()
        o.data.materials.append(MAT['daunM']); o.data.polygons.foreach_set('use_smooth',[True]*len(tri)); m=o.modifiers.new('s','SOLIDIFY'); m.thickness=tebal*s**.5; m.offset=0
        rot=(M.Rotation(a-math.pi/2,4,'Z')@M.Rotation(R(dg_),4,'X')).to_euler(); o.location=q-d*.03*s; o.rotation_euler=rot
        k=tube('tulangD',[(0,yy*s,f(0,yy)*s+.022*s**.5) for yy in(.08,.3,.5,.7,.86,.98)],.016*s+.004,'tulangM'); k.location=o.location; k.rotation_euler=rot
    mark(n,piv or (x,y,z0)); TANAM.add(n)
def pot(x,y,z,r,h,m):
    lathe('potbunga',[(0,0),(r*.74,0),(r*.93,h*.74),(r*1.06,h*.74),(r*1.06,h),(r*.9,h),(r*.86,h*.88),(0,h*.88)],(x,y,z),m,k=28,bev=.012*r/.25); lathe('tanahpot',[(0,h*.84),(r*.88,h*.84),(r*.88,h*.9),(0,h*.92)],(x,y,z),'gelap2',k=24)
# taman luar
monstera('monstera_taman',3.45,-2.62,GZ,((-100,.42,.62,.92,-24),(-12,.4,.8,.86,-20),(178,.42,.72,.86,-16),(80,.26,1.05,.76,20),(-48,.12,1.3,.92,-10)))
# ---------- rak bertema Jepang (1 Jan 2027): kotak pos, daruma, kucing hoki, konsol, bonsai, dan lonceng angin di jendela
for n,h,r in(('merahJ','#C23B2C',.6),('krem','#F7ECD8',.65),('emasJ','#DDA13A',.55),('navyJ','#34466B',.6),('batangJ','#7A4B32',.8),('hitamJ','#2E2530',.6),('daunJ1','#4F8644',.8),('daunJ2','#74A653',.8),('lumut','#5A7F3E',.9),('pinkJ','#E59A8E',.7),('kaca','#A9CFD6',.35)): mat(n,h,r)
mat('layarK','#F2B36B',.5,.9); mat('hati','#B8324A',.5,.5)
def grup(at,deg,s):
    e=empty(at,(0,0,R(deg))); e.scale=(s,s,s); return e,lambda p:M.LocRotScale(V(at),M.Rotation(R(deg),3,'Z'),V((s,s,s)))@V(p)
def lengkung(p,n):
    """Haluskan profil: Catmull-Rom lewat semua titik."""
    q=[V((*a,0)) for a in p]; q=[2*q[0]-q[1]]+q+[2*q[-1]-q[-2]]; out=[]
    for i in range(1,len(q)-2):
        for k in range(n):
            t=k/n; a,b,c,d=q[i-1:i+3]; v=.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3); out.append((max(v.x,0),v.y))
    return out+[p[-1]]
def garis(pts,r,m,par,rs=None,u=5,v=1):
    c=bpy.data.curves.new('garisJ','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=v; c.use_fill_caps=True; c.resolution_u=u; s=c.splines.new('BEZIER'); s.bezier_points.add(len(pts)-1)
    for i,(b,p) in enumerate(zip(s.bezier_points,pts)): b.co=p; b.handle_left_type=b.handle_right_type='AUTO'; b.radius=rs[i] if rs else 1
    o=bpy.data.objects.new('garisJ',c); col.objects.link(o); c.materials.append(MAT[m]); o.parent=par; return o
def bola(r,at,m,s=(1,1,1),rot=(0,0,0),par=None,n=2):
    me=bpy.data.meshes.new('bolaJ'); bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=n,radius=r); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new('bolaJ',me); col.objects.link(o)
    me.materials.append(MAT[m]); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); o.location=at; o.scale=s; o.rotation_euler=rot; o.parent=par; return o
TR=SZ+.2
# kotak pos + surat yang keluar dari celahnya
g,W=grup((.56,2.80,TR),26,.88)
lathe('kaki',[(0,0),(.25,0),(.25,.09),(0,.09)],(0,0,0),'hitamJ',k=32,bev=.018,parent=g); lathe('tabung',[(0,.08),(.2,.08),(.2,.72),(0,.72)],(0,0,0),'merahJ',k=32,bev=.01,parent=g)
lathe('topi',[(0,.7)]+lengkung([(.235,.7),(.258,.735),(.24,.79),(.16,.855),(.06,.89),(0,.895)],3),(0,0,0),'merahJ',k=32,parent=g); bola(.03,(0,0,.91),'merahJ',par=g,n=2)
box('bibir',(.235,.07,.08),(0,-.185,.56),'merahJ',.02,parent=g); box('celah',(.175,.02,.03),(0,-.215,.585),'hitamJ',.005,parent=g); rbox('plat',(.2,.2,.04),.025,(0,-.17,.36),'krem',.008,(R(90),0,0),parent=g)
for s,z in(((.11,.016,.018),.406),((.11,.016,.018),.369),((.02,.016,.08),.294)): box('pos',s,(0,-.213,z),'merahJ',.002,seg=1,parent=g)
mark('kotak_pos',(.56,2.80,TR)); box('surat',(.145,.2,.012),(0,-.1,.594),'krem',.003,seg=1,parent=g); bola(.02,(0,-.15,.607),'merahJ',(1,1,.3),par=g,n=1); mark('surat',W((0,-.1,.6)))
# daruma: bulat di bawah, jadi bisa bergoyang lalu tegak lagi
g,W=grup((1.17,2.88,TR),33,.84); lathe('badan',[(0,0)]+lengkung([(.17,.0),(.29,.065),(.365,.2),(.385,.34),(.355,.5),(.265,.635),(.13,.705),(0,.722)],3),(0,0,0),'merahJ',k=40,parent=g)
F=lambda x,z:-.19-.2*math.sqrt(max(0,1-(x/.25)**2-((z-.43)/.19)**2)); ball('muka',1,(0,-.19,.43),'krem',(.25,.2,.19),parent=g)
for s in(-1,1):
    bola(.042,(s*.095,F(.095,.44)+.012,.44),'hitamJ',(1,.6,1.1),par=g); bola(.012,(s*.095-.014,F(.095,.44)-.016,.46),'krem',par=g,n=1)
    garis([(s*x,F(x,z)-.004,z) for x,z in((.035,.5),(.1,.545),(.175,.5))],.021,'hitamJ',g,(.7,1.2,.5)); garis([(s*x,F(x,z)-.002,z) for x,z in((.06,.335),(.13,.345),(.19,.4))],.016,'hitamJ',g,(.6,1.2,.5))
    garis([(s*.1,-.345,.2),(s*.2,-.31,.17),(s*.27,-.25,.24),(s*.25,-.28,.31)],.014,'emasJ',g)
garis([(-.04,F(.04,.335)-.002,.335),(0,F(0,.325)-.002,.325),(.04,F(.04,.335)-.002,.335)],.011,'merahJ',g); garis([(0,-.362,.22),(0,-.335,.13),(0,-.28,.07)],.016,'emasJ',g); mark('daruma',(1.17,2.88,TR))
# kucing hoki, tangannya terpisah supaya bisa melambai
g,W=grup((1.95,2.98,TR),30,.87); lathe('badan',[(0,0)]+lengkung([(.2,0),(.275,.06),(.295,.18),(.262,.34),(.19,.47),(0,.52)],3),(0,0,0),'krem',k=32,parent=g); ball('kepala',.255,(0,-.01,.66),'krem',(1.12,.96,.9),parent=g)
for s in(-1,1):
    lathe('telinga',[(.1,0),(.072,.08),(.024,.148),(0,.156)],(s*.165,0,.81),'krem',(0,R(s*20),0),k=18,parent=g); bola(.045,(s*.17,-.06,.865),'pinkJ',(.8,.5,1.2),(0,R(s*20),0),g,1)
    garis([(s*.1-.045,-.245,.665),(s*.1,-.255,.7),(s*.1+.045,-.245,.665)],.012,'hitamJ',g); bola(.035,(s*.175,-.205,.6),'pinkJ',(1,.4,.7),par=g); bola(.085,(s*.13,-.2,.05),'krem',(1,1.2,.65),par=g)
bola(.018,(0,-.262,.635),'pinkJ',(1.3,.7,.8),par=g,n=1); garis([(-.04,-.25,.6),(-.02,-.258,.585),(0,-.262,.605),(.02,-.258,.585),(.04,-.25,.6)],.008,'hitamJ',g,u=3)
garis([(.2*math.cos(t),.19*math.sin(t)-.01,.465) for t in[2*math.pi*i/12 for i in range(13)]],.027,'merahJ',g,u=3); bola(.045,(0,-.225,.43),'emasJ',par=g)
garis([(.2,-.05,.36),(.24,-.2,.28),(.13,-.29,.25)],.062,'krem',g,v=3); ball('koban',.14,(.03,-.3,.22),'emasJ',(.72,.2,1.05),(0,R(-12),0),g); garis([(.02,-.332,.16),(.04,-.332,.28)],.011,'merahJ',g,u=2); mark('kucing',(1.95,2.98,TR))
garis([(-.16,-.01,.34),(-.25,-.06,.42),(-.31,-.1,.56),(-.325,-.12,.74)],.07,'krem',g,(1.05,1.05,1,.95),v=3); bola(.09,(-.325,-.13,.8),'krem',(1,.95,1.05),par=g,n=3)
for a_ in(-.035,.035): garis([(-.325+a_,-.212,.83),(-.325+a_,-.216,.795)],.007,'pinkJ',g,u=2)
mark('kucing_tangan',W((-.17,-.02,.35)))
# konsol genggam
g,W=grup((2.79,2.98,TR),28,.9); box('dudukan',(.5,.3,.06),(0,.02,0),'batangJ',.02,parent=g); box('dudukan',(.44,.05,.1),(0,-.1,.03),'batangJ',.02,parent=g); e=empty((0,-.02,.33),(R(-14),0,0)); e.parent=g; T9=(R(90),0,0)
rbox('badanK',(.78,.44,.1),.14,(0,.05,0),'navyJ',.028,T9,parent=e); rbox('bingkai',(.44,.32,.03),.03,(0,-.035,.01),'hitamJ',.008,T9,parent=e); rbox('layarK',(.39,.27,.012),.018,(0,-.056,.01),'layarK',.003,T9,parent=e)
H=[(1,0),(3,0),(3,1),(4,1),(4,0),(6,0),(6,1),(7,1),(7,3),(6,3),(6,4),(5,4),(5,5),(4,5),(4,6),(3,6),(3,5),(2,5),(2,4),(1,4),(1,3),(0,3),(0,1),(1,1)]
prism('hati',[((x-3.5)*.028,(3-y)*.028) for x,y in H][::-1],.01,'hati',(0,-.063,.01),T9,.001,1,e)
box('silang',(.1,.03,.034),(-.3,-.055,.023),'krem',.008,seg=2,parent=e); box('silang',(.034,.03,.1),(-.3,-.055,-.01),'krem',.008,seg=2,parent=e)
for x,z,m in((.33,.07,'merahJ'),(.27,.02,'emasJ')): bola(.034,(x,-.052,z),m,(1,.6,1),par=e)
for x in(-.3,.3): bola(.035,(x,-.05,-.1),'hitamJ',(1,.5,1),par=e)
mark('konsol',(2.79,2.98,TR))
# bonsai di atas laci
g,W=grup((2.79,2.66,3.08),20,1.04); box('pot',(.84,.52,.2),(0,0,.05),'navyJ',.04,seg=4,parent=g); rbox('bibirpot',(.92,.6,.055),.05,(0,0,.222),'navyJ',.018,parent=g)
for x in(-.3,.3): box('kakipot',(.12,.44,.06),(x,0,0),'navyJ',.015,seg=2,parent=g)
ball('lumut',.38,(0,0,.245),'lumut',(1.02,.6,.2),parent=g); bola(.08,(.24,-.14,.3),'batu',(1.2,1,.7),par=g); bola(.05,(.13,-.19,.29),'batu',(1.1,1,.7),par=g)
garis([(-.1,0,.24),(.02,0,.4),(.1,-.02,.56),(-.02,0,.74),(-.1,.02,.9),(0,.02,1.06)],.075,'batangJ',g,(1.55,1.08,.9,.75,.6,.35),v=3); garis([(.08,-.02,.55),(.22,-.05,.62),(.34,-.05,.68)],.04,'batangJ',g,(1,.8,.5),v=2); garis([(-.03,0,.75),(-.2,-.05,.8),(-.33,-.06,.84)],.038,'batangJ',g,(1,.8,.5),v=2)
RJ=random.Random(4)
def awanan(x,y,z,s):
    """Gumpalan daun: banyak bola pipih. Muka yang terkubur di bola lain dibuang."""
    B=[(V((x,y,z)),V((.27,.21,.1))*s,0)]
    for i in range(7): t=i*.9+RJ.random()*.3; r=(.1+RJ.random()*.025)*s; B.append((V((x+math.cos(t)*.17*s,y+math.sin(t)*.13*s,z+.045*s+RJ.random()*.02)),V((1.15,1.1,.75))*r,i%2))
    for i in range(3): t=i*2.09+.5; B.append((V((x+math.cos(t)*.075*s,y+math.sin(t)*.06*s,z+.092*s)),V((1.15,1.1,.72))*.105*s,1))
    bm=bmesh.new()
    for j,(c,q,w) in enumerate(B):
        b=bmesh.ops.create_icosphere(bm,subdivisions=3,radius=1)['verts']
        for v in b: v.co=c+V((v.co.x*q.x,v.co.y*q.y,v.co.z*q.z))
        dalam=lambda v:any(((v.co.x-a.x)/p.x)**2+((v.co.y-a.y)/p.y)**2+((v.co.z-a.z)/p.z)**2<.97 for i,(a,p,_) in enumerate(B) if i!=j)
        fs={f for v in b for f in v.link_faces}; di={v:dalam(v) for v in b}
        for f in fs: f.material_index=w; f.smooth=True
        bmesh.ops.delete(bm,geom=[f for f in fs if all(di[v] for v in f.verts)],context='FACES')
    me=bpy.data.meshes.new('awanan'); bm.to_mesh(me); bm.free(); me.materials.append(MAT['daunJ1']); me.materials.append(MAT['daunJ2']); o=bpy.data.objects.new('awanan',me); col.objects.link(o); o.parent=g
for a in((.36,-.05,.73,.8),(-.36,-.06,.89,.86),(.03,.02,1.13,1.02)): awanan(*a)
mark('bonsai',(2.79,2.66,3.08))
# lonceng angin di rel gorden, di depan jendela
LY=.42; g,W=grup((X0+.34,LY,6.12),58,1.45); garis([(0,.055,.0),(0,0,.055),(0,-.055,0),(0,0,-.055),(0,.055,0)],.011,'hitamJ',g,u=4); garis([(0,0,-.05),(0,0,-.17)],.008,'hitamJ',g,u=1)
lathe('genta',lengkung([(0,0),(.055,-.006),(.105,-.04),(.132,-.095),(.135,-.15),(.116,-.2)],2)+[(.104,-.2),(.118,-.15),(.1,-.06),(0,-.03)],(0,0,-.15),'kaca',k=28,parent=g); LG=lambda a,z,r:(r*math.sin(a),-r*math.cos(a),z)
for a0,z0,q in((-.35,-.245,1),(.62,-.285,.8),(-1.45,-.28,.8),(1.6,-.25,.9)):   # bunga sakura di genta
    for i in range(5): b_=R(72*i+90); bola(.0155*q,LG(a0+.021*q*math.cos(b_)/.13,z0+.021*q*math.sin(b_),.1325),'hati',(1,1,1),par=g,n=1)
    bola(.011*q,LG(a0,z0,.138),'krem',par=g,n=1)
garis([(.134*math.cos(t),.134*math.sin(t),-.325) for t in[2*math.pi*i/12 for i in range(13)]],.007,'navyJ',g,u=2,v=1); bola(.022,(0,0,-.36),'emasJ',par=g)
garis([(0,0,-.3),(0,0,-.47)],.006,'hitamJ',g,u=1); box('kertasL',(.12,.012,.3),(0,0,-.76),'merahJ',.004,(0,0,R(14)),1,g); box('pitaL',(.121,.016,.05),(0,0,-.54),'krem',.003,(0,0,R(14)),1,g); mark('lonceng',(X0+.34,LY,6.12))
JEPANG=('kotak_pos','surat','daruma','kucing','kucing_tangan','konsol','bonsai','lonceng'); TANAM|=set(JEPANG)
mark('diam')
for g_ in TANAM-set(JEPANG):
    for o in GR.get(g_,[]):
        if o.type=='CURVE': o.data.bevel_resolution=1; o.data.resolution_u=4
        if o.name.startswith('semak'): m=o.modifiers.new('s','SUBSURF'); m.render_levels=m.levels=0
        if o.name.startswith('kelopak'): m=o.modifiers.new('d','DECIMATE'); m.ratio=.25
        if o.name.startswith('daun'): o.modifiers.remove(o.modifiers['b']); m=o.modifiers.new('d','DECIMATE'); m.ratio=.6
# ---------- backdrop, light, camera
vs=[];fs=[]; prof=[(-60,0),(18,0),(24,1),(29,4),(33,9),(35,16),(36,60)]
import itertools
f=V((-1,1,0)).normalized(); r_=V((1,1,0)).normalized()
for d,z in prof:
    for s in(-80,80): p=f*d+r_*s; vs.append((p.x,p.y,z+GZ-.32))
fs=[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(prof)-1)]
o=mesh('latar',vs,fs); o.data.materials.append(MAT['latar']); o.data.polygons.foreach_set('use_smooth',[True]*len(fs)); s=o.modifiers.new('s','SUBSURF'); s.render_levels=3
wd=bpy.data.worlds.new('w'); sc.world=wd; wd.use_nodes=True; nt=wd.node_tree; sky=nt.nodes.new('ShaderNodeTexSky'); sky.sky_type='SINGLE_SCATTERING'; sky.sun_elevation=.6; sky.sun_rotation=float(A[4]) if len(A)>4 else .808; sky.sun_size=.289; sky.sun_intensity=.4; sc.view_settings.exposure=-.3
bg=nt.nodes['Background']; nt.links.new(sky.outputs[0],bg.inputs[0]); bg.inputs[1].default_value=.5
mark('latar')
l=bpy.data.lights.new('meja','AREA'); l.shape='RECTANGLE'; l.size=1.5; l.size_y=.14; l.energy=22; l.color=(1,.72,.4); lo=bpy.data.objects.new('meja',l); col.objects.link(lo); bpy.context.view_layer.update(); lo.matrix_world=bar.matrix_world@M.Translation((0,0,-.08))
# ---------- flatten: every piece becomes a plain mesh with its own procedural coordinates, then one object per group
dg=bpy.context.evaluated_depsgraph_get(); made={}; RT=random.Random(5)
for g,os_ in GR.items():
    if g=='_lewat': [random.random() for _ in range(12)]; continue
    parts=[]
    for o in os_:
        me=bpy.data.meshes.new_from_object(o.evaluated_get(dg),preserve_all_data_layers=True,depsgraph=dg); n=len(me.vertices)
        if n==0: continue
        if 'oco' not in me.attributes:
            a=me.attributes.new('oco','FLOAT_VECTOR','POINT'); a.data.foreach_set('vector',[k for v in me.vertices for k in v.co])
        r=(RT if g in TANAM else random).random()*9; a=me.attributes.new('ornd','FLOAT_VECTOR','POINT'); a.data.foreach_set('vector',[r]*(3*n))
        for q in list(me.uv_layers): me.uv_layers.remove(q)
        p=bpy.data.objects.new('p',me); p.matrix_world=o.matrix_world.copy(); parts.append(p)
    made[g]=parts
for o in [o for o in bpy.data.objects if o.type!='LIGHT' and not any(o in p for p in made.values())]: bpy.data.objects.remove(o)
for g,parts in made.items():
    bpy.ops.object.select_all(action='DESELECT')
    for p in parts: col.objects.link(p); p.select_set(True)
    bpy.context.view_layer.objects.active=parts[0]; bpy.ops.object.transform_apply(location=True,rotation=True,scale=True); bpy.ops.object.join() if len(parts)>1 else None
    o=bpy.context.view_layer.objects.active; o.name=g; o.data.name=g; p=PIV.get(g,V((0,0,0))); o.data.transform(M.Translation(-p)); o.location=p
lp=bpy.data.objects['laptop']; bm=bmesh.new(); bm.from_mesh(lp.data); nm=[m.name if m else '' for m in lp.data.materials]; bmesh.ops.delete(bm,geom=[f for f in bm.faces if nm[f.material_index] in('t1','t2','t3')],context='FACES'); bm.to_mesh(lp.data); bm.free()
print('SEGITIGA',sum(len(p.vertices)-2 for o in bpy.data.objects if o.type=='MESH' for p in o.data.polygons)); print('GRUP',{o.name:sum(len(p.vertices)-2 for p in o.data.polygons) for o in bpy.data.objects if o.type=='MESH'})
def cam(name,tgt,az,elv,dist,fov):
    c=bpy.data.cameras.new(name); c.sensor_fit='VERTICAL'; c.angle=R(fov); o=bpy.data.objects.new(name,c); col.objects.link(o)
    d=V((math.cos(R(elv))*math.cos(R(az)),math.cos(R(elv))*math.sin(R(az)),math.sin(R(elv)))); o.location=V(tgt)+d*dist; o.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler(); return o
C={'full':cam('full',(-.3,.3,2.3),-45,21,24.5,29.5),'dekat':cam('dekat',(-.3,2.4,3.75),-58,24,11.5,28),'rak':cam('rak',(1.75,2.8,5.1),-48,16,7.4,24),'jendela':cam('jendela',(-3.2,.5,5),-40,14,7.5,24)}
sc.render.engine='CYCLES'; p=bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type='OPTIX'; p.get_devices()
for d in p.devices: d.use=d.type=='OPTIX'
sc.cycles.device='GPU'; sc.cycles.samples=48; sc.cycles.use_denoising=True; sc.cycles.denoiser='OPENIMAGEDENOISE'
sc.view_settings.view_transform='AgX'; sc.render.image_settings.file_format='PNG'; sc.render.use_persistent_data=True
bpy.ops.file.pack_all(); bpy.ops.wm.save_as_mainfile(filepath=OUT)
