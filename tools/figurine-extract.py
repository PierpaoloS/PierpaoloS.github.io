import bpy, sys, time, numpy as np
from mathutils import Matrix
t0 = time.time()
def log(*a): print('LOG', round(time.time() - t0, 1), *a, flush=True)
OUT = sys.argv[sys.argv.index('--') + 1]
sc = bpy.context.scene
def inc(l):
    l.exclude = False; l.hide_viewport = False; l.collection.hide_viewport = False
    for k in l.children: inc(k)
for vl in sc.view_layers: inc(vl.layer_collection)
bpy.context.view_layer.update(); log('aperto')
def co(o):
    a = np.empty(len(o.data.vertices) * 3, np.float32); o.data.vertices.foreach_get('co', a)
    m = np.array(o.matrix_world); return a.reshape(-1, 3) @ m[:3, :3].T + m[:3, 3]
ob = sc.objects
c = co(ob['Cylinder']); lo, hi = c.min(0), c.max(0); d0 = hi[0] - lo[0]
s = ob['dice_rightSize.001']; v = co(s); zb, zt = v[:, 2].min(), v[:, 2].max()
b = v[v[:, 2] < zb + .04 * (zt - zb)]; bl, bh = b.min(0), b.max(0); k = d0 / (bh[0] - bl[0])
M = Matrix.Translation((0, 0, 0)) @ Matrix.Scale(k, 4) @ Matrix.Translation((-(bl[0] + bh[0]) / 2, -(bl[1] + bh[1]) / 2, -zb)) @ s.matrix_world
N = Matrix.Translation((-(lo[0] + hi[0]) / 2, -(lo[1] + hi[1]) / 2, -lo[2]))
new = bpy.data.scenes.new('S')
for o in list(ob):
    if o.type == 'MESH' and (len(o.name) <= 3 or o.name in ('fascio', 'dice_rightSize.001')):
        me = o.data.copy(); me.transform(M if o is s else N @ o.matrix_world); me.materials.clear()
        q = bpy.data.objects.new('p_' + o.name, me); new.collection.objects.link(q)
log('scala', k, 'altezza', (zt - zb) * k, 'diametro', d0)
bpy.data.libraries.write(OUT, {new}); log('scritto')
