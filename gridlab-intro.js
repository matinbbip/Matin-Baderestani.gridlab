/* GridLab cinematic intro — procedural 2D speed sequence, no video or 3D assets. */
(function () {
  'use strict';
  const KEY = 'gridlab-intro-seen-v3';
  const DURATION = 6000;
  try { if (sessionStorage.getItem(KEY) === '1') return; } catch (_) {}
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    try { sessionStorage.setItem(KEY, '1'); } catch (_) {}
    return;
  }
  const style = document.createElement('link');
  style.rel = 'stylesheet'; style.href = 'gridlab-intro.css'; document.head.appendChild(style);
  const root = document.createElement('section');
  root.id = 'gridlab-intro'; root.setAttribute('aria-label', 'GridLab introduction');
  root.innerHTML = `
    <div class="gli-scene"><canvas class="gli-canvas" aria-hidden="true"></canvas><div class="gli-blackout" aria-hidden="true"></div></div>
    <div class="gli-brand" aria-label="GridLab">
      <div class="gli-mark" aria-hidden="true"><svg viewBox="0 0 64 64"><path d="M48 12H27C15 12 8 20 8 32s8 20 20 20h20V31H29v9h9v3h-9c-7 0-11-4-11-11s4-11 11-11h19z"/><path d="M32 27h22v8H32z"/></svg></div>
      <div class="gli-wordmark"><div class="gli-name">GRID<span>LAB</span></div><div class="gli-sub">MATIN BADERSTANI · F1 RACE ANALYSIS</div></div>
    </div>
    <button class="gli-skip" type="button" aria-label="Skip intro">SKIP <span>↗</span></button>`;
  document.body.appendChild(root);
  document.documentElement.classList.add('gli-lock');

  const canvas = root.querySelector('canvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  const startedAt = performance.now();
  let raf = 0, disposed = false, w = 0, h = 0, dpr = 1;
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.6);
    w = window.innerWidth; h = window.innerHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  function finish() {
    if (disposed) return;
    disposed = true; cancelAnimationFrame(raf);
    try { sessionStorage.setItem(KEY, '1'); } catch (_) {}
    root.classList.add('gli-exit');
    setTimeout(() => { root.remove(); document.documentElement.classList.remove('gli-lock'); }, 850);
  }
  root.querySelector('.gli-skip').addEventListener('click', finish);
  const clamp = (v,a,b)=>Math.max(a,Math.min(b,v));
  const smooth = t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
  const cars = [
    { delay:0, y:.48, scale:1.00, dir:1, color:'#f32645', trail:'#f32645', fast:.56, slowEnd:2.28 },
    { delay:.19, y:.30, scale:.62, dir:1, color:'#d9e6f4', trail:'#b9d9ff', fast:.48, slowEnd:1.94 },
    { delay:.34, y:.68, scale:.72, dir:-1, color:'#f32645', trail:'#ff5267', fast:.62, slowEnd:2.12 },
    { delay:.52, y:.39, scale:.48, dir:1, color:'#d9e6f4', trail:'#8cbaff', fast:.50, slowEnd:1.82 },
    { delay:.68, y:.59, scale:.55, dir:-1, color:'#f32645', trail:'#f32645', fast:.55, slowEnd:2.02 }
  ];
  function drawCar(x, y, scale, dir, color, blur, alpha) {
    ctx.save(); ctx.translate(x,y); ctx.scale(scale*dir,scale); ctx.globalAlpha=alpha;
    if (blur > 0) {
      const tail = 70 + blur*250;
      const g=ctx.createLinearGradient(-tail,0,24,0);
      g.addColorStop(0,'rgba(0,0,0,0)'); g.addColorStop(.68,color+'00');
      g.addColorStop(.92,color+'88'); g.addColorStop(1,'rgba(245,248,255,.95)');
      ctx.fillStyle=g; ctx.filter=`blur(${2+blur*5}px)`; ctx.fillRect(-tail,-5,tail+28,10); ctx.filter='none';
    }
    ctx.fillStyle='#090d14'; ctx.beginPath();
    ctx.moveTo(-34,2); ctx.lineTo(-25,-3); ctx.lineTo(-13,-5); ctx.lineTo(-5,-13);
    ctx.lineTo(13,-13); ctx.lineTo(22,-5); ctx.lineTo(34,-3); ctx.lineTo(39,1);
    ctx.lineTo(34,5); ctx.lineTo(-29,5); ctx.closePath(); ctx.fill();
    ctx.fillStyle='#141b26'; ctx.beginPath(); ctx.moveTo(-9,-6);ctx.lineTo(-4,-12);ctx.lineTo(11,-12);ctx.lineTo(18,-6);ctx.closePath();ctx.fill();
    ctx.fillStyle=color; ctx.fillRect(-35,-2,7,3); ctx.fillRect(-35,2,7,2);
    ctx.shadowColor=color; ctx.shadowBlur=18+blur*24; ctx.fillStyle=color; ctx.fillRect(-40,-2,5,4);
    ctx.shadowColor='#dcecff'; ctx.shadowBlur=20+blur*30; ctx.fillStyle='#eaf4ff'; ctx.fillRect(34,-2,5,3);
    ctx.restore();
  }
  function drawVehicle(c, elapsed) {
    const t=elapsed/1000-c.delay; if(t<0 || t>c.slowEnd+.35) return;
    const fastEnd=c.fast, slowEnd=c.slowEnd;
    let progress;
    if(t<fastEnd) progress=-.42 + 0.91*smooth(t/fastEnd);
    else if(t<slowEnd) progress=.49 + .88*((t-fastEnd)/(slowEnd-fastEnd));
    else progress=1.37 + .38*((t-slowEnd)/.35);
    const x=(c.dir===1?progress:1-progress)*w;
    const y=h*c.y + Math.sin(t*7+c.delay*8)*h*.006;
    const slow=clamp((t-fastEnd)/.24,0,1)*(1-clamp((t-slowEnd+.12)/.28,0,1));
    const fastGlow=1-slow;
    const trailLength=(w*.22 + w*.9*slow + w*.28*fastGlow)*c.scale;
    const sign=c.dir, start=x-sign*trailLength;
    const grad=ctx.createLinearGradient(start,y,x+sign*22*c.scale,y);
    grad.addColorStop(0,'rgba(0,0,0,0)'); grad.addColorStop(.48,c.trail+'08');
    grad.addColorStop(.78,c.trail+(slow>.2?'55':'32')); grad.addColorStop(.94,'rgba(230,239,255,.9)'); grad.addColorStop(1,'rgba(255,255,255,.98)');
    ctx.save(); ctx.globalCompositeOperation='screen'; ctx.strokeStyle=grad;
    ctx.lineWidth=(1.5+slow*5)*c.scale; ctx.shadowColor=c.trail; ctx.shadowBlur=14+slow*38;
    ctx.beginPath(); ctx.moveTo(start,y); ctx.lineTo(x+sign*34*c.scale,y); ctx.stroke();
    ctx.globalAlpha=.65; ctx.lineWidth=.8*c.scale; ctx.shadowBlur=5;
    ctx.beginPath(); ctx.moveTo(start-sign*40,y-4*c.scale); ctx.lineTo(x+sign*25*c.scale,y-4*c.scale); ctx.stroke(); ctx.restore();
    drawCar(x,y,c.scale,sign,c.color,fastGlow*.95+slow*.25,.26+slow*.25);
  }
  function frame(now) {
    if(disposed) return;
    const elapsed=now-startedAt;
    ctx.fillStyle='#000'; ctx.fillRect(0,0,w,h);
    const haze=ctx.createRadialGradient(w*.5,h*.5,0,w*.5,h*.5,Math.max(w,h)*.62);
    haze.addColorStop(0,'rgba(13,17,26,.34)'); haze.addColorStop(.58,'rgba(5,7,12,.16)'); haze.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=haze; ctx.fillRect(0,0,w,h);
    if(elapsed<2450) cars.forEach(c=>drawVehicle(c,elapsed));
    if(elapsed>2050 && elapsed<2780){
      const fade=1-clamp((elapsed-2050)/730,0,1); ctx.globalCompositeOperation='screen';
      const g=ctx.createLinearGradient(0,h*.5,w,h*.5);
      g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.46,`rgba(235,20,48,${.16*fade})`);g.addColorStop(.5,`rgba(245,248,255,${.72*fade})`);g.addColorStop(.54,`rgba(235,20,48,${.18*fade})`);g.addColorStop(1,'rgba(0,0,0,0)');
      ctx.fillStyle=g;ctx.fillRect(0,h*.25,w,h*.5);ctx.globalCompositeOperation='source-over';
    }
    if(elapsed>=DURATION){finish();return;}
    raf=requestAnimationFrame(frame);
  }
  addEventListener('resize',resize,{passive:true});
  raf=requestAnimationFrame(frame);
})();
