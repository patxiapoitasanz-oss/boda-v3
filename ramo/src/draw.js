'use strict';
globalThis.RamoArt=(()=>{
  const canvas=document.getElementById('field'), ctx=canvas.getContext('2d',{alpha:true});
  const ink='#121338',white='#fffcf2',skin='#ffb378';
  const {clamp,EDGE,multiplier}=RamoRules;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const images={};
  const ready=Promise.all(['icons','actores','lawn','vestido'].map(async name=>{
    const i=new Image();i.src='assets/'+name+'.webp';await i.decode();images[name]=i
  }));
  let w,h,scale,sx,sy,dpr;
  function size(){
    w=canvas.clientWidth;h=canvas.clientHeight;dpr=Math.min(devicePixelRatio||1,2);
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    sx=Math.min(w/480,h/510);sy=h/800;scale=Math.min(w/443,sy);
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.lineJoin='round';ctx.lineCap='round';
    ctx.imageSmoothingQuality='high';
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
  function icon(k,x,y,side,angle=0){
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
    const t=s.t+ending, moving=s.speed||0, trip=s.stun>s.t;
    const run=Math.sin((s.walk||0)*.032)*Math.min(1,Math.abs(moving)*1.8);
    const fall=clamp((ending-1200)/900,0,1), dir=s.x>240?-1:1;
    const a=fall*1.36*dir+(trip?.44:0)+(ending>0?.13*Math.sin(ending*.008):0);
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
  function bride(s){
    const t=s.t, lift=Math.max(0,1-Math.abs(t-s.toss)/320),d=s.throwSide||1;
    const base=318*sy;
    oval(w/2,base+3*scale,70*scale,11*scale,'#59382440');
    local(w/2,base-lift*9*scale,scale*.86,lift*.055*d,()=>{
      // Velo al viento, por detrás de los brazos. El corpiño tapa la unión de las mangas.
      local(-24,-178,1,reduced?0:.045*Math.sin(t*.004)-.09*lift,()=>{
        path('M7 0C-34 2 -23 73 -83 98Q-86 115 -63 113Q-60 133 -37 125Q-24 146 6 129L53 120Q97 125 82 96C62 57 70 14 43 2Z','#f4faffec','#29365e',2.4);
        path('M0 9Q-14 77 -75 102Q-57 105 -46 96L-55 114Q-29 113 -20 83L-25 113Q-4 86 0 9Z','#bac9f57a',null);
        path('M-80 100Q-77 112 -59 107Q-56 126 -35 118Q-23 134 0 122',null,'#fff',3.3);
      });
      for(const side of [-1,1]){
        const endX=side*(55+lift*9)+lift*10*d;
        arm(side*22,-105,side*46,-92-lift*33,endX,-121-lift*37)
      }
      path('M-9 -139Q-7 -121 -17 -115L-12 -103L0 -100L12 -103L17 -115Q7 -121 9 -139Z','#ffba89',ink,1.8);
      face(4,0,-82,77,105,.022*Math.sin(t*.005)-lift*.065*d);
      ctx.drawImage(images.vestido,-82,-116,164,122);
      // Tocado de flores a juego con el lazo de la cintura.
      local(-25,-173,1,-.72,()=>{
        path('M-14 0Q-25 -9 -24 0Q-22 8 -14 5L13 5Q24 6 24 -3Q17 -7 12 -2Z','#81b962',ink,1.8);
        for(const j of [-1,1,0]){
          local(12*j,j?1:-2,j?.77:1,0,()=>{
            for(let i=0;i<5;i++){
              ctx.rotate(2*Math.PI/5);
              oval(0,5,4.6,5.1,j?'#fff5ed':'#ffb3c2','#944b63',.95)
            }
            oval(0,0,4.6,4.6,j?'#ffc565':'#f27797','#a7555b',.9);
            oval(-1,-1,1.6,1.6,white)
          })
        }
      });
    })
  }
  function groom(x,y,k,lift,t,walking=false){
    oval(x,y,k*45,k*8,'#25392940');
    local(x,y,k,0,()=>{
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
  function trajectory(e,t){
    const f=clamp((t-e.launch)/e.duration,0,1);
    const a=e.fromGroom?(e.side<0?107:373):240+(e.x<240?-49:49);
    const bend=e.fromGroom?0:(e.x<240?-1:1)*Math.min(49,Math.min(e.x-EDGE,480-EDGE-e.x)*.45);
    const x=px(a+(e.x-a)*(1-(1-f)**2)+bend*Math.sin(f*Math.PI));
    const y=sy*(e.fromGroom?258:202);
    return {f,x,y:y+(568*sy-y)*f-4*f*(1-f)*sy*150};
  }
  function flying(s){
    const time=s.t;
    for(const item of s.objects){
      if(item.launch>time)continue;
      const {x,y,f}=trajectory(item,time),a=item.kind;
      const r=scale*(51+f*32);
      const target=px(item.x),danger=a===4||a===5;
      if(f>.09){
        ctx.save();ctx.globalAlpha=Math.min(.94,(f-.09)*3);
        oval(target,sy*583,scale*(20+f*26),scale*(5+f*4),danger?'#fa2847a0':'#ffffff98',danger?'#bc1e45':'white',scale*2);
        ctx.restore()
      }
      if(!reduced){
        for(let i=4;i>0;i--){
          const prev=trajectory(item,time-i*24);
          oval(prev.x,prev.y,Math.max(.1,r*.13-i),Math.max(.1,r*.13-i),danger?'#ff646a99':'#ffffffa8')
        }
      }
      if(a===2){star(x+r*.42,y-r*.38,scale*11);star(x-r*.5,y+r*.25,scale*7)}
      if(danger)oval(x,y,r*.54,r*.54,'#ff96995c','#ed254a',scale*3);
      icon(a,x,y,r,(item.x<240?-1:1)*((reduced?0:Math.PI*2*f)-.32));
    }
  }
  function heart(x,y,size,on){
    local(x,y,size/32,0,()=>{
      path('M0 13C-6 8 -17 1 -15 -8Q-12 -18 0 -10Q11 -18 15 -8C18 1 7 9 0 13Z',on?'#fb285a':'#c3c6d6',ink,2.6);
      if(on)oval(-8,-6,3,2,white)
    })
  }
  function hud(s,ending){
    const u=clamp(Math.min(h/760,w/430),.75,1.22);
    const isNarrow=w<590;
    const top=Math.max(12,document.querySelector('nav').offsetTop);
    local(isNarrow?13:Math.max(20,w*.035),top+1,u,0,()=>{
      rect(0,0,130,45,24,white);
      for(let j=0;j<3;j++)heart(26+j*39,24,33,s.lives>j);
      const width=136;
      const wrap=isNarrow&&w-122<277*u;
      const y=wrap?55:0,x=wrap?0:141;
      rect(x,y,width,45,24,white);
      star(x+22,y+22,13);
      label(s.score.toLocaleString('es-ES',{useGrouping:'always'}),x+width-14,y+24,26,ink,null,0,'right',85);
      let line=y+57;
      if(ending)return;
      if(s.combo>1){label('Racha '+s.combo+'  ×'+multiplier(s.combo),2,line+12,23,'#ffdf31',ink,4,'left');line+=34}
      for(const [effect,k,name] of [['shield',7,'Inmune'],['double',3,'Doble'],['reverse',4,'Al revés'],['stun',5,'Tropiezo']]){
        if(s[effect]<=s.t)continue;
        icon(k,14,line+12,32);
        label(name+' '+Math.ceil((s[effect]-s.t)/1000)+' s',34,line+12,20,white,ink,4,'left');line+=34
      }
    })
  }
  function bubble(msg,y){
    if(!msg)return;
    const unit=clamp(scale,.7,1.45);
    ctx.font=21*unit+'px Lilita';
    const width=Math.min(w-20,ctx.measureText(msg).width+44*unit);
    local(w/2,y,1,0,()=>{
      rect(-width/2,-21*unit,width,42*unit,17*unit,white,ink,2.5*unit);
      path('M-8 '+(-20*unit)+' L2 '+(-31*unit)+' L10 '+(-20*unit),white,ink,2.5*unit);
      label(msg,0,unit,21*unit,ink,null,0,'center',width-18)
    })
  }
  function effects(s){
    for(const e of s.effects){
      let f=(s.t-e.at)/e.life;
      if(f<0||f>=1)continue;
      ctx.save();ctx.globalAlpha=clamp((1-f)*2,0,1);
      const x=px(e.x),y=sy*523;
      if(e.text)label(e.text,clamp(x,65*scale,w-65*scale),y-(40+68*f)*scale,30*scale,e.bad?'#ff7394':'#ffdf35',ink,5*scale);
      if(e.drop!==undefined)icon(e.drop,x,y+f*f*237*sy,68*scale,f*2.4);
      if(e.confetti&&!reduced){
        for(let i=0;i<16;i++){
          const a=2.4*i;
          local(x+Math.sin(a)*f*102*scale,y+scale*(Math.cos(a)*f*90-140*f+190*f*f),scale,a+6*f,
            ()=>rect(-3,-6,6,12,2,['#ff3979','#ffed4c','#fff','#169eff'][i%4],null))
        }
      }
      ctx.restore()
    }
  }
  function sun(ending){
    const f=clamp(ending/1200,0,1);
    ctx.fillStyle='rgba(255,176,33,'+f*.23+')';ctx.fillRect(0,0,w,h);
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
    if(ending>0)sun(ending);
    bride(s);
    if(ending>0){
      const dir=s.x<240?1:-1,target=clamp(px(s.x)+dir*199*scale,50*scale,w-50*scale);
      const amount=clamp((ending-930)/2050,0,1);
      const x=(dir===1?w+80:-80)*(1-amount)+target*amount;
      groom(x,617*sy,scale,.65,ending,amount<1);
      icon(7,x+39*scale,617*sy-111*scale,54*scale,.22);
      label('¡Insolación!',w/2,sy*401,55*scale,'#ffdc2f',ink,8*scale);
    }else{
      const ally=s.allies.find(e=>e.launch-800<=s.t&&e.launch+780>=s.t);
      if(ally){
        const lift=clamp(1-Math.abs(s.t-ally.launch)/410,0,1);
        let x=px(ally.side<0?81:399)+ally.side*scale*Math.max(0,Math.abs(s.t-ally.launch)-290)*.4;
        groom(x,337*sy,scale*.72,lift,s.t,true)
      }
      flying(s);effects(s)
    }
    actor(s,ending);hud(s,ending);
    if(ending)bubble(ending<1200?'Mmm… a ver…':ending<3200?'A ver…':ending<3900?'Es… estoy bien':'Estoy bien, estoy bien',Math.min(h-32,h*.94));
    else if(s.quoteUntil>s.t)bubble(s.quote,Math.min(h-32,h*.95));
  }
  return {ready,size,paint,pointer,px}
})();
