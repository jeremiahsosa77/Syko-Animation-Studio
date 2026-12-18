"""Single frame transfer study. Run with local .blender/python.exe."""
import bpy,json,time,math,numpy as np
from mathutils import Matrix
from pathlib import Path
p=Path(__file__).resolve().parent
data=json.loads((p/'.cache/probe.json').read_text())
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene
s.render.engine='CYCLES'
prefs=bpy.context.preferences.addons['cycles'].preferences
prefs.compute_device_type='OPTIX'
prefs.get_devices()
for d in prefs.devices:d.use=d.type=='OPTIX' and '4070' in d.name
gpu=[d.name for d in prefs.devices if d.use]
assert gpu
s.cycles.device='GPU'
s.cycles.samples=24
s.cycles.use_denoising=True
s.render.resolution_x,s.render.resolution_y,s.render.resolution_percentage=540,960,100
def add(block):
 o=bpy.data.objects.new(block.name,block)
 s.collection.objects.link(o)
 return o
cam=add(bpy.data.cameras.new('C'))
cam.matrix_world=Matrix(np.reshape(data['cam'],(4,4))).transposed()
cam.data.sensor_fit='VERTICAL'
cam.data.sensor_height=32
cam.data.lens=16/math.tan(math.radians(data['fov'])/2)
s.camera=cam
mesh=bpy.data.meshes.new('Mother')
mesh.from_pydata(np.array(data['v']).reshape(-1,3).tolist(),[],np.array(data['tri']).reshape(-1,3).tolist())
mesh.update()
mesh.polygons.foreach_set('use_smooth',np.ones(len(mesh.polygons),dtype=bool))
add(mesh)
col=mesh.color_attributes.new(name='Albedo',type='FLOAT_COLOR',domain='POINT')
col.data.foreach_set('color',np.array(data['c'],np.float32))
mat=bpy.data.materials.new('Diffuse transfer')
mesh.materials.append(mat)
mat.use_nodes=True
graph=mat.node_tree
vc=graph.nodes.new('ShaderNodeVertexColor')
vc.layer_name='Albedo'
bs=graph.nodes.get('Principled BSDF')
bs.inputs['Roughness'].default_value=.64
graph.links.new(vc.outputs[0],bs.inputs[0])
s.world=bpy.data.worlds.new('Neutral')
s.world.color=(.037,.067,.092)
for pos,color,power in data['l']:
 o=add(bpy.data.lights.new('Bulb','POINT'))
 o.location=pos;o.data.energy=power*21;o.data.color=color;o.data.shadow_soft_size=.23
s.render.filepath=str(p/'exports/Cycles.png')
start=time.perf_counter()
bpy.ops.render.render(write_still=True)
stats=dict(gpu=gpu,version=bpy.app.version_string,triangles=len(mesh.polygons),seconds=time.perf_counter()-start)
print(stats,flush=True)
(p/'.cache/cycles.json').write_text(json.dumps(stats))
