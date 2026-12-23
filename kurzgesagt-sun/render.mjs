import { chromium } from 'playwright-core';
import fs from 'fs'; import http from 'http'; import { spawn } from 'child_process';
const mode=process.argv[2]||'full';
const server=http.createServer((req,res)=>{
  const f='.'+(req.url.split('?')[0]==='/'?'/index.html':req.url.split('?')[0]);
  try{const d=fs.readFileSync(f);res.writeHead(200,{'Content-Type':'text/html'});res.end(d)}
  catch(e){res.writeHead(404);res.end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox','--disable-dev-shm-usage']});
const page=await browser.newPage({viewport:{width:1920,height:1080}});
page.on('pageerror',e=>console.log('PAGEERROR',e.message));
await page.goto('http://127.0.0.1:'+server.address().port+'/index.html');
await page.waitForFunction(()=>window.__ready===true);
await page.waitForTimeout(1500); // font
async function shot(t,path){
  await page.evaluate(tt=>window.renderFrame(tt),t);
  const buf=await page.evaluate(async()=>{
    const c=document.getElementById('c');
    const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.92));
    return Array.from(new Uint8Array(await b.arrayBuffer()));});
  fs.writeFileSync(path,Buffer.from(buf)); console.log('shot',path,t);
}
if(mode==='sheet'){
  fs.mkdirSync('beats',{recursive:true});
  const beats=[0.5,1.3,2.4,4.2,6.2,7.8,9.0,11.5,13.6,16.2,18.6,21.4,23.6,25.6,28.6];
  for(let i=0;i<beats.length;i++) await shot(beats[i],`beats/b${String(i).padStart(2,'0')}.jpg`);
} else {
  const ff=spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-framerate','30','-i','-',
    '-i','audio.wav','-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-c:a','aac','-b:a','256k',
    '-loudnorm=I=-14:TP=-2.2','-shortest','kurzgesagt-sun-vanished-final.mp4'],{stdio:['pipe','inherit','inherit']});
  for(let f=0;f<900;f++){
    // 2 subframes shutter .6 -> render mid, blend handled by slight offset average via two draws is costly; single seek + motion from animation
    await page.evaluate(tt=>window.renderFrame(tt),f/30);
    const buf=await page.evaluate(async()=>{
      const c=document.getElementById('c');
      const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.94));
      return Array.from(new Uint8Array(await b.arrayBuffer()));});
    if(!ff.stdin.write(Buffer.from(buf))) await new Promise(r=>ff.stdin.once('drain',r));
    if(f%90===0)console.log('frame',f);
  }
  ff.stdin.end(); await new Promise(r=>ff.on('close',r));
  console.log('render done');
}
await browser.close(); server.close();
