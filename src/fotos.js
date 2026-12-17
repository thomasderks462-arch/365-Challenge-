// Foto's: verkleinen voor het versturen, en voortgangsfoto's die alleen op deze telefoon staan.
export const verklein=(f,max=1600)=>new Promise((ok,nee)=>{const u=URL.createObjectURL(f),i=new Image();
 i.onload=()=>{const s=Math.min(1,max/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement("canvas");c.width=Math.max(1,Math.round(i.naturalWidth*s));c.height=Math.max(1,Math.round(i.naturalHeight*s));c.getContext("2d").drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>b?ok(b):nee(new Error("Deze foto kan niet gelezen worden.")),"image/jpeg",.84)};
 i.onerror=()=>{URL.revokeObjectURL(u);nee(new Error("Deze foto kan niet gelezen worden. Probeer een andere."))};i.src=u});
const db=()=>new Promise((ok,nee)=>{const r=indexedDB.open("voortgang",1);r.onupgradeneeded=()=>r.result.createObjectStore("f",{keyPath:"id"});r.onsuccess=()=>ok(r.result);r.onerror=()=>nee(r.error)});
const tx=async(m,f)=>{const d=await db();try{return await new Promise((ok,nee)=>{const t=d.transaction("f",m),r=f(t.objectStore("f"));t.oncomplete=()=>ok(r.result);t.onerror=t.onabort=()=>nee(t.error||new Error("Opslaan is niet gelukt."))})}finally{d.close()}};
export function voortgang(esc,klaar){
 let F=null,a=null,b=null;const mnd=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")},naam=(id,j=1)=>{const[y,m]=id.split("-").map(Number);return new Date(y,m-1,1).toLocaleDateString("nl-NL",j?{month:"long",year:"numeric"}:{month:"long"})};
 const laad=async()=>{try{const r=await tx("readonly",s=>s.getAll());F?.forEach(x=>URL.revokeObjectURL(x.u));F=r.sort((x,y)=>x.id<y.id?-1:1).map(x=>({id:x.id,u:URL.createObjectURL(new Blob([x.d],{type:"image/jpeg"}))}))}catch{F=F||false}klaar()};laad();
 const vak=(x,w,t)=>`<div><label for="vf${w}">${t}</label><select id="vf${w}" data-vf="${w}">${F.map(y=>`<option value="${y.id}" ${y.id===x.id?"selected":""}>${naam(y.id)}</option>`).join("")}</select><button class="fk" data-f="${x.u}" data-vid="${x.id}" aria-label="Foto van ${naam(x.id)} groot bekijken"><img src="${x.u}" alt="Voortgang ${naam(x.id)}"></button></div>`;
 return{
  html(busy){if(F===null)return"";if(F===false)return`<div class="tip"><h3>Voortgangsfoto's</h3><p class="m">Je telefoon laat geen foto's opslaan in deze app.</p></div>`;
   const nu=mnd(),heb=F.some(x=>x.id===nu),A=F.find(x=>x.id===a)||F[0],Z=F.find(x=>x.id===b)||F.at(-1);
   return`<div class="tip"><h3>Voortgangsfoto's</h3>${F.length>1?`<div class="vn">${vak(A,"a","Voor")}${vak(Z,"b","Na")}</div>`:F.length?`<div class="vn een">${`<button class="fk" data-f="${A.u}" data-vid="${A.id}" aria-label="Foto groot bekijken"><img src="${A.u}" alt="Voortgang ${naam(A.id)}"></button>`}</div><p class="m">Dit is ${naam(A.id)}. Volgende maand zie je voor en na naast elkaar.</p>`:`<p class="m">Maak elke maand één foto op dezelfde plek en met hetzelfde licht. Dan zie je na een tijdje voor en na naast elkaar.</p>`}
   <button class="b ${heb?"g":""}" data-a="vfoto" ${busy?"disabled":""}>Foto van ${naam(nu,0)} ${heb?"vervangen":"toevoegen"}</button><p class="m">Alleen jij ziet deze foto's, ze blijven op deze telefoon. Haal je de app weg, dan zijn ze ook weg. Kies daarom een foto die ook in je Foto's-app staat.</p></div>`},
  async bewaar(f){const d=await(await verklein(f,1400)).arrayBuffer();try{await navigator.storage?.persist?.()}catch{}await tx("readwrite",s=>s.put({id:mnd(),d}));b=null;await laad()},
  async weg(id){await tx("readwrite",s=>s.delete(id));await laad()},
  kies(w,id){if(w==="a")a=id;else b=id},naam}}
