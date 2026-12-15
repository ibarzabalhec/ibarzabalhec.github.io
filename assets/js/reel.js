/* reel.js · intro, v3. Dark ground, one figure per plate at full screen, hard cuts.
   The route with employers, the leases, the tools, the firms, the work. Then the name, and the curtain lifts. Tap to skip. */
(function(){
'use strict';
const root=document.documentElement,el=document.getElementById('reel');
if(!el||!root.classList.contains('reel')){window.dispatchEvent(new Event('reeldone'));return}
const cv=el.querySelector('canvas'),ctx=cv.getContext('2d'),$=k=>el.querySelector('[data-r='+k+']');
const numEl=$('num'),labEl=$('lab'),srcEl=$('src'),leg=el.querySelector('.rl'),ticks=[...el.querySelectorAll('.rt i')];
const DK=root.getAttribute('data-theme')==='dark';
const G=DK?'#0B0C0E':'#F4F6F5',INK=DK?'#F1F3F2':'#16181B',MUTE=DK?'#8D939B':'#5D6167',RULE=DK?'#262A31':'#DDE2DF',LAND=DK?'#15181D':'#E8ECEA',COAST=DK?'#3A404A':'#B9C1BC',
  CEDAR=DK?'#BF7B55':'#A8643F',DRIFT=DK?'#C3A27A':'#B8935F',SOUND=DK?'#7D9DB2':'#5F86A0',MOSS=DK?'#C4C27E':'#9C9A4A',
  ISO_L=DK?'#2A2F37':'#D3D9D5',ISO_R=DK?'#1C2026':'#BCC4BF',ISO_T=DK?'#3A404A':'#FFFFFF',TILE=DK?'#15181D':'#FFFFFF',VEIL=DK?'11,12,14':'244,246,245';
let w,h,dpr;function size(){dpr=Math.min(devicePixelRatio||1,2);w=innerWidth;h=innerHeight;cv.width=w*dpr;cv.height=h*dpr}size();
const clamp=(x,a,b)=>x<a?a:x>b?b:x,ease=t=>1-Math.pow(1-t,3),fmt=n=>Math.round(n).toLocaleString('en-US');
const mob=()=>w<700,pad=()=>mob()?20:Math.max(48,w*.06),top=()=>Math.max(64,h*.09),mid=()=>Math.min(h*(mob()?.6:.64),leg.getBoundingClientRect().top-(mob()?18:30));
const sans=(wt,px)=>wt+' '+px+'px "Mona Sans",sans-serif',mono=px=>'500 '+px+'px "IBM Plex Mono",monospace';

/* 1 · the route, with who I worked for in each city */
const CITIES=[['Miami','University of Miami',25.72,-80.27,'2015'],['Mexico City','JLL',19.43,-99.13,'2018'],['Vancouver','Marcus & Millichap · Colliers',49.28,-123.12,'2021'],['Houston','Welcome Group · Rice MBA',29.76,-95.37,'2025']];
function route(k,lt){
  const m=pad(),x0=mob()?m:w*.3,x1=w-m,y0=top(),y1=mid(),X=lo=>x0+(lo+130)/58*(x1-x0),Y=la=>y0+(55-la)/43*(y1-y0);
  const P=CITIES.map(c=>[X(c[3]),Y(c[2])]),segs=P.length-1,raw=k*1.22*segs,prog=Math.min(segs,raw),si=Math.min(segs-1,Math.floor(prog)),sf=clamp(prog-si,0,1);
  const bez=(a,b,t)=>{const mx=(a[0]+b[0])/2,my=Math.min(a[1],b[1])-Math.abs(b[0]-a[0])*.13,u=1-t;return [u*u*a[0]+2*u*t*mx+t*t*b[0],u*u*a[1]+2*u*t*my+t*t*b[1]]};
  const head=bez(P[si],P[si+1],sf);
  /* slow push-in that leans toward the moving point */
  const z=1+(mob()?.03:.09)*k,lean=mob()?.15:.4,fx=(x0+x1)/2*(1-lean)+head[0]*lean,fy=(y0+y1)/2*(1-lean)+head[1]*lean;ctx.translate(fx,fy);ctx.scale(z,z);ctx.translate(-fx,-fy);
  /* graticule, every 10 degrees, sweeping in */
  ctx.lineWidth=1;ctx.strokeStyle=RULE;ctx.globalAlpha=.9*clamp(k*4,0,1);
  for(let lo=-130;lo<=-70;lo+=10){const x=X(lo),f=clamp(k*5-(lo+130)/60*1.2,0,1);ctx.beginPath();ctx.moveTo(x,Y(58));ctx.lineTo(x,Y(58)+(Y(8)-Y(58))*f);ctx.stroke()}
  for(let la=10;la<=50;la+=10){const y=Y(la),f=clamp(k*5-(50-la)/40*1.2,0,1);ctx.beginPath();ctx.moveTo(X(-134),y);ctx.lineTo(X(-134)+(X(-68)-X(-134))*f,y);ctx.stroke()}
  ctx.globalAlpha=1;
  const NA=window.HIR_NA;if(NA){ctx.save();ctx.globalAlpha=Math.min(1,k*5+.3);
    const tr=(s,c)=>{ctx.beginPath();s.split(' ').forEach((q,i)=>{const a=q.split(','),x=X(+a[0]),y=Y(+a[1]);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});if(c)ctx.closePath()};
    NA.land.forEach(s=>{tr(s,1);ctx.fillStyle=LAND;ctx.fill();ctx.strokeStyle=COAST;ctx.lineWidth=1;ctx.stroke()});
    ctx.setLineDash([3,4]);NA.borders.forEach(s=>{tr(s,0);ctx.strokeStyle=COAST;ctx.stroke()});ctx.setLineDash([]);ctx.restore()}
  /* legs: finished ones settle back, the live one is bright with a glowing head */
  ctx.lineCap='round';
  for(let i=0;i<segs;i++){const f=clamp(prog-i,0,1);if(f<=0)break;const live=i===si&&prog<segs;
    ctx.beginPath();ctx.moveTo(P[i][0],P[i][1]);for(let s=1;s<=48*f;s++){const q=bez(P[i],P[i+1],s/48);ctx.lineTo(q[0],q[1])}
    ctx.strokeStyle=INK;ctx.globalAlpha=live?1:.5;ctx.lineWidth=live?2.4:1.6;ctx.stroke()}
  ctx.globalAlpha=1;
  if(prog<segs){const g=ctx.createRadialGradient(head[0],head[1],0,head[0],head[1],26);g.addColorStop(0,'rgba(191,123,85,.85)');g.addColorStop(1,'rgba(191,123,85,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(head[0],head[1],26,0,6.283);ctx.fill();
    ctx.fillStyle=INK;ctx.beginPath();ctx.arc(head[0],head[1],3.4,0,6.283);ctx.fill()}
  ctx.textBaseline='middle';
  CITIES.forEach((c,i)=>{if(prog<i-.02)return;const p=P[i],here=i===Math.min(segs,Math.floor(prog+.02)),a=clamp((raw-i+.02)*9,0,1);
    /* arrival: one ring bursts outward */
    if(a<1){ctx.beginPath();ctx.arc(p[0],p[1],6+a*30,0,6.283);ctx.strokeStyle=CEDAR;ctx.globalAlpha=(1-a)*.9;ctx.lineWidth=1.6;ctx.stroke();ctx.globalAlpha=1}
    ctx.beginPath();ctx.arc(p[0],p[1],here?8:5.5,0,6.283);ctx.fillStyle=here?CEDAR:G;ctx.fill();ctx.strokeStyle=INK;ctx.lineWidth=1.8;ctx.stroke();
    const dx=i===2?14:i===0?(mob()?14:-6):-16,dy=i===0?34:i===1?24:i===2?-46:-30;ctx.textAlign=i===2?'left':i===0?(mob()?'right':'center'):'right';ctx.globalAlpha=a;
    ctx.lineJoin='round';ctx.strokeStyle=G;ctx.lineWidth=6;ctx.font=sans(680,mob()?15:19);
    let tx=p[0]+dx;{const tw=ctx.measureText(c[1]).width,al=ctx.textAlign,l=al==='left'?tx:al==='center'?tx-tw/2:tx-tw;if(l<10)tx+=10-l;if(l+tw>w-10)tx-=l+tw-(w-10)}
    ctx.strokeText(c[1],tx,p[1]+dy+(1-a)*8);ctx.fillStyle=INK;ctx.fillText(c[1],tx,p[1]+dy+(1-a)*8);
    ctx.font=mono(mob()?11:12.5);ctx.strokeText(c[0]+' · '+c[4],tx,p[1]+dy+(mob()?17:20));ctx.fillStyle=MUTE;ctx.fillText(c[0]+' · '+c[4],tx,p[1]+dy+(mob()?17:20));ctx.globalAlpha=1});
  {const j=Math.min(segs,Math.floor(prog+.02)),c=P[j],u=((lt||0)%800)/800;ctx.beginPath();ctx.arc(c[0],c[1],9+u*20,0,6.283);ctx.strokeStyle=CEDAR;ctx.globalAlpha=(1-u)*.7;ctx.lineWidth=1.6;ctx.stroke();ctx.globalAlpha=1}
  /* readout: where the point is, and the miles flown so far */
  ctx.setTransform(dpr,0,0,dpr,0,0);
  const rad=d=>d*Math.PI/180,hav=(a,b)=>{const dl=rad(b[2]-a[2]),dn=rad(b[3]-a[3]),q=Math.sin(dl/2)**2+Math.cos(rad(a[2]))*Math.cos(rad(b[2]))*Math.sin(dn/2)**2;return 3958.8*2*Math.asin(Math.sqrt(q))};
  let mi=0;for(let i=0;i<segs;i++)mi+=hav(CITIES[i],CITIES[i+1])*clamp(prog-i,0,1);
  const la=CITIES[si][2]+(CITIES[si+1][2]-CITIES[si][2])*sf,lo=CITIES[si][3]+(CITIES[si+1][3]-CITIES[si][3])*sf;
  ctx.font=mono(mob()?10.5:12);ctx.textAlign='right';ctx.textBaseline='bottom';ctx.fillStyle=MUTE;
  ctx.fillText(la.toFixed(2)+'°N  '+Math.abs(lo).toFixed(2)+'°W   '+fmt(mi)+' MI',w-m,mid()+(mob()?8:2));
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
function tools(k,lt){
  const m=pad(),yA=top()+6,y1=mid()-(mob()?34:44),gap=mob()?10:22,cw=(w-2*m-2*gap)/3,ih=mob()?30:40,fl=mob()?26:40,y0=yA+ih+fl;
  const IN=['Offering memo','Broker documents','Public filings'];lt=lt||0;
  TOOLS.forEach((t,i)=>{const x=m+i*(cw+gap),f=clamp(k*3-i*.55,0,1);if(f<=0)return;const cx=x+cw/2,a=clamp(f*4,0,1);
    /* the source document */
    ctx.globalAlpha=a;ctx.strokeStyle=COAST;ctx.lineWidth=1.2;ctx.strokeRect(x,yA,cw,ih);ctx.fillStyle=MUTE;ctx.font=mono(mob()?9:11.5);ctx.textAlign='left';ctx.textBaseline='middle';
    ctx.fillText(mob()?IN[i].split(' ')[0].toUpperCase():IN[i].toUpperCase(),x+10,yA+ih/2+1);
    /* it flows down into the tool */
    const ff=clamp(f*3-.4,0,1);ctx.strokeStyle=t[2];ctx.lineWidth=1.4;ctx.setLineDash([3,5]);ctx.lineDashOffset=-lt/28;ctx.beginPath();ctx.moveTo(cx,yA+ih);ctx.lineTo(cx,yA+ih+fl*ff);ctx.stroke();ctx.setLineDash([]);
    for(let pI=0;pI<2;pI++){const u=((lt/620)+pI*.5)%1;if(u<ff){ctx.fillStyle=t[2];ctx.beginPath();ctx.arc(cx,yA+ih+fl*u,2.6,0,6.283);ctx.fill()}}
    ctx.globalAlpha=1;
    /* the tool reads it row by row; every few rows it finds a figure */
    const g=clamp((f-.3)/.6,0,1);if(g<=0)return;ctx.strokeStyle=COAST;ctx.lineWidth=1.4;ctx.strokeRect(x,y0,cw,y1-y0);
    const rows=mob()?10:13,rh=(y1-y0-24)/rows,n=Math.floor(g*rows);
    for(let r0=0;r0<n;r0++){const y=y0+12+r0*rh,head=r0===0,hit=!head&&(r0*3+i)%4===1,wd=head?cw*.5:cw*(.34+.5*((r0*7+i*3)%5)/5),bw=Math.min(cw-20,wd),bh=Math.max(2,rh*.42);
      ctx.fillStyle=head||hit?t[2]:INK;ctx.globalAlpha=head?1:hit?.9:.2+.4*((r0*5+i)%3)/3;ctx.fillRect(x+10,y,bw,bh);
      if(hit&&!mob()){ctx.globalAlpha=.9;ctx.fillRect(x+cw-10-cw*.16,y,cw*.16,bh)}}
    ctx.globalAlpha=1;
    if(n<rows){const sy=y0+12+n*rh,gr=ctx.createLinearGradient(0,sy-34,0,sy);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,t[2]);ctx.globalAlpha=.28;ctx.fillStyle=gr;ctx.fillRect(x+1,Math.max(y0+1,sy-34),cw-2,Math.min(34,sy-y0-1));ctx.globalAlpha=1;ctx.fillStyle=t[2];ctx.fillRect(x,sy,cw,2)}
    else{/* done: the frame takes the tool's color and a tick lands */
      ctx.strokeStyle=t[2];ctx.lineWidth=2;ctx.strokeRect(x,y0,cw,y1-y0);const s=mob()?7:9,bx=x+cw-s*2.2,by=y0+s*1.7;ctx.beginPath();ctx.moveTo(bx-s*.6,by);ctx.lineTo(bx-s*.1,by+s*.5);ctx.lineTo(bx+s*.8,by-s*.6);ctx.lineWidth=2.2;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke()}
    ctx.textAlign='left';ctx.textBaseline='top';ctx.font=sans(680,mob()?12.5:17);ctx.fillStyle=INK;ctx.fillText(t[0],x,y1+10);
    if(!mob()){ctx.font=mono(12);ctx.fillStyle=MUTE;ctx.fillText(t[1],x,y1+32)}});
}
/* 4 · 320 firms, 203 with the decision-maker named */
function firms(k){
  const y0=top(),y1=mob()?h*.5:h*.6,m=pad(),W=w-2*m,H=y1-y0,s=Math.sqrt(W*H/320),cols=Math.max(10,Math.round(W/s)),rows=Math.ceil(320/cols),c=Math.min(W/cols,H/rows),ox=(w-cols*c)/2,n=Math.floor(k*320),r0=Math.max(2.5,c*.3);
  for(let i=0;i<n;i++){const r=(i/cols)|0,q=i%cols,col=r%2?cols-1-q:q;ctx.beginPath();ctx.arc(ox+col*c+c/2,y0+r*c+c/2,r0,0,6.283);
    if(i<203){ctx.fillStyle=CEDAR;ctx.fill()}else{ctx.strokeStyle=INK;ctx.globalAlpha=.5;ctx.lineWidth=1.2;ctx.stroke();ctx.globalAlpha=1}}
}
/* 5 · nine work samples */
const WORK=['Lakeside Market','Property Models','Printed Community','Northstar','Calder Pension Fund','Rice Village','Rolodex','G&N Foods','Activation Thesis'];
const GLYPH=['iso','iso','iso','tree','bars','iso','dots','bars','line'];
function glyph(kind,x,y,gw,gh,f,i,col){
  ctx.save();ctx.lineWidth=1.3;ctx.lineJoin='round';ctx.lineCap='round';
  if(kind==='iso'){/* blocks rise out of the ground */
    const n=i===2?5:3,u=Math.min(gw/(n+1.4),gh/2.4),bx=x+gw/2-(n-1)*u*.5,by=y+gh-u*.35;
    for(let b=0;b<n;b++){const ff=clamp(f*1.6-b*.18,0,1),hh=u*(i===1?[1.9,1.2,.8][b%3]:i===2?.55:[.9,1.4,.7][b%3])*ff,cx=bx+b*u,cy=by-(b%2)*u*.22,a=u*.42,d=a*.5;
      const top=[[cx,cy-hh-d],[cx+a,cy-hh],[cx,cy-hh+d],[cx-a,cy-hh]];
      ctx.beginPath();ctx.moveTo(cx-a,cy-hh);ctx.lineTo(cx-a,cy);ctx.lineTo(cx,cy+d);ctx.lineTo(cx,cy-hh+d);ctx.closePath();ctx.fillStyle=b===1?col:ISO_L;ctx.globalAlpha=b===1?.85:1;ctx.fill();ctx.globalAlpha=1;
      ctx.beginPath();ctx.moveTo(cx+a,cy-hh);ctx.lineTo(cx+a,cy);ctx.lineTo(cx,cy+d);ctx.lineTo(cx,cy-hh+d);ctx.closePath();ctx.fillStyle=ISO_R;ctx.fill();
      ctx.beginPath();top.forEach((q,z)=>z?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]));ctx.closePath();ctx.fillStyle=ISO_T;ctx.fill();ctx.strokeStyle=INK;ctx.globalAlpha=.55;ctx.stroke();ctx.globalAlpha=1}}
  else if(kind==='bars'){const n=6,bw=gw/(n*1.6);for(let b=0;b<n;b++){const hh=gh*(.3+.6*((b*5+i*3)%7)/7)*clamp(f*1.7-b*.12,0,1);ctx.fillStyle=b===n-2?col:INK;ctx.globalAlpha=b===n-2?1:.5;ctx.fillRect(x+b*bw*1.6,y+gh-hh,bw,hh)}ctx.globalAlpha=.6;ctx.strokeStyle=INK;ctx.beginPath();ctx.moveTo(x,y+gh+.5);ctx.lineTo(x+gw*clamp(f*2,0,1),y+gh+.5);ctx.stroke()}
  else if(kind==='tree'){const L=[[.5,.08]],A=[[.2,.5],[.5,.5],[.8,.5]],B=[[.08,.92],[.32,.92],[.5,.92],[.68,.92],[.92,.92]];const pt=q=>[x+q[0]*gw,y+q[1]*gh];
    ctx.strokeStyle=INK;ctx.globalAlpha=.6;const f1=clamp(f*2.2,0,1),f2=clamp(f*2.2-1,0,1);
    A.forEach(q=>{const a=pt(L[0]),b=pt(q);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(a[0]+(b[0]-a[0])*f1,a[1]+(b[1]-a[1])*f1);ctx.stroke()});
    B.forEach((q,z)=>{const a=pt(A[Math.min(2,Math.round(z/2))]),b=pt(q);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(a[0]+(b[0]-a[0])*f2,a[1]+(b[1]-a[1])*f2);ctx.stroke()});
    ctx.globalAlpha=1;const dot=(q,c,rr)=>{const a=pt(q);ctx.beginPath();ctx.arc(a[0],a[1],rr,0,6.283);ctx.fillStyle=c;ctx.fill()};dot(L[0],col,4);if(f1>=1)A.forEach(q=>dot(q,INK,3));if(f2>=1)B.forEach((q,z)=>dot(q,z===1?col:INK,2.4))}
  else if(kind==='dots'){const c=8,rw=4,n=Math.floor(f*c*rw*1.15),s=Math.min(gw/c,gh/rw);for(let d=0;d<Math.min(n,c*rw);d++){const q=d%c,rr=(d/c)|0;ctx.beginPath();ctx.arc(x+q*s+s/2,y+gh-rw*s+rr*s+s/2,Math.max(1.6,s*.26),0,6.283);if((d*7)%11<6){ctx.fillStyle=col;ctx.fill()}else{ctx.strokeStyle=INK;ctx.globalAlpha=.55;ctx.stroke();ctx.globalAlpha=1}}}
  else{const pts=[.78,.7,.74,.5,.56,.34,.4,.16,.2],n=pts.length-1,pp=f*n;ctx.strokeStyle=RULE;for(let g2=1;g2<4;g2++){ctx.beginPath();ctx.moveTo(x,y+gh*g2/4);ctx.lineTo(x+gw,y+gh*g2/4);ctx.stroke()}
    ctx.strokeStyle=col;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y+pts[0]*gh);let lx=x,ly=y+pts[0]*gh;for(let s=1;s<=n;s++){const ff=clamp(pp-(s-1),0,1);if(ff<=0)break;lx=x+gw*(s-1+ff)/n;ly=y+(pts[s-1]+(pts[s]-pts[s-1])*ff)*gh;ctx.lineTo(lx,ly)}ctx.stroke();ctx.fillStyle=INK;ctx.beginPath();ctx.arc(lx,ly,3,0,6.283);ctx.fill()}
  ctx.restore();
}
function work(k,lt){
  const m=pad(),y0=top()+4,y1=mid()-10,g=mob()?8:14,cw=(w-2*m-2*g)/3,ch=(y1-y0-2*g)/3;
  WORK.forEach((n,i)=>{const f=clamp(k*5.2-i*.42,0,1);if(f<=0)return;const e=ease(f),x=m+(i%3)*(cw+g),y=y0+((i/3)|0)*(ch+g)+(1-e)*18,col=[DRIFT,DRIFT,DRIFT,SOUND,MOSS,DRIFT,CEDAR,MOSS,SOUND][i];
    ctx.globalAlpha=clamp(f*3,0,1);ctx.fillStyle=TILE;ctx.fillRect(x,y,cw,ch);ctx.strokeStyle=COAST;ctx.lineWidth=1.2;ctx.strokeRect(x,y,cw,ch);
    ctx.fillStyle=col;ctx.fillRect(x,y,cw*e,3);
    const fs=mob()?12:Math.min(21,cw*.08),th=mob()?fs*2.5+14:fs*1.3+26;
    ctx.fillStyle=INK;ctx.textAlign='left';ctx.textBaseline='top';ctx.font=sans(660,fs);
    const ws=n.split(' ');let ln='',yy=y+13;ws.forEach(wd=>{const t=ln?ln+' '+wd:wd;if(ctx.measureText(t).width>cw-20&&ln){ctx.fillText(ln,x+10,yy);yy+=fs*1.2;ln=wd}else ln=t});ctx.fillText(ln,x+10,yy);
    ctx.font=mono(mob()?9.5:11.5);ctx.fillStyle=MUTE;ctx.textBaseline='bottom';ctx.fillText(String(i+1).padStart(2,'0'),x+10,y+ch-8);
    ctx.globalAlpha=1;
    const gx=x+(mob()?cw*.3:cw*.42),gy=y+th,gw=cw-(gx-x)-12,gh=ch-th-12;if(gh>14&&gw>20)glyph(GLYPH[i],gx,gy,gw,gh,clamp((f-.25)/.75,0,1)*clamp((k*5.2-i*.42-.6)/1.6+.4,0,1),i,col)});
}
/* a district rising: one block per building, in a wave */
function city(k,lt){
  const m=pad(),y0=top(),y1=mob()?h*.5:h*.66,cols=mob()?11:20,rows=mob()?9:8,u=Math.min((w-2*m)*(mob()?1:.72)/((cols+rows)*.5),(y1-y0)/((cols+rows)*.25+2.5)),a=u*.5,d=a*.5,ox=(mob()?w/2:w*.6)-(cols-rows)*a*.5,oy=y0+u*2.45;
  for(let s=0;s<cols+rows-1;s++)for(let c=Math.max(0,s-rows+1);c<=Math.min(cols-1,s);c++){const rw=s-c,h1=((c*73+rw*151+c*rw*7)%97)/97,own=(c*5+rw*3)%17===0,
      f=clamp(k*3.2-(c+rw)/(cols+rows)*2.2,0,1),e=1-Math.pow(1-f,3),hh=u*(.25+h1*h1*2.1)*e,cx=ox+(c-rw)*a,cy=oy+(c+rw)*d;if(f<=0)continue;
    ctx.beginPath();ctx.moveTo(cx-a*.82,cy-hh);ctx.lineTo(cx-a*.82,cy);ctx.lineTo(cx,cy+d*.82);ctx.lineTo(cx,cy-hh+d*.82);ctx.closePath();ctx.fillStyle=own?CEDAR:ISO_L;ctx.fill();
    ctx.beginPath();ctx.moveTo(cx+a*.82,cy-hh);ctx.lineTo(cx+a*.82,cy);ctx.lineTo(cx,cy+d*.82);ctx.lineTo(cx,cy-hh+d*.82);ctx.closePath();ctx.fillStyle=own?DRIFT:ISO_R;ctx.fill();
    ctx.beginPath();ctx.moveTo(cx,cy-hh-d*.82);ctx.lineTo(cx+a*.82,cy-hh);ctx.lineTo(cx,cy-hh+d*.82);ctx.lineTo(cx-a*.82,cy-hh);ctx.closePath();ctx.fillStyle=ISO_T;ctx.fill();ctx.strokeStyle=INK;ctx.globalAlpha=.35;ctx.lineWidth=1;ctx.stroke();ctx.globalAlpha=1}
}
/* the cut changes from visit to visit: the opening and the middle plate are drawn from a pool */
const OPEN=[
 {draw:route,n:7,f:fmt,lab:'years in commercial real estate',src:'Four cities · three countries',veil:.5},
 {draw:route,n:3,f:fmt,lab:'countries worked in',src:'Mexico · Canada · United States',veil:.5}],
