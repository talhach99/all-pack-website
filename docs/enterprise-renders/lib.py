import bpy, math, sys
from mathutils import Vector
MARK='/home/claude/w/tex/mark.png'; ASP=3360/565
def srgb(h):
    h=h.lstrip('#');c=[int(h[i:i+2],16)/255 for i in(0,2,4)]
    return tuple((x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x in c)+(1,)
def reset(w,h,s,film=False,bg='#0A1433',strength=1.0):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene; sc.render.engine='CYCLES'; c=sc.cycles
    c.device='CPU'; c.samples=s; c.use_adaptive_sampling=True; c.adaptive_threshold=.02
    c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'
    c.max_bounces=6; c.diffuse_bounces=3; c.glossy_bounces=3; c.transparent_max_bounces=12
    c.caustics_reflective=False; c.caustics_refractive=False
    sc.render.resolution_x=w; sc.render.resolution_y=h; sc.render.film_transparent=film
    sc.view_settings.view_transform='Standard'
    sc.render.threads_mode='AUTO'
    wd=bpy.data.worlds.new('w'); sc.world=wd; wd.use_nodes=True
    b=wd.node_tree.nodes.get('Background') or wd.node_tree.nodes.new('ShaderNodeBackground')
    out=wd.node_tree.nodes.get('World Output') or wd.node_tree.nodes.new('ShaderNodeOutputWorld')
    wd.node_tree.links.new(b.outputs[0],out.inputs[0])
    b.inputs[0].default_value=srgb(bg); b.inputs[1].default_value=strength
    return sc
FOG=None  # (hex,start,end)
def finish(nt,sh,out):
    if FOG:
        cd=nt.nodes.new('ShaderNodeCameraData'); mr=nt.nodes.new('ShaderNodeMapRange')
        mr.interpolation_type='SMOOTHSTEP'
        mr.inputs['From Min'].default_value=FOG[1]; mr.inputs['From Max'].default_value=FOG[2]
        nt.links.new(cd.outputs['View Distance'],mr.inputs['Value'])
        em=nt.nodes.new('ShaderNodeEmission'); em.inputs[0].default_value=srgb(FOG[0])
        lp=nt.nodes.new('ShaderNodeLightPath'); mu=nt.nodes.new('ShaderNodeMath'); mu.operation='MULTIPLY'
        nt.links.new(mr.outputs[0],mu.inputs[0]); nt.links.new(lp.outputs['Is Camera Ray'],mu.inputs[1])
        mx=nt.nodes.new('ShaderNodeMixShader'); nt.links.new(mu.outputs[0],mx.inputs[0]); nt.links.new(sh,mx.inputs[1]); nt.links.new(em.outputs[0],mx.inputs[2]); sh=mx.outputs[0]
    nt.links.new(sh,out.inputs[0])
_m={}
def clear(): _m.clear()
def mat(name,col,rough=.5,metal=0,bump=.0,scale=900,sheen=0,noise=0,spec=.5):
    if name in _m: return _m[name]
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear()
    out=nt.nodes.new('ShaderNodeOutputMaterial'); p=nt.nodes.new('ShaderNodeBsdfPrincipled')
    p.inputs['Base Color'].default_value=srgb(col); p.inputs['Roughness'].default_value=rough; p.inputs['Metallic'].default_value=metal
    p.inputs['Specular IOR Level'].default_value=spec
    if sheen: p.inputs['Sheen Weight'].default_value=sheen
    if bump or noise:
        tc=nt.nodes.new('ShaderNodeTexCoord'); n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=scale; n.inputs['Detail'].default_value=3
        nt.links.new(tc.outputs['Object'],n.inputs['Vector'])
        if bump:
            b=nt.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value=bump; b.inputs['Distance'].default_value=.002
            nt.links.new(n.outputs[0],b.inputs['Height']); nt.links.new(b.outputs[0],p.inputs['Normal'])
        if noise:
            r=nt.nodes.new('ShaderNodeMix'); r.data_type='RGBA'; c=srgb(col)
            r.inputs[6].default_value=tuple(x*(1-noise) for x in c[:3])+(1,); r.inputs[7].default_value=tuple(min(1,x*(1+noise)) for x in c[:3])+(1,)
            nt.links.new(n.outputs[0],r.inputs[0]); nt.links.new(r.outputs[2],p.inputs['Base Color'])
    finish(nt,p.outputs[0],out); _m[name]=m; return m
def decal(name,col,rough=.25,metal=1.0):
    if name in _m: return _m[name]
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear()
    out=nt.nodes.new('ShaderNodeOutputMaterial'); p=nt.nodes.new('ShaderNodeBsdfPrincipled')
    p.inputs['Base Color'].default_value=srgb(col); p.inputs['Roughness'].default_value=rough; p.inputs['Metallic'].default_value=metal
    im=nt.nodes.new('ShaderNodeTexImage'); im.image=bpy.data.images.load(MARK,check_existing=True); im.image.colorspace_settings.name='Non-Color'; im.extension='CLIP'
    t=nt.nodes.new('ShaderNodeBsdfTransparent'); 
    # fog applies to the foil only
    o2=nt.nodes.new('ShaderNodeMixShader'); 
    class O: inputs=[o2.inputs[2]]
    finish(nt,p.outputs[0],O)
    nt.links.new(im.outputs[0],o2.inputs[0]); nt.links.new(t.outputs[0],o2.inputs[1]); nt.links.new(o2.outputs[0],out.inputs[0])
    _m[name]=m; return m
def link(o,m,parent=None):
    bpy.context.scene.collection.objects.link(o)
    if m: o.data.materials.append(m)
    if parent: o.parent=parent
    return o
def mesh(name,v,f,m,parent=None,bevel=0,seg=3,smooth=False):
    me=bpy.data.meshes.new(name); me.from_pydata(v,[],f); me.update(); o=link(bpy.data.objects.new(name,me),m,parent)
    if bevel:
        b=o.modifiers.new('b','BEVEL'); b.width=bevel; b.segments=seg; b.limit_method='ANGLE'; b.angle_limit=.6
        for p in me.polygons: p.use_smooth=True
        wn=o.modifiers.new('n','WEIGHTED_NORMAL'); wn.keep_sharp=False
    return o
def box(sx,sy,sz,m,loc=(0,0,0),rot=0,parent=None,bevel=.008,name='box'):
    x,y=sx/2,sy/2; v=[(-x,-y,0),(x,-y,0),(x,y,0),(-x,y,0),(-x,-y,sz),(x,-y,sz),(x,y,sz),(-x,y,sz)]
    f=[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]
    o=mesh(name,v,f,m,parent,bevel); o.location=loc; o.rotation_euler[2]=rot; return o
def tray(sx,sy,sz,t,m,loc=(0,0,0),parent=None,bevel=.004,inner=None):
    """open box: floor at z=0, walls up to sz, thickness t"""
    x,y=sx/2,sy/2; a,b=x-t,y-t
    v=[(-x,-y,0),(x,-y,0),(x,y,0),(-x,y,0),(-x,-y,sz),(x,-y,sz),(x,y,sz),(-x,y,sz),(-a,-b,sz),(a,-b,sz),(a,b,sz),(-a,b,sz),(-a,-b,t),(a,-b,t),(a,b,t),(-a,b,t)]
    f=[(3,2,1,0),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,9,8),(5,6,10,9),(6,7,11,10),(7,4,8,11),(8,9,13,12),(9,10,14,13),(10,11,15,14),(11,8,12,15),(12,13,14,15)]
    o=mesh('tray',v,f,m,parent,bevel); o.location=loc
    if inner:
        o.data.materials.append(inner)
        for i in range(9,14): o.data.polygons[i].material_index=1
    return o
