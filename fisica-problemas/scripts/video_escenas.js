// Graba un video demo de varias escenas animadas (webm). Para mp4: ffmpeg -i in.webm -c:v libx264 -pix_fmt yuv420p out.mp4
// uso: node video_escenas.js app.html <clave-tema> <salida> '[[gen,ctx,"título"],...]' <ms-por-escena>
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{let [app,key,out,listJ,dur]=process.argv.slice(2);out=require('path').resolve(out);const list=JSON.parse(listJ);const dir=out+'-vid';fs.rmSync(dir,{recursive:true,force:true});
const f=out+'-p.html';fs.writeFileSync(f,'<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body>'+fs.readFileSync(app,'utf8')+'</body></html>');
const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:820,height:580},recordVideo:{dir,size:{width:820,height:580}}});await ctx.addInitScript(k=>localStorage.setItem(k,'dark'),key);
const p=await ctx.newPage();await p.goto('file://'+f+'#practicar');await p.waitForTimeout(3000);
await p.evaluate(()=>{const d=document.createElement('div');d.id='demo';d.style.cssText='position:fixed;inset:0;z-index:999;background:var(--bg);display:grid;place-items:center';d.innerHTML='<div style="width:780px"><div id=dt style="font:700 16px var(--f-body);color:var(--ink);margin-bottom:6px"></div><canvas class=scene id=dcv style="width:780px;height:440px;display:block;border-radius:14px"></canvas></div>';document.body.append(d)});
for(const [g,c,t] of list){await p.evaluate(([g,c,t])=>{document.getElementById('dt').textContent=t;animateScene(document.getElementById('dcv'),GENS[g].make({ctx:c}).scene)},[g,c,t]);await p.waitForTimeout(+dur)}
await ctx.close();await b.close();const v=fs.readdirSync(dir)[0];console.log(dir+'/'+v)})();
