{
const $=s=>document.querySelector(s);
const host=$('#v3d'),cv=$('#v3dc'),cap=$('#v3dcap'),lb=$('#v3dlbl');
const ok=window.THREE&&THREE.OrbitControls&&(()=>{try{return !!document.createElement('canvas').getContext('webgl')}catch(e){return false}})();
if(!ok){host.classList.add('off');document.querySelectorAll('.shot').forEach(b=>b.remove())}else{
const H=34,LINKS=new Set(['cs','cc','cx','ce','re']);
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// ---------- shared geometry and materials ----------
const G={box:new THREE.BoxGeometry(1,1,1),cyl:new THREE.CylinderGeometry(1,1,1,12),cone:new THREE.ConeGeometry(1,1,12),sph:new THREE.IcosahedronGeometry(1,1),dod:new THREE.DodecahedronGeometry(1),tor:new THREE.TorusGeometry(1,.14,8,28),pl:new THREE.PlaneGeometry(1,1),disc:new THREE.CylinderGeometry(1,1,1,28)};
const MC=new Map();
const mat=(c,e,o)=>{const k=c+'|'+(e||'')+'|'+(o||1);if(!MC.has(k)){const m=new THREE.MeshLambertMaterial({color:c,side:THREE.DoubleSide});if(e){m.emissive=new THREE.Color(c);m.emissiveIntensity=e}if(o<1){m.transparent=true;m.opacity=o;m.depthWrite=false}MC.set(k,m)}return MC.get(k)};
// part: geometry, colour, size [x,y,z], centre [x,y,z], emissive, opacity, rotation [x,y,z]
const part=(grp,g,c,s,p,e,o,r)=>{const m=new THREE.Mesh(G[g],mat(c,e,o));m.scale.set(...s);m.position.set(...p);if(r)m.rotation.set(...r);grp.add(m);return m};
const mix=(a,b,t)=>'#'+new THREE.Color(a).lerp(new THREE.Color(b),t).getHexString();
// ---------- decoration props ----------
const PARTS={Fireflies:['#ffe680',40,1,9],Butterflies:['#ff9ad0',24,2,6],'Falling Leaves':['#d0602a',50,1,11],'Snow Falling':['#ffffff',90,1,14],'Embers Flowing':['#ff8a2a',60,.5,10],Bubbles:['#9af0ff',50,.5,12],'Cosmic Dust':['#cfd8ff',90,2,14],'Cloud Of Infested Spores':['#c4e04a',70,1,9],'Water Drips':['#9ad8ff',40,4,10],Sunburst:['#fff4c0',40,6,16]};
function prop(n,pal,R){
 const g=new THREE.Group(),A=pal[3],L=pal[4],T=pal[2];
 const fac=/Orokin|Entrati|Gold|Ayatan/.test(n)?'#d4a849':/Bronze|Incense/.test(n)?'#8a6a3a':/Grineer|Galleon|Fortress|Kuva|Queens|Lech|Cloning|Drop Pod|Dragon|Bulwark|Turret|Asteroid Saw/.test(n)?'#5c5f62':/Corpus|Holo|Parvos|Command|Auction|Commerce|Transaction|Display|Cryo|Containment|Control Station|Debtors|Light Bar|Safety/.test(n)?'#c8d0d8':/Infested|Blubber/.test(n)?'#9a5060':/Sentient|Narmer|Ossified|Hunhow/.test(n)?'#8a7868':/Duviri|Hamlet|Dominus|Artisan/.test(n)?'#b8a888':/Wooden|Driftwood/.test(n)?'#8a6a48':/Solaris|Vallis/.test(n)?'#7a8088':/Ostron|Cetus/.test(n)?'#a87a4a':/Tenno|Ramu|Aru|Soru/.test(n)?'#e6dcc4':T;
 const cloth=/Red/.test(n)?'#b8302a':/Black/.test(n)?'#222':/White/.test(n)?'#eee':/Purple/.test(n)?'#7a3aa0':/Cetus|Blue/.test(n)?'#3a6ab0':A;
 const figure=(c,s=1)=>{part(g,'cyl',c,[.45*s,1.5*s,.45*s],[0,.75*s,0]);part(g,'sph',c,[.33*s,.33*s,.33*s],[0,1.75*s,0])};
 const plinth=(h=.9,c='#d8d2c4')=>part(g,'box',c,[1.6,h,1.6],[0,h/2,0]);
 let m;
 if(m=PARTS[n])return{particles:m};
 if(/^(Fog|Steam)$/.test(n)){if(n==='Steam')for(let i=0;i<3;i++)part(g,'cyl','#ffffff',[.6+i*.3,4,.6+i*.3],[i*.6-.6,2+i,0],0,.18);return{g,haze:n==='Fog'}}
 if(/Light Rays|Light Cone/.test(n)){part(g,'cone',L,[4,14,4],[0,8,0],.6,.16,[Math.PI,0,0]);return{g}}
 if(/Energy Beam|Beacon/.test(n)){part(g,'cyl',L,[.35,24,.35],[0,12,0],1);return{g}}
 if(/Energy Ring/.test(n)){part(g,'tor',L,[3,3,3],[0,4,0],1,1,[Math.PI/2,0,0]);return{g}}
 if(/Gravity Well/.test(n)){part(g,'tor','#cfe2ff',[4,4,4],[0,7,0],1,1,[Math.PI/2,0,0]);part(g,'sph','#202838',[1.5,1.5,1.5],[0,7,0]);return{g}}
 if(/Lightning/.test(n)){for(let i=0;i<4;i++)part(g,'box','#dff0ff',[.25,3.2,.25],[i%2?.8:-.2,13-i*2.8,0],1,1,[0,0,i%2?.5:-.5]);return{g}}
 if(/^Fire$|Fire Pit|Fire Trap|Torch Flame/.test(n)){if(/Pit/.test(n))part(g,'tor','#6a6058',[1.3,1.3,2],[0,.2,0],0,1,[Math.PI/2,0,0]);part(g,'cone','#ff7a2a',[.8,1.8,.8],[0,1,0],1);return{g}}
 if(/Visitor|Explorer|Gatherer|Relaxed|Trader Woman|Foreman|Hazard Worker|Rig Jockey|Dummy/.test(n)){figure(/Ostron/.test(n)?'#a8603a':/Dummy/.test(n)?'#b8a888':'#d08a3a',1.2);return{g}}
 if(/Prototaxite/.test(n)){const s=/Massive/.test(n)?2.4:/Large/.test(n)?1.6:1;part(g,'cyl','#b07080',[.5*s,7*s,.5*s],[0,3.5*s,0],0,1,/Twisted/.test(n)?[0,0,.25]:0);part(g,'sph','#d890a0',[2*s,.8*s,2*s],[0,7*s,0]);return{g}}
 if(/Bamboo/.test(n)){for(let i=0;i<4;i++)part(g,'cyl','#7aa040',[.12,5+i,.12],[Math.cos(i*1.7)*.6,(5+i)/2,Math.sin(i*1.7)*.6]);return{g}}
 if(/Tree/.test(n)){const s=/Intertwined/.test(n)?2.6:/Glowing/.test(n)?1.3:1,lean=/Leaning/.test(n)?.35:0;
  part(g,'cyl','#5a4030',[.4*s,5*s,.4*s],[lean*2*s,2.5*s,0],0,1,[0,0,-lean]);
  if(/Dead/.test(n)){part(g,'cyl','#5a4a40',[.15,3,.15],[.8,5,0],0,1,[0,0,-.8]);part(g,'cyl','#5a4a40',[.15,2.5,.15],[-.7,5.5,0],0,1,[0,0,.7]);return{g}}
  const c=/Cherry/.test(n)?'#f0a8c0':/Autumn/.test(n)?'#c8502a':/Spring/.test(n)?'#9ad070':/Glowing/.test(n)?'#6af0e0':/Summer/.test(n)?'#4f9a3a':'#5a8a3a';
  part(g,'sph',c,[2.8*s,2.2*s,2.8*s],[lean*5*s,5.6*s,0],/Glowing/.test(n)?.7:0);part(g,'sph',c,[1.8*s,1.6*s,1.8*s],[lean*5*s+1.2*s,6.6*s,.6*s],/Glowing/.test(n)?.7:0);return{g}}
 if(/Planter/.test(n)){part(g,'box','#8a6a4a',[1.4,.9,1.4],[0,.45,0]);part(g,'sph','#4f8a3a',[1,.9,1],[0,1.4,0]);return{g}}
 if(/Ivy/.test(n)){part(g,'disc','#3f7a3a',[2,.08,2],[0,.05,0]);return{g}}
 if(/Vines/.test(n)){part(g,'box','#3f7a3a',[2.2,4,.15],[0,3.5,0]);return{g}}
 if(/Reeds/.test(n)){for(let i=0;i<5;i++)part(g,'cone','#8aa060',[.12,2+i*.3,.12],[Math.cos(i*1.3)*.5,1+i*.15,Math.sin(i*1.3)*.5]);return{g}}
 if(/Bush|Flowers|Fern|Pods|Plant|Kathini|Gogalla|Dragonlily|Jadeleaf|Topiary/.test(n)){
  const c=/Gogalla/.test(n)?'#5af0e0':/Gold/.test(n)?'#e0b040':/Dragonlily|Jadeleaf/.test(n)?'#b8d0f0':/Flowers|Forest Flower/.test(n)?'#e07090':/Infested/.test(n)?'#b06a70':/Lilang/.test(n)?'#c0a050':'#4f8a3a';
  const e=/Gogalla|Moonlight/.test(n)?.6:0,big=/Large/.test(n)?1.8:1;
  if(/Arch/.test(n)){part(g,'tor',c,[2,2,2],[0,0,0],e,1,[0,0,0]);return{g}}
  if(/Topiary/.test(n)){part(g,'cyl','#5a4030',[.15,.8,.15],[0,.4,0]);part(g,'sph','#3f7a3a',[big,big,big],[0,.8+big,0]);return{g}}
  if(/Row/.test(n)){for(let i=0;i<4;i++)part(g,'sph',c,[.45,.4,.45],[i*1-1.5,.35,0],e);return{g}}
  for(let i=0;i<3;i++)part(g,'sph',c,[.6*big,.55*big,.6*big],[Math.cos(i*2.1)*.5,.5,Math.sin(i*2.1)*.5],e);return{g}}
 if(/Koi Pond/.test(n)){part(g,'disc','#8a8070',[4.6,.4,4.6],[0,.2,0]);part(g,'disc','#3a8ab0',[4.2,.1,4.2],[0,.42,0],.15,.85);part(g,'sph','#ff8a3a',[.4,.15,.2],[1,.5,.5]);return{g}}
 if(/Fountain/.test(n)){const c=/Wooden/.test(n)?'#8a6a48':'#b0a898';part(g,'disc',c,[2.6,.7,2.6],[0,.35,0]);part(g,'disc','#4aa0c8',[2.3,.1,2.3],[0,.72,0],.2,.85);
  if(!/Baseless/.test(n)){part(g,'cyl',c,[.4,2.2,.4],[0,1.6,0]);part(g,'disc',c,[1.1,.25,1.1],[0,2.7,0]);part(g,'cone','#9ad8ff',[.9,1.2,.9],[0,3.3,0],.3,.6)}return{g}}
 if(/Coolant \(Falls\)/.test(n)){part(g,'box','#6ad0ff',[5,10,.4],[0,5,0],.5,.7);part(g,'disc','#6ad0ff',[3,.1,3],[0,.1,1.5],.5,.7);return{g}}
 if(/Coolant \(River\)|Lake Bubbles/.test(n)){part(g,'box','#6ad0ff',[9,.1,2.5],[0,.08,0],.4,.75);return{g}}
 if(/Yin-Yang/.test(n)){part(g,'disc','#f4f0e8',[4,.2,4],[0,.1,0]);const h=new THREE.Mesh(new THREE.CylinderGeometry(1,1,1,28,1,false,0,Math.PI),mat('#1a1a24'));h.scale.set(4.02,.24,4.02);h.position.y=.12;g.add(h);return{g}}
 if(/Zen Sand Garden|Zen Garden Island/.test(n)){part(g,'box','#7a6650',[8,.35,6],[0,.17,0]);part(g,'box','#e8dcc0',[7.4,.37,5.4],[0,.19,0]);for(let i=0;i<3;i++)part(g,'dod','#7a7468',[.7+i*.2,.6+i*.2,.7+i*.2],[i*2-2,.6,i%2?1:-1]);if(/Island/.test(n))part(g,'sph','#4f8a3a',[1.2,.8,1.2],[0,1,0]);return{g}}
 if(/Medallion|Rug/.test(n)){part(g,'disc',/Rug/.test(n)?cloth:'#c9a24a',[/Rug/.test(n)?2:3,.06,/Rug/.test(n)?3:3],[0,.04,0],.1);return{g}}
 if(/Trim/.test(n)){part(g,'box',fac,[6,.3,.3],[0,.15,0],.2);return{g}}
 if(/[Bb]ells?\b/.test(n)){part(g,'box','#5a4030',[.2,4.5,.2],[-1,2.25,0]);part(g,'box','#5a4030',[.2,4.5,.2],[1,2.25,0]);part(g,'box','#5a4030',[2.4,.25,.25],[0,4.5,0]);part(g,'cone','#b08a3a',[.8,1.4,.8],[0,3.6,0]);return{g}}
 if(/^Drum/.test(n)){part(g,'cyl','#8a3a2a',[.9,1.1,.9],[0,.55,0]);part(g,'disc','#e8dcc0',[.92,.05,.92],[0,1.12,0]);return{g}}
 if(/Throne|Slipper Chair/.test(n)){const s=/Queens|Palace/.test(n)?1.6:1,c=/Queens/.test(n)?'#7a2a2a':'#c9a24a';part(g,'box',c,[1.6*s,.9*s,1.4*s],[0,.45*s,0]);part(g,'box',c,[1.6*s,3*s,.35*s],[0,1.5*s,-.6*s]);return{g}}
 if(/Dominus Thrax Statue/.test(n)){if(/Bust/.test(n)){part(g,'box','#d8ccb0',[3,2.5,2],[0,1.25,0]);part(g,'sph','#d8ccb0',[1.2,1.4,1.2],[0,3.4,0])}else{part(g,'box','#d8ccb0',[1.6,1,2.4],[0,.5,0]);for(let i=0;i<4;i++)part(g,'box','#d8ccb0',[.35,.35,1.4],[i*.4-.6,.9,1.4],0,1,[.3,0,0])}return{g}}
 if(/Statue/.test(n)){const big=/Lech|Armored|Dragon|Turtle/.test(n)?1.5:/Incense/.test(n)?.5:1;plinth(.9);if(/Dog|Dragon|Turtle/.test(n)){part(g,'box',fac,[.9*big,1*big,1.6*big],[0,.9+.5*big,0]);part(g,'sph',fac,[.5*big,.5*big,.5*big],[0,.9+1.2*big,.7*big])}else if(/Incense/.test(n)){part(g,'cyl',fac,[.6,.8,.6],[0,1.3,0])}else{const f=new THREE.Group();g.add(f);f.position.y=.9;const c=fac;part(f,'cyl',c,[.5*big,1.6*big,.5*big],[0,.8*big,0]);part(f,'sph',c,[.35*big,.35*big,.35*big],[0,1.9*big,0])}return{g}}
 if(/Totem|Monolith|Worship Tower|Spire|Ceremonial Pillar/.test(n)){const s=/Monolith|Worship/.test(n)?1.5:1;const c=/Ossified/.test(n)?'#e8dcc8':fac;part(g,'box',c,[1.1*s,6*s,.8*s],[0,3*s,0]);part(g,'cone',A,[.5*s,1*s,.5*s],[0,6.5*s,0],.6);return{g}}
 if(/Shrine Base/.test(n)){plinth(1.1);part(g,'sph','#d4a849',[.5,.6,.5],[0,1.7,0],.2);return{g}}
 if(/Shrine|Altar/.test(n)){const c=/Sentient/.test(n)?'#8a7868':'#7a2a2a';part(g,'box','#d8d2c4',[2.6,.6,2],[0,.3,0]);part(g,'box',c,[2,1.6,1.4],[0,1.4,0]);part(g,'cone',c,[1.8,1,1.8],[0,2.7,0],0,1,[0,Math.PI/4,0]);part(g,'sph',L,[.25,.25,.25],[0,1.4,.75],1);return{g}}
 if(/Railjack Monument/.test(n)){plinth(1.5,'#8a8f96');part(g,'cone','#c8d0d8',[1.2,5,1.2],[0,3,0],0,1,[Math.PI/2,0,0]);part(g,'box','#c8d0d8',[4,.2,1.4],[0,3,.5]);return{g}}
 if(/[Tt]roph|Floofs|Dojo Remaster/.test(n)){plinth(1);part(g,'cyl','#d4a849',[.35,.7,.35],[0,1.35,0],.2);part(g,'sph','#d4a849',[.45,.35,.45],[0,1.85,0],.2);return{g}}
 if(/Prex/.test(n)){part(g,'box',A,[.8,1.2,.05],[0,3,0],.3);return{g}}
 if(/Noggle/.test(n)){for(let i=0;i<3;i++){const f=new THREE.Group();f.position.set(i*.6-.6,0,0);g.add(f);part(f,'cyl',['#c8a0d0','#90c8e0','#e0b070'][i],[.18,.4,.18],[0,.2,0]);part(f,'sph',['#c8a0d0','#90c8e0','#e0b070'][i],[.22,.22,.22],[0,.55,0])}return{g}}
 if(/Tributa/.test(n)){plinth(1.2);part(g,'box',L,[3,1,.1],[0,2.6,0],1,.85);return{g}}
 if(/Arrival Gate|Start Gate|Checkpoint Gate|End Gate/.test(n)){const c=/End/.test(n)?'#ff4a3a':/Check/.test(n)?'#ffb000':/Start/.test(n)?'#4aff8a':'#2aa79b';part(g,'box','#d8d2c4',[.6,6,.6],[-2.6,3,0]);part(g,'box','#d8d2c4',[.6,6,.6],[2.6,3,0]);part(g,'box',c,[5.8,.5,.4],[0,6,0],1);part(g,'pl',c,[4.6,5.6,1],[0,2.9,0],.8,.25);return{g}}
 if(/Lantern|Lamp|Light|Sconce|Torch|Fixture/.test(n)){
  if(/Light Bar/.test(n)){part(g,'box',L,[3,.2,.2],[0,.15,0],1);return{g}}
  if(/Ceiling|Hanging|Sconce|Strung|Fixture|Pillar With Lights/.test(n)&&!/Pillar With/.test(n)){part(g,'cyl','#444',[.05,2,.05],[0,9,0]);part(g,'sph',L,[.5,.5,.5],[0,7.8,0],1);return{g}}
  if(/Pillar With Lights/.test(n)){part(g,'box','#5c5f62',[.9,7,.9],[0,3.5,0]);for(let i=1;i<4;i++)part(g,'box','#ffb060',[.95,.25,.95],[0,i*1.8,0],1);return{g}}
  const h=/Stone Lantern|Aru|Soru/.test(n)?1.6:/Ramu|Standard|Post|Stand/.test(n)?4:/Torch/.test(n)?3:2.6;
  part(g,'cyl',fac,[.18,h,.18],[0,h/2,0]);if(/Aru|Soru|Stone Lantern/.test(n)){part(g,'box','#b0a898',[1.1,.2,1.1],[0,h,0]);part(g,'box',L,[.6,.6,.6],[0,h+.35,0],1);part(g,'cone','#b0a898',[.9,.6,.9],[0,h+.9,0])}
  else part(g,/Torch/.test(n)?'cone':'sph',/Torch/.test(n)?'#ff8a3a':L,[.45,.55,.45],[0,h+.3,0],1);return{g}}
 if(/Archive Tower|Edifice Tower/.test(n)){part(g,'box','#f0e6cc',[4,22,4],[0,11,0]);part(g,'box','#d4a849',[4.4,.6,4.4],[0,22,0],.3);part(g,'cone','#d4a849',[2.4,4,2.4],[0,24,0],.3,1,[0,Math.PI/4,0]);return{g}}
 if(/Pillar|Column|Pole|Post|Spire/.test(n)){const h=/Galleon Spire/.test(n)?14:/Blubber/.test(n)?7:9,c=/Blubber/.test(n)?'#c07a78':fac;part(g,/Galleon|Fortress|Tenno Pillar|Entrance/.test(n)?'box':'cyl',c,[/Pole|Post/.test(n)?.2:.9,h,/Pole|Post/.test(n)?.2:.9],[0,h/2,0]);if(/Orokin|Entrati|Ornate/.test(n))part(g,'box','#d4a849',[1.5,.5,1.5],[0,h,0],.3);if(/Pole|Post/.test(n))part(g,'pl',cloth,[1.2,2,1],[.6,h-1.3,0]);return{g}}
 if(/Banner|Flag/.test(n)){const tall=/Large|Queens|Long|Standing/.test(n)?1.5:1;if(/Holographic/.test(n)){part(g,'pl','#6ad0ff',[2*tall,4*tall,1],[0,3.5*tall,0],1,.6);return{g}}part(g,'cyl','#3a3a3a',[.1,6*tall,.1],[0,3*tall,0]);part(g,'box','#3a3a3a',[2*tall,.1,.1],[0,6*tall,0]);part(g,'pl',cloth,[1.8*tall,3.8*tall,1],[0,4*tall,0]);return{g}}
 if(/Energy Barrier/.test(n)){part(g,'sph','#6ae0ff',[2.4,2.4,2.4],[0,2.4,0],.6,.2);return{g}}
 if(/Porthole/.test(n)){part(g,'tor','#5c5f62',[1.6,1.6,3],[0,3.5,0]);part(g,'disc','#2a6a8a',[1.5,.05,1.5],[0,3.5,0],.5,.6,[Math.PI/2,0,0]);return{g}}
 if(/Pergola/.test(n)){for(const[x,z]of[[-2,-2],[2,-2],[-2,2],[2,2]])part(g,'box','#e8e0d0',[.3,4,.3],[x,2,z]);part(g,'box','#9ac08a',[5,.3,5],[0,4.1,0]);return{g}}
 if(/Arch|Door|Frame/.test(n)){const s=/Triumphant|Tall|Amphitheater/.test(n)?1.6:1,c=/Debtors|Armored/.test(n)?'#5c5f62':fac;part(g,'box',c,[.7*s,5*s,.7*s],[-2.2*s,2.5*s,0]);part(g,'box',c,[.7*s,5*s,.7*s],[2.2*s,2.5*s,0]);part(g,'box',c,[5.6*s,.8*s,.9*s],[0,5.2*s,0]);if(/Garden|Tenno/.test(n))part(g,'box',A,[6.2*s,.3*s,1.1*s],[0,5.7*s,0]);return{g}}
 if(/Bridge/.test(n)){const l=/16m/.test(n)?14:6;part(g,'box',fac,[2.2,.4,l],[0,1,0]);part(g,'box',fac,[.15,1,l],[-1,1.6,0]);part(g,'box',fac,[.15,1,l],[1,1.6,0]);return{g}}
 if(/Pipe/.test(n)){part(g,'cyl','#7a8088',[.5,6,.5],[0,.6,0],0,1,[0,0,Math.PI/2]);return{g}}
 if(/Tank/.test(n)){part(g,'cyl','#9aa0a8',[1.2,3,1.2],[0,1.5,0]);part(g,'sph','#9aa0a8',[1.2,.6,1.2],[0,3,0]);return{g}}
 if(/Driftwood|Log/.test(n)){part(g,'cyl','#9a8060',[.35,3.5,.35],[0,.35,0],0,1,[0,0,Math.PI/2]);return{g}}
 if(/Rock|Cairn|Boulder|Glacier|Coral|Shard|Sculpture/.test(n)){
  if(/Cairn/.test(n)){for(let i=0;i<4;i++)part(g,'dod','#8a8478',[.8-i*.15,.4,.8-i*.15],[0,.35+i*.65,0]);return{g}}
  if(/Glacier/.test(n)){part(g,'cone','#cfe8ff',[2.2,6,2.2],[0,3,0],.2,.85);return{g}}
  if(/Coral/.test(n)){for(let i=0;i<3;i++)part(g,'cone','#ff8a6a',[.6,4+i*1.5,.6],[i-1,(4+i*1.5)/2,i%2],.3);return{g}}
  if(/Shard/.test(n)){for(let i=0;i<4;i++)part(g,'cone','#e8f0ff',[.4,2.5+i*.6,.4],[Math.cos(i*1.6)*.6,1.3,Math.sin(i*1.6)*.6],.4,1,[Math.cos(i)*.3,0,Math.sin(i)*.3]);return{g}}
  const s=/Wall/.test(n)?[5,4,1.6]:/Boulder|Martian/.test(n)?[2.2,1.8,2]:/Sculpture/.test(n)?[1,3,1]:[1.4,1.1,1.3];
  part(g,'dod',/Lua/.test(n)?'#e0e4ec':/Moss/.test(n)?'#6a7a50':'#8a8478',s,[0,s[1]*.7,0]);return{g}}
 if(/Bench|Table|Chair|Stool|Couch|Mattress|Seat/.test(n)){const c=/Orokin/.test(n)?'#f0e6cc':/Zariman/.test(n)?'#b8c0c8':fac;
  if(/Mattress/.test(n)){part(g,'box',c,[2,.5,3.6],[0,.25,0]);part(g,'box','#e8e8f0',[1.8,.2,.8],[0,.6,-1.2]);return{g}}
  if(/Table/.test(n)){part(g,'box',c,[/Ostron/.test(n)?5:2.6,.2,1.6],[0,1.1,0]);part(g,'box',c,[.2,1,1.2],[-.9,.5,0]);part(g,'box',c,[.2,1,1.2],[.9,.5,0]);return{g}}
  if(/Stool|Chair/.test(n)&&!/Lesson/.test(n)){part(g,'cyl',c,[.4,1,.4],[0,.5,0]);return{g}}
  const l=/4m|Hamlet|Mall/.test(n)?4:/Couch/.test(n)?3:2.6;part(g,'box',c,[l,.5,1],[0,.6,0]);if(/Couch|Lesson|Booth/.test(n))part(g,'box',c,[l,1.2,.3],[0,1.2,-.4]);return{g}}
 if(/Drop Pod/.test(n)){part(g,'cyl','#6a6a5a',[1.2,4,1.2],[0,2,0]);part(g,'cone','#8a4b22',[1.2,1.6,1.2],[0,4.8,0]);return{g}}
 if(/Cloning Pod|Containment/.test(n)){part(g,'cyl','#5c5f62',[1,.4,1],[0,.2,0]);part(g,'cyl',/Cloning/.test(n)?'#9ad03a':'#6ae0ff',[.9,3.2,.9],[0,2,0],.4,.45);part(g,'cyl','#5c5f62',[1,.4,1],[0,3.7,0]);return{g}}
 if(/Cauldron/.test(n)){part(g,'cyl','#4a4d50',[1.6,1.6,1.6],[0,.8,0]);part(g,'disc','#9ad03a',[1.4,.05,1.4],[0,1.62,0],.8);return{g}}
 if(/Barrel/.test(n)){for(let i=0;i<3;i++)part(g,'cyl','#7a2a2a',[.5,1.3,.5],[i*1.05-1.05,.65,0]);part(g,'cyl','#7a2a2a',[.5,1.3,.5],[-.5,1.95,0]);return{g}}
 if(/Canopy|Stall|Awning|Shelter/.test(n)){for(const[x,z]of[[-1.8,-1.2],[1.8,-1.2],[-1.8,1.2],[1.8,1.2]])part(g,'box','#8a6a48',[.18,3,.18],[x,1.5,z]);part(g,'box',/Blue|Ocean/.test(n)?'#3a6ab0':/Green/.test(n)?'#4a8a4a':'#b8402a',[4.2,.15,3],[0,3.1,0],0,1,[.12,0,0]);if(/Stall|Shelter/.test(n))part(g,'box','#a87a4a',[3.4,1,1],[0,.5,.6]);return{g}}
 if(/Auction Platform|Cryo Platform|Command Platform/.test(n)){part(g,'disc','#c8d0d8',[3.4,.5,3.4],[0,.25,0]);part(g,'tor','#6ad0ff',[3.2,3.2,3.2],[0,.55,0],1,1,[Math.PI/2,0,0]);return{g}}
 if(/Screen|Billboard|Sign|Poster|Board|Icon|Display Board/.test(n)){const neon=/Sign/.test(n),big=/Billboard/.test(n)?2:1;if(!/Poster/.test(n))part(g,'box','#3a3a3a',[.2,3*big,.2],[0,1.5*big,0]);part(g,'box',neon?A:/Poster|Icon/.test(n)?cloth:'#6ad0ff',[2.4*big,1.5*big,.1],[0,3.6*big,0],neon||!/Poster|Icon/.test(n)?.9:0);return{g}}
 if(/Machine|Vending|Console|Podium|Interface|Case|Locker|Container|Cart|Storage|Display Stand|Transaction|Control Station/.test(n)){
  const tall=/Locker|Vending|Machine/.test(n),c=fac;part(g,'box',c,[/Container/.test(n)?3:1.4,tall?2.6:1.2,/Container/.test(n)?1.6:1],[0,tall?1.3:.6,0]);
  if(/Case|Display Stand/.test(n))part(g,'box','#bfe8ff',[1.3,1,.9],[0,1.7,0],.2,.35);
  if(/Console|Interface|Podium|Control/.test(n))part(g,'box','#6ad0ff',[1.2,.6,.05],[0,1.6,.3],1,1,[-.5,0,0]);
  if(/Vending/.test(n))part(g,'box','#ff3ad0',[1.2,1.8,.05],[0,1.5,.52],.8);return{g}}
 if(/Cannon|Turret|Weapon System|Dragon/.test(n)){part(g,'box','#5c5f62',[1.6,1.2,1.6],[0,.6,0]);part(g,'cyl','#4a4d50',[.35,/Cannon/.test(n)?4:2.2,.35],[0,1.6,1],0,1,[Math.PI/2.4,0,0]);return{g}}
 if(/Saw/.test(n)){part(g,'disc','#8a8f96',[2.2,.2,2.2],[0,2.4,0],0,1,[Math.PI/2,0,0]);part(g,'box','#5c5f62',[.8,2,.8],[0,1,0]);return{g}}
 if(/Bulwark/.test(n)){part(g,'box','#5c5f62',[3,2.2,.4],[0,1.1,0]);return{g}}
 if(/Crane/.test(n)){part(g,'box','#ffb000',[.6,12,.6],[0,6,0]);part(g,'box','#ffb000',[8,.6,.6],[3,12,0]);part(g,'cyl','#444',[.05,5,.05],[6.5,9.5,0]);return{g}}
 if(/Barge/.test(n)){part(g,'box','#7a8088',[4,1.4,10],[0,.7,0]);part(g,'box','#5c6068',[3,1.6,3],[0,2.2,-2.5]);return{g}}
 if(/Boat/.test(n)){part(g,'cone','#f0f0e8',[.9,2,.9],[0,.4,0],0,1,[Math.PI/2,0,0]);return{g}}
 if(/Balloon/.test(n)){part(g,'sph',/Purple/.test(n)?'#7a3aa0':'#b8402a',[2.2,2.6,2.2],[0,11,0]);part(g,'cyl','#8a6a48',[.03,8,.03],[0,4,0]);part(g,'box','#8a6a48',[1.2,.6,1.2],[0,7.6,0]);return{g}}
 if(/Fan Blades/.test(n)){part(g,'cyl','#8a92a0',[.6,.6,.6],[0,10,0]);for(let i=0;i<3;i++)part(g,'box','#c8d0d8',[6,.1,.8],[0,10,0],0,1,[0,i*Math.PI/3*2,0]);return{g}}
 if(/All Seeing Eye/.test(n)){part(g,'tor','#8a7868',[2.6,2.6,4],[0,4,0]);part(g,'sph','#ff6a3a',[1.2,1.2,1.2],[0,4,0],1);return{g}}
 if(/Cosmic Clock/.test(n)){part(g,'tor','#d4a849',[3.4,3.4,3],[0,4.2,0],.3);part(g,'tor','#d4a849',[2.2,2.2,3],[0,4.2,0],.3);part(g,'box','#d4a849',[.2,3,.2],[0,4.9,0],.3,1,[0,0,.6]);plinth(.8,'#f0e6cc');return{g}}
 if(/Holographic Projection/.test(n)){const c=/Saturn/.test(n)?'#ffd08a':'#ff7a5a';part(g,'disc','#5c5f62',[2,.5,2],[0,.25,0]);part(g,'sph',c,[1.6,1.6,1.6],[0,3.2,0],.9,.55);if(/Saturn/.test(n))part(g,'tor',c,[2.8,2.8,1],[0,3.2,0],.9,.7,[1.3,0,.2]);else for(let i=0;i<3;i++)part(g,'dod',c,[.4,.4,.4],[Math.cos(i*2)*2.4,3.2+i*.3,Math.sin(i*2)*2.4],.9,.6);return{g}}
 if(/Orb/.test(n)){plinth(1);part(g,'sph',/Energy/.test(n)?L:'#d4a849',[.8,.8,.8],[0,1.9,0],/Energy/.test(n)?1:.3);return{g}}
 if(/Cyst|Egg|Zygote/.test(n)){part(g,'sph','#c07a88',[/Egg/.test(n)?.7:1.1,/Egg/.test(n)?1:.9,/Egg/.test(n)?.7:1.1],[0,.8,0],.15);return{g}}
 if(/Glow Seed|Glow Pod|Bollard/.test(n)){part(g,'sph','#c4e04a',[.5,.6,.5],[0,/Bollard/.test(n)?1.6:.5,0],1);if(/Bollard/.test(n))part(g,'cyl','#9a5060',[.3,1.4,.3],[0,.7,0]);return{g}}
 if(/Tendril/.test(n)){part(g,'tor','#9a5060',[2,3,2],[0,1.5,0],0,1,[0,0,0]);return{g}}
 if(/Web/.test(n)){part(g,'pl','#e8d8d0',[4,3,1],[0,4,0],0,.35);return{g}}
 if(/Rib|Ribs|Spinal/.test(n)){for(let i=0;i<3;i++)part(g,'tor',/Hunhow|Sentient/.test(n)?'#e8dcc8':'#c8a8a0',[2.5,3.5,2.5],[i*1.2-1.2,0,0],0,1,[0,Math.PI/2,0]);return{g}}
 if(/Sundial/.test(n)){part(g,'disc','#b8a888',[1.4,.4,1.4],[0,.2,0]);part(g,'cone','#5a4a30',[.15,1.2,.6],[0,.9,0]);return{g}}
 if(/Weapon Rack/.test(n)){part(g,'box','#6a5038',[3,.2,.4],[0,2.4,0]);part(g,'box','#6a5038',[3,.2,.4],[0,.8,0]);for(let i=0;i<4;i++)part(g,'box','#a0a8b0',[.08,2.8,.08],[i*.8-1.2,1.6,.1]);return{g}}
 if(/Vanishing|^Cube$|^Wedge$|Floor Tile/.test(n)){const c=/Vanishing/.test(n)?'#ff6a1f':'#e8e8e4';part(g,'box',c,/Tile/.test(n)?[2.4,.3,2.4]:[2,2,2],[0,1,0],/Vanishing/.test(n)?.3:0,/Vanishing/.test(n)?.75:1);return{g,lift:1}}
 if(/Laser Trap/.test(n)){part(g,'box','#ff2a2a',[6,.08,.08],[0,1.2,0],1);part(g,'box','#444',[.3,1.6,.3],[-3,.8,0]);part(g,'box','#444',[.3,1.6,.3],[3,.8,0]);return{g}}
 if(/Kill Trap|Boundary Trap/.test(n)){part(g,'box','#ff3a3a',[3,2,3],[0,1,0],.6,.25);return{g}}
 if(/Navigation Arrow/.test(n)){part(g,'cone','#ff6a1f',[.7,1.4,.3],[0,1.4,0],1,1,[Math.PI/2,0,0]);return{g}}
 if(/Toy/.test(n)){part(g,'box',A,[1,.3,.3],[0,.9,0],.3);return{g}}
 part(g,'box',fac,[1.4,1.4,1.4],[0,.7,0]);return{g}
}
// ---------- room layout ----------
const parse=s=>s.split('; ').map(t=>{const m=t.match(/^(.*?) ×(\d+)(.*)$/);return m?{n:m[1],q:+m[2],x:m[3]}:{n:t,q:/troph/i.test(t)?12:0,x:''}});
const info=GEO.map((g,i)=>{const bs=g.b,area=b=>(b[2]-b[0])*(b[3]-b[1]);const mb=bs.reduce((a,b)=>area(b)>area(a)?b:a,bs[0]);
 const xs=bs.flatMap(b=>[b[0],b[2]]),ys=bs.flatMap(b=>[b[1],b[3]]);
 return{mb,bb:[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)],cx:(mb[0]+mb[2])/2,cz:(mb[1]+mb[3])/2,y:g.f*H}});
function spots(kind,n,I,rnd){const[x1,z1,x2,z2]=I.mb,w=x2-x1,d=z2-z1,cx=I.cx,cz=I.cz,m=Math.min(3,Math.min(w,d)*.15),out=[];
 const door=GEO[I.i].d.map(p=>({x:p[0],z:p[1]})).sort((a,b)=>Math.hypot(a.x-cx,a.z-cz)-Math.hypot(b.x-cx,b.z-cz)).find(p=>p.x>=x1-1&&p.x<=x2+1&&p.z>=z1-1&&p.z<=z2+1)||{x:cx,z:z2};
 let dx=cx-door.x,dz=cz-door.z;const dl=Math.hypot(dx,dz)||1;dx/=dl;dz/=dl;const px=-dz,pz=dx,half=Math.abs(dx)*w/2+Math.abs(dz)*d/2,span=Math.abs(px)*w/2+Math.abs(pz)*d/2;
 const P=(x,z,y=0)=>out.push({x:Math.max(x1+m,Math.min(x2-m,x)),z:Math.max(z1+m,Math.min(z2-m,z)),y});
 const line=(ox,oz,len)=>{for(let i=0;i<n;i++){const t=n===1?0:(i/(n-1)-.5)*len;P(ox+px*t,oz+pz*t)}};
 if(kind==='center'){if(n===1)P(cx,cz);else for(let i=0;i<n;i++){const a=i/n*Math.PI*2,r=Math.min(w,d)*.14;P(cx+Math.cos(a)*r,cz+Math.sin(a)*r)}}
 else if(kind==='ring'){for(let i=0;i<n;i++){const a=i/n*Math.PI*2,r=Math.min(w,d)*.33;P(cx+Math.cos(a)*r,cz+Math.sin(a)*r)}}
 else if(kind==='far')line(cx+dx*half*.78,cz+dz*half*.78,Math.min(span*1.5,n*4));
 else if(kind==='door'){for(let i=0;i<n;i++){const side=i%2?1:-1,k=Math.floor(i/2);P(door.x+dx*(4+k*3.5)+px*side*Math.min(4.5,span*.5),door.z+dz*(4+k*3.5)+pz*side*Math.min(4.5,span*.5))}}
 else if(kind==='path'){for(let i=0;i<n;i++){const t=(i+1)/(n+1);P(door.x+(cx-door.x)*t*1.6+px*(i%2?2.5:-2.5),door.z+(cz-door.z)*t*1.6+pz*(i%2?2.5:-2.5))}}
 else if(kind==='corner'){const c=[[x1,z1],[x2,z1],[x2,z2],[x1,z2]];for(let i=0;i<n;i++)P(...c[i%4])}
 else if(kind==='left'||kind==='right'){const s=kind==='left'?1:-1;for(let i=0;i<n;i++)P(cx+px*s*span*.55+dx*(i-(n-1)/2)*4,cz+pz*s*span*.55+dz*(i-(n-1)/2)*4)}
 else if(kind==='wall'){const pw=[[x1+m,z1+m,x2-m,z1+m],[x2-m,z1+m,x2-m,z2-m],[x2-m,z2-m,x1+m,z2-m],[x1+m,z2-m,x1+m,z1+m]],L=2*(w+d-4*m),off=rnd()*L;
  for(let i=0;i<n;i++){let t=(off+i*L/n)%L;for(const s of pw){const sl=Math.hypot(s[2]-s[0],s[3]-s[1]);if(t<=sl){const x=s[0]+(s[2]-s[0])*t/sl,z=s[1]+(s[3]-s[1])*t/sl;if(Math.hypot(x-door.x,z-door.z)>5)P(x,z);else P(x+dx*3,z+dz*3);break}t-=sl}}}
 else if(kind==='air'){for(let i=0;i<n;i++)P(x1+m+rnd()*(w-2*m),z1+m+rnd()*(d-2*m),7+rnd()*5)}
 else for(let i=0;i<n;i++)P(x1+m+rnd()*(w-2*m),z1+m+rnd()*(d-2*m));
 return out}
const kindOf=z=>/left|kuva side|day side/i.test(z)?'left':/parvos side|night side/i.test(z)?'right':/corner/i.test(z)?'corner':/ring|carillon|drums|council/i.test(z)?'ring':/^(air|ceiling|floating)$/i.test(z)?'air':/path|road|steps|launch line/i.test(z)?'path':/far end|front|head seat|stage|viewing|window|back wall|alcoves|throne-piece|card wall|noggle wall|fish stall/i.test(z)?'far':/entrance|door|exit|threshold|welcome|signs|guardian|watcher|waypoint|cannons|spawn/i.test(z)?'door':/centre|center|heart|specimen|^line$|altar|island|vertical|offering|fallen giant|crash|eidolon|lab corner|^water$|^sand$|^ice$|^tree$|^incense$|^rest$|^gate$|^stone$|^lua$/i.test(z)?'center':/wall|over each|side|banner|pillar|frame|structure|column|ruin|lights?$|ranks|stalls|gantr|edges|trim|window|reef|branding|screens|flags|storage|stores|shelf|plinths|beds|crew|quay|tables|seating|hedges|defence|weapons?$/i.test(z)?'wall':'scatter';
// ---------- scene ----------
const R3=new THREE.WebGLRenderer({canvas:cv,antialias:true});R3.setPixelRatio(Math.min(2,devicePixelRatio));
const scene=new THREE.Scene();scene.add(new THREE.HemisphereLight(0xffffff,0x6a6458,.75));const sun=new THREE.DirectionalLight(0xffffff,.65);sun.position.set(.6,1,.45);scene.add(sun);
const cam=new THREE.PerspectiveCamera(42,1,1,6000);const ctl=new THREE.OrbitControls(cam,cv);ctl.enableDamping=false;ctl.maxPolarAngle=Math.PI*.49;
const floors={},rooms={},dyn=[];
FLOORS.forEach(F=>{const g=new THREE.Group();floors[F.f]=g;scene.add(g)});
GEO.forEach((G0,i)=>{const I=info[i];I.i=i;const F=FLOORS.find(x=>x.f===G0.f),R=ROOMS[i],pal=(R&&R.p)||F.pal,link=LINKS.has(G0.k);
 const grp=new THREE.Group();grp.position.y=I.y;floors[G0.f].add(grp);rooms[i]=grp;
 const fc=link?mix(F.pal[0],'#808080',.35):pal[0],wc=link?mix(F.pal[1],'#808080',.3):pal[1],wh=link?1.6:3.2;
 G0.b.forEach(b=>{const w=b[2]-b[0],d=b[3]-b[1],x=(b[0]+b[2])/2,z=(b[1]+b[3])/2;part(grp,'box',fc,[w,1,d],[x,-.5,z]);
  const in1=(px,pz)=>G0.b.some(o=>o!==b&&px>o[0]&&px<o[2]&&pz>o[1]&&pz<o[3]);
  const wall=(ax,az,bx,bz,nx,nz)=>{const len=Math.hypot(bx-ax,bz-az),k=Math.max(1,Math.ceil(len/4)),sl=len/k;for(let t=0;t<k;t++){const f=(t+.5)/k,px=ax+(bx-ax)*f,pz=az+(bz-az)*f;
   if(in1(px-nx*.6,pz-nz*.6)||in1(px+nx,pz+nz))continue;part(grp,'box',wc,nx?[.5,wh,sl+.02]:[sl+.02,wh,.5],[px-nx*.25,wh/2,pz-nz*.25])}};
  wall(b[0],b[1],b[2],b[1],0,-1);wall(b[0],b[3],b[2],b[3],0,1);wall(b[0],b[1],b[0],b[3],-1,0);wall(b[2],b[1],b[2],b[3],1,0)});
 G0.d.forEach(p=>part(grp,'box',F.pal[4],[3.2,.12,3.2],[p[0],.06,p[1]],.8));
 if(G0.k==='ce')part(grp,'cyl',F.pal[4],[3,H*.9,3],[I.cx,H*.45,I.cz],.5,.25);
 if(G0.k==='re'){part(grp,'cyl','#3a4656',[5,8,5],[I.cx,4,I.cz]);part(grp,'cyl',F.pal[4],[2.6,16,2.6],[I.cx,8,I.cz],1,.8)}
 if(!R)return;const rnd=rng(i*977+13);let haze=false;
 R.z.forEach(([z,s])=>{const kind=kindOf(z);parse(s).forEach(it=>{const n=Math.min(it.q,/Noggle/.test(it.n)?8:16);if(!n)return;
  const P=prop(it.n,pal,R);if(P.particles){const[c,cnt,sz,top]=P.particles,[x1,z1,x2,z2]=I.mb,pos=[];for(let k=0;k<cnt;k++)pos.push(x1+rnd()*(x2-x1),1+rnd()*top,z1+rnd()*(z2-z1));
   const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));grp.add(new THREE.Points(geo,new THREE.PointsMaterial({color:c,size:sz*.5,sizeAttenuation:true})));return}
  if(P.haze){haze=true;return}
  spots(kind,n,I,rnd).forEach((p,k)=>{const o=k?P.g.clone():P.g;o.scale.setScalar(Math.min(3,Math.max(1,Math.sqrt(Math.min(I.mb[2]-I.mb[0],I.mb[3]-I.mb[1])/12))));o.position.set(p.x,p.y+(P.lift?rnd()*5:0),p.z);o.rotation.y=Math.atan2(I.cx-p.x,I.cz-p.z)+(kind==='scatter'?rnd()*2:0);
   if(/Drop Pod/.test(it.n)&&/Crash/i.test(z))o.rotation.z=.6;grp.add(o)})})});
 if(haze){const[x1,z1,x2,z2]=I.mb;part(grp,'box',pal[4],[x2-x1-1,9,z2-z1-1],[(x1+x2)/2,4.5,(z1+z2)/2],0,.1)}
});
// ---------- view state ----------
let mode={f:null,i:null},raf=0;
const bg=()=>{const c=getComputedStyle(host).backgroundColor;scene.background=new THREE.Color(c.startsWith('rgb')?c:'#ebe7da');req()};
const req=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;draw()})};
ctl.addEventListener('change',req);
function size(){const w=host.clientWidth,h=cv.clientHeight;R3.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();req()}
new ResizeObserver(size).observe(host);
const nameOf=i=>{const g=GEO[i];return g.k==='ce'?'Lift':META[g.k].n};
function labels(){const W=cv.clientWidth,Hh=cv.clientHeight,v=new THREE.Vector3();let h='';
 const items=mode.f===null?FLOORS.map(F=>{const ids=GEO.map((g,i)=>i).filter(i=>GEO[i].f===F.f),bb=ids.map(i=>info[i].bb);return{t:F.code+' · '+F.name,x:Math.min(...bb.map(b=>b[0]))-10,z:(Math.min(...bb.map(b=>b[1]))+Math.max(...bb.map(b=>b[3])))/2,y:F.f*(H+70)+2}})
  :GEO.map((g,i)=>i).filter(i=>GEO[i].f===mode.f&&ROOMS[i]&&(mode.i===null||mode.i===i)).map(i=>({t:nameOf(i),x:info[i].cx,z:info[i].cz,y:info[i].y+(mode.i===null?14:22),i}));
 items.forEach(o=>{v.set(o.x,o.y,o.z).project(cam);if(v.z>1)return;const x=(v.x+1)/2*W,y=(1-v.y)/2*Hh;if(x<0||x>W||y<0||y>Hh)return;
  h+=`<span style="left:${x.toFixed(0)}px;top:${y.toFixed(0)}px"${o.i!==undefined?` data-i="${o.i}"`:''}>${o.t.replace(/[&<>]/g,'')}</span>`});lb.innerHTML=h}
