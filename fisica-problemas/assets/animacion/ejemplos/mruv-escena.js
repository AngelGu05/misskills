const tfmt=t=>'t = '+(t<0.01?t.toFixed(5):t<1?t.toFixed(3):t<10?t.toFixed(2):t<1000?t.toFixed(1):Math.round(t))+' s';
const MCOL=[0,1,3,2,4];
function fmtX(x,km){return km?f(x/1000,x/1000<10?2:1)+' km':(Math.abs(x)<1?f(x,3):Math.abs(x)<10?f(x,2):Math.abs(x)<100?f(x,1):f(x,0))+' m'}
function fmtV(v){const a=Math.abs(v);return (a>=1000?f(v,0):a>=100?f(v,1):f(v,2))+' m/s'}
function drawScene(cv,sc,prog){const s=cv._sim;if(s&&s.sc===sc&&prog!=null)prog=s.t/sc.T;const {c,w,h}=setupCanvas(cv);const K=sceneCols();c.clearRect(0,0,w,h);c.lineCap='round';c.lineJoin='round';drawRecta(c,w,h,sc,prog,K,camMode(cv,sc))}

/* ---------- ambiente según el móvil ---------- */
function sceneEnv(sc){if(sc.env)return sc.env;const ic=sc.movers[0].ico||'';
  if(/🚆|🚇|🚋|🚄/.test(ic))return 'riel';if(/🚀|🛰/.test(ic))return 'espacio';if(/✈/.test(ic))return 'aire';if(/⛸/.test(ic))return 'hielo';
  if(/🪳|🛒|🔫/.test(ic))return 'interior';if(/🦌|🐕|🐈|🏃|⚾|🎾|⚽|⛳|🏹|🪨/.test(ic))return 'campo';return 'calle'}
/* tiempos importantes: encuentro y cuando se detiene */
function sceneEvents(sc){if(sc._ev)return sc._ev;const T=sc.T,mv=sc.movers,ev={meet:null,stops:[]};
  if(mv.length>1){let prev=mvAt(mv[0],0).x-mvAt(mv[1],0).x;for(let k=1;k<=800;k++){const tk=T*k/800,d=mvAt(mv[0],tk).x-mvAt(mv[1],tk).x;if(prev*d<=0&&prev!==0){ev.meet={t:tk,x:mvAt(mv[0],tk).x};break}prev=d}}
  mv.forEach((m,i)=>{let pv=mvAt(m,0).v;for(let k=1;k<=800;k++){const tk=T*k/800,v=mvAt(m,tk).v;if(Math.abs(pv)>1e-9&&(Math.abs(v)<1e-9||pv*v<0)){ev.stops.push({i,t:tk,x:mvAt(m,tk).x});break}pv=v}});
  return sc._ev=ev}
function sceneSlow(sc){const ev=sceneEvents(sc),T=sc.T,keys=[];if(ev.meet)keys.push(ev.meet.t);ev.stops.forEach(s=>{if(s.t<T*0.98)keys.push(s.t)});
  return t=>{for(const k of keys){const d=Math.abs(t-k)/T;if(d<0.05)return 0.3+0.7*d/0.05}return 1}}

