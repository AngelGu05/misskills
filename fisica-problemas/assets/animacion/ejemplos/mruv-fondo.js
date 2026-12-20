/* --- fondo animado: móviles con MRUV dejando su estela estroboscópica --- */
(function(){
  const cv=document.createElement('canvas');cv.id='fondoCv';cv.setAttribute('aria-hidden','true');document.body.prepend(cv);
  const c=cv.getContext('2d');let W=0,H=0,R=[],last=0,tSim=0,raf=0;
  const rnd=(a,b)=>a+Math.random()*(b-a);
  function size(){const d=Math.min(1.5,window.devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;c.setTransform(d,0,0,d,0,0)}
  function spawn(r,first){const brake=Math.random()<0.4,sc=Math.max(0.6,Math.min(1.4,W/1200));
    r.y=rnd(0.04,0.96)*H;r.t0=tSim-(first?rnd(0,4):0);r.brake=brake;r.r=rnd(2.2,4.2);
    if(brake){r.v0=rnd(140,260)*sc;r.a=-r.v0/rnd(2.6,4.2);r.x0=rnd(-60,W*0.25)}else{r.v0=rnd(0,25)*sc;r.a=rnd(25,70)*sc;r.x0=rnd(-60,W*0.15)}
    r.dir=Math.random()<0.5?1:-1;if(r.dir<0)r.x0=W-r.x0;r.h=[]}
  function pos(r,t){let tt=Math.max(0,t-r.t0);if(r.brake)tt=Math.min(tt,-r.v0/r.a);return r.x0+r.dir*(r.v0*tt+0.5*r.a*tt*tt)}
  function init(){size();const N=Math.round(Math.min(18,Math.max(9,W*H/60000)));R=[];for(let i=0;i<N;i++){const r={};spawn(r,true);R.push(r)}}
  function draw(){const dk=dark(),A=css('--accent'),B=css('--c2'),k=dk?1:0.55;c.clearRect(0,0,W,H);
    for(const r of R){const age=tSim-r.t0,col=r.brake?B:A,x=pos(r,tSim);
      const stopT=r.brake?-r.v0/r.a:Infinity,fade=r.brake?Math.max(0,1-Math.max(0,age-stopT)/1.6):1;
      if((r.dir>0&&x>W+40)||(r.dir<0&&x<-40)||fade<=0){spawn(r,false);continue}
      c.fillStyle=col;c.strokeStyle=col;
      /* estela continua */
      const x0=pos(r,Math.max(r.t0,tSim-1.4));const g=c.createLinearGradient(x0,0,x,0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,col);c.strokeStyle=g;c.globalAlpha=0.22*k*fade;c.lineWidth=r.r*0.9;c.beginPath();c.moveTo(x0,r.y);c.lineTo(x,r.y);c.stroke();
      /* copias a tiempos iguales: la separación muestra si acelera o frena */
      for(let j=1;j<=7;j++){const tj=Math.floor(tSim/0.32)*0.32-(j-1)*0.32;if(tj<r.t0)break;c.globalAlpha=(0.42-0.05*j)*k*fade;c.beginPath();c.arc(pos(r,tj),r.y,r.r*0.85,0,6.283);c.fill()}
      /* punto principal con brillo */
      c.globalAlpha=0.2*k*fade;c.beginPath();c.arc(x,r.y,r.r*3.4,0,6.283);c.fill();c.globalAlpha=0.9*k*fade;c.beginPath();c.arc(x,r.y,r.r,0,6.283);c.fill()}
    c.globalAlpha=1}
  function loop(now){raf=requestAnimationFrame(loop);if(now-last<33)return;const dt=Math.min(0.1,(now-last)/1000);last=now;tSim+=dt;draw()}
  init();
  if(reduceMotion){tSim=3;draw()}else raf=requestAnimationFrame(loop);
  let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{init();if(reduceMotion)draw()},200)});
  document.addEventListener('visibilitychange',()=>{if(reduceMotion)return;if(document.hidden)cancelAnimationFrame(raf);else{last=performance.now();raf=requestAnimationFrame(loop)}});
  new MutationObserver(()=>{if(reduceMotion)draw()}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
})();
