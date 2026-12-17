import{ch,MS,SO}from"./challenges.js";import{backend,ls}from"./backend.js";import{berg}from"./scene.js";import{chat}from"./chat.js";import{loop,PLAN,stand}from"./run.js";import{intro}from"./intro.js";import{verklein,voortgang}from"./fotos.js";
let rw=null;const runop=r=>doe(()=>B.save({days:{run:r}}));
const naarChat=location.hash==="#chat";let K=null,REA=[],tijd=null,dlgD=0,VF=null;
const $=i=>document.getElementById(i),esc=s=>String(s??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";"),LN=["Easy","Average","Hard"],still=matchMedia("(prefers-reduced-motion:reduce)").matches;
const SLOT=`<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 10V7a5 5 0 0 1 10 0v3h2v11H5V10zm2.500 0h5V7a2.500 2.500 0 0 0-5 0z"/></svg>`;
const NAMES=window.CHALLENGE?.names||["Thomas","Benjamin"],OTHER=()=>NAMES.find(x=>x!==me()?.name);
let B,P=[],start="2027-01-01",ready=0,err="",tab=0,sel=2,gis=0,pick=null,boem="",busy=0,target=null,M3=null,mt;
const ymd=()=>start.split("-").map(Number);
const dnow=()=>{const n=new Date(),[y,m,d]=ymd();return Math.round((Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())-Date.UTC(y,m-1,d))/864e5)+1};
const datum=(d,o={weekday:"long",day:"numeric",month:"long"})=>{const[y,m,x]=ymd();return new Date(y,m-1,x+d-1).toLocaleDateString("nl-NL",o)};
const L=(p,d)=>{const l=p.days?.[d]?.l;return[1,2,3].includes(l)?l:0},pts=(p,d)=>L(p,d)*(MS[d]?2:1),sum=(p,a,b)=>{let s=0;for(let d=a;d<=b;d++)s+=pts(p,d);return s},tot=p=>sum(p,1,365);
const me=()=>P.find(p=>p.id===B?.uid),say=(t,k)=>{$("msg").textContent=t;clearTimeout(mt);if(t&&!k)mt=setTimeout(()=>$("msg").textContent="",4500)};
const streak=(p,T)=>{let k=0,d=L(p,T)?T:T-1;while(d>0&&L(p,d)){k++;d--}return k},best=p=>{let b=0,k=0;for(let d=1;d<=365;d++){k=L(p,d)?k+1:0;b=Math.max(b,k)}return b};
const RANG=["Beginner","Starter","Doorzetter","Klimmer","Strijder","Atleet","Beest","Machine","Elite","Legende"];
const lev=p=>{const x=tot(p)*10,n=Math.floor(Math.sqrt(x/25))+1,a=25*(n-1)**2,b=25*n*n;return{x,n,f:(x-a)/(b-a),rest:b-x,rang:RANG[Math.min(9,Math.floor((n-1)/2.3))]}};
const col=i=>`--c:var(--p${i%4})`,av=(p,i)=>`<span class="av" style="${col(i)}">${esc((p.name||"?")[0].toUpperCase())}</span>`;
const med=x=>{const u=x?.a&&B.media(x.a);return u?x.v?`<video controls playsinline preload="metadata" src="${esc(u)}"></video>`:`<button class="fk" data-f="${esc(u)}" aria-label="Bewijs groot bekijken"><img alt="Bewijs" src="${esc(u)}"></button>`:""};
// duimpje en vuurtje: bij de ander kun je tikken, bij jezelf zie je wat je kreeg
const EM=[["duim","👍","Duimpje"],["vuur","🔥","Vuurtje"]];
const rea=(p,d)=>{if(!B.v2||!L(p,d))return"";const x=e=>REA.filter(r=>r[1]===p.id&&r[2]===d&&r[3]===e);
 if(p.id===B.uid){const k=EM.filter(e=>x(e[0]).length);return k.length?`<p class="rk">${k.map(e=>e[1]).join(" ")} van ${esc(P.find(q=>q.id===x(k[0][0])[0][0])?.name||"je maatje")}</p>`:""}
 return`<div class="rea">${EM.map(e=>`<button data-a="rea" data-o="${esc(p.id)}" data-rd="${d}" data-e="${e[0]}" aria-label="${e[2]}" aria-pressed="${x(e[0]).some(r=>r[0]===B.uid)}" ${busy?"disabled":""}>${e[1]}</button>`).join("")}</div>`};
