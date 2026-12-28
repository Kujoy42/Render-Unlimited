import bpy, math, os
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.engine='CYCLES'
scene.cycles.samples=16
scene.cycles.device='CPU'
scene.cycles.use_denoising=True
scene.render.resolution_x=540; scene.render.resolution_y=960; scene.render.resolution_percentage=100
scene.render.fps=24; scene.frame_start=1; scene.frame_end=120
scene.render.image_settings.file_format='PNG'
BASE=os.path.dirname(os.path.abspath(__file__))
scene.render.filepath=os.path.join(BASE,"frames","f")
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
for f in range(1,121,10):
    t=(f-1)/24
    ball.location=(1.6*math.sin(t*1.8),0,1+abs(math.sin(t*3.2))*1.8)
    ball.keyframe_insert("location",frame=f)
# rotating cube
bpy.ops.mesh.primitive_cube_add(size=1.4,location=(-1.8,0.8,0.7))
cube=bpy.context.object; cube.data.materials.append(mat("cube",(0.2,0.6,1)))
for f in (1,120):
    cube.rotation_euler=(0,0,math.radians(360*(f-1)/119))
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
for f in (1,60,120):
    a=math.radians(-14+28*(f-1)/119)
    cam.location=(9*math.sin(a),-9*math.cos(a),3.2)
    cam.rotation_euler=(math.radians(82),0,a)
    cam.keyframe_insert("location",frame=f); cam.keyframe_insert("rotation_euler",frame=f)
bpy.ops.render.render(animation=True)
import subprocess, shutil
out=os.path.join(BASE,"blender-github.mp4")
if shutil.which("ffmpeg"):
    subprocess.run(["ffmpeg","-y","-framerate","24","-i",os.path.join(BASE,"frames","f%04d.png"),"-c:v","libx264","-pix_fmt","yuv420p","-r","24",out],check=True)
else:
    # encode pakai Video Sequencer Blender sendiri
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene
    sc.render.resolution_x=540; sc.render.resolution_y=960; sc.render.resolution_percentage=100
    sc.render.fps=24; sc.frame_start=1; sc.frame_end=120
    sc.render.image_settings.file_format='FFMPEG'
    sc.render.ffmpeg.format='MPEG4'; sc.render.ffmpeg.codec='H264'
    sc.render.filepath=os.path.join(BASE,"blender-github")
    if not sc.sequence_editor: sc.sequence_editor_create()
    strip=sc.sequence_editor.strips.new_image(name="frames",filepath=os.path.join(BASE,"frames","f0001.png"),channel=1,frame_start=1)
    for i in range(2,121): strip.elements.append(f"f{i:04d}.png")
    strip.frame_final_duration=120
    bpy.ops.render.render(animation=True)
    # Blender nambahin nomor frame di nama file, rapikan
    import glob
    cands=[f for f in glob.glob(os.path.join(BASE,"blender-github*.mp4")) if f!=out]
    if cands and not os.path.exists(out): os.rename(cands[0],out)
print("OK blender-github.mp4", os.path.exists(out))
