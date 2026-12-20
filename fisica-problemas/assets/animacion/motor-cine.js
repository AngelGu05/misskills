/* ===================== motor de animación (compartido) ===================== */
const hsh=k=>{const s=Math.sin(k*127.1+311.7)*43758.5453;return s-Math.floor(s)};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function hexRGB(col){const m=/^#([0-9a-f]{6})$/i.exec((col||'').trim());if(!m)return[150,150,150];const v=parseInt(m[1],16);return[v>>16&255,v>>8&255,v&255]}
function tint(col,k){const [r,g,b]=hexRGB(col);const f=x=>Math.round(k>=0?x+(255-x)*k:x*(1+k));return`rgb(${f(r)},${f(g)},${f(b)})`}
function rgba(col,a){const [r,g,b]=hexRGB(col);return`rgba(${r},${g},${b},${a})`}
function rrect(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.quadraticCurveTo(x+w,y,x+w,y+r);c.lineTo(x+w,y+h-r);c.quadraticCurveTo(x+w,y+h,x+w-r,y+h);c.lineTo(x+r,y+h);c.quadraticCurveTo(x,y+h,x,y+h-r);c.lineTo(x,y+r);c.quadraticCurveTo(x,y,x+r,y);c.closePath()}
function arrowH(c,x1,y1,x2,y2,col,wd,dk){arrowTo(c,x1,y1,x2,y2,dk?'rgba(0,0,0,.65)':'rgba(255,255,255,.9)',wd+3);arrowTo(c,x1,y1,x2,y2,col,wd)}
function boxT(c,txt,x,y,dk,K,col,font,align){c.font=font||'600 11px '+css('--f-mono');const tw=c.measureText(txt).width,bx=align==='center'?x-tw/2-5:align==='right'?x-tw-10:x;c.fillStyle=dk?'rgba(9,9,11,.78)':'rgba(255,255,255,.9)';rrect(c,bx,y-13,tw+10,18,5);c.fill();c.fillStyle=col||K.ink;c.textAlign='left';c.fillText(txt,bx+5,y)}
function chip(c,txt,x,y,bg,fg){c.font='800 10px '+css('--f-mono');const tw=c.measureText(txt).width;c.fillStyle=bg;rrect(c,x,y,tw+14,17,8.5);c.fill();c.fillStyle=fg;c.textAlign='left';c.fillText(txt,x+7,y+12);return tw+14}
function gauge(c,cx,cy,R,fr,K,dk,lab){c.fillStyle=dk?'rgba(9,9,11,.78)':'rgba(255,255,255,.88)';c.beginPath();c.arc(cx,cy,R+7,Math.PI,0);c.lineTo(cx+R+7,cy+9);c.lineTo(cx-R-7,cy+9);c.fill();
  c.lineWidth=5;c.strokeStyle=dk?'#26262b':'#e4e4e7';c.beginPath();c.arc(cx,cy,R,Math.PI,0);c.stroke();const sg=c.createLinearGradient(cx-R,0,cx+R,0);sg.addColorStop(0,K.c[1]);sg.addColorStop(.6,K.acc);sg.addColorStop(1,K.fl);c.strokeStyle=sg;c.beginPath();c.arc(cx,cy,R,Math.PI,Math.PI+Math.max(.001,fr)*Math.PI);c.stroke();
  c.strokeStyle=dk?'#52525b':'#a1a1aa';c.lineWidth=1;for(let k=0;k<=10;k++){const a=Math.PI+k/10*Math.PI;c.beginPath();c.moveTo(cx+Math.cos(a)*(R-6),cy+Math.sin(a)*(R-6));c.lineTo(cx+Math.cos(a)*(R-(k%5?3:1)),cy+Math.sin(a)*(R-(k%5?3:1)));c.stroke()}
  const na=Math.PI+fr*Math.PI;c.strokeStyle=K.fl;c.lineWidth=2.2;c.beginPath();c.moveTo(cx,cy);c.lineTo(cx+Math.cos(na)*(R-5),cy+Math.sin(na)*(R-5));c.stroke();c.fillStyle=K.ink;c.beginPath();c.arc(cx,cy,3,0,TAU);c.fill();
  if(lab){c.fillStyle=K.mut;c.font='700 8px '+css('--f-mono');c.textAlign='center';c.fillText(lab,cx,cy+8)}}

/* ---------- qué dibujo usar para cada móvil ---------- */
function objKind(ico){ico=ico||'';
  if(/🚗|🚙|🏎/.test(ico))return{k:'car',v:/🚙/.test(ico)?'jeep':/🏎/.test(ico)?'race':'car'};
  if(/🚌/.test(ico))return{k:'car',v:'bus'};if(/🚚/.test(ico))return{k:'car',v:'truck'};
  if(/🏍/.test(ico))return{k:'moto'};if(/🚴/.test(ico))return{k:'bike'};
  if(/🚆|🚇|🚋|🚄/.test(ico))return{k:'train',v:/🚄/.test(ico)?'bala':/🚋/.test(ico)?'tranvia':'metro'};
  if(/🚀/.test(ico))return{k:'rocket'};if(/✈/.test(ico))return{k:'plane'};
  if(/🏃|👮|🦹/.test(ico))return{k:'runner',v:/👮/.test(ico)?'poli':/🦹/.test(ico)?'ladron':/♀/.test(ico)?'chica':'corre'};
  if(/⛸/.test(ico))return{k:'skater'};
  const B={'⚽':'futbol','⚾':'beisbol','🎾':'tenis','⛳':'golf','🏐':'voley','🏀':'basket','⚫':'negra','🔴':'roja','🔵':'azul','⚪':'blanca','🟠':'naranja','🪨':'roca'};
  for(const e in B)if(ico.indexOf(e)===0)return{k:'ball',v:B[e]};
  if(/🏹/.test(ico))return{k:'arrow'};if(/🔫/.test(ico))return{k:'bullet'};
  return{k:'emoji'}}

/* ---------- dibujos (mirando hacia +x, apoyados en y = 0) ---------- */
function drawCar(c,o){const v=o.v||'car',col=o.col,L=v==='bus'?92:v==='truck'?88:v==='race'?62:v==='jeep'?58:56,H=v==='bus'||v==='truck'?30:v==='race'?14:v==='jeep'?22:18,wr=v==='bus'||v==='truck'?7.5:v==='race'?6:7;
  const y0=-wr,top=y0-H;c.save();c.rotate(o.tilt||0);
  c.fillStyle='rgba(0,0,0,.28)';c.beginPath();c.ellipse(0,1,L*0.55,3.5,0,0,TAU);c.fill();
  const g=c.createLinearGradient(0,top,0,y0);g.addColorStop(0,tint(col,.25));g.addColorStop(1,tint(col,-.35));c.fillStyle=g;
  if(v==='bus'){rrect(c,-L/2,top,L,H,6);c.fill();c.fillStyle=o.dk?'#1e293b':'#bae6fd';for(let k=0;k<5;k++){rrect(c,-L/2+6+k*16,top+5,12,10,2);c.fill()}rrect(c,L/2-14,top+5,10,14,2);c.fill()}
  else if(v==='truck'){c.fillStyle=o.dk?'#334155':'#e2e8f0';rrect(c,-L/2,top-4,L*0.68,H+4,3);c.fill();c.strokeStyle=o.dk?'#475569':'#94a3b8';c.lineWidth=1;for(let x=-L/2+8;x<-L/2+L*0.68-4;x+=8){c.beginPath();c.moveTo(x,top);c.lineTo(x,y0-2);c.stroke()}
    c.fillStyle=g;rrect(c,-L/2+L*0.7,top+6,L*0.3,H-6,5);c.fill();c.fillStyle=o.dk?'#1e293b':'#bae6fd';rrect(c,L/2-11,top+9,8,9,2);c.fill()}
  else{c.beginPath();const cb=v==='race'?0.18:0.28;c.moveTo(-L/2,y0-2);c.lineTo(-L/2,top+H*0.45);c.quadraticCurveTo(-L/2,top+H*0.3,-L/2+6,top+H*0.3);c.lineTo(-L*cb,top+H*0.3);
    c.lineTo(-L*cb+8,top-(v==='race'?2:H*0.35));c.lineTo(L*0.12,top-(v==='race'?2:H*0.35));c.lineTo(L*0.26,top+H*0.3);c.lineTo(L/2-4,top+H*0.38);c.quadraticCurveTo(L/2,top+H*0.42,L/2,top+H*0.7);c.lineTo(L/2,y0-2);c.closePath();c.fill();
    if(v!=='race'){c.fillStyle=o.dk?'#0f172a':'#bae6fd';c.beginPath();c.moveTo(-L*cb+10,top+H*0.25);c.lineTo(-L*cb+12,top-H*0.25);c.lineTo(-2,top-H*0.25);c.lineTo(-2,top+H*0.25);c.fill();c.beginPath();c.moveTo(2,top+H*0.25);c.lineTo(2,top-H*0.25);c.lineTo(L*0.1,top-H*0.25);c.lineTo(L*0.21,top+H*0.25);c.fill()}
    else{c.fillStyle=tint(col,-.5);c.fillRect(-L/2-2,top-6,8,4);c.fillRect(-L/2+2,top-3,2,6);c.fillStyle='#111';c.beginPath();c.arc(0,top+1,5,Math.PI,0);c.fill()}
    c.strokeStyle=tint(col,-.5);c.lineWidth=1;c.beginPath();c.moveTo(-2,top+H*0.3);c.lineTo(-2,y0-3);c.stroke()}
  /* luces */
  c.fillStyle='#fde68a';c.fillRect(L/2-3,top+H*0.5,3,4);
  if(o.night){const hb=c.createLinearGradient(L/2,0,L/2+110,0);hb.addColorStop(0,'rgba(253,230,138,.45)');hb.addColorStop(1,'rgba(253,230,138,0)');c.fillStyle=hb;c.beginPath();c.moveTo(L/2,top+H*0.5);c.lineTo(L/2+110,top+H*0.1);c.lineTo(L/2+110,y0+10);c.closePath();c.fill()}
  c.fillStyle=o.brake?'#ef4444':'#7f1d1d';c.fillRect(-L/2,top+H*0.45,3,5);if(o.brake){const rg=c.createRadialGradient(-L/2,top+H*0.5,1,-L/2,top+H*0.5,16);rg.addColorStop(0,'rgba(239,68,68,.9)');rg.addColorStop(1,'rgba(239,68,68,0)');c.fillStyle=rg;c.beginPath();c.arc(-L/2,top+H*0.5,16,0,TAU);c.fill()}
  /* ruedas */
  const wx=v==='bus'||v==='truck'?[-L/2+14,L/2-16]:[-L/2+12,L/2-12];
  wx.forEach(x=>{c.fillStyle='#111';c.beginPath();c.arc(x,-wr,wr,0,TAU);c.fill();c.fillStyle='#9ca3af';c.beginPath();c.arc(x,-wr,wr*0.5,0,TAU);c.fill();c.strokeStyle='#374151';c.lineWidth=1.3;for(let k=0;k<5;k++){const a=(o.wheel||0)+k*TAU/5;c.beginPath();c.moveTo(x,-wr);c.lineTo(x+Math.cos(a)*wr*0.5,-wr+Math.sin(a)*wr*0.5);c.stroke()}});
  c.restore();return{L,H:H+wr}}
function drawBike(c,o){const ph=o.phase||0,col=o.col,moto=o.moto;c.save();c.rotate(o.tilt||0);const R=moto?9:10,ax=-15,bx=15;
  c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.ellipse(0,1,24,3,0,0,TAU);c.fill();
  [ax,bx].forEach(x=>{c.strokeStyle='#111';c.lineWidth=moto?4:2.2;c.beginPath();c.arc(x,-R,R,0,TAU);c.stroke();c.strokeStyle='#9ca3af';c.lineWidth=1;for(let k=0;k<4;k++){const a=(o.wheel||0)+k*Math.PI/4;c.beginPath();c.moveTo(x-Math.cos(a)*R,-R-Math.sin(a)*R);c.lineTo(x+Math.cos(a)*R,-R+Math.sin(a)*R);c.stroke()}});
  c.strokeStyle=col;c.lineWidth=moto?6:2.6;c.beginPath();c.moveTo(ax,-R);c.lineTo(-2,-R-2);c.lineTo(bx-3,-R-14);c.lineTo(bx,-R);c.moveTo(-2,-R-2);c.lineTo(-6,-R-14);c.lineTo(bx-3,-R-14);c.stroke();
  if(moto){c.fillStyle=tint(col,-.2);rrect(c,-14,-R-20,26,9,4);c.fill();c.fillStyle='#fde68a';c.fillRect(bx+2,-R-15,3,4)}
  /* ciclista */
  const hip=[-6,-R-16],sh=[4,-R-32],skin=o.dk?'#d6b08c':'#c68642';c.strokeStyle=o.shirt||tint(col,-.3);c.lineWidth=5;c.beginPath();c.moveTo(...hip);c.lineTo(...sh);c.stroke();
  c.strokeStyle='#1f2937';c.lineWidth=3.2;for(const s of [0,Math.PI]){const a=ph+s,px=-2+Math.cos(a)*5,py=-R-2+Math.sin(a)*5,kx=(hip[0]+px)/2+5,ky=(hip[1]+py)/2-3;c.globalAlpha=s?0.6:1;c.beginPath();c.moveTo(...hip);c.lineTo(kx,ky);c.lineTo(px,py);c.stroke()}c.globalAlpha=1;
  c.strokeStyle=skin;c.lineWidth=2.6;c.beginPath();c.moveTo(...sh);c.lineTo(bx-4,-R-15);c.stroke();c.fillStyle=skin;c.beginPath();c.arc(sh[0]+3,sh[1]-6,5,0,TAU);c.fill();c.fillStyle=moto?'#111':tint(col,.1);c.beginPath();c.arc(sh[0]+3,sh[1]-7,moto?6.5:5.5,Math.PI,0);c.fill();if(moto){c.fillStyle='#38bdf8';c.fillRect(sh[0]+5,sh[1]-8,4,3)}
  c.restore()}
function drawRunner(c,o){const ph=o.phase||0,v=o.v||'corre',col=o.col,run=o.run==null?1:o.run;c.save();const skin=v==='chica'?'#e0ac69':'#c68642';const sw=Math.sin(ph)*0.9*run;
  c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.ellipse(0,1,12,2.5,0,0,TAU);c.fill();
  const hip=[0,-22-Math.abs(Math.cos(ph))*2*run],sh=[3*run,-40-Math.abs(Math.cos(ph))*2*run];
  const leg=(a,alpha)=>{const kx=hip[0]+Math.sin(a)*9,ky=hip[1]+Math.cos(a)*9,fa=a-0.9*run*(Math.sin(a)>0?0.3:1.1);c.globalAlpha=alpha;c.strokeStyle=v==='poli'?'#1e3a8a':'#1f2937';c.lineWidth=3.6;c.beginPath();c.moveTo(...hip);c.lineTo(kx,ky);c.lineTo(kx+Math.sin(fa)*10,ky+Math.cos(fa)*10);c.stroke();c.globalAlpha=1};
  leg(-sw-0.1,0.65);
  const arm=(a,alpha)=>{c.globalAlpha=alpha;c.strokeStyle=skin;c.lineWidth=2.8;const ex=sh[0]+Math.sin(a)*8,ey=sh[1]+Math.cos(a)*8;c.beginPath();c.moveTo(...sh);c.lineTo(ex,ey);c.lineTo(ex+Math.sin(a+1.4)*7,ey+Math.cos(a+1.4)*7);c.stroke();c.globalAlpha=1};
  arm(sw,0.6);c.strokeStyle=v==='poli'?'#1d4ed8':v==='ladron'?'#111827':col;c.lineWidth=6;c.beginPath();c.moveTo(...hip);c.lineTo(...sh);c.stroke();leg(sw+0.1,1);arm(-sw,1);
  c.fillStyle=skin;c.beginPath();c.arc(sh[0]+2,sh[1]-7,5.5,0,TAU);c.fill();
  if(v==='poli'){c.fillStyle='#1e3a8a';c.fillRect(sh[0]-4,sh[1]-14,12,4);c.fillRect(sh[0]-2,sh[1]-17,8,4)}else if(v==='ladron'){c.fillStyle='#111';c.fillRect(sh[0]-3,sh[1]-9,11,3)}else if(v==='chica'){c.fillStyle='#3f2a14';c.beginPath();c.arc(sh[0]+1,sh[1]-9,5.5,Math.PI*0.9,Math.PI*2.1);c.fill();c.beginPath();c.ellipse(sh[0]-5,sh[1]-6,3,5,0.4,0,TAU);c.fill()}else{c.fillStyle='#3f2a14';c.beginPath();c.arc(sh[0]+2,sh[1]-9,5.5,Math.PI,0);c.fill()}
  c.restore()}
function drawSkater(c,o){const ph=o.phase||0,col=o.col;c.save();const push=Math.sin(ph)*0.5;
  c.fillStyle='rgba(0,0,0,.2)';c.beginPath();c.ellipse(0,1,14,2.5,0,0,TAU);c.fill();
  c.strokeStyle='#cbd5e1';c.lineWidth=1.5;c.beginPath();c.moveTo(-6,-1);c.lineTo(8,-1);c.stroke();c.beginPath();c.moveTo(-14+push*8,-3+push*3);c.lineTo(-2+push*8,-3+push*3);c.stroke();
  c.strokeStyle='#1f2937';c.lineWidth=3.4;c.beginPath();c.moveTo(1,-3);c.lineTo(3,-13);c.lineTo(0,-24);c.moveTo(0,-24);c.lineTo(-8+push*8,-13);c.lineTo(-8+push*8,-4+push*3);c.stroke();
  c.strokeStyle=col;c.lineWidth=6;c.beginPath();c.moveTo(0,-24);c.lineTo(8,-38);c.stroke();c.strokeStyle='#c68642';c.lineWidth=2.6;c.beginPath();c.moveTo(7,-36);c.lineTo(-6,-30-push*4);c.moveTo(7,-36);c.lineTo(18,-32);c.stroke();
  c.fillStyle='#c68642';c.beginPath();c.arc(11,-44,5,0,TAU);c.fill();c.fillStyle=tint(col,-.3);c.beginPath();c.arc(11,-46,5.5,Math.PI,0);c.fill();c.restore()}
function drawTrain(c,o){const col=o.col,v=o.v,n=v==='tranvia'?2:3,CL=v==='bala'?54:46,H=22;c.save();
  c.fillStyle='rgba(0,0,0,.25)';c.fillRect(-n*CL+CL/2,-1,n*CL,3);
  for(let i=0;i<n;i++){const x=CL/2-(i+1)*CL+2,w=CL-3,g=c.createLinearGradient(0,-H-6,0,-4);g.addColorStop(0,tint(col,.35));g.addColorStop(1,tint(col,-.3));c.fillStyle=g;
    if(i===0&&v==='bala'){c.beginPath();c.moveTo(x,-4);c.lineTo(x,-H-4);c.lineTo(x+w-22,-H-4);c.quadraticCurveTo(x+w+4,-H*0.5,x+w,-4);c.closePath();c.fill()}else{rrect(c,x,-H-4,w,H,4);c.fill()}
    c.fillStyle=o.dk?'#fde68a':'#e0f2fe';c.globalAlpha=o.dk?.8:1;for(let k=0;k<(i===0&&v==='bala'?2:3);k++){rrect(c,x+5+k*13,-H+1,9,7,1.5);c.fill()}c.globalAlpha=1;
    c.fillStyle='#111';[x+8,x+w-8].forEach(wx=>{c.beginPath();c.arc(wx,-3,3.4,0,TAU);c.fill()});
    c.fillStyle=tint(col,-.45);c.fillRect(x,-9,w,2)}
  if(v!=='bala'){c.strokeStyle=o.dk?'#9ca3af':'#475569';c.lineWidth=1.3;c.beginPath();c.moveTo(-CL/2+8,-H-4);c.lineTo(-CL/2+14,-H-14);c.lineTo(-CL/2+4,-H-18);c.stroke()}
  c.fillStyle='#fde68a';c.fillRect(CL/2-3,-12,3,4);if(o.night){const hb=c.createLinearGradient(CL/2,0,CL/2+90,0);hb.addColorStop(0,'rgba(253,230,138,.4)');hb.addColorStop(1,'rgba(253,230,138,0)');c.fillStyle=hb;c.beginPath();c.moveTo(CL/2,-10);c.lineTo(CL/2+90,-24);c.lineTo(CL/2+90,6);c.fill()}
  if(o.brake){c.fillStyle='#ef4444';c.fillRect(CL/2-n*CL+2,-12,3,4)}
  c.restore();return{L:n*CL}}
function drawRocket(c,o){const col=o.col,thr=o.thrust||0,fl=o.flick||0;c.save();
  if(thr>0){const L=18+30*thr*(0.8+0.4*fl);const fg=c.createLinearGradient(-22,0,-22-L,0);fg.addColorStop(0,'#fff7ed');fg.addColorStop(.3,'#fde047');fg.addColorStop(.7,'#f97316');fg.addColorStop(1,'rgba(239,68,68,0)');c.fillStyle=fg;c.beginPath();c.moveTo(-20,-6);c.quadraticCurveTo(-22-L*0.6,-9-fl*2,-22-L,0);c.quadraticCurveTo(-22-L*0.6,9+fl*2,-20,6);c.fill();
    const gl=c.createRadialGradient(-24,0,2,-24,0,30);gl.addColorStop(0,'rgba(253,224,71,.6)');gl.addColorStop(1,'rgba(253,224,71,0)');c.fillStyle=gl;c.beginPath();c.arc(-24,0,30,0,TAU);c.fill()}
  const g=c.createLinearGradient(0,-9,0,9);g.addColorStop(0,'#f8fafc');g.addColorStop(1,'#94a3b8');c.fillStyle=g;c.beginPath();c.moveTo(-20,-8);c.lineTo(12,-8);c.quadraticCurveTo(26,-6,30,0);c.quadraticCurveTo(26,6,12,8);c.lineTo(-20,8);c.closePath();c.fill();
  c.fillStyle=col;c.beginPath();c.moveTo(-20,-8);c.lineTo(-28,-16);c.lineTo(-12,-8);c.fill();c.beginPath();c.moveTo(-20,8);c.lineTo(-28,16);c.lineTo(-12,8);c.fill();c.fillStyle=tint(col,-.2);c.beginPath();c.moveTo(20,-6);c.quadraticCurveTo(28,-4,30,0);c.quadraticCurveTo(28,4,20,6);c.fill();
  c.fillStyle='#0ea5e9';c.beginPath();c.arc(6,0,4,0,TAU);c.fill();c.strokeStyle='#e2e8f0';c.lineWidth=1.5;c.stroke();c.fillStyle='#475569';c.fillRect(-22,-5,3,10);c.restore()}
function drawPlane(c,o){const col=o.col;c.save();c.rotate(o.tilt||0);c.fillStyle='rgba(0,0,0,.2)';c.beginPath();c.ellipse(0,1,30,3,0,0,TAU);c.fill();
  const g=c.createLinearGradient(0,-26,0,-6);g.addColorStop(0,'#f8fafc');g.addColorStop(1,'#cbd5e1');c.fillStyle=g;rrect(c,-34,-22,66,12,6);c.fill();c.beginPath();c.moveTo(30,-22);c.quadraticCurveTo(40,-16,30,-10);c.fill();
  c.fillStyle=col;c.beginPath();c.moveTo(-30,-22);c.lineTo(-38,-38);c.lineTo(-26,-38);c.lineTo(-18,-22);c.fill();c.fillStyle=tint(col,-.2);c.beginPath();c.moveTo(-6,-14);c.lineTo(-18,2);c.lineTo(-8,2);c.lineTo(8,-14);c.fill();
  c.fillStyle='#1e293b';for(let k=0;k<7;k++)c.fillRect(-22+k*7,-19,3,3);c.fillStyle='#111';c.beginPath();c.arc(-8,-4,3,0,TAU);c.arc(20,-4,3,0,TAU);c.fill();c.strokeStyle='#111';c.lineWidth=1.5;c.beginPath();c.moveTo(-8,-10);c.lineTo(-8,-4);c.moveTo(20,-10);c.lineTo(20,-4);c.stroke();c.restore()}
function drawBall(c,o){const v=o.v,r=o.r||9,rot=o.rot||0;const P={futbol:['#fafafa','#111'],beisbol:['#fafaf9','#dc2626'],tenis:['#d9f99d','#f8fafc'],golf:['#ffffff','#cbd5e1'],voley:['#fef9c3','#2563eb'],basket:['#ea580c','#1c1917'],negra:['#27272a','#52525b'],roja:['#ef4444','#991b1b'],azul:['#3b82f6','#1e3a8a'],blanca:['#f4f4f5','#a1a1aa'],naranja:['#f97316','#9a3412'],roca:['#78716c','#44403c']}[v]||['#ddd','#888'];
  c.save();c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.ellipse(0,r+1,r*0.9,2.2,0,0,TAU);c.fill();c.restore();
  c.save();c.rotate(rot);c.fillStyle=P[0];c.beginPath();if(v==='roca'){for(let k=0;k<9;k++){const a=k/9*TAU,rr2=r*(0.8+0.25*hsh(k+3));c.lineTo(Math.cos(a)*rr2,Math.sin(a)*rr2)}c.closePath()}else c.arc(0,0,r,0,TAU);c.fill();c.clip();
  c.strokeStyle=P[1];c.fillStyle=P[1];c.lineWidth=1.4;
  if(v==='futbol'){c.beginPath();for(let k=0;k<5;k++){const a=k/5*TAU-Math.PI/2;c.lineTo(Math.cos(a)*r*0.38,Math.sin(a)*r*0.38)}c.closePath();c.fill();for(let k=0;k<5;k++){const a=k/5*TAU-Math.PI/2;c.beginPath();c.moveTo(Math.cos(a)*r*0.38,Math.sin(a)*r*0.38);c.lineTo(Math.cos(a)*r,Math.sin(a)*r);c.stroke()}}
  else if(v==='beisbol'||v==='tenis'){c.beginPath();c.arc(-r*1.15,0,r*0.85,-0.9,0.9);c.stroke();c.beginPath();c.arc(r*1.15,0,r*0.85,Math.PI-0.9,Math.PI+0.9);c.stroke()}
  else if(v==='voley'){for(let k=0;k<3;k++){c.beginPath();c.arc(0,0,r*(0.4+k*0.25),k,k+2);c.stroke()}}
  else if(v==='basket'){c.beginPath();c.moveTo(-r,0);c.lineTo(r,0);c.moveTo(0,-r);c.lineTo(0,r);c.stroke();c.beginPath();c.arc(-r*1.2,0,r*0.9,-0.8,0.8);c.stroke();c.beginPath();c.arc(r*1.2,0,r*0.9,Math.PI-0.8,Math.PI+0.8);c.stroke()}
  else if(v==='golf'){for(let k=0;k<10;k++){c.beginPath();c.arc((hsh(k)-.5)*r*1.4,(hsh(k+9)-.5)*r*1.4,0.9,0,TAU);c.fill()}}
  else if(v==='roca'){c.globalAlpha=.5;for(let k=0;k<5;k++){c.beginPath();c.arc((hsh(k)-.5)*r,(hsh(k+4)-.5)*r,1.4,0,TAU);c.fill()}c.globalAlpha=1}
  c.restore();const sh=c.createRadialGradient(-r*0.35,-r*0.4,r*0.1,0,0,r*1.05);sh.addColorStop(0,'rgba(255,255,255,.55)');sh.addColorStop(.45,'rgba(255,255,255,0)');sh.addColorStop(1,'rgba(0,0,0,.35)');c.fillStyle=sh;c.beginPath();c.arc(0,0,r,0,TAU);c.fill()}
function drawProjectile(c,o){c.save();if(o.k==='arrow'){c.strokeStyle='#92400e';c.lineWidth=2.4;c.beginPath();c.moveTo(-26,0);c.lineTo(14,0);c.stroke();c.fillStyle='#6b7280';c.beginPath();c.moveTo(20,0);c.lineTo(12,-5);c.lineTo(12,5);c.fill();c.fillStyle='#ef4444';c.beginPath();c.moveTo(-26,0);c.lineTo(-32,-6);c.lineTo(-20,0);c.lineTo(-32,6);c.fill()}
  else{const g=c.createLinearGradient(0,-5,0,5);g.addColorStop(0,'#fde68a');g.addColorStop(1,'#a16207');c.fillStyle=g;c.beginPath();c.moveTo(-12,-5);c.lineTo(6,-5);c.quadraticCurveTo(16,0,6,5);c.lineTo(-12,5);c.fill()}c.restore()}

/* ---------- humo, chispas y polvo (dependen solo del tiempo: se pueden adelantar y retroceder) ---------- */
function puff(c,x,y,r,col,a){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,rgba(col,a));g.addColorStop(1,rgba(col,0));c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}

