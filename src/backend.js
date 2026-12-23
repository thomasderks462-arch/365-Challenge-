// Drie manieren van opslaan met dezelfde functies: Supabase, Claude, of alleen dit toestel (proef).
const ls={get(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
export{ls};
const IMG=["image/jpeg","image/png","image/webp","video/mp4","video/webm"];

function supa({url,key}){
 url=url.trim().replace(/\/+$/,"");key=key.trim();
 const H={apikey:key,...(key.startsWith("ey")?{Authorization:"Bearer "+key}:{})};
 const rpc=async(f,b)=>{const r=await fetch(`${url}/rest/v1/rpc/${f}`,{method:"POST",headers:{...H,"Content-Type":"application/json"},body:JSON.stringify(b||{})});const t=await r.text(),j=t?JSON.parse(t):null;if(!r.ok)throw Object.assign(new Error(j?.message||"Verbinding mislukt"),{code:j?.code});return j};
 // De functie kan in Supabase Melding of melding heten; wat werkt onthouden we.
 let fnaam=null;
 const fn=async b=>{for(const n of fnaam?[fnaam]:["Melding","melding"]){try{const r=await fetch(`${url}/functions/v1/${n}`,{method:"POST",keepalive:true,headers:{...H,"Content-Type":"application/json"},body:JSON.stringify({id:me.id,secret:me.secret,...b})});if(r.ok){fnaam=n;return await r.json()}}catch{}}throw new Error("Meldingen staan nog niet klaar.")};
 let v2=false,v3=false,fv=0;
 // keuren: geeft de foutmelding van de server door
 const fk=async b=>{let r,j={};for(const n of fnaam?[fnaam]:["Melding","melding"]){try{r=await fetch(`${url}/functions/v1/${n}`,{method:"POST",headers:{...H,"Content-Type":"application/json"},body:JSON.stringify({id:me.id,secret:me.secret,...b})})}catch{throw new Error("Geen verbinding. Probeer het zo nog eens.")}if(r.status!==404){fnaam=n;break}}try{j=await r.json()}catch{}if(!r.ok)throw new Error(j.error||"De keuring is niet gelukt. Probeer het zo nog eens.");return j};
 let me=ls.get("me"),cb=()=>{},bad=()=>{};
 // Persoonlijke link: #CODE-naam. Het adres blijft zo staan, zodat de app op het beginscherm ook weet wie je bent.
 const hm=/^#([0-9A-F]{10})(?:-([a-z]+))?$/i.exec(location.hash),inv=hm?.[1].toUpperCase(),NM=window.CHALLENGE.names||[];
 let auto=me?null:NM.find(n=>n.toLowerCase()===hm?.[2]?.toLowerCase());
 const url4=n=>location.origin+location.pathname+"#"+me.room+"-"+n.toLowerCase(),mark=()=>{if(me?.name)history.replaceState(null,"",url4(me.name))};mark();
 const pull=async()=>{const room=me?.room||inv;if(!room)return cb({start:"2027-01-01",players:[]});try{const d=await rpc("get_room",{p_room:room});if(d){v2=d.v>=2;v3=d.v>=3}d?cb(d):bad("Deze challenge bestaat niet meer.")}catch{bad("Geen verbinding. Je ziet de laatste stand.")}};
 return{kind:"supabase",accept:[...IMG,"video/quicktime"],max:50,invite:inv,get uid(){return me?.id},get room(){return me?.room},get link(){const n=NM.find(x=>x!==me?.name);return me&&n&&url4(n)},
  sub(f,e){cb=f;bad=e;if(auto&&inv)this.join(auto,inv).catch(()=>{auto=null;pull()});else pull();setInterval(()=>document.hidden||pull(),2e4);document.addEventListener("visibilitychange",()=>document.hidden||pull())},
  async join(name,code){const room=code||await rpc("make_room");const r=await rpc("join_room",{p_room:room,p_name:name});me={...r,room,name};ls.set("me",me);mark();await pull()},
  async save(o){await rpc("save_me",{p_id:me.id,p_secret:me.secret,p_stage:o.stage??null,p_days:o.days??null});await pull()},
  // chat en meldingen
  chat:true,
  msgs:a=>rpc("get_msgs",{p_id:me.id,p_secret:me.secret,p_after:a}),
  async send(t){const n=await rpc("send_msg",{p_id:me.id,p_secret:me.secret,p_body:t});fn({msg:n}).catch(()=>{});return n},
  async sendFoto(f,t){const p=await this.upload(f),n=await rpc("send_foto",{p_id:me.id,p_secret:me.secret,p_img:p,p_body:t});fn({msg:n}).catch(()=>{});return n},
  get v2(){return v2},get ai(){return v3},
  keur:o=>fk({doe:"keur",...o}),
  async maat(voor,dag){await fk({doe:"maat",voor,dag});await pull()},get fv(){return fv},ververs:()=>pull(),
  klaar(d){if(v2)fn({doe:"klaar",dag:d}).catch(()=>{})},
  test:async()=>(await fn({doe:"test"})).sent,
  tijd:t=>rpc("tijd",{p_id:me.id,p_secret:me.secret,p_tijd:t??null}),
  async react(o,d,e){await rpc("react",{p_id:me.id,p_secret:me.secret,p_voor:o,p_dag:d,p_e:e});await pull()},
  pushKey:async()=>{const r=await fn({doe:"sleutel"});fv=r.v||1;return r.key},
  saveSub(s){const j=s.toJSON();return rpc("save_sub",{p_id:me.id,p_secret:me.secret,p_endpoint:j.endpoint,p_p256dh:j.keys.p256dh,p_auth:j.keys.auth})},
  dropSub:s=>rpc("drop_sub",{p_id:me.id,p_secret:me.secret,p_endpoint:s.endpoint}),
  async setStart(d){await rpc("set_start",{p_id:me.id,p_secret:me.secret,p_start:d});await pull()},
  async upload(f){const p=`${me.room}/${crypto.randomUUID()}.${{"image/jpeg":"jpg","image/png":"png","image/webp":"webp","video/mp4":"mp4","video/webm":"webm","video/quicktime":"mov"}[f.type]}`;
   const r=await fetch(`${url}/storage/v1/object/bewijs/${p}`,{method:"POST",headers:{...H,"Content-Type":f.type},body:f});if(!r.ok)throw new Error("Uploaden is niet gelukt.");return p},
  media:a=>/^[0-9A-F]{10}\/[\w-]+\.\w{3,4}$/.test(a||"")?`${url}/storage/v1/object/public/bewijs/${a}`:""}}

async function claude(){
 const C=window.claude,[db,user,as]=await Promise.all(["db","user","assets"].map(x=>C.use(x).catch(()=>null))),uid=user?await user.id():null;
 if(!db||!uid)return null;
 let has=false,S={start:"2027-01-01",players:[]};
 return{kind:"claude",accept:IMG,max:32,uid,noUpload:!as,
  sub(f,e){const bad=()=>e("De stand is niet bereikbaar. Open de app opnieuw.");
   db.doc("config/game").onSnapshot(s=>{const v=s.data()?.start;if(v){S={...S,start:v};S.ok&&f(S)}},bad);
   db.collection("players").onSnapshot(q=>{S={...S,ok:!q.metadata.fromCache,players:q.docs.map(x=>({...x.data(),id:x.id})).sort((a,b)=>(a.joined||0)-(b.joined||0))};has=S.players.some(p=>p.id===uid);if(S.ok)f(S)},bad)},
  async join(name){await this.w(()=>db.doc("players/"+uid).set({name,stage:0,joined:Date.now(),days:{}}))},
  async save(o){if(has)await this.w(()=>db.doc("players/"+uid).update(o))},
  async w(f){try{await f()}catch(e){throw new Error(e.code==="invalid_argument"?"Je mag hier nog niets opslaan. Vraag of je Bewerker mag worden via Delen.":"Opslaan is niet gelukt. Probeer het zo nog eens.")}},
  async setStart(d){await this.w(()=>db.doc("config/game").set({start:d}))},
  async upload(f){return(await as.upload(f)).id},
  media:a=>/^[\w-]{8,64}$/.test(a||"")?"/_blob/"+a:""}}

function local(){let S=ls.get("proef")||{start:"2027-01-01",players:[]},cb;const put=()=>{ls.set("proef",S);cb(structuredClone(S))};
 return{kind:"proef",accept:IMG,max:0,uid:"ik",noUpload:true,sub(f){cb=f;f(structuredClone(S))},
  async join(name){S.players=[{id:"ik",name,stage:0,days:{}}];put()},
  async save(o){const p=S.players[0];if(o.name)p.name=o.name;if(o.stage!=null)p.stage=o.stage;Object.assign(p.days,o.days);put()},
  async setStart(d){S.start=d;put()},media:()=>""}}

export async function backend(){const c=window.CHALLENGE;if(c?.url&&c?.key)return supa(c);if(window.claude?.use){const b=await claude();if(b)return b;return{...local(),login:true}}return local()}
