// ---------- placement engine: recipes -> exact pieces ----------
// Room frame: stand in the room's entrance door facing in. "across" = units right (+) / left (-) of the centre line,
// "deep" = units in from the entrance wall, "height" = units above the floor, rotation 0 = facing the entrance, 90 = facing the right wall.
// Recipe coordinates u,v are fractions of the half-width / half-depth: u -1 left wall .. +1 right wall, v -1 entrance wall .. +1 far wall.
const LINKS=new Set(['cs','cc','cx','ce','re']);
const FXC={Fireflies:10,Butterflies:10,'Falling Leaves':10,Bubbles:10,Fog:20,Steam:20,Fire:20,'Embers Flowing':20,'Light Rays':20,'Light Cone':20,Sunburst:20,'Cosmic Dust':20,'Energy Beam':20,'Energy Ring':20,'Lightning Strike':20,'Water Drips':20,'Snow Falling':20,'Gravity Well':20,'Cloud Of Infested Spores':20,Beacon:5};
const isVault=n=>/Noggle|Ayatan|Zariman|Floof|Fishing troph|Prex|Lua Planter|Steel Path|Domestik|Spider Plant|Palm Plant|Broadleaf/.test(n);
const isVisitor=n=>/^Ostron (Explorer|Gatherer|Relaxed|Trader)|^Solaris (Foreman|Hazard|Rig)/.test(n);
const isEarned=n=>/[Tt]roph|Railjack Monument|Sling Stone/.test(n)&&!/Fishing/.test(n);
// working (interactive) pieces: Ascension Altar, Treasury, Trading Post, Transporter. Each keeps a clear zone around it.
const isWork=n=>/^(Trading Post|Treasury|Ascension Altar|Transporter)$/.test(n);
function cost(n){if(isWork(n))return 3;if(n in FXC)return FXC[n];if(isVisitor(n))return 0;if(/^(Sentient|Ossified Sentient) (Monolith|Totem)/.test(n))return 10;
 if(/Statue|Shrine(?! Base)|Fountain|Koi Pond|Zen Sand Garden|Zen Garden Island|Yin-Yang|Tributa|Arrival Gate|Monument|Festive|Trophy|Medallion/.test(n))return 3;
 if(/Bell\b|bells|Maple Tree|Cherry Blossom|Stone Lantern|^Aru|^Soru/.test(n))return 2;return 1}
const funded=n=>!isVault(n)&&!isVisitor(n)&&!isEarned(n);
function catOf(n){return isWork(n)?'work':n in FXC?'fx':/Tributa|Sign|Arrow/.test(n)?'sign':/Lantern|Lamp|Light|Sconce|Torch|Fixture|Glow/.test(n)?'light':/Tree|Bush|Plant|Flower|Fern|Reed|Pods|Ivy|Vine|Bamboo|Topiary|Planter|Prototaxite|Coral|Gogalla|Kathini|Dragonlily|Jadeleaf/.test(n)?'plant':/Fountain|Pond|Coolant|Water|Sand Garden|Garden Island|Yin-Yang|Lake/.test(n)?'water':/Statue|Bust|Throne|Shrine|Altar|Totem|Monolith|Noggle|Ayatan|Bell|Drum|Orb|Clock|Eye|Holographic Projection|Icon/.test(n)?'statue':/Troph|troph|Floof|Monument|Prex/.test(n)?'trophy':/Banner|Flag|Poster/.test(n)?'banner':/Bench|Table|Chair|Stool|Couch|Mattress|Seat|Rug/.test(n)?'furniture':/Ostron Explorer|Gatherer|Relaxed|Trader|Foreman|Hazard|Rig Jockey|Dummy/.test(n)?'figure':/Pillar|Column|Tower|Arch|Gate|Door|Frame|Trim|Wall|Bridge|Pergola|Medallion|Spire|Post|Pole/.test(n)?'structure':'prop'}
const CATCOL={work:'#d63384',fx:'#8a7ad8',sign:'#0d9488',light:'#e0a91a',plant:'#3f9a52',water:'#2f86c8',statue:'#a8742a',trophy:'#c9a227',banner:'#c0392b',furniture:'#8a5a3a',figure:'#d0662a',structure:'#6b7686',prop:'#5a6470'};
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// true room outline (traced from the Dojo Planner / in-game map): even-odd test over its loops
function inShape(g,x,z){if(!g._bb)g._bb=g.o.map(l=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(let k=0;k<l.length;k+=2){a=Math.min(a,l[k]);c=Math.max(c,l[k]);b=Math.min(b,l[k+1]);d=Math.max(d,l[k+1])}return[a,b,c,d]});
 let ins=false;g.o.forEach((l,j)=>{const B=g._bb[j];if(x<B[0]||x>B[2]||z<B[1]||z>B[3])return;for(let k=0,n=l.length,p=n-2;k<n;p=k,k+=2){const xi=l[k],zi=l[k+1],xj=l[p],zj=l[p+1];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)ins=!ins}});return ins}