def quad(w,h,m,loc,rot,parent=None):
    v=[(-w/2,-h/2,0),(w/2,-h/2,0),(w/2,h/2,0),(-w/2,h/2,0)]
    me=bpy.data.meshes.new('q'); me.from_pydata(v,[],[(0,1,2,3)]); uv=me.uv_layers.new(name='u')
    for i,c in enumerate([(0,0),(1,0),(1,1),(0,1)]): uv.data[i].uv=c
    o=link(bpy.data.objects.new('q',me),m,parent); o.location=loc; o.rotation_euler=rot; return o
FRONT=(math.pi/2,0,0); TOP=(0,0,0); RIGHT=(math.pi/2,0,math.pi/2)
def mark(w,m,loc,rot,parent=None): return quad(w,w/ASP,m,loc,rot,parent)
def area(loc,target,size,power,col='#FFFFFF',sy=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.size=size; l.color=srgb(col)[:3]
    if sy: l.shape='RECTANGLE'; l.size_y=sy
    o=bpy.data.objects.new('a',l); bpy.context.scene.collection.objects.link(o); o.location=loc
    o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def cam(loc,target,lens=50,ortho=None,fstop=None,focus=None,shift=(0,0)):
    c=bpy.data.cameras.new('c'); c.lens=lens; o=bpy.data.objects.new('c',c); bpy.context.scene.collection.objects.link(o)
    o.location=loc; o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    if ortho: c.type='ORTHO'; c.ortho_scale=ortho
    if fstop: c.dof.use_dof=True; c.dof.aperture_fstop=fstop; c.dof.focus_distance=focus
    c.shift_x,c.shift_y=shift; bpy.context.scene.camera=o; return o
def inst(o,loc,rot=0):
    n=o.copy(); bpy.context.scene.collection.objects.link(n); n.parent=None; n.location=loc; n.rotation_euler=o.rotation_euler.copy(); return n
def render(path,fmt='PNG'):
    s=bpy.context.scene.render; s.image_settings.file_format=fmt
    s.image_settings.color_mode='RGBA' if s.film_transparent else 'RGB'
    s.filepath=path; bpy.ops.render.render(write_still=True)
