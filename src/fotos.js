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

// Beelden uit een filmpje halen: ongeveer een per seconde, klein genoeg om snel te versturen.
const laadImg=src=>new Promise((ok,nee)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=nee;i.src=src});
async function plaat(fr){const k=fr.length>=12?12:fr.length,cols=k>=12?4:Math.min(k,3),rows=Math.ceil(k/cols),im=await Promise.all(Array.from({length:k},(_,i)=>laadImg("data:image/jpeg;base64,"+fr[Math.floor(i*fr.length/k)]))),w=im[0].width,h=im[0].height,c=document.createElement("canvas");
 c.width=cols*w;c.height=rows*h;const x=c.getContext("2d");x.fillStyle="#000";x.fillRect(0,0,c.width,c.height);im.forEach((m,i)=>x.drawImage(m,(i%cols)*w,Math.floor(i/cols)*h,w,h));return new Promise(ok=>c.toBlob(ok,"image/jpeg",.8))}
export async function filmBeelden(f,voortgang){const u=URL.createObjectURL(f),v=document.createElement("video");v.muted=true;v.playsInline=true;v.setAttribute("playsinline","");v.preload="auto";v.src=u;
 try{await new Promise((ok,nee)=>{const t=setTimeout(()=>nee(new Error("Het filmpje laden duurt te lang. Probeer een korter filmpje.")),25000);v.onloadeddata=()=>{clearTimeout(t);ok()};v.onerror=()=>{clearTimeout(t);nee(new Error("Dit filmpje kan niet gelezen worden. Probeer een ander filmpje."))}});
  try{await v.play();v.pause()}catch{}
  const duur=v.duration;if(!isFinite(duur)||duur<2)throw new Error("Dit filmpje is te kort.");
  const s=384/Math.max(v.videoWidth||384,v.videoHeight||384),c=document.createElement("canvas");c.width=Math.round((v.videoWidth||384)*s);c.height=Math.round((v.videoHeight||384)*s);const x=c.getContext("2d",{willReadFrequently:true});
  const n=Math.max(4,Math.min(180,Math.round(duur))),uit=[];let licht=0;
  for(let i=0;i<n;i++){v.currentTime=Math.min(duur-.05,(i+.5)*duur/n);await new Promise(ok=>{const t=setTimeout(ok,4000);v.onseeked=()=>{clearTimeout(t);ok()}});
   x.drawImage(v,0,0,c.width,c.height);if(i%10===0){const d=x.getImageData(0,0,c.width,c.height).data;let som=0;for(let j=0;j<d.length;j+=400)som+=d[j]+d[j+1]+d[j+2];if(som/(d.length/400)>24)licht++}
   uit.push(c.toDataURL("image/jpeg",.6).split(",")[1]);voortgang?.((i+1)/n)}
  if(!licht)throw new Error("Je telefoon liet de beelden van dit filmpje niet zien. Probeer het nog eens, of film opnieuw.");
  return{beelden:uit,duur:Math.round(duur),plaat:await plaat(uit)}}finally{v.removeAttribute("src");v.load();URL.revokeObjectURL(u)}}
export async function fotoBeeld(f){const b=await verklein(f,1024),u=URL.createObjectURL(b);try{const i=await laadImg(u),s=768/Math.max(i.width,i.height),c=document.createElement("canvas");c.width=Math.round(i.width*Math.min(1,s));c.height=Math.round(i.height*Math.min(1,s));c.getContext("2d").drawImage(i,0,0,c.width,c.height);return{beelden:[c.toDataURL("image/jpeg",.75).split(",")[1]],duur:0,plaat:b}}finally{URL.revokeObjectURL(u)}}
