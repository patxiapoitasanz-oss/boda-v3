'use strict';
// Mismo motor para la partida, el servidor de récords y la comprobación de rutas.
// Unidades de juego 480 × 800. Los tiempos se expresan en milisegundos.
globalThis.RamoRules = (() => {
  const HALF=240, EDGE=44, SPEED=.84, RANGE=55, START=1740, VERSION=5;
  const labels=['Ramo rosa','Ramo rojo','Ramo dorado','Rosquilla','Cerveza','Tacón','Yogourt','Agua',
    'Albóndiga','Phoskitos','Logo de Quiksilver'];
  const cast={8:'Dani',9:'JR',10:'SeisDedos'};
  const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
  const multiplier=n=>n>=30?5:n>=20?4:n>=10?3:n>=5?2:1;
  const stages=['Jardín','Vendaval','Rebotes','Verbena'];
  const first=[0,0,1,3,4,0,0,0,1,2,6,0,0,5];
  const opening=[1280,1170,1080,940,1060,995,1150,570,540,970,990,960,900,1170];
  const milestones=[5,10,20,30];
  // El recorrido clásico conserva su secuencia aleatoria. Los invitados atacan
  // en turnos adicionales, sin cortar las ráfagas ni los duelos de la novia.
  function schedule(seed,character) {
    let n=0, random=seed, due=START, last=HALF, side=1, elapsed=START;
    let interlude=null;
    return function next(){
      if(interlude){
        const event=interlude;
        interlude=null;
        return event
      }
      random=(random*48271)%2147483647;
      const r=random%100, cycle=Math.floor(n/14), slot=n%14;
      // Tras la primera verbena, se alterna el orden del viento y los rebotes.
      const flip=cycle>3&&(seed+Math.floor((cycle-1)/3))%2===0;
      const stage=cycle<=3?cycle:cycle%3===0?3:flip?3-cycle%3:cycle%3;
      const pastry=cycle>1&&(cycle+seed)%2===0?2:5;
      const wave=slot>=7&&slot<=9;
      let kind=r<48?0:r<61?1:r<68?2:r<76?3:r<85?4:r<94?5:r<97?6:7;
      if(!cycle)kind=first[n];
      else if(wave)kind=slot===9?2:slot===8?1:0;
      else if(slot===0||slot===1||slot===4||slot===6||slot===12)kind=slot===6?1:0;
      else if(slot===10)kind=cycle%2?7:6;
      else if(slot===3)kind=random%2?4:5;
      else if(slot===pastry)kind=3;
      // A partir de la segunda fase, Patxi ofrece una ayuda a cambio del dorado.
      const trade=cycle>0&&slot===10;
      const fork=cycle===0?slot===11:slot===4||trade||stage===3&&slot===12;
      const trick=cycle>0&&(kind===4||kind===5)&&(slot===3||random%2===0);
      const fromGroom=kind===6||kind===7||trick;
      if(fork)side=(last<240?1:-1)*(trade?-1:1);
      else if(fromGroom)side*=-1;
      const gust=kind<3&&!fork&&!wave&&(stage===1||stage===3&&random%2===0);
      const bounce=kind<3&&!fork&&!wave&&(stage===2||stage===3&&!gust);
      const gap=!cycle?opening[n]:wave&&slot<9?Math.max(345,515-cycle*30):
        Math.max(420,930-10*(n-14))+(random%5-2)*31+(slot===6||slot===13?175:fork?135:0);
      const distance=Math.min(355,Math.floor(elapsed*59/100));
      let x=EDGE+Math.floor(random/100)%393;
      if(n===0)x=HALF;
      else if(n===1)x=random%2?108:372;
      else if(n===2)x=last<240?338:142;
      else if(fork)x=last<240?115:365;
      else if(kind===4||kind===5)x=last+(random%73)-36;
      else if(kind<3&&Math.abs(x-last)<112)x=last+(last<240?1:-1)*(125+random%128);
      x=clamp(x,Math.max(EDGE,last-distance),Math.min(480-EDGE,last+distance));
      const extra=fork?480-x:null;
      const duration=Math.max(745,1500-Math.min(n,14)*22-Math.max(n-14,0)*10);
      const radius=kind<3?Math.max(36,55-Math.floor(n/2)):kind===5||kind===4?43:53;
      const event={n,kind,x,due,launch:due-duration,duration,fromGroom,side,wave,slot,stage,cycle,
        gust,bounce,trick,trade,extra,radius,wind:x>240?1:-1};
      if(character==='guillermo'){
        // Primer parche de Patxi al comienzo, para enseñar la recuperación
        // antes del lanzamiento de JR. Los ataques apuntan al último objetivo.
        const bonus=!cycle&&slot===1;
        const item=bonus?6:slot===0?8:slot===2?9:slot===5?10:null;
        if(item!=null){
          const delay=Math.max(1210,1560-65*cycle);
          interlude={kind:item,thrower:cast[item],x:bonus?HALF:x,radius:bonus?53:43,
            due:due+delay,launch:due+140,duration:delay-140,stage,cycle,slot:-1,
            fromGroom:bonus,side:1,extra:null};
          due+=delay
        }
      }
      n++;due+=gap;elapsed=gap;last=x;
      return event;
    }
  }
  function state(seed,character) {
    return {seed,cuervo:character==='guillermo',score:0,combo:0,maxCombo:0,lives:3,caught:0,shield:0,reverse:0,double:0,
      stun:0,t:0,x:HALF,history:[],beer:0,perfects:0,centerRun:0,triples:0,choices:0,
      yogurts:0,golds:0,level:1,ending:'sun'};
  }
  function resolve(s,e) {
    const {due:t}=e, x=Math.round(s.x);
    const gold=e.extra!=null&&Math.abs(x-e.extra)<=29;
    const target=gold?e.extra:e.x,k=gold?2:e.kind;
    const miss=Math.abs(x-target);
    const hit=gold||miss<=(e.radius??RANGE);
    s.history.push(x);s.level=Math.max(s.level,1+(e.cycle||0));
    let delta=0,text='',quote='',effect='pass',perfect=false,milestone=0,triple=false;
    if(k<3){
      if(hit){
        s.combo++;s.maxCombo=Math.max(s.maxCombo,s.combo);s.caught++;
        if(gold)s.choices++;
        if(k===2)s.golds++;
        perfect=miss<=14;
        if(perfect){s.perfects++;s.centerRun++}else s.centerRun=0;
        if(s.centerRun===3){triple=true;s.triples++;s.centerRun=0}
        delta=([100,250,500][k]+(perfect?50:0))*multiplier(s.combo)*(s.double>t?2:1)+(triple?300:0);
        s.score+=delta;text='+'+delta;effect='catch';
        if(milestones.includes(s.combo)){milestone=s.combo;quote='¡Atacar y retroceder!'}
      }else if(s.shield<=t){
        s.combo=0;s.centerRun=0;s.lives--;text='−1 vida';effect='miss';
        if(s.lives===1)quote='Necesito un yogourt';
        if(!s.lives)s.ending=s.stun>t?'heel':s.reverse>t?'beer':e.wave?'wave':'sun';
      }else{text='¡A salvo!';effect='shield'}
    }else if(cast[k]){
      if(hit){
        s.combo=0;s.centerRun=0;s.lives--;text='−1 vida';effect='miss';
      }
    }else if(hit){
      if((k===4||k===5)&&s.shield>t){text='¡A salvo!';effect='shield'}
      else if(k===3){s.double=t+5000;text='Puntos ×2';effect='bonus'}
      else if(k===4){s.reverse=t+4000;s.beer++;text='¡BUUURP!';quote='¡Perdonaaaa!';effect='beer'}
      else if(k===5){s.stun=t+1000;text='¡Tropiezo!';quote='Se me ha caído el separado de dedos';effect='heel'}
      else if(k===6){
        text=s.lives<3?'+1 vida':'¡A tope!';
        if(s.lives<3){s.lives++;s.yogurts++}
        effect='bonus'
      }else if(k===7){s.shield=t+5000;s.stun=s.reverse=0;text=s.cuervo?'Agua · 5 s':'¡Inmune!';effect='shield'}
    }
    if(s.cuervo){
      quote='';
      if(!s.lives)s.ending='overload'
    }
    return {hit,delta,text,quote,effect,target,perfect,milestone,triple,gold}
  }
  function replay(seed,route,elapsed,character){
    if(!Array.isArray(route)||route.length<3||route.length>8192)throw Error('Ruta no válida');
    const s=state(seed,character),next=schedule(seed,character);
    for(const x of route){
      const e=next(),available=Math.max(0,e.due-Math.max(s.t,s.stun));
      if(!Number.isInteger(x)||x<EDGE||x>480-EDGE||!s.lives||
        Math.abs(x-s.x)>Math.ceil(available*SPEED)+2)throw Error('Movimiento no válido');
      s.x=x;s.t=e.due;resolve(s,e)
    }
    if(s.lives!==0||!Number.isFinite(elapsed)||elapsed+300<s.t)throw Error('Duración no válida');
    return s.score
  }
  return {HALF,EDGE,SPEED,RANGE,START,VERSION,clamp,labels,cast,stages,milestones,multiplier,schedule,state,resolve,replay}
})();
