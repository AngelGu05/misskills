"""Aplica el estilo 'constelación' (de la skill practica-interactiva) a app.html.
Uso: python3 estilo_constelacion.py <app.html> <salida.html>"""
import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf8').read()
def rep(a,b):
    global s
    assert s.count(a)==1,a[:70]; s=s.replace(a,b)

rep('<link rel="preconnect" href="https://fonts.googleapis.com">','<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Syne:wght@600;800&family=Space+Grotesk:wght@400;500;600;700&family=Space+Mono:wght@400;700&display=swap">')

CSS=r"""
/* ===== estilo constelación ===== */
:root,:root:not([data-theme="light"]),:root[data-theme="dark"],:root[data-theme="light"]{
  --bg:#05060b; --surface:#0d0f1a; --surface-2:#141729; --ink:#eef0ff; --muted:#9097b8; --line:#23283f; --grid:rgba(122,162,255,.03);
  --accent:#ffe66d; --accent-soft:#2a2610; --on-accent:#1a1500; --flame:#ff9f43; --flame-soft:#2b1b0c;
  --good:#5eead4; --good-soft:#0c2723; --bad:#ff6b8b; --bad-soft:#2e1219; --ice:#7aa2ff;
  --c1:#7aa2ff; --c1s:#10162b; --c2:#b69cff; --c2s:#17122b; --c3:#5eead4; --c3s:#0b201e; --c4:#ff6b8b; --c4s:#241019; --c5:#ffe66d; --c5s:#1f1c0b;
  --glass:rgba(255,255,255,.035); --glass2:rgba(255,255,255,.065); --deco-op:0;
  --f-display:"Syne","Avenir Next",system-ui,sans-serif; --f-body:"Space Grotesk",system-ui,sans-serif; --f-mono:"Space Mono",ui-monospace,monospace;
  --r:6px; color-scheme:dark;
}
body{background:var(--bg)}
body::before{background:var(--bg)}
.deco{display:none}
#stars{position:fixed;inset:0;width:100%;height:100%;z-index:0;pointer-events:none}
h1,h2,h3{letter-spacing:-.03em;font-weight:800}
.eyebrow,.small.muted .eyebrow{font-family:var(--f-mono);letter-spacing:.16em;color:var(--accent);font-weight:700}
.top{background:rgba(5,6,11,.78);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
.top::after{height:2px;background:linear-gradient(90deg,var(--accent),var(--c1) 45%,transparent)}
.brand{font-family:var(--f-display);letter-spacing:-.03em}
nav.tabs{background:rgba(5,6,11,.85);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border-top-color:var(--line)}
nav.tabs a{font-family:var(--f-mono);font-size:11px;letter-spacing:.06em;text-transform:uppercase}
.pill{border-radius:4px;font-family:var(--f-mono)}
.card{border-radius:var(--r);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px)}
.card.hero{background:radial-gradient(120% 140% at 0% 0%,#2a2208 0%,#0d0f1a 55%,#0d1226 100%);border:1px solid #3a3416}
.hero h1{font-size:clamp(30px,7.5vw,52px);line-height:1}
.lvbadge{background:#0a0b14;border:1px solid #3a3416;border-radius:50%}
.lvbadge b{border-color:#0d0f1a;color:#1a0c00}
.btn{border-radius:4px;font-family:var(--f-mono);text-transform:uppercase;letter-spacing:.06em;font-size:14px;box-shadow:none!important}
.btn.flameb{background:var(--accent);color:var(--on-accent)}
.btn.ghost{background:transparent;border:1px solid var(--line);color:var(--ink)}
.btn.ghost:hover{border-color:var(--accent);color:var(--accent)}
@keyframes pulseY{0%{box-shadow:0 0 0 0 rgba(255,230,109,.45)}70%{box-shadow:0 0 0 14px rgba(255,230,109,0)}100%{box-shadow:0 0 0 0 rgba(255,230,109,0)}}
.btn.pulse{animation:pulseY 2.2s ease-out infinite}
.chip,.mnum,.lesson h2 .num,.flip .ff,.chlist .tag{color:#05060b!important}
.chlist .tag{background:var(--bc,var(--muted));border-radius:3px}
.chip.alt{background:transparent!important;color:var(--bc)!important;border:1px solid var(--bc)}
.chip{border-radius:3px;font-family:var(--f-mono)}
.mnum{border-radius:4px}
.lesson h2 .num{border-radius:3px}
.blockcard{border-radius:var(--r);box-shadow:none!important}
.blockcard h3{font-size:19px}
.blockcard:hover{box-shadow:0 0 0 1px var(--bc)!important}
.stat{border-radius:var(--r)}
.stat b{font-family:var(--f-display);font-size:30px}
.stat:nth-child(1){background:var(--flame-soft)}.stat:nth-child(2){background:var(--c5s)}.stat:nth-child(3){background:var(--c2s)}.stat:nth-child(4){background:var(--c1s)}

.cal div.done{background:var(--accent);color:#1a1500}
.bar>span{background:linear-gradient(90deg,var(--accent),var(--c1))}
.steps5 i.next{background:var(--accent)}
.hint{background:var(--c5s);border:1px solid #3a3416}.hint b{color:var(--accent)}
.feedback{border-radius:4px}
.callout{border-left:3px solid var(--bc,var(--accent));border-radius:4px}
.callout.warn{background:var(--flame-soft);border-left-color:var(--flame)}
.fbox,.f.fbox{border-color:var(--bc,var(--accent))!important}
.res{border-color:var(--accent);color:var(--accent)}
.eq{color:var(--ink)}
.opt,.mcq button,.gopts button,.decide button,.toc a,.plist button,.keys button,.hrow,.qcheck .qo button{border-radius:4px!important}
.opt[aria-pressed=true]{background:var(--accent);color:var(--on-accent);border-color:var(--accent)}
.decide button[aria-pressed=true]{background:var(--accent);color:var(--on-accent);border-color:var(--accent)}
.toc a{background:transparent;font-family:var(--f-mono);font-size:12px}
.toc a:hover{border-color:var(--accent);color:var(--accent)}
.fab{background:var(--accent);color:var(--on-accent);border-radius:4px;font-family:var(--f-mono);text-transform:uppercase;font-size:13px;letter-spacing:.05em}
#tools{background:#0b0d17;border-radius:8px 8px 0 0}
.phead{background:rgba(5,6,11,.82);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
.ptrack{border-radius:2px}.ptrack span{background:linear-gradient(90deg,var(--accent),var(--c3))}
.done-screen h2{font-size:40px}
.xpfloat{color:var(--accent);text-shadow:none}
canvas.scene{border:1px solid var(--line)}
.field input,.quad input,#cIn,#nTxt{border-radius:4px!important}
.chlist .tag{white-space:nowrap}
@media (max-width:440px){.brand{font-size:15px;gap:6px}.brand svg{width:20px}.top .wrap{gap:5px}.pill{padding:3px 6px;font-size:12px}}
"""
rep("@media (prefers-reduced-motion:reduce)",CSS+"@media (prefers-reduced-motion:reduce)")

