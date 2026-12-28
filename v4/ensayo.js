(() => {
 if (!new URLSearchParams(location.search).has('ensayo')) return;
 const q = s=>document.querySelector(s);
 const form = q('#rsvp-form');
 const feedback = document.createElement('p');
 feedback.className='demo-note';
 feedback.textContent='Modo de ensayo. No se enviará tu respuesta.';
 q('.form-heading').after(feedback);
 const review=q('#step-review');
 new MutationObserver(()=>{
   if(!review.hidden)q('.submit').textContent='Terminar ensayo';
 }).observe(review,{attributes:true,attributeFilter:['hidden']});
 // Prevent any submission even if the invitation's validation script changes.
 window.BODA_CONFIG = {};
 form.addEventListener('submit',e=>{
   if(review.hidden)return;
   e.preventDefault();e.stopImmediatePropagation();
   const receipt=q('#rsvp-success');
   form.hidden=true;receipt.hidden=false;
   q('#rsvp-success h3').textContent='Ensayo terminado';
   q('#rsvp-success-copy').textContent='No se ha enviado ni guardado ninguna respuesta.';
   q('#rsvp-receipt').hidden=q('#rsvp-success .field-help').hidden=true;
   q('#nueva-confirmacion').textContent='Volver a probar';
   receipt.focus();
 },true);
})();
