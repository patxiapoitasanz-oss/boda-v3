'use strict';
// Todas las posiciones están en el sistema lógico 480 × 800. Los tiempos se miden en ms.
globalThis.RamoRules = (() => {
  const HALF=240, EDGE=44, SPEED=.84, RANGE=55, START=2060;
  const labels=['Ramo rosa','Ramo rojo','Ramo dorado','Rosquilla','Cerveza','Tacón','Yogourt','Agua'];
  const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
  const multiplier=n=>n>=30?5:n>=20?4:n>=10?3:n>=5?2:1;
  function schedule(seed) {
    let n=0, random=seed, due=START, last=HALF, side=1;
    return function next(){
      random=(random*48271)%2147483647;
      const r=random%100;
      let kind= r<54?0:r<66?1:r<71?2:r<78?3:r<85?4:r<94?5:r<97?6:7;
      const wave=n>=27&&n%19<3;
      if(n<10) kind=[0,0,1,0,3,0,2,4,0,0][n];
      else if(n%14===10) kind=n%28===10?7:6;
      else if(wave) kind=n%19===2?2:0;
      const fromGroom=kind===6||kind===7;
      if(fromGroom)side*=-1;
      const gap=wave?460:Math.max(390,Math.round(1550*24000/(24000+due)+210));
      const distance=Math.min(355,Math.floor(gap*.56));
      let x=EDGE+Math.floor(random/100)%393;
      if(n===0)x=240;
      if(n===1)x=random%2?108:372;
      if(n===2)x=last<240?338:142;
      if(n>2&&kind<3&&Math.abs(x-last)<59)x=last<240?last+113:last-113;
      x=clamp(x,Math.max(EDGE,last-distance),Math.min(480-EDGE,last+distance));
      const duration=Math.max(715,Math.round(1850*36000/(36000+due)+90));
      const event={n,kind,x,due,launch:due-duration,duration,fromGroom,side,wave};
      n++;due+=gap;last=x;
      return event;
    }
  }
  function state(seed) {
    return {seed,score:0,combo:0,maxCombo:0,lives:3,caught:0,shield:0,reverse:0,double:0,
      stun:0,t:0,x:HALF,history:[],beer:0};
  }
  function resolve(s,e) {
    const {due:t,kind:k}=e, x=Math.round(s.x);
    const hit=Math.abs(x-e.x)<=RANGE;
    s.history.push(x);
    let delta=0, text='', quote='', effect='pass';
    if(k<3){
      if(hit){
        s.combo++;s.maxCombo=Math.max(s.maxCombo,s.combo);s.caught++;
        delta=[100,250,500][k]*multiplier(s.combo)*(s.double>t?2:1);
        s.score+=delta;text='+'+delta;effect='catch';
        if([5,10,20,30].includes(s.combo))quote='¡Atacar y retroceder!';
      }else if(s.shield<=t){
        s.combo=0;s.lives--;text='−1 vida';effect='miss';
        if(s.lives===1)quote='Necesito un yogourt';
      }else{text='¡A salvo!';effect='shield'}
    }else if(hit){
      if((k===4||k===5)&&s.shield>t){text='¡A salvo!';effect='shield'}
      else if(k===3){s.double=t+5000;text='Puntos ×2';effect='bonus'}
      else if(k===4){s.reverse=t+4000;s.beer++;text='¡Al revés!';quote='¡Perdona.aaa!';effect='beer'}
      else if(k===5){s.stun=t+1000;text='¡Tropiezo!';quote='Se me ha caído el separado de dedos';effect='heel'}
      else if(k===6){text=s.lives<3?'+1 vida':'¡A tope!';s.lives=Math.min(3,s.lives+1);effect='bonus'}
      else if(k===7){s.shield=t+5000;s.stun=s.reverse=0;text='¡Inmune!';effect='shield'}
    }
    return {hit,delta,text,quote,effect}
  }
  return {HALF,EDGE,SPEED,RANGE,START,clamp,labels,multiplier,schedule,state,resolve}
})();
