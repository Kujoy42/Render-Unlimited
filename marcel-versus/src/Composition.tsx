import React from 'react';
import {AbsoluteFill, Audio, Img, interpolate, spring, staticFile, useCurrentFrame, Easing} from 'remotion';
export const FPS=30; export const DURATION=822; //27.4s
const clamp={extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;
const FONT="'DejaVu Sans',sans-serif";
// scene starts (s): intro hook then VO lines
const SC=[
 {t:0,head:['WIN RATE 59%','JARANG DI-BAN?!'],cap:'',focus:'both',metric:'',mv:0},
 {t:2,head:['WIN RATE 59%','JARANG DI-BAN?!'],cap:'kok jarang yang ban?!',focus:'marcel',metric:'WIN RATE MARCEL',mv:.592},
 {t:6.03,head:['MARCEL','S-TIER!'],cap:'hampir 6 dari 10 game menang',focus:'marcel',metric:'6 DARI 10 MENANG',mv:.6},
 {t:10.24,head:['HIRARA DI-BAN','MARCEL LOLOS!'],cap:'Marcel lolos terus',focus:'hirara',metric:'BAN HIRARA 58,6%',mv:.586},
 {t:13.38,head:['DRAFT MIKIR','ATAU IKUT TAKUT?'],cap:'atau cuma ikut-ikutan takut?',focus:'both',metric:'TAKUT ATAU MIKIR?',mv:.5},
 {t:16.87,head:['MARCEL LEPAS','TIM LO TIDUR?'],cap:'musuh jago atau tim lo tidur?',focus:'marcel',metric:'MARCEL LEPAS!',mv:.85},
 {t:21.4,head:['BAN MARCEL','ATAU LEPAS?'],cap:'biarin lepas? Jangan baper!',focus:'both',metric:'KOMEN DI BAWAH!',mv:1},
];
const Hero:React.FC<{side:'l'|'r';focus:string;frame:number}> = ({side,focus,frame})=>{
 const isM=side==='l'; const active=focus==='both'||(isM&&focus==='marcel')||(!isM&&focus==='hirara');
 const slam=spring({frame,fps:FPS,config:{damping:14,stiffness:120}});
 const x=interpolate(slam,[0,1],[isM?-560:560,0]);
 const bob=Math.sin(frame/FPS*2.4+(isM?0:1.4))*10;
 const scale=interpolate(frame,[0,DURATION],[1,1.04]);
 return <div style={{position:'absolute',top:0,bottom:0,left:isM?0:540,width:540,overflow:'hidden',
   background:isM?'linear-gradient(160deg,#2451e6,#101d5e)':'linear-gradient(200deg,#d93f1d,#5e1010)',
   clipPath:isM?'polygon(0 0,100% 0,88% 100%,0 100%)':'polygon(12% 0,100% 0,100% 100%,0 100%)',
   transform:`translateX(${x}px)`,opacity:active?1:.72,filter:active?'none':'saturate(.5)'}}>
  <Img src={staticFile(isM?'marcel.png':'hirara.png')} style={{position:'absolute',left:isM?'58%':'50%',top:450+bob,height:930,
    transform:`translateX(-50%) scale(${scale*(active?1.03:.97)})`,filter:'drop-shadow(0 24px 30px rgba(0,0,0,.55))'}}/>
  <div style={{position:'absolute',left:0,right:0,top:330,textAlign:'center',fontFamily:FONT,fontWeight:900,
    fontSize:74,color:'#fff',letterSpacing:2,textShadow:'0 6px 0 rgba(0,0,0,.35)'}}>{isM?'MARCEL':'HIRARA'}</div>
  <div style={{position:'absolute',left:'50%',top:1420,transform:'translateX(-50%)',background:'#111',color:isM?'#7dd3fc':'#fda4af',
    fontFamily:FONT,fontWeight:900,fontSize:34,padding:'10px 26px',borderRadius:999,whiteSpace:'nowrap',border:'3px solid rgba(255,255,255,.7)'}}>
    {isM?'SUPPORT · ROAM':'ASSASSIN · JUNGLE'}</div>
 </div>;
};
export const MarcelVersus:React.FC=()=>{
 const frame=useCurrentFrame(); const t=frame/FPS;
 let idx=0; SC.forEach((s,i)=>{if(t>=s.t)idx=i;}); const sc=SC[idx];
 const lt=t-sc.t; const pop=spring({frame:Math.max(0,(lt)*FPS),fps:FPS,config:{damping:12,stiffness:160}});
 const barW=interpolate(lt,[.2,1.2],[0,sc.mv],{...clamp,easing:Easing.out(Easing.cubic)});
 return <AbsoluteFill style={{background:'#111',fontFamily:FONT,overflow:'hidden'}}>
  <Audio src={staticFile('music.mp3')} volume={.16}/>
  <Audio src={staticFile('vo.mp3')} startFrom={0} volume={1} />
  {/* VO offset handled by padding in vo file? starts at 2s via Sequence-like delay below */}
  <Hero side="l" focus={sc.focus} frame={frame}/><Hero side="r" focus={sc.focus} frame={frame}/>
  <div style={{position:'absolute',left:'50%',top:0,bottom:0,width:14,background:'#111',transform:'translateX(-50%) rotate(2.2deg)'}}/>
  <div style={{position:'absolute',left:'50%',top:760,width:170,height:170,marginLeft:-85,borderRadius:'50%',background:'#ffd23f',
    border:'10px solid #111',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:900,fontSize:72,color:'#111',
    transform:`scale(${pop}) rotate(-6deg)`,boxShadow:'0 16px 40px rgba(0,0,0,.5)'}}>VS</div>
  <div style={{position:'absolute',left:40,right:40,top:56,textAlign:'center',transform:`scale(${.7+.3*pop})`}}>
    <div style={{fontWeight:900,fontSize:96,lineHeight:1.02,color:'#fff',textShadow:'0 7px 0 rgba(0,0,0,.45)'}}>{sc.head[0]}</div>
    <div style={{fontWeight:900,fontSize:96,lineHeight:1.02,color:'#ffd23f',textShadow:'0 7px 0 rgba(0,0,0,.45)'}}>{sc.head[1]}</div>
  </div>
  {sc.metric && <div style={{position:'absolute',left:110,right:110,top:1540}}>
    <div style={{textAlign:'center',fontWeight:900,fontSize:42,color:'#fff',textShadow:'0 4px 0 rgba(0,0,0,.5)',marginBottom:14}}>{sc.metric}</div>
    <div style={{height:34,borderRadius:999,background:'rgba(0,0,0,.55)',border:'3px solid rgba(255,255,255,.8)',overflow:'hidden'}}>
      <div style={{width:`${barW*100}%`,height:'100%',background:'linear-gradient(90deg,#22d3ee,#ffd23f,#ff5a36)'}}/></div>
  </div>}
  {sc.cap && <div style={{position:'absolute',left:60,right:60,bottom:150,textAlign:'center',fontWeight:900,fontSize:52,
    color:'#fff8d6',textShadow:'0 4px 0 #000,0 0 22px rgba(0,0,0,.7)'}}>{sc.cap}</div>}
  <div style={{position:'absolute',right:56,bottom:64,fontSize:34,color:'rgba(255,255,255,.55)',fontWeight:700}}>Satoshi x HG</div>
  <div style={{position:'absolute',left:56,bottom:64,fontSize:28,color:'rgba(255,255,255,.5)'}}>data tracker komunitas</div>
 </AbsoluteFill>;
};