MIDDLE=[
 {draw:tools,n:3,f:fmt,lab:'AI tools built for an acquisitions team',src:'Summer 2026',veil:.3},
 {draw:firms,n:320,f:fmt,lab:'builders and developers screened as buyers',src:'Decision-maker named at 203',veil:.4},
 {draw:city,n:1907,f:fmt,lab:'buildings modeled in 3D',src:'Rice Village and the Rice University campus',veil:.35}];
function pick(pool,key){let last=-1;try{last=+localStorage.getItem(key)}catch(e){}let i=Math.floor(Math.random()*pool.length);if(pool.length>1&&i===last)i=(i+1+Math.floor(Math.random()*(pool.length-1)))%pool.length;try{localStorage.setItem(key,i)}catch(e){}return pool[i]}
const FORCE=(location.hash.match(/cut=(\d)(\d)/)||[]);
const PL=[FORCE[1]?OPEN[+FORCE[1]%OPEN.length]:pick(OPEN,'hir-cut-a'),FORCE[2]?MIDDLE[+FORCE[2]%MIDDLE.length]:pick(MIDDLE,'hir-cut-b'),
 {draw:work,n:9,f:fmt,lab:'work samples you can open and use',src:'Underwriting · development · capital · portfolio · markets',veil:.3}];
