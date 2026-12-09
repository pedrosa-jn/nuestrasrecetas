/* Local proof of concept. Reuses the real category search and grid controls. */
(() => {
 // The home already provides its own search and category navigation.
 if (esRutaInicio(new URL(location.href))) return;
 const mobile=matchMedia('(max-width:700px)');
 const tools=document.getElementById('MobileTools');
 if(!tools)return;
 const search=tools.querySelector('[data-search-open]');
 const grid=tools.querySelector('[data-layout-toggle]');
 const source=tools.querySelector('.MobileTools_Options');
 const hub=document.createElement('nav');hub.className='RecipeHub';hub.setAttribute('aria-label','Navegación inferior');
 const shade=document.createElement('div');shade.className='RecipeHub_Shade';shade.setAttribute('aria-hidden','true');
 const cat=new URLSearchParams(location.search).get('c');
 hub.innerHTML='<div class="RecipeHub_Menu" id="RecipeHubMenu" aria-hidden="true" inert><div class="RecipeHub_Title" aria-label="El menú del día es…"><svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 135.38 88.51" fill="#8b0000"><g data-reveal-word="" style="--word:1"><use href="./images/navbar/Menu_mobile_v4_shapes.svg?v=shapes-20261118#word-0"/></g><g data-reveal-word="" style="--word:3"><use href="./images/navbar/Menu_mobile_v4_shapes.svg?v=shapes-20261118#word-1"/></g><g data-reveal-word="" style="--word:2"><use href="./images/navbar/Menu_mobile_v4_shapes.svg?v=shapes-20261118#word-2"/></g><g data-reveal-word="" style="--word:0"><use href="./images/navbar/Menu_mobile_v4_shapes.svg?v=shapes-20261118#word-3"/></g><g data-reveal-word="" style="--word:4"><use href="./images/navbar/Menu_mobile_v4_shapes.svg?v=shapes-20261118#word-4"/></g></svg></div><div class="HubCategories"></div><a class="HubAdd" href="./participa.html"><strong>Añadir receta</strong><small>O reporta un error en alguna receta.</small></a></div><div class="RecipeHub_Dock" role="group" aria-label="Herramientas del recetario"><button type="button" data-hub-menu aria-label="Abrir menú" aria-expanded="false" aria-controls="RecipeHubMenu"><svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"> <path class="ml ml-a" d="M27 10 13 10C10.8 10 9 8.2 9 6 9 3.5 10.8 2 13 2 15.2 2 17 3.8 17 6L17 26C17 28.2 18.8 30 21 30 23.2 30 25 28.2 25 26 25 23.8 23.2 22 21 22L7 22"/> <path class="ml" d="M7 16 27 16"/> </svg></button></div>';
 const dock=hub.querySelector('.RecipeHub_Dock');
 const button=hub.querySelector('[data-hub-menu]');
 const menu=hub.querySelector('.RecipeHub_Menu');
 const list=hub.querySelector('.HubCategories');
 CATEGORIAS.forEach((c,i)=>{
  const link=document.createElement('a');link.href=urlCategoria(c.id);
  if(c.id===cat)link.setAttribute('aria-current','page');
  const num=document.createElement('span');num.className='HubNum';num.textContent=String(i+1).padStart(2,'0');
  const label=document.createElement('span');label.className='HubName';label.textContent=c.nombre;
  link.append(num,label);link.insertAdjacentHTML('beforeend','<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 2 4 4-4 4"/></svg>');list.append(link);
 });
 document.body.append(shade,hub);
 function state(open,focus=false){
  hub.classList.toggle('is-open',open);shade.classList.toggle('is-open',open);
  document.documentElement.classList.toggle('hub-menu-open',open);
  if(open)menu.scrollTop=0;
  button.setAttribute('aria-expanded',String(open));button.setAttribute('aria-label',open?'Cerrar menú':'Abrir menú');
  menu.inert=!open;menu.setAttribute('aria-hidden',String(!open));
  if(!open&&focus)button.focus({preventScroll:true});
 }
 button.addEventListener('click',e=>{const open=!hub.classList.contains('is-open');state(open);if(open&&e.detail===0)list.querySelector('a')?.focus({preventScroll:true})});
 shade.addEventListener('click',()=>state(false,true));
 hub.addEventListener('click',e=>{if(e.target.closest('[data-search-open],[data-layout-toggle],a[href]'))state(false)},true);
 document.addEventListener('focusin',e=>{if(hub.classList.contains('is-open')&&!hub.contains(e.target))state(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&hub.classList.contains('is-open')){e.preventDefault();state(false,true)}});
 function adapt(){
  state(false);document.documentElement.classList.toggle('has-recipe-hub',mobile.matches);
  if(mobile.matches){dock.insertBefore(search,button);dock.append(grid)}
  else{source.append(grid,search)}
 }
 mobile.addEventListener('change',adapt);
 adapt();
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const fromHome=()=>{try{const from=window.navigation?.activation?.from?.url || document.referrer;return !!from && new URL(from).origin===location.origin && esRutaInicio(new URL(from));}catch{return false}};
 const enter=()=>{if(mobile.matches&&!reduced.matches&&fromHome())dock.animate([{transform:'translateY(100%)'},{transform:'translateY(0)'}],{duration:420,easing:'cubic-bezier(.22,.7,.35,1)'});};
 // Cross-document transitions retain the named dock between categories.
 // Browsers without that API get the same positional entrance/exit on links.
 if ('onpagereveal' in window) window.addEventListener('pagereveal',e=>{if(!e.viewTransition)enter();},{once:true});
 else if(document.readyState==='complete')enter();
 else window.addEventListener('pageshow',e=>{if(!e.persisted)enter();},{once:true});
 if(!('onpageswap' in window)){
  document.addEventListener('click',e=>{
   const target=e.target.closest('a[href]');
   if(!target||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||target.target==='_blank'||target.hasAttribute('download')||!mobile.matches||reduced.matches)return;
   const url=new URL(target.href,location.href);
   if(url.origin!==location.origin||!esRutaInicio(url))return;
   e.preventDefault();state(false);dock.animate([{transform:'translateY(0)'},{transform:'translateY(100%)'}],{duration:360,easing:'cubic-bezier(.4,0,.6,1)',fill:'forwards'}).finished.then(()=>location.assign(url.href),()=>location.assign(url.href));
  });
 }
})();
