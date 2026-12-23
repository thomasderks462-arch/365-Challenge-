// De 3D-berg: 365 treden omhoog, de spelers staan op hun eigen trede.
import{Scene,PerspectiveCamera,WebGLRenderer,Fog,CanvasTexture,SRGBColorSpace,BufferGeometry,Float32BufferAttribute,MeshLambertMaterial,MeshBasicMaterial,Mesh,InstancedMesh,BoxGeometry,ConeGeometry,SphereGeometry,IcosahedronGeometry,CapsuleGeometry,CylinderGeometry,CircleGeometry,Group,Object3D,Color,DirectionalLight,HemisphereLight,Vector3,PCFShadowMap}from"three";
const R=17,H=24,T=6,TAU=Math.PI*2,rnd=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};
const rad=t=>15.4*Math.pow(1-t,.85)+1,hgt=r=>H*Math.pow(Math.max(0,1-r/R),1.45);
export const step=n=>{const t=Math.max(0,Math.min(365,n))/365,r=rad(t),a=t*T*TAU;return{a,r,x:Math.cos(a)*r,z:Math.sin(a)*r,y:hgt(r)+.22}};
const mat=(c,o)=>new MeshLambertMaterial({color:c,flatShading:true,...o});
export function berg(cv,labels,still){
 const gl=new WebGLRenderer({canvas:cv,antialias:true,powerPreference:"low-power"});gl.setPixelRatio(Math.min(devicePixelRatio||1,2));gl.shadowMap.enabled=true;gl.shadowMap.type=PCFShadowMap;
 const S=new Scene(),cam=new PerspectiveCamera(42,1,.1,220);
 const g=document.createElement("canvas");g.width=4;g.height=256;const x=g.getContext("2d"),q=x.createLinearGradient(0,0,0,256);[[0,"#0b4f63"],[.4,"#3b8d95"],[.62,"#f3b48b"],[.75,"#ff8a65"],[1,"#ff8a65"]].forEach(c=>q.addColorStop(...c));x.fillStyle=q;x.fillRect(0,0,4,256);
 const bg=new CanvasTexture(g);bg.colorSpace=SRGBColorSpace;S.background=bg;S.fog=new Fog("#e79a78",34,110);
 S.add(new HemisphereLight("#cfeeff","#8a4a3a",1.7));const sun=new DirectionalLight("#ffd9a8",3);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:60});sun.shadow.bias=-.002;S.add(sun,sun.target);
 // berg
 const N=96,M=46,P=[],near=(a,r)=>{let d=9;for(let k=-1;k<=T;k++){const t=(a/TAU+k)/T;if(t>=0&&t<=1)d=Math.min(d,Math.abs(r-rad(t)))}return d};
 const pt=(i,j)=>{i%=N;const a=i/N*TAU,r=Math.pow(1-j/M,.9)*19,d=near(a,r),w=Math.min(1,Math.max(0,(d-.45)/.8));const n=(rnd(i,j)-.45)*1.5*w*(j<M?1:0);return[Math.cos(a)*r,(r>R?0:hgt(r))+n-(d<.45?.05:0)-(r>R?.4:0),Math.sin(a)*r]};
 const pos=[],col=[],C=new Color(),tri=(a,b,c)=>{const y=(a[1]+b[1]+c[1])/3,k=rnd(a[0],c[2]);pos.push(...a,...b,...c);C.set(y<3.2+k*1.5?(k>.5?"#2f8f63":"#37a06c"):y<13+k*3?(k>.5?"#a4695a":"#8d584f"):(k>.4?"#fff4ea":"#e8dfe6"));for(let i=0;i<3;i++)col.push(C.r,C.g,C.b)};
 for(let j=0;j<M;j++)for(let i=0;i<N;i++){const a=pt(i,j),b=pt(i+1,j),c=pt(i,j+1),d=pt(i+1,j+1);tri(a,c,b);tri(b,c,d)}
 const G=new BufferGeometry();G.setAttribute("position",new Float32BufferAttribute(pos,3));G.setAttribute("color",new Float32BufferAttribute(col,3));G.computeVertexNormals();const mt=new Mesh(G,new MeshLambertMaterial({vertexColors:true}));mt.receiveShadow=true;mt.castShadow=true;S.add(mt);
 const gr=new Mesh(new CircleGeometry(140,40),mat("#2c7d5a"));gr.rotation.x=-Math.PI/2;gr.position.y=-.5;gr.receiveShadow=true;S.add(gr);
 const O=new Object3D(),hill=new InstancedMesh(new ConeGeometry(1,1,6),mat("#4b7f7a"),26);for(let i=0;i<26;i++){const a=i/26*TAU+rnd(i,1)*.2,r=55+rnd(i,2)*28,h=9+rnd(i,3)*15;O.position.set(Math.cos(a)*r,h/2-1,Math.sin(a)*r);O.scale.set(h*.95,h,h*.95);O.rotation.y=i;O.updateMatrix();hill.setMatrixAt(i,O.matrix)}S.add(hill);
 // bomen
 const tr=new InstancedMesh(new ConeGeometry(.45,1.5,6),mat("#176148"),260);let ti=0;for(let i=0;i<1400&&ti<260;i++){const a=rnd(i,5)*TAU,r=10+Math.pow(rnd(i,6),.8)*22;if(r<R+1&&near(a,r)<.75)continue;const s=.6+rnd(i,7)*.9;O.rotation.set(0,i,0);O.position.set(Math.cos(a)*r,(r<R?hgt(r):-.4)+s*.6,Math.sin(a)*r);O.scale.setScalar(s);O.updateMatrix();tr.setMatrixAt(ti++,O.matrix)}tr.count=ti;tr.castShadow=true;S.add(tr);O.rotation.set(0,0,0);
 // treden
 const st=new InstancedMesh(new BoxGeometry(1,.5,1),mat("#fff"),365);st.receiveShadow=true;for(let i=0;i<365;i++){const s=step(i+1),n=step(i+2),w=Math.max(.16,Math.hypot(n.x-s.x,n.z-s.z)*.8)||.2;O.position.set(s.x,s.y-.25,s.z);O.rotation.y=-s.a;O.scale.set(.8,1,w);O.updateMatrix();st.setMatrixAt(i,O.matrix);st.setColorAt(i,C.set("#d9c0ae"))}S.add(st);O.rotation.y=0;
 // vlaggen
 for(const d of[50,100,150,200,250,300,365]){const s=step(d),f=new Group(),p=new Mesh(new CylinderGeometry(.04,.04,1.8,6),mat("#fff")),v=new Mesh(new BoxGeometry(.75,.42,.04),mat("#ff5a36"));p.position.y=.9;v.position.set(.39,1.55,0);f.add(p,v);const o=s.r+.55;f.position.set(Math.cos(s.a)*o,s.y-.15,Math.sin(s.a)*o);f.rotation.y=-s.a+Math.PI/2;S.add(f)}
 // zon en wolken
 const zon=new Mesh(new IcosahedronGeometry(7,2),new MeshBasicMaterial({color:"#ffe3a3",fog:false}));S.add(zon);
 const wo=new Group(),wm=new MeshLambertMaterial({color:"#fff",emissive:"#d9b3a8",emissiveIntensity:.55}),wg=new SphereGeometry(1,14,10);S.add(wo);
 const wolk=n=>{wo.clear();const s=step(Math.min(365,n+45)),im=new InstancedMesh(wg,wm,170);for(let i=0;i<170;i++){const a=rnd(i,11)*TAU,f=rnd(i,12),y=s.y+1+f*Math.max(1,H-5-s.y),r=Math.max(0,R*(1-Math.pow(Math.min(1,Math.max(0,y/H)),1/1.45)))+rnd(i,13)*2.6,k=1.1+rnd(i,14)*1.7;O.position.set(Math.cos(a)*r,y,Math.sin(a)*r);O.scale.set(k*1.35,k*.8,k*1.35);O.updateMatrix();im.setMatrixAt(i,O.matrix)}wo.add(im)};
 // spelers
 const pop=(c,i)=>{const g=new Group(),m=mat(c,{flatShading:false}),sk=mat("#f0b993",{flatShading:false}),dk=mat("#1b2b31"),add=(ge,ma,x,y,z)=>{const o=new Mesh(ge,ma);o.position.set(x,y,z);o.castShadow=true;g.add(o);return o};
  add(new CapsuleGeometry(.2,.3,4,12),m,0,.62,0);add(new SphereGeometry(.2,16,12),sk,0,1.12,0);[-1,1].forEach(s=>add(new SphereGeometry(.028,8,6),dk,s*.075,1.11,.185));const cap=add(new SphereGeometry(.215,16,8,0,TAU,0,1.5),m,0,1.15,0);cap.rotation.x=-.15;add(new BoxGeometry(.3,.36,.18),dk,0,.68,-.24);
  g.l=[-1,1].map(s=>add(new CapsuleGeometry(.075,.2,3,8),dk,s*.11,.2,0));g.h=[-1,1].map(s=>{const o=add(new CapsuleGeometry(.06,.26,3,8),m,s*.28,.66,.02);o.rotation.z=s*.35;return o});g.scale.setScalar(1.12);S.add(g);g.n=null;g.off=i%2?.24:-.2;return g};
 let W=[],me=0,far=0,F=0,drag=0,vel=0,today=1,conf=null,ct=0,on=true,dirty=2,w=0,h=0;
 const COL=["#2f8cff","#ededed","#ff6b8a","#5be39a"],v=new Vector3(),A=n=>step(Math.max(.6,n));
 const set=(ps,mi,day)=>{today=Math.max(1,Math.min(365,day));wolk(today);me=Math.max(0,mi);
  ps.forEach((p,i)=>{if(!W[i]){const g=pop(COL[i%4],i);const l=document.createElement("span");l.style.setProperty("--c",COL[i%4]);l.style.color=i%4===0?"#fff":"#111";labels.append(l);W[i]={g,l,n:p.n}}if(W[i].to!=null&&W[i].to!==p.n&&!still)W[i].walk=1;W[i].to=p.n;if(still)W[i].n=p.n;W[i].l.textContent=p.name});
  while(W.length>ps.length){const o=W.pop();S.remove(o.g);o.l.remove()}
  for(let i=0;i<365;i++)st.setColorAt(i,C.set(i+1===today?"#ff5a36":W[me]&&i+1<=ps[me].n?COL[me%4]:"#d9c0ae"));st.instanceColor.needsUpdate=true;dirty=2};
 const boem=()=>{if(still)return;if(conf)S.remove(conf.m);const m=new InstancedMesh(new BoxGeometry(.12,.12,.03),new MeshBasicMaterial(),90),s=A(W[me]?.to||1),d=[];for(let i=0;i<90;i++){m.setColorAt(i,C.set([...COL,"#ff5a36","#fff"][i%6]));d.push([s.x,s.y+1.2,s.z,(Math.random()-.5)*5,3+Math.random()*5,(Math.random()-.5)*5])}m.frustumCulled=false;S.add(m);conf={m,d};ct=0};
 const size=()=>{w=cv.clientWidth;h=cv.clientHeight;if(!w||!h)return;gl.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();dirty=2};const ro=new ResizeObserver(size);ro.observe(cv);
 let px=null;cv.addEventListener("pointerdown",e=>{px=e.clientX;cv.setPointerCapture(e.pointerId)});cv.addEventListener("pointermove",e=>{if(px==null)return;const d=(e.clientX-px)*.008;px=e.clientX;drag+=d;vel=d;dirty=2});const up=()=>px=null;cv.addEventListener("pointerup",up);cv.addEventListener("pointercancel",up);
 let last=0;const tick=now=>{requestAnimationFrame(tick);if(!on||document.hidden||!w)return;const dt=Math.min(.05,(now-last)/1000);last=now;if(still&&!dirty)return;dirty=Math.max(0,dirty-1);
  far+=(F-far)*(still?1:Math.min(1,dt*4));if(px==null&&!still){drag+=vel;vel*=.93;if(F<.5&&Math.abs(vel)<.001)drag*=1-dt*.4;if(F>.5)drag+=dt*.06}
  W.forEach((p,i)=>{const d=p.to-p.n,mv=Math.abs(d)>.01;if(mv)p.n+=Math.sign(d)*Math.min(Math.abs(d),dt*Math.max(.9,Math.abs(d)*1.2));const s=A(p.n),ph=mv?Math.abs(Math.sin(now*.011)):Math.sin(now*.002+i*2)*.03,r=s.r+p.g.off;p.g.position.set(Math.cos(s.a)*r,s.y+(mv?ph*.35:0),Math.sin(s.a)*r);p.g.rotation.y=-s.a+(mv?0:Math.PI/2-.35);p.g.scale.y=1.12+(mv?0:ph);const sw=mv?Math.sin(now*.011)*.7:0;p.g.l[0].rotation.x=sw;p.g.l[1].rotation.x=-sw;p.g.h[0].rotation.x=-sw;p.g.h[1].rotation.x=sw});
  const f=W[me]?A(W[me].n):A(1),a=f.a-.28+drag,nr=f.r+7.4,d=nr+(46-nr)*far,cy=(f.y+2.6)*(1-far)+17*far,ly=(f.y+.75)*(1-far)+10.5*far,lk=1-far;
  cam.position.set(Math.cos(a)*d,cy,Math.sin(a)*d);cam.lookAt(f.x*lk,ly,f.z*lk);
  const b=a+Math.PI+.42;zon.position.set(Math.cos(b)*95,15+far*4,Math.sin(b)*95);sun.target.position.set(f.x*lk,f.y,f.z*lk);sun.position.set(f.x*lk+Math.cos(a-1)*18,f.y+20,f.z*lk+Math.sin(a-1)*18);const e=far>.5?26:9;if(sun.shadow.camera.right!==e){Object.assign(sun.shadow.camera,{left:-e,right:e,top:e,bottom:-e});sun.shadow.camera.updateProjectionMatrix()}
  wo.rotation.y=still?0:now*.00002;
  if(conf){ct+=dt;conf.d.forEach((c,i)=>{c[4]-=9*dt;c[0]+=c[3]*dt;c[1]+=c[4]*dt;c[2]+=c[5]*dt;O.position.set(c[0],c[1],c[2]);O.rotation.set(ct*5+i,ct*3+i,0);O.scale.setScalar(1);O.updateMatrix();conf.m.setMatrixAt(i,O.matrix)});conf.m.instanceMatrix.needsUpdate=true;O.rotation.set(0,0,0);if(ct>2.6){S.remove(conf.m);conf.m.dispose();conf=null}}
  gl.render(S,cam);
  let ys=[];W.forEach(p=>{v.copy(p.g.position);v.y+=1.65+far;v.project(cam);let X=(v.x*.5+.5)*w,Y=(-v.y*.5+.5)*h;for(const o of ys)if(Math.abs(o[0]-X)<80&&Math.abs(o[1]-Y)<26)Y=o[1]-27;ys.push([X,Y]);p.l.style.transform=`translate(${X}px,${Y}px) translate(-50%,-100%)`;p.l.hidden=v.z>1||X<0||X>w})};
 size();requestAnimationFrame(tick);
 return{set,boem,far(b){F=b?1:0;drag=0;dirty=3},get isFar(){return F>0},show(b){on=b;dirty=3}}}
