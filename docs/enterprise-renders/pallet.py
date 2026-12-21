import sys; sys.path.insert(0,'/home/claude/w'); import lib; from lib import *
w,h,s=map(int,sys.argv[1:4])
sc=reset(w,h,s,film=True,bg='#FFFFFF',strength=.4)
k=mat('kraft','#BE9462',.78,bump=.5,scale=220,noise=.1); wood=mat('wood','#C9A678',.8,bump=.6,scale=60,noise=.18); ink=decal('ink','#14246B',.55,0); tape=mat('tape','#AF8450',.35); lab=mat('lab','#FAFAF7',.5); bar=mat('bar','#15171F',.6)
strap=mat('strap','#12205C',.35)
fl=mat('fl','#E9E6DF',.75)
v=[];f=[];prof=[(-14,0),(4,0)]+[(4+2.5*math.sin(a),2.5-2.5*math.cos(a)) for a in [i*math.pi/20 for i in range(1,11)]]+[(6.5,18)]
for y,z in prof: v+=[(-40,y,z),(40,y,z)]
for i in range(len(prof)-1): f.append((2*i,2*i+1,2*i+3,2*i+2))
o=mesh('cyc',[(-40,-14,0),(40,-14,0),(40,40,0),(-40,40,0)],[(0,1,2,3)],fl); o.is_shadow_catcher=True
for p in o.data.polygons: p.use_smooth=True
import random; random.seed(4)
def pal(px,py,rot,rows,skip=()):
    e=bpy.data.objects.new('e',None); bpy.context.scene.collection.objects.link(e); e.location=(px,py,0); e.rotation_euler[2]=rot
    PW,PD=2.4,2.0
    for i in range(7): box(.24,PD,.05,wood,(-PW/2+.12+i*(PW-.24)/6,0,.25),parent=e,bevel=.006)
    for yy in(-PD/2+.09,0,PD/2-.09):
        box(PW,.16,.05,wood,(0,yy,.2),parent=e,bevel=.006)
        for xx in(-PW/2+.12,0,PW/2-.12): box(.22,.16,.2,wood,(xx,yy,0),parent=e,bevel=.006)
    cw,cd,ch=.78,.98,.56
    for r in range(rows):
        for i in range(3):
            for j in range(2):
                if (r,i,j) in skip: continue
                jx,jy=random.uniform(-.006,.006),random.uniform(-.006,.006)
                x,y,z=(i-1)*.795+jx,(j-.5)*.995+jy,.302+r*.563
                box(cw,cd,ch,k,(x,y,z),parent=e,bevel=.012)
                quad(.075,cd+.001,tape,(x,y,z+ch+.0012),TOP,e)
                if j==0:
                    quad(.075,.13,tape,(x,y-cd/2-.0012,z+ch-.065),FRONT,e)
                    mark(.46,ink,(x,y-cd/2-.0015,z+.27),FRONT,e)
                    quad(.17,.11,lab,(x+.26,y-cd/2-.0015,z+.1),FRONT,e)
                    for q in range(13): quad(random.choice([.004,.007,.003]),.055,bar,(x+.19+q*.0115,y-cd/2-.0022,z+.11),FRONT,e)
                if i==2:
                    mark(.52,ink,(x+cw/2+.0015,y,z+.27),RIGHT,e)
    return e
pal(-.1,0,-.5,4); pal(3.6,1.7,-.5,4); pal(-3.7,2.3,-.5,3)
area((-6,-5,8),(0,0,1.3),5,820,'#FFFBF4'); area((7,-3,5),(0,0,1),5,220,'#E6EEFF')
cam((0,-10.5,2.7),(0.1,0,1.28),46)
render(f'/home/claude/w/r/{sys.argv[4]}.png')
