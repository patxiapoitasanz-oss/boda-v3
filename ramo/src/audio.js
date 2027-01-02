'use strict';
// Todas las pistas se desbloquean dentro del gesto de jugar. El silencio dura esta visita.
globalThis.RamoSound=read=>{
  const button=document.getElementById('sound');
  let ac,muted=false,music,bus,level,voiceEnds=0;
  const clips={},sources=new Set();
  const active=()=>['count','run'].includes(read().mode);
  function reflect(){
    button.querySelector('use').setAttribute('href',muted?'#mute':'#loud');
    button.setAttribute('aria-label',muted?'Activar sonido':'Silenciar sonido');
    button.title=button.getAttribute('aria-label')
  }
  reflect();
  const files={divertido:'divertido',atacar:'atacar',prudencia:'prudencia',
    music:'arcade',voice:'estoy-bien',ready:'a-ver',beer:'burp',
    premuda:'premuda',muero:'muero'};
  const forPlayer=key=>{
    const {voices,vincent}=read();
    return key==='music'||voices&&vincent===(key==='premuda'||key==='muero')
  };
  const lengths={divertido:2.395,atacar:2.1,prudencia:2.589,premuda:4.273,muero:4.412};
  let spoken=null,voiceSource=null,restoreVolume;
  const musicVolume=.30,backgroundVolume=.085;
  const players={},pending=new Set(),requested=new Set();
  function later(fn,seconds){
    const id=setTimeout(()=>{pending.delete(id);fn()},seconds*1000);pending.add(id);return id
  }
  // Algunos navegadores pueden reproducir MP3 pero no ofrecen Web Audio.
  function direct(key){
    if(players[key])return players[key];
    const player=new Audio(ramoAsset(files[key]+'.mp3'));
    player.preload='auto';player.loop=key==='music';players[key]=player;
    return player
  }
  function playDirect(key,at=0,offset=0,length=0,volume=1){
    const player=players[key];if(!player||muted)return;
    const play=()=>{
      if(muted)return;
      try{player.currentTime=offset}catch{}
      try{player.volume=Math.min(1,volume*.83)}catch{}
      player.play()?.catch(()=>{if(player===music)music=null});
      if(length)later(()=>player.pause(),length)
    };
    if(at)later(play,at);else play();
    return player
  }
  function unlock(){
    if(muted)return;
    if(!ac&&!players.music){
      try{
        const Context=window.AudioContext||window.webkitAudioContext;
        if(!Context)throw Error();
        ac=new Context();bus=ac.createGain();bus.gain.value=.83;bus.connect(ac.destination);
        level=ac.createGain();level.gain.value=musicVolume;level.connect(bus);
      }catch{ac=null}
    }
    // Al volver a la portada puede cambiar el personaje sin recargar la página.
    // Solo se cargan las grabaciones del personaje actual.
    for(const [key,file] of Object.entries(files)){
      if(requested.has(key)||!forPlayer(key))continue;
      requested.add(key);
      if(!ac){
        const player=direct(key);
        // Desbloqueo durante el gesto, sin adelantar el comienzo de la música.
        player.muted=true;player.play()?.catch(()=>{});player.pause();player.muted=false;
        continue
      }
      fetch(ramoAsset(file+'.mp3')).then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()})
        .then(buf=>ac.decodeAudioData(buf)).then(track=>{clips[key]=track})
        .catch(()=>direct(key)).then(()=>{
          if(key==='music')start();
          const {speech,clock,mode,voices}=read();
          if(!voices||key!==speech?.key)return;
          // La primera descarga puede acabar con la cuenta atrás ya en marcha.
          if((key==='divertido'||key==='premuda')&&mode==='count'&&!muted)speech.at=Math.min(clock,-800);
          syncSpeech()
        })
    }
    if(ac&&ac.state!=='running')ac.resume().catch(()=>{})
  }
  function keep(src){
    sources.add(src);src.onended=()=>sources.delete(src);
    return src
  }
  function stop(){
    for(const src of sources)try{src.stop()}catch{}
    sources.clear();music=null;voiceEnds=0;spoken=null;voiceSource=null;
    for(const id of pending)clearTimeout(id);
    pending.clear();
    for(const player of Object.values(players))player.pause();
    if(level){level.gain.cancelScheduledValues(0);level.gain.value=musicVolume}
  }
  function start(){
    if(muted||!active())return;
    syncSpeech();
    if(music)return;
    if(players.music){
      music=players.music;
      const volume=pending.has(restoreVolume)?backgroundVolume:musicVolume;
      playDirect('music',0,(read().time/1000)%(music.duration||40),0,volume);
      return
    }
    if(!ac||!clips.music)return;
    music=keep(ac.createBufferSource());music.loop=true;music.buffer=clips.music;
    music.connect(level);music.start(0,(read().time/1000)%clips.music.duration)
  }
  function sample(key,at=0,offset=0,duration=0,volume=1){
    if(!forPlayer(key))return;
    if(players[key])return playDirect(key,at,offset,duration,volume);
    if(!ac||muted||!clips[key])return;
    const source=keep(ac.createBufferSource());source.buffer=clips[key];
    const gain=ac.createGain();gain.gain.value=volume;
    source.connect(gain);gain.connect(bus);
    const start=ac.currentTime+at;
    source.start(start,offset,duration||clips[key].duration-offset);
    return source
  }
  function duck(seconds){
    const target=seconds>0?backgroundVolume:musicVolume;
    if(level){
      const now=ac.currentTime;
      level.gain.cancelScheduledValues(now);
      level.gain.setTargetAtTime(target,now,.04);
      if(seconds>0)level.gain.setTargetAtTime(musicVolume,now+seconds,.15)
    }
    if(players.music){
      clearTimeout(restoreVolume);pending.delete(restoreVolume);
      const volume=value=>{try{players.music.volume=value*.83}catch{}};
      volume(target);
      if(seconds>0)restoreVolume=later(()=>volume(musicVolume),seconds)
    }
  }
  // El reloj de la partida se congela al pausar y empieza en -3000 durante la cuenta.
  function syncSpeech(){
    const {speech,clock,voices,vincent,mode}=read();
    const dancing=vincent&&mode==='over'&&speech?.key==='muero';
    if(!voices||muted||(!active()&&!dancing)||speech===spoken)return;
    if(voiceSource){
      if(voiceSource.pause)voiceSource.pause();else voiceSource.stop();
      voiceSource=null;voiceEnds=0;duck(0)
    }
    spoken=null;
    if(!speech)return;
    const {key,at}=speech;
    const offset=Math.max(0,(clock-at)/1000);
    const remaining=(clips[key]?.duration??lengths[key])-offset;
    if(remaining<=0||(!clips[key]&&!players[key]))return;
    spoken=speech;
    voiceSource=sample(key,0,offset);
    voiceEnds=(ac?.currentTime??performance.now()/1000)+remaining;
    duck(remaining)
  }
  function aside(type){
    const at=ac?.currentTime??performance.now()/1000;
    if(!read().voices||read().vincent||muted||at<voiceEnds||!active())return;
    // Fragmentos del audio aportado. Solo suenan en momentos concretos.
    const [key,offset,length,volume]={
      think:['ready',.74,1.20,.95],ready:['ready',1.22,.72,.95],fine:['voice',3.04,1.14,.91]
    }[type];
    if(!clips[key]&&!players[key])return;
    voiceEnds=at+length+2;
    duck(length);
    voiceSource=sample(key,0,offset,length,volume)
  }
  function lose(cause){
    stop();
    if(cause==='dance'){syncSpeech();return}
    if(cause==='overload'){fx('crash');return}
    if(!read().voices){fx('tired');return}
    sample('voice',0,0,0,.98);sample('voice',4.05,3.04,0,.98)
  }
  function fx(type){
    if(muted)return;
    if(type==='beer'&&forPlayer('beer')&&(clips.beer||players.beer)){
      sample('beer',.10,0,0,1.18);voiceEnds=(ac?.currentTime??performance.now()/1000)+1;return
    }
    if(!ac)return;
    const [from,to,dur]=({beer:[120,39,.63],catch:[510,1180,.12],perfect:[770,1730,.15],
      bonus:[350,1620,.23],miss:[320,75,.39],heel:[190,48,.23],tick:[640,430,.1],go:[450,970,.19],
      shield:[290,1490,.2],streak:[450,1910,.30],pop:[1050,555,.08],clear:[600,1250,.19],
      transform:[115,1380,.68],attack:[840,225,.145],crash:[770,35,1.22],
      tired:[435,67,1.05],gust:[360,135,.19],rebound:[250,810,.10]})[type]||[];
    if(!from)return;
    const t=ac.currentTime;
    const gen=keep(ac.createOscillator()),gain=ac.createGain();
    gen.type=type==='beer'?'sawtooth':type==='perfect'?'sine':type==='crash'?'square':'triangle';
    gen.frequency.setValueAtTime(from,t);gen.frequency.exponentialRampToValueAtTime(to,t+dur);
    gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(type==='pop'||type==='crash'?.045:.125,t+.012);
    gain.gain.exponentialRampToValueAtTime(.001,t+dur);
    gen.connect(gain);gain.connect(bus);gen.start(t);gen.stop(t+dur)
  }
  function toggle(){
    muted=!muted;reflect();
    if(muted)stop();
    else{
      unlock();
      if(read().mode==='over'&&read().vincent){syncSpeech();return}
      if(active())start();
      fx('tick')
    }
  }
  function currentClip(){
    if(muted||!spoken||!voiceSource)return null;
    const {clock}=read(),{key,at}=spoken;
    return clock-at<(clips[key]?.duration??lengths[key])*1000?key:null
  }
  return {unlock,start,stop,lose,fx,aside,toggle,syncSpeech,currentClip}
};
