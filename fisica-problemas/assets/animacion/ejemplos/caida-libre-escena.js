const tfmt=t=>'t = '+(t<10?t.toFixed(2):t<1000?t.toFixed(1):Math.round(t))+' s';
const MCOL=[0,1,3,2,4];
function fmtY(y){const a=Math.abs(y);return (a<10?f(y,2):a<100?f(y,1):f(y,0))+' m'}
function fmtV(v){const a=Math.abs(v);return (a>=100?f(v,1):f(v,2))+' m/s'}
function drawScene(cv,sc,prog){const s=cv._sim;if(s&&s.sc===sc&&prog!=null)prog=s.t/sc.T;const {c,w,h}=setupCanvas(cv);const K=sceneCols();c.clearRect(0,0,w,h);c.lineCap='round';c.lineJoin='round';drawVertical(c,w,h,sc,prog,K,camMode(cv,sc))}
/* tiempos importantes: llega al suelo, punto más alto, se cruzan */
function sceneEvents(sc){if(sc._ev)return sc._ev;const T=sc.T,mv=sc.movers,ev={land:[],apex:[],meet:null};
  mv.forEach((m,i)=>{const t0=m.t0||0;if(m.piso!=null){for(let k=1;k<=1200;k++){const tk=T*k/1200;if(tk>t0&&yAt(m,tk).y<=m.piso+1e-6&&yAt(m,tk-T/1200).y>m.piso+1e-6){ev.land.push({i,t:tk});break}}}
    if(m.v0>0){const ta=t0+m.v0/g;if(ta<=T)ev.apex.push({i,t:ta,y:yAt(m,ta).y})}});
  if(mv.length>1){let prev=yAt(mv[0],0).y-yAt(mv[1],0).y;for(let k=1;k<=800;k++){const tk=T*k/800,d=yAt(mv[0],tk).y-yAt(mv[1],tk).y;if(prev*d<=0&&prev!==0){ev.meet={t:tk,y:yAt(mv[0],tk).y};break}prev=d}}
  return sc._ev=ev}
function sceneSlow(sc){const ev=sceneEvents(sc),T=sc.T,keys=[...ev.land.map(e=>e.t),...ev.apex.map(e=>e.t)];if(ev.meet)keys.push(ev.meet.t);
  return t=>{for(const k of keys){const d=Math.abs(t-k)/T;if(d<0.045)return 0.3+0.7*d/0.045}return 1}}
/* persona que suelta o lanza */
function drawThrower(c,x,y,ph,col){c.save();c.translate(x,y);const skin='#c68642';
  c.strokeStyle='#1f2937';c.lineWidth=3.6;c.beginPath();c.moveTo(-3,0);c.lineTo(-1,-12);c.lineTo(1,-22);c.moveTo(4,0);c.lineTo(3,-12);c.lineTo(1,-22);c.stroke();
  c.strokeStyle=col;c.lineWidth=7;c.beginPath();c.moveTo(1,-22);c.lineTo(2,-38);c.stroke();
  const a=-Math.PI/2-0.25+ph*1.2;c.strokeStyle=skin;c.lineWidth=3;c.beginPath();c.moveTo(2,-36);c.lineTo(2+Math.cos(a-0.5)*9,-36+Math.sin(a-0.5)*9);c.lineTo(2+Math.cos(a-0.5)*9+Math.cos(a)*9,-36+Math.sin(a-0.5)*9+Math.sin(a)*9);c.stroke();
  c.beginPath();c.moveTo(2,-36);c.lineTo(-6,-26);c.stroke();c.fillStyle=skin;c.beginPath();c.arc(3,-44,5.5,0,TAU);c.fill();c.fillStyle='#3f2a14';c.beginPath();c.arc(3,-46,5.8,Math.PI,0);c.fill();c.restore()}
