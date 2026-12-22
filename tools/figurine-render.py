"""Render della miniatura per il portfolio. blender -b --factory-startup -P statue.py -- statua.blend OUT test|print|turn [da a]"""
import bpy, sys, math
from mathutils import Vector
a = sys.argv[sys.argv.index('--') + 1:]
SRC, OUT, MODE = a[:3]; a = a[1:]
bpy.ops.wm.read_factory_settings(use_empty=True)
with bpy.data.libraries.load(SRC) as (f, t): t.objects = f.objects
sc = bpy.context.scene; keep = [o for o in t.objects if o.type == 'MESH']
for o in keep: sc.collection.objects.link(o)
cx = cy = z0 = 0

# plastica opaca con gli strati di stampa
m = bpy.data.materials.new('PLA'); m.use_nodes = True; nt = m.node_tree
b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
b.inputs['Base Color'].default_value = (.03, .10, .72, 1); b.inputs['Roughness'].default_value = .42
geo = nt.nodes.new('ShaderNodeNewGeometry'); w = nt.nodes.new('ShaderNodeTexWave'); w.bands_direction = 'Z'; w.inputs['Scale'].default_value = .62
bu = nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .16; bu.inputs['Distance'].default_value = .12
nt.links.new(geo.outputs['Position'], w.inputs['Vector']); nt.links.new(w.outputs['Color'], bu.inputs['Height']); nt.links.new(bu.outputs['Normal'], b.inputs['Normal'])
m2 = m.copy(); next(n for n in m2.node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Base Color'].default_value = (.86, .87, .9, 1)
for o in keep:
    o.hide_render = False; o.hide_viewport = False
    o.data.materials.append(m2 if len(o.name) <= 5 else m)

# scena: luci nuove, sfondo trasparente
C = Vector((cx, cy, z0 + 27))
rig = bpy.data.objects.new('rig', None); sc.collection.objects.link(rig); rig.location = (cx, cy, 0)


def area(loc, size, e, col):
    l = bpy.data.lights.new('q', 'AREA'); l.size = size; l.energy = e; l.color = col
    o = bpy.data.objects.new('q', l); sc.collection.objects.link(o); o.location = C + Vector(loc)
    o.rotation_euler = (C - o.location).to_track_quat('-Z', 'Y').to_euler()


area((-70, -80, 80), 60, 160000, (1, .97, .93)); area((90, -40, 30), 50, 60000, (.8, .88, 1)); area((30, 90, 70), 40, 130000, (1, 1, 1))
wd = bpy.data.worlds.new('w'); sc.world = wd; wd.use_nodes = True
bg = next(n for n in wd.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = (.75, .8, .9, 1); bg.inputs[1].default_value = .4

sc.render.engine = 'CYCLES'; cy_ = sc.cycles
pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'OPTIX'; pr.get_devices()
for d in pr.devices: d.use = d.type == 'OPTIX'
cy_.device = 'GPU'; cy_.samples = 64; cy_.use_denoising = True
sc.render.use_persistent_data = True
sc.render.film_transparent = True; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = 0
sc.render.image_settings.media_type = 'IMAGE'; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.render.resolution_percentage = 100
cam = bpy.data.cameras.new('q'); co = bpy.data.objects.new('q', cam); sc.collection.objects.link(co); sc.camera = co
cam.lens = 85; cam.clip_end = 9000


def look(az, el, dist, tgt):
    r, e = math.radians(az), math.radians(el)
    d = Vector((math.sin(r) * math.cos(e), -math.cos(r) * math.cos(e), math.sin(e)))
    co.location = tgt + d * dist; co.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()


def shot(name, w, h):
    sc.render.resolution_x = w; sc.render.resolution_y = h; sc.render.filepath = f'{OUT}/{name}.png'; bpy.ops.render.render(write_still=True)


T = Vector((cx, cy, z0 + 27.5))
if MODE == 'test':
    look(0, 10, 200, T); shot('t0', 480, 600); look(90, 12, 200, T); shot('t1', 480, 600); look(180, 12, 200, T); shot('t2', 480, 600)
elif MODE == 'print':
    look(-8, 7, 200, T); shot('print', 1000, 1250)
else:
    N = 36
    for i in range(int(a[2]), int(a[3])):
        look(i * 360 / N, 11, 178, T); shot(f'r{i:02d}', 480, 600)