JS=r"""
<script>
/* Fondo: constelaciones con paralaje y proyectiles que cruzan en parábola */
(function(){
  const cv=document.createElement('canvas');cv.id='stars';cv.setAttribute('aria-hidden','true');document.body.prepend(cv);
  const c=cv.getContext('2d');let w,h,dpr,stars=[],shots=[],mx=0,my=0,smx=0,smy=0,next=0;
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function size(){dpr=Math.min(2,window.devicePixelRatio||1);w=innerWidth;h=innerHeight;cv.width=w*dpr;cv.height=h*dpr;c.setTransform(dpr,0,0,dpr,0,0);
    const n=Math.round(w*h/6500);stars=[];for(let i=0;i<n;i++)stars.push({x:Math.random()*w,y:Math.random()*h,z:.2+Math.random()*.8,tw:Math.random()*6.28})}
  function shoot(){const fromLeft=Math.random()<.6;const vx=(2.2+Math.random()*2.2)*(fromLeft?1:-1);
    shots.push({x:fromLeft?-20:w+20,y:h*(.55+Math.random()*.4),vx,vy:-(4+Math.random()*3),g:.045+Math.random()*.03,trail:[]})}
  function frame(t){
    smx+=(mx-smx)*.05;smy+=(my-smy)*.05;c.clearRect(0,0,w,h);
    const P=stars.map(s=>({x:s.x+smx*s.z*24,y:s.y+smy*s.z*24,s}));
    c.lineWidth=.6;
    for(let i=0;i<P.length;i++){const a=P[i];if(a.s.z<.55)continue;for(let j=i+1;j<P.length;j++){const b=P[j];if(b.s.z<.55)continue;const d=Math.hypot(a.x-b.x,a.y-b.y);if(d<95){c.strokeStyle='rgba(122,162,255,'+(.16*(1-d/95))+')';c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke()}}}
    for(const p of P){const tw=.55+.45*Math.sin(t/900+p.s.tw);c.fillStyle='rgba(238,240,255,'+(p.s.z*.75*tw)+')';c.beginPath();c.arc(p.x,p.y,p.s.z*1.5,0,7);c.fill()}
    if(!still){if(t>next){shoot();next=t+3500+Math.random()*4000}
      shots=shots.filter(s=>{s.vy+=s.g;s.x+=s.vx;s.y+=s.vy;s.trail.push([s.x,s.y]);if(s.trail.length>70)s.trail.shift();
        for(let k=1;k<s.trail.length;k++){const a=s.trail[k-1],b=s.trail[k];c.strokeStyle='rgba(255,230,109,'+(k/s.trail.length*.55)+')';c.lineWidth=2;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke()}
        c.fillStyle='#ffe66d';c.beginPath();c.arc(s.x,s.y,3,0,7);c.fill();return s.y<h+40&&s.x>-60&&s.x<w+60});
      requestAnimationFrame(frame)}
  }
  addEventListener('resize',()=>{size();if(still)frame(0)});
  addEventListener('pointermove',e=>{mx=e.clientX/w-.5;my=e.clientY/h-.5});
  size();requestAnimationFrame(frame);
})();
</script>"""
s=s.rstrip()+"\n"+JS+"\n"
open(dst,'w',encoding='utf8').write(s)
print('ok')
