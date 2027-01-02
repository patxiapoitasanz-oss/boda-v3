'use strict';
// Mismo uniforme en ambos estados. La capa se abre por detrás de los hombros
// y los ojos se alinean con los cristales del retrato normal.
globalThis.RamoGuillermo=({ctx,images,local,path,shape,oval,rect,label,arm,star,ink,white,clamp,ease,reduced,view,crow})=>{
  const gold='#ffcb0e',purple='#532097',skin='#ffae74',cyan='#75fff3';
  const mix=(a,b,f)=>a+(b-a)*f;
  const phase=s=>s.transformLeft?1-s.transformLeft/RamoGuillermo.transformationMs:0;
  const accent=s=>s.transformLeft?ease(phase(s)*5)*ease((1-phase(s))*5):0;

  function leg(d,run){
    const shift=run*17,x=d*13+shift;
    const y=-Math.max(0,d*run)*14-3;
    const p=new Path2D();
    p.moveTo(d*12,-43);p.lineTo(d*14+shift*.62,-24-7*Math.abs(run));p.lineTo(x,y-6);
    shape(p,null,ink,15);shape(p,null,skin,10.5);
    local(x,y,1,run*.24,()=>{
      ctx.scale(d,1);
      path('M-5 -18H5V-6H-5Z',white,ink,1.9);
      path('M-4 -15H4',null,purple,2);
      path('M-7 -12Q-1 -8 6 -12L12 -7Q22 -6 20 2Q12 6 -7 4Z',purple,ink,2.4);
      path('M-5 -7L2 -5L8 -10L13 -6L8 -1H-5Z',gold,null);
      path('M-6 0H19Q18 4 -6 3Z',white,null);
      path('M6 -8L10 -5M8 -10L13 -7',null,white,1.3)
    })
  }
  function kit(){
    path('M-24 -55H24L29 -29L6 -28L0 -37L-6 -28L-29 -29Z',gold,ink,2.6);
    path('M-23 -51L-28 -31H-8M23 -51L28 -31H8',null,purple,3.8);
    path('M-23 -51L-27 -30H-8M23 -51L27 -30H8',null,white,1.45);
    path('M-13 -103L-25 -95Q-18 -81 -25 -67L-26 -49Q0 -43 26 -49L25 -67Q18 -81 25 -95L13 -103Z',gold);
    path('M-23 -53L-22 -72L-17 -59L-9 -57L-19 -54Q0 -50 21 -54L17 -64L22 -69L23 -51Q-4 -46 -23 -51Z','#e98a06',null);
    path('M-13 -99L0 -85L13 -99M-22 -94Q-17 -81 -22 -70M22 -94Q17 -81 22 -70',null,purple,3.8);
    path('M-13 -97L0 -83L13 -97',null,white,1.6);
    local(0,-75,1,-.09,()=>{
      ctx.transform(1,0,-.16,1,0,0);
      label('LAKERS',0,0,13,purple,white,2.3,'center',40)
    });
    label('00',0,-60,18,purple,white,2.4,'center',24)
  }
  function cape(t,speed,d,boost){
    const gust=reduced?0:Math.sin(t*.012);
    const length=67+25*Math.abs(speed)+7*gust+35*boost;
    local(0,-95,1,0,()=>{
      ctx.scale(d,1);
      const end=41+10*gust-14*boost;
      const p=new Path2D();
      p.moveTo(-16,-1);p.bezierCurveTo(34,-8,length*.68,32,length+13,end-20);
      p.quadraticCurveTo(length+7,end+2,length-7,end+5);
      p.lineTo(length+3,end+8);p.quadraticCurveTo(length-2,end+19,length-25,end+18);
      p.lineTo(length-20,end+26);p.quadraticCurveTo(41,85,-24,73);p.closePath();
      shape(p,'#452189',ink,3.8);
      ctx.save();ctx.clip(p);
      path(`M-12 0Q35 7 ${length+10} ${end-21}L${length+16} ${end-8}Q45 50 -12 0Z`,'#9b65ff',null);
      path(`M8 16Q38 58 ${length+10} ${end+10}Q63 38 8 16Z`,'#6f3be8',null);
      path(`M-9 13Q17 65 ${length-19} ${end+21}Q35 87 -10 73Z`,'#2c165b',null);
      shape(p,null,gold,9);shape(p,null,ink,4);ctx.restore()
    })
  }
  function actor(s,ending,x,y,k,w){
    const boost=accent(s),t=s.t+ending+(s.transformLeft?phase(s)*1250:0);
    const fall=ease((ending-880)/840),dir=x>w/2?-1:1;
    const trip=s.stun>s.t&&!ending;
    const speed=ending||s.transformLeft?0:s.speed;
    const run=Math.sin(s.walk*.032)*Math.min(1,Math.abs(speed)*1.8);
    const jump=!ending&&!reduced?14*Math.sin(Math.PI*s.joy/380):0;
    const hover=s.super&&!reduced&&!ending?4+3*Math.sin(t*.009):0;
    const sway=!ending&&!reduced&&s.reverse>s.t?.14*Math.sin(t*.012):0;
    const cloakDir=speed>.05?-1:speed<-.05?1:dir;
    const center=mix(x,w/2,boost);
    const ax=center+dir*fall*2*k;
    const z=k*(1+boost*.39);
    const angle=fall*dir*1.41+(trip?.29:0)+sway;
    oval(center+dir*fall*67*k,y+6*k,z*(47+43*fall),z*10,'#203d4254');
    if(s.shield>s.t&&!ending&&!s.transformLeft){
      oval(x,y-86*k,83*k,111*k,'#95fff948','#12aac7',k*4);
      oval(x-45*k,y-159*k,10*k,6*k,white)
    }
    const bob=reduced?0:Math.abs(run)*4+Math.sin(t*.005)*1.7;
    local(ax,y-(fall*29+jump+hover+7*boost)*k,z,angle,()=>{
      if(s.super)cape(t,speed,cloakDir,boost);
      leg(-1,-run);leg(1,run);
      local(0,-bob,1,speed*.08,()=>{
        for(const d of [-1,1]){
          const reach=jump*.33+(reduced?0:3*Math.sin(t*.008+d));
          arm(18*d,-88,44*d,-101,d*(50+boost*9),-146-reach+(trip||ending?43:0)+boost*14)
        }
        kit();
        // La pluma del Cuervo acompaña el uniforme incluso sin la capa.
        local(-23,-51,1,-.43,()=>{
          path('M0 0Q-10 -12 -3 -20L2 -26Q8 -17 5 -11L1 -8L4 -9L0 0Z','#273c74',ink,1.6);
          path('M0 1L0 -16',null,'#859fea',1.5)
        });
        const idx=ending>520?1:s.super?2:trip||s.hurt>0?1:0;
        const tilt=(reduced?0:Math.sin(t*.006)*.035)-speed*.08+fall*.07;
        local(0,-92,1,tilt,()=>{
          ctx.drawImage(images['guillermo-gestos'],idx*320,0,320,360,-40,-89,80,90);
          if(idx===2){
            for(const d of [-1,1])local(d*10.6,-44.8,1,.06*-d,()=>{
              ctx.shadowColor='#12bcff';ctx.shadowBlur=6;
              oval(0,0,4.1,1.5,'#ffffff')
            })
          }
        })
      })
    });
    if(!ending&&s.super&&!reduced)for(let i=0;i<5;i++){
      const f=(t/850+i*.2)%1;
      star(center+Math.sin(i*3.2+1.4)*(40+18*f)*z,y-(19+167*f)*z,(3+3*Math.sin(f*3.14))*z)
    }
  }
  function reveal(s){
    const {w,h,sky,scale,sy}=view();
    const p=phase(s),a=accent(s),z=scale*(reduced?1:.93+.07*a);
    ctx.save();ctx.globalAlpha=reduced?1:clamp(a*1.6,0,1);
    ctx.fillStyle='#19114395';ctx.fillRect(0,-sky,w,h);
    if(!reduced){
      local(w/2,577*sy,1,p*.31,()=>{
        for(let i=0;i<19;i++){
          ctx.rotate(Math.PI*2/19);
          const length=Math.hypot(w,h);
          path(`M0 0 L${-.07*length} ${-length} L${.07*length} ${-length}Z`,i%2?'#fff6992e':'#f9bfff2e',null)
        }
      });
      for(const d of [-1,1])local(w/2+d*97*z,561*sy,z*(.84+.16*a),0,()=>{
        ctx.scale(d,1);
        path('M17 -59L-7 -4L10 -6L-16 46L34 -19L14 -15L44 -59Z',gold,ink,3.8)
      })
    }
    local(w/2,365*sy,Math.min(w/439,z),reduced?0:-.041,()=>{
      path('M-159 -19L-205 -23L-185 6L-201 35L-128 24L138 34L207 39L190 8L205 -21L169 -14Z',purple,ink,4);
      rect(-178,-31,356,72,17,'#321967',ink,5);
      rect(-173,-27,346,63,12,null,'#9b69f6',2);
      rect(-132,-58,264,36,16,white,ink,4);
      label('Guillermo se transforma en',0,-39,21,ink,null,0,'center',244);
      label('¡Super Cringermo!',0,8,43,gold,ink,7,'center',331);
      star(-160,-24,14);star(170,30,15)
    });
    ctx.restore()
  }

  // La simulación se queda en un bucle. Los procesos llenan la RAM, las
  // ventanas se amontonan y, al final, un cuervo se queda con el portátil.
  function crash(ending){
    const {w,h,sky,scale,sy}=view();
    const pct=Math.min(100,Math.floor(ending/14));
    ctx.save();
    ctx.fillStyle='rgba(12,9,47,'+(.34+.42*ease(ending/1120))+')';
    ctx.fillRect(0,-sky,w,h);
    const lines=['boda();','for (;;)','vida++;','0x00','while (1)','RAM','sim();','{}','101','0 KB'];
    if(!reduced){
      const size=Math.max(12,17*scale);
      ctx.font='bold '+size+'px monospace';ctx.textAlign='center';
      for(let i=0;i<Math.ceil(w/(size*6));i++){
        for(let j=0;j<5;j++){
          const v=((ending*(.00031+.00006*(i%3))+i*.17+j*.2)%1);
          ctx.fillStyle=j%2?'#74ffbc53':'#8accff4f';
          ctx.fillText(lines[(i*3+j)%lines.length],(i+.5)*size*6,sy*(160+v*640))
        }
      }
    }
    local(w/2,345*sy,Math.min(w/442,scale),0,()=>{
      for(let n=0;n<3;n++)if(ending>300+n*250){
        const d=n%2?-1:1;
        local((n+1)*9*d,(n+1)*9,1,d*(n+1)*.025,()=>{
          rect(-173,-88,346,176,15,'#6039ad',ink,4);
          rect(-167,-82,334,164,9,null,'#b092f9',2)
        })
      }
      rect(-179,-97,358,191,16,ink,ink,4);
      rect(-179,-97,358,191,16,null,cyan,3);
      path('M-176 -59H176',null,'#b1adff8a',2);
      for(const [i,color] of ['#ff436c',gold,cyan].entries())oval(-157+17*i,-78,5,5,color);
      label('simulacion_boda.exe',28,-77,19,white,null);
      ctx.font='bold 18px monospace';ctx.fillStyle=cyan;
      ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.fillText('while (true) { boda(); }',0,-36,295);
      rect(-148,-16,216,16,7,'#363464',null);
      if(pct)rect(-148,-16,2.16*pct,16,7,pct>89?'#ff3867':gold,null);
      label('RAM '+pct+' %',115,-7,17,white,null,0,'center',80);
      label(pct<100?'Simulando la boda…':'¡Exceso de código!',0,31,34,pct<100?white:gold,null,0,'center',312);
      if(pct===100)label('Sin RAM y sin ramo',0,69,26,white,null)
    });
    ctx.restore()
  }
  function laptop(ending,x){
    const {w,sy,scale:k}=view();
    const dir=x>w/2?-1:1;
    const cx=clamp(x+dir*56*k,74*k,w-74*k);
    const p=ease((ending-1120)/690);
    if(!p)return;
    const y=701*sy-(1-p)*k*184;
    local(cx,y,k,reduced?0:(1-p)*.33,()=>{
      rect(-51,-55,102,57,6,'#a8b7ed',ink,3);
      rect(-46,-50,92,47,3,'#211943',ink,2);
      label('ERROR',0,-33,20,'#ff4979',null);
      label('RAM 0 KB',0,-14,13,white,null);
      path('M-51 -1H51L61 5L57 9H-57L-61 5Z','#bcc9fa',ink,2.8);
      path('M-8 3H8',null,ink,2.6)
    });
    const f=ease((ending-1700)/800);
    if(f>0)crow(cx+(1-f)*dir*145*k,y-(55+119*(1-f))*k,k*1.43,-dir,1-f,ending);
    if(p===1&&ending<2450)for(const d of [-1,1])star(cx+64*d*k,y-44*k,k*10)
  }
  return {actor,reveal,crash,laptop}
};
RamoGuillermo.transformationMs=1660;
