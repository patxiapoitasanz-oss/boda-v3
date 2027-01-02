'use strict';
// Coordenadas locales en torno a la cintura. El pelo queda detrás de las
// mangas y las manos siguen el giro de los antebrazos, también al caer.
globalThis.RamoMaria=({ctx,images,local,path,oval,star,shape,ink,white,clamp,ease,reduced})=>{
  const skin='#f8b184',shadow='#d97c5b',coral='#f73362',orange='#ff7e12';
  const mix=(a,b,f)=>a+(b-a)*f;

  function silk(x1,y1,x2,y2){
    const g=ctx.createLinearGradient(x1,y1,x2,y2);
    for(const [at,color] of [[0,'#e63049'],[.25,'#ff7712'],[.45,'#ff9b1b'],[.7,'#ff680e'],[1,'#da2643']]){
      g.addColorStop(at,color)
    }
    return g
  }
  function sandal(d,stride,sit,dir){
    const x=mix(13*d+stride*17,-dir*(46+9*d),sit);
    const y=-Math.max(0,stride*d)*12*(1-sit)-2;
    const leg=new Path2D();
    leg.moveTo(9*d,-39+sit*12);
    leg.lineTo(mix(12*d+stride*12,-dir*24+9*d,sit),-23-6*Math.abs(stride)-sit*2);
    leg.lineTo(x,y-6);
    shape(leg,null,ink,13);shape(leg,null,skin,8.5);
    local(x,y,1,.21*stride-.42*sit*dir,()=>{
      ctx.scale(sit>.65?-dir:d,1);
      path('M-6 -8Q-4 -5 5 -8L13 -5Q18 -4 15 1L-5 1Z',skin,ink,2);
      path('M-6 -1H16Q18 3 12 4H-4Z',orange,ink,1.8);
      path('M-5 -9L0 -9L1 -1H-5ZM6 -7L11 -6L11 -1H5Z','#ff6920',ink,1.5)
    })
  }
  function skirt(t,speed,step,sit,rest,dir){
    const drift=reduced?0:-speed*.23+.035*Math.sin(t*.006)+step*.06;
    local(0,-2,1,dir*rest*1.5,()=>{
      ctx.transform(1-.27*rest,0,drift*(1-rest),1-.26*sit+.25*rest,0,0);
      const outline=new Path2D('M-14 -1C-26 9 -20 21 -36 38Q-33 44 -24 43Q-16 51 -5 46Q4 51 15 46Q26 49 34 40C23 29 24 11 14 -1Z');
      shape(outline,silk(-23,0,30,7),ink,2.7);
      ctx.save();ctx.clip(outline);
      path('M-34 23L-6 34L19 12L37 19L22 18L-6 44L-34 34ZM-10 5L-1 16L13 5L17 7L-1 23L-14 10Z',coral,null);
      path('M-32 19L-5 30L15 14L-5 34ZM-5 48L19 27L34 32L18 31L3 48Z','#ff7e86',null);
      path('M-13 3Q-19 35 -26 45L-18 46ZM-3 2Q-8 31 -10 36L-5 48ZM9 6Q10 30 16 48L23 45Q14 31 9 6Z','#c928355e',null);
      path('M-11 5Q-11 29 -15 39L-10 33ZM3 5L7 35L4 43Z','#ffde587d',null);
      path('M-31 40Q-9 48 10 43T34 37',null,'#ff9666',1.5);
      ctx.restore()
    })
  }
  function bodice(){
    path('M-20 -33L-10 -38L-9 -48L9 -48L10 -38L20 -33Q23 -22 15 -2H-15Q-22 -20 -20 -33Z',skin,ink,2.3);
    path('M-9 -40L9 -41V-35Q-5 -30 -9 -34Z',shadow,null);
    path('M-20 -34L-13 -36L0 -11L13 -36L20 -34Q25 -22 14 1H-14Q-25 -22 -20 -34Z',silk(-20,5,21,0),ink,2.2);
    path('M-19 -25L-5 -13L-18 -18ZM21 -26L8 -14L18 -17ZM-15 -13L4 0H-7ZM15 -12L7 -1H12Z',coral,null);
    path('M-15 -3Q0 -6 15 -3L15 2Q0 0 -15 2Z','#fa861a',ink,2);
    path('M-10 -34Q-9 -28 0 -26Q9 -28 10 -34',null,'#813927',2.6);
    path('M-10 -34Q-9 -28 0 -26Q9 -28 10 -34',null,'#ffda45',1.45);
    // El colgante repite la silueta de la muela que lanza Patxi.
    path('M0 -26C-4 -29 -7 -25 -5 -21C-4 -19 -4 -15 -2 -15Q-1 -15 0 -20Q1 -15 2 -15C4 -15 4 -19 5 -21C7 -25 4 -29 0 -26Z',white,ink,1.6)
  }
  function sleeve(){
    path('M-4 -6Q0 -15 12 -14Q25 -15 27 -3L27 5Q24 15 12 14Q-5 13 -4 -6Z',silk(20,-14,8,16),ink,2.3);
    path('M-3 -2Q10 6 24 1Q13 11 -1 5ZM8 -12Q13 -6 23 -6Q13 -3 8 -12Z',coral,null);
    path('M1 -7Q7 -12 12 -10',null,'#ffc347',2);
    path('M23 -8Q20 -1 24 9',null,'#a93032',1.8)
  }
  function hand(){
    path('M-4 3Q-10 -2 -12 -7Q-12 -11 -9 -10L-6 -7L-8 -15Q-7 -19 -4 -16L-2 -10V-18Q0 -22 2 -18L3 -10L6 -16Q10 -17 9 -13L7 -7L11 -10Q15 -11 13 -7L8 1Q3 6 -4 3Z',skin,ink,2.1);
    path('M-5 -6Q-1 -5 -2 -2',null,shadow,1.3)
  }
  function arm(d,t,lift,lower,rest,dir){
    ctx.save();ctx.scale(d,1);
    const wave=reduced?0:Math.sin(.007*t+d);
    const under=dir===d;
    const upper=mix(mix(-.56+.07*wave-lift*.26,1.08,lower),under?1.18:.82,rest);
    const fore=mix(mix(-1.39-.08*wave-lift*.14,1.8,lower),under?4.65:2.55,rest);
    const ex=17+33*Math.cos(upper),ey=-30+33*Math.sin(upper);
    const wx=ex+37*Math.cos(fore),wy=ey+37*Math.sin(fore);
    const p=new Path2D();
    p.moveTo(17,-30);p.lineTo(ex,ey);p.lineTo(wx,wy);
    shape(p,null,ink,13);shape(p,null,skin,8.6);
    local(wx,wy,.88,fore+Math.PI/2,hand);
    local(17,-30,1,upper,sleeve);
    ctx.restore()
  }
  function hair(t,speed){
    const trail=reduced?0:Math.sin(t*.005)*.03-speed*.23;
    local(0,-64,1,trail,()=>{
      path('M-35 -5C-40 11 -32 23 -39 46Q-30 41 -29 30Q-30 46 -20 54Q-12 44 -9 36L12 36Q21 48 29 44Q25 37 29 24Q35 41 41 38C33 14 38 11 34 -5Z','#392626','#201628',2);
      path('M-33 6Q-28 25 -34 39M-26 18Q-28 35 -21 44M31 11Q28 22 35 33',null,'#925839',2.1)
    })
  }
  function cushion(x,y,k,dir,amount){
    local(x+dir*67*k,y-10*k,k*amount,-dir*.06,()=>{
      path('M-54 -12Q-60 -25 -44 -18Q-9 -27 43 -19Q60 -27 51 -9Q57 -3 50 4Q58 14 43 10Q-1 16 -45 10Q-59 16 -53 3Q-62 -2 -54 -12Z','#f4eaff',ink,2.4);
      path('M-54 1Q-20 8 54 -4Q50 2 50 6Q14 15 -47 8Z','#aa92eb',null);
      path('M-53 -4Q-9 5 51 -8',null,'#8e6adb',1.8);
      oval(43*dir,-9,4,3,white)
    })
  }
  function actor(s,ending,x,y,k,width){
    const t=s.t+ending,speed=ending?0:s.speed||0,dir=s.x>240?-1:1;
    const trip=s.stun>s.t&&!ending,dizzy=s.reverse>s.t&&!ending;
    const stride=Math.sin((s.walk||0)*.032)*Math.min(1,Math.abs(speed)*1.8);
    const jump=!ending&&s.joy>0?Math.sin(s.joy*Math.PI/380):0;
    const time=reduced&&ending?2300:ending;
    const sit=ease((time-450)/780),rest=ease((time-940)/730);
    const lower=ending?ease((time-70)/700):trip?.83:s.hurt>0?.29:0;
    const edge=ease((76-Math.min(x,width-x)/k)/36);
    const lean=ending?dir*(.18*sit+.91*rest+.27*edge*(1-lower)):
      mix(trip?.26:dizzy&&!reduced?.14*Math.sin(t*.012):speed*.115,.30*dir,edge);
    const breathe=reduced?0:Math.sin(t*.005)*1.25;
    const lift=(Math.abs(stride)*4-breathe)*(1-sit);
    // El último gesto se dirige hacia el centro para no perder la cabeza
    // fuera del escenario cuando falla un ramo en un extremo.
    if(ending){
      const inset=k*(42+47*ease((time-280)/700));
      x=clamp(x,inset,width-inset)
    }
    oval(x+dir*rest*17*k,y+7*k,k*(46+rest*54),k*10,'#26344848');
    if(s.shield>s.t&&!ending){
      oval(x,y-82*k,89*k,111*k,'#95fff948','#12aac7',k*4);
      oval(x-48*k,y-159*k,10*k,6*k,white)
    }
    if(time>785)cushion(x,y,k,dir,ease((time-785)/525));
    local(x,y-jump*14*k,k,0,()=>{
      sandal(-1,-stride,sit,dir);sandal(1,stride,sit,dir);
      ctx.translate(0,-57-lift+31*sit);
      local(0,0,1,lean,()=>hair(t,speed));
      skirt(t,speed,stride,sit,rest,dir);
      local(0,0,1,lean,()=>{
        for(const d of [-1,1])arm(d,t,jump,lower,rest,dir);
        bodice();
        const face=ending>480||trip||s.hurt>380?2:s.joy>0?1:0;
        const tilt=ending?dir*(.28*lower+.03*Math.sin(time*.006)):reduced?0:Math.sin(t*.005)*.04-speed*.065;
        const img=images['maria-gestos'],size=img.height;
        local(0,-38,1,tilt,()=>{
          ctx.drawImage(img,face*size,0,size,size,-48,-78,92,92);
          // El destello nace en la comisura de la sonrisa y sigue la cabeza.
          if(face===1&&jump>0&&!reduced){
            local(8+5*(1-s.joy/380),-20-4*(1-s.joy/380),jump,.28,()=>{
              path('M0 -7L1.6 -1.7L6.5 0L1.6 1.5L0 7L-1.6 1.5L-6.5 0L-1.6 -1.7Z','#fff','#fdbd17',1.25)
            })
          }
        });
        if(trip||dizzy){
          for(let j=0;j<3;j++){
            const a=j*2.094+(reduced?0:t*.01);
            star(Math.sin(a)*44,-117+8*Math.cos(a),7)
          }
        }
      });
    });
    if(!ending)return;
    // Un último parpadeo de la batería vacía antes de cerrar los ojos.
    const a=clamp((time-30)/200,0,1)*(1-ease((time-2100)/500));
    if(a>0){
      local(x+dir*45*k*rest,y-k*(206-65*rest),k,0,()=>{
        ctx.globalAlpha=a;
        path('M-23 -9Q-23 -13 -18 -13H17Q21 -13 21 -9V-5H25V5H21V9Q21 13 17 13H-18Q-23 13 -23 9Z',white,ink,3);
        ctx.fillStyle='#ff315d';ctx.fillRect(-18,-8,Math.max(3,25-24*lower),16)
      })
    }
    if(rest>.7){
      for(let j=0;j<3;j++){
        const f=reduced?(j+1)*.23:((time-1380)/1620+j/3)%1;
        const at=x+dir*(75+29*f)*k;
        local(at,y-(91+f*72)*k,k,0,()=>{
          ctx.globalAlpha=Math.sin(f*Math.PI)*rest;
          star(0,0,4+4*f)
        })
      }
    }
  }
  function dusk(ending,w,h,sy,k,sky){
    const fade=reduced?1:ease(ending/1350);
    ctx.save();ctx.globalAlpha=fade;
    const tint=ctx.createLinearGradient(0,-sky,0,h-sky);
    tint.addColorStop(0,'#1c2265e6');tint.addColorStop(.56,'#54327982');tint.addColorStop(1,'#1d57775e');
    ctx.fillStyle=tint;ctx.fillRect(0,-sky,w,h);
    for(let i=0;i<19;i++){
      const x=(i*.381966+.07)%1*w,y=sy*(86+(i*i*31+37*i)%242);
      if(Math.abs(x-w/2)<82*k&&y>110*sy)continue;
      if(Math.hypot(x-w/2-Math.min(w*.31,172*k),y-175*sy)<66*k)continue;
      const size=reduced?5:5+1.6*Math.sin(i+ending/420);
      star(x,y,k*size)
    }
    local(w/2+Math.min(w*.31,172*k),175*sy,k,-.21,()=>{
      path('M16 -46C-2 -21 10 14 47 15A49 49 0 1 1 16 -46Z','#ffe266',ink,3);
      path('M-32 -19Q-20 -37 2 -40',null,'#fff6b8',5);
      star(35,-25,12);star(18,-7,6)
    });
    ctx.restore()
  }
  return {actor,dusk}
};
