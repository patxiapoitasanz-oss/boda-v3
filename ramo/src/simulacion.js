'use strict';
// Reparto de Simulación. Dibujamos y soltamos cada proyectil desde la misma
// articulación, independientemente de las proporciones de la pantalla.
globalThis.RamoSimulacion=({ctx,images,local,path,oval,arm,groom,icon,star,ink,white,clamp,ease,reduced,view})=>{
  const skin='#ffb37c';
  const cast=[
    {name:'Dani',kind:8,side:-1,cell:0,color:'#fff4db'},
    {name:'SeisDedos',kind:10,side:-1,cell:1,color:'#e6e6e6'},
    {name:'Patxi',side:1},
    {name:'JR',kind:9,side:1,cell:2,color:'#8b173f'}
  ];
  const byKind=new Map(cast.map(c=>[c.kind,c]));
  const mix=(a,b,f)=>a+(b-a)*f;
  function place(c){
    const {w,sy,scale}=view(),space=clamp((w/scale-443)/550,0,1);
    const dist=139+86*space;
    const k=scale*(.95+.13*space);
    return {x:w/2+c.side*dist*scale,y:338*sy,k}
  }
  const member=e=>byKind.get(e.thrower?e.kind:undefined);
  // El punto medio entre lanzamientos marca el relevo. Si Patxi repite,
  // permanece en escena y prepara el segundo objeto sin ir y volver.
  function visit(s){
    const {t,allies}=s;
    if(!s.lives||!allies.length)return null;
    let i=0;
    while(i+1<allies.length&&t>=(allies[i].launch+allies[i+1].launch)/2)i++;
    const event=allies[i],c=member(event);
    const together=(a,b)=>a&&b&&b.launch-a.launch<=2050&&member(a)===member(b);
    let a=i,b=i;
    while(together(allies[a-1],allies[a]))a--;
    while(together(allies[b],allies[b+1]))b++;
    const first=allies[a].launch,last=allies[b].launch;
    const enter=Math.max(first-1620,a?(allies[a-1].launch+first)/2:0);
    const exit=Math.min(last+1260,b+1<allies.length?(last+allies[b+1].launch)/2:Infinity);
    if(t<=enter||t>=exit)return null;
    const inTime=Math.min(560,(first-enter)*.62),outTime=Math.min(515,(exit-last)*.66);
    const arrival=enter+inTime,departure=exit-outTime;
    const p=ease(Math.min((t-enter)/inTime,(exit-t)/outTime));
    const {x,y,k}=place(c);
    const edge=c.side===1?view().w+98*k:-98*k;
    const foot=reduced?0:Math.sin(t*.023)*Math.sin(Math.PI*p);
    return {event,c,first,last,enter,exit,arrival,departure,p,foot,k,y,home:x,
      x:reduced?x:mix(edge,x,p)}
  }
  function bone(c,lift=1){
    const {kind,side}=c;
    if(!kind)return [45,-84-37*lift];
    if(kind===10)return [0,-179];
    return [-side*(33+16*lift),-50-55*lift]
  }
  function origin(e){
    const c=member(e),{x,y,k}=place(c);
    const [dx,dy]=bone(c);
    return {x:x+dx*k,y:y+dy*k}
  }
  // Mascota de pico negro y plumas azules. El ángulo del ala, la cola y
  // las patas se coordinan en el vuelo, la frenada y la toma de contacto.
  function crow(x,y,k,dir,flight,t){
    const flap=reduced?0:Math.sin(t*.021);
    local(x,y,k,flight*.11,()=>{
      ctx.scale(dir,1);
      const wing=front=>{
        local(-3,-14,1,(front?1:.76)*flight*(1.60+1.07*flap),()=>{
          path('M7 1Q0 -12 -15 -5L-28 1L-19 2L-25 7L-15 6L-19 11Q-2 12 7 1Z',front?'#263064':'#131831',ink,2.2);
          path('M-18 0Q-4 -5 1 -2L-6 1L-3 3L-15 5L-10 2Z','#516db3',null)
        })
      };
      wing(false);
      if(flight<.8)path('M-4 -8L-5 -1H-1M5 -9L4 -1H8',null,ink,2.4);
      path('M-8 -15L-28 -7L-22 -6L-26 -2L-7 -6Z','#252050',ink,2);
      oval(-1,-14,14,10,'#191a3e',ink,2);
      local(7,-24+flight*5,1,flight*.08,()=>{
        path('M-10 3Q-14 -7 -7 -10L-12 -14L-3 -12L-6 -16Q15 -15 12 1L9 6L4 13L0 9L-4 12Z','#1d254e',ink,2.1);
        path('M9 0Q22 -2 25 6L17 4L9 6Z','#37364f',ink,2);
        path('M-7 -7Q-2 -12 7 -8L-1 -7L-6 -4Z','#556dba',null);
        const blink=!reduced&&Math.floor(t/95)%31===3;
        oval(5,-3,4.6,blink?1:5.1,white,ink,1.3);
        if(!blink)oval(6.7,-2.8,2.5,3.2,ink)
      });
      wing(true)
    })
  }
  // Dos figuras de la fotografía. Los contornos están expresados en las
  // coordenadas de la textura de 930 × 1151. Se dibujan detrás de Dani.
  const helpers=[
    {cx:472,cy:641,x:-50,y:-66,z:.342,a:-.18,mask:new Path2D(
      'M392 674L392 567Q392 537 417 522L414 510L426 519L419 501L434 516'+
      'Q454 504 485 508L504 501L500 510Q537 521 548 549Q558 568 549 592L549 680'+
      'L538 718L535 747Q532 762 513 768L510 784L498 786L489 772H427Q401 768 396 734Z')},
    {cx:595,cy:922,x:50,y:-65,z:.338,a:.23,mask:new Path2D(
      'M513 860Q508 802 553 784Q587 769 621 784Q660 800 667 849L674 899L663 913'+
      'Q638 956 655 1013L668 1054Q660 1068 643 1067L549 1060Q546 1045 560 1024'+
      'L538 1001L535 974L524 939Z')}
  ];
  function minions(t){
    for(const f of helpers){
      const bob=reduced?0:Math.sin(t*.006+f.cx)*3.2;
      oval(f.x,-12,24,5,'#18234547');
      local(f.x,f.y+bob,f.z,f.a+bob*.012,()=>{
        ctx.translate(-f.cx,-f.cy);
        ctx.strokeStyle=ink;ctx.lineWidth=14;ctx.stroke(f.mask);
        ctx.clip(f.mask);ctx.drawImage(images.minions,0,0,930,1151)
      })
    }
  }
  function suit(c,lift){
    const side=-c.side,[hx,hy]=bone(c,lift);
    const chef=c.kind===8,jr=c.kind===9;
    const sleeve=jr?c.color:skin;
    arm(-side*16,-86,-side*33,-61,-side*23,-43,sleeve);
    if(c.kind!==10)arm(16*side,-87,38*side,-69-13*lift,hx,hy,sleeve);
    else arm(17,-86,32,-66,26,-44);
    if(chef||jr){
      path('M-23 -37L-21 -69L-30 -65L-36 -81Q-25 -98 0 -99Q25 -98 36 -81L30 -65L21 -69L23 -37Z',c.color);
      path('M-22 -39L-21 -58Q-9 -44 21 -49L22 -39Z','#17124433',null)
    }
    if(chef){
      path('M-12 -96L0 -86L12 -96L16 -92L0 -71L-16 -92Z','#fa413a',ink,2);
      path('M-14 -88L-19 -73V-37H19V-73L14 -88M-19 -72H19','#e92c33',ink,2.2);
      path('M-10 -61H11V-53Q0 -43 -10 -53Z','#ffdfb6',ink,2)
    }else if(jr){
      path('M-15 -94L0 -76L15 -94L12 -98H-12Z','#fff',ink,1.6);
      path('M-14 -97L-18 -81L-4 -88L0 -76L4 -88L18 -81L14 -97Z',white,ink,1.8);
      path('M-20 -44H20',null,'#ce4763',3)
    }else{
      // Camiseta de surf con la ola completa y el nombre del estampado.
      path('M-24 -38L-23 -72L-32 -66L-39 -83Q-27 -97 -10 -98Q0 -88 10 -98Q28 -96 39 -83L32 -66L23 -72L24 -38L24 -31Q0 -28 -24 -31Z',c.color,ink,2.7);
      path('M-36 -76L-30 -72M36 -76L30 -72M-22 -35Q0 -32 22 -35',null,'#b3b4be',2);
      const shirt=images.camiseta;
      ctx.drawImage(shirt,0,shirt.height*.14,shirt.width,shirt.height*.78,-21,-88,42,53);
    }
  }
  function guest(s,v){
    const t=s.t,{event:e,c,x,k,foot,p}=v;
    const y=v.y-5*k*Math.abs(foot);
    const age=t-e.launch;
    const lift=ease(1-Math.abs(age)/480);
    const ready=age<0&&age>-550;
    const headLaunch=c.kind===10;
    if(!c.kind)groom(x,y,k,lift,t,!reduced&&p<1);
    else{
      oval(x,v.y+3*k,44*k,8*k,'#1c204248');
      local(x,y,k,0,()=>{
        if(c.kind===8)minions(t);
        for(const d of [-1,1]){
          local(foot*d*9,-Math.max(0,foot*d)*8,1,-d*foot*.15,()=>{
            ctx.scale(d,1);
            path('M0 -46H22L18 -8H6L0 -29Z',c.kind===10?'#214a68':'#3c3a5b',ink,2.5);
            path('M5 -12H18L28 -5Q32 0 25 2H5Z',c.kind===10?'#fff':ink,ink,2);
            path('M6 -1H26',null,white,2)
          })
        }
        suit(c,lift);
        const recoil=!reduced&&headLaunch?Math.sin(Math.PI*clamp(age/310,0,1))*7:0;
        const tilt=reduced?0:.03*Math.sin(t*.004+c.cell*2)+c.side*lift*.05;
        local(0,-92+recoil,1,tilt,()=>{
          ctx.drawImage(images.simulacion,c.cell*320,0,320,360,-40,-89,80,90)
        })
      })
    }
    const [dx,dy]=bone(c,lift);
    if(ready){
      const size=clamp((age+550)/285,0,1);
      const kind=c.kind||(!e.fromGroom?2:e.kind);
      const rise=headLaunch?(1-size)*30:0;
      icon(kind,x+dx*k,y+(dy+rise)*k,(headLaunch?43:35)*k*size,-.26*(1-size),s.character)
    }
    if(headLaunch&&age>=0&&age<360){
      for(const d of [-1,1])star(x+d*29*k,y-170*k,11*k*(1-age/360))
    }
  }
  // Solo aterriza si hay tiempo para quedarse. El cuervo de SeisDedos
  // despega antes de que asome el logo y cada vuelo sigue a su anfitrión.
  function birdAt(t,v){
    if(!v)return null;
    const {c,home:x,y,k,first,last,enter,exit,arrival,departure}=v;
    const logo=c.kind===10;
    const land=Math.max(arrival+60,first-(logo?970:390));
    const leave=Math.min(departure-35,last+(logo?-620:660));
    if(leave-land<180)return null;
    const takeOff=Math.min(805,exit-leave),approach=Math.min(830,land-enter);
    if(t<land-approach||t>leave+takeOff)return null;
    const sitting=t>=land&&t<leave;
    const f=ease(Math.min((t-land+approach)/approach,(leave+takeOff-t)/takeOff));
    const {w,sy,scale}=view();
    const edge=c.side===1?w+45*scale:-45*scale;
    const perch=y-(logo?175:c.kind?179:175)*k;
    return {
      x:mix(edge,x+(logo?9:0)*k,f),
      y:mix(121*sy,perch,f)-Math.sin(f*Math.PI)*29*scale,
      k:k*(.64+f*.42),dir:t>leave?c.side:-c.side,flight:1-ease((f-.91)/.09),
      perched:sitting?c.name:null
    }
  }
  function flock(t){
    const {w,sy,scale}=view();
    for(let i=0;i<3;i++){
      const u=reduced?[.14,.77,.83][i]:((t+i*2950)/10300+.24)%1;
      const x=(w+60)*u-30;
      const y=sy*(118+i*13+(reduced?0:Math.sin(u*11+i)*9));
      crow(x,y,scale*(.44-i*.06),1,1,t+i*91)
    }
  }
  function paint(s){
    const t=s.t,v=visit(s);
    flock(t);
    if(!v)return;
    ctx.save();
    if(reduced)ctx.globalAlpha*=v.p;
    guest(s,v);
    ctx.restore();
    const b=birdAt(t,v);
    if(b&&(!reduced||b.perched))crow(b.x,b.y,b.k,b.dir,b.flight,t)
  }
  function status(s){
    const v=visit(s);
    return {guests:v?[v.c.name]:[],crows:{perched:birdAt(s.t,v)?.perched||null}}
  }
  return {paint,origin,crow,status}
};