/* ---------- controles de reproducción ---------- */
const SIM_D=6;
function simBar(cv){let bar=cv.nextElementSibling;if(bar&&bar.classList.contains('simbar'))return bar;
  bar=document.createElement('div');bar.className='simbar';bar.innerHTML=`<button type="button" class="sb-btn" data-a="re" aria-label="Repetir">↺</button><button type="button" class="sb-btn" data-a="pp" aria-label="Pausa">❚❚</button><input type="range" min="0" max="1000" value="0" aria-label="Tiempo de la simulación"><select aria-label="Velocidad de la simulación"><option value="0.25">0.25×</option><option value="0.5">0.5×</option><option value="1" selected>1×</option><option value="2">2×</option></select><button type="button" class="sb-btn sb-cam" data-a="cam" aria-pressed="true">🎥 Seguir</button>`;
  cv.after(bar);const S=()=>cv._sim;
  bar.querySelector('[data-a=re]').onclick=()=>{const s=S();if(!s)return;s.t=0;playSim(cv)};
  bar.querySelector('[data-a=pp]').onclick=()=>{const s=S();if(!s)return;if(s.playing)pauseSim(cv);else{if(s.t>=s.sc.T-1e-9)s.t=0;playSim(cv)}};
  const rg=bar.querySelector('input');rg.oninput=()=>{const s=S();if(!s)return;pauseSim(cv);s.t=s.sc.T*rg.value/1000;drawScene(cv,s.sc,s.t/s.sc.T)};
  bar.querySelector('select').onchange=e=>{const s=S();if(s)s.speed=+e.target.value};
  bar.querySelector('[data-a=cam]').onclick=e=>{const s=S();if(!s)return;s.cam=s.cam==='follow'?'all':'follow';e.currentTarget.setAttribute('aria-pressed',s.cam==='follow');e.currentTarget.textContent=s.cam==='follow'?'🎥 Seguir':'🗺️ Ver todo';if(!s.playing)drawScene(cv,s.sc,s.t/s.sc.T)};
  return bar}