function drawBackdrop(c,w,env,wy0,ry0,ry1,yb,dk,K,clock,scroll){
  const sky=c.createLinearGradient(0,wy0,0,ry0);
  if(env==='espacio'){sky.addColorStop(0,'#03040c');sky.addColorStop(1,'#111a3d')}else if(env==='interior'){sky.addColorStop(0,dk?'#141017':'#f5efe6');sky.addColorStop(1,dk?'#1f1824':'#e9dcc6')}
  else if(env==='hielo'){sky.addColorStop(0,dk?'#06121b':'#dbeefe');sky.addColorStop(1,dk?'#0d2533':'#f0f9ff')}else if(dk){sky.addColorStop(0,'#03050c');sky.addColorStop(1,'#141c30')}else{sky.addColorStop(0,'#7cc4f2');sky.addColorStop(1,'#e6f4fb')}
  c.fillStyle=sky;c.fillRect(0,wy0,w,yb-wy0);
  if(dk||env==='espacio'){for(let k=0;k<90;k++){const x=((hsh(k)*w*1.5-scroll*0.02)%(w*1.5)+w*1.5)%(w*1.5),y=wy0+hsh(k+99)*((env==='espacio'?yb:ry0)-wy0);c.fillStyle='#fff';c.globalAlpha=(.25+.6*Math.abs(Math.sin(clock*1.4+k)))*(env==='espacio'?1:.7);const s=k%9?1:1.8;c.fillRect(x,y,s,s)}c.globalAlpha=1}
  if(env==='espacio'){const px=w*0.8-scroll*0.04,py=wy0+40;const pg=c.createRadialGradient(px-14,py-14,4,px,py,64);pg.addColorStop(0,'#bae6fd');pg.addColorStop(.5,'#3b82f6');pg.addColorStop(1,'#1e1b4b');c.fillStyle=pg;c.beginPath();c.arc(px,py,58,0,TAU);c.fill();
    c.strokeStyle='rgba(191,219,254,.35)';c.lineWidth=3;c.beginPath();c.ellipse(px,py,92,16,-0.25,0,TAU);c.stroke();
    const neb=c.createRadialGradient(w*0.25,wy0+60,4,w*0.25,wy0+60,140);neb.addColorStop(0,'rgba(168,85,247,.22)');neb.addColorStop(1,'rgba(168,85,247,0)');c.fillStyle=neb;c.fillRect(0,wy0,w,yb-wy0);return}
  if(env!=='interior'){const mx=w*0.62,my=wy0+30;if(dk){c.fillStyle='#e2e8f0';c.beginPath();c.arc(mx,my,10,0,TAU);c.fill();c.fillStyle='#0b1020';c.beginPath();c.arc(mx+4,my-3,9,0,TAU);c.fill()}else{const sg=c.createRadialGradient(mx,my,2,mx,my,34);sg.addColorStop(0,'#fff7d6');sg.addColorStop(.35,'#fde68a');sg.addColorStop(1,'rgba(253,230,138,0)');c.fillStyle=sg;c.beginPath();c.arc(mx,my,34,0,TAU);c.fill()}
    c.fillStyle=dk?'rgba(148,163,184,.12)':'rgba(255,255,255,.92)';for(let k=0;k<6;k++){const sp=6+k*4,x=((hsh(k+5)*w*1.4+clock*sp-scroll*0.06*(1+k%3))%(w+160)+w+160)%(w+160)-80,y=wy0+8+hsh(k+11)*(ry0-wy0)*0.42,s=.6+hsh(k+3)*.7;c.beginPath();c.ellipse(x,y,24*s,7*s,0,0,TAU);c.ellipse(x+13*s,y-5*s,14*s,9*s,0,0,TAU);c.ellipse(x-13*s,y-2*s,12*s,7*s,0,0,TAU);c.fill()}}
  const layer=(f,fn)=>{c.save();fn(-((scroll*f)%4000));c.restore()};
  if(env==='calle'||env==='aire'){
    layer(0.12,o=>{c.fillStyle=dk?'#10172a':'#a9bfd6';c.beginPath();c.moveTo(0,ry0);for(let x=-40;x<=w+40;x+=10){const X=x-o;c.lineTo(x,ry0-(ry0-wy0)*0.42-Math.sin(X/90)*16-Math.sin(X/31)*6)}c.lineTo(w,ry0);c.fill()});
    layer(0.3,o=>{let k=Math.floor(-o/40)-2,x=k*40+o;while(x<w+60){const bw=24+hsh(k)*30,bh=(ry0-wy0)*(0.2+hsh(k+7)*0.42);c.fillStyle=dk?'#161d30':'#8aa3bd';c.fillRect(x,ry0-bh,bw,bh);
      for(let wy=ry0-bh+6;wy<ry0-6;wy+=9)for(let wx=x+5;wx<x+bw-5;wx+=8){const on=hsh(wx-o+wy*3.1)>.7;c.fillStyle=dk?(on?'#fcd34d':'#0b1020'):(on?'#e0f2fe':'#6b84a0');c.globalAlpha=dk?(on?.7:.6):.7;c.fillRect(wx,wy,2.6,3.4)}c.globalAlpha=1;x+=bw+6;k++}});
    layer(0.75,o=>{for(let k=Math.floor(-o/170)-1;k*170+o<w+40;k++){const x=k*170+o;if(env==='aire'){c.fillStyle=dk?'#334155':'#64748b';c.fillRect(x,ry0-30,4,30);c.fillStyle='#ef4444';c.fillRect(x-6,ry0-34,16,5)}
      else{c.strokeStyle=dk?'#475569':'#475569';c.lineWidth=2.2;c.beginPath();c.moveTo(x,ry0);c.lineTo(x,ry0-(ry0-wy0)*0.6);c.lineTo(x+14,ry0-(ry0-wy0)*0.6);c.stroke();if(dk){const lg=c.createRadialGradient(x+14,ry0-(ry0-wy0)*0.6,1,x+14,ry0-(ry0-wy0)*0.6+20,46);lg.addColorStop(0,'rgba(253,230,138,.6)');lg.addColorStop(1,'rgba(253,230,138,0)');c.fillStyle=lg;c.beginPath();c.moveTo(x+14,ry0-(ry0-wy0)*0.6);c.lineTo(x-10,ry0);c.lineTo(x+40,ry0);c.fill()}
        else{c.fillStyle='#fde68a';c.fillRect(x+10,ry0-(ry0-wy0)*0.6,8,3)}}}});
  }else if(env==='campo'||env==='riel'){
    layer(0.1,o=>{c.fillStyle=dk?'#0f1d1c':'#9cc7a4';c.beginPath();c.moveTo(0,ry0);for(let x=-40;x<=w+40;x+=10){const X=x-o;c.lineTo(x,ry0-(ry0-wy0)*0.45-Math.sin(X/120)*18-Math.sin(X/37)*6)}c.lineTo(w,ry0);c.fill()});
    layer(0.3,o=>{c.fillStyle=dk?'#122a1c':'#6fae64';c.beginPath();c.moveTo(0,ry0);for(let x=-40;x<=w+40;x+=8){const X=x-o;c.lineTo(x,ry0-(ry0-wy0)*0.22-Math.sin(X/60+2)*10)}c.lineTo(w,ry0);c.fill()});
    layer(0.7,o=>{for(let k=Math.floor(-o/90)-1;k*90+o<w+40;k++){const x=k*90+o+hsh(k)*40,s=.7+hsh(k+1)*.6;c.fillStyle=dk?'#0b1a10':'#2f6b35';c.fillRect(x-1.5,ry0-12*s,3,12*s);c.beginPath();c.arc(x,ry0-18*s,10*s,0,TAU);c.arc(x-6*s,ry0-13*s,7*s,0,TAU);c.arc(x+6*s,ry0-13*s,7*s,0,TAU);c.fill()}});
    if(env==='riel')layer(1,o=>{c.strokeStyle=dk?'#64748b':'#475569';c.lineWidth=1.4;for(let k=Math.floor(-o/140)-1;k*140+o<w+40;k++){const x=k*140+o;c.beginPath();c.moveTo(x,ry1);c.lineTo(x,ry0-34);c.lineTo(x+18,ry0-34);c.stroke()}c.beginPath();for(let x=-20;x<w+20;x+=4)c.lineTo(x,ry0-30+3*Math.cos(((x-o)%140)/140*TAU));c.stroke()});
  }else if(env==='interior'){layer(0.4,o=>{c.fillStyle=dk?'#2a2230':'#e2d4bf';c.fillRect(0,wy0,w,ry0-wy0);for(let k=Math.floor(-o/150)-1;k*150+o<w+40;k++){const x=k*150+o;c.fillStyle=dk?'#3a3044':'#cdbb9f';c.fillRect(x+20,wy0+18,60,(ry0-wy0)*0.45);c.fillStyle=dk?'#4b3f55':'#f8f1e4';c.fillRect(x+24,wy0+22,52,(ry0-wy0)*0.45-8)}c.fillStyle=dk?'#3a3044':'#bfa98a';c.fillRect(0,ry0-8,w,8)})}
  else if(env==='hielo'){layer(0.4,o=>{for(let k=Math.floor(-o/16)-1;k*16+o<w+16;k++){const x=k*16+o;c.fillStyle=hsh(k)>.5?(dk?'#334155':'#cbd5e1'):(dk?'#1e293b':'#e2e8f0');c.beginPath();c.arc(x,ry0-26-hsh(k+3)*6,5,0,TAU);c.fill()}});c.fillStyle=dk?'#0c4a6e':'#e0f2fe';c.fillRect(0,ry0-14,w,14);c.fillStyle=dk?'#0ea5e9':'#0284c7';c.fillRect(0,ry0-14,w,3)}
}
function drawGround(c,w,env,ry0,ry1,yb,dk,scroll,lanes,laneH){
  const o=-(scroll%4000);
  if(env==='espacio'){c.strokeStyle='rgba(165,180,252,.35)';c.setLineDash([3,9]);c.lineDashOffset=scroll%12;for(let l=0;l<lanes;l++){const y=ry0+laneH*(l+0.5);c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}c.setLineDash([]);c.lineDashOffset=0;return}
  if(env==='calle'||env==='aire'){const g=c.createLinearGradient(0,ry0,0,ry1);g.addColorStop(0,dk?'#1a1b20':'#5b616e');g.addColorStop(1,dk?'#111216':'#474c57');c.fillStyle=g;c.fillRect(0,ry0,w,ry1-ry0);
    c.fillStyle='rgba(255,255,255,.04)';for(let k=0;k<120;k++){const x=((hsh(k)*w*2+o)%(w*2)+w*2)%(w*2),y=ry0+hsh(k+7)*(ry1-ry0);c.fillRect(x,y,2,1)}
    c.fillStyle=env==='aire'?'#f8fafc':'#facc15';c.fillRect(0,ry0+2,w,2.5);c.fillRect(0,ry1-4.5,w,2.5);
    c.fillStyle='#f8fafc';c.globalAlpha=.8;for(let l=1;l<lanes;l++){const y=ry0+laneH*l;for(let x=((o%60)+60)%60-60;x<w;x+=60)c.fillRect(x,y-1.5,30,3)}if(lanes===1&&env==='aire'){for(let x=((o%80)+80)%80-80;x<w;x+=80)c.fillRect(x,(ry0+ry1)/2-1.5,40,3)}c.globalAlpha=1;
    if(env==='aire'){for(let x=((o%40)+40)%40-40;x<w;x+=40){c.fillStyle='#fbbf24';c.globalAlpha=.6;c.beginPath();c.arc(x,ry1-1,2.2,0,TAU);c.fill()}c.globalAlpha=1}}
  else if(env==='riel'){c.fillStyle=dk?'#1c1917':'#a8a29e';c.fillRect(0,ry0,w,ry1-ry0);for(let l=0;l<lanes;l++){const yb2=ry0+laneH*(l+1)-6;c.fillStyle=dk?'#3a2f25':'#7c5a3a';for(let x=((o%16)+16)%16-16;x<w;x+=16)c.fillRect(x,yb2-3,7,8);c.fillStyle=dk?'#cbd5e1':'#4b5563';c.fillRect(0,yb2-2,w,2);c.fillRect(0,yb2+3,w,2)}}
  else if(env==='campo'){c.fillStyle=dk?'#14301c':'#7fbf5f';c.fillRect(0,ry0,w,ry1-ry0);c.fillStyle=dk?'rgba(255,255,255,.04)':'rgba(255,255,255,.14)';for(let x=((o%72)+72)%72-72;x<w;x+=72)c.fillRect(x,ry0,36,ry1-ry0);c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=2;for(let l=1;l<lanes;l++){c.beginPath();c.moveTo(0,ry0+laneH*l);c.lineTo(w,ry0+laneH*l);c.stroke()}}
  else if(env==='interior'){c.fillStyle=dk?'#2b2430':'#d9c7a7';c.fillRect(0,ry0,w,ry1-ry0);c.strokeStyle=dk?'#3d3445':'#c4ad88';c.lineWidth=1;for(let x=((o%30)+30)%30-30;x<w+30;x+=30){c.beginPath();c.moveTo(x,ry0);c.lineTo(x-14,ry1);c.stroke()}for(let y=ry0;y<ry1;y+=12){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}}
  else if(env==='hielo'){const g=c.createLinearGradient(0,ry0,0,ry1);g.addColorStop(0,dk?'#0f2a3a':'#e0f2fe');g.addColorStop(1,dk?'#123447':'#f8fdff');c.fillStyle=g;c.fillRect(0,ry0,w,ry1-ry0);c.strokeStyle=dk?'rgba(255,255,255,.12)':'rgba(14,116,144,.18)';c.lineWidth=1;for(let k=0;k<14;k++){const x=((hsh(k+70)*w*2+o)%(w*2)+w*2)%(w*2)-w*0.3,y=ry0+hsh(k+71)*(ry1-ry0);c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+40,y-6,x+90,y+3);c.stroke()}}
  /* banqueta / borde inferior */
  c.fillStyle=env==='calle'||env==='aire'?(dk?'#262a33':'#9ca3af'):env==='campo'?(dk?'#0f2416':'#5f9f4a'):env==='riel'?(dk?'#292524':'#78716c'):env==='hielo'?(dk?'#0c4a6e':'#bae6fd'):(dk?'#211b26':'#c9b48f');c.fillRect(0,ry1,w,yb-ry1);
  if(env==='campo'||env==='calle'){c.strokeStyle=env==='campo'?(dk?'#1f4a2c':'#3f7d3a'):(dk?'#334155':'#6b7280');c.lineWidth=1;for(let x=((o*1.2%14)+14)%14-14;x<w;x+=14){c.beginPath();c.moveTo(x,ry1+2);c.lineTo(x+(env==='campo'?3:0),ry1+(env==='campo'?-3:6));c.stroke()}}
}