const dagIn=d=>{const c=ch(d),z=d<dnow()||open()[d]||me()&&L(me(),d);return`<p class="m">${esc(datum(d))}</p>`+(z?c.t.map((t,i)=>`<p><strong>${LN[i]}</strong><br>${esc(t)}</p>`).join(""):"<p>Draai eerst je kaart om bij Vandaag.</p>")+P.map((p,i)=>L(p,d)?`<div class="pl" style="background:var(--c2)">${av(p,i)}<strong>${esc(p.name)}</strong><span>${LN[L(p,d)-1]}</span>${med(p.days[d])}${rea(p,d)}</div>`:"").join("")};
const open=()=>ls.get("open")||{},T=()=>Math.min(365,Math.max(1,dnow()));
const day=()=>{const n=dnow();return n===366?365:n-gis};
const proof=()=>`<div class="act"><button class="b" data-a="chat" ${busy?"disabled":""}>${B.kind==="proef"?"Gedaan":"Gedaan, filmpje staat in onze chat"}</button>${B.noUpload?"":`<button class="b g" data-a="up" ${busy?"disabled":""}>Foto of filmpje uploaden</button>`}</div>`;
const levels=(S,c)=>`<div class="lv">${LN.map((x,i)=>`<button data-l="${i}" ${S!=null&&i<S?"disabled":""} ${c?`aria-pressed="${sel===i}"`:""}><b>${x}</b>${c?`<small>${(i+1)*c.x} ${(i+1)*c.x===1?"punt":"punten"}</small>`:""}</button>`).join("")}</div>`;

