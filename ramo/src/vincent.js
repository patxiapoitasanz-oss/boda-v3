'use strict';
// Todas las posiciones del jugador parten de las botas. Los pies mantienen el
// contacto con la pista mientras las rodillas y las caderas siguen el baile.
globalThis.RamoVincent=({ctx,images,local,path,shape,oval,rect,label,arm,star,ink,white,clamp,ease,reduced,view})=>{
  const red='#ee1736',dark='#131324',skin='#ffaf78',gold='#ffda25',pink='#ff397e',aqua='#70ffff';
  const mix=(a,b,u)=>a+(b-a)*u;
  const tau=Math.PI*2;
  function portrait(cell,x,y,h,angle){
    local(x,y,h/90,angle,()=>{
      ctx.drawImage(images['vincent-gestos'],320*cell,0,320,360,-40,-89,80,90)
    })
  }
  function kit(){
    const jersey=new Path2D('M-25 2L-24 -30L-33 -25L-41 -45Q-34 -57 -11 -61H11Q34 -57 41 -45L33 -25L24 -30L25 2Q0 7 -25 2Z');
    shape(jersey,dark,ink,3);
    ctx.save();ctx.clip(jersey);
    path('M-5 -58H5L6 7H-6ZM-26 -63L-16 -57L-14 8H-24ZM26 -63L16 -57L14 8H24Z','#fff');
    for(const d of [-1,1]){
      local(0,0,1,0,()=>{
        ctx.scale(d,1);
        path('M28 -56L29 -39L35 -28L44 -49Z','#28293c',null);
        path('M22 -34L34 -28L36 -33L25 -39Z',white,null)
      })
    }
    path('M-26 -16Q-14 -1 25 -12V7H-26Z','#33356832',null);
    path('M-24 0Q0 5 24 0',null,'#b3bde4',1.5);
    ctx.restore();
    // Escudo albinegro, franja con el lema y dorsal de la portada.
    path('M-5 -48L0 -53L5 -48L0 -42Z',gold,ink,1);
    path('M-4 -48Q0 -53 4 -48Z','#34acfa',null);
    path('M-2 -48V-45M1 -48V-44M3 -48V-46',null,'#db1c31',1.3);
    rect(-22.5,-42,45,19,2,'#090a17',null);
    label('PERREO',0,-36.6,9.3,'#fff',null,0,'center',40);
    label('DE LA MUERTE',0,-28.3,7.8,'#fff',null,0,'center',42);
    label('69',0,-11.2,21.5,'#df0a26',white,3,'center',33)
  }
  function shorts(){
    path('M-23 -4H23L30 18Q21 23 5 21L0 14L-5 21Q-19 23 -30 18Z',dark,ink,2.4);
    for(const d of [-1,1])local(0,0,1,0,()=>{
      ctx.scale(d,1);
      path('M21 0L27 17Q21 20 9 19',null,white,2.2);
      path('M20 6L8 9L17 11L13 14L24 15Z','#353954',null)
    })
  }
  function boot(d,x,y,angle){
    local(x,y,1,angle,()=>{
      ctx.scale(d,1);
      for(const n of [-5,3,14])rect(n,-2,3.8,5,1,white,ink,1.35);
      path('M-8 -10Q-9 -15 -3 -12Q4 -9 6 -14L13 -8Q23 -7 20 -1Q13 2 -7 0Z',red,ink,2.5);
      path('M-5 -4Q5 -2 14 -5L18 -2Q8 0 -6 -1Z','#a90838',null);
      path('M-4 -8L2 -6L11 -10M5 -12L8 -8M8 -12L11 -8',null,white,1.6)
    })
  }
  function leg(d,hx,hy,kx,ky,x,y,tilt){
    const joint=new Path2D();
    joint.moveTo(hx,hy+12);joint.lineTo(kx,ky);joint.lineTo(x,y-8);
    shape(joint,null,ink,16);shape(joint,null,skin,11.3);
    const len=Math.hypot(y-8-ky,x-kx);
    local(kx,ky,1,-Math.atan2(x-kx,y-8-ky),()=>{
      rect(-6,-1.5,12,len+5,3,'#fff',ink,2);
      path('M-5 2H5M-5 5H5',null,dark,1.5);
      path('M-3.5 8V'+(len+1),null,'#d4dcf0',2.2)
    });
    boot(d,x,y,tilt)
  }
  function figure({run=0,tilt=0,head=0,cheer=0,trip=0,pose=0,hip=0,bend=0,swing=0,raise=0,fall=0}){
    const pelvis=-47-9*pose+bend-3*Math.abs(run);
    for(const d of [-1,1]){
      const phase=d*run;
      const footX=d*(15+phase*18+pose*12);
      const footY=-Math.max(0,phase)*13;
      const kneeX=mix(hip+d*13,footX,.55)+d*(3+bend*.58)+hip*.2;
      leg(d,hip+11*d,pelvis,kneeX,(pelvis+footY)/2+1,footX,footY,phase*.24+d*bend*.009)
    }
    local(hip,pelvis,1,0,()=>{
      shorts();
      local(0,0,1,tilt,()=>{
        for(const d of [-1,1]){
          const high=clamp(raise+d*swing*.56,0,1);
          // Cuando baja la mano, el codo sigue el movimiento hasta la cadera.
          // En el suelo los dos brazos terminan a los lados, fuera del pantalón.
          const arc=Math.sin(high*Math.PI);
          const elbowX=d*mix(mix(43,45+7*arc,pose),45,fall);
          const elbowY=mix(mix(-53,-29-34*high,pose),-36,fall);
          const wristX=d*mix(mix(49,44+32*arc,pose),48,fall);
          const wristY=mix(-99-cheer+trip*48,-2-96*high,pose)+swing*5*d;
          arm(d*20,-47,elbowX,elbowY,wristX,mix(wristY,-10,fall))
        }
        kit();
        portrait(head,0,-51,87,-tilt*.58+swing*.095)
      })
    })
  }
  function actor(s,x){
    const {scale:k,sy}=view(),t=s.t,y=707*sy;
    const run=reduced?0:Math.sin(s.walk*.032)*Math.min(1,Math.abs(s.speed)*1.8);
    const trip=s.stun>t;
    const leap=reduced?0:Math.sin(s.joy*Math.PI/380);
    const offBalance=!reduced&&s.reverse>t?.14*Math.sin(t*.012):0;
    oval(x,y+5*k,(49-9*leap)*k,k*9,'#24365c59');
    if(s.shield>t){
      oval(x,y-86*k,84*k,112*k,'#95fff948','#12aac7',k*4);
      oval(x-47*k,y-159*k,11*k,6*k,'#fff')
    }
    const singing=t<1273;
    const tilt=trip?.26:offBalance+s.speed*.095+(reduced?0:.026*Math.sin(t*.006));
    local(x,y-15*leap*k,k,0,()=>{
      figure({run,tilt,head:trip||s.hurt>0?2:singing||s.joy>0?1:0,trip:trip?1:0,
        cheer:leap*6+(reduced?0:Math.sin(t*.009)*3),bend:trip?8:reduced?0:1.6+Math.sin(t*.006)*1.6})
    });
    if(!reduced&&(trip||offBalance)){
      for(let i=0;i<3;i++)star(x+Math.sin(t*.008+i*tau/3)*40*k,y-190*k+8*k*Math.cos(t*.008+i*tau/3),8*k)
    }
  }
  function discoBall(t,x,y,k){
    local(x,y,k,0,()=>{
      path('M0 -43V-255',null,'#d7dcff',3.3);
      rect(-9,-54,18,15,4,'#a1a7ef',ink,3);
      const globe=new Path2D();globe.arc(0,0,46,0,tau);
      const g=ctx.createRadialGradient(-17,-18,3,7,9,59);
      g.addColorStop(0,'#fff');g.addColorStop(.38,'#adfbff');g.addColorStop(.68,'#7571e6');g.addColorStop(.88,'#482281');g.addColorStop(1,'#ffb3ff');
      shape(globe,g,ink,5);
      ctx.save();ctx.clip(globe);
      ctx.rotate(-.16);
      // Facetas sobre la esfera. La longitud aparente se reduce en los polos.
      for(let j=0;j<12;j++){
        const a=(j-6)*Math.PI/12,b=a+Math.PI/12;
        const y0=46*Math.sin(a),y1=46*Math.sin(b);
        const r0=46*Math.cos(a),r1=46*Math.cos(b);
        for(let i=0;i<13;i++){
          const u=(-6.5+i+(t/280)%1)*Math.PI/12,v=u+Math.PI/12;
          const tile=new Path2D();
          tile.moveTo(Math.sin(u)*r0,y0);tile.lineTo(Math.sin(v)*r0,y0);
          tile.lineTo(Math.sin(v)*r1,y1);tile.lineTo(Math.sin(u)*r1,y1);tile.closePath();
          const flash=Math.sin(i*7.32+j*5.31+t*.005);
          const light=flash>.82?'#ffffffb4':flash<-.48?'#35157852':i%4?'#5e8bfb37':'#ff79ef7a';
          shape(tile,light,'#2719669e',1)
        }
      }
      ctx.restore();
      shape(globe,null,'#edecff',2.4);
      star(-30,-31,10+Math.cos(t*.006)*2);
      star(35,21,6+Math.sin(t*.006)*2)
    })
  }
  function speaker(x,y,z,side,pulse){
    local(x,y,z,side*.046,()=>{
      rect(-38,-137,76,137,9,'#17102c',ink,4);
      rect(-34,-134,68,124,7,'#342467','#8673d6',2);
      rect(-30,-130,60,116,7,'#0d0a25',null);
      for(const [cy,r] of [[-105,17],[-53,26]]){
        oval(0,cy,r,r,'#241958',side<0?'#64eeff':'#fe45ab',2);
        oval(0,cy,r*.79,r*.79,'#15102d','#754bc6',1.8);
        const rr=r*(.33+.13*pulse);
        oval(0,cy,rr,rr,side>0?'#ff3e8d':'#00bfd6','#eab8ff',1.8);
        oval(-rr*.23,cy-rr*.3,rr*.39,rr*.23,'#ffffffaa')
      }
      for(let i=0;i<5;i++)rect(i*10-23,-24,7,3,1,i<2+3*pulse?gold:'#54487d',null)
    })
  }
  function arena(t,pulse){
    const {w,h,sy,sky,scale:k}=view(),cx=w/2;
    const floor=462*sy;
    const tint=ctx.createLinearGradient(0,-sky,0,h-sky);
    tint.addColorStop(0,'#140c40');tint.addColorStop(.42,'#551982');
    tint.addColorStop(.66,'#e82892');tint.addColorStop(1,'#250d5f');
    ctx.fillStyle=tint;ctx.fillRect(0,-sky,w,h);
    // Luces abiertas, sin destellos a pantalla completa.
    for(const d of [-1,1]){
      for(let i=0;i<3;i++){
        const a=ctx.createLinearGradient(0,0,0,floor);
        a.addColorStop(0,i===0?'#ff79fd18':'#00f6ff05');
        a.addColorStop(1,i===0?'#ff49c97d':'#5bf6ff96');
        const x=cx+d*(120+i*105)*k,bx=x-d*(160+98*i+125*Math.sin(t*.0024+i))*k;
        ctx.beginPath();ctx.moveTo(x-3*k,floor);ctx.lineTo(bx-102*k,-sky);
        ctx.lineTo(bx+102*k,-sky);ctx.lineTo(x+3*k,floor);ctx.fillStyle=a;ctx.fill()
      }
    }
    const offset=Math.min(w*.5-48*k,240*k);
    for(let i=-Math.ceil(w/k/27);i<=Math.ceil(w/k/27);i++){
      const n=2+Math.floor((1+Math.sin(i*1.1+t*.006))*(2.5+pulse*2));
      for(let j=0;j<n;j++)rect(cx+(i*19-7)*k,floor-(9+j*10)*k,14*k,7*k,1.3*k,
        j>6?'#ffdc6b99':j>3?'#fe60b0ab':'#aa98ff99',null)
    }
    // Baldosas en perspectiva. La retícula converge detrás del bailarín.
    ctx.fillStyle='#130b38';ctx.fillRect(0,floor,w,h-sky-floor);
    const colors=['#212383','#333daa','#702089','#bd277d','#4933ab','#175993'];
    const rise=[0,17,40,74,126,207,338,520];
    for(let row=0;row<rise.length-1;row++){
      const y0=floor+rise[row]*sy,y1=floor+rise[row+1]*sy;
      const dx0=(34+.29*rise[row])*k,dx1=(34+.29*rise[row+1])*k;
      for(let n=-Math.ceil(cx/dx0);n<Math.ceil(cx/dx0);n++){
        const p=new Path2D();
        p.moveTo(cx+n*dx0,y0);p.lineTo(cx+(n+1)*dx0,y0);
        p.lineTo(cx+(n+1)*dx1,y1);p.lineTo(cx+n*dx1,y1);p.closePath();
        const index=Math.abs(n*5+row*2+Math.floor(t/605))%colors.length;
        shape(p,colors[index],'#210c52',2.5*k)
      }
    }
    path('M0 '+floor+'H'+w,null,'#ffdcff',3*k);
    for(const d of [-1,1])speaker(cx+d*offset,596*sy,k,d,pulse);
    const halo=ctx.createRadialGradient(cx,618*sy,0,cx,618*sy,219*k);
    halo.addColorStop(0,'#ffa6ec78');halo.addColorStop(1,'#ffcefc00');
    ctx.fillStyle=halo;ctx.fillRect(cx-220*k,390*sy,440*k,413*sy);
    discoBall(t,cx,137*sy,k);
    for(let i=0;i<46;i++){
      const x=((.216+i*.618033+.012*Math.sin(i+t*.004))%1)*w;
      const y=(((i*.27+t*(.00014+(i%4)*.000027))%1)*730+35)*sy;
      if(Math.abs(x-cx)<k*120&&y>195*sy)continue;
      if(i%6===0)star(x,y,(5+2*Math.cos(i+t*.005))*k);
      else local(x,y,k,i+t*.003,()=>{
        rect(-2,-5,4,10,1,[aqua,pink,gold,'#a5a9ff','#fff'][i%5],null)
      })
    }
  }
  function title(time){
    const {w,sy,scale:k}=view();
    const ended=time>=3650;
    const zoom=reduced?1:ended?.86+.14*ease((time-3650)/160):1;
    local(w/2,249*sy,zoom*k,-.045,()=>{
      if(!ended){
        const heart=(x,y,s)=>local(x,y,s,0,()=>{
          path('M0 10Q-18 -1 -10 -10Q-5 -14 0 -7Q7 -14 11 -9Q17 -2 0 10Z',pink,ink,2.4);
          oval(-6,-6,2.2,1.4,white)
        });
        label('LA MAFIA',0,-16,45,gold,ink,8);
        label('DEL AMOR',0,25,48,white,ink,9);
        heart(-135,5,1.48);heart(135,5,1.48)
      }else{
        label('¡PERREO',0,-21,56,gold,ink,10);
        label('DE LA MUERTE!',0,30,51,white,ink,10,'center',380);
        star(-138,-17,13);star(140,-16,11)
      }
    })
  }
  function finale(time,startX){
    const {w,sy,scale}=view();
    const t=reduced?0:time;
    const enter=reduced?1:ease(time/590);
    const fall=reduced?Number(time>=4050):ease((time-3650)/610);
    // El silencio corto de la toma llega en 2,6 s. Se agacha, vuelve
    // a levantarse y cae con la última sílaba, antes de los resultados.
    const dip=reduced?0:ease((time-2320)/255)*(1-ease((time-2680)/245));
    const groove=tau*(t/633+.075*Math.sin(t*.0033));
    const beat=reduced?.42:(1+Math.cos(groove*2))*.5;
    const sway=reduced?0:Math.sin(groove)*(1-fall);
    const pulse=beat*(1-fall);
    ctx.save();ctx.globalAlpha=reduced?1:ease(time/280);arena(t,pulse);title(time);ctx.restore();
    const z=scale*(1+.79*enter);
    const cx=mix(startX,w/2,enter);
    const bounce=reduced?0:Math.sin(Math.PI*clamp((time-4260)/300,0,1))*8;
    const floor=706*sy;
    const x=cx-87*fall*z,y=floor-(46*fall+bounce)*z;
    oval(cx,floor+5*z,(53+46*fall)*z,10*z,'#110e368a');
    const low=ease((t-1370)/410)*(1-ease((t-2610)/360));
    const twist=(1-fall)*(mix(.09,-.23,low)*sway-.21*dip);
    const raise=.72-.56*low+.14*ease((t-2870)/390);
    local(x,y,z,fall*1.56,()=>{
      figure({hip:sway*(12+4*low),pose:enter,head:time>3650?2:time<840||dip>.45?0:1,tilt:twist,
        bend:(1-fall)*(2+10*pulse+9*dip),swing:sway,raise,fall})
    });
    if(time>=4260){
      const f=reduced?1:clamp((time-4260)/500,0,1);
      for(let i=0;i<5;i++){
        const a=i*tau/5+t*.003;
        star(cx+(56+29*Math.cos(a))*z,y-(33+8*Math.sin(a)+8*f)*z,z*(3.7+.8*Math.cos(a)))
      }
    }
  }
  return {actor,portrait,finale}
};
RamoVincent.phrases={
  0:'Para algunos es chane',
  2:'Vicent is for ever',
  4:"Preocupao' por na'",
  6:'Ahora todo el mundo quiere ser Vicent',
  10:'Milano è per sempre'
};
RamoVincent.phase=time=>time>=4260?'en el suelo':time>=3650?'caída':time>=590?'perreo':'entrada';
