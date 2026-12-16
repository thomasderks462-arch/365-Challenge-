// Intro bij het openen: het logo bouwt zich op in 3D. Tikken slaat over.
import{Scene,PerspectiveCamera,WebGLRenderer,Shape,ExtrudeGeometry,ShapeGeometry,Mesh,MeshLambertMaterial,MeshBasicMaterial,BoxGeometry,CylinderGeometry,Group,HemisphereLight,DirectionalLight,CanvasTexture,SRGBColorSpace}from"three";
const X=x=>(x-256)/100,Y=y=>(256-y)/100,kl=x=>Math.max(0,Math.min(1,x)),uit=x=>1-Math.pow(1-x,3),veer=x=>x<=0?0:x>=1?1:1+2.7*Math.pow(x-1,3)+1.7*Math.pow(x-1,2),stuit=x=>{const n=7.5625,d=2.75;return x<1/d?n*x*x:x<2/d?n*(x-=1.5/d)*x+.75:x<2.5/d?n*(x-=2.25/d)*x+.9375:n*(x-=2.625/d)*x+.984375};
export function intro(el,still,klaar){
 const cv=el.querySelector("canvas");let gl,weg=0,raf=0;
 const eind=()=>{if(weg)return;weg=1;el.classList.add("weg");klaar();setTimeout(()=>{cancelAnimationFrame(raf);el.remove();gl?.dispose();gl?.forceContextLoss?.()},still?50:480)};
 el.addEventListener("pointerdown",eind);
 try{gl=new WebGLRenderer({canvas:cv,antialias:true,alpha:true})}catch{el.classList.add("plat","tekst");return setTimeout(eind,1300)}
 gl.setPixelRatio(Math.min(devicePixelRatio||1,2));const w=cv.clientWidth;gl.setSize(w,w,false);
 const S=new Scene(),cam=new PerspectiveCamera(32,1,.1,60);cam.position.set(0,.6,11);cam.lookAt(0,0,0);
 S.add(new HemisphereLight("#fff","#8a5a4a",2.1));const zl=new DirectionalLight("#fff0d8",2.4);zl.position.set(-4,6,8);S.add(zl);
 const L=new Group();S.add(L);const M=c=>new MeshLambertMaterial({color:c});
 const ext=(s,d,c,z)=>{const m=new Mesh(new ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:2,curveSegments:18}),M(c));m.position.z=z;return m};
 const poly=a=>{const s=new Shape();a.forEach(([x,y],i)=>s[i?"lineTo":"moveTo"](X(x),Y(y)));return s};
 const R=1.15,H=2.56,tegel=new Shape();tegel.moveTo(-H+R,-H);tegel.lineTo(H-R,-H);tegel.absarc(H-R,-H+R,R,-Math.PI/2,0);tegel.lineTo(H,H-R);tegel.absarc(H-R,H-R,R,0,Math.PI/2);tegel.lineTo(-H+R,H);tegel.absarc(-H+R,H-R,R,Math.PI/2,Math.PI);tegel.lineTo(-H,-H+R);tegel.absarc(-H+R,-H+R,R,Math.PI,Math.PI*1.5);
 L.add(ext(tegel,.5,"#0b4f63",-.54));
 const c=document.createElement("canvas");c.width=4;c.height=256;const x=c.getContext("2d"),g=x.createLinearGradient(0,0,0,256);[[0,"#0b4f63"],[.55,"#3b8d95"],[.85,"#ff8a65"],[1,"#ff8a65"]].forEach(k=>g.addColorStop(...k));x.fillStyle=g;x.fillRect(0,0,4,256);const tx=new CanvasTexture(c);tx.colorSpace=SRGBColorSpace;tx.repeat.set(1/5.12,1/5.12);tx.offset.set(.5,.5);
 const lucht=new Mesh(new ShapeGeometry(tegel,18),new MeshBasicMaterial({map:tx}));lucht.position.z=.005;L.add(lucht);
 const zon=new Mesh(new CylinderGeometry(.62,.62,.16,40),new MeshBasicMaterial({color:"#ffe3a3"}));zon.rotation.x=Math.PI/2;zon.position.set(X(352),Y(190),.1);L.add(zon);
 const berg=new Group();berg.position.y=Y(430);const bi=new Group();bi.position.y=-Y(430);berg.add(bi);L.add(berg);
 bi.add(ext(poly([[50,430],[250,110],[290,430]]),.42,"#b9786a",.04),ext(poly([[250,110],[462,430],[290,430]]),.42,"#7a4a44",.04));
 const top=ext(poly([[250,106],[180,218],[222,244],[252,220],[286,250],[322,214]]),.1,"#fff8f0",.48);bi.add(top);
 const hv=new Shape();hv.moveTo(-H,Y(415));hv.bezierCurveTo(X(90),Y(375),X(170),Y(375),X(256),Y(400));hv.bezierCurveTo(X(340),Y(424),X(430),Y(418),H,Y(390));hv.lineTo(H,-H+R);hv.absarc(H-R,-H+R,R,0,-Math.PI/2,true);hv.lineTo(-H+R,-H);hv.absarc(-H+R,-H+R,R,-Math.PI/2,-Math.PI,true);
 const heuvel=ext(hv,.6,"#2f9a69",.04);L.add(heuvel);
 const tr=[[154,409],[242,365],[330,321]].map(([a,b])=>{const m=new Mesh(new BoxGeometry(.74,.34,.62),M("#ffd21f"));m.position.set(X(a),Y(b),.95);L.add(m);return m});const ty=tr.map(m=>m.position.y);
 const zet=t=>{const p=uit(kl(t/1.05));L.rotation.y=(1-p)*-5.2+(t>1?Math.sin((t-1)*1.9)*.5*kl((t-1)/.5):0);L.rotation.x=(1-p)*.7+(t>1?Math.sin((t-1)*1.4)*.1:0);L.scale.setScalar(Math.max(.001,.15+.85*veer(kl(t/.9))));
  heuvel.position.y=-1.2*(1-uit(kl((t-.5)/.45)));heuvel.visible=t>.5;berg.scale.y=Math.max(.001,veer(kl((t-.7)/.5)));berg.visible=t>.7;top.scale.z=Math.max(.001,veer(kl((t-1.1)/.3)));
  zon.position.y=Y(190)-1.5*(1-uit(kl((t-.85)/.7)));zon.visible=t>.85;
  tr.forEach((m,i)=>{const q=kl((t-1.2-i*.17)/.42);m.visible=q>0;m.position.y=ty[i]+2.6*(1-stuit(q));m.rotation.y=(1-q)*1.5})};
 const tekst=()=>el.classList.add("tekst");
 if(still){zet(9);L.rotation.set(0,0,0);gl.render(S,cam);tekst();return setTimeout(eind,1200)}
 let b=0;const tik=n=>{raf=requestAnimationFrame(tik);b=b||n;const t=(n-b)/1000;zet(t);if(t>1.8)tekst();if(t>3.2)eind();gl.render(S,cam)};raf=requestAnimationFrame(tik);
 return{zet:t=>{cancelAnimationFrame(raf);zet(t);if(t>1.8)tekst();gl.render(S,cam)}}}