function vandaag(){
 const m=me(),n=dnow();
 if(err&&!P.length)return`<h2>${esc(err)}</h2>`;if(!ready)return`<h2>Even laden…</h2>`;
 if(!m||!NAMES.includes(m.name)){const oud=B.kind==="supabase";return`<h2>Wie ben jij?</h2><div class="wie">${NAMES.map((x,i)=>{const t=P.some(p=>p.name===x&&p.id!==B.uid),uit=busy||t&&!oud;return`<button data-n="${x}" style="${col(i)}" ${uit?"disabled":""}><span class="av" style="${col(i)}">${x[0]}</span><b class="big">${x}</b><small>${t?oud?"Verder als "+x:"Doet al mee":"Start als "+x}</small></button>`}).join("")}</div><p class="m">Eén keer kiezen. Daarna opent de app altijd met jouw naam.</p>${oud&&!B.invite?`<form class="tip" id="pl"><label for="pli"><strong>Heb je al een link gekregen?</strong></label><input id="pli" required placeholder="Plak je link" autocomplete="off"><button class="b g">Open mijn link</button></form>`:""}`}
 const S=m.stage||0;
 if(boem)return`<p class="big boem">${esc(boem)}</p><button class="b" data-a="ok">${S<3?"Kies opnieuw":"Start het spel"}</button>`;
 if(S<3)return pick===null?`<h2>Kies je level</h2>${levels(S)}<p class="m">Denk er goed over na.</p>`:`<p class="m">${LN[pick]}, dag 1</p><h2>${["Doe 1 push-up","Doe 10 push-ups"][pick]}</h2>${proof()}<button class="b g" data-a="back">Terug</button>`;
 const v=lev(m),kop=`<div class="lvl"><div class="hex">${v.n}</div><div><div class="r" style="justify-content:space-between"><strong>${v.rang}</strong><span class="m">nog ${v.rest} xp</span></div><div class="bar"><i style="width:${v.f*100}%"></i></div></div></div>`;
 const vriend=P.length<2&&B.kind!=="proef"?`<div class="tip"><strong>${OTHER()} doet nog niet mee</strong>${B.link?`<button class="b g" data-a="link">Kopieer link voor ${OTHER()}</button>`:`<span class="m">Nodig ${OTHER()} uit via Delen, als Bewerker.</span>`}</div>`:"";
 if(n<1)return kop+`<div class="tip"><h2>Nog ${1-n} ${n===0?"dag":"dagen"}</h2><p class="m">De eerste opdracht gaat open op ${esc(datum(1))}.</p></div>`+vriend;
 if(n>366)return kop+`<h2>365 dagen. Jullie staan op de top.</h2>`;
 const d=day(),c=ch(d),done=L(m,d),om=done||open()[d];
 const kaart=`<div class="flip"><div class="kaart ${om?"om klaar":""}" id="kaart"><button class="ach" data-a="om" ${om?"tabindex=-1 aria-hidden=true":""}><span class="big">${d}</span>${c.x>1?"Eindbaas! Tik om te onthullen":"Tik om je opdracht te onthullen"}</button><div class="voor" ${om?"":"inert"}><p class="m">${c.k}${c.x>1?", dubbele punten":""}${d!==n?`, ${esc(datum(d,{weekday:"long"}))}`:""}</p><h2 id="op">${esc(c.t[done?done-1:sel])}</h2>${done?`<p><strong>Gedaan op ${LN[done-1].toLowerCase()}, +${pts(m,d)*10} xp</strong></p>${rea(m,d)}<button class="b g" data-a="undo" ${busy?"disabled":""}>Ongedaan maken</button>`:levels(null,c)+proof()}</div></div></div>`;
 return kop+kaart+`<div class="vs">${P.filter(p=>p.id!==m.id).map(p=>{const l=L(p,d);return`<div class="pl">${av(p,P.indexOf(p))}<div><strong>${esc(p.name)}</strong><br><span class="m">${l?`Klaar op ${LN[l-1].toLowerCase()}`:"Nog niet gedaan"}</span></div><span class="big" style="font-size:28px">${l?"+"+pts(p,d)*10:""}</span>${l?med(p.days[d])+rea(p,d):""}</div>`}).join("")}</div>`+vriend+(d>1&&n<366||gis?`<button class="b g" data-a="gis">${gis?"Terug naar vandaag":"Gisteren nog afvinken"}</button>`:"")}

