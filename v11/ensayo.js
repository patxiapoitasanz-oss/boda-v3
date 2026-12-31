(() => {
 if (!new URLSearchParams(location.search).has('ensayo')) return;
 const q = s=>document.querySelector(s);
 const form = q('#rsvp-form');
 const feedback = document.createElement('p');
 feedback.className='demo-note';
 feedback.textContent=tr('Modo de ensayo. No se enviará tu respuesta.');
 document.addEventListener('invitationlanguage',()=>{feedback.textContent=tr('Modo de ensayo. No se enviará tu respuesta.');
   if(!q('#rsvp-success').hidden)translateDemo();
 });
 function translateDemo(){
   q('#rsvp-success h3').textContent=tr('Ensayo terminado');
   q('#rsvp-success-copy').textContent=tr('No se ha enviado ni guardado ninguna respuesta.');
   q('#nueva-confirmacion').textContent=tr('Volver a probar');
 }
 q('.form-heading').after(feedback);
 const review=q('#step-review');
 new MutationObserver(()=>{
   if(!review.hidden)q('.submit').textContent=tr('Terminar ensayo');
 }).observe(review,{attributes:true,attributeFilter:['hidden']});
 // Prevent any submission even if the invitation's validation script changes.
 window.BODA_CONFIG = {};
 form.addEventListener('submit',e=>{
   if(review.hidden)return;
   e.preventDefault();e.stopImmediatePropagation();
   const receipt=q('#rsvp-success');
   form.hidden=true;receipt.hidden=false;
   translateDemo();
   q('#rsvp-receipt').hidden=q('#rsvp-success .field-help').hidden=true;
   receipt.focus();
 },true);
})();
