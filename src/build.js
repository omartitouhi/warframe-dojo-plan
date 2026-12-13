// Usage: node src/build.js path/to/Dojo_Atlas_10.html  ->  writes index.html at the repo root
// Reads the "moon" layout from the blueprint, computes room footprints, heights, doors, door neighbours
// and each room's entrance (the door you arrive through walking from the spawn), then inlines everything.
const fs=require('fs'),P=require('path');
const dir=__dirname,atlas=process.argv[2]||P.join(dir,'..','atlas','index.html'),out=P.join(dir,'..','index.html');
if(!atlas){console.error('Give the path to Dojo_Atlas_10.html');process.exit(1)}
const lines=fs.readFileSync(atlas,'utf8').split('\n');
const grab=k=>JSON.parse(lines.find(l=>l.trim().startsWith('const '+k+'=')).trim().replace('const '+k+'=','').replace(/;\s*$/,''));
const DATA=grab('DATA'),V4=grab('V4');
const M={};DATA.rooms.forEach(r=>M[r.id]=r);
const rot=(x,y,r)=>r===0?[x,y]:r===1?[-y,x]:r===2?[-x,-y]:[y,-x];
const items=V4.moon.split('_').map((s,i)=>{const p=s.split(',');return{i,id:p[0],x:+p[1],y:+p[2],f:+p[3],r:+p[4]}});
const r1=v=>Math.round(v*10)/10,r2=v=>Math.round(v*100)/100;
const SH=fs.existsSync(P.join(dir,'shapes.json'))?JSON.parse(fs.readFileSync(P.join(dir,'shapes.json'),'utf8')):{};
const allDoors=[];
const GEO=items.map(it=>{const m=M[it.id];
 const b=m.b.filter(q=>!(q[6]&3)).map(q=>{const a=rot(q[0],q[1],it.r),c=rot(q[2],q[3],it.r);return[Math.min(a[0],c[0])+it.x,Math.min(a[1],c[1])+it.y,Math.max(a[0],c[0])+it.x,Math.max(a[1],c[1])+it.y,q[4],q[5]].map(r1)});
 const d=[];m.doors.forEach(q=>{const p=rot(q[0],q[1],it.r);const D={i:it.i,x:r1(p[0]+it.x),z:r1(p[1]+it.y),f:it.f+q[2]};allDoors.push(D);if(q[2]===0)d.push([D.x,D.z])});
 // true outline (src/shapes.json, made by src/shapes.js): loops turned and moved like the boxes
 const S=SH[it.id],o=S?S.loops.map(l=>{const w=[];for(let k=0;k<l.length;k+=2){const p=rot(l[k],l[k+1],it.r);w.push(r2(p[0]+it.x),r2(p[1]+it.y))}return w}):undefined;
 return{k:it.id,f:it.f,b,d,o,A:S?S.area:undefined}});
const meets=(a,b)=>a.f===b.f&&Math.abs(a.x-b.x)<1.5&&Math.abs(a.z-b.z)<1.5;
const NB=items.map(it=>[...new Set(allDoors.filter(d=>d.i===it.i).flatMap(d=>allDoors.filter(e=>e.i!==it.i&&meets(d,e)).map(e=>e.i)))]);
// neighbour behind each same-floor door
GEO.forEach((g,i)=>{g.dn=g.d.map(([x,z])=>{const D={x,z,f:g.f};const e=allDoors.find(e=>e.i!==i&&meets(D,e));return e?e.i:-1})});
// entrance: door shared with the BFS parent from the spawn (room 0); the spawn faces away from the Observatory
const par=new Array(items.length).fill(-2);par[0]=-1;const q=[0];while(q.length){const a=q.shift();NB[a].forEach(b=>{if(par[b]===-2){par[b]=a;q.push(b)}})}
GEO.forEach((g,i)=>{const p=i===0?15:par[i];let e=g.dn.indexOf(p);if(e<0)e=0;g.e=g.d.length?e:-1});
const META={};items.forEach(it=>{const m=M[it.id];META[it.id]={n:m.n,cat:m.cat,d:m.d}});
fs.writeFileSync(P.join(dir,'geo.json'),JSON.stringify(GEO));
const read=f=>fs.readFileSync(P.join(dir,f),'utf8');
const data=`const GEO=${JSON.stringify(GEO)};\nconst NB=${JSON.stringify(NB)};\nconst META=${JSON.stringify(META)};\n`+read('content.js')+'\n'+read('layout.js');
const body=read('body.html').replace('/*DATA*/',()=>data).replace('/*VIEWER*/',()=>read('viewer.js'));
fs.writeFileSync(out,read('shell.html').replace('<!--BODY-->',()=>body));
console.log('rooms',items.length,'unreached',par.filter(p=>p===-2).length,'size',fs.statSync(out).size);
