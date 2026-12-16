/* home.js · the descent: region, site, building, then the work */
(function(){
'use strict';
const {clamp,lerp,smooth}=WorldUtil;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine=matchMedia('(pointer:fine)').matches;
const sec=document.querySelector('.descent'),stage=sec.querySelector('.stage'),cv=stage.querySelector('canvas');
const intro=stage.querySelector('.intro'),cue=stage.querySelector('.cue');
const stops=[...stage.querySelectorAll('.stopcard')],prog=[...stage.querySelectorAll('.prog a')];
const hudEl=stage.querySelector('.hud'),hudScale=stage.querySelector('[data-hud=scale]'),hudBar=stage.querySelector('[data-hud=bar]'),hudBarL=stage.querySelector('[data-hud=barl]'),hudMode=stage.querySelector('[data-hud=mode]');
const W=World(cv,{seed:20261123});
const BANDS=[[0,.08],[.11,.31],[.33,.54],[.56,.77],[.79,1.01]];
const MODES=['Region','Region','Site','Aerial · 400 ft','Building'];
let K=[],p=0,tp=0,mx=0,my=0,tmx=0,tmy=0,t0=performance.now(),last=0,dirty=true,visible=true;

function keys(){
  const Sr=W.fitRegion(),Ss=W.fitSite(),Sb=W.fitBuilding();
  // p, S, tilt, extrude, theta(deg), contour, plan, rings, flight, iso, highlight, fadeLeft
  K=[[0,Sr*.62,0,0,0,1,0,0,0,0,0,1],[.11,Sr*.8,0,0,0,1,.1,1,0,0,0,.55],[.28,Sr*1.02,0,0,0,1,.3,1,0,0,0,0],
     [.36,Ss,0,0,6,.1,1,0,0,0,.35,0],[.51,Ss*1.1,0,0,10,.03,1,0,0,0,.6,0],[.59,Ss*.95,0,0,20,.03,1,0,1,0,.4,0],[.74,Ss*1.05,0,0,28,.03,1,0,1,0,.4,0],
     [.83,Sb,1,1,45,0,1,0,0,1,1,0],[1,Sb*1.08,1,1,53,0,1,0,0,1,1,0]];
}
keys();
function apply(pp){
  let i=0;while(i<K.length-2&&pp>K[i+1][0])i++;
  const a=K[i],b=K[i+1],f=smooth(clamp((pp-a[0])/(b[0]-a[0]),0,1)),L=(j)=>lerp(a[j],b[j],f);
  const c=W.cam;c.S=Math.exp(lerp(Math.log(a[1]),Math.log(b[1]),f));c.t=L(2);c.e=L(3);c.th=L(4)*Math.PI/180;
  const l=W.layers;l.contour=L(5);l.plan=L(6);l.rings=L(7);const fl=L(8);l.flight=fl;l.iso=L(9);l.hi=L(10);W.fadeLeft=L(11);
  const time=(performance.now()-t0)/1000;
  const wide=W.w>760;c.ox=(reduce?0:mx)+(wide?W.w*.15:0)*Math.max(l.iso,fl*.6);c.oy=(reduce?0:my)-(wide?0:W.h*.16)*Math.max(l.plan,l.rings);
  if(!reduce){c.cx=Math.sin(time*.045)*900*(1-l.plan);c.cy=Math.cos(time*.037)*600*(1-l.plan)}
}
function hud(){
  const S=W.cam.S,ratio=1152/S,nice=[50,100,200,250,500,1000,2000,2500,5280,2*5280,5*5280];
  let L=nice[0];for(const n of nice){if(n*S<=170)L=n}
  hudBar.style.width=Math.round(L*S)+'px';hudBarL.textContent=L>=5280?(L/5280)+' mi':L+' ft';
  const r=ratio>=10000?Math.round(ratio/1000)*1000:ratio>=1000?Math.round(ratio/100)*100:Math.round(ratio/10)*10;
  hudScale.textContent='1:'+r.toLocaleString('en-US');
  let m=0;BANDS.forEach((b,i)=>{if(p>=b[0]-.04)m=i});hudMode.textContent=MODES[m];
}
function ui(){
  const io=1-smooth(clamp((p-.06)/.05,0,1));intro.style.opacity=io;intro.style.transform=`translateY(${-p*90}px)`;intro.style.visibility=io<.01?'hidden':'visible';
  cue.style.opacity=p>.02?0:1;if(W.w<=760)hudEl.style.opacity=1-io;
  stops.forEach((s,i)=>{const b=BANDS[i+1];s.classList.toggle('on',p>=b[0]&&p<=b[1])});
  prog.forEach((a,i)=>{const b=BANDS[i+1]||[.995,2];a.classList.toggle('on',i<4?(p>=b[0]-.03&&p<=b[1]):p>.995)});
}
function progress(){const r=sec.getBoundingClientRect(),span=sec.offsetHeight-innerHeight;return span>0?clamp(-r.top/span,0,1):0}
function frame(now){
  requestAnimationFrame(frame);
  if(!visible||document.hidden)return;
  tp=progress();p+= (tp-p)*(reduce?1:.18);if(Math.abs(tp-p)<.0004)p=tp;
  mx+=(tmx-mx)*.06;my+=(tmy-my)*.06;
  const moving=Math.abs(tp-p)>.0004||Math.abs(tmx-mx)>.2||Math.abs(tmy-my)>.2;
  const animated=!reduce&&(W.layers.flight>.01||W.layers.contour>.05||W.reveal<1);
  const budget=W.layers.contour>.3?33:16;
  if(!(dirty||moving||(animated&&now-last>budget)))return;
  last=now;dirty=false;W.time=(now-t0)/1000;apply(p);W.render();hud();ui();
}
if(reduce){W.reveal=1}else{W.reveal=0;const go=()=>{
  const t=performance.now(),D=2400;
  (function rev(){const k=clamp((performance.now()-t)/D,0,1);W.reveal=1-Math.pow(1-k,2.2);dirty=true;if(k<1)requestAnimationFrame(rev)})();
  // headline prints behind a bead, line by line, each pass the other way
  const spans=[...intro.querySelectorAll('h1 span')];
  spans.forEach((s,i)=>{const ltr=i%2===0,bead=document.createElement('i');bead.className='bead';s.appendChild(bead);
    s.animate([{clipPath:ltr?'inset(0 100% 0 0)':'inset(0 0 0 100%)'},{clipPath:'inset(0 0 0 0)'}],{duration:760,delay:180+i*640,easing:'cubic-bezier(.65,0,.25,1)',fill:'both'});
    bead.animate([{left:ltr?'0%':'100%',opacity:1},{left:ltr?'100%':'0%',opacity:1},{opacity:0}],{duration:900,delay:180+i*640,easing:'cubic-bezier(.65,0,.25,1)',fill:'both'})});
  intro.querySelectorAll('.lead,.strip,.eyebrow').forEach((el,i)=>el.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:700,delay:(i===0?0:1300+i*160),easing:'cubic-bezier(.2,.7,.2,1)',fill:'both'}));
};document.documentElement.classList.contains('reel')?addEventListener('reeldone',go,{once:true}):go()}
if(fine&&!reduce)addEventListener('pointermove',e=>{tmx=(e.clientX/innerWidth-.5)*-28;tmy=(e.clientY/innerHeight-.5)*-18},{passive:true});
addEventListener('resize',()=>{W.resize();keys();dirty=true});
addEventListener('scroll',()=>{dirty=true},{passive:true});
addEventListener('themechange',()=>{W.repal();dirty=true});
new IntersectionObserver(es=>{visible=es[0].isIntersecting;dirty=true}).observe(sec);
prog.forEach((a,i)=>a.addEventListener('click',e=>{e.preventDefault();
  if(i===4){document.getElementById('work').scrollIntoView({behavior:reduce?'auto':'smooth'});return}
  const b=BANDS[i+1],target=sec.offsetTop+(sec.offsetHeight-innerHeight)*((b[0]+b[1])/2);scrollTo({top:target,behavior:reduce?'auto':'smooth'})}));
requestAnimationFrame(frame);
})();

/* the drone button plays the intro again: it clears the once-a-session flag, lifts off and reloads at the top */
(function(){const b=document.querySelector('.ib.replay');if(!b)return;b.addEventListener('click',()=>{if(b.classList.contains('go'))return;b.classList.add('go');try{sessionStorage.removeItem('hir-reel')}catch(e){}try{history.scrollRestoration='manual'}catch(e){}setTimeout(()=>{scrollTo(0,0);location.reload()},450)})})();