const P=1600,RISE=650,CUT=90,NAME=900,TOTAL=PL.length*P;let t0=0,done=false,cur=-1;
function fit(p){numEl.style.fontSize='';numEl.textContent=p.f(p.n);const mx=w-2*pad(),ww=numEl.getBoundingClientRect().width;if(ww>mx){const fs=parseFloat(getComputedStyle(numEl).fontSize);numEl.style.fontSize=(fs*mx/ww)+'px'}}
function frame(now){
  if(done)return;if(!t0)t0=now;const t=now-t0;
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.globalAlpha=1;ctx.fillStyle=G;ctx.fillRect(0,0,w,h);
  if(t>=TOTAL){if(cur!==99){cur=99;el.classList.add('name');ticks.forEach(x=>x.classList.add('on'))}
    const k=clamp((t-TOTAL)/NAME,0,1),e=ease(clamp(k*1.6,0,1)),y=h*.5;ctx.strokeStyle=COAST;ctx.lineWidth=1;
    for(let i=-6;i<=6;i++){const yy=y+i*h*.07,d=i%2?1:-1,a=d>0?0:w,b=a+d*w*e;ctx.globalAlpha=.55-Math.abs(i)*.07;ctx.beginPath();ctx.moveTo(a,yy);ctx.lineTo(b,yy);ctx.stroke()}ctx.globalAlpha=1;
    if(k>=1){finish();return}requestAnimationFrame(frame);return}
  const i=Math.floor(t/P),lt=t-i*P,k=ease(clamp(lt/RISE,0,1)),p=PL[i],q=clamp(lt/(P-240),0,1),kd=q*q*(3-2*q)*.5+q*.5;
  if(i!==cur){cur=i;fit(p);labEl.textContent=p.lab;srcEl.textContent=p.src;ticks.forEach((x,j)=>x.classList.toggle('on',j<=i))}
  numEl.textContent=p.f(p.n*k);
  ctx.save();p.draw(kd,lt);ctx.restore();
  const gr=ctx.createLinearGradient(0,h*.42,0,h);gr.addColorStop(0,'rgba('+VEIL+',0)');gr.addColorStop(.55,'rgba('+VEIL+','+(.78*p.veil)+')');gr.addColorStop(1,'rgba('+VEIL+','+(.94*p.veil)+')');ctx.fillStyle=gr;ctx.fillRect(0,h*.42,w,h*.58);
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
