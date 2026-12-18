// Chat tussen de spelers, met meldingen op de telefoon.
export function chat({B,$,esc,av,col,say,ls,me,P,go,geladen,opnieuw,verklein}){
 let foto=null,vast=true;
 let M=[],open=false,key=null,klaar=null,bezig=0,subbed=null,lastH="",lastS="",lastW="",tm=0,wie="";
 const nav=window.navigator,kan="serviceWorker"in nav&&"PushManager"in window&&"Notification"in window;
 const ios=/iPhone|iPad|iPod/.test(nav.userAgent)||nav.platform==="MacIntel"&&nav.maxTouchPoints>1,app=matchMedia("(display-mode: standalone)").matches||nav.standalone===true;
 const gelezen=()=>ls.get("gelezen")||0,onder=()=>{const m=$("mn");m.scrollTop=m.scrollHeight},bij=()=>{const m=$("mn");return m.scrollHeight-m.scrollTop-m.clientHeight<120};
 const ander=()=>P().find(p=>p.id!==B.uid);
 const lees=()=>{const l=M.at(-1)?.id;if(open&&!document.hidden&&l>gelezen()){ls.set("gelezen",l);nav.clearAppBadge?.().catch(()=>{})}};
 const draw=()=>{if(!me()){$("cl").innerHTML="";$("cf").hidden=true;$("cm").innerHTML=`<p class="m">${B.uid||!geladen()?"Even laden…":"Kies eerst je naam bij Vandaag."}</p>`;lastH=lastS=null;return}
  lees();const n=M.filter(x=>x.p!==B.uid&&x.id>gelezen()).length;$("cn").hidden=!n;$("cn").textContent=n>9?"9+":n;$("ct").setAttribute("aria-label",n?`Chat, ${n} nieuw`:"Chat");
  $("ck").textContent=ander()?"Chat met "+ander().name:"Chat";const w=`Jij bent <strong>${esc(me().name)}</strong>`;if(w!==lastW)$("cw").innerHTML=lastW=w;$("cf").hidden=klaar===false;$("cfb").hidden=!B.v2;
  let s="";if(klaar===false)s=`<p class="tip">De chat staat bijna klaar. In Supabase moet nog één stap gedaan worden.</p>`;
  else if(subbed===false&&kan&&Notification.permission!=="denied"&&key)s=`<div class="tip"><strong>Krijg een melding bij een bericht, als de ander klaar is en als je dag nog open staat</strong><button class="b" data-c="aan">Meldingen aanzetten</button></div>`;
  else if(kan&&Notification.permission==="denied")s=`<p class="tip">Meldingen staan uit. Zet ze aan bij de instellingen van je telefoon, onder Berichtgeving en dan 365.</p>`;
  else if(!kan&&ios&&!app)s=`<p class="tip">Meldingen werken alleen in de app op je beginscherm. Open hem daar om ze aan te zetten.</p>`;
  if(s!==lastS)$("cm").innerHTML=lastS=s;
  let dg="";const h=klaar===false?"":M.length?M.map(x=>{const d=new Date(x.t*1000),g=d.toLocaleDateString("nl-NL",{weekday:"long",day:"numeric",month:"long"}),i=P().findIndex(p=>p.id===x.p),k=g!==dg?`<p class="dg">${g}</p>`:"";dg=g;return k+`<div class="ms ${x.p===B.uid?"ik":""}" style="${col(Math.max(0,i))}">${x.i&&B.media(x.i)?`<button class="fk" data-f="${esc(B.media(x.i))}" aria-label="Foto groot bekijken"><img src="${esc(B.media(x.i))}" alt="Foto"></button>`:""}${esc(x.b)}<small>${d.toLocaleTimeString("nl-NL",{hour:"2-digit",minute:"2-digit"})}</small></div>`}).join(""):klaar?`<div class="leeg"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 3h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H10l-6 5v-5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/></svg><strong>Nog geen berichten</strong><span class="m">Daag ${esc(ander()?.name||"je vriend")} uit!</span></div>`:`<p class="dg">Even laden…</p>`;
  if(h!==lastH){const o=bij();$("cl").innerHTML=lastH=h;if(open&&o)onder()}};
 const pull=async()=>{clearTimeout(tm);if(me()&&!bezig){if(wie!==B.uid){wie=B.uid;M=[];klaar=null;subbed=null;lastH=null}bezig=1;try{const n=await B.msgs(M.at(-1)?.id||0),h=new Set(M.map(x=>x.id));klaar=true;M=[...M,...n.filter(x=>!h.has(x.id))].slice(-400);if(subbed===null)check()}catch(e){if(e.code==="PGRST202")klaar=false}bezig=0;draw()}
  tm=setTimeout(pull,document.hidden?6e4:open?3500:15e3)};
 const check=async()=>{subbed=false;try{key=await B.pushKey();if(kan){const r=await nav.serviceWorker.ready,s=await r.pushManager.getSubscription();if(s&&Notification.permission==="granted"){await B.saveSub(s);subbed=true}}}catch{key=null;setTimeout(()=>subbed=null,6e4)}draw();opnieuw()};
 const b64=s=>Uint8Array.from(atob((s+"===".slice((s.length+3)%4)).replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0));
 const aan=async()=>{try{if(await Notification.requestPermission()!=="granted"){draw();return say("Je hebt meldingen niet toegestaan.")}
   const r=await nav.serviceWorker.ready;let s;try{s=await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64(key)})}catch{await(await r.pushManager.getSubscription())?.unsubscribe();s=await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64(key)})}
   await B.saveSub(s);subbed=true;draw();opnieuw();say("Meldingen staan aan.")}catch(e){console.error(e);say("Meldingen aanzetten is niet gelukt. Probeer het nog eens.")}};
 $("cm").onclick=e=>{if(e.target.dataset.c==="aan")aan()};
 const ci=$("ci"),groei=()=>{ci.style.height="auto";ci.style.height=Math.min(130,ci.scrollHeight+4)+"px"};ci.oninput=groei;
 ci.onkeydown=e=>{if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing&&matchMedia("(pointer:fine)").matches){e.preventDefault();$("cf").requestSubmit()}};
 // foto kiezen: eerst een voorbeeld, pas weg als je op Stuur tikt
 let fu=null;const kiesFoto=f=>{foto=f;if(fu)URL.revokeObjectURL(fu);fu=f?URL.createObjectURL(f):null;$("cvb").hidden=!f;$("cvi").src=fu||"data:,"};
 $("cfb").onclick=()=>{$("cfi").value="";$("cfi").click()};$("cvx").onclick=()=>kiesFoto(null);
 $("cfi").onchange=async()=>{const f=$("cfi").files[0];if(!f)return;try{kiesFoto(await verklein(f));onder()}catch(e){say(e.message)}};
 $("mn").addEventListener("scroll",()=>{if(open)vast=bij()},{passive:true});$("cl").addEventListener("load",()=>{if(open&&vast)onder()},true);
 let stuur=0;$("cf").onsubmit=async e=>{e.preventDefault();const t=ci.value.trim(),f=foto;if(!t&&!f||stuur)return;stuur=1;ci.value="";groei();if(f){kiesFoto(null);say("Foto versturen…",1)}else ci.focus();
  try{f?await B.sendFoto(f,t):await B.send(t);if(f)say("");vast=true;onder();await pull();onder()}catch(x){if(!ci.value)ci.value=t;groei();if(f)kiesFoto(f);say(x.message==="Failed to fetch"||x.message==="Load failed"?"Geen verbinding. Je bericht staat nog in het vak.":x.message)}stuur=0};
 // toetsenbord: app past zich aan de zichtbare hoogte aan
 const vv=window.visualViewport;vv?.addEventListener("resize",()=>{const k=open&&innerHeight-vv.height>120;document.body.classList.toggle("toets",k);$("app").style.height=k?vv.height+"px":"";if(k){scrollTo(0,0);onder()}});
 document.addEventListener("visibilitychange",()=>document.hidden||pull());
 nav.serviceWorker?.addEventListener("message",e=>{if(e.data==="chat")go(4);if(e.data==="vandaag")go(0);pull();B.ververs?.()});
 pull();
 return{kan,ios,app,aan,get sub(){return subbed},get key(){return key},draw:()=>{if(me()&&wie!==B.uid)pull();else draw()},open(o){open=o;if(o){vast=true;draw();onder();pull().then(onder)}else if(document.body.classList.contains("toets")){document.body.classList.remove("toets");$("app").style.height=""}}}}
