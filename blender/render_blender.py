import bpy, math, os
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.engine='CYCLES'
scene.cycles.samples=4
scene.cycles.device='CPU'
scene.cycles.use_denoising=True
scene.render.resolution_x=360; scene.render.resolution_y=640; scene.render.resolution_percentage=100
scene.render.fps=24; scene.frame_start=1; scene.frame_end=72
try:
    scene.render.image_settings.media_type='VIDEO'
except Exception:
    pass
try:
    scene.render.image_settings.file_format='FFMPEG'
except Exception:
    pass
scene.render.ffmpeg.format='MPEG4'; scene.render.ffmpeg.codec='H264'
BASE=os.path.dirname(os.path.abspath(__file__))
scene.render.filepath=os.path.join(BASE,"blender-github")
world=bpy.data.worlds.new("W"); scene.world=world; world.use_nodes=True
world.node_tree.nodes["Background"].inputs[0].default_value=(0.02,0.03,0.10,1)
world.node_tree.nodes["Background"].inputs[1].default_value=0.6
def mat(name,color):
    m=bpy.data.materials.new(name); m.use_nodes=True
    m.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value=(*color,1)
    m.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value=0.35
    return m
# floor
bpy.ops.mesh.primitive_plane_add(size=20,location=(0,0,0))
bpy.context.object.data.materials.append(mat("floor",(0.08,0.09,0.18)))
# bouncing ball
bpy.ops.mesh.primitive_uv_sphere_add(radius=1,location=(0,0,1))
ball=bpy.context.object; ball.data.materials.append(mat("ball",(1,0.55,0.1)))
for f in range(1,73,6):
    t=(f-1)/24
    ball.location=(1.6*math.sin(t*1.8),0,1+abs(math.sin(t*3.2))*1.8)
    ball.keyframe_insert("location",frame=f)
# rotating cube
bpy.ops.mesh.primitive_cube_add(size=1.4,location=(-1.8,0.8,0.7))
cube=bpy.context.object; cube.data.materials.append(mat("cube",(0.2,0.6,1)))
for f in (1,72):
    cube.rotation_euler=(0,0,math.radians(360*(f-1)/71))
    cube.keyframe_insert("rotation_euler",frame=f)
# cone
bpy.ops.mesh.primitive_cone_add(radius1=0.8,depth=1.8,location=(1.9,0.9,0.9))
bpy.context.object.data.materials.append(mat("cone",(0.9,0.2,0.7)))
# text
bpy.ops.object.text_add(location=(0,-1.2,3.6),rotation=(math.radians(90),0,0))
txt=bpy.context.object; txt.data.body="BLENDER VIA GITHUB"; txt.data.align_x='CENTER'; txt.data.size=0.42
txt.data.materials.append(mat("text",(1,1,1)))
# light
bpy.ops.object.light_add(type='SUN',location=(4,-4,8)); bpy.context.object.data.energy=4
bpy.ops.object.light_add(type='POINT',location=(-4,-3,5)); bpy.context.object.data.energy=300
# camera orbit slight
bpy.ops.object.camera_add(location=(0,-9,3.2),rotation=(math.radians(82),0,0))
cam=bpy.context.object; scene.camera=cam; cam.data.lens=32
for f in (1,36,72):
    a=math.radians(-14+28*(f-1)/71)
    cam.location=(9*math.sin(a),-9*math.cos(a),3.2)
    cam.rotation_euler=(math.radians(82),0,a)
    cam.keyframe_insert("location",frame=f); cam.keyframe_insert("rotation_euler",frame=f)
bpy.ops.render.render(animation=True)
import glob
out=os.path.join(BASE,"blender-github.mp4")
cands=sorted(glob.glob(os.path.join(BASE,"blender-github*.mp4")))
print("hasil render:",cands)
for c in cands:
    if c!=out:
        os.replace(c,out); break
print("OK blender-github.mp4", os.path.exists(out))
