"use strict";
(() => {
  const mode = document.getElementById("motion-mode");
  if (!mode) return;
  const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
  const coarse = window.matchMedia("(pointer: coarse)");
  const transparency = window.matchMedia("(prefers-reduced-transparency: reduce), (forced-colors: active)");
  const storageKey = "archetype-motion";
  try {
    const saved = sessionStorage.getItem(storageKey);
    if (["auto", "on", "off"].includes(saved)) mode.value = saved;
  } catch (_) { /* Storage is optional. */ }
  const allowed = () => !document.hidden && (mode.value === "on" || (mode.value === "auto" && !preference.matches));
  const running = new Set();
  const seen = new WeakSet();
  const metricSelector = ".metrics strong, .calc-results output, #inquiry-title, #assessment-result";
  let observer = null, updates = null;

  // The decorative layer never receives pointer events or obscures the interface.
  const canvas = document.createElement("canvas");
  canvas.className = "ambient-field";
  canvas.setAttribute("aria-hidden", "true");
  canvas.hidden = true;
  document.body.prepend(canvas);
  let ctx = null;
  try { ctx = canvas.getContext("2d", {alpha:true}); } catch (_) { /* CSS-only fallback. */ }
  let frame = null, width = 0, height = 0, particles = [], previous = 0;
  const pointer = { x: 0, y: 0, active: false, pulse: 0 };
  const random = (min,max) => min + Math.random() * (max-min);
  function resize() {
    if (!ctx) return;
    width = Math.max(1, window.innerWidth);
    height = Math.max(1, window.innerHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, coarse.matches ? 1.25 : 1.75);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    const count = Math.min(coarse.matches ? 34 : 86, Math.max(18, Math.round(width*height/15500)));
    particles = Array.from({length:count}, () => ({
      x:random(0,width), y:random(0,height), vx:random(-.24,.24), vy:random(-.24,.24),
      r:random(.85,2.2), phase:random(0,Math.PI*2), hue:random(258,288)
    }));
  }
  function animate(now) {
    frame = null;
    if (!allowed() || !ctx || transparency.matches) return;
    const interval = coarse.matches ? 1000/30 : 1000/60;
    if (previous && now-previous < interval-1) { frame=requestAnimationFrame(animate); return; }
    const dt = previous ? Math.min(2.5,(now-previous)/16.667) : 1;
    previous=now;
    ctx.clearRect(0,0,width,height);
    pointer.pulse *= Math.pow(.94,dt);
    if (pointer.active) {
      const halo=ctx.createRadialGradient(pointer.x,pointer.y,0,pointer.x,pointer.y,210+pointer.pulse*70);
      halo.addColorStop(0,"rgba(178,133,248,"+(.09+pointer.pulse*.07)+")");
      halo.addColorStop(1,"rgba(178,133,248,0)");
      ctx.fillStyle=halo;ctx.fillRect(0,0,width,height);
    }
    for (const p of particles) {
      p.phase+=.012*dt;
      p.vx+=Math.sin(p.phase)*.005*dt;
      p.vy+=Math.cos(p.phase*.7)*.005*dt;
      if (pointer.active) {
        const dx=p.x-pointer.x,dy=p.y-pointer.y,d=Math.hypot(dx,dy);
        const radius=165+pointer.pulse*95;
        if(d>1 && d<radius) {
          const force=(1-d/radius)*(.11+pointer.pulse*.37)*dt;
          p.vx+=dx/d*force;p.vy+=dy/d*force;
        }
      }
      const speed=Math.hypot(p.vx,p.vy),limit=1.9;
      if(speed>limit){p.vx*=limit/speed;p.vy*=limit/speed;}
      p.vx*=Math.pow(.988,dt);p.vy*=Math.pow(.988,dt);
      p.x+=p.vx*dt;p.y+=p.vy*dt;
      if(p.x<-8)p.x=width+8;else if(p.x>width+8)p.x=-8;
      if(p.y<-8)p.y=height+8;else if(p.y>height+8)p.y=-8;
    }
    const range=coarse.matches?94:125;
    ctx.lineWidth=.7;
    for(let i=0;i<particles.length;i++) {
      const p=particles[i];
      for(let j=i+1;j<particles.length;j++) {
        const q=particles[j],d=Math.hypot(p.x-q.x,p.y-q.y);
        if(d<range){
          ctx.strokeStyle="rgba(191,157,250,"+(.23*(1-d/range))+")";
          ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke();
        }
      }
      if(pointer.active) {
        const d=Math.hypot(p.x-pointer.x,p.y-pointer.y);
        if(d<150){
          ctx.strokeStyle="rgba(219,191,255,"+(.24*(1-d/150))+")";
          ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(pointer.x,pointer.y);ctx.stroke();
        }
      }
      ctx.fillStyle="hsla("+p.hue+",85%,80%,"+(.5+.22*Math.sin(p.phase))+")";
      ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill();
    }
    frame=requestAnimationFrame(animate);
  }
  function stopField() {
    if(frame!==null) cancelAnimationFrame(frame);
    frame=null;previous=0;pointer.active=false;pointer.pulse=0;
    canvas.hidden=true;
    if(ctx)ctx.clearRect(0,0,width,height);
  }
  function startField() {
    stopField();
    if(!ctx || !allowed() || transparency.matches) return;
    canvas.hidden=false;resize();frame=requestAnimationFrame(animate);
  }
  window.addEventListener("resize",()=>{if(!canvas.hidden)resize();},{passive:true});
  window.addEventListener("pointermove",event=>{
    if(!allowed()||canvas.hidden)return;
    pointer.x=event.clientX;pointer.y=event.clientY;pointer.active=true;
  },{passive:true});
  window.addEventListener("pointerdown",event=>{
    if(!allowed()||canvas.hidden)return;
    pointer.x=event.clientX;pointer.y=event.clientY;pointer.active=true;pointer.pulse=1;
  },{passive:true});
  window.addEventListener("pointerout",event=>{if(!event.relatedTarget)pointer.active=false;},{passive:true});
  window.addEventListener("pointerup",event=>{if(event.pointerType!=="mouse")pointer.active=false;},{passive:true});
  window.addEventListener("pointercancel",()=>{pointer.active=false;},{passive:true});
  window.addEventListener("blur",()=>{pointer.active=false;});

  function play(element,distance,duration) {
    if(!allowed()||typeof element.animate!=="function")return;
    const animation=element.animate([{opacity:.74,transform:"translateY("+distance+"px)"},{opacity:1,transform:"translateY(0)"}],{duration,easing:"cubic-bezier(.2,.7,.2,1)"});
    running.add(animation);
    const clear=()=>running.delete(animation);
    animation.addEventListener("finish",clear,{once:true});animation.addEventListener("cancel",clear,{once:true});
  }
  function configure() {
    document.body.dataset.motion=mode.value;
    document.body.dataset.motionActive=allowed()?"yes":"no";
    if(observer)observer.disconnect();
    if(updates)updates.disconnect();
    for(const animation of running)animation.cancel();
    running.clear();
    startField();
    if(!allowed())return;
    if(typeof IntersectionObserver==="function"){
      observer=new IntersectionObserver(entries=>{
        for(const {target,isIntersecting} of entries){
          if(!isIntersecting||seen.has(target))continue;
          seen.add(target);observer.unobserve(target);
          if(!target.contains(document.activeElement))play(target,15,580);
        }
      },{threshold:.08});
      document.querySelectorAll(".hero-copy,.page-intro,.section-heading,.solution,.project,.process-grid > article,.market-board").forEach(el=>{if(!seen.has(el))observer.observe(el);});
    }
    if(typeof MutationObserver==="function"){
      const values=new WeakMap();
      updates=new MutationObserver(records=>{
        const changed=new Set();
        for(const {target} of records){
          const node=target.nodeType===1?target:target.parentElement;
          const el=node&&node.closest(metricSelector);
          if(el&&values.has(el)&&values.get(el)!==el.textContent){values.set(el,el.textContent);changed.add(el);}
        }
        for(const el of changed){
          if(typeof el.getAnimations==="function")for(const a of el.getAnimations())if(running.has(a))a.cancel();
          play(el,3,240);
        }
      });
      document.querySelectorAll(metricSelector).forEach(el=>{values.set(el,el.textContent);updates.observe(el,{childList:true,characterData:true,subtree:true});});
    }
  }
  mode.addEventListener("change",()=>{
    try {sessionStorage.setItem(storageKey,mode.value);}catch(_){}
    configure();
  });
  for(const query of [preference,coarse,transparency]){
    if(typeof query.addEventListener==="function")query.addEventListener("change",configure);
    else if(typeof query.addListener==="function")query.addListener(configure);
  }
  document.addEventListener("visibilitychange",configure);
  configure();
})();
