/* --- fondo animado: lluvia y objetos que caen acelerando (estela estroboscópica) --- */
(function(){
  const cv=document.createElement('canvas');cv.id='fondoCv';cv.setAttribute('aria-hidden','true');document.body.prepend(cv);
  const c=cv.getContext('2d');let W=0,H=0,drops=[],balls=[],spl=[],last=0,tS=0,raf=0;const G=260;
  const rnd=(a,b)=>a+Math.random()*(b-a);
  function size(){const d=Math.min(1.5,window.devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;c.setTransform(d,0,0,d,0,0)}
  function newBall(b,first){b.x=rnd(0.03,0.97)*W;b.y0=rnd(-80,first?H*0.6:-20);b.t0=tS-(first?rnd(0,0.8):0);b.r=rnd(2.5,4.5);b.k=Math.random()<0.5?0:1;return b}
  function init(){size();drops=[];const N=Math.round(Math.min(160,W*H/9000));for(let i=0;i<N;i++)drops.push({x:Math.random()*W,y:Math.random()*H,l:rnd(10,26),v:rnd(380,620)});balls=[];const M=Math.round(Math.min(9,Math.max(4,W/220)));for(let i=0;i<M;i++)balls.push(newBall({},true));spl=[]}
  function draw(dt){const dk=dark(),A=css('--accent'),B=css('--c2'),k=dk?1:0.6;c.clearRect(0,0,W,H);
    const tg=c.createLinearGradient(0,0,0,H);tg.addColorStop(0,dk?'rgba(103,232,249,.06)':'rgba(14,116,144,.05)');tg.addColorStop(.5,'rgba(0,0,0,0)');c.fillStyle=tg;c.fillRect(0,0,W,H);
    c.strokeStyle=dk?'#67e8f9':'#0e7490';c.lineWidth=1.2;c.lineCap='round';
    for(const d of drops){d.y+=d.v*dt;d.x-=d.v*dt*0.05;if(d.y>H){if(Math.random()<0.25)spl.push({x:d.x,t:tS});d.y=rnd(-40,0);d.x=Math.random()*W*1.05}c.globalAlpha=0.16*k;c.beginPath();c.moveTo(d.x,d.y);c.lineTo(d.x+d.l*0.05,d.y-d.l);c.stroke()}
    spl=spl.filter(s=>tS-s.t<0.5);for(const s of spl){const a=(tS-s.t)/0.5;c.globalAlpha=(1-a)*0.25*k;c.beginPath();c.ellipse(s.x,H-3,2+a*12,1+a*3,0,0,6.283);c.stroke()}
    for(const b of balls){const tt=tS-b.t0,y=b.y0+0.5*G*tt*tt,col=b.k?B:A;if(y>H+20){spl.push({x:b.x,t:tS},{x:b.x+6,t:tS});newBall(b,false);continue}
      c.fillStyle=col;for(let j=1;j<=7;j++){const tj=Math.floor(tS/0.16)*0.16-(j-1)*0.16-b.t0;if(tj<0)break;c.globalAlpha=(0.38-0.045*j)*k;c.beginPath();c.arc(b.x,b.y0+0.5*G*tj*tj,b.r*0.85,0,6.283);c.fill()}
      const g2=c.createLinearGradient(0,y-80,0,y);g2.addColorStop(0,'rgba(0,0,0,0)');g2.addColorStop(1,col);c.strokeStyle=g2;c.globalAlpha=0.3*k;c.lineWidth=b.r;c.beginPath();c.moveTo(b.x,Math.max(b.y0,y-Math.min(90,G*tt*0.25)));c.lineTo(b.x,y);c.stroke();c.lineWidth=1.2;c.strokeStyle=dk?'#67e8f9':'#0e7490';
      c.globalAlpha=0.2*k;c.beginPath();c.arc(b.x,y,b.r*3.2,0,6.283);c.fill();c.globalAlpha=0.9*k;c.beginPath();c.arc(b.x,y,b.r,0,6.283);c.fill()}
    c.globalAlpha=1}
  function loop(now){raf=requestAnimationFrame(loop);if(now-last<33)return;const dt=Math.min(0.1,(now-last)/1000);last=now;tS+=dt;draw(dt)}
  init();if(reduceMotion){tS=1.2;draw(0)}else raf=requestAnimationFrame(loop);
  let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{init();if(reduceMotion)draw(0)},200)});
  document.addEventListener('visibilitychange',()=>{if(reduceMotion)return;if(document.hidden)cancelAnimationFrame(raf);else{last=performance.now();raf=requestAnimationFrame(loop)}});
  new MutationObserver(()=>{if(reduceMotion)draw(0)}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
})();
