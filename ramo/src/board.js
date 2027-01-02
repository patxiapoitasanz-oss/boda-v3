'use strict';
globalThis.RamoBoard=(()=>{
  const conf=window.RAMO_CONFIG;
  const practiceOnly=location.protocol==='file:'||!!conf.practiceOnly;
  const local=!practiceOnly&&!conf.scoreUrl&&!conf.supabaseUrl;
  const api=practiceOnly?'':conf.scoreUrl?conf.scoreUrl+'/rpc/':conf.supabaseUrl?conf.supabaseUrl+'/rest/v1/rpc/':'/rpc/';
  const fallback=new Map();
  function get(k){
    try{return localStorage.getItem('ramo.v1.'+k)??fallback.get(k)}
    catch{return fallback.get(k)}
  }
  function put(k,v){
    fallback.set(k,v);
    try{localStorage.setItem('ramo.v1.'+k,v)}catch{}
  }
  function id(){
    const a=crypto.getRandomValues(new Uint8Array(16));a[6]=(a[6]&15)|64;a[8]=(a[8]&63)|128;
    return Array.from(a,(v,i)=>([4,6,8,10].includes(i)?'-':'')+v.toString(16).padStart(2,'0')).join('')
  }
  function key(name){
    const tag='id.'+name.trim().normalize('NFC').toLowerCase();
    let value=get(tag);if(!value){value=id();put(tag,value)}return value;
  }
  function practice(name,score,character){
    const who=key(name);
    let rows=[];
    try{rows=JSON.parse(get('practice5')||'[]');if(!Array.isArray(rows))rows=[]}catch{}
    if(score!==undefined){
      let row=rows.find(r=>r.id===who);
      // Igual que en el marcador compartido, un empate conserva la primera marca.
      if(!row)rows.push({name,id:who,score,character});
      else if(score>row.score)Object.assign(row,{name,score,character});
      rows.sort((a,b)=>b.score-a.score);put('practice5',JSON.stringify(rows))
    }
    rows=rows.map((r,i)=>({name:r.name,score:r.score,character:r.character,pos:i+1,me:r.id===who}));
    const mine=rows.find(r=>r.me);
    return {list:rows.slice(0,5),mine,ahead:mine?rows[mine.pos-2]:null,total:rows.length,offline:true};
  }
  async function rpc(method,params,limit=4500){
    if(!api)throw Error('offline');
    const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),limit);
    const headers={'Content-Type':conf.scoreUrl?'text/plain;charset=UTF-8':'application/json'};
    if(!conf.scoreUrl&&conf.supabaseUrl)headers.apikey=conf.supabaseKey;
    try{
      const response=await fetch(api+'ramo_'+method,{method:'POST',headers,body:JSON.stringify(params),signal:ctrl.signal,credentials:'omit'});
      if(!response.ok)throw Error('no disponible');
      return await response.json()
    }finally{clearTimeout(timer)}
  }
  async function begin(name,character){
    put('alias',name);
    try{
      const session=await rpc('inicio',{jugador:key(name),apodo:name,personaje:character},3000);
      if(!Number.isSafeInteger(session.seed)||session.version!=null&&session.version!==RamoRules.VERSION)throw Error('versión');
      // Un marcador clásico no sabe reproducir los turnos adicionales.
      if(character==='guillermo'&&!session.cuervo)return {offline:true,classic:true,seed:session.seed};
      return session
    }
    catch{return {offline:true,seed:1+crypto.getRandomValues(new Uint32Array(1))[0]%2147483646}}
  }
  async function submit(name,session,state){
    if(session.offline)return practice(name,state.score,state.character.id);
    const params={jugador:key(name),turno:session.ticket,ruta:state.history};
    const board=await rpc(state.cuervo?'fin_cuervo':'fin',params);
    if(board.score!==state.score)throw Error('datos');
    return board
  }
  async function board(name){
    if(!api)return practice(name);
    try{return await rpc('tabla',{jugador:name?key(name):null})}
    catch{return {...practice(name),unavailable:true}}
  }
  return {get,put,begin,submit,board,practice,local,practiceOnly,
    manage:(clave,accion='listar',fila=null)=>rpc('gestion',{clave,accion,fila})};
})();
