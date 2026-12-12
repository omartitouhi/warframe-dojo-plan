// Copies the blueprint atlas into atlas/index.html and adds the page tabs.
// Usage: node src/atlas.js path/to/Dojo_Atlas_10.html
const fs=require('fs'),P=require('path');
const src=process.argv[2];if(!src){console.error('usage: node src/atlas.js path/to/Dojo_Atlas_10.html');process.exit(1)}
let h=fs.readFileSync(src,'utf8');
const tabs=`<style>
#app{grid-template-rows:auto auto 1fr}
.sitetabs{display:flex;gap:4px;padding:0 max(14px,env(safe-area-inset-left,0px));background:var(--panel2);border-bottom:1px solid var(--line);overflow-x:auto;scrollbar-width:none}
.sitetabs a{flex:none;display:flex;align-items:center;min-height:44px;padding:0 14px;font:600 16px var(--f-display);color:var(--mute);text-decoration:none;border-bottom:3px solid transparent}
.sitetabs a:hover{color:var(--fg)}
.sitetabs a[aria-current=page]{color:var(--fg);border-bottom-color:var(--accent)}
</style>
<div id="app">
 <nav class="sitetabs" aria-label="Pages"><a href="../">Decoration plan</a><a href="./" aria-current="page">Blueprint atlas</a></nav>`;
if(h.split('<div id="app">').length!==2)throw new Error('expected one <div id="app"> in the atlas');
h=h.replace('<div id="app">',tabs);
const out=P.join(__dirname,'..','atlas');fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(P.join(out,'index.html'),h);
console.log('wrote atlas/index.html',h.length);
