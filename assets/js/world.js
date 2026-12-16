/* world.js · one procedural place drawn at three scales.
   Region: contour lines and trade-area rings. Site: the street plan and a drone flight.
   Building: the same plan tilted to isometric, extruded, ink-lined and hatched.
   Units are feet. No libraries. */
(function(){
'use strict';
function rng(seed){let s=seed>>>0;return function(){s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
const clamp=(x,a,b)=>x<a?a:x>b?b:x, lerp=(a,b,t)=>a+(b-a)*t;
const smooth=t=>t*t*(3-2*t);
const MI=5280;

/* ---------- terrain ---------- */
function terrain(seed){
  const r=rng(seed),P=[];
  for(let i=0;i<9;i++){const a=(r()>.35?1:-.7)*(.5+r()*.9);P.push({cx:(r()-.5)*52000,cy:(r()-.5)*40000,a,sx:5000+r()*9000,sy:4000+r()*8000,t:r()*Math.PI})}
  return function(x,y){let z=0;for(const p of P){const dx=x-p.cx,dy=y-p.cy,c=Math.cos(p.t),s=Math.sin(p.t),u=(dx*c+dy*s)/p.sx,v=(-dx*s+dy*c)/p.sy;z+=p.a*Math.exp(-(u*u+v*v)*.5)}
    return z+.05*Math.sin(x*.00021+y*.00013)+.04*Math.cos(x*.00011-y*.00027)}
}
function contours(H,R,step,levels){
  const n=Math.ceil(2*R/step)+1,g=new Float32Array(n*n);let mn=1e9,mx=-1e9;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const v=H(-R+i*step,-R+j*step);g[j*n+i]=v;if(v<mn)mn=v;if(v>mx)mx=v}
  const out=[];
  for(let k=0;k<levels;k++){
    const L=mn+(mx-mn)*(k+.5)/levels,seg=[];
    for(let j=0;j<n-1;j++)for(let i=0;i<n-1;i++){
      const a=g[j*n+i],b=g[j*n+i+1],c=g[(j+1)*n+i+1],d=g[(j+1)*n+i];
      const A=a>L,B=b>L,C=c>L,D=d>L; if(A===B&&B===C&&C===D)continue;
      const x0=-R+i*step,y0=-R+j*step,e=[];
      if(A!==B)e.push(x0+(L-a)/(b-a)*step,y0);
      if(B!==C)e.push(x0+step,y0+(L-b)/(c-b)*step);
      if(C!==D)e.push(x0+step-(L-c)/(d-c)*step,y0+step);
      if(D!==A)e.push(x0,y0+step-(L-d)/(a-d)*step);
      if(e.length>=4)seg.push(e[0],e[1],e[2],e[3]);
      if(e.length===8)seg.push(e[4],e[5],e[6],e[7]);
    }
    out.push({k,idx:k%5===2,seg:new Float32Array(seg)});
  }
  return out;
}

/* ---------- district ---------- */
function district(seed,nx,ny){
  const r=rng(seed),BW=300,BH=230,ST=70,blocks=[],bld=[],trees=[];
  const ox=-(nx*(BW+ST))/2,oy=-(ny*(BH+ST))/2,ci=nx>>1,cj=ny>>1;
  const parks=new Set();while(parks.size<2){const i=(r()*nx)|0,j=(r()*ny)|0;if(Math.abs(i-ci)+Math.abs(j-cj)>1)parks.add(i+','+j)}
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
    const x=ox+i*(BW+ST)+ST/2,y=oy+j*(BH+ST)+ST/2,blk={x,y,w:BW,h:BH,park:parks.has(i+','+j)};blocks.push(blk);
    const d=Math.hypot(x+BW/2,y+BH/2);
    if(blk.park){for(let t=0;t<14;t++)trees.push({x:x+20+r()*(BW-40),y:y+20+r()*(BH-40),r:9+r()*7});continue}
    if(i===ci&&j===cj){bld.push({x:x+22,y:y+24,w:BW-44,h:BH-48,z:150,hi:true});continue}
    const m=r(),ins=18,gap=14,base=26+190*Math.exp(-(d*d)/(2*1050*1050));
    const H=()=>Math.max(18,base*(.45+r()*.9)+(r()<.08?140*r():0));
    if(m<.38){bld.push({x:x+ins,y:y+ins,w:BW-2*ins,h:BH-2*ins,z:H()})}
    else if(m<.72){const s=.35+r()*.3,w1=(BW-2*ins-gap)*s;bld.push({x:x+ins,y:y+ins,w:w1,h:BH-2*ins,z:H()},{x:x+ins+w1+gap,y:y+ins,w:BW-2*ins-gap-w1,h:BH-2*ins,z:H()})}
    else{const hw=(BW-2*ins-gap)/2,hh=(BH-2*ins-gap)/2;for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]])if(r()>.12)bld.push({x:x+ins+a*(hw+gap),y:y+ins+b*(hh+gap),w:hw,h:hh,z:H()*.8})}
  }
  return{blocks,bld,trees,ext:{x0:ox,y0:oy,x1:-ox,y1:-oy}};
}

