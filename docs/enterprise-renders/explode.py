import sys; sys.path.insert(0,'/home/claude/w'); import lib; from lib import *
w,h,s=map(int,sys.argv[1:4])
sc=reset(w,h,s,film=True,bg='#FFFFFF',strength=.5)
navy=mat('navy','#13246A',.5,spec=.2,bump=.2,scale=420); grey=mat('grey','#B9B2A4',.85,bump=.5,scale=260,noise=.1); ivory=mat('ivory','#F1EBDD',.65,bump=.15,scale=420)
foil=decal('foil','#D9A243',.28); gold=mat('gold','#D9A243',.28,1); wht=mat('wht','#F7F5F0',.6); foam=mat('foam','#F3EEE2',.95,bump=.3,scale=160)
glass=mat('amber','#5A2A0C',.08,spec=.6); cap=mat('cap','#D9A243',.3,1); jar=mat('jar','#FBFAF7',.25)
W,D=2.0,1.4
Z=[0,1.02,1.72,2.42,2.98]
# base box (navy outside, ivory inside)
tray(W-.05,D-.05,.62,.045,navy,(0,0,Z[0]),inner=ivory,bevel=.006)
mark(.8,foil,(0,-(D-.05)/2-.002,.30),FRONT)
# insert: slab with cut-outs via boolean
ins=box(W-.18,D-.18,.24,foam,(0,0,Z[1]),bevel=0)
def cyl(r,d,m,loc,bev=0,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=d,vertices=96,location=loc,rotation=rot); o=bpy.context.object; o.data.materials.append(m)
    for p in o.data.polygons: p.use_smooth=True
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=4; b.limit_method='ANGLE'; b.angle_limit=.9
    o.modifiers.new('n','WEIGHTED_NORMAL'); return o
for (x,r) in((-.5,.23),(.02,.17),(.52,.27)):
    c=cyl(r,.3,ivory,(x,0,Z[1]+.21)); c.hide_render=True; b=ins.modifiers.new('x','BOOLEAN'); b.object=c; b.operation='DIFFERENCE'; b.solver='EXACT'
bv=ins.modifiers.new('b','BEVEL'); bv.width=.006; bv.segments=2; bv.limit_method='ANGLE'
# rigid board lid shell (greyboard), open side down
def lidshell(z,m,t=.05,inner=None,hz=.40,W=W,D=D):
    o=tray(W,D,hz,t,m,(0,0,0),inner=inner,bevel=.006); o.rotation_euler[0]=math.pi; o.location=(0,0,z+hz); return o
lidshell(Z[2],grey,W=W-.02,D=D-.02,hz=.38)
# printed wrap: lid-shaped navy skin
lidshell(Z[3],navy,.012,wht,hz=.40)
z=Z[3]+.40+.0015
# foil: frame and mark floating
zf=Z[3]+.40+.2
mark(1.12,foil,(0,0,zf),TOP)
iw,idp,t=W-.2,D-.2,.014
for (sx,sy,ox,oy) in((iw,t,0,idp/2),(iw,t,0,-idp/2),(t,idp,iw/2,0),(t,idp,-iw/2,0)): quad(sx,sy,gold,(ox,oy,zf),TOP)
area((-5,-4,7),(0,0,1.5),4,480,'#FFFDF8'); area((5,-4,3),(0,0,1.5),4,140,'#E6EEFF'); area((2,8,7),(0,0,3),9,240,'#FFFFFF',5)
T=(0,0,1.45); d=Vector((-5.2,-8.4,5.6)); cam(tuple(Vector(T)+d),T,50,ortho=4.3)
render(f'/home/claude/w/r/{sys.argv[4]}.png')
from bpy_extras.object_utils import world_to_camera_view as wc
sc.view_layers[0].update()
for n,p in dict(foil=(iw/2,-idp/2,zf),wrap=(W/2,-D/2,Z[3]+.2),board=(W/2,-D/2,Z[2]+.2),insert=(W/2-.09,-D/2+.09,Z[1]+.12),base=(W/2-.025,-D/2+.025,.31),br=(W/2,D/2,.3)).items():
    q=wc(sc,sc.camera,Vector(p)); print('PT',n,round(q.x,4),round(1-q.y,4))
