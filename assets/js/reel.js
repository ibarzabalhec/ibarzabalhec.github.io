/* reel.js · intro, v7 (the block field of v6 with the drawn linework and color panels of v5). One field of blocks that never leaves the screen.
   It rushes in, flies the route, rises as a district, sorts into a field, stacks into bars, gathers into eleven works (the two newest studies first, as tall tiles on the left),
   and lands as the name. Motion smear on every move, hard cuts between light and dark ground. Tap to skip. */
(function(){
'use strict';
const root=document.documentElement,el=document.getElementById('reel');
if(!el||!root.classList.contains('reel')){window.dispatchEvent(new Event('reeldone'));return}
const cv=el.querySelector('canvas'),ctx=cv.getContext('2d'),nameEl=el.querySelector('.rn b');
const DK=root.getAttribute('data-theme')==='dark';
const LIGHT='#F4F6F5',DARK='#0B0C0E',INKL='#16181B',INKD='#F1F3F2',HOT='#E0703C',PANEL=['#A8643F','#7D9DB2','#55704A','#C3A27A','#4A4F5C'];
const U={};
let w,h,dpr;function size(){dpr=Math.min(devicePixelRatio||1,2);w=innerWidth;h=innerHeight;cv.width=w*dpr;cv.height=h*dpr}size();
const clamp=(x,a,b)=>x<a?a:x>b?b:x,mob=()=>w<700,pad=()=>mob()?22:Math.max(56,w*.07);
const hash=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};
const N=mob()?760:1150;

/* ---------- formations: each returns N slots {x,y,s,z,iso} sized for this screen, never stretched ---------- */
function box(){const m=pad(),t=Math.max(70,h*.1),b=h-Math.max(70,h*.1);return {x0:m,x1:w-m,y0:t,y1:b,cx:w/2,cy:(t+b)/2,W:w-2*m,H:b-t}}
function fScatter(){const o=[];for(let i=0;i<N;i++)o.push({x:-w*(.15+hash(i)*1.1),y:h*(.1+hash(i+9)*.8),s:3+hash(i+3)*5,z:0,iso:0});return o}
function fRoute(){
  const B=box(),C=[[25.72,-80.27],[19.43,-99.13],[49.28,-123.12],[29.76,-95.37]];
  const sc=Math.min(B.W/46,B.H/32),px=c=>[B.cx+(c[1]+101.5)*sc,B.cy-(c[0]-34.5)*sc*1.18],P=C.map(px),o=[];
  const bez=(a,b,t)=>{const mx=(a[0]+b[0])/2,my=Math.min(a[1],b[1])-Math.abs(b[0]-a[0])*.16,u=1-t;return [u*u*a[0]+2*u*t*mx+t*t*b[0],u*u*a[1]+2*u*t*my+t*t*b[1]]};
  const L=[0,1,2].map(i=>{let d=0,p=P[i];for(let s=1;s<=20;s++){const q=bez(P[i],P[i+1],s/20);d+=Math.hypot(q[0]-p[0],q[1]-p[1]);p=q}return d}),T=L[0]+L[1]+L[2];
  const node=Math.round(N*.07),line=N-node*4,ds=mob()?4.2:5.4;
  for(let i=0;i<line;i++){let u=(i+.5)/line*T,k=0;while(k<2&&u>L[k]){u-=L[k];k++}const q=bez(P[k],P[k+1],u/L[k]),j=(hash(i+5)-.5)*ds*1.6;o.push({x:q[0]+j,y:q[1]+(hash(i+8)-.5)*ds*1.6,s:ds,z:0,iso:0,ord:(i/line)})}
  U.fRoute={P:P,bez:bez,px:px,r:(mob()?15:22)};
  for(let c=0;c<4;c++)for(let i=0;i<node;i++){const a=i*2.39996,r=Math.sqrt((i+.5)/node)*(mob()?15:22)*(c===3?1.35:1);o.push({x:P[c][0]+Math.cos(a)*r,y:P[c][1]+Math.sin(a)*r,s:ds,z:0,iso:0,ord:[0,L[0]/T,(L[0]+L[1])/T,1][c],hot:c===3})}
  return o}
function fCity(){
  /* a district of towers: every block is one floor, stacked on a square plan seen in isometric */
  const B=box(),G=mob()?10:15,cells=[];let tot=0;
  for(let c=0;c<G;c++)for(let r=0;r<G;r++){const k=hash(c*37+r*91+4),dc=Math.hypot(c-G*.5+.5,r-G*.5+.5)/(G*.72),v=.12+k*k*2.6*Math.max(.08,1.1-dc);cells.push({c:c,r:r,v:v});tot+=v}
  let used=0,maxF=1,tall=0;cells.forEach((q,i)=>{q.n=Math.max(1,Math.floor(q.v/tot*(N-G*G))+1);used+=q.n;if(q.n>maxF){maxF=q.n;tall=i}});
  const rank=cells.slice().sort((p,q)=>q.v-p.v);for(let i=0;used<N;i++){rank[i%Math.min(rank.length,24)].n++;used++}maxF=0;cells.forEach(q=>{if(q.n>maxF)maxF=q.n});
  let a=Math.min(B.W/(2*G),B.H*.4/G),fh=a*.6;if(G*a+maxF*fh+a>B.H){fh=Math.max(a*.5,(B.H-G*a-a)/maxF);if(G*a+maxF*fh+a>B.H){const k=B.H/(G*a+maxF*fh+a);a*=k;fh*=k}}
  U.fCity={cx:B.cx,a:a,G:G};const d=a*.5,topY=B.cy-(G*a+maxF*fh)/2+maxF*fh,o=[];
  U.fCity.y=topY;cells.sort((p,q)=>(p.c+p.r)-(q.c+q.r)||p.c-q.c);
  cells.forEach((q,ci)=>{for(let j=0;j<q.n&&o.length<N;j++)o.push({x:B.cx+(q.c-q.r)*a,y:topY+(q.c+q.r)*d-j*fh,s:a*1.84,z:fh,iso:1,ord:(q.c+q.r)/(2*G)*.6+j/maxF*.4,hot:q.n===maxF})});
  while(o.length<N)o.push(Object.assign({},o[o.length-1]));return o}
function fGrid(){
  const B=box(),ar=B.W/B.H,cols=Math.max(10,Math.round(Math.sqrt(N*ar))),rows=Math.ceil(N/cols),c=Math.min(B.W/cols,B.H/rows),ox=B.cx-cols*c/2,oy=B.cy-rows*c/2,o=[];U.fGrid={x0:ox,y0:oy,x1:ox+cols*c,y1:oy+rows*c,c:c};
  for(let i=0;i<N;i++){const r=(i/cols)|0,q=i%cols;o.push({x:ox+q*c+c/2,y:oy+r*c+c/2,s:c*.56,z:0,iso:0,ord:(q+r)/(cols+rows),hot:hash(i*5.3+2)<.07})}return o}
function fBars(){
  const B=box(),K=mob()?7:11,wts=[];let tot=0;for(let k=0;k<K;k++){const v=.25+hash(k*7+2)*.5+k/K*.9;wts.push(v);tot+=v}
  const bw=mob()?5:6,c=Math.min(B.W/(K*bw+(K-1)*2),B.H/(Math.max.apply(0,wts)/tot*N/bw+1)),ox=B.cx-(K*bw+(K-1)*2)*c/2,by=B.y1-(B.H-(Math.max.apply(0,wts)/tot*N/bw)*c)/2,o=[];
  U.fBars={x0:ox,x1:ox+(K*bw+(K-1)*2)*c,y:by,c:c,B:B};
  let i=0;for(let k=0;k<K&&i<N;k++){const n=k===K-1?N-i:Math.round(wts[k]/tot*N);for(let j=0;j<n&&i<N;j++,i++){const q=j%bw,r=(j/bw)|0;o.push({x:ox+(k*(bw+2)+q)*c+c/2,y:by-r*c-c/2,s:c*.8,z:0,iso:0,ord:k/K*.7+r/200,hot:k===K-2})}}
  while(o.length<N)o.push(Object.assign({},o[o.length-1]));return o}
function fTiles(){
  /* eleven works: the two newest studies are tall tiles on the left, the other nine sit in a 3 by 3 block beside them */
  const B=box(),per=Math.floor(N/15),side=Math.ceil(Math.sqrt(per)),g=mob()?.9:1.3,c=Math.min(B.W/(5*side+4*side*g*.35),B.H/(3*side+2*side*g*.35)),tile=side*c,gap=side*c*g*.35,ox=B.cx-(5*tile+4*gap)/2,oy=B.cy-(3*tile+2*gap)/2,o=[];U.fTiles={ox:ox,oy:oy,t:tile,g:gap};
  const lr=Math.max(1,Math.floor((3*tile+2*gap)/c));
  for(let i=0;i<N;i++){if(i<6*per){const L=i<3*per?0:1,j=i-L*3*per,q=j%side,r=(j/side)|0;o.push({x:ox+L*(tile+gap)+q*c+c/2,y:oy+Math.min(lr-1,r)*c+c/2,s:c*.78,z:0,iso:0,ord:L*.05,hot:L===0});continue}
   const k=i-6*per,t=Math.min(8,(k/per)|0),j=k-t*per,q=j%side,r=(j/side)|0;o.push({x:ox+(2+t%3)*(tile+gap)+q*c+c/2,y:oy+((t/3)|0)*(tile+gap)+Math.min(side-1,r)*c+c/2,s:c*.78,z:0,iso:0,ord:(t+1)/10,hot:false})}return o}
function fName(){
  /* read the name's own letterforms where the page will show them, and stand one block on each sample */
  const r=nameEl.getBoundingClientRect(),cs=getComputedStyle(nameEl),fs=parseFloat(cs.fontSize),off=document.createElement('canvas');off.width=Math.ceil(w);off.height=Math.ceil(h);
  const c=off.getContext('2d');c.fillStyle='#000';c.textBaseline='alphabetic';c.font=cs.fontWeight+' '+fs+'px '+cs.fontFamily;try{c.fontStretch='extra-expanded';c.letterSpacing=cs.letterSpacing}catch(e){}
  const lh=parseFloat(cs.lineHeight)||fs*.9,lines=['Héctor','Ibarzábal'];let mw=0;lines.forEach(t=>mw=Math.max(mw,c.measureText(t).width));const k=Math.min(1,r.width/mw*1.0||1);
  if(k<1){c.font=cs.fontWeight+' '+fs*k+'px '+cs.fontFamily}
  lines.forEach((t,i)=>c.fillText(t,r.left,r.top+lh*i+fs*.8));
  const d=c.getImageData(0,0,off.width,off.height).data;let step=Math.max(3,Math.round(Math.sqrt(r.width*lh*2*.42/N)));let pts=[];
  for(let tries=0;tries<6;tries++){pts=[];for(let y=Math.max(0,r.top|0);y<Math.min(off.height,r.bottom+fs*.3);y+=step)for(let x=Math.max(0,r.left|0);x<Math.min(off.width,r.right+8);x+=step)if(d[(y*off.width+x)*4+3]>128)pts.push([x,y]);
    if(pts.length>N*1.02)step++;else if(pts.length<N*.62&&step>2)step--;else break}
  const o=[];if(!pts.length){for(let i=0;i<N;i++)o.push({x:w/2,y:h/2,s:3,z:0,iso:0});return o}
  for(let i=0;i<N;i++){const p=pts[Math.floor(i*pts.length/N)%pts.length];o.push({x:p[0]+step/2,y:p[1]+step/2,s:step*.96,z:0,iso:0,ord:(p[0]-r.left)/Math.max(1,r.width)})}
  return o}

/* ---------- the cut: route first, name last, the middle shuffled so two visits rarely match ---------- */
const MID=[fCity,fGrid,fBars,fTiles];for(let a=MID.length-1;a>0;a--){const b=Math.floor(Math.random()*(a+1));[MID[a],MID[b]]=[MID[b],MID[a]]}
const ORDER=[fScatter,fRoute].concat(MID,[fName]),STEPS=ORDER.length-1;
let F=[];function build(){F=ORDER.map(f=>f())}
const MOVE=430,HOLD=270,STEP=MOVE+HOLD,STAG=150,NMOVE=640,FADE=260,REST=520;
const startOf=i=>i*STEP,T_NAME=startOf(STEPS-1),T_LAND=T_NAME+NMOVE,T_END=T_LAND+FADE+REST;
/* the ground is dark for the third and fourth formations: a hard cut each way */
const darkAt=i=>DK?!(i===3||i===4):(i===3||i===4);
const acc=new Uint8Array(N);for(let i=0;i<N;i++)acc[i]=0;
const eio=t=>t<.5?8*t*t*t*t:1-8*Math.pow(1-t,4);
let t0=0,done=false,named=false;
function at(i,t){/* where block i is at time t: [x,y,s,z,iso] */
  let k=Math.floor(t/STEP);if(k>=STEPS-1)k=STEPS-1;if(k<0)k=0;const a=F[k][i],b=F[k+1][i],dur=k===STEPS-1?NMOVE:MOVE,lt=t-startOf(k),
    u=eio(clamp((lt-(b.ord||0)*STAG)/(dur-STAG),0,1));
  return [a.x+(b.x-a.x)*u,a.y+(b.y-a.y)*u,a.s+(b.s-a.s)*u,a.z+(b.z-a.z)*u,a.iso+(b.iso-a.iso)*u,b.hot?u:a.hot?1-u:0];
}
function under(name,al,ink){/* thin drawn linework behind a formation */
  const g=U[name];if(!g||al<=0)return;ctx.save();ctx.strokeStyle=ink;ctx.lineWidth=1;ctx.globalAlpha=al*.3;ctx.beginPath();
  if(name==='fRoute'){
    for(let lo=-150;lo<=-50;lo+=10){const a=g.px([62,lo]),b=g.px([6,lo]);ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1])}
    for(let la=10;la<=60;la+=10){const a=g.px([la,-152]),b=g.px([la,-48]);ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1])}
    ctx.stroke();ctx.globalAlpha=al*.7;ctx.beginPath();
    g.P.forEach((p,i)=>{const r=g.r*(i===3?2.5:1.9);ctx.moveTo(p[0]+r,p[1]);ctx.arc(p[0],p[1],r,0,6.2832)});
  }else if(name==='fCity'){
    const G=g.G,a=g.a,d=a*.5,pt=(c,r)=>[g.cx+(c-r)*a,g.y+(c+r)*d];
    for(let i=-3;i<=G+3;i++){let p=pt(i-.5,-3.5),q=pt(i-.5,G+2.5);ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1]);p=pt(-3.5,i-.5);q=pt(G+2.5,i-.5);ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1])}
  }else if(name==='fGrid'){
    const m=g.c*1.2,L=g.c*2.4;[[g.x0-m,g.y0-m,1,1],[g.x1+m,g.y0-m,-1,1],[g.x0-m,g.y1+m,1,-1],[g.x1+m,g.y1+m,-1,-1]].forEach(q=>{ctx.moveTo(q[0]+L*q[2],q[1]);ctx.lineTo(q[0],q[1]);ctx.lineTo(q[0],q[1]+L*q[3])});ctx.globalAlpha=al*.8;
  }else if(name==='fBars'){
    for(let r=0;r*g.c*5<g.B.H*.92;r++){const y=g.y-r*g.c*5;if(y<g.B.y0)break;ctx.moveTo(g.B.x0,y);ctx.lineTo(g.B.x1,y)}
    ctx.stroke();ctx.globalAlpha=al*.85;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(g.B.x0,g.y+3);ctx.lineTo(g.B.x1,g.y+3);
  }else if(name==='fTiles'){
    const m=g.g*.28;for(let L=0;L<2;L++)ctx.rect(g.ox+L*(g.t+g.g)-m,g.oy-m,g.t+2*m,3*g.t+2*g.g+2*m);for(let t=0;t<9;t++){const x=g.ox+(2+t%3)*(g.t+g.g)-m,y=g.oy+((t/3)|0)*(g.t+g.g)-m;ctx.rect(x,y,g.t+2*m,g.t+2*m)}ctx.globalAlpha=al*.55;
  }
  ctx.stroke();ctx.restore()}
