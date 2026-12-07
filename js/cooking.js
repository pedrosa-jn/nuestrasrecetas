(() => {
 'use strict';
 const modal=document.querySelector('#ModalReceta');
 if(!modal)return;
 const ingredients=modal.querySelector('#ModalIng'),steps=modal.querySelector('#ModalPasos');
 const SVG='http://www.w3.org/2000/svg',burgundy='var(--cocina-ink, #8b0000)',paper='var(--cocina-paper, #f5f5f0)';
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const key='recetario-favoritas-v1';
 function readFavorites(){
  try{const data=JSON.parse(localStorage.getItem(key)||'[]');return new Set(Array.isArray(data)?data.filter(v=>typeof v==='string'):[]);}catch{return null;}
 }
 let favorites=readFavorites()||new Set();
 const checked=new Map();let recipeId='',generation=0,running=false;
 // Paper-ribbon motion, inspired by Aaron Iker's Bookmark Button.
 const ribbon=[
 'M26 6 L10 6 L10 18 C10 22.7 10 30 10 30 C10 30 18 23.5 18 23.5 C18 23.5 26 30 26 30 C26 30 26 22.7 26 18 L26 6 Z',
 'M26 6 L10 6 L10 18 C10 22.7 11 28 11 28 C11 28 17.5 19.5 18 19.5 C18.5 19.5 25 28 25 28 C25 28 26 22.7 26 18 L26 6 Z',
 'M26 6 L10 6 L10 18 C10 22.7 8 31 8 31 C8 31 16 26.5 18 23.5 C20 26.5 28 31 28 31 C28 31 26 22.7 26 18 L26 6 Z'
 ];
 const fold=[
 'M10 6 C10 6 14.9 6 18 6 C21.1 6 26 6 26 6 C26 6 26 6 26 6 L10 6 C10 6 10 6 10 6 Z',
 'M10 6 C10 6 14.9 6 18 6 C21.1 6 26 6 26 6 C26 6 28 8.5 28 10 L8 10 C8 8.5 10 6 10 6 Z',
 'M10 6 C10 6 14.9 6 18 6 C21.1 6 26 6 26 6 C26 6 31 10.5 26 14 L10 14 C5 10.5 10 6 10 6 Z',
 'M8 16.5 C8 16.5 9.9 22.5 18 22.5 C26.1 22.5 28 16.5 28 16.5 C28 16.5 31 20 26 23.5 L10 23.5 C5 20 8 16.5 8 16.5 Z',
 'M8 28 C8 28 12.9 28.5 18 25.5 C23.1 28.5 28 27.5 28 27.5 C28 27.5 26 24 26 23.5 L10 23.5 C10 25 8 28 8 28 Z',
 'M10 30 C10 30 17.9 23.5 18 23.5 C18.1 23.5 26 30 26 30 C26 30 26 23.5 26 23 L10 23 C10 24.5 10 30 10 30 Z'
 ];
 const header=modal.querySelector('.ModalReceta_Header'), photo=modal.querySelector('.ModalReceta_Imagen');
 function action(name,label,icon){
  const b=document.createElement('button');b.type='button';b.className='CocinaAction '+name;b.setAttribute('aria-label',label);b.title=label;b.innerHTML=icon;return b;
 }
 const bookmark=action('CocinaBookmark','Guardar en favoritas',`<svg aria-hidden="true" viewBox="0 0 36 36">
 <defs><clipPath id="cocina-bookmark-slot"><rect x="0" y="5" width="36" height="31"/></clipPath><clipPath id="cocina-bookmark-wipe"><circle cx="18" cy="36" r="32"/></clipPath></defs>
 <rect class="CocinaBookmarkFill" x="9" y="5" width="18" height="0" rx="1" fill="${burgundy}"/>
 <g clip-path="url(#cocina-bookmark-slot)"><g class="CocinaBookmarkRibbon"><path class="CocinaBookmarkSolid" fill="${burgundy}" d="${ribbon[0]}"/><path class="CocinaBookmarkOutline" fill="${paper}" clip-path="url(#cocina-bookmark-wipe)" d="${ribbon[0]}"/></g><path class="CocinaBookmarkFold" fill="${paper}" d="${fold[0]}"/></g></svg>`);
 const share=action('CocinaShare','Compartir receta','<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M7 11C6.07003 11 5.60504 11 5.22354 11.1022C4.18827 11.3796 3.37962 12.1883 3.10222 13.2235C3 13.605 3 14.07 3 15V16.2C3 17.8802 3 18.7202 3.32698 19.362C3.6146 19.9265 4.07354 20.3854 4.63803 20.673C5.27976 21 6.11984 21 7.8 21H16.2C17.8802 21 18.7202 21 19.362 20.673C19.9265 20.3854 20.3854 19.9265 20.673 19.362C21 18.7202 21 17.8802 21 16.2V15C21 14.07 21 13.605 20.8978 13.2235C20.6204 12.1883 19.8117 11.3796 18.7765 11.1022C18.395 11 17.93 11 17 11M16 7L12 3M12 3L8 7M12 3V15" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>');
 const report=action('CocinaReport','Reportar un error en esta receta','<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 8V12M12 16H12.01M22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>');
 header.prepend(bookmark,share);
 header.insertBefore(report,header.querySelector('.ModalReceta_Cerrar'));
 const status=document.createElement('p');status.className='CocinaShareStatus';status.setAttribute('role','status');header.append(status);
 let statusTimer;
 function feedback(message){clearTimeout(statusTimer);status.textContent=message;status.classList.add('is-visible');statusTimer=setTimeout(()=>status.classList.remove('is-visible'),2200);}
 share.addEventListener('click',async()=>{
  const recipe=RECETAS.find(r=>r.id===recipeId);if(!recipe)return;
  const url=new URL('https://pedrosa-jn.github.io/nuestrasrecetas/categoria.html');
  url.searchParams.set('c',recipe.categoria);url.hash=recipe.id;
  const title=[recipe.titulo,recipe.autor].filter(Boolean).join(' · ');
  if(navigator.share){try{await navigator.share({title,url:url.href});return;}catch(e){if(e.name==='AbortError')return;}}
  try{await navigator.clipboard.writeText(url.href);feedback('Enlace copiado');}
  catch{window.prompt('Copia el enlace de la receta:',url.href);}
 });
 report.addEventListener('click',()=>{if(recipeId)window.RecetarioReportForm?.open(recipeId,report);});
 const body=bookmark.querySelector('.CocinaBookmarkRibbon'),solid=bookmark.querySelector('.CocinaBookmarkSolid'),outline=bookmark.querySelector('.CocinaBookmarkOutline'),corner=bookmark.querySelector('.CocinaBookmarkFold'),wipe=bookmark.querySelector('#cocina-bookmark-wipe circle'),fill=bookmark.querySelector('.CocinaBookmarkFill');
 const numbers=/-?\d+(?:\.\d+)?/g,clamp=x=>Math.max(0,Math.min(1,x)),out=x=>1-(1-x)**2,elastic=x=>x===0||x===1?x:1+2**(-10*x)*Math.sin((x-.7/4)*2*Math.PI/.7);
 function morph(a,b,t){const values=b.match(numbers).map(Number);let i=0;return a.replace(numbers,v=>{const start=Number(v),end=values[i++];return(start+(end-start)*t).toFixed(3);});}
 const bodyPath=d=>{solid.setAttribute('d',d);outline.setAttribute('d',d);};
 function label(saved){bookmark.setAttribute('aria-pressed',String(saved));bookmark.setAttribute('aria-label',saved?'Quitar de favoritas':'Guardar en favoritas');bookmark.title=saved?'Quitar de favoritas':'Guardar en favoritas';}
 function renderBookmark(saved){++generation;running=false;label(saved);solid.setAttribute('visibility',saved?'visible':'hidden');outline.setAttribute('fill','none');bodyPath(ribbon[0]);body.setAttribute('transform','translate(0 0)');wipe.setAttribute('r',saved?'0':'32');fill.setAttribute('height','0');corner.setAttribute('d',fold[0]);corner.setAttribute('fill',saved?burgundy:paper);}
 function animateBookmark(saved){
  const token=++generation;running=true;label(saved);solid.setAttribute('visibility','visible');outline.setAttribute('fill',paper);if(reduce.matches){renderBookmark(saved);return;}
  const start=performance.now(),duration=saved?1025:750;
  const frame=now=>{
   if(token!==generation)return;
   const time=Math.min(duration,now-start);
   if(saved){
    body.setAttribute('transform',`translate(0 ${-28*out(clamp(time/400))})`);
    fill.setAttribute('height',String(19*out(clamp((time-300)/125))));
    const stops=[0,125,275,400,525,1025],seg=Math.min(4,stops.findIndex((v,i)=>i>0&&time<=v)-1),i=seg<0?4:seg;
    let t=clamp((time-stops[i])/(stops[i+1]-stops[i]));if(i===2)t=t*t;if(i===4)t=elastic(t);
    corner.setAttribute('d',morph(fold[i],fold[i+1],t));corner.setAttribute('fill',time>=450?burgundy:paper);
   }else{
    corner.setAttribute('fill',paper);
    const t=time<150?out(time/150):elastic(clamp((time-150)/600));
    bodyPath(time<150?morph(ribbon[1],ribbon[2],t):morph(ribbon[2],ribbon[0],t));
    wipe.setAttribute('r',String(32*out(clamp(time/200))));
   }
   if(time<duration)requestAnimationFrame(frame);else renderBookmark(saved);
  };requestAnimationFrame(frame);
 }
 bookmark.addEventListener('pointerdown',()=>{
  if(!favorites.has(recipeId)||running||reduce.matches)return;
  const token=++generation,start=performance.now();
  const pinch=now=>{if(token!==generation)return;const t=clamp((now-start)/150);bodyPath(morph(ribbon[0],ribbon[1],out(t)));if(t<1)requestAnimationFrame(pinch);};requestAnimationFrame(pinch);
 });
 bookmark.addEventListener('pointercancel',()=>{if(!running)renderBookmark(favorites.has(recipeId));});
 bookmark.addEventListener('pointerleave',()=>{if(!running)renderBookmark(favorites.has(recipeId));});
 bookmark.addEventListener('click',()=>{if(!recipeId||running)return;favorites=readFavorites()||favorites;const saved=!favorites.has(recipeId);if(saved)favorites.add(recipeId);else favorites.delete(recipeId);try{localStorage.setItem(key,JSON.stringify([...favorites]));}catch{}animateBookmark(saved);});
 window.addEventListener('storage',event=>{
  if(event.key!==key&&event.key!==null)return;
  const current=readFavorites();if(!current)return;
  favorites=current;if(recipeId)renderBookmark(favorites.has(recipeId));
 });
 // Hand-drawn circles and varying double strokes from the two visual references.
 function circle(){
  const s=document.createElementNS(SVG,'svg');s.setAttribute('viewBox','0 0 100 100');s.setAttribute('class','CocinaCirculo');s.setAttribute('aria-hidden','true');
  s.innerHTML='<circle cx="50" cy="50" r="43"/><path pathLength="1" transform="translate(50 50) rotate(-8) scale(1.55) translate(-50 -50)" d="M32 36 Q29 39 25 46 L49 24 Q55 20 56 26 L27 58 Q25 64 31 61 L66 32 Q71 28 72 34 L39 70 Q36 75 42 75 L76 49 Q80 46 75 55 L58 77 Q56 81 64 75 L73 68"/>';return s;
 }
 // Deliberately different pen gestures: each step has its own character,
 // with small fresh imperfections whenever it is marked again.
 const strikeProfiles=[
  {curves:[[-.35,-.85,-.55,-.15,.15,-.12],[.35,.7,.25,.15,-.35,-.18]], trims:[[0,0],[2,3]]},
  {curves:[[.40,.15,-.25,-.55,-.65,-.8],[.08,-.32,.15,.38,.55,.12]], trims:[[1,1],[4,0]]},
  {curves:[[-.75,-.42,-.1,.25,.5,.68],[.55,.4,-.10,-.5,-.7,-.6]], trims:[[0,3],[2,0]]},
  {curves:[[-.18,-.3,.6,.1,-.52,-.30],[.25,-.62,-.35,.12,.75,.35]], trims:[[3,0],[0,5]]},
  {curves:[[.64,.5,.15,-.48,-.25,-.72],[.30,.78,.20,-.10,-.42,-.42]], trims:[[0,0],[5,2]]},
  {curves:[[-.35,.10,.65,.35,-.25,-.10],[.30,.65,.15,-.20,.52,.84]], trims:[[2,4],[0,0]]}
 ];
 function drawStrike(button,animate,seed){
  button.querySelector('.CocinaTachado')?.remove();const text=button.querySelector('.CocinaTexto'),bounds=button.getBoundingClientRect();if(!bounds.width||!bounds.height)return;
  const r=document.createRange();r.selectNodeContents(text);const rects=[...r.getClientRects()].filter(rect=>rect.width>0&&rect.height>0);if(!rects.length)return;
  const canvas=document.createElementNS(SVG,'svg');canvas.setAttribute('class',`CocinaTachado${animate&&!reduce.matches?' is-drawing':''}`);canvas.setAttribute('viewBox',`0 0 ${bounds.width} ${bounds.height}`);canvas.setAttribute('aria-hidden','true');
  const size=parseFloat(getComputedStyle(text).fontSize),noise=seed||Array.from({length:64*rects.length},()=>Math.random());button._cocinaNoise=noise;let at=0;
  const jitter=(a,b)=>a+(noise[(at++)%noise.length]??.5)*(b-a);
  const step=Number(button.dataset.cocinaStep)||0;
  // The number is outside the ink, even when the step wraps onto several lines.
  const numberRight=button.querySelector('.CocinaNumero').getBoundingClientRect().right-bounds.left;
  rects.forEach((rect,idx)=>{
   const left=Math.max(numberRight+2,rect.left-bounds.left-.75),right=Math.min(bounds.width,rect.right-bounds.left+2);
   const mid=rect.top-bounds.top+rect.height*.56;
   const gap=Math.max(2.4,size*.18),amplitude=Math.max(1.75,size*.19);
   const profile=strikeProfiles[(step+idx)%strikeProfiles.length];
   for(let line=0;line<2;line++){
    const trims=profile.trims[line],available=Math.max(1,right-left);
    const a=left+Math.min(available*.12,Math.max(0,trims[0]+jitter(0,1.2)));
    const b=Math.max(a+1,right-Math.min(available*.14,Math.max(0,trims[1]+jitter(-.8,1.4))));
    const w=b-a,base=mid+(line===0?-gap/2:gap/2)+jitter(-.45,.45);
    const y=profile.curves[line].map(v=>base+v*amplitude+jitter(-.38,.38));
    const path=document.createElementNS(SVG,'path');
    path.setAttribute('d',`M ${a.toFixed(2)} ${y[0].toFixed(2)} C ${(a+w*.18).toFixed(2)} ${y[1].toFixed(2)} ${(a+w*.35).toFixed(2)} ${y[2].toFixed(2)} ${(a+w*.51).toFixed(2)} ${y[3].toFixed(2)} S ${(a+w*.84).toFixed(2)} ${y[4].toFixed(2)} ${b.toFixed(2)} ${y[5].toFixed(2)}`);
    path.setAttribute('pathLength','1');path.setAttribute('stroke-width',String(Math.max(1.35,size*.09)*jitter(.88,1.15)));
    path.style.setProperty('--draw-delay',`${idx*85+line*115}ms`);path.style.setProperty('--draw-duration',`${Math.round(jitter(235,285))}ms`);canvas.append(path);
   }
  });button.append(canvas);
 }
 function placeActions(){if(photo.classList.contains('is-placeholder')){header.prepend(bookmark,share);header.insertBefore(report,header.querySelector('.ModalReceta_Cerrar'));header.append(status);}else{photo.append(bookmark,share,report,status);}}
 const states=()=>{if(!checked.has(recipeId))checked.set(recipeId,{ingredients:new Set(),steps:new Set()});return checked.get(recipeId);};
 function enhance(list,type,state){
  list.setAttribute('role','list');
  [...list.children].forEach((li,index)=>{
   if(li.classList.contains('ModalReceta_Pendiente'))return;
   const original=li.textContent,button=document.createElement('button');button.type='button';button.className='CocinaFila';
   const marker=type==='ingredients'?circle():document.createElement('span');
   if(type==='steps'){marker.className='CocinaNumero';marker.textContent=`${index+1}.`;button.dataset.cocinaStep=String(index);}marker.setAttribute('aria-hidden','true');
   const text=document.createElement('span');text.className='CocinaTexto';text.textContent=original;button.setAttribute('aria-pressed',String(state.has(index)));
   if(type==='steps')button.setAttribute('aria-label',`Paso ${index+1}: ${original}`);
   button.append(marker,text);li.replaceChildren(button);
   button.addEventListener('click',()=>{const selected=button.getAttribute('aria-pressed')!=='true';button.setAttribute('aria-pressed',String(selected));if(selected)state.add(index);else state.delete(index);
    if(type==='steps'){if(selected)drawStrike(button,true);else{const old=button.querySelector('.CocinaTachado');if(old&&!reduce.matches){old.classList.remove('is-drawing');old.classList.add('is-erasing');setTimeout(()=>old.remove(),155);}else old?.remove();}}
   });
  });
 }
 function redraw(){if(!modal.classList.contains('activo'))return;steps.querySelectorAll('.CocinaFila[aria-pressed="true"]').forEach(b=>drawStrike(b,false,b._cocinaNoise));}
 let resizeTimer=0;const schedule=()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(redraw,120);};window.addEventListener('resize',schedule,{passive:true});document.fonts?.ready.then(schedule);
 window.RecetarioCocina={prepare(id){recipeId=id;placeActions();renderBookmark(favorites.has(id));status.classList.remove('is-visible');const state=states();enhance(ingredients,'ingredients',state.ingredients);enhance(steps,'steps',state.steps);requestAnimationFrame(()=>requestAnimationFrame(redraw));}};
})();