function duel(){
 if(!P.length)return`<h2>Nog geen spelers</h2>`;const t=T(),n=dnow(),w=Math.floor((t-1)/7),a=w*7+1,b=Math.min(365,a+6),s=P.map(p=>n<1?0:sum(p,a,b)),mx=Math.max(6,...s),win=P.map(()=>0),rows=[];
 for(let i=0;i<w+(n>365?1:0);i++){const q=P.map(p=>sum(p,i*7+1,Math.min(365,i*7+7))),h=Math.max(...q),k=q.filter(x=>x===h).length===1&&h?q.indexOf(h):-1;if(k>=0)win[k]++;rows.unshift(`<div class="rij"><span><strong>Week ${i+1}</strong> <span class="m">${k>=0?esc(P[k].name)+" wint":h?"gelijkspel":"niemand"}</span></span><strong>${q.join(" - ")}</strong></div>`)}
 const top=Math.max(...s),ld=s.filter(x=>x===top);
 const fd=[];if(n>0)for(let d=t;d>Math.max(0,t-14);d--)P.forEach((p,i)=>{if(L(p,d)&&p.days[d].a)fd.push(`<div class="pl">${av(p,i)}<div><strong>${esc(p.name)}</strong><br><span class="m">Dag ${d}: ${esc(ch(d).t[L(p,d)-1])}</span></div><span></span>${med(p.days[d])}${rea(p,d)}</div>`)});
 return`<div><h2>${!top?`Week ${w+1}, alles open`:ld.length>1?"Gelijkspel tot nu toe":esc(P[s.indexOf(top)].name)+" staat voor"}</h2><p class="m" style="margin-top:6px">${n<1?"Het duel begint op dag 1.":`Week ${w+1}, nog ${b-t} ${b-t===1?"dag":"dagen"} na vandaag`}</p></div><div class="pod">${P.map((p,i)=>`<div class="zu" style="${col(i)};height:${24+s[i]/mx*120}px"><i>${s[i]}</i><i></i><i></i><b>${esc(p.name)}</b></div>`).join("")}</div>
 <div class="vs">${P.map((p,i)=>`<div class="pl">${av(p,i)}<div><strong>${esc(p.name)}</strong><br><span class="m">Level ${lev(p).n}, streak ${streak(p,t)}, ${win[i]} ${win[i]===1?"week":"weken"} gewonnen</span></div><span class="big" style="font-size:34px">${tot(p)}</span></div>`).join("")}</div>${rows.length?`<div><h3 style="margin-bottom:10px">Vorige weken</h3>${rows.join("")}</div>`:""}${fd.length?`<div class="vs"><h3>Laatste bewijs</h3>${fd.slice(0,8).join("")}</div>`:""}`}

function dagen(){const n=dnow(),tot=Math.min(364,Math.max(n,0)),end=Math.min(365,(Math.floor(tot/7)+3)*7);
 return`<div><h2>Dagen</h2><p class="m" style="margin-top:6px">Elke dag gaat pas om middernacht open.</p></div><div class="cal">${Array.from({length:end},(_,i)=>i+1).map(d=>d>n?`<button disabled aria-label="Dag ${d}, nog op slot">${SLOT}</button>`:`<button data-d="${d}" aria-label="Dag ${d}" class="${d===n?"nu":""}">${d}<u>${P.map((p,i)=>L(p,d)?`<i style="${col(i)}"></i>`:"").join("")}</u></button>`).join("")}</div><p class="m">Nog ${365-Math.max(0,Math.min(365,n))} dagen op slot</p>`}

// Herinnering en meldingen instellen
function meld(){if(!B.v2||!K)return"";if(tijd===null){tijd="";B.tijd().then(t=>{tijd=t;draw()},()=>{tijd=null})}
 const aan=K.sub===true;return`<div class="tip"><h3>Herinnering</h3>${!aan?K.kan&&Notification.permission!=="denied"&&K.key?`<p class="m">Zet eerst meldingen aan op deze telefoon.</p><button class="b" data-a="aan">Meldingen aanzetten</button>`:`<p class="m">${K.ios&&!K.app?"Open de app vanaf je beginscherm om meldingen aan te zetten.":K.kan&&Notification.permission==="denied"?"Meldingen staan uit. Zet ze aan bij de instellingen van je telefoon, onder Berichtgeving en dan 365.":"Meldingen zijn nu niet beschikbaar op dit toestel."}</p>`
 :`<label for="hts" class="m">Is je opdracht nog niet gedaan, dan krijg je een melding om:</label><select id="hts">${["uit","17:00","18:00","19:00","20:00","21:00","22:00"].map(x=>`<option value="${x}" ${x===tijd?"selected":""}>${x==="uit"?"Geen herinnering":x}</option>`).join("")}</select>${B.fv>=2?`<button class="b g" data-a="test" ${busy?"disabled":""}>Stuur een testmelding</button>`:""}`}</div>`}
