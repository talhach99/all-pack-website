import sys; sys.path.insert(0,'/home/claude/w'); src=open('/home/claude/w/prod.py').read().split("navy=mat('navy'")[0]
w,h,s,outn=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
sys.argv=['x','none',str(w),str(h),str(s),'x']; exec(src.replace("sc=reset(w,h,s,bg='#FFFFFF',strength=.38)","sc=reset(w,h,s,film=True,bg='#FFFFFF',strength=.55)"))
wh=mat('wh','#FAF9F6',.5,bump=.1,scale=300); foil=plain('fo','#C9CDD4',.3,.9); pill=plain('pi','#F7F5EF',.35); pill2=plain('pi2','#C4705A',.35)
def carton(x,y,r,f,sd): facebox(.62,.34,1.34,wh,artmat(f),artmat(sd),loc=(x,y,0),rot=r,bevel=.006)
carton(-.30,0,-.42,'ph1','ps1'); carton(.50,.34,-.42,'ph2','ps2')
# blister pack leaning on the front of the cartons
e=bpy.data.objects.new('e',None); sc.collection.objects.link(e); e.location=(.52,-.42,.012); e.rotation_euler=(0,0,.30)
box(.86,.40,.010,foil,parent=e,bevel=.004)
for i in range(5):
    for j in range(2):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=.064,segments=48,ring_count=24,location=(-.32+i*.16,-.095+j*.19,.014)); o=bpy.context.object; o.scale=(1,1,.55); o.parent=e; o.data.materials.append(pill if (i+j)%2 else pill2)
        for p in o.data.polygons: p.use_smooth=True
bpy.ops.mesh.primitive_plane_add(size=30); g=bpy.context.object; g.is_shadow_catcher=True
area((-5,-4,6),(0,0,.6),3.4,420,'#FFF9F0'); area((6,-3,4),(0,0,.6),5,120,'#E3ECFF'); area((1,5,5),(0,0,.6),6,200,'#FFFFFF',3); area((-6,-7,1.6),(0,0,.7),6,190,'#FFFFFF',4)
cam((.25,-7.4,2.3),(.16,0,.62),92)
render(f'/home/claude/w/r/{outn}.png')
