// Dibuja cada escena de todos los generadores en 3 momentos (seguir a mitad, ver todo a mitad, final).
// uso: node escenas_animadas.js app.html <clave-localStorage-del-tema> dark|light <carpeta> [ancho=720]
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{let [app,key,theme,out,Wa]=process.argv.slice(2);out=require('path').resolve(out);const W=+Wa||720;fs.mkdirSync(out,{recursive:true});const f=out+'/p.html';fs.writeFileSync(f,'<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body>'+fs.readFileSync(app,'utf8')+'</body></html>');
const b=await chromium.launch();const p=await b.newPage({viewport:{width:W+40,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.addInitScript(([k,t])=>localStorage.setItem(k,t),[key,theme]);
await p.goto('file://'+f);await p.waitForTimeout(800);
const list=await p.evaluate(()=>{const out=[];GENS.forEach((g,gi)=>{for(let c=0;c<3;c++){try{g.make({ctx:c});out.push([gi,c,g.id])}catch(e){}}});return out});
for(const [gi,ctx,id] of list){for(const [pr,cam] of [[0.5,'follow'],[0.5,'all'],[1,'all']]){
 const data=await p.evaluate(([gi,ctx,pr,W,cam])=>{const cv=document.createElement('canvas');cv.className='scene';cv.style.cssText=`width:${W}px;height:440px;display:block`;document.body.prepend(cv);const s=GENS[gi].make({ctx}).scene;cv._sim={sc:s,t:pr*s.T,cam};drawScene(cv,s,pr);const d=cv.toDataURL();cv.remove();return d},[gi,ctx,pr,W,cam]);
 fs.writeFileSync(`${out}/${String(gi).padStart(2,'0')}-${id}-${ctx}-${cam}-${pr}.png`,Buffer.from(data.split(',')[1],'base64'))}}
console.log(list.length,'escenas',errs.join('|')||'sin errores');await b.close()})();
