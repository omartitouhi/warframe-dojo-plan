{
const $=s=>document.querySelector(s);
const host=$('#v3d'),cv=$('#v3dc'),cap=$('#v3dcap'),lb=$('#v3dlbl');
const ok=window.THREE&&THREE.OrbitControls&&(()=>{try{return !!document.createElement('canvas').getContext('webgl')}catch(e){return false}})();
if(!ok){host.classList.add('off');document.querySelectorAll('.shot').forEach(b=>b.remove())}else{
const SP=62,PS=1.25,BLOOM=!!(THREE.EffectComposer&&THREE.UnrealBloomPass&&THREE.RenderPass);
// ---------- geometry and materials ----------
const G={box:new THREE.BoxGeometry(1,1,1),cyl:new THREE.CylinderGeometry(1,1,1,14),cyl6:new THREE.CylinderGeometry(1,1,1,6),cone:new THREE.ConeGeometry(1,1,14),sph:new THREE.IcosahedronGeometry(1,2),lo:new THREE.IcosahedronGeometry(1,0),dod:new THREE.DodecahedronGeometry(1),tor:new THREE.TorusGeometry(1,.14,8,32),pl:new THREE.PlaneGeometry(1,1),disc:new THREE.CylinderGeometry(1,1,1,32),half:new THREE.CylinderGeometry(1,1,1,32,1,false,0,Math.PI),cap:new THREE.SphereGeometry(1,16,8,0,Math.PI*2,0,Math.PI/2)};
const MC=new Map(),GOLD=new Set(['#d4a849','#c9a24a','#d4a84a','#e6c66a','#b08a3a','#8a6a3a']);
// ---------- surface textures: drawn in code, tileable, mapped in world space so they never stretch ----------
const TEX={};
function tex(kind){if(TEX[kind])return TEX[kind];const N=256,cv2=document.createElement('canvas');cv2.width=cv2.height=N;const x=cv2.getContext('2d'),d=x.createImageData(N,N),D=d.data,rnd=rng(kind.length*7919+kind.charCodeAt(0)*31);
 const grid=(fx,fy=fx)=>{const g=Float32Array.from({length:fx*fy},rnd);return(u,v)=>{const X=u*fx,Y=v*fy,x0=Math.floor(X),y0=Math.floor(Y),sx=(X-x0)*(X-x0)*(3-2*(X-x0)),sy=(Y-y0)*(Y-y0)*(3-2*(Y-y0)),a=(i,j)=>g[(((j%fy)+fy)%fy)*fx+(((i%fx)+fx)%fx)];
  return(a(x0,y0)*(1-sx)+a(x0+1,y0)*sx)*(1-sy)+(a(x0,y0+1)*(1-sx)+a(x0+1,y0+1)*sx)*sy}};
 const n4=grid(4),n8=grid(8),n16=grid(16),n32=grid(32),n64=grid(64),str=grid(2,48),str2=grid(4,128),fbm=(u,v)=>n4(u,v)*.38+n8(u,v)*.26+n16(u,v)*.18+n32(u,v)*.11+n64(u,v)*.07;
 const T=new Float32Array(N*N);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const u=i/N,v=j/N;let t;
  if(kind==='wood'){const w=Math.sin((v*6+fbm(u,v)*2.6)*Math.PI*2);t=.8+.14*w*w+.1*(str(u,v)-.5)+.06*(str2(u,v)-.5);if(n16(u,v)>.86)t-=.18*(n16(u,v)-.86)/.14}
  else if(kind==='metal'){t=.9+.07*(str2(v,u)-.5)+.06*(n16(u,v)-.5);const pu=(u*2)%1,pv=(v*2)%1;if(pu<.012||pv<.012)t=.55;else if(pu<.03||pv<.03)t+=.08;const ru=(u*4)%1,rv=(v*4)%1;if((pu<.06||pv<.06)&&Math.hypot(ru-.5,rv-.5)<.05&&(pu<.06?ru:rv)>0)t=Math.min(t,.7)}
  else if(kind==='stone'){t=.78+.32*(fbm(u,v)-.5)+.1*(n64(u,v)-.5);if(n64(u+.3,v)>.83)t-=.12}
  else if(kind==='fabric'){const a=Math.sin(u*N*Math.PI/2),b=Math.sin(v*N*Math.PI/2);t=.86+.08*(((i>>1)+(j>>1))%2?a*a:b*b)+.08*(fbm(u,v)-.5)}
  else if(kind==='leaf'){t=.72+.5*(fbm(u,v)-.5)+.18*(n32(u+.5,v)>.6?1:0)-.1*(n64(u,v)>.7?1:0)}
  else if(kind==='gold'){t=.88+.18*(n32(u,v)-.5)+.08*(n64(u,v)-.5)}
  else if(kind==='tile'){const tu=(u*4)%1,tv=(v*4)%1,id=Math.floor(u*4)+Math.floor(v*4)*4,gr=tu<.025||tv<.025||tu>.975||tv>.975;t=gr?.62:.86+.08*Math.sin(id*12.9898)+.14*(fbm(u,v)-.5)}
  else if(kind==='panel'){const pu=(u*3)%1;t=.84+.1*(fbm(u,v)-.5);if(pu<.012)t=.6;else if(pu<.03)t+=.07;if(Math.abs(v-.5)<.006)t=.62;if(Math.abs(v-.5)<.04&&Math.abs(v-.5)>.01)t-=.05}
  else t=.9+.12*(fbm(u,v)-.5);
  T[j*N+i]=t}
 let mean=0;T.forEach(v=>mean+=v);mean/=T.length;const k=.92/mean;
 for(let p=0;p<N*N;p++){const v=Math.max(0,Math.min(255,T[p]*k*255));D[p*4]=D[p*4+1]=D[p*4+2]=v;D[p*4+3]=255}
 x.putImageData(d,0,0);const t=new THREE.CanvasTexture(cv2);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return TEX[kind]=t}
// texture size in world units per repeat
const TPS={wood:3,metal:4,stone:4,fabric:1.6,leaf:3,gold:2.5,paint:4,tile:8,panel:14};
function kindOf(c){if(GOLD.has(c))return'gold';const h={};new THREE.Color(c).getHSL(h);const H=h.h*360,S=h.s,L=h.l;
 if(S>.2&&H>70&&H<170&&L<.72)return'leaf';if(H>=14&&H<=50&&S>.15&&S<.7&&L>.12&&L<.56)return'wood';
 if(S<.14)return L>.62?'stone':'metal';if(S<.3&&H>180&&H<260)return'metal';if(L>.66)return'stone';return'fabric'}
function triplanar(m,kind){m.map=tex(kind);m.userData.tp=1/TPS[kind];
 m.onBeforeCompile=sh=>{sh.uniforms.uTp={value:m.userData.tp};
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vTpP;varying vec3 vTpN;').replace('#include <worldpos_vertex>',`#include <worldpos_vertex>
  vec4 tpW=vec4(transformed,1.0);vec3 tpN=objectNormal;
  #ifdef USE_INSTANCING
  tpW=instanceMatrix*tpW;tpN=mat3(instanceMatrix)*tpN;
  #endif
  tpW=modelMatrix*tpW;vTpP=tpW.xyz;vTpN=normalize(mat3(modelMatrix)*tpN);`);
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vTpP;varying vec3 vTpN;uniform float uTp;').replace('#include <map_fragment>',`#ifdef USE_MAP
  vec3 tpB=pow(abs(vTpN),vec3(4.0));tpB/=(tpB.x+tpB.y+tpB.z);vec3 tpQ=vTpP*uTp;
  vec4 texelColor=texture2D(map,tpQ.zy)*tpB.x+texture2D(map,tpQ.xz)*tpB.y+texture2D(map,tpQ.xy)*tpB.z;
  texelColor=mapTexelToLinear(texelColor);diffuseColor*=texelColor;
  #endif`)};
 m.customProgramCacheKey=()=>'triplanar';return m}
const ROUGH={wood:.68,metal:.42,stone:.82,fabric:.92,leaf:.8,gold:.32,tile:.6,panel:.75,paint:.6};
const mat=(c,e,o,kind)=>{const k=c+'|'+(e||0)+'|'+(o||1)+'|'+(kind||'');if(!MC.has(k)){const kd=kind||(e||o<1?null:kindOf(c)),gold=kd==='gold';
 const m=new THREE.MeshStandardMaterial({color:c,roughness:kd?ROUGH[kd]:.72,metalness:gold?.7:kd==='metal'?.35:.04,side:THREE.DoubleSide});
 if(e){m.emissive=new THREE.Color(c);m.emissiveIntensity=e*2.2}if(o<1){m.transparent=true;m.opacity=o;m.depthWrite=false}if(kd)triplanar(m,kd);MC.set(k,m)}return MC.get(k)};
const part=(grp,g,c,s,p,e,o,r)=>{const m=new THREE.Mesh(G[g],mat(c,e,o));m.scale.set(...s);m.position.set(...p);if(r)m.rotation.set(...r);grp.add(m);return m};
const mix=(a,b,t)=>'#'+new THREE.Color(a).lerp(new THREE.Color(b),t).getHexString();
// ---------- decoration models (front = +z) ----------
const PARTS={Fireflies:['#ffe680',50,1,9],Butterflies:['#ff9ad0',30,2,6],'Falling Leaves':['#d0602a',60,1,11],'Snow Falling':['#ffffff',110,1,14],'Embers Flowing':['#ff8a2a',70,.6,10],Bubbles:['#9af0ff',60,.6,12],'Cosmic Dust':['#cfd8ff',110,2,14],'Cloud Of Infested Spores':['#c4e04a',80,1.2,9],'Water Drips':['#9ad8ff',50,4,10],Sunburst:['#fff4c0',50,6,16]};
function prop(n,pal){
 const g=new THREE.Group(),A=pal[3],L=pal[4],T=pal[2];
 const fac=/Orokin|Entrati|Gold|Ayatan/.test(n)?'#d4a849':/Bronze|Incense/.test(n)?'#8a6a3a':/Grineer|Galleon|Fortress|Kuva|Queens|Lech|Cloning|Drop Pod|Dragon|Bulwark|Turret|Asteroid Saw/.test(n)?'#5c5f62':/Corpus|Holo|Parvos|Command|Auction|Commerce|Transaction|Display|Cryo|Containment|Control Station|Debtors|Light Bar|Safety/.test(n)?'#c8d0d8':/Infested|Blubber/.test(n)?'#9a5060':/Sentient|Narmer|Ossified|Hunhow/.test(n)?'#8a7868':/Duviri|Hamlet|Dominus|Artisan/.test(n)?'#b8a888':/Wooden|Driftwood|Log/.test(n)?'#8a6a48':/Solaris|Vallis/.test(n)?'#7a8088':/Ostron|Cetus/.test(n)?'#a87a4a':/Tenno|Ramu|Aru|Soru/.test(n)?'#e6dcc4':T;
 const cloth=/Red/.test(n)?'#b8302a':/Black/.test(n)?'#222':/White/.test(n)?'#eee':/Purple/.test(n)?'#7a3aa0':/Cetus|Blue|Ocean/.test(n)?'#3a6ab0':/Plains|Green/.test(n)?'#4a7a3a':A;
 const body=(f,c,s)=>{part(f,'cyl',c,[.32*s,.9*s,.26*s],[0,1.35*s,0]);part(f,'box',c,[.95*s,.22*s,.4*s],[0,1.75*s,0]);part(f,'cyl',c,[.12*s,.8*s,.12*s],[-.42*s,1.4*s,0],0,1,[0,0,.15]);part(f,'cyl',c,[.12*s,.8*s,.12*s],[.42*s,1.4*s,0],0,1,[0,0,-.15]);
  part(f,'cyl',c,[.14*s,.9*s,.14*s],[-.16*s,.45*s,0]);part(f,'cyl',c,[.14*s,.9*s,.14*s],[.16*s,.45*s,0]);part(f,'sph',c,[.26*s,.3*s,.26*s],[0,2.1*s,0])};
 const plinth=(h=.9,c='#d8d2c4')=>{part(g,'box',mix(c,'#000',.18),[1.85,.18,1.85],[0,.09,0]);part(g,'box',c,[1.55,h-.3,1.55],[0,.18+(h-.3)/2,0]);part(g,'box',mix(c,'#fff',.25),[1.75,.14,1.75],[0,h-.05,0]);part(g,'box',mix(c,'#000',.1),[1.62,.06,1.62],[0,h-.15,0])};
 const post=(h,c,r=.15)=>{const dk=mix(c,'#000',.25);part(g,'cyl',dk,[r*3,.16,r*3],[0,.08,0]);part(g,'cyl',c,[r*2.1,.22,r*2.1],[0,.27,0]);part(g,'cyl',c,[r,h-.4,r],[0,.38+(h-.4)/2,0]);part(g,'cyl',dk,[r*1.6,.12,r*1.6],[0,h*.55,0]);part(g,'cyl',dk,[r*1.8,.16,r*1.8],[0,h-.02,0])};
 const cush=(w,d,h,y,z=0,c=cloth,x=0)=>{part(g,'box',c,[w,h,d],[x,y,z]);part(g,'box',mix(c,'#000',.25),[w*1.01,h*.18,d*1.01],[x,y-h*.3,z])};
 let m;
 if(m=PARTS[n])return{particles:m};
 // working (interactive) pieces
 if(n==='Ascension Altar'){const st='#e8e2d2',gd='#d4a849';part(g,'disc',mix(st,'#000',.15),[3.4,.3,3.4],[0,.15,0]);part(g,'disc',st,[2.8,.3,2.8],[0,.45,0]);part(g,'disc',mix(st,'#fff',.2),[2.2,.3,2.2],[0,.75,0]);part(g,'tor',gd,[2.25,2.25,1],[0,.9,0],.3,1,[Math.PI/2,0,0]);
  for(let k=0;k<4;k++){const t=k*Math.PI/2+Math.PI/4,x=Math.cos(t)*2.6,z=Math.sin(t)*2.6;part(g,'box',st,[.4,2.6,.4],[x,1.6,z],0,1,[0,-t,0]);part(g,'cone',gd,[.3,.6,.3],[x,3.2,z],.3);part(g,'sph',L,[.14,.14,.14],[x,2.4,z],1.4)}
  part(g,'cyl',gd,[.5,.5,.5],[0,1.15,0],.25);part(g,'lo',A,[.55,.9,.55],[0,2.6,0],1.3);part(g,'tor',A,[.9,.9,.6],[0,2.6,0],1.2,1,[Math.PI/2,0,0]);part(g,'cone',A,[1.1,2.2,1.1],[0,2,0],.6,.12,[Math.PI,0,0]);return{g}}
 if(n==='Treasury'){const mt='#3a3f48',gd='#d4a849';part(g,'cyl6',mix(mt,'#000',.2),[1.6,.3,1.6],[0,.15,0]);part(g,'cyl6',mt,[1.25,3.4,1.25],[0,2,0]);for(const y of[.6,1.9,3.2])part(g,'cyl6',gd,[1.32,.18,1.32],[0,y,0],.25);
  part(g,'cyl6',mix(mt,'#fff',.15),[1.45,.3,1.45],[0,3.85,0]);part(g,'cone',gd,[1,.8,1],[0,4.4,0],.3,1,[0,Math.PI/6,0]);part(g,'sph',L,[.25,.25,.25],[0,4.95,0],1.4);
  part(g,'box','#1a1d22',[.9,.12,.2],[0,2.6,1.12]);part(g,'box',A,[.7,.05,.22],[0,2.6,1.14],1.4);part(g,'disc',gd,[.42,.08,.42],[0,1.25,1.13],.3,1,[Math.PI/2,0,0]);part(g,'tor',gd,[.42,.42,.5],[0,1.25,1.15],.3);return{g}}
 if(n==='Trading Post'){const mt='#d8dde2',dk='#3a3f48';part(g,'disc',dk,[3,.2,3],[0,.1,0]);part(g,'tor',A,[2.9,2.9,.8],[0,.2,0],1.1,1,[Math.PI/2,0,0]);
  for(const z of[-1.3,1.3]){const f2=z<0?1:-1;part(g,'box',mt,[1.5,1.2,.8],[0,.8,z]);part(g,'box',dk,[1.3,.08,.6],[0,1.44,z]);part(g,'box','#6ad0ff',[1.1,.6,.05],[0,1.75,z+f2*.1],1.2,1,[f2*.45,0,0])}
  part(g,'cyl',dk,[.22,2.6,.22],[0,1.3,0]);part(g,'sph',A,[.45,.45,.45],[0,2.85,0],1.3);part(g,'tor',A,[.8,.8,.5],[0,2.85,0],1.2,1,[Math.PI/2,0,0]);part(g,'tor',A,[.8,.8,.5],[0,2.85,0],1.2,1,[0,0,Math.PI/2]);return{g}}
 if(n==='Transporter'){const mt='#c8d0d8',dk='#2a2f36';part(g,'disc',dk,[2.4,.25,2.4],[0,.12,0]);part(g,'disc',mt,[2,.15,2],[0,.3,0]);part(g,'tor',A,[1.75,1.75,1],[0,.4,0],1.4,1,[Math.PI/2,0,0]);
  for(let k=0;k<3;k++){const t=k*2.094;part(g,'box',mt,[.25,2.8,.35],[Math.cos(t)*2.15,1.5,Math.sin(t)*2.15],0,1,[0,-t,0]);part(g,'box',A,[.08,2.2,.37],[Math.cos(t)*2.12,1.5,Math.sin(t)*2.12],1.2,1,[0,-t,0])}
  part(g,'tor',mt,[2.15,2.15,1.2],[0,2.95,0],0,1,[Math.PI/2,0,0]);part(g,'cyl',A,[1.5,3,1.5],[0,1.8,0],.8,.16);return{g}}
 if(/^(Fog|Steam)$/.test(n)){if(n==='Steam')for(let i=0;i<4;i++)part(g,'sph','#ffffff',[.8+i*.35,1.4,.8+i*.35],[i*.5-.7,1.5+i*1.6,0],0,.16);return{g,haze:n==='Fog'}}
 if(/Light Rays|Light Cone/.test(n)){part(g,'cone',L,[4.5,16,4.5],[0,8,0],.7,.12,[Math.PI,0,0]);return{g}}
 if(/Energy Beam|Beacon/.test(n)){part(g,'cyl',L,[.35,26,.35],[0,13,0],1.2);part(g,'cyl',L,[.9,26,.9],[0,13,0],.6,.18);part(g,'disc','#3a4656',[1.6,.5,1.6],[0,.25,0]);return{g}}
 if(/Energy Ring/.test(n)){part(g,'tor',L,[3,3,3],[0,0,0],1.2,1,[Math.PI/2,0,0]);return{g,ring:1}}
 if(/Gravity Well/.test(n)){part(g,'tor','#cfe2ff',[4,4,4],[0,7,0],1,1,[Math.PI/2,0,0]);part(g,'tor','#cfe2ff',[2.6,2.6,2.6],[0,7,0],1,1,[Math.PI/2.4,0,0]);part(g,'sph','#202838',[1.5,1.5,1.5],[0,7,0]);return{g}}
 if(/Lightning/.test(n)){for(let i=0;i<4;i++)part(g,'box','#dff0ff',[.25,3.2,.25],[i%2?.8:-.2,13-i*2.8,0],1.4,1,[0,0,i%2?.5:-.5]);return{g}}
 if(/^Fire$|Fire Pit|Fire Trap|Torch Flame/.test(n)){if(/Pit/.test(n)){for(let i=0;i<8;i++)part(g,'lo','#6a6058',[.35,.25,.35],[Math.cos(i*.785)*1.2,.2,Math.sin(i*.785)*1.2])}part(g,'cone','#ff7a2a',[.8,1.8,.8],[0,1,0],1.2);part(g,'cone','#ffd04a',[.45,1.2,.45],[0,.8,0],1.4);return{g}}
 if(/Explorer|Gatherer|Relaxed|Trader Woman|Foreman|Hazard Worker|Rig Jockey|Dummy/.test(n)){const f=new THREE.Group();g.add(f);body(f,/Ostron/.test(n)?'#a8603a':/Dummy/.test(n)?'#b8a888':'#d08a3a',1);return{g}}
 if(/Prototaxite/.test(n)){const s=/Massive/.test(n)?2.4:/Large/.test(n)?1.6:1;part(g,'cyl','#b07080',[.5*s,7*s,.5*s],[0,3.5*s,0],0,1,/Twisted/.test(n)?[0,0,.25]:0);part(g,'cap','#d890a0',[2*s,1*s,2*s],[0,7*s,0]);part(g,'sph','#e8ff9a',[.25*s,.25*s,.25*s],[.8*s,6.9*s,0],1);return{g}}
 if(/Bamboo/.test(n)){for(let i=0;i<5;i++){const h=5+i*.8;part(g,'cyl','#7aa040',[.12,h,.12],[Math.cos(i*1.7)*.6,h/2,Math.sin(i*1.7)*.6]);part(g,'lo','#5a9a40',[.5,.25,.5],[Math.cos(i*1.7)*.6,h,Math.sin(i*1.7)*.6])}return{g}}
 if(/Tree/.test(n)){const s=/Intertwined/.test(n)?2.6:/Glowing/.test(n)?1.3:1,lean=/Leaning/.test(n)?.35:0;
  part(g,'cyl','#5a4030',[.42*s,5*s,.42*s],[lean*2*s,2.5*s,0],0,1,[0,0,-lean]);part(g,'cyl','#5a4030',[.75*s,.5*s,.75*s],[0,.25*s,0]);
  if(/Dead/.test(n)){part(g,'cyl','#5a4a40',[.15,3,.15],[.8,5,0],0,1,[0,0,-.8]);part(g,'cyl','#5a4a40',[.15,2.5,.15],[-.7,5.5,0],0,1,[0,0,.7]);part(g,'cyl','#5a4a40',[.1,2,.1],[0,5.6,.6],0,1,[.7,0,0]);return{g}}
  const c=/Cherry/.test(n)?'#f0a8c0':/Autumn/.test(n)?'#c8502a':/Spring/.test(n)?'#9ad070':/Glowing/.test(n)?'#6af0e0':/Summer/.test(n)?'#4f9a3a':'#5a8a3a',e=/Glowing/.test(n)?.8:0;
  [[0,5.6,0,2.6],[1.3,6.4,.5,1.8],[-1.2,6.2,-.4,1.9],[.2,7.2,-.8,1.6],[-.4,6.6,1.1,1.5]].forEach(([x,y,z,r])=>part(g,'sph',c,[r*s,r*.8*s,r*s],[(x+lean*5)*s,y*s,z*s],e));return{g}}
 if(/Planter/.test(n)){part(g,'cyl','#7a5a3e',[.8,.15,.8],[0,.07,0]);part(g,'cyl','#8a6a4a',[.75,.85,.75],[0,.55,0]);part(g,'tor','#6a4a30',[.76,.76,.9],[0,.98,0],0,1,[Math.PI/2,0,0]);part(g,'cyl','#3a2a1a',[.68,.05,.68],[0,.95,0]);
  part(g,'sph','#4f8a3a',[.7,.55,.7],[0,1.35,0]);part(g,'sph','#5f9a44',[.45,.45,.45],[.35,1.75,.15]);part(g,'sph','#447a34',[.4,.4,.4],[-.3,1.65,-.2]);return{g}}
 if(/Ivy/.test(n)){part(g,'disc','#3f7a3a',[2,.08,2],[0,.05,0]);for(let i=0;i<4;i++)part(g,'lo','#4f8a3a',[.5,.25,.5],[Math.cos(i*1.6)*1.1,.15,Math.sin(i*1.6)*1.1]);return{g}}
 if(/Vines/.test(n)){part(g,'box','#3f7a3a',[2.2,4.5,.15],[0,3.5,0]);for(let i=0;i<5;i++)part(g,'lo','#4f8a3a',[.45,.45,.25],[i*.5-1,1.6+i*.8,.1]);return{g}}
 if(/Reeds/.test(n)){for(let i=0;i<7;i++)part(g,'cone','#8aa060',[.1,2+i*.3,.1],[Math.cos(i*1.3)*.5,1+i*.15,Math.sin(i*1.3)*.5]);return{g}}
 if(/Bush|Flowers|Fern|Pods|Plant|Kathini|Gogalla|Dragonlily|Jadeleaf|Topiary/.test(n)){
  const c=/Gogalla/.test(n)?'#5af0e0':/Gold/.test(n)?'#e0b040':/Dragonlily|Jadeleaf/.test(n)?'#b8d0f0':/Flowers|Forest Flower/.test(n)?'#e07090':/Infested/.test(n)?'#b06a70':/Lilang/.test(n)?'#c0a050':/Spider|Palm|Broadleaf/.test(n)?'#5aa040':'#4f8a3a';
  const e=/Gogalla|Moonlight/.test(n)?.7:0,big=/Large/.test(n)?1.8:1;
  if(/Arch/.test(n)){part(g,'tor',c,[2.2,2.2,2.2],[0,0,0],e);for(let i=0;i<7;i++)part(g,'sph','#e07090',[.3,.3,.3],[Math.cos(i*.45)*2.2,Math.sin(i*.45)*2.2,0]);return{g}}
  if(/Topiary/.test(n)){part(g,'cyl','#8a6a4a',[.5,.5,.5],[0,.25,0]);part(g,'cyl','#5a4030',[.15,.8,.15],[0,.8,0]);part(g,'sph','#3f7a3a',[big,big,big],[0,1.2+big,0]);return{g}}
  if(/Row/.test(n)){for(let i=0;i<5;i++)part(g,'sph',c,[.45,.4,.45],[i*.9-1.8,.35,0],e);return{g}}
  const k=/Bush|Fern/.test(n)?4:3;for(let i=0;i<k;i++)part(g,'sph',c,[.6*big,.55*big,.6*big],[Math.cos(i*2.1)*.5,.5+(i===3?.4:0),Math.sin(i*2.1)*.5],e);
  if(/Flower|Dragonlily/.test(n))for(let i=0;i<5;i++)part(g,'sph',/Dragonlily/.test(n)?'#e8f0ff':'#ffd0e0',[.15,.15,.15],[Math.cos(i*1.25)*.7,.95,Math.sin(i*1.25)*.7],e);return{g}}
 if(/Koi Pond/.test(n)){part(g,'disc','#8a8070',[4.6,.4,4.6],[0,.2,0]);part(g,'disc','#3a8ab0',[4.2,.1,4.2],[0,.42,0],.15,.85);for(let i=0;i<4;i++)part(g,'sph',i%2?'#ffffff':'#ff8a3a',[.35,.12,.18],[Math.cos(i*1.6)*2,.5,Math.sin(i*1.6)*2]);for(let i=0;i<10;i++)part(g,'lo','#7a7468',[.5,.3,.5],[Math.cos(i*.63)*4.6,.35,Math.sin(i*.63)*4.6]);return{g}}
 if(/Fountain/.test(n)){const c=/Wooden/.test(n)?'#8a6a48':'#b0a898';part(g,'disc',c,[2.6,.7,2.6],[0,.35,0]);part(g,'disc','#4aa0c8',[2.3,.1,2.3],[0,.72,0],.2,.85);
  if(!/Baseless/.test(n)){part(g,'cyl',c,[.4,2.2,.4],[0,1.6,0]);part(g,'disc',c,[1.1,.25,1.1],[0,2.7,0]);part(g,'cone','#9ad8ff',[.9,1.2,.9],[0,3.3,0],.3,.55);part(g,'cyl','#9ad8ff',[1.05,2,1.05],[0,1.7,0],.2,.25)}return{g}}
 if(/Coolant \(Falls\)/.test(n)){part(g,'box','#6ad0ff',[5,10,.4],[0,5,0],.6,.7);part(g,'disc','#6ad0ff',[3,.1,3],[0,.1,1.5],.5,.7);part(g,'lo','#6a7480',[3,5,1.5],[0,5,-1]);return{g}}
 if(/Coolant \(River\)|Lake Bubbles/.test(n)){part(g,'box','#6ad0ff',[9,.1,2.5],[0,.08,0],.5,.75);return{g}}
 if(/Yin-Yang/.test(n)){part(g,'disc','#f4f0e8',[4,.2,4],[0,.1,0]);part(g,'half','#1a1a24',[4.02,.24,4.02],[0,.12,0]);part(g,'disc','#1a1a24',[.6,.26,.6],[0,.13,2]);part(g,'disc','#f4f0e8',[.6,.26,.6],[0,.13,-2]);return{g}}
 if(/Zen Sand Garden|Zen Garden Island/.test(n)){part(g,'box','#7a6650',[8,.35,6],[0,.17,0]);part(g,'box','#e8dcc0',[7.4,.37,5.4],[0,.19,0]);for(let i=0;i<5;i++)part(g,'box','#d8ccb0',[7,.02,.06],[0,.38,-2.2+i*1.1]);for(let i=0;i<3;i++)part(g,'dod','#7a7468',[.7+i*.2,.6+i*.2,.7+i*.2],[i*2-2,.6,i%2?1:-1]);if(/Island/.test(n))part(g,'sph','#4f8a3a',[1.2,.8,1.2],[0,1,0]);return{g}}
 if(/Medallion|Rug/.test(n)){if(/Rug/.test(n)){part(g,'box',cloth,[2,.05,3],[0,.03,0]);return{g}}part(g,'disc','#c9a24a',[3,.06,3],[0,.04,0],.15);part(g,'tor','#e6c66a',[2.3,2.3,1],[0,.08,0],.3,1,[Math.PI/2,0,0]);part(g,'disc',A,[1,.08,1],[0,.05,0],.2);return{g}}
 if(/Trim/.test(n)){part(g,'box',fac,[6,.3,.3],[0,.15,0],.25);return{g}}
 if(/[Bb]ells?\b|Chime/.test(n)){if(/Chime/.test(n)){post(3.2,'#8a6a48',.1);for(let i=0;i<5;i++)part(g,'cyl','#c9a24a',[.06,.8+i*.15,.06],[i*.2-.4,2.6,0]);return{g}}
  part(g,'box','#5a4030',[.25,4.5,.25],[-1,2.25,0]);part(g,'box','#5a4030',[.25,4.5,.25],[1,2.25,0]);part(g,'box','#5a4030',[2.6,.3,.3],[0,4.5,0]);part(g,'cone','#b08a3a',[.8,1.4,.8],[0,3.5,0]);part(g,'sph','#b08a3a',[.2,.2,.2],[0,2.8,0]);return{g}}
 if(/^Drum/.test(n)){part(g,'cyl','#8a3a2a',[.9,1.1,.9],[0,.75,0]);part(g,'disc','#e8dcc0',[.92,.05,.92],[0,1.32,0]);for(const x of[-.6,.6])part(g,'cyl','#5a4030',[.08,.5,.08],[x,.25,0]);return{g}}
 if(/Throne|Slipper Chair/.test(n)){const s=/Queens|Palace/.test(n)?1.6:1,c=/Queens/.test(n)?'#7a2a2a':'#c9a24a',fr=/Queens/.test(n)?'#2a2226':'#3a3a3a',cu=/Queens/.test(n)?'#b8302a':A;
  part(g,'box',fr,[2.6*s,.25*s,2.4*s],[0,.12*s,0]);part(g,'box',mix(fr,'#fff',.15),[2.3*s,.3*s,2.1*s],[0,.38*s,0]);part(g,'box',c,[1.7*s,.6*s,1.5*s],[0,.83*s,0]);
  part(g,'box',cu,[1.4*s,.22*s,1.25*s],[0,1.23*s,.08*s]);part(g,'box',c,[1.7*s,3.1*s,.32*s],[0,2.3*s,-.62*s]);part(g,'box',cu,[1.25*s,2.2*s,.12*s],[0,2.2*s,-.42*s]);
  for(const x of[-.85,.85]){part(g,'box',c,[.28*s,.25*s,1.5*s],[x*s,1.75*s,0]);part(g,'box',c,[.24*s,.6*s,.24*s],[x*s,1.4*s,.6*s]);part(g,'sph','#d4a849',[.18*s,.18*s,.18*s],[x*s,1.9*s,.68*s],.2);part(g,'cone','#d4a849',[.14*s,.5*s,.14*s],[x*s,4.05*s,-.62*s],.25)}
  part(g,'cone','#d4a849',[.28*s,.7*s,.28*s],[0,4.2*s,-.62*s],.3);part(g,'sph','#d4a849',[.32*s,.32*s,.12*s],[0,3.4*s,-.45*s],.35);return{g}}
 if(/Dominus Thrax Statue/.test(n)){if(/Bust/.test(n)){part(g,'box','#d8ccb0',[3.2,2.5,2],[0,1.25,0]);part(g,'sph','#d8ccb0',[1.2,1.4,1.2],[0,3.4,0]);part(g,'cone','#c9a24a',[1.3,1.4,1.3],[0,4.6,0])}else{part(g,'box','#d8ccb0',[1.6,1,2.4],[0,.5,0]);for(let i=0;i<4;i++)part(g,'box','#d8ccb0',[.35,.35,1.4],[i*.4-.6,.9,1.4],0,1,[.3,0,0])}return{g}}
 if(/Statue/.test(n)){const big=/Lech|Armored|Dragon|Turtle/.test(n)?1.5:/Incense/.test(n)?.5:1;plinth(.9);
  if(/Dog|Dragon|Turtle/.test(n)){part(g,'box',fac,[.9*big,1*big,1.6*big],[0,.9+.5*big,0]);part(g,'sph',fac,[.5*big,.5*big,.5*big],[0,.9+1.2*big,.7*big]);for(const x of[-.35,.35])for(const z of[-.6,.6])part(g,'cyl',fac,[.15*big,.5*big,.15*big],[x*big,.9+.2,z*big])}
  else if(/Incense/.test(n)){part(g,'cyl',fac,[.6,.8,.6],[0,1.3,0]);part(g,'cone',fac,[.6,.6,.6],[0,2,0])}
  else{const f=new THREE.Group();g.add(f);f.position.y=.9;body(f,fac,big)}return{g}}
 if(/Totem|Monolith|Worship Tower|Spire|Ceremonial Pillar/.test(n)){const s=/Monolith|Worship/.test(n)?1.5:1,c=/Ossified/.test(n)?'#e8dcc8':fac;part(g,'box',c,[1.1*s,6*s,.8*s],[0,3*s,0]);part(g,'box',mix(c,'#000',.2),[1.4*s,.6*s,1.1*s],[0,.3*s,0]);part(g,'cone',A,[.5*s,1*s,.5*s],[0,6.5*s,0],.7);part(g,'box',A,[.25*s,.25*s,.05*s],[0,4.5*s,.42*s],1);return{g}}
 if(/Shrine Base/.test(n)){plinth(1.1);return{g}}
 if(/Ayatan/.test(n)){part(g,'cyl','#d4a849',[.35,.6,.35],[0,.3,0],.2);part(g,'sph','#d4a849',[.5,.4,.5],[0,.85,0],.2);for(let i=0;i<4;i++)part(g,'sph',['#5ad0ff','#ff6a6a','#ffd04a','#9aff8a'][i],[.12,.12,.12],[Math.cos(i*1.57)*.4,.9,Math.sin(i*1.57)*.4],1);return{g}}
 if(/Shrine|Altar/.test(n)){const c=/Sentient/.test(n)?'#8a7868':'#7a2a2a';part(g,'box','#d8d2c4',[2.6,.6,2],[0,.3,0]);part(g,'box',c,[2,1.6,1.4],[0,1.4,0]);part(g,'cone',c,[1.8,1,1.8],[0,2.7,0],0,1,[0,Math.PI/4,0]);part(g,'sph',L,[.25,.25,.25],[0,1.4,.75],1.2);return{g}}
 if(/Railjack Monument/.test(n)){plinth(1.5,'#8a8f96');part(g,'cone','#c8d0d8',[1.2,5,1.2],[0,3,0],0,1,[Math.PI/2,0,0]);part(g,'box','#c8d0d8',[4,.2,1.4],[0,3,.5]);part(g,'sph',L,[.3,.3,.3],[0,3,-2.4],1.2);return{g}}
 if(/[Tt]roph|Floof|Dojo Remaster/.test(n)){if(/Floof/.test(n)){part(g,'sph','#f0e0f0',[.7,.6,.7],[0,.6,0]);part(g,'sph','#f0e0f0',[.4,.4,.4],[0,1.2,.3]);return{g}}
  plinth(1);part(g,'cyl','#d4a849',[.15,.4,.15],[0,1.2,0],.2);part(g,'cone','#d4a849',[.45,.7,.45],[0,1.75,0],.25,1,[Math.PI,0,0]);part(g,'tor','#d4a849',[.25,.25,.25],[.45,1.8,0],.2,1,[0,Math.PI/2,0]);part(g,'tor','#d4a849',[.25,.25,.25],[-.45,1.8,0],.2,1,[0,Math.PI/2,0]);return{g}}
 if(/Prex/.test(n)){part(g,'box','#3a3a3a',[.9,1.3,.04],[0,3,0]);part(g,'box',A,[.8,1.2,.05],[0,3,.02],.4);return{g}}
 if(/Noggle/.test(n)){[['#c8a0d0',-.5],['#90c8e0',0],['#e0b070',.5]].forEach(([c,x])=>{const f=new THREE.Group();f.position.x=x;g.add(f);part(f,'cyl',c,[.14,.35,.14],[0,.18,0]);part(f,'sph',c,[.24,.24,.24],[0,.55,0])});return{g}}
 if(/Tributa/.test(n)){plinth(1.2);part(g,'box','#2a2f36',[3.2,1.2,.12],[0,2.6,0]);part(g,'box',L,[3,1,.14],[0,2.6,0],1.2,.9);return{g,sign:1}}
 if(/Arrival Gate|Start Gate|Checkpoint Gate|End Gate/.test(n)){const c=/End/.test(n)?'#ff4a3a':/Check/.test(n)?'#ffb000':/Start/.test(n)?'#4aff8a':'#2aa79b';part(g,'box','#d8d2c4',[.7,6,.7],[-2.6,3,0]);part(g,'box','#d8d2c4',[.7,6,.7],[2.6,3,0]);part(g,'box',c,[6,.5,.5],[0,6.1,0],1.2);part(g,'pl',c,[4.6,5.6,1],[0,2.9,0],.9,.22);return{g}}
 if(/Lantern|Lamp|Light|Sconce|Torch|Fixture/.test(n)){
  if(/Light Bar/.test(n)){part(g,'box','#3a3a3a',[3.1,.25,.3],[0,.12,0]);part(g,'box',L,[3,.12,.2],[0,.28,0],1.4);return{g}}
  if(/Strung/.test(n)){part(g,'cyl','#5a4030',[.03,8,.03],[0,0,0],0,1,[0,0,Math.PI/2]);for(let i=0;i<7;i++)part(g,'sph','#ffb050',[.25,.32,.25],[i*1.2-3.6,-.4,0],1.2);return{g}}
  if(/Pillar With Lights/.test(n)){part(g,'box','#5c5f62',[.9,7,.9],[0,3.5,0]);for(let i=1;i<4;i++)part(g,'box','#ffb060',[.95,.25,.95],[0,i*1.8,0],1.3);return{g}}
  if(/Ceiling|Hanging|Sconce|Fixture/.test(n)){part(g,'cyl','#444',[.05,2,.05],[0,1.1,0]);part(g,'cone',/Sentient/.test(n)?'#8a7868':'#2a2f36',[.6,.4,.6],[0,.3,0]);part(g,'sph',L,[.4,.4,.4],[0,0,0],1.4);return{g,hang:1}}
  const h=/Stone Lantern|Aru|Soru|Grounded/.test(n)?1.6:/Ramu|Standard|Post|Stand|Workshop/.test(n)?4:/Torch/.test(n)?3:2.6;
  if(/Aru|Soru|Stone Lantern/.test(n)){part(g,'cyl','#b0a898',[.3,h,.3],[0,h/2,0]);part(g,'box','#b0a898',[1.1,.2,1.1],[0,h,0]);part(g,'box',L,[.6,.6,.6],[0,h+.35,0],1.2);part(g,'cone','#b0a898',[.9,.6,.9],[0,h+.95,0],0,1,[0,Math.PI/4,0]);return{g}}
  post(h,fac);if(/Ramu/.test(n)){part(g,'box','#e6dcc4',[.8,1.2,.8],[0,h+.4,0]);part(g,'box',L,[.6,1,.6],[0,h+.4,0],1.2,.9);for(const[x,z]of[[-.4,-.4],[.4,-.4],[-.4,.4],[.4,.4]])part(g,'box','#5a4030',[.08,1.3,.08],[x,h+.4,z]);part(g,'cone','#5a4030',[.75,.45,.75],[0,h+1.25,0],0,1,[0,Math.PI/4,0])}
  else if(/Torch/.test(n)){part(g,'cyl',mix(fac,'#000',.3),[.3,.35,.3],[0,h+.1,0]);part(g,'cone','#ff8a3a',[.32,.7,.32],[0,h+.6,0],1.3);part(g,'cone','#ffd04a',[.18,.45,.18],[0,h+.5,0],1.5)}
  else{const fr=mix(fac,'#000',.35);part(g,'cyl',fr,[.4,.1,.4],[0,h+.05,0]);part(g,'sph',L,[.32,.38,.32],[0,h+.45,0],1.3);for(let k=0;k<4;k++){const a=k*Math.PI/2+Math.PI/4;part(g,'box',fr,[.05,.75,.05],[Math.cos(a)*.36,h+.45,Math.sin(a)*.36])}part(g,'cone',fr,[.52,.4,.52],[0,h+1,0],0,1,[0,Math.PI/4,0]);part(g,'sph',fr,[.08,.08,.08],[0,h+1.25,0])}
  return{g}}
 if(/Archive Tower|Edifice Tower/.test(n)){part(g,'box','#f0e6cc',[4,22,4],[0,11,0]);for(let i=1;i<5;i++)part(g,'box','#d4a849',[4.3,.4,4.3],[0,i*4.4,0],.25);part(g,'cone','#d4a849',[2.4,4,2.4],[0,24,0],.3,1,[0,Math.PI/4,0]);return{g}}
 if(/Pillar|Column|Pole|Post|Spire/.test(n)){const h=/Galleon Spire/.test(n)?14:/Blubber/.test(n)?7:9,c=/Blubber/.test(n)?'#c07a78':fac,thin=/Pole|Post/.test(n),sq=/Galleon|Fortress|Tenno Pillar|Entrance/.test(n);
  part(g,sq?'box':'cyl',c,[thin?.2:.9,h,thin?.2:.9],[0,h/2,0]);if(!thin){part(g,'box',mix(c,'#000',.15),[2.1,.5,2.1],[0,.25,0]);part(g,'box',mix(c,'#000',.15),[2,.5,2],[0,h,0])}
  if(/Orokin|Entrati|Ornate/.test(n))part(g,'box','#d4a849',[2.1,.4,2.1],[0,h+.4,0],.3);if(/Tenno/.test(n))part(g,'box',A,[1.95,.2,1.95],[0,h-.6,0],.3);if(thin)part(g,'pl',cloth,[1.2,2,1],[.6,h-1.3,0]);return{g}}
 if(/Banner|Flag/.test(n)){const tall=/Large|Queens|Long|Standing/.test(n)?1.5:1;if(/Holographic/.test(n)){part(g,'disc','#3a3a3a',[.6,.2,.6],[0,.1,0]);part(g,'tor','#6ad0ff',[.6,.6,.6],[0,.22,0],1,1,[Math.PI/2,0,0]);part(g,'pl','#6ad0ff',[2*tall,4*tall,1],[0,3.5*tall,0],1,.55);return{g}}
  const h=6*tall,w=1.8*tall,bh=3.8*tall,top=h-.25,em=/Tenno/.test(n)?'#c9a24a':mix(cloth,'#fff',.45);post(h,'#3a3a3a',.1);
  part(g,'cyl','#3a3a3a',[.07,w+.5,.07],[0,top,.08],0,1,[0,0,Math.PI/2]);for(const x of[-(w/2+.3),w/2+.3])part(g,'sph','#c9a24a',[.14,.14,.14],[x,top,.08],.2);
  part(g,'box',cloth,[w,bh,.05],[0,top-bh/2-.1,.1]);part(g,'box',mix(cloth,'#000',.3),[w,.12,.06],[0,top-.18,.1]);part(g,'box',mix(cloth,'#000',.35),[.08,bh,.06],[-w/2+.1,top-bh/2-.1,.11]);part(g,'box',mix(cloth,'#000',.35),[.08,bh,.06],[w/2-.1,top-bh/2-.1,.11]);
  part(g,'cone',cloth,[w*.5,.7*tall,.05],[0,top-bh-.45*tall,.1],0,1,[Math.PI,0,0]);part(g,'disc',em,[.42*tall,.04,.42*tall],[0,top-bh*.38,.14],.25,1,[Math.PI/2,0,0]);part(g,'tor',em,[.55*tall,.55*tall,.4],[0,top-bh*.38,.14],.25);
  for(let k=0;k<7;k++)part(g,'box',mix(cloth,'#fff',.2),[.06,.35,.04],[-w/2+.2+k*(w-.4)/6,top-bh-.15,.1]);return{g}}
 if(/Energy Barrier/.test(n)){part(g,'sph','#6ae0ff',[2.4,2.4,2.4],[0,2.4,0],.7,.18);part(g,'tor','#6ae0ff',[2.4,2.4,2.4],[0,2.4,0],1,.6,[Math.PI/2,0,0]);return{g}}
 if(/Porthole/.test(n)){part(g,'tor','#5c5f62',[1.6,1.6,3],[0,0,0]);part(g,'disc','#2a6a8a',[1.5,.05,1.5],[0,0,0],.6,.6,[Math.PI/2,0,0]);for(let i=0;i<8;i++)part(g,'sph','#8a8f96',[.12,.12,.12],[Math.cos(i*.785)*1.6,Math.sin(i*.785)*1.6,.15]);return{g}}
 if(/Pergola/.test(n)){for(const[x,z]of[[-2,-2],[2,-2],[-2,2],[2,2]])part(g,'box','#e8e0d0',[.3,4,.3],[x,2,z]);for(let i=0;i<6;i++)part(g,'box','#e8e0d0',[5,.2,.25],[0,4.1,-2.2+i*.9]);part(g,'lo','#9ac08a',[2.5,.5,2.5],[0,4.4,0]);return{g}}
 if(/Fence/.test(n)){for(let i=0;i<4;i++)part(g,'box','#8a6a48',[.15,1.4,.15],[i-1.5,.7,0]);part(g,'box','#8a6a48',[3.4,.12,.1],[0,1.1,0]);part(g,'box','#8a6a48',[3.4,.12,.1],[0,.55,0]);return{g}}
 if(/Arch|Door|Frame/.test(n)){const s=/Triumphant|Tall|Amphitheater/.test(n)?1.6:1,c=/Debtors|Armored/.test(n)?'#5c5f62':fac;part(g,'box',c,[.7*s,5*s,.7*s],[-2.2*s,2.5*s,0]);part(g,'box',c,[.7*s,5*s,.7*s],[2.2*s,2.5*s,0]);part(g,'box',c,[5.6*s,.8*s,.9*s],[0,5.2*s,0]);
  if(/Garden|Tenno/.test(n)){part(g,'box',A,[6.4*s,.3*s,1.2*s],[0,5.8*s,0]);part(g,'box',A,[5.2*s,.25*s,.8*s],[0,4.6*s,0])}if(/Armored|Debtors/.test(n))part(g,'box','#3a3d40',[3.7*s,4.8*s,.3*s],[0,2.4*s,0]);return{g}}
 if(/Bridge/.test(n)){const l=/16m/.test(n)?14:6;part(g,'box',fac,[2.4,.4,l],[0,1,0]);part(g,'box',fac,[.15,1,l],[-1.1,1.6,0]);part(g,'box',fac,[.15,1,l],[1.1,1.6,0]);for(const z of[-l/2+.3,l/2-.3])for(const x of[-1.1,1.1])part(g,'box',fac,[.3,2,.3],[x,1,z]);return{g}}
 if(/Driftwood|Log/.test(n)){part(g,'cyl','#9a8060',[.35,3.5,.35],[0,.35,0],0,1,[0,0,Math.PI/2]);part(g,'cyl','#9a8060',[.15,1.2,.15],[.6,.6,.3],0,1,[.6,0,.4]);return{g}}
 if(/Rock|Cairn|Boulder|Glacier|Coral|Shard|Sculpture/.test(n)){
  if(/Cairn/.test(n)){for(let i=0;i<4;i++)part(g,'dod','#8a8478',[.8-i*.15,.4,.8-i*.15],[0,.35+i*.65,0]);return{g}}
  if(/Glacier/.test(n)){part(g,'cone','#cfe8ff',[2.2,6,2.2],[0,3,0],.25,.85);part(g,'cone','#e8f4ff',[1.2,4,1.2],[1.4,2,.4],.25,.85);return{g}}
  if(/Coral/.test(n)){for(let i=0;i<4;i++)part(g,'cone',i%2?'#ff8a6a':'#ff6aa0',[.6,4+i*1.5,.6],[Math.cos(i*1.6),(4+i*1.5)/2,Math.sin(i*1.6)],.35);return{g}}
  if(/Shard/.test(n)){for(let i=0;i<5;i++)part(g,'cone','#e8f0ff',[.4,2.5+i*.6,.4],[Math.cos(i*1.3)*.6,1.3,Math.sin(i*1.3)*.6],.45,1,[Math.cos(i)*.3,0,Math.sin(i)*.3]);return{g}}
  const s=/Wall/.test(n)?[5,4,1.6]:/Boulder|Martian/.test(n)?[2.2,1.8,2]:/Sculpture/.test(n)?[1,3,1]:[1.4,1.1,1.3],c=/Lua/.test(n)?'#e0e4ec':/Martian/.test(n)?'#a0583a':/Moss/.test(n)?'#6a7a50':'#8a8478';
  part(g,'dod',c,s,[0,s[1]*.7,0]);if(!/Sculpture|Wall/.test(n))part(g,'dod',c,[s[0]*.5,s[1]*.5,s[2]*.5],[s[0]*.9,s[1]*.35,s[2]*.3]);if(/Moss/.test(n))part(g,'cap','#4f8a3a',[s[0]*.8,s[1]*.4,s[2]*.8],[0,s[1]*1.25,0]);return{g}}
 if(/Bench|Table|Chair|Stool|Couch|Mattress|Seat/.test(n)){const c=/Orokin/.test(n)?'#f0e6cc':/Zariman/.test(n)?'#b8c0c8':fac,dk=mix(c,'#000',.28),lt=mix(c,'#fff',.18);
  if(/Mattress/.test(n)){part(g,'box','#5a6068',[2.2,.3,3.8],[0,.15,0]);for(const x of[-.95,.95])for(const z of[-1.75,1.75])part(g,'box','#3a3f46',[.2,.2,.2],[x,.05,z]);cush(2,3.6,.4,.5,0,c);part(g,'box','#e8e8f0',[1.6,.22,.7],[0,.82,-1.3]);part(g,'box',A,[2.06,.12,1.7],[0,.74,.75]);part(g,'box',mix(A,'#000',.2),[2.08,.14,.2],[0,.78,-.05]);return{g}}
  if(/Table/.test(n)){const w=/Ostron/.test(n)?5:2.6;part(g,'box',dk,[w,.08,1.6],[0,1.02,0]);part(g,'box',c,[w-.06,.14,1.54],[0,1.13,0]);part(g,'box',lt,[w-.3,.02,1.3],[0,1.21,0]);
   part(g,'box',dk,[w-.6,.22,.08],[0,.9,.6]);part(g,'box',dk,[w-.6,.22,.08],[0,.9,-.6]);for(const x of[-w/2+.3,w/2-.3]){part(g,'box',dk,[.08,.22,1.1],[x,.9,0]);for(const z of[-.6,.6]){part(g,'cyl',c,[.09,.95,.09],[x,.5,z]);part(g,'cyl',dk,[.13,.08,.13],[x,.04,z])}part(g,'box',dk,[.06,.06,1.2],[x,.25,0])}
   if(/Ostron/.test(n)){part(g,'cyl','#c8b088',[.3,.25,.3],[-1.2,1.33,.2]);part(g,'cyl','#8a6a48',[.22,.4,.22],[1,1.4,-.2]);part(g,'box','#b8402a',[.8,.05,.5],[0,1.24,0])}return{g}}
  if(/Stool/.test(n)){part(g,'cyl',c,[.42,.1,.42],[0,.98,0]);part(g,'cyl',cloth,[.38,.1,.38],[0,1.08,0]);for(let k=0;k<3;k++){const a=k*2.09;part(g,'cyl',dk,[.05,1,.05],[Math.cos(a)*.28,.48,Math.sin(a)*.28],0,1,[Math.sin(a)*.12,0,-Math.cos(a)*.12])}part(g,'tor',dk,[.27,.27,.3],[0,.4,0],0,1,[Math.PI/2,0,0]);return{g}}
  if(/Chair/.test(n)&&!/Lesson/.test(n)){part(g,'box',c,[1,.12,1],[0,.95,0]);part(g,'box',cloth,[.9,.12,.9],[0,1.06,.02]);for(const x of[-.42,.42])for(const z of[-.42,.42])part(g,'box',dk,[.09,.95,.09],[x,.47,z]);
   part(g,'box',dk,[.09,1.3,.09],[-.42,1.6,-.42]);part(g,'box',dk,[.09,1.3,.09],[.42,1.6,-.42]);part(g,'box',c,[.95,.7,.08],[0,1.75,-.44]);part(g,'box',cloth,[.75,.55,.06],[0,1.72,-.38]);part(g,'box',dk,[1,.1,.12],[0,2.2,-.44]);return{g}}
  const l=/4m|Hamlet|Mall/.test(n)?4:/Couch/.test(n)?3:2.6;
  if(/Couch|Booth/.test(n)){part(g,'box',dk,[l+.5,.35,1.3],[0,.3,0]);for(const x of[-l/2,l/2])for(const z of[-.5,.5])part(g,'cyl',dk,[.08,.15,.08],[x*.95,.07,z]);const nc=Math.max(2,Math.round(l/1.3));
   for(let k=0;k<nc;k++){const x=-l/2+l/nc*(k+.5);cush(l/nc-.06,1,.28,.62,.08,cloth,x);cush(l/nc-.08,.3,.9,1.15,-.45,cloth,x)}part(g,'box',c,[l+.5,1.25,.22],[0,.95,-.62]);for(const x of[-(l/2+.12),l/2+.12]){part(g,'box',c,[.26,.75,1.3],[x,.75,0]);part(g,'box',lt,[.3,.08,1.32],[x,1.14,0])}return{g}}
  // bench: slatted seat on two leg frames
  for(let k=0;k<3;k++)part(g,'box',k===1?c:lt,[l,.1,.28],[0,.68,(k-1)*.33]);part(g,'box',dk,[l-.1,.06,.06],[0,.6,.45]);part(g,'box',dk,[l-.1,.06,.06],[0,.6,-.45]);
  for(const x of[-l/2+.3,l/2-.3]){for(const z of[-.38,.38])part(g,'box',dk,[.12,.62,.12],[x,.31,z]);part(g,'box',dk,[.1,.1,.9],[x,.18,0]);part(g,'box',dk,[.14,.12,1],[x,.58,0])}
  if(/Lesson/.test(n)){part(g,'box',c,[l,1,.12],[0,1.25,-.45]);part(g,'box',dk,[l,.1,.16],[0,1.78,-.45])}return{g}}
 if(/Drop Pod/.test(n)){part(g,'cyl','#6a6a5a',[1.2,4,1.2],[0,2,0]);part(g,'cone','#8a4b22',[1.2,1.6,1.2],[0,4.8,0]);for(let i=0;i<3;i++)part(g,'box','#4a4d50',[.3,1.6,.9],[Math.cos(i*2.1)*1.2,.8,Math.sin(i*2.1)*1.2],0,1,[0,-i*2.1,0]);return{g}}
 if(/Cloning Pod|Containment/.test(n)){part(g,'cyl','#5c5f62',[1,.4,1],[0,.2,0]);part(g,'cyl',/Cloning/.test(n)?'#9ad03a':'#6ae0ff',[.9,3.2,.9],[0,2,0],.5,.45);part(g,'cyl','#5c5f62',[1,.4,1],[0,3.7,0]);part(g,'sph','#c09a8a',[.3,.5,.3],[0,2,0]);return{g}}
 if(/Cauldron/.test(n)){part(g,'cyl','#4a4d50',[1.6,1.6,1.6],[0,.8,0]);part(g,'disc','#9ad03a',[1.4,.05,1.4],[0,1.62,0],1);for(let i=0;i<3;i++)part(g,'cyl','#4a4d50',[.15,.6,.15],[Math.cos(i*2.1)*1.3,.2,Math.sin(i*2.1)*1.3]);return{g}}
 if(/Barrel/.test(n)){for(let i=0;i<3;i++)part(g,'cyl','#7a2a2a',[.5,1.3,.5],[i*1.05-1.05,.65,0]);part(g,'cyl','#7a2a2a',[.5,1.3,.5],[-.5,1.95,0]);part(g,'cyl','#7a2a2a',[.5,1.3,.5],[.5,1.95,0]);for(let i=0;i<3;i++)part(g,'tor','#c0302a',[.5,.5,.5],[i*1.05-1.05,.9,0],.5,1,[Math.PI/2,0,0]);return{g}}
 if(/Canopy|Stall|Awning|Shelter/.test(n)){for(const[x,z]of[[-1.8,-1.2],[1.8,-1.2],[-1.8,1.2],[1.8,1.2]])part(g,'box','#8a6a48',[.18,3,.18],[x,1.5,z]);part(g,'box',/Blue|Ocean/.test(n)?'#3a6ab0':/Green/.test(n)?'#4a8a4a':'#b8402a',[4.2,.15,3],[0,3.1,0],0,1,[.12,0,0]);if(/Stall|Shelter/.test(n)){part(g,'box','#a87a4a',[3.4,1,1],[0,.5,.6]);for(let i=0;i<4;i++)part(g,'lo',['#e0b040','#c0302a','#5aa040','#e07090'][i],[.3,.3,.3],[i*.8-1.2,1.15,.6])}return{g}}
 if(/Auction Platform|Cryo Platform|Command Platform/.test(n)){part(g,'disc','#c8d0d8',[3.4,.5,3.4],[0,.25,0]);part(g,'disc','#8a92a0',[2.6,.55,2.6],[0,.3,0]);part(g,'tor','#6ad0ff',[3.2,3.2,3.2],[0,.55,0],1.2,1,[Math.PI/2,0,0]);return{g}}
 if(/Screen|Billboard|Sign|Poster|Board|Icon/.test(n)){const neon=/Sign/.test(n),big=/Billboard/.test(n)?2:1,y=3.6*big,w=2.6*big,h=1.7*big;if(!/Poster/.test(n)){post(3*big,'#3a3a3a',.12);part(g,'box','#3a3a3a',[.5*big,.5*big,.3],[0,y-h/2-.1,-.12])}
  part(g,'box','#1e2024',[w,h,.16],[0,y,-.04]);part(g,'box',neon?A:/Poster|Icon/.test(n)?cloth:'#6ad0ff',[w-.24*big,h-.24*big,.04],[0,y,.06],neon||!/Poster|Icon/.test(n)?1:0);
  for(const[a,b,sx,sy]of[[0,h/2,w+.08,.1],[0,-h/2,w+.08,.1],[w/2,0,.1,h+.08],[-w/2,0,.1,h+.08]])part(g,'box','#4a4e56',[sx,sy,.2],[a,y+b,0]);if(!neon&&!/Poster|Icon/.test(n))for(let k=0;k<3;k++)part(g,'box','#d8f4ff',[w*.55-k*.3,.06,.02],[-w*.12+k*.15,y+h*.25-k*.28,.09],1.2);return{g}}
 if(/Cog/.test(n)){plinth(.8,'#6b4a2a');part(g,'tor','#d4a849',[.9,.9,2],[0,1.9,0],.2);for(let i=0;i<8;i++)part(g,'box','#d4a849',[.25,.3,.25],[Math.cos(i*.785)*1.05,1.9+Math.sin(i*.785)*1.05,0]);return{g}}
 if(/Machine|Vending|Console|Podium|Interface|Case|Locker|Container|Cart|Storage|Display Stand|Transaction|Control Station|Basket|Tank/.test(n)){
  if(/Tank/.test(n)){part(g,'cyl','#9aa0a8',[1.2,3,1.2],[0,1.5,0]);part(g,'cap','#9aa0a8',[1.2,.6,1.2],[0,3,0]);part(g,'box',A,[.3,.3,.1],[0,2,1.2],1);return{g}}
  if(/Basket/.test(n)){part(g,'cyl','#b08a5a',[.7,.8,.7],[0,.4,0]);part(g,'sph','#c0302a',[.5,.3,.5],[0,.8,0]);return{g}}
  const tall=/Locker|Vending|Machine/.test(n),wide=/Container/.test(n),W=wide?3:1.4,H=tall?2.6:1.2,Dp=wide?1.6:1,dk=mix(fac,'#000',.3);
  part(g,'box',dk,[W*.94,.15,Dp*.94],[0,.07,0]);part(g,'box',fac,[W,H-.15,Dp],[0,.15+(H-.15)/2,0]);part(g,'box',mix(fac,'#fff',.15),[W+.06,.08,Dp+.06],[0,H+.02,0]);
  if(tall||wide){part(g,'box',dk,[W*.82,H*.36,.03],[0,H*.32,Dp/2+.01]);part(g,'box',mix(fac,'#000',.12),[W*.82,H*.3,.03],[0,H*.72,Dp/2+.01]);part(g,'box','#c8ccd2',[.08,.4,.06],[W*.32,H*.55,Dp/2+.04])}
  if(wide)for(const x of[-1,1])for(let k=0;k<4;k++)part(g,'box',dk,[.06,H*.85,.04],[x*(.4+k*.3),H/2,Dp/2+.02]);
  if(/Case|Display Stand/.test(n)){part(g,'box','#bfe8ff',[1.3,1,.9],[0,1.7,0],.2,.3);part(g,'sph',A,[.25,.25,.25],[0,1.6,0],.6)}
  if(/Console|Interface|Podium|Control/.test(n))part(g,'box','#6ad0ff',[1.2,.6,.05],[0,1.6,.3],1.2,1,[-.5,0,0]);
  if(/Vending/.test(n))part(g,'box','#ff3ad0',[1.2,1.8,.05],[0,1.5,.52],1);if(/Locker/.test(n))part(g,'box',A,[1.2,.1,.05],[0,2.2,.52],.6);return{g}}
 if(/Pipe/.test(n)){part(g,'cyl','#7a8088',[.5,6,.5],[0,.6,0],0,1,[0,0,Math.PI/2]);for(const x of[-2.4,0,2.4])part(g,'box','#5a6068',[.3,1.2,.8],[x,.4,0]);return{g}}
 if(/Cannon|Turret|Weapon System|Dragon/.test(n)){part(g,'cyl','#5c5f62',[1,1.2,1],[0,.6,0]);part(g,'box','#4a4d50',[1.4,1,1.6],[0,1.6,0]);part(g,'cyl','#3a3d40',[.35,/Cannon/.test(n)?4:2.2,.35],[0,1.9,1.3],0,1,[Math.PI/2.2,0,0]);if(/Flame/.test(n))part(g,'cone','#ff7a2a',[.3,.6,.3],[0,2,2.4],1,1,[Math.PI/2,0,0]);return{g}}
 if(/Saw/.test(n)){part(g,'disc','#8a8f96',[2.2,.2,2.2],[0,2.4,0],0,1,[Math.PI/2,0,0]);part(g,'box','#5c5f62',[.8,2,.8],[0,1,0]);return{g}}
 if(/Bulwark/.test(n)){part(g,'box','#5c5f62',[3,2.2,.4],[0,1.1,0]);part(g,'box','#c0302a',[3,.2,.42],[0,1.9,0]);part(g,'box','#4a4d50',[.4,.8,1.2],[-1.2,.4,-.4]);part(g,'box','#4a4d50',[.4,.8,1.2],[1.2,.4,-.4]);return{g}}
 if(/Crane/.test(n)){part(g,'box','#ffb000',[.6,12,.6],[0,6,0]);part(g,'box','#ffb000',[8,.6,.6],[3,12,0]);part(g,'cyl','#444',[.05,5,.05],[6.5,9.5,0]);part(g,'box','#444',[.8,.5,.8],[6.5,7,0]);return{g}}
 if(/Barge/.test(n)){part(g,'box','#7a8088',[4,1.4,10],[0,.7,0]);part(g,'box','#5c6068',[3,1.6,3],[0,2.2,-2.5]);part(g,'box',L,[2.8,.3,.1],[0,2.6,-1],1.2);return{g}}
 if(/Boat/.test(n)){part(g,'cone','#f0f0e8',[.9,2,.9],[0,.4,0],0,1,[Math.PI/2,0,0]);return{g}}
 if(/Balloon/.test(n)){part(g,'sph',/Purple/.test(n)?'#7a3aa0':'#b8402a',[2.2,2.6,2.2],[0,11,0]);part(g,'cyl','#8a6a48',[.03,8,.03],[0,4,0]);part(g,'box','#8a6a48',[1.2,.6,1.2],[0,7.6,0]);return{g}}
 if(/Fan Blades/.test(n)){part(g,'cyl','#8a92a0',[.6,.6,.6],[0,0,0]);for(let i=0;i<3;i++)part(g,'box','#c8d0d8',[6,.1,.8],[0,0,0],0,1,[0,i*Math.PI/3*2,0]);return{g,hang:1}}
 if(/All Seeing Eye/.test(n)){part(g,'tor','#8a7868',[2.6,2.6,4],[0,4,0]);part(g,'sph','#ff6a3a',[1.2,1.2,1.2],[0,4,0],1.2);part(g,'box','#8a7868',[.6,2.6,.6],[0,1.3,0]);return{g}}
 if(/Cosmic Clock/.test(n)){plinth(.8,'#f0e6cc');part(g,'tor','#d4a849',[3.4,3.4,3],[0,4.2,0],.35);part(g,'tor','#d4a849',[2.2,2.2,3],[0,4.2,0],.35);part(g,'box','#d4a849',[.2,3,.2],[0,4.9,0],.35,1,[0,0,.6]);part(g,'sph',L,[.4,.4,.4],[0,4.2,0],1.2);return{g}}
 if(/Holographic Projection/.test(n)){const c=/Saturn/.test(n)?'#ffd08a':'#ff7a5a';part(g,'disc','#5c5f62',[2,.5,2],[0,.25,0]);part(g,'cone',c,[1.8,2.5,1.8],[0,1.6,0],.8,.15,[Math.PI,0,0]);part(g,'sph',c,[1.6,1.6,1.6],[0,3.6,0],1,.5);if(/Saturn/.test(n))part(g,'tor',c,[2.8,2.8,1],[0,3.6,0],1,.7,[1.3,0,.2]);else for(let i=0;i<4;i++)part(g,'dod',c,[.4,.4,.4],[Math.cos(i*1.6)*2.4,3.6+i*.3,Math.sin(i*1.6)*2.4],1,.6);return{g}}
 if(/Orb/.test(n)){plinth(1);part(g,'sph',/Energy/.test(n)?L:'#d4a849',[.8,.8,.8],[0,1.9,0],/Energy/.test(n)?1.2:.3);if(/Hollow|Half/.test(n))part(g,'tor','#d4a849',[1,1,1],[0,1.9,0],.3);return{g}}
 if(/Cyst|Egg|Zygote/.test(n)){part(g,'sph','#c07a88',[/Egg/.test(n)?.7:1.1,/Egg/.test(n)?1:.9,/Egg/.test(n)?.7:1.1],[0,.8,0],.15);part(g,'sph','#e8ff9a',[.2,.2,.2],[.5,1.1,.5],1);return{g}}
 if(/Glow Seed|Glow Pod|Bollard/.test(n)){part(g,'sph','#c4e04a',[.5,.6,.5],[0,/Bollard/.test(n)?1.6:.5,0],1.3);if(/Bollard/.test(n))part(g,'cyl','#9a5060',[.3,1.4,.3],[0,.7,0]);return{g}}
 if(/Tendril/.test(n)){part(g,'tor','#9a5060',[2,3,2],[0,1.5,0]);part(g,'tor','#9a5060',[1.4,2,1.4],[.8,1,.4],0,1,[0,1,0]);return{g}}
 if(/Web/.test(n)){part(g,'pl','#e8d8d0',[4,3,1],[0,4,0],0,.35);return{g}}
 if(/Rib|Ribs|Spinal/.test(n)){for(let i=0;i<4;i++)part(g,'tor',/Hunhow|Sentient/.test(n)?'#e8dcc8':'#c8a8a0',[2.5,3.5,2.5],[i*1.2-1.8,0,0],0,1,[0,Math.PI/2,0]);return{g}}
 if(/Sundial/.test(n)){part(g,'disc','#b8a888',[1.4,.4,1.4],[0,.2,0]);part(g,'cone','#5a4a30',[.15,1.2,.6],[0,.9,0]);return{g}}
 if(/Weapon Rack/.test(n)){part(g,'box','#6a5038',[3,.2,.4],[0,2.4,0]);part(g,'box','#6a5038',[3,.2,.4],[0,.8,0]);for(let i=0;i<4;i++)part(g,'box','#a0a8b0',[.08,2.8,.08],[i*.8-1.2,1.6,.1]);return{g}}
 if(/Vanishing|^Cube$|^Wedge$|Floor Tile/.test(n)){const c=/Vanishing/.test(n)?'#ff6a1f':'#e8e8e4';part(g,'box',c,/Tile/.test(n)?[2.4,.3,2.4]:[2,2,2],[0,/Tile/.test(n)?.15:1,0],/Vanishing/.test(n)?.4:0,/Vanishing/.test(n)?.75:1);return{g}}
 if(/Laser Trap/.test(n)){part(g,'box','#ff2a2a',[6,.08,.08],[0,1.2,0],1.4);part(g,'box','#444',[.3,1.6,.3],[-3,.8,0]);part(g,'box','#444',[.3,1.6,.3],[3,.8,0]);return{g}}
 if(/Kill Trap|Boundary Trap/.test(n)){part(g,'box','#ff3a3a',[3,2,3],[0,1,0],.6,.22);return{g}}
 if(/Navigation Arrow/.test(n)){part(g,'cone','#ff6a1f',[.7,1.4,.3],[0,0,0],1.2,1,[Math.PI/2,0,0]);return{g}}
 if(/Toy/.test(n)){part(g,'box',A,[1,.3,.3],[0,.9,0],.3);return{g}}
 if(/Inspirational/.test(n)){if(/Wall/.test(n)){part(g,'box','#2a2f36',[3,2,.15],[0,0,0]);part(g,'box',A,[2.6,1.6,.18],[0,0,0],.6);return{g,hang:1}}plinth(1.2);part(g,'box','#2a2f36',[.3,3,.3],[0,2.7,0]);part(g,'box',A,[2.4,1.6,.2],[0,4.2,0],.7);part(g,'disc','#c9a24a',[1.2,.1,1.2],[0,1.25,0],.3);return{g}}
 part(g,'box',fac,[1.4,1.4,1.4],[0,.7,0]);return{g}
}
// ---------- template cache: model -> list of [geometry, material, local matrix] ----------
const TC=new Map();
function tmpl(n,pal){const k=n+'|'+pal.join();if(TC.has(k))return TC.get(k);const P=prop(n,pal);if(P.g){P.g.updateMatrixWorld(true);const list=[];P.g.traverse(o=>{if(o.isMesh)list.push([o.geometry,o.material,o.matrixWorld.clone()])});P.list=list}TC.set(k,P);return P}
// ---------- scene ----------
const R3=new THREE.WebGLRenderer({canvas:cv,antialias:true});R3.setPixelRatio(Math.min(2,devicePixelRatio));R3.shadowMap.enabled=true;R3.shadowMap.type=THREE.PCFSoftShadowMap;R3.outputEncoding=THREE.sRGBEncoding;R3.toneMapping=THREE.ACESFilmicToneMapping;R3.toneMappingExposure=.84;
const scene=new THREE.Scene();const hemi=new THREE.HemisphereLight(0xffffff,0x5a5448,.42);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xfff4e0,1);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0005;sun.shadow.normalBias=.4;scene.add(sun,sun.target);
const PL=[];for(let k=0;k<6;k++){const l=new THREE.PointLight(0xffffff,0,60,2);scene.add(l);PL.push(l)}
const cam=new THREE.PerspectiveCamera(42,1,1,8000);const ctl=new THREE.OrbitControls(cam,cv);ctl.enableDamping=false;ctl.maxPolarAngle=Math.PI*.49;
const floors={},roomInfo={};FLOORS.forEach(F=>{const g=new THREE.Group();floors[F.f]=g;scene.add(g)});
const M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),V=new THREE.Vector3(),SC=new THREE.Vector3(),UP=new THREE.Vector3(0,1,0);
const bucket={};FLOORS.forEach(F=>bucket[F.f]=new Map());
const PIECES=[],BLK={},PICK={};FLOORS.forEach(F=>{BLK[F.f]=[];PICK[F.f]=[]});
// floor, walls and fixed structures from the room's true outline (loops; floor is inside an odd number of them)
function outlineRoom(G0,grp,fc,wc){const h=Math.min(26,Math.max(6,...G0.b.map(b=>b[5]))),L=G0.o;G0._h=h;
 const inL=(l,x,z)=>{let c=false;for(let k=0,p=l.length-2;k<l.length;p=k,k+=2){const xi=l[k],zi=l[k+1],xj=l[p],zj=l[p+1];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)c=!c}return c};
 const area=l=>{let a=0;for(let k=0,p=l.length-2;k<l.length;p=k,k+=2)a+=l[p]*l[k+1]-l[k]*l[p+1];return Math.abs(a/2)};
 // depth of each loop = how many bigger loops contain it; even = an outer edge of floor, odd = a hole (pit, pillar, fixed structure)
 const probe=l=>[(l[0]+l[2])/2,(l[1]+l[3])/2];
 const dep=L.map((l,j)=>{const[x,z]=probe(l);return L.reduce((c,o,k)=>c+(k!==j&&area(o)>area(l)&&inL(o,x,z)?1:0),0)});
 const v2=l=>{const a=[];for(let k=0;k<l.length;k+=2)a.push(new THREE.Vector2(l[k],-l[k+1]));return a};
 const shapes=[],holes=[];L.forEach((l,j)=>{if(dep[j]%2===0){const S=new THREE.Shape(v2(l));S._l=l;S._d=dep[j];shapes.push(S)}});
 L.forEach((l,j)=>{if(dep[j]%2===0)return;const[x,z]=probe(l);const par=shapes.filter(S=>S._d===dep[j]-1&&inL(S._l,x,z)).sort((a,b)=>area(a._l)-area(b._l))[0];if(par)par.holes.push(new THREE.Path(v2(l)));holes.push(l)});
 const fg=new THREE.ShapeGeometry(shapes);fg.rotateX(-Math.PI/2);const fm=new THREE.Mesh(fg,mat(fc,0,1,'tile'));fm.receiveShadow=true;grp.add(fm);BLK[G0.f].push(fm);
 // fixed structures (holes in the floor plan): dark blocks you can't build on
 if(holes.length){const hg=new THREE.ExtrudeGeometry(holes.map(l=>new THREE.Shape(v2(l))),{depth:2.5,bevelEnabled:false});hg.rotateX(-Math.PI/2);
  const hm=new THREE.Mesh(hg,mat(mix(wc,'#101010',.55)));hm.castShadow=true;hm.receiveShadow=true;grp.add(hm);BLK[G0.f].push(hm)}
 // walls along every outer edge, facing the floor, with gaps at the doors
 const pos=[],edge=[],doorAt=(x,z)=>G0.d.some(d=>Math.hypot(d[0]-x,d[1]-z)<3.4);
 L.forEach((l,j)=>{if(dep[j]%2)return;for(let k=0,p=l.length-2;k<l.length;p=k,k+=2){const ax=l[p],az=l[p+1],bx=l[k],bz=l[k+1],len=Math.hypot(bx-ax,bz-az);if(len<.01)continue;
  const nx=-(bz-az)/len,nz=(bx-ax)/len,mx=(ax+bx)/2,mz=(az+bz)/2,sg=inShape(G0,mx+nx*.3,mz+nz*.3)?1:-1;// sg: which side is floor
  const m=Math.max(1,Math.ceil(len/2));for(let t=0;t<m;t++){const x0=ax+(bx-ax)*t/m,z0=az+(bz-az)*t/m,x1=ax+(bx-ax)*(t+1)/m,z1=az+(bz-az)*(t+1)/m;if(doorAt((x0+x1)/2,(z0+z1)/2))continue;
   let A=[x0,0,z0],B=[x1,0,z1],C=[x1,h,z1],D2=[x0,h,z0];const cx=-(B[2]-A[2])*h,cz=(B[0]-A[0])*h;if(cx*nx*sg+cz*nz*sg<0){[A,B]=[B,A];[C,D2]=[D2,C]}
   pos.push(...A,...B,...C,...A,...C,...D2);edge.push(x0,h,z0,x1,h,z1)}}});
 const wg=new THREE.BufferGeometry();wg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));wg.computeVertexNormals();
 const wm=new THREE.Mesh(wg,triplanar(new THREE.MeshStandardMaterial({color:wc,roughness:.8,side:THREE.FrontSide}),'panel'));wm.receiveShadow=true;grp.add(wm);BLK[G0.f].push(wm);
 const eg=new THREE.BufferGeometry();eg.setAttribute('position',new THREE.Float32BufferAttribute(edge,3));const el=new THREE.LineSegments(eg,new THREE.LineBasicMaterial({color:mix(wc,'#ffffff',.35)}));grp.add(el);G0._w=[wm,el]}
