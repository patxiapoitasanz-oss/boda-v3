'use strict';
globalThis.RamoArt=(()=>{
  const canvas=document.getElementById('field'), ctx=canvas.getContext('2d',{alpha:true});
  const ink='#121338',white='#fffcf2',skin='#ffb378';
  const {clamp,EDGE,multiplier}=RamoRules;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const images={};
  const ready=Promise.all(['icons','actores','lawn','vestido'].map(async name=>{
    const i=new Image();i.src='assets/'+name+'.webp'+(name==='vestido'?'?v=5':'');await i.decode();images[name]=i
  }));
  const controls=document.querySelector('.tools'),garden=document.getElementById('garden');
  let w,h,scale,sx,sy,dpr,layout,sky;
  function size(){
    w=canvas.clientWidth;h=canvas.clientHeight;dpr=Math.min(devicePixelRatio||1,2);
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    layout=hudLayout();
    // El vuelo y el tocado dejan libre el primer 17 % del escenario. Si falta
    // sitio, prolongamos el cielo sin alterar los tiempos ni el control horizontal.
    sky=clamp(Math.ceil((layout.bottom-.17*h)/.83),0,h*.35);
    garden.style.setProperty('--sky',sky+'px');
    sx=Math.min(w/480,h/510);sy=(h-sky)/800;scale=Math.min(w/443,sy);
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
  function bride(s){
    const t=s.t, lift=Math.max(0,1-Math.abs(t-s.toss)/320),d=s.throwSide||1;
    const base=318*sy;
    oval(w/2,base+3*scale,70*scale,11*scale,'#59382440');
    local(w/2,base-lift*9*scale,scale*.86,lift*.055*d,()=>{
      // Velo, brazos articulados y hombros descubiertos.
      local(-24,-178,1,reduced?0:.045*Math.sin(t*.004)-.09*lift,()=>{
        path('M7 0C-34 2 -23 73 -83 98Q-86 115 -63 113Q-60 133 -37 125Q-24 146 6 129L53 120Q97 125 82 96C62 57 70 14 43 2Z','#f4faffec','#29365e',2.4);
        path('M0 9Q-14 77 -75 102Q-57 105 -46 96L-55 114Q-29 113 -20 83L-25 113Q-4 86 0 9Z','#bac9f57a',null);
        path('M-80 100Q-77 112 -59 107Q-56 126 -35 118Q-23 134 0 122',null,'#fff',3.3);
      });
      for(const side of [-1,1]){
        const endX=side*(55+lift*9)+lift*10*d;
        arm(side*22,-105,side*46,-92-lift*33,endX,-121-lift*37)
      }
      path('M-10 -141Q-6 -121 -17 -117Q-26 -117 -28 -105L-14 -91L14 -91L28 -105Q26 -117 17 -117Q6 -121 10 -141Z',skin,ink,2);
      face(4,0,-82,77,105,.022*Math.sin(t*.005)-lift*.065*d);
      ctx.drawImage(images.vestido,-82,-113,164,119);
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
  function trajectory(e,t,extra=false){
    const f=clamp((t-e.launch)/e.duration,0,1);
    const target=extra?e.extra:e.x;
    const groomThrow=extra?!e.fromGroom:e.fromGroom;
    const a=groomThrow?(e.side<0?107:373):240+(target<240?-49:49);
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
    const y=sy*(groomThrow?258:202);
    return {f,x:px(at),y:y+(568*sy-y)*f-4*f*(1-f)*sy*150};
  }
  function flying(s){
    for(const item of s.objects){
      if(item.launch>s.t)continue;
      if(item.extra!=null)flight(s.t,item,true);
      flight(s.t,item,false)
    }
  }
  function flight(time,item,extra,lives){
    const {x,y,f}=trajectory(item,time,extra),a=extra?2:item.kind;
    const r=scale*(49+f*32),target=px(extra?item.extra:item.x),danger=a===4||a===5;
    const accent=danger?'#e11d48':extra?'#d88100':item.bounce?'#7355ee':item.gust?'#0084b3':'#fff';
    const reveal=item.gust?.36:item.bounce?.41:.10;
    if(f>reveal){
      ctx.save();ctx.globalAlpha=clamp((f-reveal)*5,0,.98);
      const rx=scale*(extra?28:Math.min(item.radius||49,22+28*f)),ry=scale*(5+f*4);
      oval(target,sy*583,rx,ry,danger?'#fa2847a0':extra?'#ffe031ae':'#ffffff98',accent,scale*2.7);
      if(!danger&&a<3)oval(target,sy*583,7*scale,3.8*scale,extra?'#c37800':'#e3266e');
      ctx.restore()
    }
    if(!reduced){
      for(let i=4;i>0;i--){
        const prev=trajectory(item,time-i*24,extra);
        oval(prev.x,prev.y,Math.max(.15,r*.13-i),Math.max(.15,r*.13-i),danger?'#ff646aba':item.bounce?'#a57affca':extra?'#ffe330ef':'#ffffffbb')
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
    icon(a,x,y,r,(item.x<240?-1:1)*((reduced?0:Math.PI*2*f)-.32));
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
  const endTitles={sun:'¡Insolación!',heel:'¡Vaya tropiezo!',beer:'¡Qué mareo!',wave:'¡Avalancha de ramos!'};
  function caption(s,ending){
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
      for(let j=0;j<3;j++)heart(26+j*39,24,33,s.lives>j);
      rect(141,0,136,45,24,white);
      star(163,22,13);
      label(s.score.toLocaleString('es-ES',{useGrouping:'always'}),263,24,26,ink,null,0,'right',85)
    });
    const msg=caption(s,ending);
    if(msg){
      const start=inline?afterScore:12,end=inline?beforeButtons:w-12;
      const y=inline?top+rowHeight/2:below+font;
      const portrait=ending||s.stun>s.t?1:s.reverse>s.t?2:0;
      bubble(msg,portrait,start,end,y,font)
    }
    if(ending)return;
    const active=[['shield',7,'Inmune'],['double',3,'Doble'],['reverse',4,'Al revés'],['stun',5,'Tropiezo']].filter(([key])=>s[key]>s.t);
    const combo=s.combo>1?'Racha '+s.combo+'  ×'+multiplier(s.combo):'';
    if(!combo&&!active.length)return;
    // En vertical los avisos comparten fila para dejar libre el vuelo de los ramos.
    const compact=!inline&&combo&&active.length>2;
    const slot=key=>compact&&key!=='reverse'?72:140;
    const needed=active.reduce((width,[key])=>width+slot(key),combo?131:0);
    const z=inline?u:Math.min(u,(w-left*2)/needed);
    let x=left,y=inline?top+69*u:below+font*2+16*z+5;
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
  function bubble(msg,portrait,start,end,y,font){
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
      face(portrait,font,.82*font,1.27*font,1.68*font,-.08);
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
        const tx=clamp(x,inset,w-inset),ty=y-(48+65*f)*scale;
        if(e.perfect)label(e.triple?'¡Triple!':'¡Perfecto!',tx,ty-25*scale,21*scale,white,ink,4*scale);
        label(e.text,tx,ty,(e.burp?36:30)*scale,e.bad?'#ff7394':'#ffdf35',ink,5*scale,'center',inset*1.9)
      }
      if(e.drop!==undefined)icon(e.drop,x,y+f*f*237*sy,68*scale,f*2.4);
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
    weather(s);
    if(ending>0)sun(ending);
    bride(s);
    if(ending>0){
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
      if(ally){
        const lift=clamp(1-Math.abs(s.t-ally.launch)/410,0,1);
        const x=px(ally.side<0?81:399)+ally.side*scale*Math.max(0,Math.abs(s.t-ally.launch)-485)*.48;
        groom(x,337*sy,scale*.72,lift,s.t,true)
      }
      banner(s);flying(s);effects(s)
    }
    actor(s,ending);if(!ending)dizzy(s);ctx.restore();hud(s,ending);
  }
  return {ready,size,paint,pointer,px,caption,endTitles}
})();
