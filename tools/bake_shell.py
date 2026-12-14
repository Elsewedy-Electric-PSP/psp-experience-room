# Bake the room's light into the floor, wall faces and ceiling of the website's room.
# Run: blender -b PSP_Room_100_Animated.blend --python bake_shell.py -- <outdir> [samples]
# Blender coords = (x, -z, y) of the website's three.js coords. One plane per surface, matching room3d.js:
# floor and ceiling UV = (x/10.45, 1 - z/7.35); a wall face UV = (along the wall box from x1,z1, height / 3.2).
import bpy, bmesh, sys, os, json, math
import numpy as np

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = argv[0] if argv else os.path.dirname(bpy.data.filepath)
SAMPLES = int(argv[1]) if len(argv) > 1 else 512
ONLY = argv[2].split(',') if len(argv) > 2 else None
os.makedirs(OUT, exist_ok=True)
H, T, FW, FD = 3.2, 0.15, 10.45, 7.35
WALLS = [[0, 0, 0, 7.35, 1, 0], [0, 0, 7, 0, 0, 1], [7, 0, 7, 0.2, -1, 0], [7, 2, 8.2, 2, 0, 1], [9.8, 2, 10.45, 2, 0, 1],
         [10.45, 2, 10.45, 7.35, -1, 0], [0, 7.35, 10.45, 7.35, 0, -1],
         [3.3, 3.65, 7, 3.65, 0, 0, 1], [7, 1.8, 7, 3.65, 0, 0, 1]]

sc = bpy.context.scene
sc.render.engine = 'CYCLES'
try:
    prefs = bpy.context.preferences.addons['cycles'].preferences
    for t in ('OPTIX', 'CUDA'):
        try:
            prefs.compute_device_type = t; prefs.get_devices()
            if any(d.type == t for d in prefs.devices): break
        except TypeError: pass
    for d in prefs.devices: d.use = d.type != 'CPU'
    sc.cycles.device = 'GPU'
    print('DEVICE', prefs.compute_device_type, [d.name for d in prefs.devices if d.use])
except Exception as e: print('GPU setup failed', e)
sc.cycles.samples = SAMPLES
sc.cycles.sample_clamp_indirect = 3.0
sc.cycles.max_bounces = 6
sc.frame_set(1)
for n in ('Ground',):
    if n in bpy.data.objects: bpy.data.objects[n].hide_render = True  # an outdoor ground plane sits 1 cm above the floor

B = lambda x, y, z: (x, -z, y)

def plane(name, pts, uvs, normal, mat_src):
    me = bpy.data.meshes.new(name)
    me.from_pydata([B(*p) for p in pts], [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new(name='bake')
    for i, l in enumerate(me.loops): uv.data[i].uv = uvs[l.vertex_index]
    me.update()
    n = me.polygons[0].normal; want = B(*normal)
    if n.x * want[0] + n.y * want[1] + n.z * want[2] < 0: me.flip_normals()
    ob = bpy.data.objects.new(name, me); sc.collection.objects.link(ob)
    m = mat_src.copy(); m.name = name + ' bake'; ob.data.materials.append(m)
    return ob

targets = []  # (name, object, width px, height px)
fl = bpy.data.materials['Floor stone']; wm = bpy.data.materials['Wall panel']; cm = bpy.data.materials['Ceiling']
fuv = [(0, 1), (1, 1), (1, 0), (0, 0)]
targets.append(('floor', plane('bake floor', [(0, 0.001, 0), (FW, 0.001, 0), (FW, 0.001, FD), (0, 0.001, FD)], fuv, (0, 1, 0), fl), 1672, 1176))
targets.append(('ceil', plane('bake ceil', [(0, H - 0.001, 0), (FW, H - 0.001, 0), (FW, H - 0.001, FD), (0, H - 0.001, FD)], fuv, (0, -1, 0), cm), 1004, 706))
for i, w in enumerate(WALLS):
    x1, z1, x2, z2, nx, nz = w[:6]; two = len(w) > 6
    L = math.hypot(x2 - x1, z2 - z1); dx, dz = (x2 - x1) / L, (z2 - z1) / L; ext = 0 if two else T / 2
    lz = (-dz, dx)  # the wall box's local +z, in world x,z
    faces = [(1, 'a'), (-1, 'b')] if two else [(None, '')]
    for sg, suf in faces:
        if two: ox, oz, nrm = lz[0] * sg * T / 2, lz[1] * sg * T / 2, (lz[0] * sg, lz[1] * sg)
        else: ox, oz, nrm = 0, 0, (nx, nz)
        ox += nrm[0] * 0.001; oz += nrm[1] * 0.001
        ax, az = x1 - dx * ext + ox, z1 - dz * ext + oz; bx, bz = x2 + dx * ext + ox, z2 + dz * ext + oz
        pts = [(ax, 0, az), (bx, 0, bz), (bx, H, bz), (ax, H, az)]
        uvs = [(0, 0), (1, 0), (1, 1), (0, 1)]
        name = f'w{i}{suf}'
        targets.append((name, plane('bake ' + name, pts, uvs, (nrm[0], 0, nrm[1]), wm), max(64, round((L + 2 * ext) * 128)), 410))

info = {}
if os.path.exists(os.path.join(OUT, 'bake.json')):
    info = json.load(open(os.path.join(OUT, 'bake.json')))
for name, ob, W, Hh in targets:
    if ONLY and name not in ONLY: continue
    img = bpy.data.images.new('bake_' + name, W, Hh, float_buffer=True, alpha=False)
    m = ob.data.materials[0]; nt = m.node_tree
    node = nt.nodes.new('ShaderNodeTexImage'); node.image = img
    for n in nt.nodes: n.select = False
    node.select = True; nt.nodes.active = node
    bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob
    bpy.ops.object.bake(type='COMBINED', pass_filter={'DIRECT', 'INDIRECT', 'DIFFUSE', 'EMIT'}, margin=8, use_clear=True)
    px = np.array(img.pixels[:], dtype=np.float32).reshape(Hh, W, 4)
    img.filepath_raw = os.path.join(os.path.dirname(bpy.data.filepath), 'exr', name + '.exr'); os.makedirs(os.path.dirname(img.filepath_raw), exist_ok=True)
    img.file_format = 'OPEN_EXR'; img.save()
    rgb = px[..., :3]; lum = rgb @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)
    p = float(np.percentile(lum, 99.0)); gain = min(400.0, 0.9 / max(p, 1e-5))
    v = np.clip(rgb * gain, 0, 1); s = np.where(v <= 0.0031308, v * 12.92, 1.055 * np.power(v, 1 / 2.4) - 0.055)
    out = bpy.data.images.new('jpg_' + name, W, Hh, alpha=False)
    rgba = np.concatenate([s, np.ones((Hh, W, 1), np.float32)], axis=2)
    out.pixels.foreach_set(rgba.ravel())
    out.filepath_raw = os.path.join(OUT, name + '.jpg'); out.file_format = 'JPEG'
    out.save(quality=82)
    info[name] = {'gain': round(gain, 4), 'w': W, 'h': Hh, 'mean': round(float(lum.mean()), 5)}
    print('BAKED', name, W, Hh, 'gain', round(gain, 2), flush=True)
json.dump(info, open(os.path.join(OUT, 'bake.json'), 'w'), indent=1)
print('DONE', json.dumps(info))
