// Alle 365 opdrachten. Per regel: tekst | easy,average,hard (eerste keer) | easy,average,hard (tweede keer)

const KR=[["push-ups",1],["squeeze push-ups (handen dicht bij elkaar)",.6],["brede push-ups",.9],["dips op een stoel of bank",.8],["push-ups met voeten op een verhoging",.6],["schouder-taps in plankhouding",1.5],["pike push-ups",.5],["langzame push-ups (3 tellen omlaag)",.6]],
CO=[["seconden plank",2.4],["bicycle crunches",1.6],["leg raises",.7],["seconden side plank per kant",1],["mountain climbers",2],["russian twists",1.6],["sit-ups",1],["seconden hollow hold",1]],
BE=[["squats",1.6],["lunges (totaal)",1.2],["seconden wall sit",2.4],["jump squats",.8],["calf raises",2],["split squats per been",.5],["burpees",.6],["glute bridges",1.5]],
KM=[["hardlopen",1],["fietsen",3],["hardlopen, laatste kilometer zo snel als je kunt",.8],["wandelen met stevige pas",1.2],["hardlopen zonder te stoppen",.9]],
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
MS={50:["20 push-ups en 2 km hardlopen","35 push-ups en 3,5 km hardlopen","50 push-ups en 5 km hardlopen"],100:["25 push-ups en 2,5 km hardlopen","50 push-ups en 5 km hardlopen","100 push-ups en 10 km hardlopen"],150:["40 squats en 2,5 km hardlopen","75 squats en 5 km hardlopen","150 squats en 8 km hardlopen"],200:["50 herhalingen: push-ups, squats en sit-ups door elkaar","100 herhalingen: push-ups, squats en sit-ups door elkaar","200 herhalingen: push-ups, squats en sit-ups door elkaar, plus 5 km hardlopen"],250:["4 km hardlopen","8 km hardlopen","15 km hardlopen"],300:["25 push-ups, 25 squats en 25 sit-ups","50 push-ups, 50 squats en 50 sit-ups","100 push-ups, 100 squats, 100 sit-ups en 5 km hardlopen"],365:["90 push-ups, verdeeld over de dag","180 push-ups, verdeeld over de dag","365 push-ups verdeeld over de dag, en samen 5 km hardlopen"]},
SO=["Push","Cardio","Core","Hoofd","Benen","Combo","Herstel en fun"];
const EK={mensen:"persoon",dingen:"ding",doelen:"doel",klusjes:"klusje",dagen:"dag",minuten:"minuut",danspasjes:"danspasje",potjes:"potje",porties:"portie",verdiepingen:"verdieping",grappen:"grap"};
function ch(d){if(MS[d])return{k:"Eindbaas",c:5,x:2,t:MS[d]};
 const w=Math.floor((d-1)/7),c=(d-1)%7,g=1+1.3*w/51,F=[.25,.5,1];
 const st=(L,i,b)=>F.map(f=>{const[n,m]=L[i%L.length];return ev(b*m*g*f)+" "+n});
 const km=i=>F.map(f=>{const[n,m]=KM[i%5];return nl(hf((4+w*.13)*m*(f==.25?.35:f==.5?.6:1)))+" km "+n});
 const tp=L=>{const[t,a,b]=L[w%26];return(w<26?a:b).map(n=>{const q=t.replace("{}",nl(n));return n==="1"?q.replace(/\b1 (oprecht )?(\S+)/,(z,o,v)=>"1 "+(o||"")+(EK[v]||v)):q})};
 const co=()=>{const A=[KR,BE,CO][w%3],a=st(A,w+3,20),r=F.map(f=>nl(hf((2.5+w*.07)*(f==.25?.4:f==.5?.6:1))));return a.map((s,i)=>s+" en "+r[i]+" km hardlopen")};
 return{k:SO[c],c,x:1,t:[()=>st(KR,w,40),()=>km(w),()=>st(CO,w,40),()=>tp(HH),()=>st(BE,w,40),co,()=>tp(FF)][c]()}}

export {ch,MS,SO};
