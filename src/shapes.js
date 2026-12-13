// Usage: node src/shapes.js path/to/planner-svg-folder   ->  writes src/shapes.json
// Works out the true floor outline of every room type used in the moon layout.
//  1. The room outlines drawn by the Warframe Dojo Planner (dojoplanner.stom66.co.uk/img/tiles/*.svg),
//     downloaded into a folder, are the main source.
//  2. Each outline is turned and scaled until it best matches the in-game map art bundled with the atlas
//     (DojoCAD), which already sits in the blueprint's own coordinates. A planner outline is kept when the two
//     agree (overlap >= 80%); rooms the planner doesn't have, or where it disagrees, use the map art.
// A headless Chrome or Edge rasterises both at 0.5 unit cells; the cells are then traced into polygons
// (outer walls and holes such as pits and pillars), in each room's local blueprint frame.
const fs=require('fs'),P=require('path'),os=require('os'),cp=require('child_process');
const dir=__dirname,svgDir=process.argv[2],atlasP=P.join(dir,'..','atlas','index.html');
const lines=fs.readFileSync(atlasP,'utf8').split('\n');
const grab=k=>JSON.parse(lines.find(l=>l.trim().startsWith('const '+k+'=')).trim().replace('const '+k+'=','').replace(/;\s*$/,''));
const D=grab('DATA'),V4=grab('V4'),REAL=grab('REAL');
const PLANNER={h1:'clan-hall',h2:'clan-hall-great',h3:'clan-hall-greater',h4:'clan-hall-grand',h5:'clan-hall-grandest',ce:'connector-elevator',cb:'connector-elbow',cx:'connector-extended-hallway',cs:'connector-hallway',cc:'connector-cross',ct:'connector-t-shaped',
 lb:'lab-bio',lc:'lab-chem',le:'lab-energy',or:'lab-oracle',lo:'lab-orokin',lt:'lab-tenno',lv:'lab-vent-kids',t1:'utility-barracks',t2:'utility-barracks',t3:'utility-barracks',t4:'utility-barracks',
 cr:'interactive-crimson-branch',du:'interactive-dueling-room',dd:'interactive-dry-dock',he:'misc-entrati-chamber',hf:'misc-infested-chamber',hi:'misc-inspirational-hall',ob:'misc-observatory',
 oc:'interactive-obstacle-course',oa:'interactive-obstacle-architect',os:'interactive-obstacle-architect',re:'utility-reactor',sm:'misc-starlight-market',th:'misc-temple-of-honor',
 gsa:'misc-garden-small',gsu:'misc-garden-small',gsc:'misc-garden-small',gse:'misc-garden-small',gsh:'misc-garden-small',gsi:'misc-garden-small',gss:'misc-garden-small',gsw:'misc-garden-small',
 glc:'misc-garden-large',glj:'misc-garden-large',gll:'misc-garden-large',glm:'misc-garden-large',gls:'misc-garden-large',glt:'misc-garden-large',glv:'misc-garden-large'};
const used=[...new Set(V4.moon.split('_').map(s=>s.split(',')[0]))];
const R=0.5;// cell size in blueprint units
const jobs=used.map(id=>{const rr=REAL.rooms[id],e=rr.f[0],[w,h]=REAL.size[e[0]];
 const f=svgDir&&PLANNER[id]&&P.join(svgDir,PLANNER[id]+'.svg');
 return{id,ax:rr.ax,ay:rr.ay,w,h,art:REAL.img[e[0]],svg:f&&fs.existsSync(f)?'data:image/svg+xml;base64,'+fs.readFileSync(f).toString('base64'):null}});
