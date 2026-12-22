# Logo "SP" del portfolio (S piena dietro una P di vetro). Uso, con inter-b.ttf (Inter 720, da assets/fonts/inter.woff2) in DIR:
#   blender -b --factory-startup -P tools/logo-sp.py -- DIR light|dark OUT.png 1200 256 -14 8 .29 .16 .09 420 1.33
import bpy,sys,math
a=sys.argv[sys.argv.index('--')+1:];D,mode,out,res,spp=a[0],a[1],a[2],int(a[3]),int(a[4])
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene;sc.render.engine='CYCLES';c=sc.cycles
p=bpy.context.preferences.addons['cycles'].preferences;p.compute_device_type='OPTIX';p.get_devices()
for d in p.devices:d.use=d.type=='OPTIX'
c.device='GPU';c.samples=spp;c.use_denoising=True;c.max_bounces=24;c.transmission_bounces=24;c.transparent_max_bounces=24
sc.render.film_transparent=True;c.film_transparent_glass=True;c.film_transparent_roughness=.2
sc.view_settings.view_transform='Standard'
font=bpy.data.fonts.load(D+'/inter-b.ttf')
def letter(ch,ext,bev,loc,mat):
    cu=bpy.data.curves.new(ch,'FONT');cu.body=ch;cu.font=font;cu.size=2;cu.extrude=ext;cu.bevel_depth=bev;cu.bevel_resolution=12;cu.offset=-bev*.75;cu.resolution_u=32
    o=bpy.data.objects.new(ch,cu);sc.collection.objects.link(o);bpy.context.view_layer.objects.active=o;o.select_set(True)
    bpy.ops.object.convert(target='MESH');o=bpy.context.object;o.select_set(False)
    m=o.data;m.materials.clear();m.materials.append(mat)
    xs=[v.co.x for v in m.vertices];ys=[v.co.y for v in m.vertices];mx=(min(xs)+max(xs))/2;my=(min(ys)+max(ys))/2
    for v in m.vertices:v.co.x-=mx;v.co.y-=my
    for f in m.polygons:f.use_smooth=True
    w=o.modifiers.new('w','WEIGHTED_NORMAL');w.mode='FACE_AREA';w.weight=100;w.thresh=.001
    o.location=loc;print(ch,max(xs)-min(xs),max(ys)-min(ys));return o
def principled(n,**k):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=next(x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED')
    for q,v in k.items():
        q=q.replace('_',' ');b.inputs[q].default_value=v
    return m
ink=(.004,.004,.006,1) if mode=='light' else (.9,.91,.95,1)
s=principled('S',Base_Color=ink,Roughness=.35)
g=principled('G',Base_Color=(.80,.83,.88,1) if mode=='light' else (1,1,1,1),Roughness=0.0,IOR=1.5,Transmission_Weight=1.0,Thin_Film_Thickness=float(a[10]),Thin_Film_IOR=float(a[11]))
letter('S',.11,.018,(-float(a[7]),0,0),s)
letter('P',float(a[8])-.0,float(a[9]),(float(a[7]),0,.13+float(a[8])+float(a[9])+.03),g)
def area(loc,size,e,col):
    l=bpy.data.lights.new('a','AREA');l.size=size;l.energy=e;l.color=col;o=bpy.data.objects.new('a',l);o.location=loc;sc.collection.objects.link(o)
    from mathutils import Vector
    o.rotation_euler=(Vector((0,0,.3))-Vector(loc)).to_track_quat('-Z','Y').to_euler()
area((-3,3.4,4),2.2,260,(1,1,1));area((4,1.5,2.5),1.6,170,(.45,.65,1));area((2.5,-3.5,2.5),1.6,150,(1,.45,.75));area((-4,-1.5,2),1.4,110,(1,.8,.4))
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.5,.52,.58,1);w.node_tree.nodes['Background'].inputs[1].default_value=.22 if mode=='light' else .5
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co
cam.lens=135;ang=math.radians(float(a[5]) if len(a)>5 else 14);R=8.6
from mathutils import Vector,Matrix
T=Vector((.02,-.02,.25));el=math.radians(float(a[6]))
co.location=T+Vector((math.sin(ang)*math.cos(el),math.sin(el),math.cos(ang)*math.cos(el)))*R
z=(co.location-T).normalized();x=Vector((0,1,0)).cross(z).normalized();y=z.cross(x)
co.matrix_world=Matrix((( x.x,y.x,z.x,co.location.x),(x.y,y.y,z.y,co.location.y),(x.z,y.z,z.z,co.location.z),(0,0,0,1)))
sc.render.resolution_x=res;sc.render.resolution_y=int(res*.8);sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGBA';sc.render.filepath=out
bpy.ops.render.render(write_still=True)