GEO.forEach((G0,i)=>{const F=floorOf(G0.f),D=design(i),pal=D.p||F.pal,link=LINKS.has(G0.k),fl=floors[G0.f],E=expand(i),FR=E.F;
 const fc=link?mix(F.pal[0],'#808080',.35):pal[0],wc=link?mix(F.pal[1],'#808080',.3):pal[1];
 const grp=new THREE.Group();fl.add(grp);
 if(G0.o)outlineRoom(G0,grp,fc,wc);else{
 // floor slabs
 G0.b.forEach(b=>{const s=new THREE.Mesh(G.box,mat(fc));s.scale.set(b[2]-b[0],1,b[3]-b[1]);s.position.set((b[0]+b[2])/2,-.5,(b[1]+b[3])/2);s.receiveShadow=true;grp.add(s);BLK[G0.f].push(s)});
 // inward-facing walls (merged), real height capped
 const pos=[],edge=[];G0._h=Math.min(26,Math.max(6,...G0.b.map(b=>b[5])));
 G0.b.forEach(b=>{const h=Math.min(26,Math.max(6,b[5])),in1=(x,z)=>G0.b.some(o=>o!==b&&x>o[0]&&x<o[2]&&z>o[1]&&z<o[3]);
  const wall=(ax,az,bx,bz,nx,nz)=>{const len=Math.hypot(bx-ax,bz-az),k=Math.max(1,Math.ceil(len/4));for(let t=0;t<k;t++){const f0=t/k,f1=(t+1)/k,px=ax+(bx-ax)*(f0+f1)/2,pz=az+(bz-az)*(f0+f1)/2;
   if(in1(px-nx*.6,pz-nz*.6)||in1(px+nx,pz+nz))continue;const x0=ax+(bx-ax)*f0,z0=az+(bz-az)*f0,x1=ax+(bx-ax)*f1,z1=az+(bz-az)*f1;
   // order so the front face points inward (-n)
   let A=[x0,0,z0],B=[x1,0,z1],C=[x1,h,z1],D2=[x0,h,z0];const cx=-(B[2]-A[2])*h,cz=(B[0]-A[0])*h;if(cx*-nx+cz*-nz<0){[A,B]=[B,A];[C,D2]=[D2,C]}
   pos.push(...A,...B,...C,...A,...C,...D2);edge.push(x0,h,z0,x1,h,z1)}};
  wall(b[0],b[1],b[2],b[1],0,-1);wall(b[0],b[3],b[2],b[3],0,1);wall(b[0],b[1],b[0],b[3],-1,0);wall(b[2],b[1],b[2],b[3],1,0)});
 const wg=new THREE.BufferGeometry();wg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));wg.computeVertexNormals();
 const wm=new THREE.Mesh(wg,triplanar(new THREE.MeshStandardMaterial({color:wc,roughness:.8,side:THREE.FrontSide}),'panel'));wm.receiveShadow=true;grp.add(wm);BLK[G0.f].push(wm);
 const eg=new THREE.BufferGeometry();eg.setAttribute('position',new THREE.Float32BufferAttribute(edge,3));const el=new THREE.LineSegments(eg,new THREE.LineBasicMaterial({color:mix(wc,'#ffffff',.35)}));grp.add(el);G0._w=[wm,el]}
 const [wm,el]=G0._w,hmax=G0._h;
 G0.d.forEach(p=>{const s=new THREE.Mesh(G.box,mat(F.pal[4],.8));s.scale.set(3.2,.12,3.2);s.position.set(p[0],.06,p[1]);grp.add(s)});
 roomInfo[i]={grp,walls:[wm,el],hmax,FR,pal,fog:D.fog||'none',lights:[]};
 const rnd=rng(i*977+13);
 E.P.forEach(p=>{const T=tmpl(p.n,pal);
  if(T.particles){const[c,cnt,sz,top]=T.particles,pp=[];for(let k=0;k<cnt;k++)pp.push(FR.x1+rnd()*(FR.x2-FR.x1),1+rnd()*top,FR.z1+rnd()*(FR.z2-FR.z1));const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pp,3));grp.add(new THREE.Points(geo,new THREE.PointsMaterial({color:c,size:sz*.45,transparent:true,opacity:.9})));return}
  if(T.haze){const h=new THREE.Mesh(G.box,mat(pal[4],0,.08));h.scale.set(FR.x2-FR.x1-1,9,FR.z2-FR.z1-1);h.position.set((FR.x1+FR.x2)/2,4.5,(FR.z1+FR.z2)/2);grp.add(h);return}
  const y=p.y+(T.hang&&!p.y?Math.min(hmax-2,9):0);
  if(catOf(p.n)==='light'&&roomInfo[i].lights.length<6)roomInfo[i].lights.push([p.x,y+3,p.z]);
  Q.setFromAxisAngle(UP,p.yaw);SC.setScalar(p.s*PS);V.set(p.x,y,p.z);M4.compose(V,Q,SC);
  const pid=PIECES.push({p,i,M:M4.clone(),T})-1;
  T.list.forEach(([geo,mt,lm])=>{const k=geo.uuid+mt.uuid,B=bucket[G0.f];if(!B.has(k))B.set(k,{geo,mt,m:[],ids:[]});const e=B.get(k);e.m.push(new THREE.Matrix4().multiplyMatrices(M4,lm));e.ids.push(pid)})});
});
let inst=0;FLOORS.forEach(F=>bucket[F.f].forEach(({geo,mt,m,ids})=>{const im=new THREE.InstancedMesh(geo,mt,m.length);m.forEach((x,k)=>im.setMatrixAt(k,x));im.userData.ids=ids;if(!(mt.transparent&&mt.opacity<.5))PICK[F.f].push(im);im.castShadow=!mt.transparent;im.receiveShadow=true;floors[F.f].add(im);inst+=m.length}));
// ---------- post-processing ----------
// outline pass: a thin dark line wherever depth or surface direction jumps, so every piece reads clearly
const EDGE_FS=`#include <packing>
uniform sampler2D tDiffuse,tNormal,tDepth;uniform vec2 res;uniform float cn,cf,str,fa,fb;varying vec2 vUv;
float vz(vec2 uv){return -perspectiveDepthToViewZ(texture2D(tDepth,uv).x,cn,cf);}
vec3 nr(vec2 uv){return texture2D(tNormal,uv).xyz*2.0-1.0;}
void main(){vec4 col=texture2D(tDiffuse,vUv);vec2 o=1.0/res;float d0=vz(vUv);
 float dl=vz(vUv-vec2(o.x,0.)),dr=vz(vUv+vec2(o.x,0.)),dd=vz(vUv-vec2(0.,o.y)),du=vz(vUv+vec2(0.,o.y));
 float de=abs(dl+dr+dd+du-4.0*d0)/max(d0,1e-3);
 vec3 n0=nr(vUv);float ne=(1.0-dot(n0,nr(vUv-vec2(o.x,0.))))+(1.0-dot(n0,nr(vUv+vec2(o.x,0.))))+(1.0-dot(n0,nr(vUv-vec2(0.,o.y))))+(1.0-dot(n0,nr(vUv+vec2(0.,o.y))));
 float e=max(smoothstep(.025,.09,de),smoothstep(.35,.9,ne))*(1.0-smoothstep(fa,fb,d0));
 col.rgb=mix(col.rgb,col.rgb*0.18,e*str);gl_FragColor=col;}`;
