/* headers.js · the animated band at the top of each section page */
(function(){
'use strict';
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const css=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
function loop(fn){let vis=true,on=true;const el=fn.el;new IntersectionObserver(e=>{vis=e[0].isIntersecting}).observe(el);
  (function f(now){requestAnimationFrame(f);if(!vis||document.hidden)return;fn(now)})(performance.now())}

/* research · region: contours and trade-area rings, slow drift */
function research(cv){
  const W=World(cv,{seed:20260917}),t0=performance.now();let last=0,dirty=true;
  function set(time){const c=W.cam;c.S=W.fitRegion()*1.05;c.cx=-W.w*.18/c.S+(reduce?0:Math.sin(time*.04)*700);c.cy=reduce?0:Math.cos(time*.033)*500;Object.assign(W.layers,{contour:1,rings:1,plan:.25,flight:0,iso:0,hi:0});W.fadeLeft=.35}
  if(!reduce){W.reveal=0}
  const f=now=>{const time=(now-t0)/1000;if(W.reveal<1)W.reveal=Math.min(1,time/2.2);if(!dirty&&(reduce||now-last<40))return;last=now;dirty=false;set(time);W.render()};f.el=cv;loop(f);
  addEventListener('resize',()=>{W.resize();dirty=true});addEventListener('themechange',()=>{W.repal();dirty=true});
}
/* aerial · site: the plan at 400 ft and a flight with its camera footprint */
function aerial(cv){
  const W=World(cv,{seed:20261123}),t0=performance.now();let dirty=true;
  function set(time){const c=W.cam;c.S=W.fitSite()*1.15;c.cx=-W.w*.16/c.S;c.cy=0;c.th=.1;Object.assign(W.layers,{contour:.08,rings:0,plan:1,flight:1,iso:0,hi:.5});W.fadeLeft=.3}
  const f=now=>{if(reduce&&!dirty)return;dirty=false;W.time=(now-t0)/1000;set(W.time);W.render()};f.el=cv;loop(f);
  addEventListener('resize',()=>{W.resize();dirty=true});addEventListener('themechange',()=>{W.repal();dirty=true});
  window.__aerialWorld=W;
}
/* models · building: the district rises, then turns; drag to turn it */
function models(cv){
  const W=World(cv,{seed:20261123}),t0=performance.now();let th=45,vth=0,drag=null,dirty=true,last=0;
  function set(time){const c=W.cam;c.S=W.fitBuilding()*.82;c.cx=-W.w*(W.w>760?.27:0)/c.S;c.cy=(W.w>760?-40:0);c.t=1;
    c.e=reduce?1:Math.min(1,Math.max(0,(time-.2)/1.6));c.e=1-Math.pow(1-c.e,3);
    if(!drag&&!reduce){th+=vth;vth*=.94;th+=.012}
    c.th=th*Math.PI/180;Object.assign(W.layers,{contour:0,rings:0,plan:1,flight:0,iso:1,hi:1});W.fadeLeft=.2}
  const f=now=>{const time=(now-t0)/1000;if(reduce&&!dirty)return;if(now-last<16)return;last=now;dirty=false;set(time);W.render()};f.el=cv;loop(f);
  const host=cv.parentElement;host.style.touchAction='pan-y';
  host.addEventListener('pointerdown',e=>{if(e.target.closest('a,button'))return;drag={x:e.clientX,th};host.setPointerCapture(e.pointerId);host.style.cursor='grabbing'});
  host.addEventListener('pointermove',e=>{if(!drag)return;const d=(e.clientX-drag.x)*.3;vth=d-(th-drag.th);th=drag.th+d;dirty=true});
  const end=()=>{drag=null;host.style.cursor='';vth=Math.max(-3,Math.min(3,vth))};host.addEventListener('pointerup',end);host.addEventListener('pointercancel',end);
  addEventListener('resize',()=>{W.resize();dirty=true});addEventListener('themechange',()=>{W.repal();dirty=true});
}
/* rolodex · one dot per Texas firm, printed row by row, each row the other way */
function rolodex(cv){
  const ctx=cv.getContext('2d'),G=[{name:'Greater Houston',n:174,named:119},{name:'Dallas-Fort Worth',n:146,named:84}],t0=performance.now();let w,h,dpr,done=false;
  function size(){dpr=Math.min(devicePixelRatio||1,2);const r=cv.getBoundingClientRect();w=r.width;h=r.height;cv.width=w*dpr;cv.height=h*dpr}
  size();
  function draw(now){
    const k=reduce?1:Math.min(1,(now-t0)/2600);ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
    const mob=w<760,cols=mob?14:15,gap=mob?11:15,r=mob?3.6:4.8,gw=cols*gap,x0=mob?Math.max(8,(w-2*gw-26)/2):w-2*gw-120-Math.max(0,(w-1500)/3),y0=mob?48:Math.max(70,h/2-Math.ceil(174/cols)*gap/2);
    const ced=css('--cedar'),ink=css('--ink'),mute=css('--mute');
    G.forEach((g,gi)=>{const gx=x0+gi*(gw+(mob?26:50));ctx.fillStyle=mute;ctx.font='500 12.5px "Plex Mono",monospace';ctx.fillText(g.name+' '+g.n,gx,y0-16);
      const rows=Math.ceil(g.n/cols);
      for(let i=0;i<g.n;i++){const row=(i/cols)|0,cp=i%cols,col=row%2===0?cp:cols-1-cp;
        const appear=(row+cp/cols)/rows;if(appear>k*1.02)continue;
        const x=gx+col*gap+gap/2,y=y0+row*gap+gap/2;ctx.beginPath();ctx.arc(x,y,r,0,6.283);
        if(i<g.named){ctx.fillStyle=ced;ctx.fill()}else{ctx.strokeStyle=ink;ctx.globalAlpha=.45;ctx.lineWidth=1.1;ctx.stroke();ctx.globalAlpha=1}}
    });
    if(k>=1)done=true;
  }
  const f=now=>{if(done)return;draw(now)};f.el=cv;loop(f);
  addEventListener('resize',()=>{size();done=false});addEventListener('themechange',()=>{done=false});
}
/* resume · the route: Coral Gables, Mexico City, Vancouver, Houston */
function resume(svg){
  const NS='http://www.w3.org/2000/svg',C=[['University of Miami','Coral Gables',25.72,-80.27,'2015',-14,26,'end'],['JLL','Mexico City',19.43,-99.13,'2018',14,4,'start'],['Marcus & Millichap · Colliers','Vancouver',49.28,-123.12,'2021',14,4,'start'],['Welcome Group · Rice','Houston',29.76,-95.37,'2025',-14,4,'end']];
  function draw(){
    const r=svg.getBoundingClientRect(),w=r.width,h=r.height,mob=w<760;svg.setAttribute('viewBox',`0 0 ${w} ${h}`);svg.innerHTML='';
    const L0=-128,L1=-74,B0=14,B1=54,px=mob?w*.1:w*.6,pw=mob?w*.8:w*.34,py=mob?h*.1:h*.12,ph=mob?h*.78:h*.74;
    const X=lo=>px+(lo-L0)/(L1-L0)*pw,Y=la=>py+(B1-la)/(B1-B0)*ph,el=(n,a)=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);svg.appendChild(e);return e};
    const ink=css('--ink'),mute=css('--mute'),sl=css('--slate'),rule=css('--rule');
    const NA=window.HIR_NA;if(NA){const cp=el('clipPath',{id:'rz'});const cr=document.createElementNS(NS,'rect');[['x',px],['y',py],['width',pw],['height',ph]].forEach(([k,v])=>cr.setAttribute(k,v));cp.appendChild(cr);
      const g=el('g',{'clip-path':'url(#rz)'}),pr=s=>s.split(' ').map(q=>{const[a,b]=q.split(',');return X(+a).toFixed(1)+','+Y(+b).toFixed(1)}).join(' ');
      NA.land.forEach(s=>{const e=document.createElementNS(NS,'polygon');e.setAttribute('points',pr(s));e.setAttribute('fill',css('--card'));e.setAttribute('stroke',mute);e.setAttribute('stroke-opacity',.45);e.setAttribute('stroke-width',1);g.appendChild(e)});
      NA.borders.forEach(s=>{const e=document.createElementNS(NS,'polyline');e.setAttribute('points',pr(s));e.setAttribute('fill','none');e.setAttribute('stroke',mute);e.setAttribute('stroke-opacity',.3);e.setAttribute('stroke-width',1);e.setAttribute('stroke-dasharray','3 3');g.appendChild(e)})}
    for(let lo=-125;lo<=-75;lo+=5)el('line',{x1:X(lo),x2:X(lo),y1:py,y2:py+ph,stroke:rule,'stroke-width':1,'stroke-opacity':.6});
    for(let la=15;la<=50;la+=5)el('line',{x1:px,x2:px+pw,y1:Y(la),y2:Y(la),stroke:rule,'stroke-width':1,'stroke-opacity':.6});
    [['30° N',30],['45° N',45]].forEach(([t,la])=>{const e=el('text',{x:px+4,y:Y(la)-6,fill:mute,'font-family':'Plex Mono, monospace','font-size':12});e.textContent=t});
    const pts=C.map(c=>[X(c[3]),Y(c[2])]);
    let d=`M${pts[0][0]},${pts[0][1]}`;for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],mx=(a[0]+b[0])/2,my=Math.min(a[1],b[1])-Math.abs(b[0]-a[0])*.18;d+=` Q${mx},${my} ${b[0]},${b[1]}`}
    const path=el('path',{d,fill:'none',stroke:sl,'stroke-width':2,'stroke-linecap':'round'});
    const len=path.getTotalLength();if(!reduce){path.style.strokeDasharray=len;path.style.strokeDashoffset=len;path.getBoundingClientRect();path.style.transition='stroke-dashoffset 3.2s cubic-bezier(.6,0,.2,1) .3s';requestAnimationFrame(()=>path.style.strokeDashoffset=0)}
    C.forEach((c,i)=>{const[x,y]=pts[i],g=el('g',{});g.style.opacity=reduce?1:0;g.style.transition=`opacity .5s ${.3+i*.8}s`;
      const dot=document.createElementNS(NS,'circle');Object.entries({cx:x,cy:y,r:i===3?7:5,fill:i===3?ink:css('--card'),stroke:ink,'stroke-width':1.6}).forEach(([k,v])=>dot.setAttribute(k,v));g.appendChild(dot);
      const MO={0:[-10,22,'end'],1:[10,20,'start'],2:[10,-10,'start'],3:[-10,-12,'end']},o=mob?MO[i]:[c[5],c[6],c[7]],tx=x+o[0],anchor=o[2],dy=o[1];
      const t1=document.createElementNS(NS,'text');Object.entries({x:tx,y:y+dy-8,fill:ink,'font-family':'Mona Sans, sans-serif','font-size':mob?13:15,'font-weight':640,'text-anchor':anchor}).forEach(([k,v])=>t1.setAttribute(k,v));t1.textContent=c[1]+' · '+c[4];g.appendChild(t1);
      const t2=document.createElementNS(NS,'text');Object.entries({x:tx,y:y+dy+9,fill:mute,'font-family':'Plex Mono, monospace','font-size':12,'text-anchor':anchor}).forEach(([k,v])=>t2.setAttribute(k,v));t2.textContent=c[0];if(!mob)g.appendChild(t2);
      svg.appendChild(g);if(!reduce)requestAnimationFrame(()=>requestAnimationFrame(()=>g.style.opacity=1))});
  }
  draw();let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(draw,150)});addEventListener('themechange',draw);
}
const map={research,aerial,models,rolodex,resume};
document.querySelectorAll('[data-header]').forEach(el=>{const f=map[el.getAttribute('data-header')];if(f)f(el)});
})();
