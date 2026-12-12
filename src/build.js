// Usage: node src/build.js path/to/Dojo_Atlas_10.html  ->  writes index.html at the repo root
const fs=require('fs'),P=require('path');const dir=__dirname,atlas=process.argv[2],outFile=P.join(__dirname,'..','index.html');
const t=fs.readFileSync(atlas,'utf8').split('\n');
const DATA=JSON.parse(t[706].replace(/^\s*const DATA=/,'').replace(/;\s*$/,''));
const V4=JSON.parse(t[712].replace(/^\s*const V4=/,'').replace(/;\s*$/,''));
const M={};DATA.rooms.forEach(r=>M[r.id]=r);
const rot=(x,y,r)=>r===0?[x,y]:r===1?[-y,x]:r===2?[-x,-y]:[y,-x];
const items=V4.moon.split('_').map((s,i)=>{const p=s.split(',');return {i,id:p[0],x:+p[1],y:+p[2],f:+p[3],r:+p[4]}});
const D=[];items.forEach(it=>M[it.id].doors.forEach(q=>{const p=rot(q[0],q[1],it.r);D.push({i:it.i,x:p[0]+it.x,y:p[1]+it.y,f:it.f+q[2]})}));
const NB=items.map(it=>{const nb=new Set();D.filter(d=>d.i===it.i).forEach(d=>D.forEach(e=>{if(e.i!==it.i&&e.f===d.f&&Math.abs(e.x-d.x)<1.5&&Math.abs(e.y-d.y)<1.5)nb.add(e.i)}));return [...nb]});
const GEO=JSON.parse(fs.readFileSync(P.join(dir,'geo.json'),'utf8'));
const META={};items.forEach(it=>{const m=M[it.id];META[it.id]={n:m.n,cat:m.cat,d:m.d}});
const data=fs.readFileSync(P.join(dir,'content.js'),'utf8')+`\nconst GEO=${JSON.stringify(GEO)};\nconst NB=${JSON.stringify(NB)};\nconst META=${JSON.stringify(META)};\n`;
const body=fs.readFileSync(P.join(dir,'body.html'),'utf8').replace('/*DATA*/',()=>data).replace('/*VIEWER*/',()=>fs.readFileSync(P.join(dir,'viewer.js'),'utf8'));
fs.writeFileSync(outFile,fs.readFileSync(P.join(dir,'shell.html'),'utf8').replace('<!--BODY-->',()=>body));
// sanity: every designed room has content
const LINK=new Set(['cs','cc','cx','ce','re']);
eval(fs.readFileSync(P.join(dir,'content.js'),'utf8').replace(/^const /gm,'var '));
const miss=items.filter(it=>!LINK.has(it.id)&&!ROOMS[it.i]).map(it=>it.i+':'+it.id);
const extra=Object.keys(ROOMS).filter(k=>!items[k]||LINK.has(items[k].id));
console.log('missing',miss,'extra',extra,'size',fs.statSync(outFile).size);
