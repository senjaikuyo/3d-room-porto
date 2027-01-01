"""Gambar motif alas meja (naga + awan) dan gorden (tulip). Semua digambar dari nol."""
import math, sys, random
from PIL import Image, ImageDraw
OUT=sys.argv[1]
def cr(P,n=40):
    P=[P[0]]+P+[P[-1]]; o=[]
    for a,b,c,d in zip(P,P[1:],P[2:],P[3:]):
        for i in range(n):
            t=i/n; o.append(tuple(.5*((2*b[k])+(-a[k]+c[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(-a[k]+3*b[k]-3*c[k]+d[k])*t**3) for k in range(len(b))))
    return o+[P[-1]]
# ---------------- alas meja: 3.75 x 1.5
U=1000; W,H=3750,1500; im=Image.new('RGB',(W,H),'#2F3D66'); d=ImageDraw.Draw(im)
px=lambda x,y:((x+1.875)*U,(.75-y)*U)
def dot(x,y,r,c): a,b=px(x,y); d.ellipse((a-r*U,b-r*U,a+r*U,b+r*U),fill=c)
def stroke(P,r0,r1,c,n=40):
    P=cr(P,n); 
    for i,p in enumerate(P): dot(p[0],p[1],r0+(r1-r0)*i/len(P),c)
def poly(P,c): d.polygon([px(*p) for p in P],fill=c)
L,F,B,G,C='#98A6CC','#455889','#7484B4','#C99A50','#E6D2AC'
def cloud(x,y,s,m=1):
    for ox,oy,q in((0,0,1),(.27,-.03,.72),(-.25,-.04,.68)):
        P=[]
        for i in range(60): a=i/59*3.5*math.pi; r=.15*q*s*(1-i/64); P.append((x+m*(ox*s+r*math.cos(a+2.8)),y+oy*s+r*math.sin(a+2.8)))
        stroke(P,.013*s,.013*s,C,6)
    stroke([(x-.44*s*m,y-.15*s),(x,y-.19*s),(x+.46*s*m,y-.15*s)],.013*s,.013*s,C)
d.rounded_rectangle((45,45,W-45,H-45),120,outline=C,width=9)
body=[(-1.55,.4),(-1.36,.3),(-1.52,.02),(-1.62,-.28),(-1.3,-.46),(-.75,-.4),(-.2,-.05),(.35,.2),(.82,.05),(.95,-.36),(1.3,-.52),(1.6,-.32),(1.52,-.02),(1.3,.12)]
P=cr(body,60); N=len(P); rad=lambda t:.022+.092*min(1,t*3.2)*(1-.18*max(0,(t-.8)/.2))
nrm=[]
for i in range(N):
    a,b=P[max(0,i-2)],P[min(N-1,i+2)]; l=math.hypot(b[0]-a[0],b[1]-a[1]) or 1; nrm.append((-(b[1]-a[1])/l,(b[0]-a[0])/l))
for i in range(14,N-20,17):                                             # sirip punggung
    t=i/N; r=rad(t); (x,y),(nx,ny)=P[i],nrm[i]; tx,ty=ny,-nx; h=r*.95
    poly([(x+nx*r*.8-tx*r*.55,y+ny*r*.8-ty*r*.55),(x+nx*(r+h*.75)-tx*r*.45,y+ny*(r+h*.75)-ty*r*.45),(x+nx*r*.8+tx*r*.55,y+ny*r*.8+ty*r*.55)],G)
for i,p in enumerate(P): dot(p[0],p[1],rad(i/N)+.014,L)
for i,p in enumerate(P): dot(p[0],p[1],rad(i/N),F)
for i in range(30,N-24,11):                                             # sisik
    t=i/N; r=rad(t); (x,y),(nx,ny)=P[i],nrm[i]; tx,ty=ny,-nx
    for k in(-.05,.5):
        c=(x+nx*r*k,y+ny*r*k); s=r*.34; stroke([(c[0]+nx*s-tx*s*.2,c[1]+ny*s-ty*s*.2),(c[0]+tx*s*.75,c[1]+ty*s*.75),(c[0]-nx*s-tx*s*.2,c[1]-ny*s-ty*s*.2)],.0052,.0052,B,8)
for i in range(24,N-24,7):                                              # perut
    r=rad(i/N); (x,y),(nx,ny)=P[i],nrm[i]; stroke([(x-nx*r*.55,y-ny*r*.55),(x-nx*r*.96,y-ny*r*.96)],.0085,.0085,C,8)
for a in((-1.55,.4,-.25,.12),(-1.55,.4,-.12,.2),(-1.55,.4,-.17,.0)): stroke([(a[0]+.03,a[1]-.02),(a[0]+a[2]*.55,a[1]+a[3]*.9),(a[0]+a[2]*.7,a[1]+a[3]*1.15)],.034,.004,G,20)
for x,y,s in((-1.42,-.4,-1),(1.12,-.47,1)):                              # kaki
    stroke([(x,y),(x+.1*s,y-.09),(x+.02*s,y-.17)],.05,.034,L); stroke([(x,y),(x+.1*s,y-.09),(x+.02*s,y-.17)],.038,.022,F)
    for k in(-1,0,1): stroke([(x+.02*s,y-.17),(x+.02*s+k*.055,y-.215)],.014,.004,C,12)
hx,hy=1.27,.24                                                          # kepala menghadap kiri
for a,l in((20,.33),(48,.34),(76,.27),(-10,.3),(-38,.25)): q=math.radians(a); stroke([(hx+.06,hy),(hx+l*.6*math.cos(q),hy+l*.6*math.sin(q)+.02),(hx+l*math.cos(q+.35),hy+l*math.sin(q+.35))],.062,.004,G,24)
for o,c in((.014,L),(0,F)):
    for x,y,r in((hx,hy,.15),(hx-.1,hy-.03,.115),(hx-.2,hy-.055,.092),(hx-.27,hy-.05,.07)): dot(x,y,r+o,c)
for k in(0,.075): stroke([(hx+.02+k,hy+.13),(hx+.07+k,hy+.25),(hx+.17+k,hy+.31)],.026,.006,C,24)
stroke([(hx-.32,hy-.09),(hx-.2,hy-.115),(hx-.07,hy-.09),(hx-.03,hy-.05)],.0075,.0075,C)
dot(hx-.07,hy+.045,.038,C); dot(hx-.078,hy+.04,.02,'#2A2E4A'); stroke([(hx-.13,hy+.09),(hx-.07,hy+.105),(hx-.01,hy+.085)],.012,.006,G); dot(hx-.29,hy-.02,.011,C)
stroke([(hx-.27,hy-.06),(hx-.36,hy+.04),(hx-.33,hy+.17),(hx-.42,hy+.25)],.011,.003,C); stroke([(hx-.25,hy-.1),(hx-.36,hy-.15),(hx-.43,hy-.08)],.01,.003,C)
cloud(-1.12,.58,.36); cloud(1.0,.6,.33)
im.resize((W//2,H//2),Image.LANCZOS).save(OUT+'/alas.png')
# ---------------- gorden: u selebar kain, v dari atas ke bawah
W,H=2350,3400; im=Image.new('RGB',(W*2,H*2),'#D8922A'); d=ImageDraw.Draw(im); K=2; rnd=random.Random(5)
def line(P,w,c):
    for p in cr(P,30): d.ellipse(((p[0]-w)*K,(p[1]-w)*K,(p[0]+w)*K,(p[1]+w)*K),fill=c)
def tulip(x,y,s,c,c2):
    line([(x,y),(x+10*s,y+90*s),(x-6*s,y+190*s)],4*s,'#9A6A1E')
    for m in(-1,1): d.polygon([(a*K,b*K) for a,b in cr([(x+4*s,y+165*s),(x+m*42*s,y+100*s),(x+m*52*s,y+48*s),(x+m*20*s,y+95*s),(x+4*s,y+165*s)],12)],fill='#A8761F')
    for m in(-1,1): d.polygon([(a*K,b*K) for a,b in cr([(x,y+8*s),(x+m*38*s,y-14*s),(x+m*32*s,y-82*s),(x+m*6*s,y-40*s),(x,y+8*s)],14)],fill=c2)
    d.polygon([(a*K,b*K) for a,b in cr([(x,y+10*s),(x+24*s,y-24*s),(x,y-88*s),(x-24*s,y-24*s),(x,y+10*s)],14)],fill=c)
for r in range(9):
    for q in range(5): tulip((q+.25)*W/5,190+r*375+(q%2)*180,1.25,'#A83A44','#8E2C40')
d.rectangle((0,(H-150)*K,W*K,H*K),fill='#96304A'); d.rectangle((0,(H-172)*K,W*K,(H-160)*K),fill='#E8C27A')
im.resize((W//2,H//2),Image.LANCZOS).save(OUT+'/gorden.png')
