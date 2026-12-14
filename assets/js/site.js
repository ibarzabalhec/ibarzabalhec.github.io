/* site.js · theme, menu, reveals, card over page */
(function(){
'use strict';
const root=document.documentElement;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const BG={light:'#F4F6F5',dark:'#101216'};

/* theme: the new ground prints in, one band per pass, each pass the other way */
function setTheme(t){root.setAttribute('data-theme',t);try{localStorage.setItem('hir-theme',t)}catch(e){}
  document.querySelectorAll('.thm').forEach(b=>b.setAttribute('aria-label',t==='dark'?'Use the light theme':'Use the dark theme'));
  window.dispatchEvent(new CustomEvent('themechange',{detail:t}))}
function toggleTheme(){
  const next=root.getAttribute('data-theme')==='dark'?'light':'dark';
  if(reduce||!document.body.animate){setTheme(next);return}
  const ov=document.createElement('div');ov.className='theme-print';const n=7;
  for(let i=0;i<n;i++){const s=document.createElement('i');s.style.background=BG[next];ov.appendChild(s)}
  document.body.appendChild(ov);
  const anims=[...ov.children].map((s,i)=>s.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:260,delay:i*42,easing:'cubic-bezier(.6,0,.2,1)',fill:'forwards'}));
  Promise.all(anims.map(a=>a.finished)).then(()=>{setTheme(next);requestAnimationFrame(()=>{ov.animate([{opacity:1},{opacity:0}],{duration:240,fill:'forwards'}).finished.then(()=>ov.remove())})});
}
document.querySelectorAll('.thm').forEach(b=>b.addEventListener('click',toggleTheme));
setTheme(root.getAttribute('data-theme')||'light');

/* menu sheet for small screens */
const sheet=document.querySelector('.sheet');
function sheetOpen(o){if(!sheet)return;sheet.classList.toggle('open',o);document.body.style.overflow=o?'hidden':'';if(o)sheet.querySelector('.close')?.focus()}
document.querySelectorAll('.menu-btn').forEach(b=>b.addEventListener('click',()=>sheetOpen(true)));
sheet?.querySelector('.close')?.addEventListener('click',()=>sheetOpen(false));
sheet?.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>sheetOpen(false)));

/* reveals: rise for text, a wipe for images that alternates direction */
const io=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){(e.target._wipe||e.target).classList.add('in');io.unobserve(e.target)}},{rootMargin:'0px 0px -8% 0px',threshold:.08});
document.querySelectorAll('.rv').forEach(el=>reduce?el.classList.add('in'):io.observe(el));
// a clipped element reports no intersection, so watch its parent
document.querySelectorAll('.wipe').forEach(el=>{if(reduce){el.classList.add('in');return}const h=el.parentElement;h._wipe=el;io.observe(h)});

/* card over page: image galleries and films */
let over=null,list=[],idx=0,lastFocus=null,mode='img';
function build(){
  over=document.createElement('div');over.className='over';over.setAttribute('role','dialog');over.setAttribute('aria-modal','true');
  over.innerHTML=`<div class="box"><div class="img"><img alt=""></div><div class="vid" hidden></div>
  <div class="bar"><div class="t"><b></b><span></span></div>
  <button class="ib prev" aria-label="Previous"><svg width="16" height="16" viewBox="0 0 16 16"><path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></button>
  <button class="ib next" aria-label="Next"><svg width="16" height="16" viewBox="0 0 16 16"><path d="m6 3 5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></button>
  <button class="ib close" aria-label="Close"><svg width="16" height="16" viewBox="0 0 16 16"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></button></div></div>`;
  document.body.appendChild(over);
  over.addEventListener('click',e=>{if(e.target===over)close()});
  over.querySelector('.close').onclick=close;over.querySelector('.prev').onclick=()=>step(-1);over.querySelector('.next').onclick=()=>step(1);
}
function show(){
  const it=list[idx],im=over.querySelector('.img'),vd=over.querySelector('.vid');
  over.querySelector('.t b').textContent=it.title||'';
  over.querySelector('.t span').textContent=(it.cap||'')+(list.length>1?`  ·  ${idx+1} of ${list.length}`:'');
  over.querySelector('.prev').style.display=over.querySelector('.next').style.display=list.length>1?'':'none';
  if(it.vimeo){mode='vid';im.hidden=true;vd.hidden=false;
    const col=getComputedStyle(root).getPropertyValue('--ink').trim().replace('#','');
    vd.innerHTML=`<iframe src="https://player.vimeo.com/video/${encodeURIComponent(it.vimeo)}?autoplay=1&title=0&byline=0&portrait=0&dnt=1&color=${col}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen title="${(it.title||'Film').replace(/"/g,'')}"></iframe>`}
  else if(it.mp4){mode='vid';im.hidden=true;vd.hidden=false;vd.innerHTML=`<video src="${it.mp4}"${it.poster?` poster="${it.poster}"`:''} controls autoplay muted loop playsinline style="width:100%;height:100%;object-fit:contain;background:#000"></video>`}
  else{mode='img';vd.hidden=true;vd.innerHTML='';im.hidden=false;const img=im.querySelector('img');img.src=it.src;img.alt=it.alt||it.cap||''}
}
function open(items,i){if(!over)build();list=items;idx=i||0;lastFocus=document.activeElement;show();over.classList.add('open');document.body.style.overflow='hidden';over.querySelector('.close').focus()}
function close(){over.classList.remove('open');over.querySelector('.vid').innerHTML='';document.body.style.overflow='';lastFocus?.focus?.()}
function step(d){idx=(idx+d+list.length)%list.length;show()}
document.addEventListener('keydown',e=>{
  if(over?.classList.contains('open')){if(e.key==='Escape')close();if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1);return}
  if(e.key==='Escape'&&sheet?.classList.contains('open'))sheetOpen(false);
});
document.querySelectorAll('[data-gallery]').forEach(g=>{
  let items=[];try{items=JSON.parse(g.getAttribute('data-gallery'))}catch(e){}
  const title=g.getAttribute('data-title')||'';items.forEach(it=>it.title=title);
  g.querySelectorAll('[data-i]').forEach(el=>el.addEventListener('click',()=>open(items,+el.getAttribute('data-i'))));
});
window.HIR={open};
})();
