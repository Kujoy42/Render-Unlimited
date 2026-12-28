import math, os, subprocess
from PIL import Image, ImageDraw, ImageFont
W,H,FPS,DUR=720,1280,30,8
os.makedirs("frames",exist_ok=True)
def font(s):
    for p in ["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"]:
        if os.path.exists(p): return ImageFont.truetype(p,s)
    return ImageFont.load_default()
for i in range(FPS*DUR):
    t=i/FPS
    img=Image.new("RGB",(W,H),(10,12,28)); d=ImageDraw.Draw(img)
    for y in range(H):
        d.line([(0,y),(W,y)],fill=(10+int(20*y/H),12,28+int(40*y/H)))
    cx,cy=W//2+int(180*math.sin(t*1.6)),560+int(120*math.cos(t*2.1))
    r=90+int(25*math.sin(t*3))
    d.ellipse([cx-r,cy-r,cx+r,cy+r],fill=(255,170,40))
    d.ellipse([cx-30,cy-25,cx-5,cy],fill=(20,20,20)); d.ellipse([cx+5,cy-25,cx+30,cy],fill=(20,20,20))
    d.arc([cx-45,cy-10,cx+45,cy+55],0,180,fill=(20,20,20),width=7)
    scale=1+0.08*math.sin(t*2)
    d.text((W//2,180),"RENDER VIA GITHUB",font=font(54),fill=(255,255,255),anchor="mm")
    d.text((W//2,250),"Actions yang ngerender",font=font(36),fill=(160,200,255),anchor="mm")
    d.text((W//2,1050),f"detik {t:.1f}",font=font(40),fill=(255,255,255),anchor="mm")
    d.text((W//2,1180),"Satoshi x HG",font=font(30),fill=(200,200,220),anchor="mm")
    img.save(f"frames/f{i:04d}.png")
subprocess.run(["ffmpeg","-y","-framerate",str(FPS),"-i","frames/f%04d.png","-c:v","libx264","-pix_fmt","yuv420p","-r",str(FPS),"sample-github.mp4"],check=True)
print("OK sample-github.mp4")