function EdgePass(rp){THREE.Pass.call(this);this.rp=rp;this.nmF=new THREE.MeshNormalMaterial();this.nmD=new THREE.MeshNormalMaterial({side:THREE.DoubleSide});this.cc=new THREE.Color();
 this.rt=new THREE.WebGLRenderTarget(4,4,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});this.rt.depthTexture=new THREE.DepthTexture(4,4);this.rt.depthTexture.type=THREE.UnsignedIntType;
 this.u={tDiffuse:{value:null},tNormal:{value:this.rt.texture},tDepth:{value:this.rt.depthTexture},res:{value:new THREE.Vector2(4,4)},cn:{value:1},cf:{value:100},str:{value:.7},fa:{value:200},fb:{value:600}};
 this.q=new THREE.Pass.FullScreenQuad(new THREE.ShaderMaterial({uniforms:this.u,vertexShader:THREE.CopyShader.vertexShader,fragmentShader:EDGE_FS}))}
EdgePass.prototype=Object.assign(Object.create(THREE.Pass.prototype),{constructor:EdgePass,
 setSize(w,h){this.rt.setSize(w,h);this.u.res.value.set(w,h)},
 render(r,wb,rb){const cam=this.rp.camera,hid=[],sw=[];scene.traverseVisible(o=>{if(o.isPoints||o.isLine||(o.isMesh&&o.material&&(o.material.transparent||o.material.isShaderMaterial)))hid.push(o);else if(o.isMesh)sw.push(o)});hid.forEach(o=>o.visible=false);
  sw.forEach(o=>{o.userData.m0=o.material;o.material=o.material.side===THREE.FrontSide?this.nmF:this.nmD});
  const bg=scene.background,fog=scene.fog,au=r.shadowMap.autoUpdate,ca=r.getClearAlpha();r.getClearColor(this.cc);scene.background=null;scene.fog=null;r.shadowMap.autoUpdate=false;
  r.setRenderTarget(this.rt);r.setClearColor(0x8080ff,1);r.clear();r.render(scene,cam);r.setClearColor(this.cc,ca);
  sw.forEach(o=>{o.material=o.userData.m0});scene.background=bg;scene.fog=fog;r.shadowMap.autoUpdate=au;hid.forEach(o=>o.visible=true);
  const U=this.u;U.tDiffuse.value=rb.texture;U.cn.value=cam.near;U.cf.value=cam.far;const v=cam.userData.edge||[cam.far*.08,cam.far*.2];U.fa.value=v[0];U.fb.value=v[1];U.str.value=cam.userData.es||.75;
  r.setRenderTarget(this.renderToScreen?null:wb);this.q.render(r)}});
