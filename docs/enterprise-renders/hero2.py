import sys; sys.path.insert(0,'/home/claude/w'); import lib; from lib import *
v=sys.argv[1]; w,h,s=map(int,sys.argv[2:5])
NAVY='#0A1433'
sc=reset(w,h,s,bg=NAVY,strength=.7)
lib.FOG=(NAVY,9.5,21)
phone=v=='phone'
lid=mat('lid','#14266E',.46,bump=.25,scale=420,spec=.16)
base=mat('base','#EFE8D8',.6,bump=.2,scale=420)
foil=decal('foil','#DB9F45',.3); gold=mat('gold','#DB9F45',.3,1)
floor=mat('floor','#0D1840',.6,spec=.08)
mesh('floor',[(-80,-20,0),(80,-20,0),(80,120,0),(-80,120,0)],[(0,1,2,3)],floor)
W,D=1.5,1.06; HB,HL=.42,.30
b=box(W-.05,D-.05,HB,base,bevel=.008); l=box(W,D,HL,lid,bevel=.012)
k=mark(.78,foil,(0,0,0),TOP)
# thin foil frame on lid
fr=[]
iw,idp,t=W-.16,D-.16,.007
for (sx,sy,ox,oy) in((iw,t,0,idp/2),(iw,t,0,-idp/2),(t,idp,iw/2,0),(t,idp,-iw/2,0)): fr.append((quad(sx,sy,gold,(0,0,0),TOP),ox,oy))
gx,gy=1.92,1.5; zt=.14+HL
for j in range(0,16):
    n=2+int(j*.9)
    for i in range(-n,n+1):
        x,y=i*gx,j*gy
        inst(b,(x,y,0)); inst(l,(x,y,.14)); inst(k,(x,y,zt+.0015))
        if j<7:
            for q,ox,oy in fr: inst(q,(x+ox,y+oy,zt+.0015))
for o in [b,l,k]+[q[0] for q in fr]: bpy.data.objects.remove(o)
area((0,15,9),(0,2.5,.4),24,1350,'#FFFFFF',5); area((-7,-1,5),(0,2,.3),4,640,'#FFFFFF'); area((7,-2,4),(0,2,.3),4,330,'#BFD2FF'); area((0,-8,2.2),(0,0,.2),6,210,'#FFFFFF',1.6)
if phone: cam((0,-6.2,4.6),(0,1.4,1.55),40,fstop=8,focus=7.4)
else: cam((0,-5.6,3.7),(0,1.3,1.62),40,fstop=5.6,focus=6.4)
render(f'/home/claude/w/r/{sys.argv[5]}.png')