function syncBar(cv){const s=cv._sim,bar=cv.nextElementSibling;if(!s||!bar||!bar.classList.contains('simbar'))return;bar.querySelector('input').value=Math.round(1000*s.t/s.sc.T);const pp=bar.querySelector('[data-a=pp]');pp.textContent=s.playing?'❚❚':'▶';pp.setAttribute('aria-label',s.playing?'Pausa':'Reproducir')}
function pauseSim(cv){const s=cv._sim;if(!s)return;s.playing=false;cancelAnimationFrame(s.raf);syncBar(cv)}
function playSim(cv){const s=cv._sim;cancelAnimationFrame(s.raf);s.playing=true;s.last=performance.now();syncBar(cv);
  const fr=now=>{if(!cv.isConnected){s.playing=false;return}const dt=Math.min(0.05,(now-s.last)/1000);s.last=now;
    const slow=s.slowAt?s.slowAt(s.t):1;s.t=Math.min(s.sc.T,s.t+dt*s.speed*slow*s.sc.T/SIM_D);drawScene(cv,s.sc,s.t/s.sc.T);syncBar(cv);
    if(s.t<s.sc.T)s.raf=requestAnimationFrame(fr);else{s.playing=false;syncBar(cv)}};s.raf=requestAnimationFrame(fr)}
function animateScene(cv,sc){const prev=cv._sim;cv._sim={sc,t:0,speed:prev?prev.speed:1,cam:prev?prev.cam:'follow',playing:false,raf:0,slowAt:sceneSlow(sc)};if(prev)cancelAnimationFrame(prev.raf);
  simBar(cv);if(reduceMotion){cv._sim.t=sc.T;drawScene(cv,sc,1);syncBar(cv);return}playSim(cv)}
/* estado de cámara y tiempo para dibujar */
function camMode(cv,sc){const s=cv&&cv._sim;return s&&s.sc===sc?s.cam:'all'}