const mkComp=(r,w,h)=>{if(!BLOOM)return null;const c=new THREE.EffectComposer(r),rp=new THREE.RenderPass(scene,null);c.addPass(rp);if(THREE.CopyShader&&THREE.Pass.FullScreenQuad)c.addPass(new EdgePass(rp));const b=new THREE.UnrealBloomPass(new THREE.Vector2(w,h),.5,.4,1);c.addPass(b);return c};
const comp=mkComp(R3,800,500);
// ---------- view state ----------
let mode={f:null,i:null},raf=0;const isDark=()=>{const c=getComputedStyle(host).backgroundColor.match(/\d+/g);return c?(+c[0]+ +c[1]+ +c[2])<300:false};
const bgc=()=>{const c=getComputedStyle(host).backgroundColor;return new THREE.Color(c.startsWith('rgb')?c:'#ebe7da')};
const req=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;draw()})};
ctl.addEventListener('change',req);
function size(){const w=host.querySelector('.v3dstage').clientWidth,h=cv.clientHeight;R3.setSize(w,h,false);if(comp)comp.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix();req()}
new ResizeObserver(size).observe(host);
function labels(){const W=cv.clientWidth,Hh=cv.clientHeight,v=new THREE.Vector3();let h='';
 const items=mode.f===null?FLOORS.map(F=>{const ids=GEO.map((g,i)=>i).filter(i=>GEO[i].f===F.f),x=Math.min(...ids.map(i=>frame(i).x1));return{t:F.code+' · '+F.name,x:x-8,z:frame(ids[0]).cz,y:F.f*SP+2}})
  :GEO.map((g,i)=>i).filter(i=>GEO[i].f===mode.f&&!LINKS.has(GEO[i].k)&&(mode.i===null||mode.i===i)).map(i=>({t:nameOf(i),x:frame(i).cx,z:frame(i).cz,y:(mode.i===null?16:roomInfo[i].hmax+2),i}));
 items.forEach(o=>{v.set(o.x,o.y,o.z).project(cam);if(v.z>1)return;const x=(v.x+1)/2*W,y=(1-v.y)/2*Hh;if(x<0||x>W||y<0||y>Hh)return;
  h+=`<span style="left:${x.toFixed(0)}px;top:${y.toFixed(0)}px"${o.i!==undefined?` data-i="${o.i}"`:''}>${o.t.replace(/[&<>]/g,'')}</span>`});lb.innerHTML=h}
