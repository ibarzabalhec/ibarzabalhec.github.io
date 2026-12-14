/* reel.js · intro, v3. Dark ground, one figure per plate at full screen, hard cuts.
   The route with employers, the leases, the tools, the firms, the work. Then the name, and the curtain lifts. Tap to skip. */
(function(){
'use strict';
const root=document.documentElement,el=document.getElementById('reel');
if(!el||!root.classList.contains('reel')){window.dispatchEvent(new Event('reeldone'));return}
const cv=el.querySelector('canvas'),ctx=cv.getContext('2d'),$=k=>el.querySelector('[data-r='+k+']');
const numEl=$('num'),labEl=$('lab'),srcEl=$('src'),leg=el.querySelector('.rl'),ticks=[...el.querySelectorAll('.rt i')];
const G='#0B0C0E',INK='#F1F3F2',MUTE='#8D939B',RULE='#262A31',LAND='#15181D',COAST='#3A404A',CEDAR='#BF7B55',DRIFT='#C3A27A',SOUND='#7D9DB2',MOSS='#C4C27E';
let w,h,dpr;function size(){dpr=Math.min(devicePixelRatio||1,2);w=innerWidth;h=innerHeight;cv.width=w*dpr;cv.height=h*dpr}size();
const clamp=(x,a,b)=>x<a?a:x>b?b:x,ease=t=>1-Math.pow(1-t,3),fmt=n=>Math.round(n).toLocaleString('en-US');
const mob=()=>w<700,pad=()=>mob()?20:Math.max(48,w*.06),top=()=>Math.max(64,h*.09),mid=()=>Math.min(h*(mob()?.6:.64),leg.getBoundingClientRect().top-(mob()?18:30));
const sans=(wt,px)=>wt+' '+px+'px "Mona Sans",sans-serif',mono=px=>'500 '+px+'px "IBM Plex Mono",monospace';

/* 1 · the route, with who I worked for in each city */
const CITIES=[['Coral Gables','University of Miami',25.72,-80.27,'2015'],['Mexico City','JLL',19.43,-99.13,'2018'],['Vancouver','Marcus & Millichap · Colliers',49.28,-123.12,'2021'],['Houston','Welcome Group · Rice MBA',29.76,-95.37,'2025']];
function route(k){
  const m=pad(),x0=mob()?m:w*.3,x1=w-m,y0=top(),y1=mid(),X=lo=>x0+(lo+130)/58*(x1-x0),Y=la=>y0+(55-la)/43*(y1-y0);
  const NA=window.HIR_NA;if(NA){ctx.save();ctx.globalAlpha=Math.min(1,k*5+.3);
    const tr=(s,c)=>{ctx.beginPath();s.split(' ').forEach((q,i)=>{const a=q.split(','),x=X(+a[0]),y=Y(+a[1]);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});if(c)ctx.closePath()};
    NA.land.forEach(s=>{tr(s,1);ctx.fillStyle=LAND;ctx.fill();ctx.strokeStyle=COAST;ctx.lineWidth=1;ctx.stroke()});
    ctx.setLineDash([3,4]);NA.borders.forEach(s=>{tr(s,0);ctx.strokeStyle=COAST;ctx.stroke()});ctx.setLineDash([]);ctx.restore()}
  const P=CITIES.map(c=>[X(c[3]),Y(c[2])]),segs=P.length-1,prog=k*segs;
  ctx.strokeStyle=INK;ctx.lineWidth=2.2;ctx.lineCap='round';
  for(let i=0;i<segs;i++){const f=clamp(prog-i,0,1);if(f<=0)break;const a=P[i],b=P[i+1],mx=(a[0]+b[0])/2,my=Math.min(a[1],b[1])-Math.abs(b[0]-a[0])*.2;
    ctx.beginPath();ctx.moveTo(a[0],a[1]);for(let s=1;s<=40*f;s++){const t=s/40,u=1-t;ctx.lineTo(u*u*a[0]+2*u*t*mx+t*t*b[0],u*u*a[1]+2*u*t*my+t*t*b[1])}ctx.stroke()}
  ctx.textBaseline='middle';
  CITIES.forEach((c,i)=>{if(prog<i-.02)return;const p=P[i],last=i===3;ctx.beginPath();ctx.arc(p[0],p[1],last?8:5.5,0,6.283);ctx.fillStyle=last?CEDAR:G;ctx.fill();ctx.strokeStyle=INK;ctx.lineWidth=1.8;ctx.stroke();
    const right=i===2,dx=right?16:-16,dy=i===0?26:i===1?24:i===3?-30:-30;ctx.textAlign=i===2?'left':'right';if(i===1&&mob())ctx.textAlign='right';
    ctx.font=sans(680,mob()?15:19);ctx.fillStyle=INK;ctx.fillText(c[1],p[0]+dx,p[1]+dy);
    ctx.font=mono(mob()?11:12.5);ctx.fillStyle=MUTE;ctx.fillText(c[0]+' · '+c[4],p[0]+dx,p[1]+dy+(mob()?17:20))});
}
/* 2 · 400 squares, 1,000 SF each */
function leases(k){
  const y0=top(),y1=h-pad()*.6,m=pad(),W=w-2*m,H=y1-y0,s=Math.sqrt(W*H/400),cols=Math.max(8,Math.round(W/s)),rows=Math.ceil(400/cols),c=Math.min(W/cols,H/rows),ox=(w-cols*c)/2,n=Math.floor(k*400);
  for(let i=0;i<400;i++){const r=(i/cols)|0,q=i%cols,col=r%2?cols-1-q:q,x=ox+col*c,y=y0+r*c;
    if(i<n){ctx.fillStyle=INK;ctx.globalAlpha=.92;ctx.fillRect(x+1.5,y+1.5,c-3,c-3)}else{ctx.strokeStyle=RULE;ctx.globalAlpha=1;ctx.lineWidth=1;ctx.strokeRect(x+1.5,y+1.5,c-3,c-3)}}
  ctx.globalAlpha=1;
}
/* 3 · three tools: a document goes in, a sheet prints out */
const TOOLS=[['Underwriting','from the offering memorandum',CEDAR],['Lease comps','from broker documents',SOUND],['Capital partners','from public filings',MOSS]];
function tools(k){
  const m=pad(),y0=top()+8,y1=mid()-(mob()?34:44),gap=mob()?10:22,cw=(w-2*m-2*gap)/3;
  TOOLS.forEach((t,i)=>{const x=m+i*(cw+gap),f=clamp(k*3.4-i*.7,0,1);if(f<=0)return;
    ctx.strokeStyle=COAST;ctx.lineWidth=1.4;ctx.strokeRect(x,y0,cw,y1-y0);
    const rows=mob()?13:16,rh=(y1-y0-24)/rows,n=Math.floor(f*rows);
    for(let r=0;r<n;r++){const y=y0+12+r*rh,head=r===0,wd=head?cw*.5:cw*(.34+.5*((r*7+i*3)%5)/5);ctx.fillStyle=head?t[2]:INK;ctx.globalAlpha=head?1:.22+.5*((r*5+i)%3)/3;ctx.fillRect(x+10,y,Math.min(cw-20,wd),Math.max(2,rh*.42))}
    ctx.globalAlpha=1;if(n<rows){ctx.fillStyle=t[2];ctx.fillRect(x,y0+12+n*rh,cw,2)}
    ctx.textAlign='left';ctx.textBaseline='top';ctx.font=sans(680,mob()?12.5:17);ctx.fillStyle=INK;ctx.fillText(t[0],x,y1+10);
    if(!mob()){ctx.font=mono(12);ctx.fillStyle=MUTE;ctx.fillText(t[1],x,y1+32)}});
}
/* 4 · 320 firms, 203 with the decision-maker named */
function firms(k){
  const y0=top(),y1=h-pad()*.6,m=pad(),W=w-2*m,H=y1-y0,s=Math.sqrt(W*H/320),cols=Math.max(10,Math.round(W/s)),rows=Math.ceil(320/cols),c=Math.min(W/cols,H/rows),ox=(w-cols*c)/2,n=Math.floor(k*320),r0=Math.max(2.5,c*.3);
  for(let i=0;i<n;i++){const r=(i/cols)|0,q=i%cols,col=r%2?cols-1-q:q;ctx.beginPath();ctx.arc(ox+col*c+c/2,y0+r*c+c/2,r0,0,6.283);
    if(i<203){ctx.fillStyle=CEDAR;ctx.fill()}else{ctx.strokeStyle=INK;ctx.globalAlpha=.5;ctx.lineWidth=1.2;ctx.stroke();ctx.globalAlpha=1}}
}
/* 5 · nine work samples */
const WORK=['Printed Community','Lakeside Market','Rice Village','Calder Pension Fund','Northstar','Rolodex','G&N Foods','Activation Thesis','Property Models'];
function work(k){
  const m=pad(),y0=top()+4,y1=mid()-10,g=mob()?8:14,cw=(w-2*m-2*g)/3,ch=(y1-y0-2*g)/3;
  WORK.forEach((n,i)=>{const f=clamp(k*9-i*.8,0,1);if(f<=0)return;const x=m+(i%3)*(cw+g),y=y0+((i/3)|0)*(ch+g);
    ctx.fillStyle=LAND;ctx.fillRect(x,y,cw*f,ch);ctx.strokeStyle=COAST;ctx.lineWidth=1.2;ctx.strokeRect(x,y,cw,ch);
    ctx.fillStyle=i===0?DRIFT:CEDAR;ctx.fillRect(x,y,cw*f,3);
    if(f>.6){ctx.globalAlpha=(f-.6)/.4;ctx.fillStyle=INK;ctx.textAlign='left';ctx.textBaseline='top';const fs=mob()?12.5:Math.min(22,cw*.085);ctx.font=sans(660,fs);
      const ws=n.split(' ');let ln='',yy=y+14;ws.forEach(wd=>{const t=ln?ln+' '+wd:wd;if(ctx.measureText(t).width>cw-22&&ln){ctx.fillText(ln,x+11,yy);yy+=fs*1.2;ln=wd}else ln=t});ctx.fillText(ln,x+11,yy);
      ctx.font=mono(mob()?10:11.5);ctx.fillStyle=MUTE;ctx.textBaseline='bottom';ctx.fillText(String(i+1).padStart(2,'0'),x+11,y+ch-9);ctx.globalAlpha=1}});
}
const PL=[
 {draw:route,n:7,f:fmt,lab:'years in commercial real estate',src:'Four cities · three countries',veil:.5},
 {draw:leases,n:400000,f:v=>fmt(v)+(v>=400000?'+':''),lab:'SF of leases and renewals closed',src:'JLL · one square is 1,000 SF',veil:1},
 {draw:tools,n:3,f:fmt,lab:'AI tools built for an acquisitions team',src:'Welcome Group · 2026',veil:.3},
 {draw:firms,n:320,f:fmt,lab:'firms screened as customers',src:'Filled: the decision-maker is named, 203',veil:1},
 {draw:work,n:9,f:fmt,lab:'work samples you can open and use',src:'Underwriting · portfolio · capital · markets · development',veil:.3},
];
const P=1380,CUT=90,NAME=1150,TOTAL=PL.length*P;let t0=0,done=false,cur=-1;
function fit(p){numEl.style.fontSize='';numEl.textContent=p.f(p.n);const mx=w-2*pad(),ww=numEl.getBoundingClientRect().width;if(ww>mx){const fs=parseFloat(getComputedStyle(numEl).fontSize);numEl.style.fontSize=(fs*mx/ww)+'px'}}
function frame(now){
  if(done)return;if(!t0)t0=now;const t=now-t0;
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.globalAlpha=1;ctx.fillStyle=G;ctx.fillRect(0,0,w,h);
  if(t>=TOTAL){if(cur!==99){cur=99;el.classList.add('name');ticks.forEach(x=>x.classList.add('on'))}
    const k=clamp((t-TOTAL)/NAME,0,1),e=ease(clamp(k*1.6,0,1)),y=h*.5;ctx.strokeStyle=COAST;ctx.lineWidth=1;
    for(let i=-6;i<=6;i++){const yy=y+i*h*.07,d=i%2?1:-1,a=d>0?0:w,b=a+d*w*e;ctx.globalAlpha=.55-Math.abs(i)*.07;ctx.beginPath();ctx.moveTo(a,yy);ctx.lineTo(b,yy);ctx.stroke()}ctx.globalAlpha=1;
    if(k>=1){finish();return}requestAnimationFrame(frame);return}
  const i=Math.floor(t/P),lt=t-i*P,k=ease(clamp(lt/1000,0,1)),p=PL[i];
  if(i!==cur){cur=i;fit(p);labEl.textContent=p.lab;srcEl.textContent=p.src;ticks.forEach((x,j)=>x.classList.toggle('on',j<=i))}
  numEl.textContent=p.f(p.n*k);
  ctx.save();p.draw(k);ctx.restore();
  const gr=ctx.createLinearGradient(0,h*.42,0,h);gr.addColorStop(0,'rgba(11,12,14,0)');gr.addColorStop(.55,'rgba(11,12,14,'+(.78*p.veil)+')');gr.addColorStop(1,'rgba(11,12,14,'+(.94*p.veil)+')');ctx.fillStyle=gr;ctx.fillRect(0,h*.42,w,h*.58);
  if(lt<CUT){ctx.fillStyle=INK;ctx.globalAlpha=(1-lt/CUT)*.9;const yy=h*(lt/CUT);ctx.fillRect(0,yy-1,w,2);ctx.globalAlpha=1}
  leg.style.opacity=lt<CUT?lt/CUT:1;
  requestAnimationFrame(frame);
}
function finish(){if(done)return;done=true;try{sessionStorage.setItem('hir-reel','1')}catch(e){}
  el.classList.add('out');root.classList.remove('reel');window.dispatchEvent(new Event('reeldone'));setTimeout(()=>el.remove(),900)}
el.addEventListener('pointerdown',finish);addEventListener('keydown',e=>{if(e.key==='Escape'||e.key==='Enter'||e.key===' ')finish()});
addEventListener('resize',()=>{size();if(cur>=0&&cur<PL.length)fit(PL[cur])});
(document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(()=>requestAnimationFrame(frame));
})();