function ik(){const m=me();if(!m)return`<h2>Doe eerst mee bij Vandaag</h2>`;const i=P.indexOf(m),v=lev(m),t=T();
 const NM=["Borst","Schouders","Biceps","Triceps","Abs","Herstel","Kuiten","Hamstrings","Benen","Rug"],N=10,sc=Array(N).fill(0),mxs=Array(N).fill(0);let cs=0,cm=0;
 for(let d=1;d<=t;d++){const c=ch(d),l=L(m,d);c.m.forEach(k=>{mxs[k]+=3;sc[k]+=l});if(c.c===1){cm+=3;cs+=l}}
 const pt=(k,f)=>{const a=k/N*Math.PI*2-Math.PI/2;return`${(180+Math.cos(a)*92*f).toFixed(1)},${(130+Math.sin(a)*92*f).toFixed(1)}`},poly=f=>NM.map((_,k)=>pt(k,typeof f==="number"?f:f(k))).join(" ");
 const bar=(n,a,b)=>`<div><div class="r" style="justify-content:space-between"><strong>${n}</strong><span class="m">${b?Math.round(a/b*100):0}%</span></div><div class="bar"><i style="width:${b?a/b*100:0}%"></i></div></div>`;
 const done=Object.keys(m.days||{}).filter(d=>L(m,d)).length,hard=Object.keys(m.days||{}).filter(d=>L(m,d)===3).length,bs=best(m);
 const BD=[["1","Eerste dag",done>=1],["7","Week streak",bs>=7],["30","Maand streak",bs>=30],["10","Tien keer hard",hard>=10],["50","Trede 50",done>=50],["B","Eindbaas verslagen",Object.keys(MS).some(d=>L(m,d))],["100","100 dagen streak",bs>=100],["365","De top",done>=365]];
 return`<div class="lvl">${av(m,i)}<div><h2>${esc(m.name)}</h2><p class="m">${v.rang}, ${v.x} xp</p></div></div><div class="kn"><div><div class="big">${v.n}</div>level</div><div><div class="big">${streak(m,t)}</div>streak</div><div><div class="big">${done}</div>${done===1?"dag":"dagen"} gedaan</div></div>
 <div class="tip"><h3>Je lichaam</h3><svg viewBox="0 0 360 262" role="img" aria-label="${NM.map((x,k)=>x+" "+(mxs[k]?Math.round(sc[k]/mxs[k]*100):0)+"%").join(", ")}">${[1,.66,.33].map(f=>`<polygon points="${poly(f)}" fill="${f===1?"#0b1c22":"none"}" stroke="#2b5460" stroke-width="1.5"/>`).join("")}${NM.map((_,k)=>`<path d="M180,130L${pt(k,1)}" stroke="#2b5460"/>`).join("")}<polygon points="${poly(k=>Math.max(.04,mxs[k]?sc[k]/mxs[k]:0))}" fill="var(--p${i%4})" fill-opacity=".55" stroke="var(--p${i%4})" stroke-width="3" stroke-linejoin="round"/>${NM.map((x,k)=>{const[a,b]=pt(k,1.11).split(",");return`<text x="${a}" y="${+b+(k===0?0:k===5?11:5)}" fill="#f3fbfa" font-size="14" font-weight="700" text-anchor="${k===0||k===5?"middle":k<5?"start":"end"}">${x}</text>`}).join("")}</svg>${bar("Conditie",cs,cm)}<p class="m">Hoe meer opdrachten je haalt en hoe zwaarder je kiest, hoe voller het figuur.</p></div>
 ${meld()}${loop(m,P.find(p=>p.id!==m.id),esc,rw,busy)}
 ${VF?.html(busy)||""}
 <div><h3 style="margin-bottom:14px">Medailles</h3><div class="bad">${BD.map(b=>`<div class="${b[2]?"":"n"}"><i>${b[0]}</i>${b[1]}</div>`).join("")}</div></div>
 <div class="tip"><h3>Spelregels</h3><p>Easy is 1 punt, average 2 en hard 3. Eindbazen tellen dubbel. Met 3 punten klim je een hele trede.</p><p>Het hardloopprogramma is voor jezelf en geeft geen punten in het duel. Loop je op een cardiodag, dan mag je dat loopje ook voor je opdracht gebruiken als de afstand klopt.</p><p>Je kunt alleen vandaag en gisteren afvinken.</p><p>Verdeel grote aantallen over de dag. Heb je pijn of ben je ziek, kies dan easy of sla over.</p></div>
 <form class="tip" id="sd"><label for="sdi"><strong>Startdatum</strong></label><input type="date" id="sdi" required value="${start}"><button class="b g">Opslaan</button></form>${B.link?`<button class="b g" data-a="link">Kopieer link voor ${esc(OTHER())}</button>`:""}${B.room?`<button class="lnk m" data-a="wissel">Niet ${esc(m.name)}? Wissel van speler</button>`:""}`}

const V=[vandaag,duel,dagen,ik],last=[];
function draw(){if(!B&&!err)return;K?.draw();const n=dnow();$("dl").textContent=n<1?"Start over":"Dag";$("dn").textContent=n<1?1-n:Math.min(365,n);
 const f=document.activeElement;if(tab!==4&&(!(f&&/INPUT|SELECT/.test(f.tagName)&&$("v"+tab).contains(f)&&(tab===3||f.id==="pli"))||last[tab]==null)){const h=V[tab]();if(h!==last[tab]){$("v"+tab).innerHTML=h;last[tab]=h}}
 M3?.set(P.map(p=>({name:p.name,n:Math.min(365,tot(p)/3)})),P.findIndex(p=>p.id===B?.uid),n)}
function go(t){tab=t;[0,1,2,3,4].forEach(i=>$("v"+i).hidden=i!==t);K?.open(t===4);$("hero").hidden=t!==0;$("app").classList.toggle("berg",t===0);M3?.show(t===0);document.querySelectorAll("#nav button").forEach(b=>b.setAttribute("aria-current",+b.dataset.t===t));$("mn").scrollTop=0;say("");last[t]=null;draw()}
async function doe(f){if(busy)return 0;busy=1;draw();try{await f();return 1}catch(e){say(e.message||"Dat is niet gelukt.");return 0}finally{busy=0;draw();if(dlgD&&$("dlg").open)$("dlb").innerHTML=dagIn(dlgD)}}
async function finish(t,a,v){if(t.intro!=null){boem=["Now ur not a beginner no more","Average? Nah, not anymore","No way back. Let's go"][t.intro];if(!await doe(()=>B.save({stage:t.intro+1})))boem="";else pick=null;draw()}
 else{const o=lev(me()).n;if(await doe(()=>B.save({days:{[t.d]:{l:t.l,a:a||null,v:!!v,t:Date.now()}}}))){$("mn").scrollTo({top:0,behavior:still?"auto":"smooth"});if(!t.stil)B.klaar?.(t.d);M3?.boem();navigator.vibrate?.(60);const k=lev(me());say(k.n>o?`Level ${k.n}! Je bent nu ${k.rang}`:"Lekker, omhoog!")}}}
const tgt=()=>(me().stage||0)<3?{intro:pick}:{d:day(),l:sel+1};
document.addEventListener("click",async e=>{const b=e.target.closest("button");if(!b)return;
 if(b.dataset.f){$("fgi").src=b.dataset.f;$("fgw").hidden=!b.dataset.vid;$("fgw").dataset.vid=b.dataset.vid||"";$("fgw").textContent="Verwijderen";return $("fg").showModal()}
 if(b.dataset.t)return go(+b.dataset.t);
 if(b.dataset.n){const x=b.dataset.n;return doe(()=>me()?B.save({name:x}):B.join(x,B.invite))}
 if(b.dataset.d){const d=+b.dataset.d;if(d>dnow())return;$("dlt").textContent="Dag "+d;dlgD=d;$("dlb").innerHTML=dagIn(d);return $("dlg").showModal()}
 if(b.dataset.l){const i=+b.dataset.l;if((me().stage||0)<3)return i===2?finish({intro:2}):(pick=i,draw());sel=i;return draw()}
 switch(b.dataset.a){
  case"om":{const o=open();o[day()]=1;ls.set("open",o);$("kaart").classList.add("om");navigator.vibrate?.(30);setTimeout(draw,still?0:760);break}
  case"ok":boem="";draw();break;case"back":pick=null;draw();break;case"gis":gis=gis?0:1;draw();break;
  case"chat":finish(tgt());break;case"undo":{const d=day();doe(()=>B.save({days:{[d]:{l:0,a:null}}}));break}
  case"up":target=tgt();$("file").accept=B.accept.join();$("file").value="";$("file").click();break;
  case"rea":doe(()=>B.react(b.dataset.o,+b.dataset.rd,b.dataset.e));break;
  case"vfoto":$("vfi").value="";$("vfi").click();break;
  case"aan":await K.aan();break;
  case"test":{let n=0;if(await doe(async()=>{n=await B.test()}))say(n?"Verstuurd. Je krijgt hem binnen een paar tellen.":"Er staat nog geen telefoon klaar voor meldingen. Zet ze opnieuw aan.");break}
  case"rungo":rw=null;runop({g:b.dataset.g,d:{}});break;
  case"runw":rw=+b.dataset.w;draw();break;
  case"runok":{const r=me().days.run,d={...r.d},k=b.dataset.k,w=+k.split("-")[0];d[k]=d[k]?0:Date.now();rw=w;if(await runop({g:r.g,d})&&d[k]){const s=stand(me());if(s.klaar)say(`${s.P.n} gehaald! Respect.`);else if(s.week>w){rw=null;draw();say(`Week ${w+1} klaar. Op naar week ${w+2}!`)}else say("Lekker gelopen!")}break}
  case"runstop":$("dlt").textContent="Ander doel kiezen?";$("dlb").innerHTML=`<p>Je vinkjes van dit hardloopprogramma worden gewist. Je punten blijven staan.</p><button class="b" data-a="runweg">Ja, kies een ander doel</button>`;$("dlg").showModal();break;
  case"runweg":$("dlg").close();rw=null;runop({g:null,d:{}});break;
  case"wissel":{const n=OTHER();$("dlt").textContent=`Ben jij ${n}?`;$("dlb").innerHTML=`<p>Deze telefoon staat nu op ${esc(me().name)}. Als je wisselt, vink je af en chat je voortaan als ${esc(n)}.</p><button class="b" data-a="wisselja">Ja, ik ben ${esc(n)}</button>`;$("dlg").showModal();break}
  case"wisselja":{const n=OTHER();if(await doe(()=>B.join(n,B.room))){$("dlg").close();boem="";pick=null;gis=0;tijd=null;last.length=0;draw();say(`Vanaf nu ben jij ${n}.`)}break}
  case"link":try{await navigator.clipboard.writeText(B.link);say(`Link gekopieerd. Stuur hem naar ${OTHER()}.`)}catch{say(B.link,1)}}});
$("file").onchange=async()=>{const f=$("file").files[0];if(!f||!target)return;if(!B.accept.includes(f.type))return say("Dit bestandstype kan hier niet. Upload een foto, of stuur het filmpje in jullie chat.");if(f.size>B.max*1048576)return say(`Dit bestand is groter dan ${B.max} MB. Maak het korter of stuur het in jullie chat.`);
 let id;say("Uploaden…",1);if(await doe(async()=>{id=await B.upload(f.type.startsWith("image")?await verklein(f):f)})){say("");finish(target,id,f.type.startsWith("video"))}};
document.addEventListener("submit",e=>{e.preventDefault();if(e.target.id==="pl"){const h=/#[0-9A-F]{10}(-[a-z]+)?/i.exec($("pli").value)?.[0];if(!h)return say("Dit is geen goede link. Kopieer hem nog eens helemaal.");location.hash=h;location.reload()}else if(e.target.id==="sd"){const v=$("sdi").value;$("sdi").blur();doe(()=>B.setStart(v)).then(k=>k&&say("Startdatum opgeslagen."))}});
$("mn").addEventListener("scroll",()=>$("app").classList.toggle("laag",$("mn").scrollTop>30),{passive:true});
$("dlx").onclick=()=>$("dlg").close();$("dlg").onclose=()=>{dlgD=0;$("dlb").innerHTML=""};
$("fgx").onclick=$("fgi").onclick=()=>$("fg").close();$("fg").onclose=()=>$("fgi").src="data:,";
$("fgw").onclick=()=>{if($("fgw").textContent==="Verwijderen")return $("fgw").textContent="Zeker weten?";const id=$("fgw").dataset.vid;$("fg").close();VF.weg(id).then(()=>say("Foto verwijderd."),()=>say("Verwijderen is niet gelukt."))};
VF=voortgang(esc,()=>draw());
$("vfi").onchange=async()=>{const f=$("vfi").files[0];if(f&&await doe(()=>VF.bewaar(f)))say("Voortgangsfoto bewaard.")};
document.addEventListener("change",async e=>{const x=e.target;if(x.dataset.vf){VF.kies(x.dataset.vf,x.value);x.blur();draw()}
 else if(x.id==="hts"){const v=x.value;x.blur();if(await doe(async()=>{tijd=await B.tijd(v)}))say(v==="uit"?"Herinnering staat uit.":`Je krijgt om ${v} een herinnering als je dag nog open staat.`)}});
$("zoom").onclick=()=>{const f=!M3?.isFar;M3?.far(f);$("hero").classList.toggle("far",f);$("zoom").textContent=f?"Naar mij":"Hele berg"};
try{M3=berg($("cv"),$("lab"),still)}catch(e){console.warn("geen 3D",e);$("cv").hidden=true;$("zoom").hidden=true}
{const el=$("intro");if(el){M3?.show(false);const i=intro(el,still,()=>M3?.show(tab===0));window.__intro=i}}
let dd=dnow();setInterval(()=>{if(dnow()!==dd){dd=dnow();gis=0;sel=2;draw()}},2e4);
(async()=>{const tm=setTimeout(()=>say("Laden duurt lang. Check je internet.",1),1e4);B=await backend();if(B.chat){K=chat({B,$,esc,av,col,say,ls,me,P:()=>P,go,geladen:()=>ready,opnieuw:()=>draw(),verklein});$("ct").hidden=false;$("nav").classList.add("vijf");if(naarChat)go(4)}B.sub(s=>{clearTimeout(tm);start=/^\d{4}-\d\d-\d\d$/.test(s.start)?s.start:start;REA=s.reacties||[];P=[...s.players].sort((a,b)=>(NAMES.indexOf(a.name)+9)%9-(NAMES.indexOf(b.name)+9)%9);err="";if(!ready&&B.login)say("Je bent niet ingelogd, dus dit blijft alleen op dit toestel.");ready=1;draw()},m=>{clearTimeout(tm);err=m;say(m);draw()});draw()})();
// Nieuwe versie online? Dan ververst de app zichzelf, maar niet terwijl je typt, uploadt of een filmpje kijkt.
const nieuw=async()=>{if(!window.CHALLENGE||document.hidden)return;try{const r=await fetch("versie.txt",{cache:"no-store"}),v=r.ok&&(await r.text()).trim();
 if(/^\d+$/.test(v||"")&&+v>+VERSIE&&sessionStorage.getItem("v")!==v&&!busy&&!boem&&!$("ci").value&&!$("dlg").open&&![...document.querySelectorAll("video")].some(x=>!x.paused)){sessionStorage.setItem("v",v);location.reload()}}catch{}};
document.addEventListener("visibilitychange",nieuw);setInterval(nieuw,12e4);setTimeout(nieuw,4200);
if(window.CHALLENGE&&"serviceWorker"in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});