/* ---------- colors from CSS ---------- */
function palette(){
  const cs=getComputedStyle(document.documentElement),g=n=>cs.getPropertyValue(n).trim();
  const dark=document.documentElement.getAttribute('data-theme')==='dark';
  return{dark,bg:g('--bg'),card:g('--card'),ink:g('--ink'),mute:g('--mute'),rule:g('--rule'),slate:g('--slate'),
    moss:g('--moss'),mossT:g('--moss-t'),sound:g('--sound'),soundT:g('--sound-t'),drift:g('--drift'),driftT:g('--drift-t'),cedar:g('--cedar'),mist:g('--mist'),
    blk:dark?'#15181C':'#FAFBFA',top:dark?'#262A31':'#FFFFFF',wallL:dark?'#1E2227':'#E9ECEA',wallR:dark?'#16191D':'#D9DEDB',fp:dark?'#1E2227':'#E7EBE8',tree:dark?'#2C3530':'#DDE1DC'};
}
function hexA(h,a){h=h.replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');const n=parseInt(h,16);return`rgba(${n>>16&255},${n>>8&255},${n&255},${a})`}
function shade(h,f){h=h.replace('#','');const n=parseInt(h,16);const c=v=>Math.round(clamp(v*f,0,255));return`rgb(${c(n>>16&255)},${c(n>>8&255)},${c(n&255)})`}

/* ---------- the world ---------- */
function World(canvas,opt){
  opt=opt||{};
  const ctx=canvas.getContext('2d'),mobile=matchMedia('(max-width:760px)').matches;
  const H=terrain(opt.seed||20261123);
  const ar=Math.max(innerWidth/Math.max(1,innerHeight),innerHeight/Math.max(1,innerWidth)),RC=34000*1.3*Math.min(2.6,Math.max(1,ar*.85));
  const coarse=contours(H,RC,Math.max(mobile?700:520,2*RC/190),22);
  const fine=contours(H,7600,mobile?150:110,22);
  const D=district(opt.seed||20261123,mobile?7:9,mobile?8:8);
  const W={canvas,ctx,D,cam:{cx:0,cy:0,S:.03,th:0,t:0,e:0,ox:0,oy:0},
    layers:{contour:1,plan:0,rings:0,flight:0,iso:0,hi:0},reveal:1,time:0,fadeLeft:0,dpr:1,w:0,h:0,pal:palette()};
  W.resize=function(){const dpr=Math.min(window.devicePixelRatio||1,2),r=canvas.getBoundingClientRect();W.dpr=dpr;W.w=r.width;W.h=r.height;canvas.width=Math.round(r.width*dpr);canvas.height=Math.round(r.height*dpr)};
  W.repal=function(){W.pal=palette()};
  W.resize();

  function P(x,y,z){const c=W.cam,dx=x-c.cx,dy=y-c.cy,co=Math.cos(c.th),si=Math.sin(c.th);const xr=dx*co-dy*si,yr=dx*si+dy*co;
    return[W.w/2+c.ox+xr*c.S,W.h/2+c.oy+yr*c.S*(1-.5*c.t)-(z||0)*c.S*.92*c.t*c.e]}

  function drawContours(set,alpha){
    if(alpha<=.01)return;const p=W.pal,w=W.w,h=W.h,c=W.cam,co=Math.cos(c.th),si=Math.sin(c.th),sy=1-.5*c.t,X0=w/2+c.ox,Y0=h/2+c.oy,L=set.length;
    for(const lv of set){
      const f=clamp(W.reveal*(L+4)-lv.k*1,0,1); if(f<=0)continue;
      const lim=(lv.k%2===0)?f*w:w-f*w,ltr=lv.k%2===0;
      ctx.strokeStyle=lv.idx?p.slate:p.ink;ctx.globalAlpha=alpha*(lv.idx?(p.dark?.42:.34):(p.dark?.13:.11));ctx.lineWidth=lv.idx?1.15:.7;ctx.beginPath();
      const s=lv.seg;
      for(let i=0;i<s.length;i+=4){
        let dx=s[i]-c.cx,dy=s[i+1]-c.cy;const ax=X0+(dx*co-dy*si)*c.S,ay=Y0+(dx*si+dy*co)*c.S*sy;
        dx=s[i+2]-c.cx;dy=s[i+3]-c.cy;const bx=X0+(dx*co-dy*si)*c.S,by=Y0+(dx*si+dy*co)*c.S*sy;
        if((ax<-4&&bx<-4)||(ax>w+4&&bx>w+4)||(ay<-4&&by<-4)||(ay>h+4&&by>h+4))continue;
        if(f<1&&(ltr?ax>lim:ax<lim))continue;
        ctx.moveTo(ax,ay);ctx.lineTo(bx,by);
      }
      ctx.stroke();
    }
    ctx.globalAlpha=1;
  }
  function poly(pts){ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i][0],pts[i][1]);ctx.closePath()}
  function hatch(pts,col,alpha,sp){
    ctx.save();poly(pts);ctx.clip();let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const q of pts){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1])}
    ctx.strokeStyle=col;ctx.globalAlpha=alpha;ctx.lineWidth=.8;ctx.beginPath();
    for(let k=x0-(y1-y0);k<x1;k+=sp){ctx.moveTo(k,y1);ctx.lineTo(k+(y1-y0),y0)}
    ctx.stroke();ctx.restore();ctx.globalAlpha=1;
  }
  function drawPlan(alpha){
    if(alpha<=.01)return;const p=W.pal;ctx.globalAlpha=alpha;
    for(const b of D.blocks){const q=[P(b.x,b.y),P(b.x+b.w,b.y),P(b.x+b.w,b.y+b.h),P(b.x,b.y+b.h)];poly(q);ctx.fillStyle=b.park?hexA(p.mist,p.dark?.10:.55):p.blk;ctx.fill();ctx.strokeStyle=p.rule;ctx.lineWidth=1;ctx.stroke()}
    if(W.layers.iso<.02){
      for(const t of D.trees){const c=P(t.x,t.y);ctx.beginPath();ctx.arc(c[0],c[1],Math.max(1.2,t.r*W.cam.S),0,6.283);ctx.fillStyle=p.tree;ctx.fill()}
      for(const b of D.bld){const q=[P(b.x,b.y),P(b.x+b.w,b.y),P(b.x+b.w,b.y+b.h),P(b.x,b.y+b.h)];poly(q);ctx.fillStyle=b.hi&&W.layers.hi>0?hexA(p.drift,.35+.4*W.layers.hi):p.fp;ctx.fill();ctx.strokeStyle=hexA(p.ink,.55);ctx.lineWidth=.9;ctx.stroke()}
    }
    ctx.globalAlpha=1;
  }
  function drawIso(alpha){
    if(alpha<=.01)return;const p=W.pal,c=W.cam,co=Math.cos(c.th),si=Math.sin(c.th);ctx.globalAlpha=alpha;
    const list=D.bld.map(b=>{const mx=b.x+b.w/2-c.cx,my=b.y+b.h/2-c.cy;return{b,d:mx*si+my*co}}).sort((a,b)=>a.d-b.d);
    // trees as small upright cones
    for(const t of D.trees){const g=P(t.x,t.y,0),tp=P(t.x,t.y,t.r*2.4),r=t.r*c.S;ctx.beginPath();ctx.moveTo(g[0]-r,g[1]);ctx.lineTo(tp[0],tp[1]);ctx.lineTo(g[0]+r,g[1]);ctx.closePath();ctx.fillStyle=p.tree;ctx.fill();ctx.strokeStyle=hexA(p.ink,.25);ctx.lineWidth=.7;ctx.stroke()}
    for(const{b}of list){
      const z=b.z,cs=[[b.x,b.y],[b.x+b.w,b.y],[b.x+b.w,b.y+b.h],[b.x,b.y+b.h]],N=[[0,-1],[1,0],[0,1],[-1,0]];
      const hi=b.hi&&W.layers.hi>0, topC=hi?p.drift:p.top;
      for(let e=0;e<4;e++){
        const n=N[e],nyr=n[0]*si+n[1]*co,nxr=n[0]*co-n[1]*si; if(nyr<=0.001)continue;
        const a=cs[e],bb=cs[(e+1)%4],q=[P(a[0],a[1],0),P(bb[0],bb[1],0),P(bb[0],bb[1],z),P(a[0],a[1],z)];
        const dark=nxr>0; poly(q);ctx.fillStyle=hi?shade(p.drift.replace('#','').length?p.drift:'#C3A27A',dark?.72:.86):(dark?p.wallR:p.wallL);ctx.fill();
        if(dark)hatch(q,p.ink,p.dark?.22:.16,6);
        poly(q);ctx.strokeStyle=hexA(p.ink,p.dark?.55:.62);ctx.lineWidth=.9;ctx.stroke();
      }
      const t=[P(cs[0][0],cs[0][1],z),P(cs[1][0],cs[1][1],z),P(cs[2][0],cs[2][1],z),P(cs[3][0],cs[3][1],z)];poly(t);ctx.fillStyle=topC;ctx.fill();ctx.strokeStyle=hexA(p.ink,p.dark?.55:.62);ctx.lineWidth=.9;ctx.stroke();
      if(hi){W._hiTop=P(b.x+b.w/2,b.y+b.h/2,z)}
    }
    ctx.globalAlpha=1;
  }
  function drawRings(alpha){
    if(alpha<=.01)return;const p=W.pal,c=P(0,0);ctx.globalAlpha=alpha;ctx.strokeStyle=p.dark?p.moss:p.mossT;ctx.fillStyle=p.dark?p.moss:p.mossT;
    ctx.font='500 12px "Plex Mono",monospace';ctx.textAlign='center';
    for(const[r,l]of[[MI,'1 mi'],[3*MI,'3 mi'],[5*MI,'5 mi']]){const R=r*W.cam.S;ctx.lineWidth=1.4;ctx.setLineDash([]);ctx.beginPath();ctx.arc(c[0],c[1],R,0,6.283);ctx.stroke();
      const ty=c[1]-R-8;if(ty>14){ctx.save();ctx.fillStyle=W.pal.bg;ctx.globalAlpha=alpha*.9;ctx.fillRect(c[0]-20,ty-12,40,17);ctx.restore();ctx.globalAlpha=alpha;ctx.fillText(l,c[0],ty)}}
    ctx.beginPath();ctx.arc(c[0],c[1],4,0,6.283);ctx.fill();ctx.globalAlpha=1;ctx.textAlign='start';
  }
  function flightPt(u){const a=u*6.283;return[Math.cos(a)*720+Math.cos(3*a)*90,Math.sin(a)*470+Math.sin(2*a)*70]}
  function drawFlight(alpha){
    if(alpha<=.01)return;const p=W.pal,col=p.dark?p.sound:p.soundT;ctx.globalAlpha=alpha;
    ctx.strokeStyle=col;ctx.lineWidth=1.6;ctx.setLineDash([6,6]);ctx.lineDashOffset=-W.time*18;ctx.beginPath();
    for(let i=0;i<=160;i++){const q=flightPt(i/160),s=P(q[0],q[1]);i?ctx.lineTo(s[0],s[1]):ctx.moveTo(s[0],s[1])}ctx.stroke();ctx.setLineDash([]);
    const u=(W.time*.035)%1,q=flightPt(u),q2=flightPt(u+.002),ang=Math.atan2(q2[1]-q[1],q2[0]-q[0]);
    // camera footprint at 400 ft, 16:9
    const fw=720,fh=405,co=Math.cos(ang),si=Math.sin(ang),fp=[[-fw/2,-fh/2],[fw/2,-fh/2],[fw/2,fh/2],[-fw/2,fh/2]].map(([x,y])=>P(q[0]+x*co-y*si,q[1]+x*si+y*co));
    poly(fp);ctx.fillStyle=hexA(p.sound,.10);ctx.fill();ctx.strokeStyle=col;ctx.lineWidth=1.2;ctx.stroke();
    const m=P(q[0],q[1]);
    for(const[x,y]of fp){ctx.beginPath();ctx.moveTo(m[0],m[1]);ctx.lineTo(x,y);ctx.strokeStyle=hexA(p.sound,.35);ctx.lineWidth=.8;ctx.stroke()}
    ctx.beginPath();ctx.arc(m[0],m[1],6,0,6.283);ctx.fillStyle=col;ctx.fill();ctx.beginPath();ctx.arc(m[0],m[1],11,0,6.283);ctx.strokeStyle=col;ctx.lineWidth=1.2;ctx.stroke();
    ctx.globalAlpha=1;
  }
  W.render=function(){
    const p=W.pal,dpr=W.dpr;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W.w,W.h);
    const L=W.layers,S=W.cam.S;
    const fineA=clamp((S-.05)/.08,0,1);
    drawContours(coarse,L.contour*(1-fineA));
    drawContours(fine,L.contour*fineA);
    drawRings(L.rings);
    drawPlan(L.plan);
    drawFlight(L.flight*(1-L.iso));
    drawIso(L.iso);
    if(W.fadeLeft>0){ctx.save();ctx.globalCompositeOperation='destination-out';const g=ctx.createLinearGradient(0,0,W.w*.66,0);g.addColorStop(0,`rgba(0,0,0,${.6*W.fadeLeft})`);g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W.w,W.h);ctx.restore()}
  };
  W.P=P;
  W.fitBuilding=function(){ // S that shows about three blocks across
    return Math.min(W.w/2100,W.h/1350)*(mobile?1.5:1)};
  W.fitSite=function(){return Math.min(W.w/2400,W.h/1500)*(mobile?1.5:1)};
  W.fitRegion=function(){return Math.min(W.w,W.h)*.5/(3*MI)*(mobile?1.15:1)};
  return W;
}
window.World=World;
window.WorldUtil={clamp,lerp,smooth};
})();