// ---- runs in the browser: returns per room a class grid (0 outside, 1 floor, 2 hole) ----
const page=`<!DOCTYPE html><meta charset="utf-8"><body><pre id="out">working</pre><script>
const R=${R},JOBS=${JSON.stringify(jobs)};
const load=s=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=s});
function px(img,W,H){const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.drawImage(img,0,0,W,H);return x.getImageData(0,0,W,H).data}
// pixel classes: 0 empty, 1 floor, 2 hole (dark fill), 3 unknown (lines)
const artCls=(d,k)=>d[k+3]<20?0:(d[k]>90&&d[k]<180&&d[k+3]>200)?1:3;
const svgCls=(d,k)=>{const a=d[k+3],g=d[k];if(a<20)return 0;if(a<200)return g<40?2:3;if(g>=95&&g<=150)return 1;if(g>=45&&g<95)return 2;return 3};
function cells(W,H,sample){// majority of a 3x3 sub-sample, unknown filled from neighbours
 const c=new Uint8Array(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const n=[0,0,0,0];for(let j=0;j<3;j++)for(let i=0;i<3;i++)n[sample((x+(i+.5)/3)/W,(y+(j+.5)/3)/H)]++;
  c[y*W+x]=n[0]+n[1]+n[2]===0?3:n[1]>=n[0]+n[2]?1:n[2]>n[0]?2:0}
 for(let it=0;it<40;it++){let left=0;const nc=c.slice();for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(c[y*W+x]!==3)continue;const n=[0,0,0];
   for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const X=x+i,Y=y+j;const v=X<0||Y<0||X>=W||Y>=H?0:c[Y*W+X];if(v<3)n[v]++}
   if(n[0]+n[1]+n[2]){nc[y*W+x]=n[1]>=n[0]&&n[1]>=n[2]?1:n[2]>n[0]?2:0}else left++}c.set(nc);if(!left)break}
 for(let k=0;k<c.length;k++)if(c[k]===3)c[k]=0;return c}
function bbox(c,W,H){let x0=W,y0=H,x1=-1,y1=-1;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(c[y*W+x]){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}return[x0,y0,x1+1,y1+1]}
const ORI=[[1,0,0,1],[0,-1,1,0],[-1,0,0,-1],[0,1,-1,0],[-1,0,0,1],[0,1,1,0],[1,0,0,-1],[0,-1,-1,0]];
(async()=>{const out={};for(const J of JOBS){
 const W=Math.round(J.w/R),H=Math.round(J.h/R);
 const art=await load(J.art),SA=5,aw=Math.round(J.w*SA),ah=Math.round(J.h*SA),ad=px(art,aw,ah);
 const G=cells(W,H,(u,v)=>artCls(ad,(Math.min(ah-1,Math.floor(v*ah))*aw+Math.min(aw-1,Math.floor(u*aw)))*4));
 let best={c:G,src:'game map',iou:0,ori:-1};
 if(J.svg){const im=await load(J.svg),sw=im.naturalWidth||im.width,sh=im.naturalHeight||im.height,sd=px(im,sw,sh);
  const sc=new Uint8Array(sw*sh);for(let k=0;k<sw*sh;k++)sc[k]=svgCls(sd,k*4)?1:0;const[sx0,sy0,sx1,sy1]=bbox(sc,sw,sh);
  const gb=bbox(G,W,H);
  ORI.forEach((o,oi)=>{// grid cell (inside the art's outline box) -> planner pixel
   const C=cells(W,H,(u,v)=>{const gx=u*W,gy=v*H;let p=(gx-gb[0])/(gb[2]-gb[0])-.5,q=(gy-gb[1])/(gb[3]-gb[1])-.5;
    if(p<-.5||p>.5||q<-.5||q>.5)return 0;const P2=o[0]*p+o[1]*q,Q2=o[2]*p+o[3]*q;
    const X=Math.floor(sx0+(P2+.5)*(sx1-sx0)),Y=Math.floor(sy0+(Q2+.5)*(sy1-sy0));if(X<0||Y<0||X>=sw||Y>=sh)return 0;return svgCls(sd,(Y*sw+X)*4)});
   let I=0,U=0;for(let k=0;k<C.length;k++){const a=C[k]===1,b=G[k]===1;if(a&&b)I++;if(a||b)U++}const iou=U?I/U:0;
   if(iou>best.iou)best={c:C,src:'planner',iou,ori:oi}});
  }
 const enc=c=>{let s='';for(let k=0;k<W*H;k++)s+=c[k]===1?'1':'0';return s.replace(/(.)\\1*/g,m=>m[0]+m.length+',')};
 out[J.id]={x0:J.ax,y0:J.ay,W,H,game:enc(G),planner:best.src==='planner'?enc(best.c):null,iou:+best.iou.toFixed(3),ori:best.ori}}
 document.getElementById('out').textContent=JSON.stringify(out)})().catch(e=>document.getElementById('out').textContent='ERR '+e.stack);
</script>`;
const tmp=P.join(os.tmpdir(),'dojo-shapes-'+process.pid+'.html');fs.writeFileSync(tmp,page);
const exe=['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/google-chrome','/usr/bin/chromium','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(f=>fs.existsSync(f));
if(!exe){console.error('Needs Chrome or Edge');process.exit(1)}
const dom=cp.execFileSync(exe,['--headless=new','--disable-gpu','--no-first-run','--user-data-dir='+P.join(os.tmpdir(),'dojo-shapes-profile'),'--virtual-time-budget=600000','--run-all-compositor-stages-before-draw','--dump-dom','file:///'+tmp.replace(/\\/g,'/')],{maxBuffer:1<<28,timeout:600000}).toString();
fs.unlinkSync(tmp);
const m=dom.match(/<pre id="out">([\s\S]*?)<\/pre>/);if(!m||!m[1].startsWith('{')){console.error('Extraction failed:',m?m[1].slice(0,500):dom.slice(0,500));process.exit(1)}
const raw=JSON.parse(m[1].replace(/&quot;/g,'"').replace(/&amp;/g,'&'));
// ---- clean each grid, choose the source, trace into polygons (floor always on the left of every edge) ----
function decode(str,W,H){const c=new Uint8Array(W*H);let k=0;str.split(',').filter(Boolean).forEach(t=>{const v=+t[0],n=+t.slice(1);c.fill(v,k,k+n);k+=n});return c}
function comps(c,W,H,val){// 4-connected regions of cells equal to val: [{cells,border}]
 const lab=new Int32Array(W*H).fill(-1),out=[];for(let s=0;s<W*H;s++){if(c[s]!==val||lab[s]>=0)continue;const C={cells:[],border:false},q=[s];lab[s]=out.length;
  while(q.length){const k=q.pop();C.cells.push(k);const x=k%W,y=(k-x)/W;if(x===0||y===0||x===W-1||y===H-1)C.border=true;
   for(const n of[x>0?k-1:-1,x<W-1?k+1:-1,y>0?k-W:-1,y<H-1?k+W:-1])if(n>=0&&c[n]===val&&lab[n]<0){lab[n]=out.length;q.push(n)}}out.push(C)}return out}
const OPEN_HALLS=["dd","oc"];
function clean(c0,W,H,doors,id){const c=c0.slice(),cellA=R*R;
 // enclosed empty areas: a huge one is open floor drawn only as an outline (Obstacle Course, Dry Dock); tiny ones are map noise
 const floorA=()=>c.reduce((a,v)=>a+v,0)*cellA;
 comps(c,W,H,0).filter(h=>!h.border).forEach(h=>{const a=h.cells.length*cellA;if(a<3||a>.6*(floorA()+a)){if(a>=3&&process.env.DBG)console.log("  filled open floor",a);h.cells.forEach(k=>c[k]=1)}});
 // a huge hall whose map shows only its walkway outline (Dry Dock, Obstacle Course) is one open floor
 if(OPEN_HALLS.includes(id)){let x0=W,y0=H,x1=0,y1=0;c.forEach((v,k)=>{if(!v)return;const x=k%W,y=(k-x)/W;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)});
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)c[y*W+x]=1;if(process.env.DBG)console.log('  open hall')}
 // opening (erode then grow by one cell) drops hair-thin slivers
 const er=c.map((v,k)=>{if(!v)return 0;const x=k%W,y=(k-x)/W;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const X=x+i,Y=y+j;if(X<0||Y<0||X>=W||Y>=H||!c[Y*W+X])return 0}return 1});
 const op=er.map((v,k)=>{if(v)return 1;if(!c[k])return 0;const x=k%W,y=(k-x)/W;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const X=x+i,Y=y+j;if(X>=0&&Y>=0&&X<W&&Y<H&&er[Y*W+X])return 1}return 0});
 c.set(op);
 // doors must open onto floor: carve a small landing at any door left outside the outline
 const fl=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&c[y*W+x]===1;let carved=0;
 doors.forEach(([gx,gy])=>{let ok=false;for(let y=Math.floor(gy-3);y<=gy+3;y++)for(let x=Math.floor(gx-3);x<=gx+3;x++)if(fl(x,y))ok=true;
  if(!ok){carved++;for(let y=Math.floor(gy-4);y<gy+4;y++)for(let x=Math.floor(gx-4);x<gx+4;x++)if(x>=0&&y>=0&&x<W&&y<H)c[y*W+x]=1}});
 // keep the floor pieces you can reach from a door, plus any big platform
 comps(c,W,H,1).forEach(f=>{const near=doors.some(([gx,gy])=>f.cells.some(k=>{const x=k%W,y=(k-x)/W;return Math.abs(x-gx)<5&&Math.abs(y-gy)<5}));if(!near&&f.cells.length*cellA<30)f.cells.forEach(k=>c[k]=0)});
 return{c,carved}}
