(()=>{
 const q=s=>document.querySelector(s);
 const menu=q('.menu-toggle');
 document.addEventListener('click',e=>{if(menu.getAttribute('aria-expanded')==='true'&&!e.target.closest('.header'))menu.click()});
 q('.header').addEventListener('focusout',e=>{if(e.relatedTarget&&!e.relatedTarget.closest('.header')&&menu.getAttribute('aria-expanded')==='true')menu.click()});
 document.querySelector('meta[name=theme-color]').content=getComputedStyle(q('.header')).backgroundColor;
 let album=[...document.querySelectorAll('.gallery-grid img')].filter(el=>el.alt);
 const viewer=document.createElement('dialog');
 viewer.className='visor';
 viewer.setAttribute('aria-label','Parte de nuestra historia');
 viewer.innerHTML='<button autofocus class="close-photo" aria-label="Cerrar foto"><svg viewBox="0 0 24 24"><path d="M5 5l14 14m0-14L5 19"/></svg></button><img alt=""><div><button aria-label="Foto anterior"><svg viewBox="0 0 24 24"><path d="M16 3l-9 9 9 9"/></svg></button><span aria-live="polite"></span><button aria-label="Foto siguiente"><svg viewBox="0 0 24 24"><path d="M8 3l9 9-9 9"/></svg></button></div>';
 document.body.append(viewer);
 const [close,prev,next]=viewer.querySelectorAll('button'), photo=viewer.querySelector('img');
 let pos=0, startX;
 function show(i){
   pos=(i+album.length)%album.length;
   const source=album[pos];
   photo.alt=source.alt;
   photo.src=source.src.replace('-sm.webp','.webp');
   viewer.querySelector('span').textContent=(pos+1)+' / '+album.length;
 }
 album.forEach((img,i)=>{
   img.setAttribute('role','button');img.tabIndex=0;
   img.setAttribute('aria-label',tr('Ampliar foto. ')+img.alt);
   img.onclick=()=>{album=[...document.querySelectorAll('.gallery-grid img')].filter(el=>el.alt);show(album.indexOf(img));viewer.showModal()};
   img.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();img.click()}});
 });
 function translateGallery(){
   viewer.setAttribute('aria-label',tr('Parte de nuestra historia'));
   [close,prev,next].forEach((el,i)=>el.setAttribute('aria-label',tr(['Cerrar foto','Foto anterior','Foto siguiente'][i])));
   album.forEach(img=>img.setAttribute('aria-label',tr('Ampliar foto. ')+img.alt));
 }
 document.addEventListener('invitationlanguage',translateGallery);
 translateGallery();
 close.onclick=()=>viewer.close();
 viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
 next.onclick=()=>show(pos+1);prev.onclick=()=>show(pos-1);
 viewer.onkeydown=e=>{if(e.key==='ArrowRight')next.click();if(e.key==='ArrowLeft')prev.click()};
 viewer.ontouchstart=e=>{startX=e.touches.length===1?e.touches[0].clientX:null};
 viewer.ontouchend=e=>{if(startX===null||e.touches.length)return;const dx=e.changedTouches[0].clientX-startX;if(Math.abs(dx)>55)show(pos-Math.sign(dx))};
 // Keep every time legible while the route advances.
 const stops=[...document.querySelectorAll('.programme-stop')];
 const observer=new IntersectionObserver(entries=>{
   for(const entry of entries)if(entry.isIntersecting)entry.target.classList.add('passed');
 },{rootMargin:'0px 0px -14%'});
 stops.forEach(stop=>observer.observe(stop));
})();
