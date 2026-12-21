import sys; sys.path.insert(0,'/home/claude/w'); import lib, bmesh, random; from lib import *
from mathutils import noise as mn
name,w,h,s,outn=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),sys.argv[5]
sc=reset(w,h,s,bg='#FFFFFF',strength=.38); sc.view_settings.view_transform='Standard'
GOLD='#D9A243'
def artmat(n,rough=.42,foil=GOLD,metal=1,kraft=False,bump=.18):
    m=bpy.data.materials.new(n); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); N=nt.nodes.new; L=nt.links.new
    out=N('ShaderNodeOutputMaterial'); p=N('ShaderNodeBsdfPrincipled'); q=N('ShaderNodeBsdfPrincipled'); mx=N('ShaderNodeMixShader')
    c=N('ShaderNodeTexImage'); c.image=bpy.data.images.load(f'/home/claude/w/tex/{n}_c.png'); f=N('ShaderNodeTexImage'); f.image=bpy.data.images.load(f'/home/claude/w/tex/{n}_f.png'); f.image.colorspace_settings.name='Non-Color'
    p.inputs['Roughness'].default_value=rough; p.inputs['Specular IOR Level'].default_value=.28; q.inputs['Base Color'].default_value=srgb(foil); q.inputs['Metallic'].default_value=metal; q.inputs['Roughness'].default_value=(.4 if n=='ml' else .27) if metal else .6
    tc=N('ShaderNodeTexCoord'); no=N('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=260; no.inputs['Detail'].default_value=4; L(tc.outputs['Object'],no.inputs['Vector'])
    b=N('ShaderNodeBump'); b.inputs['Strength'].default_value=bump; b.inputs['Distance'].default_value=.002; L(no.outputs[0],b.inputs['Height']); L(b.outputs[0],p.inputs['Normal'])
    if kraft: kraftnodes(nt,p)
    else: L(c.outputs[0],p.inputs['Base Color'])
    L(f.outputs[0],mx.inputs[0]); L(p.outputs[0],mx.inputs[1]); L(q.outputs[0],mx.inputs[2]); L(mx.outputs[0],out.inputs[0]); return m
def kraftnodes(nt,p,col='#BD9160'):
    N=nt.nodes.new; L=nt.links.new; tc=N('ShaderNodeTexCoord')
    def nz(sc3,det):
        mp=N('ShaderNodeMapping'); mp.inputs['Scale'].default_value=sc3; n=N('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=1; n.inputs['Detail'].default_value=det; L(tc.outputs['Object'],mp.inputs[0]); L(mp.outputs[0],n.inputs['Vector']); return n
    a=nz((190,190,26),5); b=nz((3,3,3),3); r=N('ShaderNodeMix'); r.data_type='RGBA'; c=srgb(col); r.inputs[6].default_value=tuple(x*.74 for x in c[:3])+(1,); r.inputs[7].default_value=tuple(min(1,x*1.2) for x in c[:3])+(1,); L(a.outputs[0],r.inputs[0])
    r2=N('ShaderNodeMix'); r2.data_type='RGBA'; r2.blend_type='MULTIPLY'; r2.inputs[0].default_value=.28; L(r.outputs[2],r2.inputs[6]); L(b.outputs[0],r2.inputs[7]); L(r2.outputs[2],p.inputs['Base Color'])
    p.inputs['Roughness'].default_value=.8
    # faint flute lines showing through the liner
    wv=N('ShaderNodeTexWave'); wv.inputs['Scale'].default_value=9; wv.inputs['Distortion'].default_value=.3; wv.bands_direction='DIAGONAL' if False else 'X'; L(tc.outputs['Object'],wv.inputs['Vector'])
    bp=N('ShaderNodeBump'); bp.inputs['Strength'].default_value=.10; bp.inputs['Distance'].default_value=.004; L(wv.outputs[1],bp.inputs['Height']); L(bp.outputs[0],p.inputs['Normal'])
def kraftm(col='#BD9160',n='kr'):
    if n in lib._m: return lib._m[n]
    m=bpy.data.materials.new(n); m.use_nodes=True; nt=m.node_tree; p=nt.nodes['Principled BSDF']; kraftnodes(nt,p,col); lib._m[n]=m; return m
def flute(ax='X'):
    k='fl'+ax
    if k in lib._m: return lib._m[k]
    m=bpy.data.materials.new(k); m.use_nodes=True; nt=m.node_tree; p=nt.nodes['Principled BSDF']; tc=nt.nodes.new('ShaderNodeTexCoord'); wv=nt.nodes.new('ShaderNodeTexWave'); wv.bands_direction=ax; wv.inputs['Scale'].default_value=11
    r=nt.nodes.new('ShaderNodeMix'); r.data_type='RGBA'; r.inputs[6].default_value=srgb('#5E4124'); r.inputs[7].default_value=srgb('#C79F6E'); nt.links.new(tc.outputs['Object'],wv.inputs['Vector']); nt.links.new(wv.outputs[1],r.inputs[0]); nt.links.new(r.outputs[2],p.inputs['Base Color']); p.inputs['Roughness'].default_value=.9; lib._m[k]=m; return m
def lathe(prof,m,loc=(0,0,0),seg=128,parent=None):
    v=[];f=[]
    for r,z in prof:
        for i in range(seg): a=2*math.pi*i/seg; v.append((r*math.cos(a),r*math.sin(a),z))
    for j in range(len(prof)-1):
        for i in range(seg): k=(i+1)%seg; f.append((j*seg+i,j*seg+k,(j+1)*seg+k,(j+1)*seg+i))
    me=bpy.data.meshes.new('l'); me.from_pydata(v,[],f); me.update()
    for p in me.polygons: p.use_smooth=True
    o=link(bpy.data.objects.new('l',me),m,parent); o.location=loc; return o
def rnd(pts,r=.02,n=5):
    """round the corners of a profile"""
    out=[pts[0]]
    for a,b,c in zip(pts,pts[1:],pts[2:]):
        a,b,c=map(lambda q:Vector((q[0],q[1])),(a,b,c)); d1=(a-b);d2=(c-b); q=min(r,d1.length*.45,d2.length*.45); p1=b+d1.normalized()*q; p2=b+d2.normalized()*q
        for i in range(n+1): t=i/n; x=p1*(1-t)**2+b*2*t*(1-t)+p2*t*t; out.append((x.x,x.y))
    return out+[pts[-1]]
def plain(n,col,rough=.4,metal=0,coat=0,trans=0,ior=1.5):
    if n in lib._m: return lib._m[n]
    m=bpy.data.materials.new(n); m.use_nodes=True; p=m.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value=srgb(col); p.inputs['Roughness'].default_value=rough; p.inputs['Metallic'].default_value=metal; p.inputs['Coat Weight'].default_value=coat; p.inputs['Transmission Weight'].default_value=trans; p.inputs['IOR'].default_value=ior; lib._m[n]=m; return m
def bottle(x,y,z,k=1,parent=None,rot=0,label=True):
    e=bpy.data.objects.new('b',None); sc.collection.objects.link(e); e.location=(x,y,z); e.scale=(k,k,k); e.rotation_euler[2]=rot; e.parent=parent
    amb=plain('amber','#6A2B08',.06,0,1,.35); g=plain('gold','#D9A243',.22,1); bl=plain('rub','#14161D',.45)
    lathe(rnd([(0,0),(.19,0),(.19,.56),(.15,.63),(.075,.66),(.075,.72)],.03),amb,parent=e)
    lathe(rnd([(.0,.68),(.098,.68),(.098,.84),(0,.84)],.008),g,parent=e)
    lathe(rnd([(.0,.84),(.062,.84),(.06,.93),(.05,1.06),(.03,1.11),(0,1.115)],.02),bl,parent=e)
    if label:
        m=artmat('lab',.5); seg=96;v=[];f=[];me=bpy.data.meshes.new('lb')
        for zz in(.13,.47):
            for i in range(seg+1): a=-math.pi/2+(i/seg-.5)*2*math.pi*.96; v.append((.1915*math.cos(a),.1915*math.sin(a),zz))
        for i in range(seg): f.append((i,i+1,seg+2+i,seg+1+i))
        me.from_pydata(v,[],f); uv=me.uv_layers.new(name='u'); 
        for p in me.polygons:
            for li in p.loop_indices: vi=me.loops[li].vertex_index; uv.data[li].uv=((vi%(seg+1))/seg,vi//(seg+1))
            p.use_smooth=True
        link(bpy.data.objects.new('lb',me),m,e)
    return e
def jar(x,y,z,k=1,parent=None):
    e=bpy.data.objects.new('j',None); sc.collection.objects.link(e); e.location=(x,y,z); e.scale=(k,k,k); e.parent=parent
    lathe(rnd([(0,0),(.27,0),(.28,.26),(.24,.28)],.03),plain('opal','#FBF9F3',.16,0,1),parent=e); lathe(rnd([(0,.27),(.275,.27),(.275,.45),(0,.45)],.018),plain('gold','#D9A243',.22,1),parent=e); return e
def tissue(sx,sy,z,seed,col='#FBF9F4',amp=.1,parent=None,nn=110,loc=(0,0)):
    m=plain('tis'+col,col,.75); m.node_tree.nodes['Principled BSDF'].inputs['Subsurface Weight'].default_value=.0
    v=[];f=[]
    for j in range(nn+1):
        for i in range(nn+1):
            x=(i/nn-.5)*sx; y=(j/nn-.5)*sy; P=Vector((x*2.3+seed,y*2.3,seed*.7)); r=1-abs(mn.noise(P)*2); r2=1-abs(mn.noise(P*2.6+Vector((9,2,1)))*2); r3=1-abs(mn.noise(P*6)*2)
            v.append((x+mn.noise(P*1.7)*.05,y+mn.noise(P*1.7+Vector((5,5,5)))*.05,z+amp*(r*.6+r2*.35+r3*.12)))
    for j in range(nn):
        for i in range(nn): a=j*(nn+1)+i; f.append((a,a+1,a+nn+2,a+nn+1))
    o=mesh('tis',v,f,m,parent); o.location=(loc[0],loc[1],0)
    for p in o.data.polygons: p.use_smooth=True
    return o
def facebox(sx,sy,sz,base,front=None,right=None,top=None,loc=(0,0,0),rot=0,bevel=.004,parent=None):
    e=bpy.data.objects.new('fb',None); sc.collection.objects.link(e); e.location=loc; e.rotation_euler[2]=rot; e.parent=parent
    box(sx,sy,sz,base,parent=e,bevel=bevel); g=.0012;b=bevel*.9
    if front: quad(sx-2*b,sz-2*b,front,(0,-sy/2-g,sz/2),FRONT,e)
    if right: quad(sy-2*b,sz-2*b,right,(sx/2+g,0,sz/2),RIGHT,e)
    if top: quad(sx-2*b,sy-2*b,top,(0,0,sz+g),TOP,e)
    return e
def stage(col,rough=.6):
    m=plain('stage',col,rough); m.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value=.15
    v=[];f=[];prof=[(-14,0),(2.6,0)]+[(2.6+2*math.sin(a),2-2*math.cos(a)) for a in [i*math.pi/24 for i in range(1,13)]]+[(4.6,16)]
    for y,z in prof: v+=[(-30,y,z),(30,y,z)]
    for i in range(len(prof)-1): f.append((2*i,2*i+1,2*i+3,2*i+2))
    o=mesh('stg',v,f,m)
    for p in o.data.polygons: p.use_smooth=True
def sun(d,power,col='#FFF1DC',ang=1.6,window=True,at=(0,0,.6),sz=2.3):
    l=bpy.data.lights.new('s','SUN'); l.energy=power; l.angle=math.radians(ang); l.color=srgb(col)[:3]; o=bpy.data.objects.new('s',l); sc.collection.objects.link(o); D=Vector(d).normalized(); q=(-D).to_track_quat('-Z','Y'); o.rotation_euler=q.to_euler()
    if window:
        c=Vector(at)+D*9; bl=plain('blk','#000000',1); e=bpy.data.objects.new('g',None); sc.collection.objects.link(e); e.location=c; e.rotation_euler=q.to_euler()
        def bar(x0,y0,x1,y1): k=quad(x1-x0,y1-y0,bl,((x0+x1)/2,(y0+y1)/2,0),TOP,e); k.visible_camera=False; k.visible_glossy=False; k.visible_diffuse=False
        S=sz; bar(-9,S,9,12); bar(-9,-12,9,-S); bar(-12,-S,-S*1.05,S); bar(S*1.05,-S,12,S); bar(-.09,-S,.09,S); bar(-S*1.05,-.09,S*1.05,.09)
navy=mat('navy','#13235F',.46,bump=.18,scale=300,spec=.25); ivory=mat('ivory','#F1EBDD',.62,bump=.15,scale=300); white=mat('white','#F6F3EC',.5,bump=.12,scale=300)
def soft(big=520,fill=120,back=260,front=330):
    area((-7.4,-6.6,2.4),(0,0,.7),6,front*.8,'#FFFFFF',4)
    area((-5,-4,6.5),(0,0,.5),4,big,'#FFFBF4'); area((6,-3,4),(0,0,.5),5,fill,'#E8EFFF'); area((1.5,5,5.5),(0,0,.5),6,back,'#FFFFFF',3)

if name=='rigid':
    stage('#D8CFC0'); W,D=2.0,1.4; e=bpy.data.objects.new('e',None); sc.collection.objects.link(e); e.rotation_euler[2]=-.36; e.location=(.12,-.25,0)
    tray(W-.06,D-.06,.62,.05,navy,parent=e,inner=ivory,bevel=.007); quad(W-.09,.012,plain('gold','#D9A243',.22,1),(0,-(D-.06)/2-.0015,.56),FRONT,e)
    foam=mat('foam','#F3EDDF',.9,bump=.35,scale=120); ins=box(W-.165,D-.165,.36,foam,(0,0,.05),parent=e,bevel=0)
    for x,r in((-.56,.175),(.0,.175),(.55,.295)):
        bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=.6,vertices=96,location=(x,0,.40)); c=bpy.context.object; c.parent=e; c.hide_render=True; b=ins.modifiers.new('x','BOOLEAN'); b.object=c; b.operation='DIFFERENCE'; b.solver='EXACT'
    bottle(-.56,0,.11,.84,e); bottle(0,0,.11,.84,e); jar(.55,0,.13,1.0,e); mark(.62,decal('gf','#D9A243',.27),(0,-(D-.06)/2-.002,.29),FRONT,e)
    l=bpy.data.objects.new('l',None); sc.collection.objects.link(l); l.parent=e; hz=.5
    o=tray(W,D,hz,.05,navy,parent=l,inner=ivory,bevel=.008); o.rotation_euler[0]=math.pi; o.location=(0,0,hz); quad(W-.02,D-.02,artmat('lid'),(0,0,hz+.0014),TOP,l)
    l.location=(.12,1.02,.70); l.rotation_euler=(math.radians(72),0,.05)
    soft(340,90,150); sun((-.75,-.62,.95),1.5,at=(0,.2,.6),sz=2.0); cam((.35,-7.2,3.25),(.10,.22,.68),74)
if name=='carton':
    stage('#101E50',.55); f1,s1=artmat('fc1'),artmat('fs1')
    facebox(.62,.5,1.5,white,f1,s1,loc=(-.62,-.05,0),rot=-.42); facebox(.62,.5,1.5,navy,artmat('fc2'),None,loc=(.27,.50,0),rot=-.42); facebox(.62,.62,.62,white,artmat('fc3'),None,loc=(.86,-.46,0),rot=-.42)
    # tuck flap seams on the lids
    for x,y,sx,sy,z in((-.62,-.05,.62,.5,1.5),(.27,.50,.62,.5,1.5),(.86,-.46,.62,.62,.62)):
        g=bpy.data.objects.new('t',None); sc.collection.objects.link(g); g.location=(x,y,z); g.rotation_euler[2]=-.42; quad(sx-.03,.006,plain('seam','#6B6A68',.8),(0,-sy/2+.018,.0014),TOP,g)
    bottle(-.05,-.78,0,.76,rot=.05)
    area((-5,-4,6),(0,0,.6),3.6,560,'#FFF8EE'); area((6,-2.5,4),(0,0,.6),4,190,'#DCE6FF'); area((1,4.2,5),(0,0,.5),5,300,'#FFFFFF',2.5); area((-7.4,-6.6,1.6),(0,0,.7),6,290,'#FFFFFF',4); cam((.25,-7.4,2.15),(.12,0,.70),80)
if name=='mailer':
    stage('#E9E4DA'); W,D,H=2.2,1.5,.52; e=bpy.data.objects.new('e',None); sc.collection.objects.link(e); e.rotation_euler[2]=-.38; e.location=(0,-.25,0); kr=kraftm('#CBA577','kr2')
    b=tray(W,D,H,.045,white,parent=e,inner=navy,bevel=.006); mark(1.0,decal('ink','#13235F',.5,0),(0,-D/2-.0015,H/2),FRONT,e)
    l=bpy.data.objects.new('l',None); sc.collection.objects.link(l); l.parent=e; l.location=(0,D/2,H); l.rotation_euler[0]=math.radians(70)
    # lid opened: inner face towards the camera
    box(W-.02,.045,1.0,white,(0,0,0),parent=l,bevel=.004)  # placeholder thickness strip
    for c in list(l.children): bpy.data.objects.remove(c)
    L=box(W-.01,D,.04,white,(0,D/2,0),parent=l,bevel=.005); quad(W-.03,D-.02,artmat('ml',foil='#C98F34'),(0,D/2,.0415),TOP,l)
    box(W-.06,.035,.30,navy,(0,D-.02,.04),parent=l,bevel=.004)
    for sx in(-1,1): box(.03,D*.72,.26,navy,(sx*(W/2-.03),D*.46,.04),parent=l,bevel=.004)
    tissue(W-.14,D-.14,.24,3.1,parent=e,amp=.13); tissue(1.2,.9,.36,8.4,parent=e,amp=.10,loc=(-.32,.05))
    c=bpy.data.objects.new('c',None); sc.collection.objects.link(c); c.parent=e; c.location=(.42,-.12,.60); c.rotation_euler=(.16,-.05,.2); box(.95,.62,.012,white,(0,0,-.013),parent=c,bevel=.002); quad(.945,.615,artmat('card'),(0,0,.0006),TOP,c)
    soft(310,90,140,230); sun((-.8,-.6,1.0),1.5,at=(0,.2,.6),sz=2.0); cam((.35,-7.8,3.3),(.05,.28,.86),66)
if name=='bag':
    stage('#CFC5B5')
    def bag(x,y,rot,sx,sy,hz,m,art,rope,eye):
        e=bpy.data.objects.new('e',None); sc.collection.objects.link(e); e.location=(x,y,0); e.rotation_euler[2]=rot; X,Y=sx/2,sy/2; T=.72
        v=[(-X,-Y,0),(X,-Y,0),(X,Y,0),(-X,Y,0),(-X,-Y*T,hz),(X,-Y*T,hz),(X,Y*T,hz),(-X,Y*T,hz),(X-.10,0,hz),(-X+.10,0,hz),(X,0,0),(-X,0,0),(X,0,.42),(-X,0,.42)]
        f=[(0,1,5,4),(2,3,7,6),(3,2,10,1,0,11),(1,10,12),(10,2,12),(2,6,12),(6,8,12),(8,5,12),(5,1,12),(0,13,11),(11,13,3),(3,13,7),(7,13,9),(9,13,4),(4,13,0)]
        o=mesh('bag',v,f,m,e); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.009; so.offset=-1; bv=o.modifiers.new('b','BEVEL'); bv.width=.004; bv.segments=2
        tilt=math.atan((Y-Y*T)/hz); H=hz/math.cos(tilt); a=math.pi/2-tilt
        quad(sx-.006,H-.004,art,(0,-(Y+Y*T)/2-.0016,hz/2),(a,0,0),e)
        g=plain('gold','#D9A243',.22,1)
        for q in(-1,1):
            r=bpy.data.objects.new('r',None); 
            bpy.ops.mesh.primitive_torus_add(major_radius=.034,minor_radius=.009,location=(q*sx*.21,-Y*T-.012,hz-.10),rotation=(math.pi/2,0,0),major_segments=48); t=bpy.context.object; t.data.materials.append(g); t.parent=e
        for yy,dr in((-Y*T-.02,1),(Y*T-.02,-1)):
            cu=bpy.data.curves.new('h','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.017; cu.bevel_resolution=6; cu.resolution_u=40; sp=cu.splines.new('BEZIER'); sp.bezier_points.add(2)
            P=[(-sx*.21,yy,hz-.10),(0,yy-dr*.05,hz+.34),(sx*.21,yy,hz-.10)]; HL=[(-sx*.21,yy,hz-.25),(-sx*.13,yy-dr*.05,hz+.36),(sx*.22,yy,hz+.16)]; HR=[(-sx*.22,yy,hz+.16),(sx*.13,yy-dr*.05,hz+.36),(sx*.21,yy,hz-.25)]
            for bp,p,hl,hr in zip(sp.bezier_points,P,HL,HR): bp.co=p; bp.handle_left=hl; bp.handle_right=hr
            link(bpy.data.objects.new('h',cu),rope,e)
        # tissue peaks
        for k in range(7):
            a1=random.uniform(-.8,.8); xx=(k/6-.5)*sx*.72; hh=random.uniform(.12,.24); t=tissue(.30*sx,.42*sx,0,k*3.3+x*7,parent=e,amp=.035,nn=40); t.rotation_euler=(math.pi/2+random.uniform(-.12,.12),a1*.8,random.uniform(-.5,.5)); t.location=(xx,random.uniform(.0,.05),hz-.10+hh*.45)
        return e
    random.seed(5); rope=mat('rope','#D8B067',.7,bump=.9,scale=70); rn=mat('ropen','#1B2D70',.7,bump=.9,scale=70)
    bag(-.28,.18,-.36,1.2,.5,1.62,navy,artmat('bag1'),rope,None); bag(.82,-.42,-.36,.86,.4,1.1,white,artmat('bag2'),rn,None)
    soft(340,90,150); sun((-.8,-.6,.85),1.5,at=(0,.1,.9),sz=2.1); cam((.3,-7.8,2.2),(.12,0,.95),66)
if name=='ship':
    stage('#E4DFD5'); k=kraftm()
    def ctn(sx,sy,sz,a1,a2,loc,rot):
        e=bpy.data.objects.new('e',None); sc.collection.objects.link(e); e.location=loc; e.rotation_euler[2]=rot; t=.032
        box(sx,sy,sz-t,k,parent=e,bevel=.012); 
        for q in(-1,1):
            fl=box(sx+.004,sy/2-.006,t,k,(0,q*(sy/4+.001),sz-t+.001),parent=e,bevel=.005)
            for p in(1,): quad(sy/2-.03,t-.008,flute('Y'),(sx/2+.0036,q*(sy/4),sz-t/2),RIGHT,e)
        tp=plain('tape','#C8A06C',.18,0,.6); quad(sx+.004,.17,tp,(0,0,sz+.0022),TOP,e); quad(.17,.30,tp,(sx/2+.0042,0,sz-.15),RIGHT,e); quad(.17,.30,tp,(-sx/2-.0042,0,sz-.15),(math.pi/2,0,-math.pi/2),e)
        quad(sx-.03,sz-t-.03,artmat(a1,foil='#17286B',metal=0,kraft=True),(0,-sy/2-.0014,(sz-t)/2),FRONT,e); quad(sy-.03,sz-t-.03,artmat(a2,foil='#17286B',metal=0,kraft=True),(sx/2+.0014,0,(sz-t)/2),RIGHT,e)
        # manufacturer joint line on the side
        quad(.004,sz-t-.02,plain('jl','#7C5A35',.9),(sx/2+.002,sy/2-.09,(sz-t)/2),RIGHT,e)
    ctn(1.9,1.4,1.2,'sh1','sh2',(-.22,.25,0),-.42); ctn(1.25,.95,.8,'sh3','sh4',(-.10,.22,1.2),-.36); ctn(1.25,.95,.8,'sh3','sh4',(1.32,-.55,0),-.62)
    soft(380,110,150,230); sun((-.8,-.6,.9),1.6,at=(0,.1,.9),sz=2.3); cam((.4,-9.2,2.9),(.26,0,.90),70)
render(f'/home/claude/w/r/{outn}.png')