function polys(c,W,H,x0,y0){const fl=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&c[y*W+x]===1;
 const E=new Map(),add=(ax,ay,bx,by)=>{E.set(ax+','+ay,(E.get(ax+','+ay)||[]).concat([[bx,by]]))};
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(!fl(x,y))continue;// edges run with the floor on their left (y down)
  if(!fl(x,y-1))add(x+1,y,x,y);if(!fl(x,y+1))add(x,y+1,x+1,y+1);if(!fl(x-1,y))add(x,y,x,y+1);if(!fl(x+1,y))add(x+1,y+1,x+1,y)}
 const loops=[];while(E.size){let[key]=E.keys();const st=key;const L=[];let prev=null;
  for(;;){const[x,y]=key.split(',').map(Number);L.push([x,y]);const outs=E.get(key);let i=0;
   if(outs.length>1&&prev){// at a pinch point keep turning the same way so loops stay simple
    const dx=x-prev[0],dy=y-prev[1];i=outs.findIndex(([X,Y])=>(dx*(Y-y)-dy*(X-x))>0);if(i<0)i=0}
   const nx=outs.splice(i,1)[0];if(!outs.length)E.delete(key);prev=[x,y];key=nx.join(',');if(key===st)break}
  loops.push(L)}
 // simplify: drop collinear points, then Douglas-Peucker (0.45 units) to turn cell stairs into slopes
 const dp=(pts,eps)=>{if(pts.length<3)return pts;let mi=0,md=0;const[a,b]=[pts[0],pts[pts.length-1]],L2=Math.hypot(b[0]-a[0],b[1]-a[1])||1e-9;
  for(let i=1;i<pts.length-1;i++){const d=Math.abs((b[0]-a[0])*(a[1]-pts[i][1])-(a[0]-pts[i][0])*(b[1]-a[1]))/L2;if(d>md){md=d;mi=i}}
  return md>eps?dp(pts.slice(0,mi+1),eps).slice(0,-1).concat(dp(pts.slice(mi),eps)):[a,b]};
 const out=loops.map(L=>{const pts=L.map(([x,y])=>[x0+x*R,y0+y*R]);
  // split the closed loop at its two farthest-apart points
  let far=0,fd=0;pts.forEach((p,i)=>{const d=Math.hypot(p[0]-pts[0][0],p[1]-pts[0][1]);if(d>fd){fd=d;far=i}});
  const A=dp(pts.slice(0,far+1),.45),B=dp(pts.slice(far).concat([pts[0]]),.45);const s=A.slice(0,-1).concat(B.slice(0,-1));
  const area=s.reduce((t,p,i)=>{const q=s[(i+1)%s.length];return t+p[0]*q[1]-q[0]*p[1]},0)/2;
  return{a:area,p:s.flatMap(p=>[+p[0].toFixed(2),+p[1].toFixed(2)])}}).filter(l=>Math.abs(l.a)>=.5);
 return out.map(l=>l.p)}
const res={};used.forEach(id=>{const S=raw[id],W=S.W,H=S.H,m=D.rooms.find(r=>r.id===id);
 const doors=m.doors.filter(d=>d[2]===0).map(d=>[(d[0]-S.x0)/R,(d[1]-S.y0)/R]);
 const g=clean(decode(S.game,W,H),W,H,doors,id),p=S.planner&&S.iou>=.8?clean(decode(S.planner,W,H),W,H,doors,id):null;
 const use=p&&p.carved<=g.carved?p:g,src=use===p?'planner':'game map';
 const area=use.c.reduce((a,v)=>a+v,0)*R*R;
 const r=res[id]={src,iou:S.iou,area:+area.toFixed(1),carved:use.carved,loops:polys(use.c,W,H,S.x0,S.y0)};
 console.log(id.padEnd(4),m.n.padEnd(34),src.padEnd(9),'match',String(Math.round(S.iou*100)+'%').padEnd(5),'floor',String(r.area).padEnd(8),'loops',r.loops.length,r.carved?'doors carved '+r.carved:'')});
fs.writeFileSync(P.join(dir,'shapes.json'),JSON.stringify(res));
console.log('wrote src/shapes.json',fs.statSync(P.join(dir,'shapes.json')).size,'bytes');