function render(r,c,camera){scene.background=bgc();if(c){c.passes[0].camera=camera;c.render()}else r.render(scene,camera)}
function draw(){ctl.update();render(R3,comp,cam);labels()}
const FOGD={none:0,light:.004,medium:.008,heavy:.014};
function light(i,box){// shadows fitted to the view, room lights and fog for a focused room
 const[x1,z1,x2,z2]=box,cx=(x1+x2)/2,cz=(z1+z2)/2,s=Math.max(x2-x1,z2-z1)/2+8,by=mode.f===null?0:0;
 sun.position.set(cx+s*.6,by+s*1.6,cz+s*.9);sun.target.position.set(cx,by,cz);const sc=sun.shadow.camera;sc.left=-s*1.3;sc.right=s*1.3;sc.top=s*1.3;sc.bottom=-s*1.3;sc.near=1;sc.far=s*5;sc.updateProjectionMatrix();
 PL.forEach(l=>l.intensity=0);scene.fog=null;
 if(i!==null&&i!==undefined){const RI=roomInfo[i];RI.lights.forEach((p,k)=>{PL[k].position.set(...p);PL[k].color.set(RI.pal[4]);PL[k].intensity=1.2;PL[k].distance=Math.max(30,s)});
  const d=FOGD[RI.fog]||0;if(d)scene.fog=new THREE.FogExp2(new THREE.Color(RI.pal[1]).lerp(bgc(),.4),d*Math.min(1,40/s))}}
