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
  function unlock(){
    if(muted)return;
    try{
      if(!ac){
        const Context=window.AudioContext||window.webkitAudioContext;
        ac=new Context();bus=ac.createGain();bus.gain.value=.83;bus.connect(ac.destination);
        level=ac.createGain();level.gain.value=.30;level.connect(bus);
        for(const [key,file] of Object.entries({music:'arcade',voice:'estoy-bien',ready:'a-ver',beer:'burp'})){
          fetch('assets/'+file+'.mp3').then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()})
            .then(buf=>ac.decodeAudioData(buf)).then(track=>{
              clips[key]=track;
              if(key==='music'&&active())start()
            }).catch(()=>{})
        }
      }
      if(ac.state!=='running')ac.resume().catch(()=>{});
    }catch{}
  }
  function keep(src){
    sources.add(src);src.onended=()=>sources.delete(src);
    return src
  }
  function stop(){
    for(const src of sources)try{src.stop()}catch{}
    sources.clear();music=null;voiceEnds=0;
    if(level){level.gain.cancelScheduledValues(0);level.gain.value=.30}
  }
  function start(){
    if(muted||!ac||!clips.music||music||!active())return;
    music=keep(ac.createBufferSource());music.loop=true;music.buffer=clips.music;
    music.connect(level);music.start(0,(read().time/1000)%clips.music.duration)
  }
  function sample(key,at=0,offset=0,duration=0,volume=1){
    if(!ac||muted||!clips[key])return;
    const source=keep(ac.createBufferSource());source.buffer=clips[key];
    const gain=ac.createGain();gain.gain.value=volume;
    source.connect(gain);gain.connect(bus);
    const start=ac.currentTime+at;
    source.start(start,offset,duration||clips[key].duration-offset)
  }
  function aside(type){
    if(!ac||muted||ac.currentTime<voiceEnds||!active())return;
    // Fragmentos del audio aportado. Solo suenan en momentos concretos.
    const [key,offset,length,volume]={
      think:['ready',.74,1.20,.95],ready:['ready',1.22,.72,.95],fine:['voice',3.04,1.14,.91]
    }[type];
    if(!clips[key])return;
    const at=ac.currentTime;
    voiceEnds=at+length+2;
    level.gain.cancelScheduledValues(at);
    level.gain.setTargetAtTime(.085,at,.04);level.gain.setTargetAtTime(.30,at+length,.15);
    sample(key,0,offset,length,volume)
  }
  function lose(){
    stop();sample('voice',0,0,0,.98);sample('voice',4.05,3.04,0,.98)
  }
  function fx(type){
    if(muted||!ac)return;
    if(type==='beer'&&clips.beer){
      sample('beer',.10,0,0,1.18);voiceEnds=ac.currentTime+1;return
    }
    const [from,to,dur]=({beer:[120,39,.63],catch:[510,1180,.12],perfect:[770,1730,.15],
      bonus:[350,1620,.23],miss:[320,75,.39],heel:[190,48,.23],tick:[640,430,.1],go:[450,970,.19],
      shield:[290,1490,.2],streak:[450,1910,.30],pop:[1050,555,.08],clear:[600,1250,.19],
      gust:[360,135,.19],rebound:[250,810,.10]})[type]||[];
    if(!from)return;
    const t=ac.currentTime;
    const gen=keep(ac.createOscillator()),gain=ac.createGain();
    gen.type=type==='beer'?'sawtooth':type==='perfect'?'sine':'triangle';
    gen.frequency.setValueAtTime(from,t);gen.frequency.exponentialRampToValueAtTime(to,t+dur);
    gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(type==='pop'?.045:.125,t+.012);
    gain.gain.exponentialRampToValueAtTime(.001,t+dur);
    gen.connect(gain);gain.connect(bus);gen.start(t);gen.stop(t+dur)
  }
  function toggle(){
    muted=!muted;reflect();
    if(muted)stop();else{unlock();if(active())start();fx('tick')}
  }
  return {unlock,start,stop,lose,fx,aside,toggle}
};