const FRC={};
function frame(i){if(FRC[i])return FRC[i];const g=GEO[i],ar=b=>(b[2]-b[0])*(b[3]-b[1]),big=Math.max(...g.b.map(ar)),kb=g.b.filter(b=>ar(b)>=big*.25);
 const x1=Math.min(...kb.map(b=>b[0])),z1=Math.min(...kb.map(b=>b[1])),x2=Math.max(...kb.map(b=>b[2])),z2=Math.max(...kb.map(b=>b[3])),cx=(x1+x2)/2,cz=(z1+z2)/2;
 let fx=0,fz=-1;if(g.e>=0){const[ex,ez]=g.d[g.e],dx=cx-ex,dz=cz-ez;if(Math.abs(dx)>Math.abs(dz)){fx=Math.sign(dx)||1;fz=0}else{fx=0;fz=Math.sign(dz)||1}}
 const rx=-fz,rz=fx,w=x2-x1,d=z2-z1;
 return FRC[i]={cx,cz,fx,fz,rx,rz,hu:Math.abs(rx)*w/2+Math.abs(rz)*d/2,hv:Math.abs(fx)*w/2+Math.abs(fz)*d/2,x1,z1,x2,z2,top:Math.max(...kb.map(b=>b[5]))}}
const toW=(F,a,b)=>[F.cx+F.rx*a+F.fx*b,F.cz+F.rz*a+F.fz*b];
const toL=(F,x,z)=>[(x-F.cx)*F.rx+(z-F.cz)*F.rz,(x-F.cx)*F.fx+(z-F.cz)*F.fz];
const nameOf=j=>j<0?'':GEO[j].k==='ce'?'Lift':META[GEO[j].k].n;
const floorOf=f=>FLOORS.find(x=>x.f===f);
const fm=v=>{const r=Math.round(v*2)/2;return(Object.is(r,-0)?0:r).toString()};
const where=(F,a,b)=>Math.abs(a)<.6&&Math.abs(b)<.6?'the centre':`${Math.abs(a)<.6?'the centre line':fm(Math.abs(a))+' '+(a<0?'left':'right')}, ${fm(b+F.hv)} in`;
const FACE={ent:'facing the entrance',far:'facing the far wall',l:'facing the left wall',r:'facing the right wall',in:'facing the centre',out:'facing outward',wall:'facing into the room',rand:'turned at random (15° steps)'};
// ---------- link rooms: one design each, built from the floor style and what each door leads to ----------
function exitLabel(i,j){if(j<0)return'';const g=GEO[j];if(g.k==='ce'){const up=NB[j].map(k=>GEO[k].f).filter(f=>f!==GEO[i].f);const F=up.length?floorOf(up[0]):null;return F?(F.f>GEO[i].f?'Up to ':'Down to ')+F.code+' · '+F.name:'Lift'}return nameOf(j)+(g.f!==GEO[i].f?' ('+floorOf(g.f).code+')':'')}
function linkDesign(i){const g=GEO[i],F=floorOf(g.f),S=F.st,k=g.k,ex=g.dn.map(j=>exitLabel(i,j)).filter(Boolean),L=[];
 const between=[...new Set(ex)].join(', ');
 if(k==='cs'||k==='cx'){const long=k==='cx';
  L.push(['wall',S.lamp,long?6:5,1,'lr',1,0,'wall']);
  if(S.banner)L.push(['wall',S.banner,long?8:7,.5,'lr',1,0,'wall',long?4:3.5]);
  if(S.hang)L.push(['row',S.hang,long?4:2,0,-.6,0,.6,'ent',1,6.5]);
  if(S.trim)L.push(['row',S.trim,long?5:3,-.9,-.75,-.9,.75,'far'],['row',S.trim,long?5:3,.9,-.75,.9,.75,'far']);
  if(S.arrow)L.push(['row',S.arrow,long?4:2,0,-.5,0,.5,'far',1,.2]);
  L.push(['P2']);if(S.plant)L.push(['corner',S.plant,1.5,.8]);if(long&&S.med)L.push(['at',S.med,0,0,'ent']);if(S.fxh)L.push(['fx',S.fxh,0,0]);
  return{c:`${long?'Long hallway':'Hallway'} between ${between}. Lights run down both sides so it reads as part of ${F.name}.`,L}}
 if(k==='cc'){
  if(S.med)L.push(['at',S.med,0,0,'ent',1.6]);L.push(['doorsign']);L.push(['corner',S.pillar||S.lamp,2.5]);
  L.push(['wall',S.lamp,8,1,'lrfb',1,0,'wall',4]);if(S.hang)L.push(['ring',S.hang,4,0,0,.45,'in',1,7]);
  if(S.banner)L.push(['flank',S.banner,4.2,1.2]);
  L.push(['P2']);if(S.plant)L.push(['ring',S.plant,8,0,0,.62,'in',.9,0,22.5]);if(S.lantern)L.push(['corner',S.lantern,6]);if(S.fxc)L.push(['fx',S.fxc,0,0]);
  return{c:`Crossroads of ${between}. A sign beside each exit names where it goes, so nobody gets lost on ${F.name}.`,L}}
 if(k==='ce'){const up=NB[i].filter(j=>GEO[j].f!==g.f).map(j=>floorOf(GEO[j].f)),dest=up.map(U=>(U.f>g.f?'↑ ':'↓ ')+U.code+' · '+U.name).join('  ');
  L.push(['sign',`${F.code} · ${F.name}   ${dest}`,0,.55,'ent']);L.push(['flank',S.lamp,3.5,1.5]);if(S.banner)L.push(['row',S.banner,2,-.6,.85,.6,.85,'ent']);
  L.push(['P2']);L.push(['fx','Light Cone',0,0]);if(S.plant)L.push(['row',S.plant,2,-.7,-.7,.7,-.7,'far',.8]);
  return{c:`Lift landing on ${F.name}, going ${dest}. The sign is the first thing you read stepping out.`,L}}
 if(k==='re'){L.push(['at','Energy Beam',0,0]);L.push(['stack','Energy Ring',3,0,0,6]);L.push(['ring','Safety Light',8,0,0,.55,'in']);
  L.push(['wall',S.store,7,2,'lrf',1,0,'wall']);L.push(['at','Holo Screen (System Graph)',0,.82,'ent']);
  L.push(['P2']);L.push(['corner',S.lamp,2.5]);if(S.banner)L.push(['flank',S.banner,4,1.5]);if(S.fxr)L.push(['fx',S.fxr,0,.3]);
  return{c:`Reactor serving ${between}. The core is dressed as a light column: one beam, three stacked rings, a ring of safety lights, and ${F.name} stores along the walls.`,L}}
 return{c:'',L}}
