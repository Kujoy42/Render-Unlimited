import { chromium } from 'playwright-core';
import fs from 'fs';
const mode = process.argv[2] || 'test';
const ROOT=process.cwd();
const browser = await chromium.launch({
  
  args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox','--disable-dev-shm-usage']
});
const VW=+(process.env.VW||540),VH=+(process.env.VH||960);
const page = await browser.newPage({ viewport: { width: VW, height: VH } });
page.on('console', m => console.log('PAGE', m.text()));
page.on('pageerror', e => console.log('PAGEERROR', e.message));
const http = await import('http');
let frameSink=null;
const server = http.createServer((req,res)=>{
  if(req.url.startsWith('/frame')){const chunks=[];req.on('data',d=>chunks.push(d));
    req.on('end',async()=>{const b=Buffer.concat(chunks);
      if(frameSink && !frameSink.write(b)) await new Promise(r=>frameSink.once('drain',r));
      res.writeHead(200);res.end('ok');});return;}
  const u=req.url.split('?')[0];const f=ROOT+(u==='/'?'/scene.html':u);
  try{const d=fs.readFileSync(f);res.writeHead(200,{'Content-Type':f.endsWith('.js')?'text/javascript':'text/html'});res.end(d);}
  catch(e){res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
await page.goto('http://127.0.0.1:'+server.address().port+'/scene.html?w='+VW+'&h='+VH);
await page.waitForFunction(() => window.__ready === true, null, { timeout: 90000 });
const total = await page.evaluate(()=>window.__total);
const starts = await page.evaluate(()=>window.__starts);
console.log('total',total,'starts',starts);

async function shot(t,path){
  await page.evaluate(async (tt)=>{
    // settle sky lerp
    for(let i=0;i<14;i++) window.renderFrame(tt);
  },t);
  const buf = await page.evaluate(async ()=>{
    const c=document.getElementById('fin');
    const b=await new Promise(r=>c.toBlob(r,'image/png'));
    return Array.from(new Uint8Array(await b.arrayBuffer()));
  });
  fs.writeFileSync(path,Buffer.from(buf));
  console.log('shot',path,t);
}

if (mode==='test'){
  for(let i=0;i<9;i++) await shot(starts[i]+3.2, `${ROOT}/frames/era${i+1}.png`);
  const t0=Date.now();
  for(let f=0;f<24;f++) await page.evaluate(t=>window.renderFrame(t), 20+f/24);
  console.log('render-only 24f ms',Date.now()-t0);
} else {
  const FPS=24, N=Math.round(FPS*total);
  const { spawn } = await import('child_process');
  const ff = spawn('ffmpeg',['-y','-f','image2pipe','-framerate',String(FPS),'-i','-',
    '-vf','scale=1080:1920:flags=lanczos,unsharp=5:5:0.55:5:5:0.0',
    '-an','-c:v','libx264','-pix_fmt','yuv420p','-crf','13','-preset','veryfast','-r',String(FPS),
    ROOT+'/out/video-only.mp4'],{stdio:['pipe','inherit','inherit']});
  frameSink=ff.stdin;
  const base='http://127.0.0.1:'+server.address().port;
  const t0=Date.now();
  for(let f=0;f<N;f++){
    await page.evaluate(async ([t,base])=>{
      window.renderFrame(t);
      const c=document.getElementById('fin');
      const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',0.92));
      await fetch(base+'/frame',{method:'POST',body:blob});
    },[f/FPS,base]);
    if(f%120===0)console.log(f,'/',N,Math.round((Date.now()-t0)/1000)+'s');
  }
  ff.stdin.end();
  await new Promise(r=>ff.on('close',r));
  console.log('done frames',N,Math.round((Date.now()-t0)/1000)+'s');
}
await browser.close();server.close();
