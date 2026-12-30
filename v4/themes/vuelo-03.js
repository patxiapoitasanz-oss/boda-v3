(() => {
  const box=document.querySelector('#vuelo-isa');
  if(!box || typeof box.showModal!=='function')return;
  const replay=document.querySelector('.flight-replay');
  const sky=box.querySelector('.sky'), trace=box.querySelector('.contrail');
  const trail=box.querySelector('#corazon'), mask=box.querySelector('#tramo');
  const plane=box.querySelector('.aeroplane'), card=box.querySelector('.tow');
  // La estela nace en la punta de la cola, también al girar y al despegar.
  const tailX=1136/1152, tailY=590/883;
  plane.style.transformOrigin=(tailX*100)+'% '+(tailY*100)+'%';
  const skip=box.querySelector('button');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let frame=0, guard=0, start=0, s, lastProgress=0;
  const clamp=x=>Math.max(0,Math.min(x,1));
  const ease=x=>{const t=clamp(x);return t*t*(3-2*t)};
  const mix=(a,b,t)=>a+(b-a)*t;
  function geometry(){
    const w=sky.clientWidth, h=sky.clientHeight, portrait=w<=h;
    const pw=plane.offsetWidth, ph=plane.offsetHeight;
    const cw=card.offsetWidth, ch=card.offsetHeight;
    const r=portrait?Math.min(w*.114,h*.066):Math.min(w*.059,h*.107);
    const x=portrait?w*.535:w*.385;
    // En el giro superior deben caber el radio del corazón y la mano levantada.
    const y=portrait?Math.max(ph*.66+r+7,(h-ch)*.33):h*.439;
    // Dejar sitio a la hélice en el margen izquierdo del corazón.
    const ax=portrait?Math.max(pw*.96,w*.318):Math.max(pw*1.02,w*.259);
    const ay=y-r*.39;
    const cx=portrait?w*.50:w*.717, cy=portrait?h*.548:h*.466;
    const joinX=portrait?w*1.04:cx-cw*.45, joinY=portrait?Math.min(y+r*2.15,cy-ch*.5-6):cy+ch*.057;
    // Una sola trayectoria. El primer tramo se recorta en el borde del retrato al llegar.
    const d=[
      'M',w+pw,y+r*2.4,
      'C',w*.93,y+r*2.3,joinX+r*.68,joinY+r*.45,joinX,joinY,
      'C',joinX-r*.64,joinY-r*.08,x+r*1.25,y+r*.67,x,y+r*.97,
      'C',x-r*.48,y+r*.57,x-r*1.11,y+r*.04,x-r*.96,y-r*.54,
      'C',x-r*.8,y-r*1.22,x-r*.14,y-r*1.05,x,y-r*.4,
      'C',x+r*.17,y-r*1.1,x+r*.91,y-r*1.15,x+r*.98,y-r*.45,
      'C',x+r*1.05,y+r*.075,x+r*.44,y+r*.64,x,y+r*.97,
      'C',x-r*.8,y+r*.98,ax+r*.86,ay+r*.96,ax,ay
    ].join(' ');
    mask.setAttribute('d',d);trail.setAttribute('d',d);
    const length=trail.getTotalLength();
    mask.setAttribute('stroke-dasharray',length+' '+(length+8));
    s={w,h,pw,ph,cw,ch,r,x,y,ax,ay,cx,cy,joinX,length,portrait};
  }
  function draw(t){
    const {w,h,pw,ph,cw,ch,r,ax,ay,cx,cy,joinX,length,portrait}=s;
    const pull=ease((t-.035)/.52);
    const lift=ease((t-.74)/.22);
    const pathTime=clamp(t/.609);
    // Frenar al terminar el corazón y dejar tiempo para leer la tarjeta.
    const distance=length*(1-(1-pathTime)**1.39);
    const point=trail.getPointAtLength(distance);
    const angle=Math.sin(t*21)*5.5*(1-ease((t-.51)/.1))+3+lift*13;
    const adjustedX=mix(point.x,-pw*.42,lift);
    const adjustedY=mix(point.y,ay-h*.21,lift);
    plane.style.transform='translate3d('+(adjustedX-pw*tailX)+'px,'+(adjustedY-ph*tailY)+'px,0) rotate('+angle+'deg) scale('+(1-.32*lift)+')';
    mask.setAttribute('stroke-dashoffset',Math.max(0,length-distance));
    
    trail.style.opacity=String(.93*(1-ease((t-.74)/.15)));
    const px=mix(w+cw*.51,mix(cx,w/2,lift),pull);
    const edge=portrait ? w-mix(0,.1*w,pull) : Math.min(w,px-cw*.472);
    trace.style.clipPath='inset(0 '+(w-edge)+'px 0 0)';
    const py=mix(cy+ch*.10,mix(cy,h*.46,lift),pull)-Math.sin(pull*Math.PI)*ch*.072;
    const roll=5*(1-pull)-2*Math.sin(pull*Math.PI);
    card.style.transform='translate3d('+(px-cw/2)+'px,'+(py-ch/2)+'px,0) rotate('+roll+'deg) scale('+(1.065-pull*.065-lift*.122)+')';
    box.style.opacity=String(1-ease((t-.90)/.10));
  }
  function finish(){
    cancelAnimationFrame(frame);clearTimeout(guard);
    if(box.open)box.close();
    box.style.opacity='';
  }
  function step(now){
    if(!box.open)return;
    if(!start)start=now;
    lastProgress=Math.max(0,(now-start)/4450);
    if(lastProgress>=1){finish();return}
    draw(lastProgress);
    frame=requestAnimationFrame(step);
  }
  function fly(){
    if(box.open)return;
    start=0;
    box.showModal();
    geometry();
    lastProgress=reduce.matches ? .68 : 0;
    draw(lastProgress);
    if(!reduce.matches)frame=requestAnimationFrame(step);
    guard=setTimeout(finish,reduce.matches?3800:5250);
  }
  skip.addEventListener('click',finish);
  box.addEventListener('cancel',e=>{e.preventDefault();finish()});
  box.addEventListener('close',()=>{if(!box.open)finish()});
  replay.hidden=false;
  replay.addEventListener('click',fly);
  reduce.addEventListener('change',finish);
  window.addEventListener('resize',()=>{if(box.open){geometry();draw(lastProgress)}});
  window.addEventListener('pagehide',finish);
  if(!location.hash&&!reduce.matches&&performance.getEntriesByType('navigation')[0]?.type!=='back_forward')fly();
})();