function drawVertical(c,w,h,sc,prog,K,cam){
  const T=sc.T,t=prog==null?0:Math.min(1,prog)*T,mv=sc.movers,dk=dark(),clock=prog==null?0:performance.now()/1000,ev=sceneEvents(sc);
  const sw=Math.max(190,Math.round(w*0.56)),top=8,bot=h-8;
  let lo=sc.sinPiso?Infinity:0,hi=-Infinity,vmax=1e-9;
  mv.forEach(m=>{for(let k=0;k<=160;k++){const s=yAt(m,T*k/160);lo=Math.min(lo,s.y);hi=Math.max(hi,s.y);vmax=Math.max(vmax,Math.abs(s.v))}});
  if(sc.H!=null)hi=Math.max(hi,sc.H);(sc.marks||[]).forEach(mk=>{lo=Math.min(lo,mk.y);hi=Math.max(hi,mk.y)});
  if((sc.marks||[]).some(mk=>/suelta/.test(mk.l)))hi=Math.max(hi,mv[0].y0+mv[0].v0*T+(hi-lo)*0.2);
  if(hi-lo<1e-9){hi+=1;lo-=1}const pad=(hi-lo)*0.12;hi+=pad;if(sc.sinPiso)lo-=pad;else lo-=(hi-lo)*0.04;
  /* cámara vertical */
  const ys=mv.map(m=>yAt(m,t).y),follow=cam==='follow'&&prog!=null&&(hi-lo)>6;let span=hi-lo,cy=(lo+hi)/2;
  if(follow){const mn=Math.min(...ys),mx=Math.max(...ys),vv=yAt(mv[0],t).v;span=Math.min(hi-lo,Math.max((hi-lo)*0.42,(mx-mn)*1.5+(hi-lo)*0.1));cy=clamp((mn+mx)/2+vv/vmax*span*0.12,lo+span/2,hi-span/2)}
  const vy0=top+44,vy1=bot-6,PS=(vy1-vy0)/span,PY=y=>(vy0+vy1)/2-(y-cy)*PS,scroll=cy*PS;
  let shx=0,shy=0;if(prog!=null)ev.land.forEach(e=>{const age=(t-e.t)/(0.07*T);if(age>=0&&age<1){shx+=Math.sin(t/T*1100)*4*(1-age);shy+=Math.cos(t/T*900)*5*(1-age)}});
  c.save();c.beginPath();c.rect(0,0,sw,h);c.clip();c.translate(shx,shy);
  const sky=c.createLinearGradient(0,0,0,h);if(dk){sky.addColorStop(0,'#02030a');sky.addColorStop(1,'#111a2e')}else{sky.addColorStop(0,'#5fb3ec');sky.addColorStop(1,'#dff1fb')}c.fillStyle=sky;c.fillRect(-10,-10,sw+20,h+20);
  if(dk){for(let k=0;k<80;k++){const y=((hsh(k+50)*h*1.6+scroll*0.15)%(h*1.6)+h*1.6)%(h*1.6)-h*0.3;c.fillStyle='#fff';c.globalAlpha=.2+.6*Math.abs(Math.sin(clock*1.3+k));c.fillRect(hsh(k)*sw,y,k%8?1.1:1.8,k%8?1.1:1.8)}c.globalAlpha=1}
  {const mx=sw*0.7,yy=clamp(PY(hi)+40,60,h*0.4);if(dk){c.fillStyle='#e2e8f0';c.beginPath();c.arc(mx,yy,10,0,TAU);c.fill();c.fillStyle='#070b17';c.beginPath();c.arc(mx+4,yy-3,9,0,TAU);c.fill()}else{const sg=c.createRadialGradient(mx,yy,2,mx,yy,34);sg.addColorStop(0,'#fff7d6');sg.addColorStop(.35,'#fde68a');sg.addColorStop(1,'rgba(253,230,138,0)');c.fillStyle=sg;c.beginPath();c.arc(mx,yy,34,0,TAU);c.fill()}}
  for(let L=0;L<2;L++){c.fillStyle=dk?`rgba(148,163,184,${L?.16:.08})`:`rgba(255,255,255,${L?.95:.6})`;for(let k=0;k<5;k++){const f2=L?0.7:0.3,x=((hsh(k+5+L*9)*sw*1.3+clock*(5+k*3))%(sw+120))-60,y=((hsh(k+11+L*9)*h*1.8+scroll*f2)%(h*1.8)+h*1.8)%(h*1.8)-h*0.4,s=(L?.9:.6)+hsh(k+3)*.6;
    c.beginPath();c.ellipse(x,y,24*s,7*s,0,0,TAU);c.ellipse(x+13*s,y-5*s,14*s,9*s,0,0,TAU);c.ellipse(x-13*s,y-2*s,12*s,7*s,0,0,TAU);c.fill()}}
  const gy=PY(0);
  if(!sc.sinPiso&&gy<h+40){
    c.fillStyle=dk?'#121a2c':'#9fb6cc';let x=0,k=0;while(x<sw){const bw2=16+hsh(k)*22,bh=(22+hsh(k+3)*60);c.fillRect(x,gy-bh,bw2,bh);if(dk){c.fillStyle='#fcd34d';for(let wy=gy-bh+5;wy<gy-5;wy+=8)for(let wx=x+4;wx<x+bw2-4;wx+=6)if(hsh(wx*1.3+wy)>.72){c.globalAlpha=.55;c.fillRect(wx,wy,2,3)}c.globalAlpha=1;c.fillStyle='#121a2c'}x+=bw2+3;k++}
    c.fillStyle=dk?'#13251a':'#7fb865';c.fillRect(-10,gy,sw+20,h-gy+20);c.fillStyle=dk?'#1c3a26':'#5f9f4a';c.fillRect(-10,gy,sw+20,4);
    c.fillStyle=dk?'#1f2937':'#9ca3af';c.fillRect(-10,gy+10,sw+20,6);
    c.strokeStyle=dk?'#1f4a2c':'#3f7d3a';c.lineWidth=1;for(let k2=0;k2<60;k2++){const gx=hsh(k2+80)*sw;c.beginPath();c.moveTo(gx,gy);c.lineTo(gx+2,gy-5);c.stroke()}}
  /* edificio en coordenadas del mundo (pisos de 3 m) */
  const m0=mv[0],bw=Math.min(78,sw*0.26),bx=46;let roof=null;const x0g=()=>bx+bw+40-40;const globo=(sc.marks||[]).some(mk=>/suelta/.test(mk.l));const yb=sc.sinPiso||globo?null:(sc.base!=null?sc.base:(m0.y0>0?m0.y0:null));
  if(yb){roof=PY(yb);const g2=c.createLinearGradient(bx,0,bx+bw,0);g2.addColorStop(0,dk?'#2c3446':'#d4dde8');g2.addColorStop(1,dk?'#181d29':'#8fa1b5');c.fillStyle=g2;c.fillRect(bx,roof,bw,gy-roof);c.strokeStyle=dk?'#3a4256':'#64748b';c.lineWidth=1;c.strokeRect(bx,roof,bw,gy-roof);
    const fl=3*PS;if(fl>6){for(let f3=0;f3*3<yb-0.5;f3++){const fy=PY(yb-f3*3-1.5);if(fy<-20||fy>h+20)continue;c.fillStyle=dk?'#3a4256':'#94a3b8';c.fillRect(bx,PY(yb-f3*3),bw,1);for(let wx=bx+7;wx<bx+bw-10;wx+=14){const on=hsh(wx+f3*7.7)>.45;c.fillStyle=dk?(on?'#fde68a':'#0f1420'):(on?'#e0f2fe':'#64748b');c.globalAlpha=dk&&on?.8:.9;const wh=Math.min(fl*0.5,14);c.fillRect(wx,fy-wh/2,8,wh)}c.globalAlpha=1}}
    else{for(let yy=roof+6;yy<gy-6;yy+=9)for(let wx=bx+6;wx<bx+bw-8;wx+=10){c.fillStyle=dk?(hsh(wx+yy)>.5?'#fde68a':'#0f1420'):'#e0f2fe';c.globalAlpha=.7;c.fillRect(wx,yy,6,5)}c.globalAlpha=1}
    c.strokeStyle=dk?'#94a3b8':'#334155';c.lineWidth=1.5;c.beginPath();c.moveTo(bx-3,roof);c.lineTo(bx+bw+16,roof);c.moveTo(bx+bw+16,roof);c.lineTo(bx+bw+16,roof-10);c.lineTo(bx-3,roof-10);for(let xx=bx;xx<bx+bw+16;xx+=5){c.moveTo(xx,roof);c.lineTo(xx,roof-10)}c.stroke();
    c.fillStyle=dk?'#2c3446':'#94a3b8';c.fillRect(bx+bw,roof,16,4)}
  if(globo){const yg=m0.y0+m0.v0*t,bxp=x0g(),by=PY(yg);c.strokeStyle=dk?'#94a3b8':'#57534e';c.lineWidth=1;c.beginPath();c.moveTo(bxp-9,by-4);c.lineTo(bxp-16,by-34);c.moveTo(bxp+9,by-4);c.lineTo(bxp+16,by-34);c.stroke();
    c.fillStyle='#92400e';rrect(c,bxp-10,by-6,20,12,3);c.fill();const bg2=c.createRadialGradient(bxp-10,by-70,4,bxp,by-58,34);bg2.addColorStop(0,'#fca5a5');bg2.addColorStop(.6,'#ef4444');bg2.addColorStop(1,'#991b1b');c.fillStyle=bg2;c.beginPath();c.moveTo(bxp-16,by-34);c.bezierCurveTo(bxp-40,by-50,bxp-34,by-92,bxp,by-92);c.bezierCurveTo(bxp+34,by-92,bxp+40,by-50,bxp+16,by-34);c.closePath();c.fill();
    c.strokeStyle='#fde68a';c.lineWidth=2;c.beginPath();c.moveTo(bxp,by-92);c.quadraticCurveTo(bxp-14,by-60,bxp-8,by-34);c.moveTo(bxp,by-92);c.quadraticCurveTo(bxp+14,by-60,bxp+8,by-34);c.stroke();
    if(t>0){c.fillStyle=K.c[1];c.globalAlpha=.6;for(let k=1;k<=8;k++){const tk=T*k/8;if(tk>t)break;c.beginPath();c.arc(bxp+26,PY(m0.y0+m0.v0*tk),2.4,0,TAU);c.fill()}c.globalAlpha=1}}
  /* regla del mundo */
  const st=niceStep(span);c.font='10px '+css('--f-mono');c.textAlign='right';c.fillStyle=dk?'rgba(9,9,11,.6)':'rgba(255,255,255,.75)';c.fillRect(-10,-10,46,h+20);const rc=dk?'#cbd5e1':'#1f2937';
  for(let y=Math.floor((cy-span)/st)*st;y<=cy+span;y+=st){const py=PY(y);if(py<-10||py>h+10)continue;c.strokeStyle=rc;c.lineWidth=1;c.beginPath();c.moveTo(29,py);c.lineTo(36,py);c.stroke();c.fillStyle=rc;c.fillText(n(+y.toFixed(6)),27,py+3)}
  (sc.marks||[]).forEach(mk=>{const py=PY(mk.y);if(py<-10||py>h+10)return;c.strokeStyle=dk?'#e2e8f0':'#0f172a';c.globalAlpha=.55;c.setLineDash([5,5]);c.lineWidth=1.2;c.beginPath();c.moveTo(38,py);c.lineTo(sw-4,py);c.stroke();c.setLineDash([]);c.globalAlpha=1;boxT(c,mk.l,sw-30,py-5,dk,K,null,'700 11px '+css('--f-body'),'right')});
  /* objetos */
  const n0=mv.length,x0=roof!=null?bx+bw+34:bx+bw+40;
  const info=mv.map((m,i)=>{const px=x0+(n0>1?i*Math.min(78,(sw-x0-70)/(n0-1||1)):0);return{m,i,px,s:yAt(m,t),col:K.c[MCOL[i%5]],kind:objKind(m.ico),land:ev.land.find(e=>e.i===i)}});
  /* quien suelta o lanza: en la azotea o en el suelo */
  info.forEach(o=>{const m=o.m,t0=m.t0||0;if(sc.sinPiso)return;let fy=null;if(roof!=null&&yb!=null&&Math.abs(m.y0-yb)<1e-6)fy=roof;else if(Math.abs(m.y0)<1e-6&&m.v0>0)fy=gy;
    else if(m.y0>0&&o.i>0){fy=PY(m.y0);const tx=o.px-24;c.strokeStyle=dk?'#94a3b8':'#475569';c.lineWidth=2;c.beginPath();c.moveTo(tx-8,gy);c.lineTo(tx-8,fy);c.moveTo(tx+8,gy);c.lineTo(tx+8,fy);const stp=Math.max(10,Math.min(26,(gy-fy)/8));for(let yy=fy;yy<gy-stp;yy+=stp){c.moveTo(tx-8,yy);c.lineTo(tx+8,yy+stp);c.moveTo(tx+8,yy);c.lineTo(tx-8,yy+stp)}c.stroke();c.fillStyle=dk?'#64748b':'#334155';c.fillRect(tx-14,fy-1,30,4)}
    if(fy==null)return;
    const ph=prog==null||t<t0?0:clamp((t-t0)/(0.05*T),0,1);drawThrower(c,o.px-24,fy,ph,o.col)});
  const drawObj=(o,y,rot,alpha,sx,sy)=>{c.save();c.globalAlpha=alpha;c.translate(o.px,y);c.scale(sx||1,sy||1);const k=o.kind;
    if(k.k==='ball'){drawBall(c,{v:k.v,r:11,rot})}else if(k.k==='rocket'){c.rotate(-Math.PI/2);drawRocket(c,{col:o.col,thrust:0})}else{c.rotate(rot*0.35);c.font='26px serif';c.textAlign='center';c.textBaseline='middle';c.fillText(o.m.ico,0,1)}c.restore();c.globalAlpha=1;c.textBaseline='alphabetic'};
  if(prog!=null){
    info.forEach(o=>{const t0=o.m.t0||0;for(let k=0;k<=12;k++){const tk=T*k/12;if(tk>t+1e-9)break;if(tk<t0)continue;const q=yAt(o.m,tk),py=PY(q.y);c.fillStyle=o.col;c.globalAlpha=.85;c.beginPath();c.arc(o.px-26,py,2.8,0,TAU);c.fill();c.globalAlpha=1;if(tk<t-T/30)drawObj(o,py,(o.m.y0-q.y)*0.4,0.16,1,1)}});
    info.forEach(o=>{const t0=o.m.t0||0;if(t<t0)return;if(o.land&&t>=o.land.t+0.02*T)return;const N=18,sp=0.09*T;for(let k=1;k<=N;k++){const t1=Math.max(t0,t-sp*(k-1)/N),t2=Math.max(t0,t-sp*k/N);c.strokeStyle=o.col;c.globalAlpha=(1-k/N)*.3;c.lineWidth=9*(1-k/N);c.beginPath();c.moveTo(o.px,PY(yAt(o.m,t1).y));c.lineTo(o.px,PY(yAt(o.m,t2).y));c.stroke()}c.globalAlpha=1});
    info.forEach(o=>{const s=o.s,sp=Math.abs(s.v)/vmax;if(sp<0.15||(o.land&&t>=o.land.t))return;const py=PY(s.y);c.strokeStyle=dk?'#e2e8f0':'#ffffff';c.lineWidth=1.3;for(let k=0;k<6;k++){const lx=o.px-16+k*6.4,L=(12+hsh(k+o.i*3)*22)*sp,ly=py+Math.sign(s.v)*(16+(k%3)*5);c.globalAlpha=.25+.55*sp;c.beginPath();c.moveTo(lx,ly);c.lineTo(lx,ly+Math.sign(s.v)*L);c.stroke()}c.globalAlpha=1});
  }
  info.forEach(o=>{const s=o.s,py=PY(s.y),land=o.land&&t>=o.land.t,la=land?(t-o.land.t)/(0.1*T):9;let sx=1,sy=1;if(land&&la<1){const q=Math.sin(la*Math.PI)*(1-la);sx=1+0.5*q;sy=1-0.42*q}
    if(!sc.sinPiso&&gy<h+20){c.fillStyle='#000';c.globalAlpha=.3*(1-Math.min(1,(gy-py)/160));c.beginPath();c.ellipse(o.px,gy+2,13*(1-Math.min(.6,(gy-py)/300)),3,0,0,TAU);c.fill();c.globalAlpha=1}
    if(prog!=null){const hg=c.createRadialGradient(o.px,py,2,o.px,py,34);hg.addColorStop(0,rgba(o.col,dk?.4:.22));hg.addColorStop(1,rgba(o.col,0));c.fillStyle=hg;c.beginPath();c.arc(o.px,py,34,0,TAU);c.fill()}
    drawObj(o,land?gy-11*sy:py,prog==null?0:(o.m.y0-s.y)*0.4,1,sx,sy);
    if(o.m.lab)boxT(c,o.m.lab,o.px-34,py-18,dk,K,o.col,'900 12px '+css('--f-display'));
    if(land&&prog!=null&&la<2){const wet=/💧/.test(o.m.ico),a=Math.min(1,la/2);for(let k=0;k<22;k++){const ang=Math.PI+(k+0.5)/22*Math.PI,v=(30+hsh(k+o.i)*40)*a;c.fillStyle=wet?'#38bdf8':(k%3?(dk?'#a8a29e':'#a16207'):'#78716c');c.globalAlpha=(1-a);c.beginPath();c.arc(o.px+Math.cos(ang)*v,gy-4+Math.sin(ang)*v*0.8+a*a*30,wet?2.6:1.8+hsh(k)*2.4,0,TAU);c.fill()}
      for(let k=0;k<3;k++)puff(c,o.px+(k-1)*16*a,gy-8-a*14,10+26*a,dk?'#d6d3d1':'#a8a29e',(1-a)*.35);
      c.strokeStyle=wet?'#38bdf8':K.fl;c.lineWidth=2.5;c.globalAlpha=(1-a);c.beginPath();c.ellipse(o.px,gy+1,10+a*60,2+a*8,0,0,TAU);c.stroke();c.globalAlpha=1;
      if(!wet){c.strokeStyle=dk?'#0b0f0c':'#3f3f46';c.lineWidth=1.2;c.globalAlpha=Math.min(1,la*3)*.7;for(let k=0;k<5;k++){const an=(k-2)*0.45;c.beginPath();c.moveTo(o.px,gy+3);c.lineTo(o.px+Math.sin(an)*20,gy+3+Math.cos(an)*6);c.stroke()}c.globalAlpha=1}
      if(la<1.4){const sz=la<0.2?0.5+2.5*la:1;c.save();c.translate(o.px+34,gy-40);c.scale(sz,sz);c.rotate(-0.12);c.fillStyle=wet?'#0ea5e9':'#facc15';c.beginPath();for(let k=0;k<16;k++){const r=k%2?14:26,an=k/16*TAU;c.lineTo(Math.cos(an)*r*1.3,Math.sin(an)*r)}c.fill();c.fillStyle=wet?'#fff':'#b91c1c';c.font='900 13px '+css('--f-display');c.textAlign='center';c.fillText(wet?'¡PLASH!':'¡PUM!',0,5);c.restore()}}
    if(prog!=null&&!land&&t>=(o.m.t0||0)){if(Math.abs(s.v)>1e-9){const L=12+50*Math.abs(s.v)/vmax,ax=o.px+24;arrowH(c,ax,py,ax,py-Math.sign(s.v)*L,o.col,2.8,dk);c.fillStyle=o.col;c.font='italic 800 14px "Times New Roman",serif';c.textAlign='left';c.fillText('v',ax+6,py-Math.sign(s.v)*L*0.6+4)}
      const gx=o.px+44;arrowH(c,gx,py-10,gx,py+18,K.fl,2.4,dk);c.fillStyle=K.fl;c.font='italic 800 14px "Times New Roman",serif';c.textAlign='left';c.fillText('g',gx+6,py+16)}
    if(prog!=null){c.fillStyle=o.col;c.beginPath();c.moveTo(36,py);c.lineTo(44,py-6);c.lineTo(44,py+6);c.fill()}});
  if(prog!=null)ev.apex.forEach(e=>{if(t<e.t)return;const o=info[e.i],age=(t-e.t)/(0.15*T),ay=PY(e.y),fw=/🎆/.test(o.m.ico);
    if(fw&&age<1.6){const a=Math.min(1,age/1.6);for(let k=0;k<48;k++){const an=k/48*TAU,r=a*(60+hsh(k)*30),cl=K.c[k%5];c.globalAlpha=(1-a);c.strokeStyle=cl;c.lineWidth=1.6;c.beginPath();c.moveTo(o.px+Math.cos(an)*r*0.7,ay+Math.sin(an)*r*0.7+a*a*20);c.lineTo(o.px+Math.cos(an)*r,ay+Math.sin(an)*r+a*a*26);c.stroke();c.fillStyle=cl;c.beginPath();c.arc(o.px+Math.cos(an)*r,ay+Math.sin(an)*r+a*a*26,2,0,TAU);c.fill()}
      const fg=c.createRadialGradient(o.px,ay,2,o.px,ay,80);fg.addColorStop(0,`rgba(255,255,255,${(1-a)*.5})`);fg.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=fg;c.globalAlpha=1;c.beginPath();c.arc(o.px,ay,80,0,TAU);c.fill()}
    if(age<1){c.strokeStyle=K.acc;c.globalAlpha=1-age;c.lineWidth=2.5;c.beginPath();c.arc(o.px,ay,10+age*34,0,TAU);c.stroke();c.globalAlpha=1}
    c.globalAlpha=Math.min(1,0.6+Math.max(0,1-age));boxT(c,'v = 0: punto más alto',Math.max(40,o.px-70),ay-28,dk,K,dk?K.acc:K.ink,'800 11px '+css('--f-mono'));c.globalAlpha=1});
  if(ev.meet&&prog!=null&&t>=ev.meet.t){const age=(t-ev.meet.t)/(0.15*T),ye=PY(ev.meet.y),xm=(info[0].px+info[1].px)/2;
    if(age<0.3){c.fillStyle='#fff';c.globalAlpha=(0.3-age)*0.9;c.fillRect(-10,-10,sw+20,h+20);c.globalAlpha=1}
    if(age<1){for(let r=0;r<3;r++){c.strokeStyle=r%2?K.acc:K.fl;c.globalAlpha=(1-age)*(1-r*.25);c.lineWidth=3-r*.7;c.beginPath();c.ellipse(xm,ye,20+age*(46+r*16),8+age*(16+r*6),0,0,TAU);c.stroke()}c.globalAlpha=1}
    c.strokeStyle=K.acc;c.setLineDash([3,4]);c.globalAlpha=.7;c.beginPath();c.moveTo(38,ye);c.lineTo(sw-4,ye);c.stroke();c.setLineDash([]);c.globalAlpha=1;
    const sz=age<0.25?0.6+1.6*age:1;c.save();c.translate(clamp(xm,70,sw-70),ye+32);c.scale(sz,sz);c.fillStyle=K.fl;c.font='900 17px '+css('--f-display');c.textAlign='center';c.lineWidth=5;c.strokeStyle=dk?'#09090b':'#fff';c.strokeText('¡Se cruzan!',0,0);c.fillText('¡Se cruzan!',0,0);c.restore()}
  c.restore();
  /* altímetro con toda la altura */
  {const ax=sw-14,a0=vy0+4,a1=vy1-6,AY=y=>a1-(y-lo)/(hi-lo)*(a1-a0);c.fillStyle=dk?'rgba(9,9,11,.78)':'rgba(255,255,255,.88)';rrect(c,ax-8,a0-8,16,a1-a0+16,8);c.fill();c.strokeStyle=K.line;c.lineWidth=1;c.stroke();
    if(!sc.sinPiso){c.fillStyle=dk?'#1c3a26':'#5f9f4a';c.fillRect(ax-6,AY(0),12,3)}
    if(follow){c.strokeStyle=K.acc;c.lineWidth=1.5;rrect(c,ax-6,AY(cy+span/2),12,Math.max(4,AY(cy-span/2)-AY(cy+span/2)),5);c.stroke()}
    info.forEach(o=>{c.fillStyle=o.col;c.beginPath();c.arc(ax,AY(o.s.y),4,0,TAU);c.fill();c.strokeStyle=dk?'#09090b':'#fff';c.lineWidth=1.3;c.stroke()})}
  if(prog!=null){const s0=info[0].s;gauge(c,sw-58,top+30,20,Math.min(1,Math.abs(s0.v)/vmax),K,dk,'|v|');
    boxT(c,(mv[0].lab?mv[0].lab+': ':'')+'y = '+fmtY(s0.y)+'  v = '+fmtV(s0.v),40,top+16,dk,K);
    const land0=info[0].land&&t>=info[0].land.t,st2=land0?['EN EL SUELO','#71717a','#fff']:t<(mv[0].t0||0)?['ESPERA','#71717a','#fff']:Math.abs(s0.v)<1e-6?['v = 0',K.acc,'#0a0a0a']:s0.v>0?['SUBE Y FRENA',K.c[1],'#0a0a0a']:['BAJA Y ACELERA',K.fl,'#0a0a0a'];chip(c,st2[0],40,top+24,st2[1],dk?st2[2]:'#fff')}
  else boxT(c,'Toca "Ver simulación" al terminar',40,top+16,dk,K,null,'11px '+css('--f-body'));
  const gx0=sw+34,gx1=w-10,gy0=top+44,gy1=bot-14;if(gx1-gx0<60)return;
  if(prog!=null)pill(c,w-8,top,tfmt(t),K,'right');
  let vlo=0,vhi=0;mv.forEach(m=>{for(let k=0;k<=80;k++){const v=yAt(m,T*k/80).v;vlo=Math.min(vlo,v);vhi=Math.max(vhi,v)}});if(vhi-vlo<1e-9)vlo=-1;const vp=(vhi-vlo)*0.08;vlo-=vp;vhi+=vhi>0?vp:vp*0.5;
  const GX=tt=>gx0+(gx1-gx0)*tt/T,GY=v=>gy0+(gy1-gy0)*(vhi-v)/(vhi-vlo);
  c.strokeStyle=K.line;c.lineWidth=1;c.globalAlpha=.35;for(let k=1;k<5;k++){const x=gx0+(gx1-gx0)*k/5;c.beginPath();c.moveTo(x,gy0);c.lineTo(x,gy1);c.stroke()}c.globalAlpha=1;
  c.beginPath();c.moveTo(gx0,gy0);c.lineTo(gx0,gy1);c.moveTo(gx0,GY(0));c.lineTo(gx1,GY(0));c.stroke();
  c.fillStyle=K.mut;c.font='10px '+css('--f-mono');c.textAlign='left';c.fillText('v (m/s)',gx0+4,gy0-8);c.textAlign='right';if(vhi>0.5&&GY(0)-gy0>16)c.fillText(n(+vhi.toPrecision(3)),gx0-4,gy0+8);c.fillText(n(+vlo.toPrecision(3)),gx0-4,gy1);if(gy1-GY(0)>14)c.fillText('0',gx0-4,GY(0)+3);c.fillText('t',gx1,GY(0)-4);
  if(prog!=null){mv.forEach((m,i)=>{const col=K.c[MCOL[i%5]],N=Math.max(2,Math.round(160*t/T)),t0=m.t0||0;if(t<=t0)return;
      if(i===0){const ag=c.createLinearGradient(0,GY(0),0,gy1);ag.addColorStop(0,col);ag.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=ag;c.globalAlpha=.13;c.beginPath();c.moveTo(GX(t0),GY(0));for(let k=0;k<=N;k++){const tt=t0+(t-t0)*k/N;c.lineTo(GX(tt),GY(yAt(m,tt).v))}c.lineTo(GX(t),GY(0));c.closePath();c.fill();c.globalAlpha=1}
      c.strokeStyle=col;c.lineWidth=2.6;c.shadowColor=col;c.shadowBlur=dk?4:0;c.beginPath();for(let k=0;k<=N;k++){const tt=t0+(t-t0)*k/N,y=GY(yAt(m,tt).v);k?c.lineTo(GX(tt),y):c.moveTo(GX(tt),y)}c.stroke();c.shadowBlur=0;
      const hx=GX(t),hy=GY(yAt(m,t).v),pu=prog<1?(0.5+0.5*Math.sin(clock*8)):0;c.fillStyle=col;c.globalAlpha=.25;c.beginPath();c.arc(hx,hy,6+4*pu,0,TAU);c.fill();c.globalAlpha=1;c.beginPath();c.arc(hx,hy,3.5,0,TAU);c.fill()});
    ev.apex.forEach(e=>{if(t>=e.t){c.fillStyle=K.acc;c.beginPath();c.arc(GX(e.t),GY(0),4,0,TAU);c.fill();c.fillStyle=K.mut;c.font='9px '+css('--f-mono');c.textAlign='center';c.fillText('v = 0',GX(e.t),GY(0)-8)}});
    if(prog<1){c.strokeStyle=K.mut;c.globalAlpha=.5;c.setLineDash([3,3]);c.beginPath();c.moveTo(GX(t),gy0);c.lineTo(GX(t),gy1);c.stroke();c.setLineDash([]);c.globalAlpha=1}
    c.fillStyle=K.fl;c.font='600 10px '+css('--f-mono');c.textAlign='left';c.fillText('pendiente = −g = −9.8 m/s²',gx0+6,gy1+12)}
  else{c.fillStyle=K.mut;c.font='11px '+css('--f-body');c.textAlign='center';c.fillText('gráfica v–t',(gx0+gx1)/2,(gy0+gy1)/2)}
}
