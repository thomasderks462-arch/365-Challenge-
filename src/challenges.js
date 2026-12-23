// Alle 365 opdrachten. Per regel: tekst | easy,average,hard (eerste keer) | easy,average,hard (tweede keer)

// Spieren: 0 borst, 1 schouders, 2 biceps, 3 triceps, 4 abs, 5 herstel, 6 kuiten, 7 hamstrings, 8 benen, 9 rug
const KR=[["push-ups",1,[0,3]],["squeeze push-ups (handen dicht bij elkaar)",.6,[3,0]],["brede push-ups",.9,[0,1]],["dips op een stoel of bank",.8,[3,0]],["push-ups met voeten op een verhoging",.6,[0,1]],["schouder-taps in plankhouding",1.5,[1,4]],["pike push-ups",.5,[1,3]],["langzame push-ups (3 tellen omlaag)",.6,[0,3]]],
TR=[["pull-ups of chin-ups, in zoveel sets als je wilt",.25,[9,2]],["biceps curls per arm met een dumbbell of volle rugzak",.5,[2]],["rows per arm met een dumbbell of volle rugzak",.6,[9,2]],["supermans van 2 seconden",.7,[9]],["hammer curls per arm met een dumbbell of volle rugzak",.5,[2]],["inverted rows aan een lage stang",.4,[9,2]],["reverse snow angels op je buik",.6,[9,1]]],
CO=[["seconden plank",2.4,[4]],["bicycle crunches",1.6,[4]],["leg raises",.7,[4]],["seconden side plank per kant",1,[4]],["mountain climbers",2,[4]],["russian twists",1.6,[4]],["sit-ups",1,[4]],["seconden hollow hold",1,[4]]],
BE=[["squats",1.6,[8]],["lunges (totaal)",1.2,[8,7]],["seconden wall sit",2.4,[8]],["jump squats",.8,[8,6]],["calf raises",2,[6]],["split squats per been",.5,[8,7]],["burpees",.6,[8,0]],["glute bridges",1.5,[7]]],
KM=[["hardlopen",1,[6,7,8]],["fietsen",3,[8]],["hardlopen, laatste kilometer zo snel als je kunt",.8,[6,7,8]],["wandelen met stevige pas",1.2,[6]],["hardlopen zonder te stoppen",.9,[6,7,8]]],
MM={50:[0,3,6,7,8],100:[0,3,6,7,8],150:[8,6,7],200:[0,3,8,4],250:[6,7,8],300:[0,3,8,4],365:[0,3]},
HO=`Lees {} pagina's in een boek|5,10,20|10,20,35
Blijf {} uur van social media af|3,6,12|6,12,24
Werk {} minuten gefocust aan school of je bedrijf, telefoon weg|15,30,60|30,60,90
Leer {} nieuwe woorden in een andere taal|5,10,20|8,15,30
Mediteer of zit {} minuten stil zonder telefoon|3,7,15|5,10,20
Schrijf {} doelen op en begin vandaag aan de eerste|1,3,5|2,4,7
Ruim {} minuten je kamer op|10,20,40|15,30,60
Neem een douche en eindig met {} seconden koud|10,30,60|20,45,90
Leer {} minuten iets nieuws via een video en vertel het na|5,15,30|10,20,45
Schrijf {} dingen op waar je dankbaar voor bent|1,3,5|2,5,10
Leg {} uur voor je gaat slapen je telefoon weg|0.5,1,2|1,1.5,2.5
Doe {} klusjes die je al lang uitstelt|1,2,3|2,3,5
Geef {} mensen een oprecht compliment|1,2,4|2,4,6
Luister {} minuten naar een leerzame podcast|10,20,40|15,30,60
Verwijder {} oude bestanden, mails of apps|10,30,60|20,50,100
Plan {} dagen vooruit in je agenda|1,3,7|2,5,14
Schrijf {} zinnen over hoe je week ging|3,6,12|5,10,20
Praat {} minuten Engels hardop, film jezelf|1,2,4|2,3,6
Bedenk {} ideeën voor je bedrijf of een project|3,5,10|5,10,20
Help iemand thuis {} minuten met iets|10,20,45|15,30,60
Oefen {} minuten een skill waar je slecht in bent|10,20,40|15,30,60
Drink vandaag {} glazen water|4,6,8|5,7,9
Sta {} minuten eerder op dan normaal|10,20,45|15,30,60
Houd een presentatie van {} minuten voor de camera|1,2,4|2,3,6
Zoek {} dingen uit die je weggeeft of verkoopt|1,3,6|2,5,10
Onthoud {} cijfers van pi en zeg ze op camera|5,10,20|10,20,35`,
FU=`Stretch {} minuten je hele lijf|5,10,20|10,15,30
Wandel {} minuten zonder telefoon|10,20,40|15,30,60
Houd een bal {} keer hoog|5,15,40|10,25,60
Slaap vannacht minstens {} uur|7,7.5,8|7.5,8,8.5
Sta {} seconden op één been met je ogen dicht|10,20,45|15,30,60
Kook zelf een gerecht met {} soorten groente|1,2,3|2,3,4
Bel {} mensen die je lang niet hebt gesproken|1,2,3|2,3,4
Touwtjespring {} keer, met of zonder touw|50,100,200|100,200,400
Leer {} danspasjes en film het|1,2,4|2,3,6
Hang {} seconden aan een stang of tak|10,25,50|15,35,70
Doe {} minuten yoga|5,10,20|10,20,30
Gooi {} keer raak in een prullenbak van 3 meter|2,5,10|4,8,15
Maak buiten {} mooie foto's|3,5,10|5,10,20
Doe {} minuten mobiliteit voor heupen en schouders|5,10,15|8,15,25
Spring {} keer zo ver als je kunt, film de beste|3,5,10|5,10,15
Blijf {} seconden in een diepe squat zitten|30,60,120|45,90,180
Speel {} potjes van een spel met iemand in het echt|1,2,3|2,3,5
Loop {} trappen op|5,10,25|10,20,40
Maak voor deze week alvast wat gezonds klaar: {} porties|1,2,4|2,3,5
Doe {} keer de langste wall sit tegen elkaar|1,2,3|2,3,4
Wees {} minuten buiten in het daglicht|15,30,60|20,45,90
Bouw een kaartenhuis van {} verdiepingen|1,2,3|2,3,4
Vertel {} grappen op camera zonder te lachen|1,2,4|2,3,5
Sprint {} keer 50 meter, rustig teruglopen|2,4,8|3,6,10
Jongleer {} worpen achter elkaar|4,10,25|8,20,40
Doe {} dingen vandaag met je verkeerde hand|1,3,5|2,4,7`,
PA=s=>s.split("\n").map(l=>{const[t,a,b]=l.split("|");return[t,a.split(","),b.split(",")]}),HH=PA(HO),FF=PA(FU),
nl=x=>String(x).replace(".",","),ev=x=>Math.max(2,Math.round(x/2)*2),hf=x=>Math.max(.5,Math.round(x*2)/2),
MS={50:["50 push-ups en 4 km hardlopen","80 push-ups en 6 km hardlopen","120 push-ups en 8 km hardlopen"],100:["50 push-ups en 5 km hardlopen","100 push-ups en 8 km hardlopen","200 push-ups en 15 km hardlopen"],150:["100 squats en 5 km hardlopen","200 squats en 8 km hardlopen","300 squats en 12 km hardlopen"],200:["150 herhalingen: push-ups, squats en sit-ups door elkaar","250 herhalingen: push-ups, squats en sit-ups door elkaar, plus 5 km hardlopen","400 herhalingen: push-ups, squats en sit-ups door elkaar, plus 10 km hardlopen"],250:["8 km hardlopen","15 km hardlopen","21,1 km hardlopen, een halve marathon"],300:["75 push-ups, 75 squats en 75 sit-ups","150 push-ups, 150 squats en 150 sit-ups","250 push-ups, 250 squats, 250 sit-ups en 10 km hardlopen"],365:["365 push-ups, verdeeld over de dag","500 push-ups, verdeeld over de dag, en 5 km hardlopen","730 push-ups verdeeld over de dag, en samen 10 km hardlopen"]},
SO=["Push","Cardio","Core","Hoofd","Benen","Combo","Herstel en fun"];
const EK={mensen:"persoon",dingen:"ding",doelen:"doel",klusjes:"klusje",dagen:"dag",minuten:"minuut",danspasjes:"danspasje",potjes:"potje",porties:"portie",verdiepingen:"verdieping",grappen:"grap"};
const COM=[KR,TR,BE,CO];
function ch(d){if(MS[d])return{k:"Eindbaas",c:5,x:2,m:MM[d],t:MS[d]};
 const w=Math.floor((d-1)/7),c=(d-1)%7,g=1+1.5*w/51,F=[.4,.7,1];
 const st=(L,i,b)=>F.map(f=>{const[n,m]=L[i%L.length];return ev(b*m*g*f)+" "+n});
 const km=i=>F.map(f=>{const[n,m]=KM[i%5];return nl(hf((6+w*.16)*m*(f==.4?.45:f==.7?.7:1)))+" km "+n});
 const zw=(t,n)=>{if(/Slaap|glazen|slapen|verdiepingen/.test(t))return n;let v=+n*1.5;v=v<10?Math.round(v):Math.round(v/5)*5;if(/uur van social/.test(t))v=Math.min(24,v);return String(v)};
 const tp=L=>{const[t,a,b]=L[w%26];return(w<26?a:b).map(n=>zw(t,n)).map(n=>{const q=t.replace("{}",nl(n));return n==="1"?q.replace(/\b1 (oprecht )?(\S+)/,(z,o,v)=>"1 "+(o||"")+(EK[v]||v)):q})};
 const co=()=>{const A=COM[w%4],a=st(A,w+3,35),r=F.map(f=>nl(hf((4+w*.1)*(f==.4?.45:f==.7?.7:1))));return a.map((s,i)=>s+" en "+r[i]+" km hardlopen")};
 const trek=w%2,UP=trek?TR:KR,ui=trek?(w-1)/2:w/2,bij=(L,i)=>L[i%L.length][2];
 return{k:c===0&&trek?"Pull":SO[c],c,x:1,m:[bij(UP,ui),bij(KM,w),bij(CO,w),[],bij(BE,w),[...new Set([...bij(COM[w%4],w+3),6,7,8])],[5]][c],t:[()=>st(UP,ui,70),()=>km(w),()=>st(CO,w,70),()=>tp(HH),()=>st(BE,w,70),co,()=>tp(FF)][c]()}}

export {ch,MS,SO};