function draw(){ctl.update();R3.render(scene,cam);labels()}
function frame(bb,y,k){const[x1,z1,x2,z2]=bb,cx=(x1+x2)/2,cz=(z1+z2)/2,s=Math.max(x2-x1,z2-z1,30);ctl.target.set(cx,y,cz);cam.position.set(cx+s*.32*k,y+s*.55*k,cz+s*.62*k);cam.near=Math.max(.5,s/200);cam.far=s*40;cam.updateProjectionMatrix();ctl.update();req()}
function show(f,i){mode={f,i};FLOORS.forEach(F=>{floors[F.f].visible=f===null||F.f===f;floors[F.f].position.y=f===null?F.f*70:0});
 document.querySelectorAll('#v3dfl button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.f===(f===null?'all':String(f)))));
 if(f===null){const bb=GEO.map((g,j)=>info[j].bb);ctl.target.set(20,5*(H+70)-20,-90);cam.position.set(1000,5*(H+70)+620,1250);cam.near=2;cam.far=8000;cam.updateProjectionMatrix();ctl.update();req();cap.textContent='The whole dojo, B1 at the bottom to floor 10 at the top. Pick a floor or a room picture to look inside.';return}
 const F=FLOORS.find(x=>x.f===f);
 if(i===null){const ids=GEO.map((g,j)=>j).filter(j=>GEO[j].f===f),bb=ids.map(j=>info[j].bb);frame([Math.min(...bb.map(b=>b[0])),Math.min(...bb.map(b=>b[1])),Math.max(...bb.map(b=>b[2])),Math.max(...bb.map(b=>b[3]))],f*H,1);cap.textContent=`Floor ${F.code} · ${F.name}: ${F.sub}. Click a room name to zoom in.`}
 else{frame(info[i].mb,f*H,1.7);cap.textContent=`Floor ${F.code} · ${nameOf(i)}: ${ROOMS[i].c}`}}
$('#v3dfl').innerHTML='<button data-f="all">Whole dojo</button>'+FLOORS.map(F=>`<button data-f="${F.f}">${F.code}</button>`).join('');
$('#v3dfl').addEventListener('click',e=>{const b=e.target.closest('button');if(b)show(b.dataset.f==='all'?null:+b.dataset.f,null)});
lb.addEventListener('click',e=>{const s=e.target.closest('span[data-i]');if(s){const i=+s.dataset.i;show(GEO[i].f,i)}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-3d]');if(!b)return;const v=b.dataset['3d'];if(v.startsWith('f'))show(+v.slice(1),null);else show(GEO[+v].f,+v);host.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})});
// ---------- room pictures ----------
const TR=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});TR.setSize(560,315,false);const tc=new THREE.PerspectiveCamera(40,16/9,.5,3000);
const q=[];let busy=false;
function shoot(){if(busy||!q.length)return;busy=true;requestAnimationFrame(()=>{const img=q.shift(),i=+img.dataset.i,f=GEO[i].f,I=info[i];
 const vis=FLOORS.map(F=>floors[F.f].visible);FLOORS.forEach(F=>floors[F.f].visible=F.f===f);
 const[x1,z1,x2,z2]=I.mb,cx=(x1+x2)/2,cz=(z1+z2)/2,s=Math.max(x2-x1,z2-z1);const fy=floors[f].position.y;tc.position.set(cx+s*.62,I.y+fy+s*.78,cz+s*1.05);tc.lookAt(cx,I.y+fy,cz);
 TR.render(scene,tc);img.src=TR.domElement.toDataURL('image/jpeg',.82);img.closest('.shot').classList.add('done');
 FLOORS.forEach((F,k)=>floors[F.f].visible=vis[k]);busy=false;shoot()})}
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);q.push(e.target.querySelector('img'));shoot()}}),{rootMargin:'600px'});
document.querySelectorAll('.shot').forEach(b=>io.observe(b));
const mo=new MutationObserver(bg);mo.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});matchMedia('(prefers-color-scheme: dark)').addEventListener('change',bg);
bg();size();show(null,null);
}
}