// the focused room keeps waist-to-head-high walls so its furniture stays in view; other rooms are cut lower
function setWalls(cap,keep){GEO.forEach((g,i)=>{const RI=roomInfo[i];RI.walls.forEach(w=>w.scale.y=Math.min(1,(i===keep?8:cap)/RI.hmax))})}
function frameCam(box,k,y=0){const[x1,z1,x2,z2]=box,cx=(x1+x2)/2,cz=(z1+z2)/2,s=Math.max(x2-x1,z2-z1,30);ctl.target.set(cx,y,cz);cam.position.set(cx+s*.38*k,y+s*.62*k,cz+s*.72*k);cam.near=Math.max(.5,s/200);cam.far=s*40;cam.updateProjectionMatrix();ctl.update();req()}
const roomBox=i=>{const F=frame(i);return[F.x1,F.z1,F.x2,F.z2]};
function show(f,i){hideTip();mode={f,i};FLOORS.forEach(F=>{floors[F.f].visible=f===null||F.f===f;floors[F.f].position.y=f===null?F.f*SP:0});setWalls(f===null?5:i===null?9:2.5,i);
 document.querySelectorAll('#v3dfl button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.f===(f===null?'all':String(f)))));
 if(f===null){light(null,[-320,-380,360,200]);ctl.target.set(20,5*SP-20,-90);cam.position.set(660,5*SP+430,820);cam.near=2;cam.far=9000;cam.updateProjectionMatrix();ctl.update();req();cap.textContent='The whole dojo, B1 at the bottom to floor 10 at the top. Pick a floor, or click a room picture below, to look inside.';return}
 const F=floorOf(f);
 if(i===null){const ids=GEO.map((g,j)=>j).filter(j=>GEO[j].f===f),bb=ids.map(roomBox),box=[Math.min(...bb.map(b=>b[0])),Math.min(...bb.map(b=>b[1])),Math.max(...bb.map(b=>b[2])),Math.max(...bb.map(b=>b[3]))];light(null,box);frameCam(box,1);cap.textContent=`Floor ${F.code} · ${F.name}: ${F.sub}. Click a room name to step inside.`}
 else{light(i,roomBox(i));frameCam(roomBox(i),1.4);const E=expand(i);cap.textContent=`Floor ${F.code} · ${nameOf(i)}: ${E.P.length} pieces. ${design(i).c}`}}
$('#v3dfl').innerHTML='<button data-f="all">Whole dojo</button>'+FLOORS.map(F=>`<button data-f="${F.f}">${F.code}</button>`).join('');
$('#v3dfl').addEventListener('click',e=>{const b=e.target.closest('button');if(b)show(b.dataset.f==='all'?null:+b.dataset.f,null)});
lb.addEventListener('click',e=>{const s=e.target.closest('span[data-i]');if(s){const i=+s.dataset.i;show(GEO[i].f,i)}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-3d]');if(!b)return;const v=b.dataset['3d'];if(v.startsWith('f'))show(+v.slice(1),null);else show(GEO[+v].f,+v);host.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})});

// ---------- hover / tap: name the decoration under the pointer ----------
const CATL={work:'Working piece (interactive)',structure:'Structure',light:'Light',plant:'Plant',water:'Water feature',statue:'Statue / centrepiece',trophy:'Trophy',banner:'Banner',furniture:'Furniture',figure:'Visitor / figure',sign:'Sign',fx:'Effect',prop:'Prop'};
const tip=document.createElement('div');tip.id='v3dtip';tip.hidden=true;tip.setAttribute('role','status');host.querySelector('.v3dstage').appendChild(tip);
const hl=new THREE.Group();hl.matrixAutoUpdate=false;hl.visible=false;const hlBox=new THREE.Box3Helper(new THREE.Box3(),new THREE.Color(0xffc24a));hlBox.material.depthTest=false;hlBox.renderOrder=9;hl.add(hlBox);scene.add(hl);
const boxOf=T=>{if(!T.box){T.box=new THREE.Box3();T.list.forEach(([geo,,lm])=>{if(!geo.boundingBox)geo.computeBoundingBox();T.box.union(geo.boundingBox.clone().applyMatrix4(lm))});T.box.expandByScalar(.15)}return T.box};
const rc=new THREE.Raycaster(),ndc=new THREE.Vector2(),e3=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let hov=-1,pend=null,down=null;
function hideTip(){hov=-1;tip.hidden=true;if(hl.visible){hl.visible=false;req()}cv.style.cursor=''}
function pick(cx,cy){const r=cv.getBoundingClientRect();ndc.set((cx-r.left)/r.width*2-1,-(cy-r.top)/r.height*2+1);rc.setFromCamera(ndc,cam);
 const objs=[];FLOORS.forEach(F=>{if(floors[F.f].visible)objs.push(...PICK[F.f],...BLK[F.f])});
 const hit=rc.intersectObjects(objs,false)[0];if(!hit||hit.instanceId===undefined||!hit.object.userData.ids)return -1;return hit.object.userData.ids[hit.instanceId]}
function showTip(pid,cx,cy){const r=host.querySelector('.v3dstage').getBoundingClientRect();
 if(pid<0){hideTip();return}
 if(pid!==hov){hov=pid;const{p,i,M,T}=PIECES[pid],g=GEO[i],F=floorOf(g.f),E=expand(i),c=catOf(p.n),cap=cost(p.n);
  const extra=isVault(p.n)?' · from the clan vault':isVisitor(p.n)?' · visitor pool':isEarned(p.n)?' · if earned':'';
  tip.innerHTML=`<b>${e3(p.n)}</b><span class="k">${CATL[c]} · ${cap} capacity${extra}</span>${p.text?`<q>${e3(p.text)}</q>`:''}<span>${e3(nameOf(i))} · floor ${e3(F.code)} · step ${p.st}, phase ${p.ph}</span><span class="k">${Math.abs(p.a)<.25?'centre line':fm(Math.abs(p.a))+(p.a<0?' left':' right')} · ${fm(p.b+E.F.hv)} in · ${p.deg<0?p.deg+360:p.deg}°${p.y?' · '+fm(p.y)+' up':''}</span>`;
  hlBox.box.copy(boxOf(T));hl.matrix.multiplyMatrices(floors[g.f].matrixWorld,M);hl.matrixWorldNeedsUpdate=true;hl.visible=true;tip.hidden=false;cv.style.cursor='help';req()}
 const x=cx-r.left,y=cy-r.top,w=tip.offsetWidth,h=tip.offsetHeight;tip.style.left=Math.max(6,Math.min(r.width-w-6,x+14))+'px';tip.style.top=(y-h-14<6?y+18:y-h-14)+'px'}
cv.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;if(e.buttons){hideTip();return}const q=!pend;pend=[e.clientX,e.clientY];if(!q)return;requestAnimationFrame(()=>{if(!pend)return;const[x,y]=pend;pend=null;showTip(pick(x,y),x,y)})});
cv.addEventListener('pointerleave',()=>{pend=null;hideTip()});
cv.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY]});
cv.addEventListener('pointerup',e=>{if(e.pointerType!=='touch'||!down)return;if(Math.hypot(e.clientX-down[0],e.clientY-down[1])<8){const pid=pick(e.clientX,e.clientY);if(pid===hov&&pid>=0)hideTip();else showTip(pid,e.clientX,e.clientY)}down=null});
ctl.addEventListener('start',()=>{if(hov>=0&&!down)hideTip()});
// ---------- room pictures ----------
const TR=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});TR.setSize(640,360,false);TR.shadowMap.enabled=true;TR.shadowMap.type=THREE.PCFSoftShadowMap;TR.outputEncoding=THREE.sRGBEncoding;TR.toneMapping=THREE.ACESFilmicToneMapping;TR.toneMappingExposure=.84;
const tcomp=mkComp(TR,640,360),tc=new THREE.PerspectiveCamera(40,16/9,.5,3000);
const q=[];let busy=false;
function shoot(){if(busy||!q.length)return;busy=true;requestAnimationFrame(()=>{const img=q.shift(),i=+img.dataset.i,f=GEO[i].f,FR=frame(i);
 const vis=FLOORS.map(F=>[floors[F.f].visible,floors[F.f].position.y]),m0=mode;FLOORS.forEach(F=>{floors[F.f].visible=F.f===f;floors[F.f].position.y=0});setWalls(2.5,i);mode={f,i};light(i,roomBox(i));
 const s=Math.max(FR.x2-FR.x1,FR.z2-FR.z1),bx=FR.cx-FR.fx*s*.55+FR.rx*s*.35,bz=FR.cz-FR.fz*s*.55+FR.rz*s*.35;tc.position.set(bx,s*.7,bz);tc.lookAt(FR.cx+FR.fx*s*.05,0,FR.cz+FR.fz*s*.05);
 const hv=hl.visible;hl.visible=false;render(TR,tcomp,tc);hl.visible=hv;img.src=TR.domElement.toDataURL('image/jpeg',.84);img.closest('.shot').classList.add('done');
 FLOORS.forEach((F,k)=>{floors[F.f].visible=vis[k][0];floors[F.f].position.y=vis[k][1]});mode=m0;setWalls(m0.f===null?5:m0.i===null?9:2.5,m0.i);if(m0.f===null)light(null,[-320,-380,360,200]);else if(m0.i===null){show(m0.f,null)}else light(m0.i,roomBox(m0.i));busy=false;req();shoot()})}
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);q.push(e.target.querySelector('img'));shoot()}}),{rootMargin:'500px'});
document.querySelectorAll('.shot').forEach(b=>io.observe(b));
const mo=new MutationObserver(req);mo.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});matchMedia('(prefers-color-scheme: dark)').addEventListener('change',req);
size();show(null,null);host.dataset.pieces=inst;
}
}