function frame(now){
  if(done)return;if(!t0)t0=now;const t=now-t0;if(t>=T_END){finish();return}
  const k=Math.min(STEPS-1,Math.max(0,Math.floor(t/STEP))),lt=t-startOf(k),dur=k===STEPS-1?NMOVE:MOVE,uL=clamp(lt/dur,0,1);
  const d0=darkAt(k),d1=darkAt(k+1),G0=d0?DARK:LIGHT,G1=d1?DARK:LIGHT,I0=d0?INKD:INKL,I1=d1?INKD:INKL;
  /* a color panel crosses the screen with every move and leaves the next ground behind it */
  const e1=eio(clamp(uL*1.3,0,1)),e0=eio(clamp(uL*1.3-.3,0,1)),hz=k%2===0,rev=k%4>1,PC=PANEL[k%PANEL.length];
  const along=(x,y)=>{const f=hz?x/w:y/h;return rev?1-f:f};
  const band=(a,b,col)=>{if(b<=a)return;ctx.fillStyle=col;const A=rev?1-b:a,Bb=rev?1-a:b;if(hz)ctx.fillRect(A*w-1,0,(Bb-A)*w+2,h);else ctx.fillRect(0,A*h-1,w,(Bb-A)*h+2)};
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.globalAlpha=1;ctx.fillStyle=G0;ctx.fillRect(0,0,w,h);band(0,e0,G1);band(e0,e1,PC);
  /* the frame lands with a small punch at the end of each move */
  const land=clamp((lt-dur)/150,0,1),z=lt>dur&&t<T_NAME?1+.028*(1-land)*(1-land):1;
  if(z!==1){ctx.translate(w/2,h/2);ctx.scale(z,z);ctx.translate(-w/2,-h/2)}
  const fade=t>T_LAND?1-clamp((t-T_LAND)/FADE,0,1):1;if(t>=T_LAND-40&&!named){named=true;el.classList.add('name')}
  under(ORDER[k].name,1-clamp(lt/110,0,1),I0);under(ORDER[k+1].name,clamp((lt-dur*.72)/170,0,1),I1);
  ctx.lineCap='butt';
  for(let i=0;i<N;i++){
    const p=at(i,t),q=at(i,Math.max(0,t-26)),x=p[0],y=p[1],s=p[2],zz=p[3],iso=p[4],f=along(x,y),INK=f<e0||uL>=1?I1:f<e1?'#111317':I0,G=f<e0||uL>=1?G1:f<e1?PC:G0,col=p[5]>.5?(f>=e0&&f<e1&&uL<1?'#F4F6F5':HOT):INK;
    ctx.globalAlpha=fade;
    if(zz>.6&&iso>.05){/* a block: two sides and a top */
      const a=s*.5,d=a*(.5*iso+1*(1-iso)),top=y-zz;
      ctx.fillStyle=col;ctx.globalAlpha=fade*.42;ctx.beginPath();ctx.moveTo(x-a,top);ctx.lineTo(x-a,y);ctx.lineTo(x,y+d);ctx.lineTo(x,top+d);ctx.closePath();ctx.fill();
      ctx.globalAlpha=fade*.68;ctx.beginPath();ctx.moveTo(x+a,top);ctx.lineTo(x+a,y);ctx.lineTo(x,y+d);ctx.lineTo(x,top+d);ctx.closePath();ctx.fill();
      ctx.globalAlpha=fade;ctx.beginPath();ctx.moveTo(x,top-d);ctx.lineTo(x+a,top);ctx.lineTo(x,top+d);ctx.lineTo(x-a,top);ctx.closePath();ctx.fill();
      ctx.strokeStyle=G;ctx.lineWidth=.8;ctx.stroke();continue}
    const dx=x-q[0],dy=y-q[1],v=Math.hypot(dx,dy);ctx.fillStyle=col;
    if(v>2.2){/* moving: smear along the path, longer when faster */
      const m=Math.min(2.6,1+v/30);ctx.strokeStyle=col;ctx.lineWidth=clamp(s*.8,1.5,mob()?7:10);ctx.beginPath();ctx.moveTo(x-dx*m,y-dy*m);ctx.lineTo(x,y);ctx.stroke()}
    else ctx.fillRect(x-s/2,y-s/2,s,s)}
  ctx.globalAlpha=1;
  requestAnimationFrame(frame);
}
function finish(){if(done)return;done=true;try{sessionStorage.setItem('hir-reel','1')}catch(e){}
  el.classList.add('out');root.classList.remove('reel');window.dispatchEvent(new Event('reeldone'));setTimeout(()=>el.remove(),900)}
el.addEventListener('pointerdown',finish);addEventListener('keydown',e=>{if(e.key==='Escape'||e.key==='Enter'||e.key===' ')finish()});
addEventListener('resize',()=>{size();build()});
(document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(()=>{build();requestAnimationFrame(frame)});
})();
