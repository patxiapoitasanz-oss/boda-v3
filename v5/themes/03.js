(() => {
  const q = s=>document.querySelector(s);
  const travel=q('#como-llegar');
  const toTransport=()=>{ travel.open=true; };
  const nav=q('.navigation a[href="#como-llegar"]');
  nav.addEventListener('click',toTransport);
  function openTransport(){
    if(location.hash!=='#como-llegar')return;
    toTransport();
    requestAnimationFrame(()=>travel.scrollIntoView({block:'start'}));
  }
  window.addEventListener('hashchange',openTransport);
  openTransport();
  if(location.hash==='#reloj')q('.countdown').scrollIntoView();
})();