const design=i=>ROOMS[i]||linkDesign(i);
// ---------- fill-out kits: scale with floor area, keep a cross-shaped walkway and door areas clear ----------
const KN=(A,per)=>Math.max(2,Math.min(90,Math.round(A/per)));
const KITS={
 tenno:A=>[['scatter','Pruned Bush',KN(A,110)],['scatter','Planter',KN(A,220)],['scatter','Topiary Bush (Small)',KN(A,160)],['wall','Tenno Light Standard',7,4,'lrf',1,0,'wall',3.5]],
 grineer:A=>[['scatter','Grineer Kuva Heavy Duty Barrel Stack',KN(A,170)],['scatter','Grineer Kuva Heavy Duty Storage Container',KN(A,240)],['scatter','Bulwark',KN(A,200)],['wall','Galleon Trim',6,.3,'lrf'],['scatter','Grineer Pillar With Lights',KN(A,320)]],
 corpus:A=>[['scatter','Display Stand',KN(A,160)],['scatter','Corpus Bench',KN(A,220)],['wall','Safety Light',7,1.5,'lrf'],['wall','Light Bar',5,.3,'lrf',1,0,'wall',2.5]],
 orokin:A=>[['scatter','Lamp (Orokin)',KN(A,140)],['scatter','Orokin Bench (4m)',KN(A,240)],['wall','Entrati Lab Gold Trim',6,.3,'lrf'],['scatter','Lua Rock',KN(A,260)]],
 entrati:A=>[['scatter','Entrati Lab Device (Orb Half)',KN(A,180)],['scatter','Entrati Lab Device (Cog)',KN(A,220)],['scatter','Infested Plant',KN(A,160)],['scatter','Lamp (Orokin)',KN(A,170)]],
 infested:A=>[['scatter','Infested Cyst',KN(A,80)],['scatter','Infested Glow Seed',KN(A,70)],['scatter','Infested Plant',KN(A,90)],['scatter','Infested Egg',KN(A,200)]],
 duviri:A=>[['scatter','Duviri Flowers (Circle)',KN(A,120)],['scatter','Duviri Bush',KN(A,90)],['scatter','Duviri Fern (Gold)',KN(A,110)],['scatter','Hamlet Lamp',KN(A,180)],['scatter','Duviri Rock (Circle)',KN(A,220)]],
 ostron:A=>[['scatter','Ostron Basket',KN(A,150)],['scatter','Ostron Lantern (Grounded)',KN(A,140)],['scatter','Cetus Rock With Moss',KN(A,160)],['scatter','Juta Reeds',KN(A,120)],['scatter','Eidolon Bush',KN(A,100)],['wall','Ostron Fence',6,1,'lr']],
 solaris:A=>[['scatter','Solaris Storage Locker',KN(A,220)],['scatter','Solaris Supply Cart',KN(A,260)],['scatter','Solaris Workshop Light',KN(A,150)],['scatter','Natural Vallis Glowing Tree',KN(A,280)],['wall','Solaris Coolant Pipe',8,.8,'lrf']],
 garden:A=>[['scatter','Pruned Bush',KN(A,70)],['scatter','Forest Flower',KN(A,60)],['scatter','Topiary Bush (Small)',KN(A,120)],['scatter','Cetus Rock With Moss',KN(A,150)],['scatter','Ivy (Ground Cover)',KN(A,90)],['wall','Aru Stone Lantern',9,2,'lrf']],
 zen:A=>[['scatter','Cairn',KN(A,150)],['scatter','Rock Sculpture',KN(A,250)],['scatter','Pruned Bush',KN(A,90)],['scatter','Bamboo Plant',KN(A,140)],['wall','Soru Stone Lantern',10,2,'lrf']],
 sentient:A=>[['scatter','Sentient Light Fixture',KN(A,180)],['scatter','Sentient Energy Orb',KN(A,220)],['wall','Narmer Banner',10,.5,'lrf']],
 lua:A=>[['scatter','Lua Rock',KN(A,120)],['scatter','Lua Shard Cluster',KN(A,120)],['scatter','Moonlight Dragonlily Plant',KN(A,100)],['scatter','Moonlight Jadeleaf Plant',KN(A,100)],['scatter','Lamp (Orokin)',KN(A,220)]],
 forest:A=>[['scatter','Forest Flower',KN(A,50)],['scatter','Ivy (Ground Cover)',KN(A,60)],['scatter','Kathini Plant',KN(A,90)],['scatter','Cetus Log',KN(A,250)],['scatter','Dead Tree',KN(A,500)],['wall','Climbing Vines',8,.4,'lrf']],
 reef:A=>[['scatter','Coral Tower',KN(A,150)],['scatter','Luciferin Gogalla Plant',KN(A,70)],['scatter','Cetus Rock With Moss',KN(A,150)]]
};
// ---------- expansion ----------
const EXC={};
function expand(i){if(EXC[i])return EXC[i];const F=frame(i),D=design(i),g=GEO[i],P=[],S=[],rs=rng(i*7919+11);let ph=1;
 const doors=g.d.map(p=>toL(F,p[0],p[1]));
 const nearDoor=(a,b,r)=>doors.some(d=>Math.hypot(d[0]-a,d[1]-b)<r);
 const ZN=[],inZone=(x,z)=>ZN.some(([zx,zz])=>Math.hypot(zx-x,zz-z)<3.6);
 const inAny=g.o?(x,z)=>inShape(g,x,z):(x,z)=>g.b.some(b=>x>=b[0]&&x<=b[2]&&z>=b[1]&&z<=b[3]);
 const cover=(x,z,m)=>inAny(x,z)&&inAny(x-m,z)&&inAny(x+m,z)&&inAny(x,z-m)&&inAny(x,z+m);
 // nearest spot inside the room's true outline, searched in widening rings
 const clampIn=(x,z,m,maxD=40)=>{for(let r=.5;r<=maxD;r+=.5){const n=Math.max(8,Math.round(r*6));for(let k=0;k<n;k++){const t=k/n*Math.PI*2,cx=x+Math.cos(t)*r,cz=z+Math.sin(t)*r;if(cover(cx,cz,m))return[cx,cz]}}return null};
 const dirOf=(face,a,b)=>{if(typeof face==='number'){const t=face*Math.PI/180;return[Math.sin(t),-Math.cos(t)]}
  if(face==='rand'){const t=Math.round(rs()*24)*Math.PI/12;return[Math.sin(t),-Math.cos(t)]}
  if(face==='in'||face==='out'){const l=Math.hypot(a,b);if(l<.01)return[0,-1];return face==='in'?[-a/l,-b/l]:[a/l,b/l]}
  return{ent:[0,-1],far:[0,1],l:[-1,0],r:[1,0]}[face]||[0,-1]};
 const kitL=D.k?[].concat(...D.k.split(' ').map(k=>KITS[k]((g.A||4*F.hu*F.hv)*(D.kd||1)).map(r=>r[0]==='scatter'?[...r,-.92,-.92,.92,.92,1,'kit']:r))):[];
 [...(D.L||[]),...(kitL.length?['P2',['note','Fill-out kit ('+D.k+'): spread to fill the room, keeping a cross-shaped walkway through the middle and the door areas clear.'],...kitL]:[])].forEach((rc,ri)=>{if(rc==='P2'){ph=2;return}const t=rc[0];if(t==='P2'){ph=2;return}if(t==='note'){S.push({note:rc[1],ph});return}
  const st={n:t==='sign'||t==='doorsign'?'Tributa Statue':rc[1],ph,how:'',ps:[],texts:[]};S.push(st);const sn=S.length;
  const add=(a,b,dir,s=1,y=0,text)=>{let[x,z]=toW(F,a,b);if(!cover(x,z,t==='wall'?.3:1)){if(t==='scatter'||t==='air')return false;const c=t==='wall'?clampIn(x,z,.4,5):clampIn(x,z,1.5);if(!c)return false;[x,z]=c;[a,b]=toL(F,x,z)}
   // keep the clear zone round a working piece free, as the game does (it turns red when blocked)
   if(!isWork(st.n)&&t!=='fx'&&t!=='air'&&y<3&&inZone(x,z)){if(t==='scatter'||t==='wall')return false;let ok=null;for(let r=1;r<=12&&!ok;r+=.5)for(let k=0;k<16&&!ok;k++){const cx=x+Math.cos(k*Math.PI/8)*r,cz=z+Math.sin(k*Math.PI/8)*r;if(cover(cx,cz,1)&&!inZone(cx,cz))ok=[cx,cz]}if(!ok)return false;[x,z]=ok;[a,b]=toL(F,x,z)}const wx=dir[0]*F.rx+dir[1]*F.fx,wz=dir[0]*F.rz+dir[1]*F.fz;
   let deg=Math.round(Math.atan2(dir[0],-dir[1])*180/Math.PI/15)*15;if(deg<=-180)deg+=360;
   const p={n:st.n,st:sn,ph,x,z,y,a,b,deg,yaw:Math.atan2(wx,wz),s,text};st.ps.push(p);P.push(p);if(isWork(st.n))ZN.push([x,z]);return true};
  const U=u=>u*F.hu,V=v=>v*F.hv,sc=(x,d)=>x===undefined?d:x;
  if(t==='at'){const[, ,u,v,face='ent',s=1,y=0]=rc;add(U(u),V(v),dirOf(face,U(u),V(v)),s,y);st.how=`at ${where(F,U(u),V(v))}${y?', '+fm(y)+' up':''}, ${FACE[face]||face+'°'}`}
  else if(t==='row'){const[, ,n,u1,v1,u2,v2,face='ent',s=1,y=0]=rc;for(let k=0;k<n;k++){const f=n===1?.5:k/(n-1),a=U(u1+(u2-u1)*f),b=V(v1+(v2-v1)*f);add(a,b,dirOf(face,a,b),s,y)}
   const gap=n>1?Math.hypot(U(u2-u1),V(v2-v1))/(n-1):0;st.how=`in a line from ${where(F,U(u1),V(v1))} to ${where(F,U(u2),V(v2))}${n>1?', '+fm(gap)+' apart':''}${y?', '+fm(y)+' up':''}, ${FACE[face]||face+'°'}`}
  else if(t==='grid'){const[, ,nu,nv,u1,v1,u2,v2,face='ent',s=1,y=0]=rc;for(let p=0;p<nv;p++)for(let q=0;q<nu;q++){const a=U(nu===1?(u1+u2)/2:u1+(u2-u1)*q/(nu-1)),b=V(nv===1?(v1+v2)/2:v1+(v2-v1)*p/(nv-1));add(a,b,dirOf(face,a,b),s,y)}
   st.how=`a grid of ${nu} across × ${nv} deep between ${where(F,U(u1),V(v1))} and ${where(F,U(u2),V(v2))}${nu>1?', '+fm(Math.abs(U(u2-u1))/(nu-1))+' apart across':''}${nv>1?', '+fm(Math.abs(V(v2-v1))/(nv-1))+' apart in depth':''}, ${FACE[face]||face+'°'}`}
  else if(t==='ring'){const[, ,n,u,v,r,face='in',s=1,y=0,a0=0]=rc,R=r*Math.min(F.hu,F.hv),ca=U(u),cb=V(v);for(let k=0;k<n;k++){const th=(a0+k*360/n)*Math.PI/180,a=ca+Math.sin(th)*R,b=cb-Math.cos(th)*R;
   const d=face==='in'?[ca-a,cb-b]:face==='out'?[a-ca,b-cb]:dirOf(face,a,b),l=Math.hypot(d[0],d[1])||1;add(a,b,[d[0]/l,d[1]/l],s,y)}
   st.how=`a circle of ${n}, radius ${fm(R)}, around ${where(F,ca,cb)}${y?', '+fm(y)+' up':''}, ${face==='in'?'facing the middle of the circle':face==='out'?'facing outward':FACE[face]}`}
  else if(t==='stack'){const[, ,n,u,v,dy,s=1]=rc;for(let k=0;k<n;k++)add(U(u),V(v),[0,-1],s,dy*(k+1));st.how=`stacked at ${where(F,U(u),V(v))}, at heights ${Array.from({length:n},(_,k)=>fm(dy*(k+1))).join(', ')}`}
  else if(t==='wall'){const[, ,every,inset,sides='lrf',s=1,y=0,face='wall',shift=0]=rc;const SD={l:[-1,0],r:[1,0],f:[0,1],b:[0,-1]},names={l:'left',r:'right',f:'far',b:'entrance'};let skipped=0;
   for(const c of sides){const[nx,ny]=SD[c],half=nx?F.hv:F.hu,len=2*(half-inset-1);if(len<=0)continue;const n=Math.floor(len/every)+1,off=(len-(n-1)*every)/2;
    for(let k=0;k<n;k++){let tt=-half+inset+1+off+k*every+shift;if(tt>half-inset-.5)tt-=every;if(tt<-half+inset+.5)continue;let a=nx?nx*F.hu:tt,b=nx?tt:ny*F.hv;{const lim=nx?F.hu:F.hv;let d=0;while(d<lim&&!cover(...toW(F,a-nx*d,b-ny*d),.3))d+=.5;if(d>=lim)continue;a-=nx*(d+inset);b-=ny*(d+inset)}
     if(nearDoor(a+nx*inset,b+ny*inset,4)){skipped++;continue}add(a,b,face==='wall'?[-nx,-ny]:dirOf(face,a,b),s,y)}}
   st.how=`along the ${[...sides].map(c=>names[c]).join(', ').replace(/, ([^,]*)$/,' and $1')} wall${sides.length>1?'s':''}, one every ${fm(every)}, ${fm(inset)} off the wall${y?', '+fm(y)+' up':''}, ${face==='wall'?'facing into the room':FACE[face]}${skipped?'; door gaps left clear':''}`}
  else if(t==='corner'){const[, ,inset,s=1,face='in']=rc;[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([p,q])=>{const a=p*(F.hu-inset),b=q*(F.hv-inset);if(!nearDoor(a,b,3))add(a,b,dirOf(face,a,b),s)});st.how=`one in each corner, ${fm(inset)} from both walls, ${FACE[face]}`}
  else if(t==='flank'||t==='doorsign'){const off=t==='doorsign'?4.6:rc[2],dep=t==='doorsign'?2.6:rc[3],s=t==='doorsign'?1:sc(rc[4],1);
   doors.forEach(([da,db],di)=>{let na=-da,nb=-db;if(Math.abs(na)>Math.abs(nb)){na=Math.sign(na);nb=0}else{na=0;nb=Math.sign(nb)||1}const pa=-nb,pb=na;
    if(t==='doorsign'){const j=g.dn[di];if(j<0)return;const text='→ '+exitLabel(i,j);add(da+na*dep+pa*off,db+nb*dep+pb*off,[na,nb],1,0,text);st.texts.push(text)}
    else[-1,1].forEach(sg=>add(da+na*dep+pa*off*sg,db+nb*dep+pb*off*sg,[na,nb],s))});
   st.how=t==='doorsign'?`one beside each exit, ${fm(dep)} in from the doorway and ${fm(off)} to its side, facing into the room, reading:`:`a pair at every door, ${fm(rc[3])} in from the doorway and ${fm(off)} either side of it, facing into the room`}
  else if(t==='scatter'){const[, ,n,u1,v1,u2,v2,s=1,kit]=rc;let tries=0;while(st.ps.length<n&&tries++<n*60){const a=U(u1+(u2-u1)*rs()),b=V(v1+(v2-v1)*rs());if(nearDoor(a,b,kit?6:4.5)||(kit&&(Math.abs(a)<3||Math.abs(b)<3))||P.some(p=>Math.hypot(p.a-a,p.b-b)<(kit?2.4:2)))continue;add(a,b,dirOf('rand'),s*(.85+rs()*.3))}
   st.how=kit?`spread over the whole floor, at least 2.4 from any other piece, turned at random (exact spots in the table)`:`spread loosely between ${where(F,U(u1),V(v1))} and ${where(F,U(u2),V(v2))}, clear of other pieces, turned at random (exact spots in the table)`}
  else if(t==='air'){const[, ,n,y1,y2,s=1]=rc;let tries=0;while(st.ps.length<n&&tries++<n*30){const a=U(-.75+1.5*rs()),b=V(-.75+1.5*rs());add(a,b,dirOf('rand'),s,y1+(y2-y1)*rs())}st.how=`floating ${fm(y1)} to ${fm(y2)} up over the room (switch surface snap off), turned at random`}
  else if(t==='fx'){const[, ,u=0,v=0,y=0]=rc;add(U(u),V(v),[0,-1],1,y);st.how=`effect placed at ${where(F,U(u),V(v))}`}
  else if(t==='sign'){const[,text,u,v,face='ent']=rc;add(U(u),V(v),dirOf(face,U(u),V(v)),1,0,text);st.texts.push(text);st.how=`at ${where(F,U(u),V(v))}, ${FACE[face]}, reading:`}
 });
 const S2=S.filter(s=>s.note||s.ps.length);S2.forEach((s,k)=>s.ps&&s.ps.forEach(p=>p.st=k+1));
 const sum=(ph,f)=>P.filter(p=>p.ph===ph).reduce((a,p)=>a+f(p),0);
 return EXC[i]={F,D,S:S2,P,cap:[sum(1,p=>cost(p.n)),sum(2,p=>cost(p.n))],buy:[sum(1,p=>funded(p.n)?1:0),sum(2,p=>funded(p.n)?1:0)]}}
