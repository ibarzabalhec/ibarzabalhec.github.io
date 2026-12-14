/* aerial.js · header loop, films on Vimeo, photographs */
(function(){
'use strict';
const A=window.AERIAL||{},E=s=>String(s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
// header loop replaces the drawn flight once a clip exists
if(A.loop){const v=document.querySelector('.phead video.loop'),cv=document.querySelector('.phead canvas');
  const phone=matchMedia('(max-width:760px)').matches&&A.loop.mp4Phone;v.src=phone?A.loop.mp4Phone:A.loop.mp4;if(A.loop.poster)v.poster=A.loop.poster;
  v.hidden=false;v.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:cover';if(cv)cv.style.display='none';
  if(!reduce){v.autoplay=true;v.play().catch(()=>{})}}
// films
if(A.films&&A.films.length){const sec=document.getElementById('films'),g=sec.querySelector('.films');sec.hidden=false;
  g.innerHTML=A.films.map((f,i)=>`<button type="button" class="film rv${i===0?' feat':''}" data-k="${i}"><img src="${E(f.poster)}" alt="" loading="lazy"><span class="meta"><span><b>${E(f.title)}</b><br><span>${E([f.place,f.date].filter(Boolean).join(' · '))}</span></span><span>${E(f.runtime)}</span></span></button>`).join('');
  const fitems=A.films.map(f=>({vimeo:f.vimeo,mp4:f.mp4,poster:f.poster,title:f.title,cap:[f.place,f.date].filter(Boolean).join(' · ')}));g.querySelectorAll('.film').forEach(b=>b.addEventListener('click',()=>window.HIR.open(fitems,+b.dataset.k)));
  g.querySelectorAll('.rv').forEach(el=>el.classList.add('in'))}
// photographs
if(A.photos&&A.photos.length){const sec=document.getElementById('photos'),g=sec.querySelector('.photos');sec.hidden=false;
  const items=A.photos.map(p=>({src:p.src,cap:[p.place,p.date].filter(Boolean).join(' · '),title:'Aerial photograph'}));
  g.innerHTML=A.photos.map((p,i)=>`<button type="button" data-k="${i}" aria-label="View larger: ${E(p.place)}"><img src="${E(p.thumb||p.src)}" alt="${E(p.place)}" loading="lazy"></button>`).join('');
  g.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>window.HIR.open(items,+b.dataset.k)))}
})();
