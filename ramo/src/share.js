'use strict';
globalThis.RamoShare=(()=>{
  const url='https://patxiapoitasanz-oss.github.io/boda-v3/ramo/';
  const points=x=>x.toLocaleString('es-ES',{useGrouping:'always'});
  const bouquets=n=>n+(n===1?' ramo':' ramos');
  const perfects=n=>n+(n===1?' perfecto':' perfectos');
  const resources={};
  async function load(name){
    if(!resources[name]){
      const img=new Image();
      img.src=ramoAsset({bride:'bride.webp?v=8',jugar:'jugar.png'}[name]||name+'.webp');
      await img.decode();resources[name]=img
    }
    return resources[name]
  }
  async function card(name,s){
    const [bg,bride,player,logo,qr,icons]=await Promise.all(['lawn','bride',s.character.cover,'title','jugar','icons'].map(load));
    await document.fonts.ready;
    const c=document.createElement('canvas'),g=c.getContext('2d');
    c.width=1080;c.height=1350;
    const navy='#121338',pink='#ee2459',butter='#fff9e9',gold='#ffda35';
    g.textBaseline='middle';g.lineJoin='round';g.textAlign='center';g.imageSmoothingQuality='high';
    function box(x,y,w,h,r,fill,line=8){
      g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=fill;g.fill();
      if(line){g.strokeStyle=navy;g.lineWidth=line;g.stroke()}
    }
    function txt(text,x,y,font,color=navy,max=985,stroke=0){
      g.font=font+'px Lilita, sans-serif';
      if(stroke){g.strokeStyle=navy;g.lineWidth=stroke;g.strokeText(text,x,y,max)}
      g.fillStyle=color;g.fillText(text,x,y,max)
    }
    function draw(image,cx,base,width,angle=0){
      g.save();g.translate(cx,base);g.rotate(angle);
      const h=image.height*width/image.width;
      g.drawImage(image,-width/2,-h,width,h);g.restore()
    }
    g.drawImage(bg,(1080-1350*bg.width/bg.height)/2,0,1350*bg.width/bg.height,1350);
    for(let i=0;i<24;i++){
      g.save();g.translate(540,480);g.rotate(i*Math.PI/12);g.fillStyle='#fff3c82c';g.beginPath();g.moveTo(0,0);
      g.lineTo(-45,-850);g.lineTo(45,-850);g.fill();g.restore()
    }
    for(let j=0;j<45;j++){
      g.save();g.translate(18+Math.pow(j+11,3)%1040,52+(j*313)%925);g.rotate(j*1.4);
      g.fillStyle=[butter,gold,'#ff497d','#03bce5'][j%4];g.fillRect(-6,-12,12,24);g.restore()
    }
    draw(logo,543,326,555,-.035);
    box(75,369,930,435,60,navy);
    box(75,350,930,435,60,butter);
    txt(name,540,435,79,navy,839);
    txt(points(s.score),540,572,190,gold,710,17);
    txt('PUNTOS',540,698,54,pink,420);
    box(222,745,636,93,40,navy);
    txt(bouquets(s.caught)+'   ·   Racha '+s.maxCombo+'   ·   '+perfects(s.perfects),540,795,39,butter,590);
    draw(bride,206,1253,337,-.045);
    if(s.character.id==='maria')draw(player,882,1251,360,.05);
    else draw(player,869,1251,389,.05);
    g.save();g.translate(95,348);g.rotate(-.43);g.drawImage(icons,612,0,306,306,-96,-96,192,192);g.restore();
    g.save();g.translate(967,349);g.rotate(.39);g.drawImage(icons,0,0,306,306,-91,-91,182,182);g.restore();
    txt('¿Me superas?',540,909,57,butter,355,11);
    box(397,960,286,286,29,navy);
    box(397,952,286,286,29,'#fff');
    g.imageSmoothingEnabled=false;g.drawImage(qr,404,960,270,270);
    box(-18,1270,1116,110,24,navy,0);
    txt('ISABEL  &  PATXI     ·     15 MAY 2027',540,1313,40,butter);
    const blob=await new Promise((ok,fail)=>c.toBlob(file=>file?ok(file):fail(Error('Tarjeta no disponible')),'image/png'));
    const filename='a-por-el-ramo-'+s.score+'.png';
    const file=typeof File==='function'?new File([blob],filename,{type:blob.type}):null;
    const href=URL.createObjectURL(blob);
    const text='¡He conseguido '+points(s.score)+' puntos en ¡A por el ramo! 💐 ¿Me superas? '+url;
    const canShare=!!(file&&navigator.share&&navigator.canShare?.({files:[file]}));
    return {href,filename,canShare,whatsapp:'https://wa.me/?text='+encodeURIComponent(text),
      share:()=>navigator.share({files:[file],title:'¡A por el ramo!',text}),
      close:()=>URL.revokeObjectURL(href)}
  }
  return {card,bouquets,perfects}
})();
