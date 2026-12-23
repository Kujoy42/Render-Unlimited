import base64, subprocess, numpy as np, os
SR=48000; DUR=30.0
if not os.path.exists('narration.mp3'):
    open('narration.mp3','wb').write(base64.b64decode(''.join(open(f'narration_b64_{i}.txt').read() for i in range(8))))
subprocess.run(['ffmpeg','-y','-v','error','-i','narration.mp3','-ar',str(SR),'-ac','1','narr.wav'],check=True)
import wave
w=wave.open('narr.wav'); n=w.getnframes(); narr=np.frombuffer(w.readframes(n),dtype=np.int16).astype(float)/32768
out=np.zeros(int(SR*DUR))
start=int(.2*SR); out[start:start+len(narr)]+=narr*.95
t=np.arange(len(out))/SR
# calm space pad: Am - F - C - G slow chords, swell at title
chords=[[110,164.8,261.6],[87.3,130.8,220],[130.8,196,261.6],[98,146.8,246.9]]
music=np.zeros_like(out)
for i,ch in enumerate(chords*2):
    s=i*3.75; seg=(t>=s)&(t<s+3.75); env=np.sin(np.pi*(t[seg]-s)/3.75)**1.5
    for f in ch: music[seg]+=np.sin(2*np.pi*f*t[seg])*env
    music[seg]+=np.sin(2*np.pi*ch[0]*2*t[seg])*.3*env
music/=max(1e-9,np.max(np.abs(music)))
swell=1+.8*np.clip((t-27.7)/1.5,0,1)
out+=music*.11*swell
def sfx(at,dur,f0,f1,amp,kind='sine'):
    s=int(at*SR); m=int(dur*SR); tt=np.arange(m)/SR
    f=np.linspace(f0,f1,m); ph=2*np.pi*np.cumsum(f)/SR
    sig=np.sin(ph) if kind=='sine' else np.random.default_rng(7).normal(0,1,m)
    if kind=='noise':
        k=np.ones(200)/200; sig=np.convolve(sig,k,'same')*8
    env=np.exp(-tt*6)*np.minimum(1,tt*60)
    out[s:s+m]+=sig*env*amp
sfx(1.0,.5,300,60,.5); sfx(1.55,.7,80,40,.6,'noise')      # collapse+impact
sfx(1.6,1.2,200,900,.12,'noise')                          # pull-back whoosh
for i in range(6): sfx(3.2+i*.5,.08,1200,1200,.12)         # ticks
sfx(5.6,1.0,900,200,.14,'noise')                          # dive
sfx(7.1,.15,500,300,.3); sfx(7.9,.3,1600,2400,.18)         # pin, photon
sfx(8.8,.12,900,1400,.25)                                  # play click
sfx(15.8,.9,60,35,.65,'noise'); sfx(15.8,.6,1200,300,.2)   # darkness hit
sfx(17.9,.8,400,900,.15)                                   # jupiter reveal
sfx(20.8,1.2,300,1200,.13,'noise')                         # fly off
sfx(22.8,1.3,2000,3200,.07,'noise')                        # frost
sfx(24.3,.8,1600,300,.2)                                   # rewind
sfx(25.2,.2,700,500,.3)                                    # shades
sfx(27.7,1.6,523,523,.12); sfx(27.7,1.6,784,784,.09)       # title
out=np.tanh(out*1.1)*.89
pcm=(out*32767).astype(np.int16)
w=wave.open('audio.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
w.writeframes(pcm.tobytes()); w.close(); print('audio ok')