/* ---------- escena principal ---------- */
function drawRecta(c,w,h,sc,prog,K,cam){
  const T=sc.T,t=prog==null?0:Math.min(1,prog)*T,mv=sc.movers,dk=dark(),env=sceneEnv(sc),clock=prog==null?0:performance.now()/1000,ev=sceneEvents(sc);
  const wy0=30,wy1=Math.round(h*0.64),gy0=wy1+18,gy1=h-18,gx0=44,gx1=w-12;
  let lo=Infinity,hi=-Infinity,vmax=1e-9,amax=1e-9;
  mv.forEach(m=>{for(let k=0;k<=160;k++){const s=mvAt(m,T*k/160);lo=Math.min(lo,s.x-(m.len||0));hi=Math.max(hi,s.x);vmax=Math.max(vmax,Math.abs(s.v));amax=Math.max(amax,Math.abs(s.a))}});
  (sc.marks||[]).forEach(mk=>{lo=Math.min(lo,mk.x);hi=Math.max(hi,mk.x)});
  if(hi-lo<1e-9){hi+=1;lo-=1}const pad=(hi-lo)*0.1;lo-=pad;hi+=pad;const km=hi-lo>=5000;
  /* cámara */
  const xs=mv.map(m=>mvAt(m,t).x),follow=cam==='follow'&&prog!=null;let S,X,scroll,span=hi-lo,cxw=(lo+hi)/2;
  if(follow){const mn=Math.min(...xs),mx=Math.max(...xs),vv=mv.reduce((a,m)=>a+mvAt(m,t).v,0)/mv.length;span=Math.min(hi-lo,Math.max((hi-lo)*0.3,(mx-mn)*1.5+(hi-lo)*0.08));cxw=clamp((mn+mx)/2+vv/vmax*span*0.12,lo+span/2,hi-span/2);S=w/span;X=x=>w/2+(x-cxw)*S;scroll=cxw*S}
  else{S=(w-56)/(hi-lo);X=x=>28+(x-lo)*S;scroll=0}
  const lanes=sc.lanes||(mv.length>1?2:1),ry1=wy1-26,laneH=lanes>1?40:62,ry0=ry1-laneH*lanes,OS=lanes>1?1.1:1.35;
  /* temblor de cámara en el encuentro */
  let shx=0,shy=0;if(ev.meet&&prog!=null){const age=(t-ev.meet.t)/(0.08*T);if(age>=0&&age<1){shx=Math.sin(t/T*900)*5*(1-age);shy=Math.cos(t/T*700)*3*(1-age)}}
  c.save();c.beginPath();c.rect(0,wy0,w,wy1-wy0);c.clip();c.translate(shx,shy);
  drawBackdrop(c,w,env,wy0-6,ry0,ry1,wy1+6,dk,K,clock,scroll);
  drawGround(c,w,env,ry0,ry1,wy1+6,dk,scroll,lanes,laneH);
  /* regla en el mundo */
  const st=niceStep(span);c.font='10px '+css('--f-mono');c.textAlign='center';const rc=dk?'#cbd5e1':'#1f2937';
  for(let x=Math.floor((follow?cxw-span:lo)/st)*st;x<=(follow?cxw+span:hi);x+=st){const px=X(x);if(px<-20||px>w+20)continue;c.strokeStyle=rc;c.globalAlpha=.8;c.lineWidth=1;c.beginPath();c.moveTo(px,ry1);c.lineTo(px,ry1+5);c.stroke();c.globalAlpha=1;c.fillStyle=rc;c.fillText(km?n(+(x/1000).toFixed(6)):n(+x.toFixed(6)),px,ry1+16)}
  c.textAlign='right';boxT(c,km?'x (km)':'x (m)',w-4,wy1-4,dk,K,null,'10px '+css('--f-mono'),'right');
  /* marcas */
  (sc.marks||[]).forEach((mk,i)=>{const px=X(mk.x);if(px<-60||px>w+60)return;const top=ry0-40-(i%2)*14;c.strokeStyle=dk?'#e2e8f0':'#1f2937';c.lineWidth=2;c.beginPath();c.moveTo(px,ry1);c.lineTo(px,top);c.stroke();
    if(/detiene/.test(mk.l)){c.fillStyle='#dc2626';c.beginPath();for(let k=0;k<8;k++){const a=Math.PI/8+k*Math.PI/4;c.lineTo(px+11*Math.cos(a),top+11*Math.sin(a))}c.fill();c.strokeStyle='#fff';c.lineWidth=1;c.stroke();c.fillStyle='#fff';c.font='800 6.5px '+css('--f-body');c.textAlign='center';c.fillText('ALTO',px,top+2.5)}
    else if(/estaci/.test(mk.l)){c.fillStyle='#2563eb';rrect(c,px-12,top-8,24,14,3);c.fill();c.fillStyle='#fff';c.font='800 9px '+css('--f-body');c.textAlign='center';c.fillText('Ⓜ',px,top+3)}
    else{const wv=Math.sin(clock*5+i)*2.5;c.fillStyle=K.c[(i+2)%5];c.beginPath();c.moveTo(px,top);c.bezierCurveTo(px+8,top-3+wv,px+12,top+6-wv,px+20,top+4+wv);c.lineTo(px+20,top+14+wv);c.bezierCurveTo(px+12,top+16-wv,px+8,top+10+wv,px,top+12);c.fill()}
    boxT(c,mk.l,px,top-14,dk,K,null,'700 11px '+css('--f-body'),'center')});
  /* datos de cada móvil */
  const info=mv.map((m,i)=>{const lane=lanes>1?i%lanes:0,base=ry0+laneH*(lane+1)-(env==='espacio'?laneH/2-8:(lanes>1?7:12)),kind=objKind(m.ico),s=mvAt(m,t);const dir=Math.sign(s.v)||Math.sign(m.v0)||Math.sign((m.segs[0]||[0,1])[1])||1;return{m,i,lane,base,kind,s,dir,col:K.c[MCOL[i%5]]}});
  const drawObj=(o,x,st,alpha,isGhost)=>{const {kind,col,dir}=o,m=o.m;const sx=st.x,brake=st.a*st.v<0&&Math.abs(st.v)>1e-9,acc=st.a*st.v>0||(Math.abs(st.v)<1e-9&&st.a!==0);
    const dist=(sx-m.x0)*S,tilt=isGhost?0:-0.07*clamp(st.a*dir/amax,-1,1),bob=isGhost?0:Math.sin(dist*0.25)*Math.min(1.5,1.5*Math.abs(st.v)/vmax);
    c.save();c.globalAlpha=alpha;c.translate(x,o.base+bob);c.scale(OS,OS);if(dir<0)c.scale(-1,1);
    if(kind.k==='car'){if(m.len){const L=Math.max(40,m.len*S);c.scale(L/88,1);drawCar(c,{v:'truck',col,wheel:dist/7,tilt,brake,night:dk,dk})}else drawCar(c,{v:kind.v,col,wheel:dist/7,tilt,brake,night:dk&&!isGhost,dk})}
    else if(kind.k==='moto'||kind.k==='bike')drawBike(c,{col,moto:kind.k==='moto',wheel:dist/10,phase:dist/9,tilt,dk});
    else if(kind.k==='train')drawTrain(c,{v:kind.v,col,night:dk&&!isGhost,brake,dk});
    else if(kind.k==='rocket'){c.translate(0,-4);drawRocket(c,{col,thrust:acc&&!isGhost?Math.min(1,Math.abs(st.a)/amax+0.3):0,flick:hsh(Math.floor(clock*30))})}
    else if(kind.k==='plane')drawPlane(c,{col,tilt});
    else if(kind.k==='runner')drawRunner(c,{v:kind.v,col,phase:dist/11,run:Math.min(1,0.3+Math.abs(st.v)/vmax)});
    else if(kind.k==='skater')drawSkater(c,{col,phase:dist/30});
    else if(kind.k==='ball'){c.translate(0,-9);drawBall(c,{v:kind.v,r:9,rot:dist/9})}
    else if(kind.k==='arrow'||kind.k==='bullet'){c.translate(0,-10);drawProjectile(c,{k:kind.k})}
    else{c.font='28px serif';c.textAlign='center';c.translate(0,-2+(Math.abs(st.v)>1e-9?-Math.abs(Math.sin(dist*0.2))*5:0));c.scale(-1,1);c.fillText(m.ico,0,0)}
    c.restore();c.globalAlpha=1};
  if(prog!=null){
    /* marcas de frenado */
    info.forEach(o=>{if(!(env==='calle'||env==='aire')||!['car','moto','bike'].includes(o.kind.k))return;c.strokeStyle='#000';c.globalAlpha=dk?.6:.4;c.lineWidth=3;c.beginPath();let on=false;for(let k=0;k<=120;k++){const tk=t*k/120,q=mvAt(o.m,tk),br=q.a*q.v<0&&Math.abs(q.v)>1e-9;const px=X(q.x)-o.dir*14;if(br){on?c.lineTo(px,o.base-1):c.moveTo(px,o.base-1);on=true}else on=false}c.stroke();c.globalAlpha=1});
    /* estela estroboscópica */
    info.forEach(o=>{const NG=8;for(let k=0;k<NG;k++){const tk=T*k/NG;if(tk>t-T/(NG*2.5))break;const q=mvAt(o.m,tk),gx=X(q.x);if(gx<-80||gx>w+80)continue;if(o.kind.k!=='train')drawObj(o,gx,q,0.16+0.1*k/NG,true);c.fillStyle=o.col;c.globalAlpha=.9;c.beginPath();c.arc(gx,ry1+22,2.6,0,TAU);c.fill();c.globalAlpha=1}});
    /* partículas */
    info.forEach(o=>{const {m,kind,col}=o,life=0.12*T,dtE=T/160;for(let j=Math.max(0,Math.floor((t-life)/dtE));j*dtE<=t;j++){const te=j*dtE,age=(t-te)/life;if(age<0||age>1)continue;const q=mvAt(m,te);if(Math.abs(q.v)<1e-9&&Math.abs(q.a)<1e-9)continue;
      const qd=Math.sign(q.v)||o.dir,acc=q.a*q.v>0||(Math.abs(q.v)<1e-9&&q.a!==0),brk=q.a*q.v<0,r1=hsh(j*1.7+o.i),r2=hsh(j*2.3+o.i*7),ex=X(q.x),by=o.base;
      if(kind.k==='rocket'){if(q.a!==0){const px=ex-qd*(30+age*50),py=by-4+(r1-.5)*24*age;puff(c,px,py,4+18*age,age<.25?'#fde68a':age<.5?'#f97316':'#94a3b8',(1-age)*.75)}}
      else if(kind.k==='car'||kind.k==='moto'||kind.k==='train'){if(acc&&kind.k!=='train'){puff(c,ex-qd*(30+age*30),by-6-age*18+(r1-.5)*6,3+10*age,dk?'#cbd5e1':'#6b7280',(1-age)*.5)}
        if(brk){const sx=ex-qd*(kind.k==='train'?20:14)+qd*age*20*r1,sy=by-2-age*(14+r2*16)+age*age*26;c.fillStyle=r2>.5?'#fde047':'#f97316';c.globalAlpha=(1-age);c.beginPath();c.arc(sx,sy,1.8,0,TAU);c.fill();c.globalAlpha=1;
          puff(c,ex-qd*16,by-3-age*10,4+12*age,dk?'#e2e8f0':'#d1d5db',(1-age)*.35)}}
      else if(kind.k==='runner'||kind.k==='skater'||kind.k==='bike'||kind.k==='emoji'){if(Math.abs(q.v)>1e-9&&r1>.4)puff(c,ex-qd*(8+age*24),by-age*10,2+6*age,env==='hielo'?'#e0f2fe':env==='campo'?'#a16207':'#9ca3af',(1-age)*.4)}}});
    /* cinta de movimiento */
    info.forEach(o=>{if(!['ball','arrow','bullet','rocket','emoji'].includes(o.kind.k))return;const N=16,span2=0.1*T;c.lineCap='round';for(let k=1;k<=N;k++){const t1=Math.max(0,t-span2*(k-1)/N),t2=Math.max(0,t-span2*k/N);const a1=mvAt(o.m,t1),a2=mvAt(o.m,t2);c.strokeStyle=o.col;c.globalAlpha=(1-k/N)*.5;c.lineWidth=10*(1-k/N);c.beginPath();c.moveTo(X(a1.x),o.base-9);c.lineTo(X(a2.x),o.base-9);c.stroke()}c.globalAlpha=1});
  }
  /* móviles y vectores */
  info.forEach(o=>{const px=X(o.s.x);if(prog!=null){const hg=c.createRadialGradient(px,o.base-12,2,px,o.base-12,40);hg.addColorStop(0,rgba(o.col,dk?.35:.2));hg.addColorStop(1,rgba(o.col,0));c.fillStyle=hg;c.beginPath();c.arc(px,o.base-12,40,0,TAU);c.fill()}
    drawObj(o,px,o.s,1,false);
    if(o.m.lab){boxT(c,o.m.lab,px-o.dir*26,o.base-OS*(o.kind.k==='car'?38:50),dk,K,o.col,'900 12px '+css('--f-display'),'center')}
    if(prog!=null){const s=o.s,top=o.base-OS*(o.kind.k==='train'?36:o.kind.k==='car'?(o.kind.v==='bus'||o.kind.v==='truck'||o.m.len?44:34):o.kind.k==='runner'||o.kind.k==='skater'?54:o.kind.k==='plane'?46:30);
      if(Math.abs(s.v)>1e-9){const L=12+46*Math.abs(s.v)/vmax,ax=px+Math.sign(s.v)*10;arrowH(c,ax,top,ax+Math.sign(s.v)*L,top,o.col,2.8,dk);c.fillStyle=o.col;c.font='italic 800 13px "Times New Roman",serif';c.textAlign='center';c.fillText('v',ax+Math.sign(s.v)*(L+9),top+4)}
      if(Math.abs(s.a)>1e-9&&lanes===1){const L=10+30*Math.abs(s.a)/amax,ay=o.base+12;arrowH(c,px,ay,px+Math.sign(s.a)*L,ay,K.fl,2.4,dk);c.fillStyle=K.fl;c.font='italic 800 13px "Times New Roman",serif';c.textAlign='center';c.fillText('a',px+Math.sign(s.a)*(L+9),ay+4)}}});
  /* líneas de velocidad al seguir */
  if(follow){const sp=Math.abs(info[0].s.v)/vmax;if(sp>0.25){c.strokeStyle=dk?'#e2e8f0':'#ffffff';c.lineWidth=1.2;for(let k=0;k<14;k++){const y=wy0+8+hsh(k+30)*(ry0-wy0-10),L=40+hsh(k)*80,x=((hsh(k+60)*w*2-scroll*1.6)%(w*1.5)+w*1.5)%(w*1.5)-w*0.25;c.globalAlpha=(sp-0.25)*0.5;c.beginPath();c.moveTo(x,y);c.lineTo(x+L*info[0].dir,y);c.stroke()}c.globalAlpha=1}}
  /* encuentro */
  if(ev.meet&&prog!=null&&t>=ev.meet.t){const age=(t-ev.meet.t)/(0.2*T),mx=X(ev.meet.x),my=(ry0+ry1)/2;
    if(age<0.35){c.fillStyle='#fff';c.globalAlpha=(0.35-age)*0.9;c.fillRect(0,wy0,w,wy1-wy0);c.globalAlpha=1}
    if(age<1){for(let r=0;r<3;r++){c.strokeStyle=r%2?K.acc:K.fl;c.globalAlpha=(1-age)*(1-r*.25);c.lineWidth=3.5-r;c.beginPath();c.arc(mx,my,10+age*(50+r*20),0,TAU);c.stroke()}
      for(let k=0;k<16;k++){const a=k/16*TAU,r=age*(40+hsh(k)*30);c.fillStyle=k%2?K.acc:K.fl;c.globalAlpha=1-age;c.save();c.translate(mx+Math.cos(a)*r,my+Math.sin(a)*r*0.7);c.rotate(age*6+k);c.fillRect(-3,-3,6,6);c.restore()}c.globalAlpha=1}
    const sc2=age<0.25?0.6+1.6*age:1;c.save();c.translate(clamp(mx,70,w-70),ry0-30);c.scale(sc2,sc2);c.fillStyle=K.fl;c.font='900 18px '+css('--f-display');c.textAlign='center';c.lineWidth=5;c.strokeStyle=dk?'#09090b':'#fff';c.strokeText('¡Encuentro!',0,0);c.fillText('¡Encuentro!',0,0);c.restore()}
  /* se detiene */
  if(prog!=null)ev.stops.forEach(sp=>{if(t<sp.t)return;const age=(t-sp.t)/(0.12*T);if(age>1.4)return;const o=info[sp.i],px=X(sp.x);c.globalAlpha=Math.max(0,1-age/1.4);c.fillStyle=K.c[1];c.font='900 15px '+css('--f-display');c.textAlign='center';c.lineWidth=4;c.strokeStyle=dk?'#09090b':'#fff';c.strokeText('v = 0',px,o.base-66-age*8);c.fillText('v = 0',px,o.base-66-age*8);c.globalAlpha=1});
  c.restore();
  /* tablero */
  if(prog!=null){const s0=info[0].s,fr=Math.min(1,Math.abs(s0.v)/vmax);gauge(c,40,wy0+40,26,fr,K,dk,'|v|');
    boxT(c,(mv[0].lab?mv[0].lab+': ':'')+'v = '+fmtV(s0.v)+'   Δx = '+fmtX(s0.x-mv[0].x0,km),78,wy0+20,dk,K);
    const av=s0.a*s0.v,st2=Math.abs(s0.v)<1e-9?(Math.abs(s0.a)>1e-9?['ARRANCA',K.acc,'#0a0a0a']:['EN REPOSO','#71717a','#fff']):av>0?['ACELERA',K.acc,'#0a0a0a']:av<0?['FRENA',K.fl,'#0a0a0a']:['VELOCIDAD CONSTANTE',K.c[1],'#0a0a0a'];chip(c,st2[0],78,wy0+30,st2[1],dk?st2[2]:'#fff');
    pill(c,w-8,wy0+6,tfmt(t),K,'right');if(follow){c.fillStyle=dk?'rgba(9,9,11,.6)':'rgba(255,255,255,.7)';c.font='700 9px '+css('--f-mono');c.textAlign='right';c.fillText('🎥 cámara siguiendo',w-10,wy0+42)}}
  else boxT(c,'Toca "Ver simulación" al terminar',8,wy0+20,dk,K,null,'11px '+css('--f-body'));
  /* minimapa de toda la pista */
  {const mx0=12,mx1=w-12,my=14,MX=x=>mx0+(x-lo)/(hi-lo)*(mx1-mx0);c.fillStyle=dk?'#18181b':'#f4f4f5';rrect(c,mx0-6,my-10,mx1-mx0+12,20,10);c.fill();c.strokeStyle=K.line;c.lineWidth=1;c.stroke();
    c.strokeStyle=K.mut;c.globalAlpha=.6;c.beginPath();c.moveTo(mx0,my);c.lineTo(mx1,my);c.stroke();c.globalAlpha=1;
    (sc.marks||[]).forEach(mk=>{c.fillStyle=K.mut;c.fillRect(MX(mk.x)-1,my-6,2,12)});
    if(follow){const a=MX(cxw-span/2),b=MX(cxw+span/2);c.strokeStyle=K.acc;c.lineWidth=1.5;rrect(c,a,my-8,Math.max(4,b-a),16,6);c.stroke()}
    info.forEach(o=>{const x=MX(o.s.x);if(prog!=null){c.strokeStyle=o.col;c.globalAlpha=.5;c.lineWidth=2;c.beginPath();c.moveTo(MX(o.m.x0),my);c.lineTo(x,my);c.stroke();c.globalAlpha=1}c.fillStyle=o.col;c.beginPath();c.arc(x,my,4.5,0,TAU);c.fill();c.strokeStyle=dk?'#09090b':'#fff';c.lineWidth=1.5;c.stroke()})}
  /* gráfica v–t */
  let vlo=0,vhi=0;mv.forEach(m=>{for(let k=0;k<=80;k++){const v=mvAt(m,T*k/80).v;vlo=Math.min(vlo,v);vhi=Math.max(vhi,v)}});if(vhi-vlo<1e-9)vhi=1;const vp=(vhi-vlo)*0.1;vlo-=vlo<0?vp:0;vhi+=vp;
  const GX=tt=>gx0+(gx1-gx0)*tt/T,GY=v=>gy0+(gy1-gy0)*(vhi-v)/(vhi-vlo);
  c.strokeStyle=K.line;c.lineWidth=1;c.globalAlpha=.3;for(let k=1;k<5;k++){const x=gx0+(gx1-gx0)*k/5;c.beginPath();c.moveTo(x,gy0);c.lineTo(x,gy1);c.stroke()}c.globalAlpha=1;
  c.beginPath();c.moveTo(gx0,gy0);c.lineTo(gx0,gy1);c.moveTo(gx0,GY(0));c.lineTo(gx1,GY(0));c.stroke();
  c.fillStyle=K.mut;c.font='10px '+css('--f-mono');c.textAlign='right';c.fillText('v',gx0-6,gy0+8);c.fillText(n(+vhi.toPrecision(3)),gx0-4,gy0+18);if(vlo<0)c.fillText(n(+vlo.toPrecision(3)),gx0-4,gy1);c.fillText('t',gx1,GY(0)+12);
  (sc.split||[]).forEach(ts=>{c.strokeStyle=K.mut;c.globalAlpha=.4;c.setLineDash([2,4]);c.beginPath();c.moveTo(GX(ts),gy0);c.lineTo(GX(ts),gy1);c.stroke();c.setLineDash([]);c.globalAlpha=1});
  if(prog!=null){mv.forEach((m,i)=>{const col=K.c[MCOL[i%5]],N=Math.max(2,Math.round(160*t/T));
      if(i===0){const ag=c.createLinearGradient(0,gy0,0,gy1);ag.addColorStop(0,col);ag.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=ag;c.globalAlpha=.2;c.beginPath();c.moveTo(GX(0),GY(0));for(let k=0;k<=N;k++){const tt=t*k/N;c.lineTo(GX(tt),GY(mvAt(m,tt).v))}c.lineTo(GX(t),GY(0));c.closePath();c.fill();c.globalAlpha=1}
      c.strokeStyle=col;c.lineWidth=2.6;c.shadowColor=col;c.shadowBlur=dk?4:0;c.beginPath();for(let k=0;k<=N;k++){const tt=t*k/N,y=GY(mvAt(m,tt).v);k?c.lineTo(GX(tt),y):c.moveTo(GX(tt),y)}c.stroke();c.shadowBlur=0;
      const hx=GX(t),hy=GY(mvAt(m,t).v),pu=prog<1?(0.5+0.5*Math.sin(clock*8)):0;c.fillStyle=col;c.globalAlpha=.25;c.beginPath();c.arc(hx,hy,6+4*pu,0,TAU);c.fill();c.globalAlpha=1;c.beginPath();c.arc(hx,hy,3.5,0,TAU);c.fill()});
    if(ev.meet&&t>=ev.meet.t){c.strokeStyle=K.acc;c.globalAlpha=.6;c.setLineDash([3,3]);c.beginPath();c.moveTo(GX(ev.meet.t),gy0);c.lineTo(GX(ev.meet.t),gy1);c.stroke();c.setLineDash([]);c.globalAlpha=1}
    if(prog<1){c.strokeStyle=K.mut;c.globalAlpha=.5;c.setLineDash([3,3]);c.beginPath();c.moveTo(GX(t),gy0);c.lineTo(GX(t),gy1);c.stroke();c.setLineDash([]);c.globalAlpha=1}
    const a0=mvAt(mv[0],t).a;c.fillStyle=K.fl;c.font='600 10px '+css('--f-mono');c.textAlign='right';c.fillText('pendiente = a = '+n(+a0.toPrecision(3))+' m/s²',gx1,gy0+8);
    c.fillStyle=K.mut;c.font='10px '+css('--f-body');c.textAlign='left';c.fillText('área sombreada = Δx',gx0+6,gy1+12)}
  else{c.fillStyle=K.mut;c.font='11px '+css('--f-body');c.textAlign='center';c.fillText('gráfica v–t',(gx0+gx1)/2,(gy0+gy1)/2)}
}
