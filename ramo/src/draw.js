'use strict';
globalThis.RamoArt=(()=>{
  const canvas=document.getElementById('field'), ctx=canvas.getContext('2d',{alpha:true});
  const ink='#121338',white='#fffcf2',skin='#ffb378';
  const {clamp,EDGE,multiplier}=RamoRules;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const images={};
  // La estela de portada se ancla a las puntas de los dedos y al ramo.
  // El dibujo puede ocupar solo una parte del elemento por object-fit:contain.
  const cover=document.querySelector('.bride'),bouquet=document.querySelector('.toss');
  const trail=document.querySelector('.trail path');
  function coverFlight(){
    if(!cover.offsetWidth||!cover.naturalWidth)return;
    const width=cover.offsetWidth,height=cover.offsetHeight;
    const ratio=cover.naturalWidth/cover.naturalHeight;
    const drawn=Math.min(width,height*ratio);
    const x=cover.offsetLeft+width/2+.438*drawn;
    const y=cover.offsetTop+height/2-.45*drawn/ratio;
    const tx=bouquet.offsetLeft+bouquet.offsetWidth*.5;
    const ty=bouquet.offsetTop+bouquet.offsetHeight*.47;
    const span=tx-x,rise=Math.min(.32*span,height*.26);
    trail.setAttribute('d',`M${x} ${y}C${x+span*.35} ${y-rise} ${tx-.32*span} ${ty-rise*.54} ${tx} ${ty}`);
    const dash=clamp(span*.044,1.8,9);
    trail.setAttribute('stroke-dasharray',dash+' '+(dash*1.7))
  }
  const coverObserver=new ResizeObserver(coverFlight);
  coverObserver.observe(cover);coverObserver.observe(bouquet);coverObserver.observe(cover.parentElement);
  const ready=Promise.all(['icons','yogur','muela','maria-gestos','actores','lawn','vestido','bride',
    'guillermo-gestos','simulacion','merienda','codigo','quiksilver','minions','camiseta','phoskitos','vincent-gestos','freschello'].map(async name=>{
    const i=name==='bride'?cover:new Image();
    if(name!=='bride')i.src=ramoAsset(name+'.webp'+(name==='vestido'?'?v=5':''));
    await i.decode();images[name]=i
    if(name==='bride'){images.portrait=portraitLayer(i);portraitSize();coverFlight()}
  }));
  const controls=document.querySelector('.tools'),garden=document.getElementById('garden');
  let w,h,scale,sx,sy,dpr,layout,sky;
  function size(){
    w=canvas.clientWidth;h=canvas.clientHeight;
    // Hasta 3x en móviles. Mantener el límite de 2x en pantallas grandes.
    dpr=Math.min(devicePixelRatio||1,w*h<=450000?3:2);
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    layout=hudLayout();
    // El vuelo y el tocado dejan libre el primer 17 % del escenario. Si falta
    // sitio, prolongamos el cielo sin alterar los tiempos ni el control horizontal.
    sky=clamp(Math.ceil((layout.bottom-.17*h)/.83),0,h*.35);
    garden.style.setProperty('--sky',sky+'px');
    sx=Math.min(w/480,h/510);sy=(h-sky)/800;scale=Math.min(w/443,sy);
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.lineJoin='round';ctx.lineCap='round';
    ctx.imageSmoothingQuality='high';
    portraitSize();
  }
  size();
  const px=x=>w/2+(x-240)*sx;
  const pointer=x=>clamp((x-w/2)/sx+240,EDGE,480-EDGE);
  function local(x,y,s,angle,fn){
    ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.rotate(angle);fn();ctx.restore()
  }
  function shape(p,color,stroke=ink,width=3){
    if(color){ctx.fillStyle=color;ctx.fill(p)}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke(p)}
  }
  function path(d,...args){shape(new Path2D(d),...args)}
  function oval(x,y,rx,ry,c,stroke=null,width=2){
    const p=new Path2D();p.ellipse(x,y,rx,ry,0,0,Math.PI*2);shape(p,c,stroke,width)
  }
  function rect(x,y,a,b,r,c,stroke=ink,border=3){
    const p=new Path2D();p.roundRect(x,y,a,b,r);shape(p,c,stroke,border)
  }
  function label(msg,x,y,sz,c=white,stroke=ink,border=4,align='center',max=900){
    ctx.textAlign=align;ctx.textBaseline='middle';ctx.font=sz+'px Lilita, sans-serif';
    if(stroke){ctx.lineWidth=border;ctx.strokeStyle=stroke;ctx.strokeText(msg,x,y,max)}
    ctx.fillStyle=c;ctx.fillText(msg,x,y,max)
  }
  const wrapper=new Path2D('M19 3H645L649 54L630 116L617 410L627 641L634 740L649 864H13L35 736L45 425L39 183L23 73Z');
  function icon(k,x,y,side,angle=0,character){
    if(k===8){
      local(x,y,1,angle,()=>ctx.drawImage(images.merienda,-side/2,-side/2,side,side));
      return
    }
    if(k===9){
      local(x,y,side/848,angle,()=>{
        ctx.translate(-334,-433);
        shape(wrapper,white,ink,46);
        ctx.clip(wrapper);
        ctx.drawImage(images.phoskitos,0,0,668,957)
      });
      return
    }
    if(k===10){
      local(x,y,1,angle,()=>ctx.drawImage(images.quiksilver,-side/2,-side/2,side,side));
      return
    }
    if(k===6){
      const pickup=images[character?.recovery||'yogur'];
      local(x,y,1,angle,()=>ctx.drawImage(pickup,-side/2,-side/2,side,side));
      return
    }
    local(x,y,1,angle,()=>ctx.drawImage(images.icons,k%3*306,Math.floor(k/3)*306,306,306,-side/2,-side/2,side,side))
  }
  // Cinco caras renderizadas del juego y el estampado comparten una textura.
  function face(i,cx,bottom,width,height,a){
    local(cx,bottom,1,a,()=>ctx.drawImage(images.actores,i*256,0,256,352,-width*.52,-height*1.02,width*1.04,height*1.04))
  }
  function arm(x1,y1,x2,y2,x3,y3,color=skin){
    const p=new Path2D();p.moveTo(x1,y1);p.lineTo(x2,y2);p.lineTo(x3,y3);
    shape(p,null,ink,15);shape(p,null,color,10);
    local(x3,y3,.85,Math.atan2(y3-y2,x3-x2)+Math.PI/2,()=>{
      path('M-6 3 Q-15 -4 -12 -7Q-10 -10 -6 -5 L-8 -14 Q-6 -19 -3 -14L-2 -10L0 -18 Q4 -20 4 -14L4 -9L8 -14 Q13 -16 11 -9L9 -4Q9 4 4 6Q-3 9 -6 3Z',skin,ink,2.4)
    })
  }
  function leg(side,phase,groom){
    const shift=phase*16, x=side*12+shift;
    let footY=2-13*Math.max(0,phase*side);
    const p=new Path2D();p.moveTo(10*side,-42);p.lineTo(13*side+shift*.6,-22-7*Math.abs(phase));p.lineTo(x,footY-7);
    shape(p,null,ink,15);shape(p,null,groom?'#293763':skin,10);
    if(!groom){shape(new Path2D('M'+x+' '+(footY-6)+'l0 -7'),null,'white',9)}
    local(x,footY,1,shift*.014,()=>{
      ctx.scale(side,1);path('M-6 0 L-6 -9 Q0 -7 5 -11 L13 -5 Q21 -4 17 2L-3 3Z',groom?ink:'#f0313d',ink,2.5);
      if(!groom)path('M-4 0 L15 0M5 -7L2 -5',null,white,2)
    })
  }
  function actor(s,ending){
    if(s.character?.id==='vincent')return vincent.actor(s,px(s.x));
    if(s.cuervo)return guillermo.actor(s,ending,px(s.x),707*sy,scale,w);
    if(s.character?.id==='maria')return maria.actor(s,ending,px(s.x),707*sy,scale,w);
    const t=s.t+ending, moving=s.speed||0, trip=s.stun>s.t;
    const run=Math.sin((s.walk||0)*.032)*Math.min(1,Math.abs(moving)*1.8);
    const fall=clamp((ending-1200)/900,0,1), dir=s.x>240?-1:1;
    const sway=!ending&&!reduced&&s.reverse>s.t?.155*Math.sin(t*.012):0;
    const a=fall*1.36*dir+sway+(trip?.44:0)+(ending>0?.13*Math.sin(ending*.008):0);
    const x=px(s.x),y=sy*707-fall*49*scale, jump=s.joy>0&&!ending?Math.sin(s.joy*Math.PI/380)*14:0;
    oval(x+dir*fall*51*scale,y+7*scale,scale*(47+fall*46),scale*10,'#3450264a');
    if(s.shield>s.t&&!ending){
      oval(x,y-82*scale,89*scale,111*scale,'#95fff948','#12aac7',scale*4);
      oval(x-48*scale,y-159*scale,10*scale,6*scale,white)
    }
    local(x,y+fall*17*scale-jump*scale,scale,a,()=>{
      leg(-1,-run);leg(1,run);
      ctx.translate(0,-Math.abs(run)*5+Math.sin(t*.005)*1.4);
      path('M-22 -52L21 -52L27 -29L6 -28L0 -37L-6 -28L-27 -30Z','#253662');
      local(0,-46,1,moving*.12,()=>{
        for(const d of [-1,1]){
          const reach=jump*.45+4*Math.sin(t*.008+d);
          arm(18*d,-38,43*d,-61, d*(49-reach*.45),-104-reach+(trip||ending?45:0));
        }
        path('M-23 -1L-21 -31L-30 -26L-38 -45Q-25 -60 0 -57Q23 -58 38 -45L30 -26L21 -32L24 -1Q3 6 -23 -1Z','#0a54dd');
        path('M-21 -3L-20 -17Q-5 -3 21 -10L21 -2Q-4 3 -21 -3Z','#073ba0',null);
        ctx.drawImage(images.actores,1286,8,244,338,-13,-39,26,38);
        const which=trip||ending||s.hurt>0?1:s.joy>0||s.reverse>s.t?2:0;
        face(which,0,-46,65,84,Math.sin(t*.006)*.045-moving*.08);
        if(ending){
          for(let j=0;j<3;j++){
            const by=(ending*.09+j*29)%80;
            local((j%2?1:-1)*36,by-114,.72,0,()=>path('M0 -12Q-12 5 0 6Q11 4 0 -12Z','#6de9ff',ink,2))
          }
        }
        if(!ending&&(trip||s.reverse>s.t)){
          for(let i=0;i<3;i++){const a=i*2.094+t*.01;star(Math.sin(a)*44,-129+8*Math.cos(a),8)}
        }
      })
    })
  }
  function star(x,y,r){
    local(x,y,r/10,0,()=>path('M0 -12L3 -3L12 0L3 3L0 12L-3 3L-12 0L-3 -3Z','#ffde38',ink,1.8))
  }
  // Un solo retrato desde las flores hasta el cuello. Se genera una vez
  // desde la ilustración 2x, sin volver a pegar una segunda barbilla.
  function portraitLayer(img){
    const layer=document.createElement('canvas');
    const f=img.naturalWidth/1079;
    layer.width=Math.round(466*f);layer.height=Math.round(440*f);
    const g=layer.getContext('2d');
    g.scale(f,f);g.translate(-300,0);
    const mask=new Path2D('M298 0H766V351Q728 360 732 389Q661 381 621 430L606 437H509L480 422L370 429Q324 397 353 349Q327 321 357 264L360 199L352 207L339 174L318 169L327 148L318 146L329 126L299 125Z');
    g.clip(mask);
    g.drawImage(img,300*f,0,466*f,440*f,300,0,466,440);
    // Difuminar únicamente las puntas del pelo. Conservar bajo el mentón
    // la misma sombra que en la portada, junto al inicio de los hombros.
    const tips=document.createElement('canvas');
    tips.width=466;tips.height=130;
    const m=tips.getContext('2d');
    const fade=m.createLinearGradient(0,0,0,82);
    fade.addColorStop(0,'#0000');fade.addColorStop(1,'#000');
    m.fillStyle=fade;m.fillRect(0,0,466,130);
    const sides=m.createLinearGradient(0,0,466,0);
    sides.addColorStop(0,'#000');sides.addColorStop(.35,'#000');
    sides.addColorStop(.44,'#0000');sides.addColorStop(.67,'#0000');
    sides.addColorStop(.76,'#000');sides.addColorStop(1,'#000');
    m.globalCompositeOperation='destination-in';
    m.fillStyle=sides;m.fillRect(0,0,466,130);
    g.globalCompositeOperation='destination-out';g.drawImage(tips,300,310);
    return layer
  }
  function portraitSize(){
    const source=images.portrait;
    if(!source)return;
    const goal=Math.max(1,Math.min(source.width,Math.ceil(2*93.2*brideScale*scale*dpr)));
    if(images.head?.width===goal)return;
    // Conservar dos muestras por píxel para que el último escalado, junto
    // al movimiento de la cabeza, mantenga la nitidez de los ojos y la sonrisa.
    let prev=source;
    while(prev.width>goal){
      const mip=document.createElement('canvas');
      mip.width=Math.max(goal,Math.ceil(prev.width/2));
      mip.height=Math.round(mip.width*source.height/source.width);
      const g=mip.getContext('2d');
      g.imageSmoothingQuality='high';g.drawImage(prev,0,0,mip.width,mip.height);
      prev=mip
    }
    images.head=prev
  }
  function bridalPortrait(){
    const hair=ctx.createLinearGradient(-38,0,35,0);
    hair.addColorStop(0,'#251d1b');hair.addColorStop(.24,'#3e2d29');
    hair.addColorStop(.55,'#1c1514');hair.addColorStop(1,'#352623');
    path('M-34 -33C-38 -19 -45 15 -36 24Q-36 19 -34 17Q-30 34 -7 27L8 21Q30 28 34 8Q39 13 40 14C34 4 41 -10 33 -33Z',hair,'#241919',1.2);
    path('M-35 -19Q-43 -6 -37 12M-29 -14Q-34 7 -26 18M31 -19Q37 1 30 12',null,'#514041',1.3);
    ctx.drawImage(images.head,-51.6,-88.4,93.2,88)
  }
  function veil(swing){
    local(-21,-67,1,swing,()=>{
      const satin=ctx.createLinearGradient(-65,67,0,90);
      satin.addColorStop(0,'#fffdf9');satin.addColorStop(.45,'#d7dcff');
      satin.addColorStop(.74,'#f9f8ff');satin.addColorStop(1,'#bcc7f1');
      path('M8 -2C-31 -1 -26 50 -64 69Q-73 78 -61 82Q-77 94 -51 99Q-42 115 -23 104Q-15 115 -3 102L52 90Q78 96 77 80C53 61 74 9 23 0Z',satin,'#302955',1.55);
      path('M-5 5Q-23 64 -64 78Q-42 86 -14 57Q-30 90 -59 91Q-38 100 -12 73Q-18 90 -37 102Q-9 98 -1 72L8 12Z','#8896d16e',null);
      path('M-61 79Q-36 86 -18 63M-55 94Q-41 103 -16 83M-29 100Q-19 106 -6 92',null,'#fffaf5',1.9);
      ctx.setLineDash([.4,2.3]);
      path('M-63 72Q-69 79 -58 81Q-73 93 -50 97Q-40 113 -23 102Q-15 112 -6 100',null,'#fff7e6',2.2)
    })
  }
  const brideScale=.90,shoulderY=-112;
  // Cinemática del mismo brazo para ambos lados. El codo y la muñeca
  // describen arcos de longitud constante alrededor de su articulación.
  function bridalPose(lift,windup){
    const upper=.48-.96*lift+.25*windup,lower=-.60-.23*lift-.40*windup;
    const ex=17+27*Math.cos(upper),ey=27*Math.sin(upper);
    const wx=ex+27*Math.cos(lower),wy=ey+27*Math.sin(lower);
    return {upper,lower,ex,ey,wx,wy}
  }
  const released=bridalPose(1,0);
  function bridalArm(pose,body,side,shadows){
    const {upper,lower,ex,ey,wx,wy}=pose;
    const fan=lower-.08,c=Math.cos(fan),s=Math.sin(fan);
    const ux=Math.cos(upper),uy=Math.sin(upper),fx=Math.cos(lower),fy=Math.sin(lower);
    const radius=4.5;
    // Las tangentes interiores se encuentran antes del centro del codo.
    const inset=radius*Math.tan((upper-lower)/2);
    const ix=ex+radius*uy-inset*ux,iy=ey-radius*ux-inset*uy;
    const p=new Path2D();
    p.moveTo(12,-7.3);p.bezierCurveTo(13,-6.3,15,-6.2,17,-6.3);
    p.bezierCurveTo(24,-6.4,ix-9*ux,iy-9*uy,ix-2*ux,iy-2*uy);
    p.quadraticCurveTo(ix,iy,ix+2*fx,iy+2*fy);
    p.bezierCurveTo(ix+7*fx,iy+7*fy,wx-5*fx+3*s,wy-5*fy-3*c,wx+2.9*s,wy-2.9*c);
    // Desde la muñeca, la mano abierta gira con el antebrazo.
    const point=(x,y)=>[wx+x*c-y*s,wy+x*s+y*c];
    const q=(a,b,x,y)=>p.quadraticCurveTo(...point(a,b),...point(x,y));
    q(3.2,-4,4.6,-8.4);q(5.4,-10.7,6.8,-9);q(7.5,-8,6.5,-4.9);
    q(6.4,-3.6,8.2,-4.2);q(9.5,-4.5,14,-7.2);q(17.2,-8,15.7,-5.3);q(14.1,-3.7,10.6,-2.1);
    q(10,-1.4,11,-1.5);q(13,-1.8,17.4,-2.5);q(20.3,-2.2,18,-.3);q(15.7,.5,11.8,.7);
    q(10.3,1,11.5,1.6);q(12,1.8,16.9,2.7);q(19,4.7,16.2,4.9);q(14,4.8,10.5,4);
    q(9,3.8,10,4.8);q(12,6,13,7.2);q(14,9.3,11.5,8.6);q(5.4,4.4,0,2.9);
    // El arco exterior rueda entre las dos tangentes y mantiene el grosor.
    p.bezierCurveTo(wx-7*fx-2.9*s,wy-7*fy+2.9*c,ex+10*fx-5.3*fy,ey+10*fy+5.3*fx,ex-radius*fy,ey+radius*fx);
    p.arc(ex,ey,radius,lower+Math.PI/2,upper+Math.PI/2);
    p.bezierCurveTo(ex-radius*uy-7*ux,ey+radius*ux-7*uy,24,5.6,18,6.3);
    p.quadraticCurveTo(15.7,6.5,14,10);
    const outline=new Path2D(p);
    shape(outline,null,'#2a1929',2.2);
    p.lineTo(9,19);p.lineTo(0,19);p.lineTo(0,-12.5);
    p.lineTo(10,-12.5);p.bezierCurveTo(10,-9,10.8,-8,12,-7.3);p.closePath();
    const mirror=new DOMMatrix([side,0,0,1,0,0]);
    body.addPath(p,mirror);shadows.addPath(outline,mirror)
  }
  const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
  const maria=RamoMaria({ctx,images,local,path,oval,star,shape,ink,white,clamp,ease,reduced});
  const stage={ctx,images,local,path,oval,rect,label,arm,groom,icon,star,shape,ink,white,clamp,ease,reduced,
    view:()=>({w,h,sy,scale,sky})};
  const vincent=RamoVincent(stage);
  const guests=RamoSimulacion(stage);
  const guillermo=RamoGuillermo({...stage,crow:guests.crow});
  function bride(s){
    const t=s.t,base=318*sy;
    const next=s.objects.find(e=>e.launch>t&&!e.thrower&&(!e.fromGroom||e.trade));
    const ahead=next?next.launch-t:Infinity,age=t-s.toss;
    const windup=ease((215-ahead)/100)*ease((ahead-45)/70);
    const raising=ease((120-ahead)/120),settling=1-ease((age-45)/275);
    const lift=Math.max(raising,settling);
    const side=next&&(next.trade?next.extra:next.x)<240?-1:1;
    const direction=raising>settling?side:s.throwSide||1;
    const swing=reduced?0:Math.sin(t*.004);
    oval(w/2,base+3*scale,(71-4*lift)*scale,10*scale,'#59382440');
    local(w/2,base-(reduced?0:4*lift-1.6*windup)*scale,scale*brideScale,0,()=>{
      ctx.translate(0,shoulderY);
      veil(.035*swing-(reduced?0:.055*lift*direction));
      bridalPortrait();
      const body=new Path2D(),shadows=new Path2D();
      for(const d of [-1,1]){
        const power=d===direction?lift:lift*.34;
        const bend=d===side?windup:windup*.2;
        ctx.save();ctx.scale(d,1);
        bridalArm(bridalPose(power+(1-lift)*swing*.045*d,bend),body,d,shadows);
        ctx.restore()
      }
      // Piel de la ilustración en ambos brazos. La luz del cuello se
      // incorpora gradualmente en una sola superficie, sin costura central.
      const tone=ctx.createRadialGradient(0,-30,20.2,0,-30,25.3);
      tone.addColorStop(0,'#d5967000');
      tone.addColorStop(.4,'#e1a47f58');
      tone.addColorStop(.92,'#edb293');
      tone.addColorStop(1,'#edb293');
      shape(body,tone,null);
      ctx.save();ctx.clip(body);
      ctx.translate(0,-1.15);shape(shadows,null,'#a7584045',1.8);
      ctx.restore();
      ctx.drawImage(images.vestido,-85,-4,170,118);
    })
  }
  function groom(x,y,k,lift,t,walking=false,mirror=false){
    oval(x,y,k*45,k*8,'#25392940');
    local(x,y,k,0,()=>{
      if(mirror)ctx.scale(-1,1);
      const run=walking?.73*Math.sin(t*.021):0;
      leg(-1,-run,true);leg(1,run,true);
      arm(-16,-87,-31,-63,-29,-45,'#213d65');
      arm(16,-87,33,-78-22*lift,45,-84-37*lift,'#213d65');
      path('M-25 -37L-21 -77L-25 -90L-10 -98L10 -98L25 -90L21 -73L24 -37L3 -41L0 -47L-5 -39Z','#233d66');
      path('M-12 -96H12L0 -62Z',white,ink,2);
      path('M-10 -94L0 -90L10 -94V-84L0 -87L-10 -84Z','#fa4271',ink,2);
      oval(14,-80,5,5,'#ff6690',ink,1.5);
      face(3,0,-95,61,83,.06*Math.sin(t*.007))
    })
  }
  function bottleHand(side,x,lift){
    return {x:x-side*45*.72*scale,y:337*sy-(84+37*lift)*.72*scale}
  }
  function trajectory(e,t,extra=false,cuervo=false,bottle=false){
    const f=clamp((t-e.launch)/e.duration,0,1);
    const target=extra?e.extra:e.x;
    const groomThrow=extra?!e.fromGroom:e.fromGroom;
    if(bottle&&groomThrow&&e.kind===6){
      const start=bottleHand(e.side,px(e.side<0?81:399),1);
      return {f,x:start.x+(px(target)-start.x)*(1-(1-f)**1.55),
        y:start.y+(568*sy-start.y)*f-4*f*(1-f)*sy*122}
    }
    if(cuervo&&(e.thrower||groomThrow)){
      const start=guests.origin(e);
      const rise=e.kind===10?166:groomThrow?119:101;
      return {f,x:start.x+(px(target)-start.x)*(1-(1-f)**1.55),
        y:start.y+(568*sy-start.y)*f-4*f*(1-f)*sy*rise}
    }
    // La posición de salida coincide con la palma en todos los formatos.
    const hand=(released.wx+5)*brideScale*scale/sx;
    const a=groomThrow?(e.side<0?107:373):240+(target<240?-hand:hand);
    const bend=groomThrow?0:(target<240?-1:1)*Math.min(49,Math.min(target-EDGE,480-EDGE-target)*.45);
    let at=a+(target-a)*(1-(1-f)**2)+bend*Math.sin(f*Math.PI);
    if(e.gust){
      // Sale al lado contrario y el viento lo empuja hacia la marca de caída.
      const bluff=clamp(target-e.wind*198,56,424);
      const drift=clamp((f-.26)/.67,0,1);
      at=a+(bluff-a)*Math.sin(Math.min(1,f/.31)*Math.PI/2)+(target-bluff)*drift*drift*(3-2*drift)
    }else if(e.bounce){
      const edge=target<240?31:449;
      at=f<.42?a+(edge-a)*f/.42:edge+(target-edge)*(f-.42)/.58
    }
    const y=groomThrow?258*sy:318*sy+((shoulderY+released.wy-5)*brideScale-(reduced?0:4))*scale;
    return {f,x:px(at),y:y+(568*sy-y)*f-4*f*(1-f)*sy*150};
  }
  function flying(s){
    for(const item of s.objects){
      if(item.launch>s.t)continue;
      if(item.extra!=null)flight(s,item,true);
      flight(s,item,false)
    }
  }
  function flight(s,item,extra){
    const {t:time,lives,character}=s;
    const bottle=character?.id==='vincent'&&!extra&&item.kind===6;
    const {x,y,f}=trajectory(item,time,extra,s.cuervo,bottle),a=extra?2:item.kind;
    const r=scale*(49+f*32),target=px(extra?item.extra:item.x),danger=a===4||a===5||!!item.thrower;
    const accent=danger?'#e11d48':extra?'#d88100':item.bounce?'#7355ee':item.gust?'#0084b3':'#fff';
    const reveal=item.gust?.36:item.bounce?.41:.10;
    if(f>reveal){
      ctx.save();ctx.globalAlpha=clamp((f-reveal)*5,0,.98);
      const rx=scale*(extra?28:Math.min(item.radius||49,22+28*f)),ry=scale*(5+f*4);
      if(!item.thrower)oval(target,sy*583,rx,ry,danger?'#fa2847a0':extra?'#ffe031ae':'#ffffff98',accent,scale*2.7);
      if(!danger&&a<3)oval(target,sy*583,7*scale,3.8*scale,extra?'#c37800':'#e3266e');
      if(item.thrower){
        const rx=item.radius*sx;
        oval(target,sy*712,rx,12*scale,'#ea14448c','#fbf3c9',scale*2);
        oval(target,sy*712,rx,12*scale,null,accent,scale*4);
        local(target,sy*738,scale,0,()=>{
          const cross='M-7 -7L7 7M-7 7L7 -7';
          path(cross,null,white,10);path(cross,null,accent,6)
        })
      }
      ctx.restore()
    }
    if(!reduced){
      for(let i=4;i>0;i--){
        const prev=trajectory(item,time-i*24,extra,s.cuervo,bottle);
        oval(prev.x,prev.y,Math.max(.15,r*.13-i),Math.max(.15,r*.13-i),danger?'#ff646aba':item.bounce?'#a57affca':extra?'#ffe330ef':'#ffffffbb')
      }
      if(s.cuervo&&a===6&&f>.32&&f<.98){
        // El código sale de la terminal de Patxi en pequeñas líneas.
        const code=trajectory(item,time-205,false,true);
        const dx=target<px(240)?1:-1;
        const at=clamp(code.x+dx*37*scale,35*scale,w-35*scale);
        label(f<.60?'sim();':'ramo++;',at,code.y-19*scale,16*scale,'#9bffb5',ink,3.8*scale)
      }
    }
    if(item.gust&&f<.76){
      local(x-24*scale*item.wind,y,scale,0,()=>{
        ctx.scale(item.wind,1);
        path('M-28 -10H-4M-42 0H-8M-31 10H-3',null,'#0096b8',6);
        path('M-28 -10H-4M-42 0H-8M-31 10H-3',null,white,3)
      })
    }
    if(item.bounce&&f<.58){
      const side=item.x<240?1:-1;
      local(px(side>0?16:464),sy*220,scale,0,()=>{
        ctx.scale(side,1);
        rect(-4,-38,12,76,6,'#8255fa',ink,2.7);
        path('M-1 -9L7 0L-1 9',null,white,3.6);
        if(f>.39)star(24,0,14)
      })
    }
    if(a===2){star(x+r*.42,y-r*.38,scale*11);star(x-r*.5,y+r*.25,scale*7)}
    if(danger)oval(x,y,r*.54,r*.54,'#ff96995c','#ed254a',scale*3);
    let spin=(reduced?0:Math.PI*2*f)-.32;
    if(a===6||a===10)spin=reduced?0:.22*Math.cos(Math.PI*f);
    if(a===9)spin=reduced?0:.14*Math.sin(Math.PI*2*f);
    if(a===8)spin=reduced?0:.42*Math.sin(Math.PI*2*f);
    const size=bottle?r*(.87+.34*ease(f/.24)):item.thrower||s.cuervo&&a===6?r*(.55+.45*ease(f/.22)):r;
    icon(a,x,y,size,(item.x<240?-1:1)*spin,character);
    if(danger&&f<.62){
      oval(x+r*.39,y-r*.34,11*scale,11*scale,'#ed254a',ink,2*scale);
      label('!',x+r*.39,y-r*.32,18*scale,white,null)
    }
    if(item.extra!=null&&f<.79){
      const value=extra?'500':!item.trade?'100':item.kind===7?'5 s':lives<3?'+1 vida':'A tope';
      label(value,clamp(x,39*scale,w-39*scale),y+r*.55,20*scale,extra?'#ffed50':white,ink,4*scale,'center',80*scale)
    }
  }
  function weather(s){
    if(!s.stage)return;
    const theme=s.stage;
    const mood=ctx.createLinearGradient(0,-sky,0,h-sky);
    mood.addColorStop(0,['','#007fcb50','#fe789082','#442685b8'][theme]);
    mood.addColorStop(.58,['','#c3fff823','#ffb33c26','#6351c530'][theme]);
    mood.addColorStop(1,['','#007e770b','#ff680020','#542d9265'][theme]);
    ctx.fillStyle=mood;ctx.fillRect(0,-sky,w,h);
    if(reduced)return;
    if(theme===1){
      for(let j=0;j<12;j++){
        const at=(s.t*.00025+j*.084)%1;
        const x=at*(w+128)-64,y=sy*(186+(j*147)%587+11*Math.sin(j+at*21));
        local(x,y,scale,at*16+j,()=>oval(0,0,4,8,j%2?'#fff5b392':'#ffb4c3a8'))
      }
    }
    if(theme===3){
      for(let j=0;j<3;j++){
        local(w*(.17+.33*j),0,1,Math.sin(s.t*.0014+j*3)*.36,()=>{
          ctx.fillStyle=['#86f8ff30','#ffeca236','#ff80ac32'][j];
          ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-.12*w,h);ctx.lineTo(.12*w,h);ctx.fill()
        })
      }
      for(let j=0;j<10;j++)star((j*193+28)%w,sy*(134+j*7),scale*(3+2*Math.sin(j+s.t/350)))
    }
  }
  function banner(s){
    const b=s.banner;
    if(!b||s.t<b.at||s.t>b.at+b.life)return;
    const time=s.t-b.at;
    const k=clamp(time/110,0,1),pop=reduced?1:.9+.1*k+.055*Math.sin(Math.PI*k);
    const fade=clamp((b.life-time)/180,0,1);
    local(w/2,sy*389,Math.min(scale*1.03,w/386)*pop,reduced?0:-.037,()=>{
      ctx.globalAlpha=fade;
      const wide=b.text.length>18,half=wide?151:126;
      for(const d of [-1,1]){
        local(half*d,0,1,0,()=>{ctx.scale(d,1);path('M-16 -14H30L19 3L30 21H-16Z','#d72159',ink,3)})
      }
      rect(-half,-24,half*2,48,13,b.celebrate?'#ffda26':ink,ink,3);
      rect(-half+4,-20,half*2-8,40,9,null,b.celebrate?'#fff080':'#fffaf042',2);
      label(b.text,0,1,wide?24:28,b.celebrate?ink:white,null,0,'center',half*2-18);
      if(b.celebrate){star(-half-2,-18,14);star(half,16,12)}
    })
  }
  function dizzy(s){
    if(s.reverse<=s.t)return;
    const remaining=s.reverse-s.t;
    const x=clamp(px(s.x),53*scale,w-53*scale),y=sy*707-213*scale;
    local(x,y,scale,0,()=>{
      rect(-47,-17,94,34,17,'#e9275e',ink,3);
      path('M-34 -8L-26 0L-34 8M-26 0H-15M34 -8L26 0L34 8M26 0H15',null,'#fff6b8',3.3);
      label(Math.ceil(remaining/1000),0,1,24,white,null);
      if(!reduced)for(let j=0;j<5;j++){
        const a=s.t/275+j*2.2;
        oval(47*Math.cos(a),53+Math.sin(a)*13,3+(j%3),3+(j%3),'#fff4c9e6','#d78c14',1.5)
      }
    })
  }
  function heart(x,y,size,on){
    local(x,y,size/32,0,()=>{
      path('M0 13C-6 8 -17 1 -15 -8Q-12 -18 0 -10Q11 -18 15 -8C18 1 7 9 0 13Z',on?'#fb285a':'#c3c6d6',ink,2.6);
      if(on)oval(-8,-6,3,2,white)
    })
  }
  const endTitles={sun:'¡Insolación!',heel:'¡Vaya tropiezo!',beer:'¡Qué mareo!',wave:'¡Avalancha de ramos!',fatigue:'Muerta de cansancio',overload:'¡Exceso de código!',dance:'¡Perreo de la muerte!'};
  function caption(s,ending){
    if(s?.character?.voices===false||ending&&s.character?.id==='vincent')return null;
    if(ending)return ending<1200?'Mmm… a ver…':ending<3200?'A ver…':ending<3900?'Es… estoy bien':'Estoy bien, estoy bien';
    return s?.quoteUntil>s?.t?s.quote:null
  }
  function hudLayout(){
    const buttons=controls.getBoundingClientRect();
    const left=w<590?13:Math.max(20,w*.035),top=Math.max(12,buttons.top);
    // Siempre una sola fila de corazones y puntos, incluso en teléfonos de 320 px.
    const u=Math.min(clamp(Math.min(h/760,w/430),.75,1.22),(buttons.left-left-9)/277);
    const afterScore=left+277*u+12,beforeButtons=buttons.left-12;
    const inline=beforeButtons-afterScore>=(h<480?164:210);
    const rowHeight=Math.max(45*u,buttons.height);
    const font=clamp(Math.min(w/21,h/40),16,26);
    const below=top+rowHeight+9;
    const bottom=inline?top+rowHeight:below+font*2+32*u+8;
    return {left,top,u,afterScore,beforeButtons,inline,rowHeight,font,below,bottom}
  }
  function hud(s,ending){
    const {left,top,u,afterScore,beforeButtons,inline,rowHeight,font,below}=layout;
    local(left,top+1,u,0,()=>{
      rect(0,0,130,45,24,white);
      for(let j=0;j<3;j++){
        const pulse=!ending&&!reduced&&s.restored!=null&&j===s.lives-1&&s.t-s.restored<480?
          Math.sin(Math.PI*(s.t-s.restored)/480):0;
        heart(26+j*39,24,33+7*pulse,s.lives>j)
      }
      rect(141,0,136,45,24,white);
      star(163,22,13);
      label(s.score.toLocaleString('es-ES',{useGrouping:'always'}),263,24,26,ink,null,0,'right',85)
    });
    const msg=caption(s,ending);
    if(msg){
      const start=inline?afterScore:12,end=inline?beforeButtons:w-12;
      const y=inline?top+rowHeight/2:below+font;
      const portrait=ending||s.stun>s.t?1:s.reverse>s.t?2:0;
      bubble(msg,portrait,start,end,y,font,s.character?.id==='vincent')
    }
    if(ending||s.transformLeft)return;
    const active=[['shield',7,'Inmune'],['double',3,'Doble'],['reverse',4,'Al revés'],['stun',5,'Tropiezo']].filter(([key])=>s[key]>s.t);
    const combo=s.combo>1?'Racha '+s.combo+'  ×'+multiplier(s.combo):'';
    if(!combo&&!active.length)return;
    // En vertical los avisos comparten fila para dejar libre el vuelo de los ramos.
    const compact=!inline&&combo&&active.length>2;
    const slot=key=>compact&&key!=='reverse'?72:140;
    const needed=active.reduce((width,[key])=>width+slot(key),combo?131:0);
    const z=inline?u:Math.min(u,(w-left*2)/needed);
    // Guillermo no tiene bocadillos. La racha puede ir bajo los corazones
    // para dejar libre el vuelo de la ola de SeisDedos y de los cuervos.
    let x=left,y=inline?top+69*u:below+(s.cuervo?0:font*2)+16*z+5;
    if(combo){
      label(combo,x,y,23*z,'#ffdf31',ink,4*z,'left',120*z);
      if(inline)y+=34*z;else x+=131*z
    }
    for(const [key,k,name] of active){
      icon(k,x+14*z,y,32*z);
      const timer=Math.ceil((s[key]-s.t)/1000)+' s';
      label(slot(key)===72?timer:name+' '+timer,x+34*z,y,20*z,white,ink,4*z,'left',(slot(key)-42)*z);
      if(inline)y+=34*z;else x+=slot(key)*z
    }
  }
  function bubble(msg,portrait,start,end,y,font,footballer){
    // La miniatura indica que habla el jugador, aunque el bocadillo esté sobre Isabel.
    ctx.font=font+'px Lilita, sans-serif';
    const measure=text=>ctx.measureText(text).width;
    const available=end-start-3.1*font;
    let lines=[msg];
    if(measure(msg)>available*1.1){
      const split=msg.lastIndexOf(' ',Math.ceil(msg.length*.6));
      if(split>0)lines=[msg.slice(0,split),msg.slice(split+1)]
    }
    const textWidth=Math.min(available,Math.ceil(Math.max(...lines.map(measure))));
    const width=textWidth+3.1*font,half=font*(lines.length===1?1:1.32);
    const x=clamp((w-width)/2,start,end-width);
    local(x,y,1,0,()=>{
      rect(font*.55,-half,width-font*.55,half*2,half,white,ink,font*.14);
      oval(font,0,font,font,'#ffda45',ink,font*.14);
      if(footballer)vincent.portrait(msg.startsWith('Premuda')?1:0,font,.82*font,1.67*font,-.08);
      else face(portrait,font,.82*font,1.27*font,1.68*font,-.08);
      lines.forEach((text,i)=>label(text,2.4*font+textWidth/2,(i-(lines.length-1)/2)*font*1.06+1,font,ink,null,0,'center',textWidth))
    })
  }
  function effects(s){
    for(const e of s.effects){
      let f=(s.t-e.at)/e.life;
      if(f<0||f>=1)continue;
      ctx.save();ctx.globalAlpha=clamp((1-f)*2,0,1);
      const x=px(e.x),y=sy*523;
      if(e.text){
        const inset=(e.perfect||e.burp?84:70)*scale;
        const tx=clamp(x,inset,w-inset),ty=y-(s.cuervo?34+24*f:48+65*f)*scale;
        if(e.perfect)label(e.triple?'¡Triple!':'¡Perfecto!',tx,ty-25*scale,21*scale,white,ink,4*scale);
        label(e.text,tx,ty,(e.burp?36:30)*scale,e.bad?'#ff7394':'#ffdf35',ink,5*scale,'center',inset*1.9)
      }
      if(e.drop!==undefined)icon(e.drop,x,y+f*f*237*sy,68*scale,f*2.4,s.character);
      if(e.confetti&&!reduced){
        for(let i=0;i<(e.big?34:16);i++){
          const a=2.4*i;
          local(x+Math.sin(a)*f*(e.big?197:102)*scale,y+scale*(Math.cos(a)*f*90-140*f+190*f*f),scale,a+6*f,
            ()=>rect(-3,-6,6,12,2,['#ff3979','#ffed4c','#fff','#169eff'][i%4],null))
        }
      }
      ctx.restore()
    }
  }
  function sun(ending){
    const f=clamp(ending/1200,0,1);
    ctx.fillStyle='rgba(255,176,33,'+f*.23+')';ctx.fillRect(0,-sky,w,h);
    local(w*.75,sy*169,scale*f,Math.sin(ending*.003)*.12,()=>{
      for(let i=0;i<12;i++){
        ctx.rotate(Math.PI/6);path('M-9 -70L0 -99L10 -70Z','#ffe23d','#f17d19',3)
      }
      oval(0,0,62,62,'#ffdf31','#ef7715',5);
      path('M-53 -22L-4 -18L5 -18L53 -22Q45 21 19 6L0 -11Q-36 33 -53 -22Z',ink);
      path('M-23 27Q0 48 22 21',null,ink,6)
    });
    if(!reduced)for(let i=0;i<5;i++){
      const x=px(52+i*95)+Math.sin(ending*.01+i)*5;
      local(x,sy*535,scale,0,()=>path('M0 0Q-16 -28 0 -54T0 -110T0 -161',null,'#ffffff8c',5))
    }
  }
  function paint(s,ending=0){
    ctx.clearRect(0,0,w,h);
    if(!s||!images.lawn)return;
    ctx.save();ctx.translate(0,sky);
    if(ending&&s.ending==='dance'){
      vincent.finale(ending,px(s.x));
      ctx.restore();hud(s,ending);return
    }
    weather(s);
    const tired=ending>0&&s.ending==='fatigue';
    if(tired)maria.dusk(ending,w,h,sy,scale,sky);
    else if(ending>0&&!s.cuervo)sun(ending);
    if(s.cuervo)guests.paint(s);
    bride(s);
    if(s.cuervo&&ending){
      guillermo.crash(ending)
    }else if(tired){
      label(endTitles.fatigue,w/2,sy*399,44*scale,'#ffec6c',ink,7*scale,'center',Math.min(w-32,470*scale))
    }else if(ending>0){
      const dir=s.x<240?1:-1,target=clamp(px(s.x)+dir*199*scale,50*scale,w-50*scale);
      const amount=clamp((ending-930)/2050,0,1);
      const x=(dir===1?w+80:-80)*(1-amount)+target*amount;
      groom(x,617*sy,scale,.65,ending,amount<1);
      icon(7,x+39*scale,617*sy-111*scale,54*scale,.22);
      const finale=s.ending||'sun';
      if(finale!=='sun'){
        const object={beer:4,heel:5,wave:0}[finale];
        for(let i=0;i<5;i++){
          const a=(i*.23+ending/1950)%1;
          icon(object,px(45+97*i),sy*(465+245*a),scale*(34+i%3*7),reduced?0:a*5)
        }
      }
      label(endTitles[finale],w/2,sy*401,52*scale,'#ffdc2f',ink,8*scale,'center',Math.min(w-32,480*scale));
    }else{
      const ally=s.allies.find(e=>e.launch-800<=s.t&&e.launch+820>=s.t);
      if(ally&&!s.cuervo){
        const lift=clamp(1-Math.abs(s.t-ally.launch)/410,0,1);
        const x=px(ally.side<0?81:399)+ally.side*scale*Math.max(0,Math.abs(s.t-ally.launch)-485)*.48;
        const serving=s.character?.id==='vincent'&&ally.kind===6;
        groom(x,337*sy,scale*.72,lift,s.t,true,serving&&ally.side>0);
        if(serving&&s.t<ally.launch){
          const hand=bottleHand(ally.side,x,lift);
          const size=ease((s.t-ally.launch+500)/250);
          if(size>0)icon(6,hand.x,hand.y,43*scale*size,reduced?0:(ally.x<240?-.22:.22),s.character)
        }
      }
      if(s.transformLeft)guillermo.reveal(s);
      else{banner(s);flying(s);effects(s)}
    }
    actor(s,ending);
    if(!ending&&!s.transformLeft)dizzy(s);
    if(ending&&s.cuervo)guillermo.laptop(ending,px(s.x));
    ctx.restore();hud(s,ending);
  }
  function simulation(s,ending){
    return {skin:s.super&&!ending?'Super Cringermo':'Guillermo',transformation:s.transformLeft,
      ...guests.status(s),attacks:ending?[]:s.objects.filter(e=>e.thrower&&e.launch<=s.t).map(e=>e.thrower),
      crash:ending?'simulacion_boda.exe · RAM '+Math.min(100,Math.floor(ending/14))+' %':null}
  }
  return {ready,size,paint,pointer,px,caption,endTitles,simulation}
})();
