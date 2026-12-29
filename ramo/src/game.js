'use strict';
(()=>{
const $=id=>document.getElementById(id);
const {clamp,state,schedule,resolve,EDGE,SPEED,multiplier}=RamoRules;
const board=RamoBoard, art=RamoArt;
const money=n=>n.toLocaleString('es-ES',{useGrouping:'always'});
const touch=matchMedia('(pointer:coarse)').matches;
const controlHint=touch?'Desliza el dedo para moverte.':'Mueve el ratón o usa ← → o A y D.';
const launchParams=new URLSearchParams(location.search);
const test=board.local&&launchParams.has('prueba');
let mode='home',s=null,name='',session,next,phaseBefore,ending=0,count=0,last=0;
let saved,showId=0,dialog='',previousFocus,adminKey,forced=false;
const keys=new Set();
let pointerId,goal=null,previousDir=0,changed=-5000,announce=0;
const sound=(()=>{
  // El silencio se conserva entre partidas, pero no al volver a abrir el enlace.
  let ac,muted=false,playing;
  const clips={};
  let voiceClips=[];
  function reflect(){
    $('sound').querySelector('use').setAttribute('href',muted?'#mute':'#loud');
    $('sound').setAttribute('aria-label',muted?'Activar sonido':'Silenciar sonido');
    $('sound').title=$('sound').getAttribute('aria-label');
  }
  reflect();
  function unlock(){
    if(muted)return;
    try{
      if(!ac){
        const Context=window.AudioContext||window.webkitAudioContext;
        ac=new Context();
        for(const [k,url] of [['music','batres'],['voice','estoy-bien']]){
          fetch('assets/'+url+'.mp3').then(r=>r.arrayBuffer()).then(buf=>ac.decodeAudioData(buf)).then(track=>{
            clips[k]=track;if(k==='music'&&['run','count'].includes(mode))start()
          }).catch(()=>{});
        }
      }
      if(ac.state!=='running')ac.resume().catch(()=>{});
    }catch{}
  }
  function stop(){
    try{playing?.stop()}catch{}
    playing=null;
    for(const src of voiceClips)try{src.stop()}catch{}
    voiceClips=[]
  }
  function start(){
    if(muted||!ac||!clips.music||playing)return;
    const gain=ac.createGain();gain.gain.value=.29;
    playing=ac.createBufferSource();playing.loop=true;playing.buffer=clips.music;
    playing.connect(gain);gain.connect(ac.destination);playing.start(0,((s?.t||0)/1000)%clips.music.duration)
  }
  function lose(){
    stop();if(!ac||muted||!clips.voice)return;
    const data=clips.voice;
    for(const [when,offset] of [[0,0],[4.05,3.04]]){
      const src=ac.createBufferSource();src.buffer=data;
      const gain=ac.createGain();gain.gain.value=.94;
      src.connect(gain);gain.connect(ac.destination);src.start(ac.currentTime+when,offset);
      voiceClips.push(src)
    }
  }
  function fx(type){
    if(muted||!ac)return;
    const burp=type==='beer';
    const [from,to,dur]=({beer:[124,50,.48],catch:[510,1180,.13],bonus:[350,1620,.23],miss:[320,75,.39],heel:[190,48,.23],tick:[640,430,.1],go:[450,970,.19],shield:[290,1490,.2]})[type]||[];
    if(!from)return;
    const t=ac.currentTime;
    const gen=ac.createOscillator(),gain=ac.createGain();
    gen.type=burp?'sawtooth':type==='heel'?'triangle':'sine';
    gen.frequency.setValueAtTime(from,t);
    gen.frequency.exponentialRampToValueAtTime(to,t+dur);
    gain.gain.setValueAtTime(.0001,t);
    gain.gain.exponentialRampToValueAtTime(burp?.12:.16,t+.012);
    gain.gain.exponentialRampToValueAtTime(.001,t+dur);
    if(burp){
      const mod=ac.createOscillator(),v=ac.createGain(),filter=ac.createBiquadFilter();
      filter.type='lowpass';filter.frequency.value=590;
      mod.frequency.value=23;v.gain.value=23;mod.connect(v);v.connect(gen.frequency);
      mod.start(t);mod.stop(t+dur);gen.connect(filter);filter.connect(gain);
    }else gen.connect(gain);
    gain.connect(ac.destination);gen.start(t);gen.stop(t+dur)
  }
  function toggle(){
    muted=!muted;reflect();
    if(muted)stop();else{unlock();if(['count','run'].includes(mode))start();fx('tick')}
  }
  return {unlock,start,stop,lose,fx,toggle}
})();
function inputClear(){
  keys.clear();goal=null;pointerId=null;previousDir=0;
}
function setMode(m){
  document.body.dataset.mode=mode=m;last=performance.now();
  if(!['run','count'].includes(m))inputClear();
  $('count').hidden=m!=='count';$('skip').hidden=m!=='over'
}
function notify(text){
  $('notice').textContent=text;$('notice').hidden=false;
  clearTimeout(announce);announce=setTimeout(()=>$('notice').hidden=true,3200)
}
function closePanel(){
  ++showId;dialog='';$('overlay').hidden=true;
  $('content').replaceChildren();$('actions').replaceChildren();
  $('home').inert=false;document.querySelector('nav').inert=false;
  previousFocus?.focus?.({preventScroll:true})
}
function panel(kind,title,html,close=true){
  if(!dialog)previousFocus=document.activeElement;
  const id=++showId;dialog=kind;
  $('heading').textContent=title;$('content').innerHTML=html;$('actions').replaceChildren();
  $('close').hidden=!close;$('overlay').hidden=false;$('overlay').scrollTop=0;
  $('home').inert=true;document.querySelector('nav').inert=kind!=='projection';
  document.querySelector('.panel').focus({preventScroll:true});
  return id
}
function action(text,fn,style='btn main'){
  const b=document.createElement('button');b.textContent=text;b.className=style;b.onclick=fn;$('actions').append(b);
  return b
}
function home(){
  sound.stop();s=null;ending=0;setMode('home');closePanel();art.paint(null);
  $('start').disabled=false;$('message').textContent='';$('notice').hidden=true;
  if(location.hash)history.replaceState(null,'',location.pathname+location.search);
}
function help(){
  panel('help','Cómo jugar','<p>'+controlHint+'<br>Atrapa los ramos antes de que caigan. Si fallas, pierdes una de tus tres vidas.</p>'+
    '<div class="line trio"><span class="sprite s0"></span><span class="sprite s1"></span><span class="sprite s2"></span>100, 250 y 500 puntos</div>'+
    ['Rosquilla · Puntos dobles 5 s','Cerveza · Controles invertidos 4 s','Tacón · Tropiezo de 1 s','Yogourt · Recupera una vida','Agua · Inmunidad 5 s'].map((v,i)=>'<div class="line"><span class="sprite s'+(3+i)+'"></span>'+v+'</div>').join('')+
    '<p class="note">Encadena 5, 10, 20 o 30 ramos para multiplicar los puntos por 2, 3, 4 o 5. Con el agua puedes dejar caer ramos sin perder la racha.</p>'+
    '<p class="note">Tu apodo y tu récord se verán en la clasificación.</p>');
  action('¡Entendido!',closePanel)
}
function paintBoard(data,container){
  container.replaceChildren();
  const list=document.createElement('div');list.className='scores';container.append(list);
  for(const entry of data.list){
    const row=document.createElement('div');row.className='row'+(entry.me?' me':'');
    for(const [tag,value] of [['b',entry.pos],['span',entry.name],['strong',money(entry.score)]]){
      const el=document.createElement(tag);el.textContent=value;row.append(el)
    }
    list.append(row)
  }
  function note(text){const p=document.createElement('p');p.className='note';p.textContent=text;container.append(p)}
  if(!data.total)note(data.offline?'Aún no hay partidas de práctica.':'Todavía no hay resultados. ¡Estrena la clasificación!');
  else if(data.mine)note('Tu puesto: '+data.mine.pos+' de '+data.total+' · Récord: '+money(data.mine.score));
  else note(data.total+(data.total===1?' participante':' participantes'));
  if(data.unavailable)note('Sin conexión al Top 5 de la boda. Mostrando la práctica de este navegador.');
  else if(data.offline)note('Práctica · Solo en este navegador');
  else if(board.local)note('Clasificación del servidor local')
}
async function ranking(view=false){
  if(view)setMode('projection');
  const id=panel(view?'projection':'ranking',view?'¡A por el ramo!':'Clasificación','<h3><span class="sprite s8"></span>Top 5 de la boda</h3><div id="rows" aria-live="polite">Cargando…</div>',!view);
  if(view)action('Volver al juego',home,'link');
  else{
    action('Volver',closePanel,'btn');
    action('Vista para proyectar',()=>{location.hash='directo'},'link')
  }
  async function refresh(){
    if(id!==showId)return;
    try{
      const data=await board.board(view?'':$('alias').value.trim());
      if(id===showId)paintBoard(data,$('rows'))
    }catch{
      if(id===showId)$('rows').textContent='No hay conexión con la clasificación. Reintentando…'
    }
    if(id===showId)setTimeout(refresh,view?5000:10000)
  }
  refresh()
}
async function manage(accion='listar',fila=null){
  try{
    const ret=await board.manage(adminKey,accion,fila);
    if(location.hash!=='#admin')return;
    panel('admin','Clasificación','<p>Temporada '+ret.season+'</p><div id="adminRows"></div>');
    for(const item of ret.rows){
      const row=document.createElement('div');row.className='row';
      const n=document.createElement('span');n.textContent=item.name+' · '+money(item.score);row.append(n);
      const b=document.createElement('button');b.textContent=item.visible?'Ocultar':'Mostrar';b.className='link';
      b.onclick=()=>manage(item.visible?'ocultar':'mostrar',item.id);row.append(b);
      $('adminRows').append(row)
    }
    action('Nueva temporada',()=>{if(confirm('¿Archivar los resultados y comenzar una clasificación vacía? Las partidas en curso quedarán fuera.'))manage('reiniciar')},'btn');
    action('Salir',()=>{adminKey='';home()},'link')
  }catch{notify('Comprueba la conexión y la clave de gestión.')}
}
function route(){
  if(!['home','projection'].includes(mode)||$('start').disabled)return;
  if(location.hash==='#directo')return ranking(true);
  if(location.hash==='#admin'){
    setMode('home');panel('admin','Gestión privada','<form id="private"><input aria-label="Clave de gestión" type="password" placeholder="Clave de gestión" autocomplete="off" required></form>');
    $('private').onsubmit=e=>{e.preventDefault();adminKey=e.target.elements[0].value.trim();manage()};
    action('Entrar',()=>$('private').requestSubmit())
  }else if(dialog)home()
}
function say(msg,duration=1500){
  s.quote=msg;s.quoteUntil=s.t+duration
}
function populate(){
  while(!s.objects.length||s.objects[s.objects.length-1].due<s.t+3600){
    const e=next();s.objects.push(e);
    if(e.fromGroom)s.allies.push(e)
  }
}
async function begin(){
  if($('start').disabled)return;
  name=$('alias').value.trim().normalize('NFC').replace(/\s+/gu,' ');
  if(!name||/[<>\p{Cc}\p{Cf}]/u.test(name)){
    $('alias').setCustomValidity('Escribe un nombre o apodo sin símbolos de control.');$('alias').reportValidity();return
  }
  $('alias').value=name;$('alias').blur();sound.unlock();sound.stop();
  if(dialog)closePanel();
  $('start').disabled=true;$('message').textContent='Preparando el ramo…';
  $('leaders').disabled=$('help').disabled=$('alias').disabled=true;
  try{
    await art.ready;
    session=await board.begin(name)
  }catch{
    $('leaders').disabled=$('help').disabled=$('alias').disabled=false;
    $('start').disabled=false;$('message').textContent='No se han cargado las imágenes. Recarga para volver a jugar.';return
  }
  $('start').disabled=$('leaders').disabled=$('help').disabled=$('alias').disabled=false;$('message').textContent='';
  next=schedule(session.seed);
  s=Object.assign(state(session.seed),{objects:[],allies:[],effects:[],speed:0,walk:0,joy:0,hurt:0,
    toss:-3000,still:0,quote:'',quoteUntil:0});
  populate();saved=null;inputClear();ending=0;count=3000;changed=-5000;
  setMode('count');$('number').textContent='3';
  document.querySelector('.tutorial').textContent=controlHint+' ¡Que no se caigan los ramos!';
  if(session.offline)document.querySelector('.tutorial').append(document.createElement('br'),'Práctica local · Sin conexión al Top 5');
  sound.start();sound.fx('tick');say('Pensé que sería divertido',1650);art.size();art.paint(s)
}
function loss(){
  ending=1;setMode('over');sound.lose();
  saved=board.submit(name,session,s).then(data=>({data}),()=>({failed:true}))
}
function results(){
  if(mode!=='over')return;
  sound.stop();setMode('results');
  const id=panel('results','¡Insolación!','<div class="big">'+money(s.score)+' <small>puntos</small></div><div class="stats"><span><span class="sprite s0"></span>'+s.caught+' ramos</span><span>Racha '+s.maxCombo+'</span></div><h3><span class="sprite s8"></span>Top 5 de la boda</h3><div id="rows" aria-live="polite">Guardando…</div>');
  action('Volver a jugar',begin);
  action('Cambiar de jugador',()=>{home();$('alias').select()},'link');
  const link=document.createElement('a');link.textContent='Volver a la boda';link.className='link';link.href=RAMO_CONFIG.invitation;$('actions').append(link);
  async function update(){
    const result=await saved;
    if(id!==showId)return;
    if(result.failed){
      $('rows').textContent='No se pudo guardar tu partida. ';
      const retry=document.createElement('button');retry.className='link';retry.textContent='Reintentar';
      retry.onclick=()=>{retry.disabled=true;saved=board.submit(name,session,s).then(data=>({data}),()=>({failed:true}));update()};
      $('rows').append(retry);return
    }
    paintBoard(result.data,$('rows'))
  }
  update()
}
function pause(){
  if(!['count','run'].includes(mode))return;
  phaseBefore=mode;setMode('paused');sound.stop();
  panel('paused','Pausa','<p>'+controlHint+'</p><p class="note">Llevas '+money(s.score)+' puntos.</p>');
  action('Continuar',resume);action('Abandonar partida',home,'link')
}
function resume(){
  closePanel();setMode(phaseBefore);art.size();art.paint(s);sound.unlock();sound.start()
}
function close(){
  if(dialog==='paused')resume();
  else if(['results','admin','projection'].includes(dialog)){adminKey='';home()}
  else closePanel()
}
function step(dt){
  if(mode==='count'){
    const was=Math.ceil(count/1000);count-=dt;
    if(count<=0){count=0;setMode('run');sound.fx('go')}
    else if(Math.ceil(count/1000)!==was){$('number').textContent=Math.ceil(count/1000);sound.fx('tick')}
    return
  }
  if(mode==='over'){
    ending+=dt;
    if(ending>=5290)results();return
  }
  if(mode!=='run')return;
  s.t+=dt;
  const dir=Number(keys.has('ArrowRight')||keys.has('KeyD'))-Number(keys.has('ArrowLeft')||keys.has('KeyA'));
  const flip=s.reverse>s.t?-1:1;
  if(s.prevFlip!==flip){if(s.prevFlip!=null)goal=null;s.prevFlip=flip}
  const dist=dir?dir*flip*SPEED*dt:goal===null?0:clamp(goal-s.x,-SPEED*dt,SPEED*dt);
  const old=s.x;
  if(s.t>s.stun){
    const available=Math.min(dt,s.t-s.stun)*SPEED;
    s.x=clamp(s.x+clamp(dist,-available,available),EDGE,480-EDGE)
  }
  s.speed=(s.x-old)/dt;
  s.walk+=Math.abs(s.x-old);
  if(Math.abs(s.speed)>.02){
    const sign=Math.sign(s.speed);
    if(previousDir&&previousDir!==sign){
      if(s.t-changed<430&&s.t>s.quoteUntil)say('¡Atacar y retroceder!');
      changed=s.t
    }
    previousDir=sign;s.still=0
  }else{
    s.still+=dt;
    if(s.still>4100&&s.t>s.quoteUntil){say('Árbol me llaman algunos…');s.still=-3000}
  }
  s.joy=Math.max(0,s.joy-dt);s.hurt=Math.max(0,s.hurt-dt);
  s.effects=s.effects.filter(e=>e.at+e.life>s.t);
  s.allies=s.allies.filter(e=>e.launch+850>s.t);
  for(const e of s.objects){
    if(e.wave&&e.n%19===0&&s.t>=e.launch-1300&&!e.warned){say('Prudencia…',1200);e.warned=true}
    if(e.launch<=s.t&&!e.thrown){
      e.thrown=true;
      if(!e.fromGroom){s.toss=e.launch;s.throwSide=e.x<240?-1:1}
      if(e.wave&&e.n%19===0)say('¡PUM PUM PUM!',1700)
    }
  }
  if(s.objects[0].due<=s.t){
    const e=s.objects.shift(),r=resolve(s,e);
    if(r.effect!=='pass')sound.fx(r.effect);
    if(r.effect==='catch')s.joy=380;
    if(r.effect==='miss'){s.hurt=650;navigator.vibrate?.(40)}
    if(r.quote)say(r.quote,1900);
    if(r.text||!r.hit)s.effects.push({at:s.t,life:720,x:e.x,bad:['miss','heel','beer'].includes(r.effect),text:r.text,
      confetti:r.hit&&['catch','bonus','shield'].includes(r.effect),drop:!r.hit?e.kind:undefined});
    if(!s.lives){loss();return}
    populate()
  }
}
function tick(ms){
  while(ms>.001&&['run','count','over'].includes(mode)){
    let dt=Math.min(ms,1000/120);
    if(mode==='run'){
      const until=s.objects[0].due-s.t;
      if(until>0)dt=Math.min(dt,until);
    }
    step(dt);ms-=dt
  }
  if(['run','count','over'].includes(mode))art.paint(s,ending)
}
function loop(t){
  if(!forced&&['run','count','over'].includes(mode)&&!document.hidden)tick(Math.min(100,Math.max(0,t-last)));
  last=t;requestAnimationFrame(loop)
}
function point(e){
  if(!['run','count'].includes(mode)||!e.isPrimary)return;
  if(e.pointerType!=='mouse'&&e.pointerId!==pointerId)return;
  const current=art.pointer(e.clientX);
  goal=s.reverse>s.t?480-current:current
}
const field=$('field');
let pauseTap=null;
field.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||!['run','count'].includes(mode))return;
  pauseTap=null;
  if(e.pointerType!=='mouse'&&e.cancelable)e.preventDefault();
  pointerId=e.pointerId;
  if(!field.hasPointerCapture(e.pointerId))field.setPointerCapture(e.pointerId);
  point(e)
});
field.addEventListener('pointermove',point);
for(const type of ['pointerup','pointercancel','lostpointercapture']){
  field.addEventListener(type,e=>{if(pointerId===e.pointerId)pointerId=null})
}
field.addEventListener('contextmenu',e=>e.preventDefault());
// A drag may finish over a control. Only a deliberate tap can activate pause.
const pauseButton=$('pause');
pauseButton.addEventListener('pointerdown',e=>{
  pauseTap=e.isPrimary&&pointerId===null?{id:e.pointerId,x:e.clientX,y:e.clientY}:null
});
function checkPauseTap(e){
  if(pauseTap?.id===e.pointerId&&Math.hypot(e.clientX-pauseTap.x,e.clientY-pauseTap.y)>10)pauseTap=null
}
pauseButton.addEventListener('pointermove',checkPauseTap);
pauseButton.addEventListener('pointerup',checkPauseTap);
pauseButton.addEventListener('pointercancel',()=>{pauseTap=null});
pauseButton.addEventListener('click',e=>{
  const manual=e.detail===0||pauseTap!==null;
  pauseTap=null;
  if(manual)pause()
});
async function fullscreen(){
  try{
    if(document.fullscreenElement)await document.exitFullscreen();
    else await document.documentElement.requestFullscreen()
  }catch{notify('Pantalla completa no disponible en este navegador.')}
}
document.addEventListener('keydown',e=>{
  if(dialog&&e.key==='Tab'&&dialog!=='projection'){
    const focusables=[...$('overlay').querySelectorAll('button:not([hidden]),input,a')].filter(el=>!el.disabled);
    if(e.shiftKey&&document.activeElement===focusables[0]){e.preventDefault();focusables.at(-1)?.focus()}
    else if(!e.shiftKey&&document.activeElement===focusables.at(-1)){e.preventDefault();focusables[0]?.focus()}
  }
  if(e.key==='Escape'){
    if(dialog)close();else pause();return
  }
  if(e.target.tagName==='INPUT'||e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.code==='KeyF'&&!e.repeat)fullscreen();
  if(['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(e.code)&&['run','count'].includes(mode)){
    e.preventDefault();keys.add(e.code);goal=null
  }
  if(!e.repeat&&(e.code==='KeyP'||(e.code==='Space'&&e.target.tagName!=='BUTTON'))){
    e.preventDefault();if(dialog==='paused')resume();else pause()
  }
});
document.addEventListener('keyup',e=>keys.delete(e.code));
// Mobile browsers can blur the window without hiding the game during a gesture.
window.addEventListener('blur',()=>keys.clear());
function background(){pause();sound.stop()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)background()});
window.addEventListener('pagehide',background);
window.addEventListener('resize',()=>{art.size();art.paint(s,ending)});
window.addEventListener('hashchange',route);
$('boda').href=RAMO_CONFIG.invitation;
$('intro').onsubmit=e=>{e.preventDefault();begin()};
$('alias').value=board.get('alias')||'';
$('alias').addEventListener('click',sound.unlock);
$('alias').addEventListener('keydown',sound.unlock);
$('alias').oninput=()=>$('alias').setCustomValidity('');
$('leaders').onclick=()=>ranking();$('close').onclick=close;
$('full').onclick=fullscreen;$('help').onclick=help;$('sound').onclick=sound.toggle;
$('skip').onclick=results;
$('overlay').onclick=e=>{if(e.target===$('overlay')&&dialog!=='projection')close()};
window.render_game_to_text=()=>JSON.stringify({
  mode,dialog,axes:'480 x 800, origen arriba izquierda, x derecha, y abajo, tiempos en ms',
  countdown:count,ending,t:s?.t,x:s?.x,score:s?.score,lives:s?.lives,combo:s?.combo,
  visible:s?.objects.filter(e=>e.launch<=s.t).map(e=>({item:RamoRules.labels[e.kind],target:e.x,remaining:e.due-s.t})),
  reverse:s?.reverse,shield:s?.shield,double:s?.double,stun:s?.stun,quote:art.caption(s,ending)
});
if(test){
  if(launchParams.get('prueba'))$('alias').value=launchParams.get('prueba');
  window.advanceTime=ms=>{forced=true;tick(ms)};
}
route();requestAnimationFrame(loop)
})();
