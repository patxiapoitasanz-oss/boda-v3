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
let selected=RamoCharacters.find(launchParams.get('personaje')||board.get('personaje')||RAMO_CONFIG.defaultCharacter);
let mode='home',s=null,name='',session,next,phaseBefore,ending=0,count=0,last=0;
let saved,showId=0,dialog='',previousFocus,adminKey,forced=false;
const keys=new Set();
let pointerId,goal=null,previousDir=0,changed=-5000,announce=0;
const sound=RamoSound(()=>{
  const player=s?.character||selected;
  const vincent=player.id==='vincent';
  return {mode,time:s?.t||0,clock:vincent&&mode==='over'?ending:(s?.t||0)-count,
    speech:s?.speech,voices:player.voices,vincent}
});
RamoCharacters.selector(selected,player=>{
  selected=player;
  board.put('personaje',selected.id);
  if(launchParams.has('personaje')){
    const url=new URL(location.href);
    url.searchParams.set('personaje',selected.id);
    history.replaceState(null,'',url)
  }
});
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
  $('overlay').dataset.panel=kind;
  $('heading').textContent=title;$('content').innerHTML=html;$('actions').replaceChildren();
  $('close').hidden=!close;$('overlay').hidden=false;$('overlay').scrollTop=0;
  $('home').inert=true;document.querySelector('nav').inert=kind!=='projection';
  document.querySelector('.panel').focus({preventScroll:true});
  return id
}
function action(text,fn,style='btn main'){
  const b=document.createElement('button');b.textContent=text;b.className=style;$('actions').append(b);
  // En móvil el primer toque después de un arrastre puede perder su click.
  // Solo recuperar un toque breve y sin desplazamiento, nunca un gesto de scroll.
  let tap,timer;
  b.onclick=e=>{clearTimeout(timer);fn(e)};
  b.onpointerdown=e=>{tap=e.isPrimary&&e.pointerType==='touch'?e:null};
  b.onpointercancel=()=>{tap=null};
  b.onpointerup=e=>{
    if(tap?.pointerId===e.pointerId&&e.timeStamp-tap.timeStamp<500&&Math.hypot(e.clientX-tap.clientX,e.clientY-tap.clientY)<10){
      timer=setTimeout(()=>{if(b.isConnected&&!b.disabled)b.click()},85)
    }
    tap=null
  };
  return b
}
function home(){
  sound.stop();s=null;ending=0;setMode('home');closePanel();art.paint(null);
  $('power-status').textContent='';
  $('start').disabled=false;$('message').textContent='';$('notice').hidden=true;
  if(location.hash)history.replaceState(null,'',location.pathname+location.search);
}
function help(){
  const profile=selected.name+(selected.profile?' · '+selected.profile:'');
  const cuervo=selected.id==='guillermo';
  const simulation=cuervo?
    '<div class="sim-help"><strong>Esquiva las marcas rojas</strong>'+
    '<div class="line"><span class="sprite a8"></span>Dani lanza albóndigas.</div>'+
    '<div class="line"><span class="sprite a9"></span>JR lanza Phoskitos.</div>'+
    '<div class="line"><span class="sprite a10"></span>El logo de Quiksilver sale de la cabeza de SeisDedos.</div>'+
    '<p>Salen por turnos. Cada golpe te quita una vida, incluso con agua. Con la última te conviertes en <b>Super Cringermo</b>.</p></div>':'';
  panel('help','Cómo jugar','<p class="profile">'+profile+'</p><p>'+controlHint+'<br>Atrapa los ramos antes de que caigan. Si fallas, pierdes una de tus tres vidas.</p>'+
    simulation+
    '<div class="line trio"><span class="sprite s0"></span><span class="sprite s1"></span><span class="sprite s2"></span>100, 250 y 500 puntos</div>'+
    ['Rosquilla · Puntos dobles 5 s','Cerveza · Controles invertidos 4 s','Tacón · Tropiezo de 1 s',selected.item+' · Recupera una vida',cuervo?'Agua · 5 s sin fallos de ramo, tropiezos ni controles invertidos':'Agua · Inmunidad 5 s'].map((v,i)=>'<div class="line"><span class="sprite s'+(3+i)+'"></span>'+v+'</div>').join('')+
    '<p class="note">Apunta al centro para sumar 50 puntos extra. Tres perfectos seguidos dan otros 300. Las rachas de 5, 10, 20 y 30 ramos multiplican por 2, 3, 4 y 5.</p>'+
    '<p class="note">Si salen dos objetos a la vez, elige uno. El dorado vale más, pero es más difícil. Con viento o rebote, sigue la marca del suelo.</p>'+
    '<p class="note">'+(board.practiceOnly?'Tu récord se guarda solo en este navegador.':'La clasificación muestra tu apodo, tu récord y el personaje con el que lo conseguiste.')+'</p>');
  action('¡Entendido!',closePanel)
}
function paintBoard(data,container){
  container.replaceChildren();
  const heading=container.previousElementSibling;
  if(heading?.tagName==='H3')heading.lastChild.textContent=data.offline?'Top 5 de práctica':'Top 5 de la boda';
  const list=document.createElement('div');list.className='scores';container.append(list);
  for(const entry of data.list){
    const row=document.createElement('div');row.className='row'+(entry.me?' me':'');
    const pos=document.createElement('b'),name=document.createElement('span'),score=document.createElement('strong');
    pos.textContent=entry.pos;name.textContent=entry.name;score.textContent=money(entry.score);
    row.append(pos,RamoCharacters.badge(entry.character),name,score);
    list.append(row)
  }
  function note(text){const p=document.createElement('p');p.className='note';p.textContent=text;container.append(p)}
  if(!data.total)note(data.offline?'Aún no hay partidas de práctica.':'Todavía no hay resultados. ¡Estrena la clasificación!');
  else if(data.mine)note('Tu puesto: '+data.mine.pos+' de '+data.total+' · Récord: '+money(data.mine.score));
  else note(data.total+(data.total===1?' participante':' participantes'));
  if(data.mine){
    const target=data.ahead||data.list.find(row=>row.pos===data.mine.pos-1);
    if(target){
      const diff=target.score-data.mine.score+50;
      note('Te faltan '+money(diff)+' puntos para superar a '+target.name+'.');
    }else if(data.mine.pos===1&&data.total>1)note('¡Vas en cabeza! ¿Quién te quitará el puesto?')
  }
  if(data.unavailable)note('Sin conexión al Top 5 de la boda. Mostrando la práctica de este navegador.');
  else if(data.offline)note('Práctica · Solo en este navegador');
  else if(board.local)note('Clasificación del servidor local')
}
async function ranking(view=false){
  if(view)setMode('projection');
  const id=panel(view?'projection':'ranking',view?'¡A por el ramo!':'Clasificación','<h3><span class="sprite s8"></span>Top 5 de la boda</h3><div id="rows" aria-live="polite">Cargando…</div>',!view);
  if(view){
    const box=document.createElement('div');box.className='project-qr';
    const qr=new Image();qr.src=ramoAsset('jugar.png');qr.alt='Código QR de acceso al juego';
    box.append(qr,board.practiceOnly?'Juego publicado':'Escanea para jugar');
    $('content').append(box);action('Volver al juego',home,'link')
  }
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
const warningLead=935;
const lines={
  'Pensé que sería divertido':'divertido',
  '¡Atacar y retroceder!':'atacar',
  'Prudencia…':'prudencia'
};
function say(msg,duration=1500,priority=0){
  if(s.character.id!=='pablito')return;
  if(s.quoteUntil>s.t&&s.priority>priority)return;
  const key=lines[msg];
  if(key==='atacar'){
    // Evita repetir la grabación al zigzaguear o cortarla justo antes de una ráfaga.
    if(s.t<s.nextAttack||s.objects.some(e=>e.wave&&e.slot===7&&!e.warned&&e.launch-warningLead-s.t<2100))return;
    s.nextAttack=s.t+5500;
    duration=2100
  }
  s.quote=msg;s.quoteUntil=s.t+duration;s.priority=priority;
  // La segunda mitad del aviso continúa en la misma toma.
  if(msg==='¡PUM PUM PUM!')return;
  s.speech=key?{key,at:s.t-count}:null;
  sound.syncSpeech()
}
// Cada frase se muestra al resolver un turno. La primera grabación sigue
// sonando al terminar la cuenta atrás y el resto de las frases son bocadillos.
function vincentLine(e){
  if(!e){
    s.quote='Premuda Premuda Premuda Premuda';
    s.quoteUntil=1340;
    s.speech={key:'premuda',at:-count};
  }else{
    const phrase=RamoVincent.phrases[e.slot];
    if(!s.lives||!phrase||s.quoteUntil>s.t)return;
    s.quote=phrase;s.quoteUntil=s.t+(phrase.length>25?2430:1850);
    // Una descarga lenta de la introducción no debe cortar las últimas sílabas.
    if(!s.speech||s.t-s.speech.at>=4273)s.speech=null
  }
  $('power-status').textContent=s.quote;
  sound.syncSpeech()
}
function ribbon(text,life,priority=1,celebrate=false){
  if(s.banner&&s.banner.at+s.banner.life>s.t&&s.banner.priority>priority)return;
  s.banner={at:s.t,text,life,priority,celebrate}
}
function populate(){
  while(!s.objects.length||s.objects[s.objects.length-1].due<s.t+3600){
    const e=next();s.objects.push(e);
    if(e.fromGroom||e.extra!=null||e.thrower)s.allies.push(e)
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
  $('characters').disabled=$('leaders').disabled=$('help').disabled=$('alias').disabled=true;
  try{
    await art.ready;
    session=await board.begin(name,selected.id)
  }catch{
    $('characters').disabled=$('leaders').disabled=$('help').disabled=$('alias').disabled=false;
    $('start').disabled=false;$('message').textContent='No se han cargado las imágenes. Recarga para volver a jugar.';return
  }
  $('characters').disabled=$('start').disabled=$('leaders').disabled=$('help').disabled=$('alias').disabled=false;$('message').textContent='';
  next=schedule(session.seed,selected.id);
  s=Object.assign(state(session.seed,selected.id),{character:selected,objects:[],allies:[],effects:[],speed:0,walk:0,joy:0,hurt:0,
    transformLeft:0,super:false,
    toss:-3000,still:0,quote:'',quoteUntil:0,priority:0,nextAttack:0,stage:0,reverseSeconds:0});
  const best=progress();s.mission=mission(best);
  populate();saved=null;inputClear();ending=0;count=3000;changed=-5000;
  setMode('count');$('number').textContent='3';
  document.querySelector('.tutorial').textContent=controlHint+(s.character.voices?' ¡Que no se caigan los ramos!':'');
  if(best.runs)document.querySelector('.tutorial').textContent='Reto · '+s.mission.label;
  if(selected.id==='vincent')document.querySelector('.tutorial').replaceChildren(
    touch?'Desliza para moverte.':'Muévete con el ratón, ← → o A y D.',
    document.createElement('br'),'Freschello de Patxi · +1 vida');
  if(s.cuervo)document.querySelector('.tutorial').textContent=controlHint+' Esquiva las marcas rojas. Patxi te ayuda a recuperar vidas.';
  if(session.offline)document.querySelector('.tutorial').append(document.createElement('br'),board.practiceOnly||session.classic?'Práctica local':selected.id==='vincent'?'Práctica sin conexión':'Práctica local · Sin conexión al Top 5');
  sound.start();sound.fx('tick');
  if(selected.id==='vincent')vincentLine();
  else say('Pensé que sería divertido',1650,1);
  art.size();art.paint(s)
}
function loss(){
  if(s.character.ending)s.ending=s.character.ending;
  $('power-status').textContent=art.endTitles[s.ending];
  if(s.ending==='dance')s.speech={key:'muero',at:0};
  advanceMission();ending=1;setMode('over');sound.lose(s.ending);
  saved=board.submit(name,session,s).then(data=>({data}),()=>({failed:true}))
}
// Las metas se conservan en este navegador, nunca se envían al Top 5.
function progressKey(){return 'metas.5.'+name.toLowerCase()}
function progress(){
  let stored;
  try{stored=JSON.parse(board.get(progressKey()))}catch{}
  const best={};
  for(const item of ['score','triples','choices','maxCombo','runs']){
    const v=stored?.[item];
    best[item]=Number.isSafeInteger(v)&&v>0&&v<1e9?v:0
  }
  return best
}
function mission(best){
  if(!best.triples)return {key:'triples',goal:1,label:'Encadena tres perfectos'};
  if(!best.choices)return {key:'choices',goal:1,label:'Elige el dorado en un duelo'};
  for(const n of [10,20,30]){
    if(best.maxCombo<n)return {key:'maxCombo',goal:n,label:'Atrapa '+n+' ramos seguidos'};
  }
  if(best.runs%2)return {key:'maxCombo',goal:best.maxCombo+1,label:'Supera tu racha de '+best.maxCombo+' ramos'};
  return {key:'score',goal:best.score+50,label:'Supera tus '+money(best.score)+' puntos'}
}
function advanceMission(){
  const best=progress();best.runs++;
  for(const item of ['score','triples','choices','maxCombo'])best[item]=Math.max(best[item],s[item]);
  board.put(progressKey(),JSON.stringify(best));s.newMission=mission(best).label
}
function results(){
  if(mode!=='over'&&dialog!=='card')return;
  releaseCard();sound.stop();setMode('results');
  const id=panel('results',art.endTitles[s.ending],'<div class="big">'+money(s.score)+' <small>puntos</small></div>'+
    (s.cuervo?'<p class="profile">Simuló la boda en bucle y se quedó sin RAM y sin ramo.</p>':'')+
    (s.ending==='dance'?'<p class="profile">Vincent lo dio todo bailando La Mafia del Amor.</p>':'')+
    '<div class="stats"><span><span class="sprite s0"></span>'+RamoShare.bouquets(s.caught)+'</span><span>Racha '+s.maxCombo+'</span><span>'+RamoShare.perfects(s.perfects)+'</span></div>'+
    '<p class="challenge'+(s.achieved?' achieved':'')+'">'+(s.achieved?'✓ Próximo reto':'Reto')+' · '+s.newMission+'</p><h3><span class="sprite s8"></span>Top 5 de la boda</h3><div id="rows" aria-live="polite">Guardando…</div>');
  action('Volver a jugar',begin);
  action('Compartir reto',openCard,'btn share');
  action('Cambiar jugador',()=>{home();$('select-'+selected.id).focus({preventScroll:true})},'link');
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
let currentCard;
function releaseCard(){currentCard?.close();currentCard=null}
async function openCard(){
  const id=panel('card','¿Me superas?','<div id="preview" aria-live="polite">Preparando tu tarjeta…</div>');
  try{
    const card=await RamoShare.card(name,s);
    if(id!==showId){card.close();return}
    currentCard=card;
    const img=new Image();img.src=card.href;img.alt=name+' · '+money(s.score)+' puntos con '+s.character.name+' en ¡A por el ramo!';
    $('preview').replaceChildren(img);
    if(card.canShare)action('Compartir tarjeta',async()=>{
      try{await card.share()}catch(err){
        if(err.name!=='AbortError')notify('Puedes guardar la imagen y adjuntarla a tu mensaje.')
      }
    });
    const album=document.createElement('a');
    album.href=card.href;album.download=card.filename;album.className=card.canShare?'link':'btn main';album.textContent='Guardar imagen';$('actions').append(album);
    const whats=document.createElement('a');
    whats.href=card.whatsapp;whats.target='_blank';whats.rel='noopener noreferrer';whats.className='link';whats.textContent='Retar por WhatsApp';$('actions').append(whats);
  }catch{if(id===showId)$('preview').textContent='No se ha podido crear la tarjeta. Vuelve a probar.'}
  if(id===showId)action('Volver a resultados',results,'link')
}
function pause(){
  if(!['count','run'].includes(mode))return;
  phaseBefore=mode;setMode('paused');sound.stop();
  panel('paused','Pausa','<p>'+controlHint+'</p><p class="note">Llevas '+money(s.score)+' puntos.</p>');
  action('Continuar',resume);
  action('Abandonar partida',home,'link')
}
function resume(){
  closePanel();setMode(phaseBefore);art.size();art.paint(s);sound.unlock();sound.start()
}
function close(){
  if(dialog==='paused')resume();
  else if(dialog==='card')results();
  else if(['results','admin','projection'].includes(dialog)){adminKey='';home()}
  else closePanel()
}
function step(dt){
  if(mode==='count'){
    const was=Math.ceil(count/1000);count-=dt;
    if(count<=0){count=0;setMode('run');$('power-status').textContent='';sound.fx('go')}
    else if(Math.ceil(count/1000)!==was){$('number').textContent=Math.ceil(count/1000);sound.fx('tick')}
    return
  }
  if(mode==='over'){
    ending+=dt;
    if(ending>=s.character.duration)results();return
  }
  if(mode!=='run')return;
  // El reloj de los objetos se detiene durante la transformación.
  if(s.transformLeft>0){s.transformLeft=Math.max(0,s.transformLeft-dt);return}
  const {id,item}=s.character;
  const voices=id==='pablito';
  s.t+=dt;
  const dir=Number(keys.has('ArrowRight')||keys.has('KeyD'))-Number(keys.has('ArrowLeft')||keys.has('KeyA'));
  const flip=s.reverse>s.t?-1:1;
  if(s.prevFlip!==flip){
    if(s.prevFlip!=null)goal=null;
    s.prevFlip=flip
  }
  const remaining=Math.max(0,Math.ceil((s.reverse-s.t)/1000));
  if(s.reverseSeconds!==remaining){
    if(s.reverseSeconds>0)sound.fx(remaining?'pop':'clear');
    s.reverseSeconds=remaining
  }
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
  // El turno anterior determina cuándo puede entrar el siguiente invitado.
  s.allies=s.allies.filter(e=>e.launch+(s.cuervo?3200:850)>s.t);
  for(const e of s.objects){
    if(e.wave&&e.slot===7&&s.t>=e.launch-warningLead&&!e.warned){
      say('Prudencia…',warningLead,3);e.warned=true
    }
    if(e.bounce&&!e.bounced&&s.t>=e.launch+.42*e.duration){
      e.bounced=true;sound.fx('rebound')
    }
    if(e.launch>s.t||e.thrown)continue;
    e.thrown=true;
    if(e.thrower){
      sound.fx('attack');
      continue
    }
    if(!e.fromGroom||e.trade){s.toss=e.launch;s.throwSide=(e.trade?e.extra:e.x)<240?-1:1}
    if(e.slot===0){
      s.stage=e.stage;s.level=e.cycle+1;
      if(e.cycle){
        ribbon('Fase '+s.level+' · '+RamoRules.stages[e.stage],1090,2);
        sound.fx('gust');
        if(e.cycle===1)sound.aside('think')
      }
    }
    if(e.wave&&e.slot===7){say('¡PUM PUM PUM!',Math.max(1700,e.duration+720),3);ribbon(voices?'¡Tres seguidos!':'Ráfaga ×3',690,1)}
    if(e.trade){
      const choice=s.cuervo?(e.kind===7?'5 s de inmunidad o 500':s.lives<3?'+1 vida o 500':'500 puntos'):
        voices?(e.kind===7?'¿Agua o 500?':s.lives<3?'¿Vida o 500?':'¡A por el oro!'):
        (e.kind===7?'Agua o 500':s.lives<3?item+' o 500':'Ramo dorado · 500');
      ribbon(choice,Math.min(950,e.duration-50),4)
    }
    else if(e.extra!=null){ribbon(voices?'¡Elige uno!':'100 o 500',915,4);if(!e.cycle)sound.aside('ready')}
    // En Simulación se ven los lanzamientos, las dianas y sus efectos sin rótulos.
    else if(s.cuervo&&e.fromGroom)continue;
    else if(e.kind===4&&s.shield<e.due)ribbon(s.cuervo?'Al revés · 4 s':voices?'¡Cerveza! · Al revés':'Cerveza · Al revés',Math.min(1080,e.duration-80),2);
    else if(e.kind===6&&(s.lives<3||id==='vincent'))ribbon(item+(s.lives<3?' · +1 vida':' · A tope'),795,voices?1:4);
    else if(e.trick)ribbon(voices?'¡Cuidado con Patxi!':'Tacón · 1 s',770,1)
  }
  if(s.objects[0].due<=s.t){
    const e=s.objects.shift(),before=s.lives,r=resolve(s,e);
    if(r.effect!=='pass')sound.fx(r.milestone||r.triple?'streak':r.perfect?'perfect':r.effect);
    if(r.effect==='catch')s.joy=380;
    if(r.effect==='miss'){s.hurt=650;navigator.vibrate?.(40)}
    if(s.cuervo&&s.lives!==before){
      if(s.lives===1){
        s.super=true;s.transformLeft=RamoGuillermo.transformationMs;
        s.hurt=0;sound.fx('transform');
        $('power-status').textContent='Última vida. Guillermo se transforma en Super Cringermo.'
      }else if(s.lives>1){
        s.super=false;
        $('power-status').textContent=(s.lives>before?'Vida recuperada. ':'Impacto. ')+s.lives+' vidas.'
      }
    }
    if(s.cuervo&&e.kind===7&&r.effect==='shield')r.text='Inmune · 5 s';
    if(r.effect==='beer'){
      s.reverseSeconds=4;
      if(!voices)r.text='Al revés · 4 s'
    }
    if(r.effect==='bonus'&&e.kind===6&&r.text==='+1 vida'){
      if(voices)sound.aside('fine');
      else{s.joy=380;s.restored=s.t}
    }
    if(id==='vincent')vincentLine(e);
    else if(r.quote)say(r.quote,r.effect==='heel'?2370:r.effect==='beer'?1690:1800,r.milestone?1:2);
    if(r.milestone){
      const cheer={5:'¡Cinco seguidos!',10:'¡Diez del tirón!',20:'¡Veinte! ¡Qué manos!',30:'¡Treinta! ¡De leyenda!'};
      ribbon((voices?cheer[r.milestone]:'Racha '+s.combo)+' ×'+multiplier(s.combo),1150,3,true)
    }else if(r.triple)ribbon(voices?'¡Tres perfectos! +300':'Triple · +300',820,1,true);
    if(r.text||!r.hit)s.effects.push({at:s.t,life:r.effect==='beer'?1000:655,x:r.target,bad:['miss','heel','beer'].includes(r.effect),text:r.text,
      confetti:r.hit&&['catch','bonus','shield'].includes(r.effect),drop:!r.hit?e.kind:undefined,
      big:!!r.milestone||r.triple,perfect:r.perfect,triple:r.triple,burp:r.effect==='beer'&&voices});
    if(!s.achieved&&s[s.mission.key]>=s.mission.goal){
      s.achieved=true;
      if(!r.milestone&&!r.triple)ribbon(voices?'¡Reto conseguido!':'Reto completado',1000,3,true)
    }
    if(!s.lives){loss();return}
    populate()
  }
}
function tick(ms){
  while(ms>.001&&['run','count','over'].includes(mode)){
    let dt=Math.min(ms,1000/120);
    if(mode==='run'){
      const until=s.transformLeft||s.objects[0].due-s.t;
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
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)background();
  else if(mode==='over'&&s.ending==='dance'){last=performance.now();sound.syncSpeech()}
});
window.addEventListener('pagehide',background);
window.addEventListener('resize',()=>{art.size();art.paint(s,ending)});
window.addEventListener('hashchange',route);
$('boda').href=RAMO_CONFIG.invitation;
if(board.practiceOnly){
  $('alias').placeholder='Tu apodo';
  $('alias').setAttribute('aria-label','Tu apodo para la práctica local');
  $('leaders').lastChild.textContent='Top 5 de práctica'
}
$('intro').onsubmit=e=>{e.preventDefault();begin()};
$('start').disabled=false;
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
  character:selected.name,recovery:selected.item,endingCause:ending?art.endTitles[s.ending]:null,
  countdown:count,ending,t:s?.t,x:s?.x,score:s?.score,lives:s?.lives,combo:s?.combo,level:s?.level,phase:RamoRules.stages[s?.stage],mission:s?.mission?.label,achieved:!!s?.achieved,perfects:s?.perfects,triples:s?.triples,
  ...(s?.cuervo?art.simulation(s,ending):{}),
  ...(s?.character.id==='vincent'?{jersey:69,dance:ending?RamoVincent.phase(ending):null,
    clip:sound.currentClip()}:{}),
  visible:ending?[]:s?.objects.filter(e=>e.launch<=s.t).map(e=>({item:RamoCharacters.itemName(s.character,e.kind),target:e.x,gold:e.extra,wind:e.gust,bounce:e.bounce,trick:e.trick,remaining:e.due-s.t,
    ...(s.cuervo?{from:e.thrower||(e.fromGroom?'Patxi':'Isabel'),dodge:!!e.thrower||[4,5].includes(e.kind),radius:e.radius}:{} )})),
  notice:s?.transformLeft?'¡Super Cringermo!':!ending&&s?.banner&&s.banner.at+s.banner.life>s.t?s.banner.text:null,reverse:s?.reverse,shield:s?.shield,double:s?.double,stun:s?.stun,quote:art.caption(s,ending)
});
if(test){
  if(launchParams.get('prueba'))$('alias').value=launchParams.get('prueba');
  window.advanceTime=ms=>{forced=true;tick(ms)};
}
route();requestAnimationFrame(loop)
})();
