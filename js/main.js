/* main.js - responsive adjustments + bubble gesture
   - responsive particle count
   - lightning flashes
   - tilt profile card
   - animate skill bars
   - bubble gesture (mouse and touch)
   - smooth scroll & swipe
*/

/* helper */
const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);

/* ---------- responsive particle canvas ---------- */
(function particles(){
  const canvas = document.getElementById('particles'); if(!canvas) return;
  const ctx = canvas.getContext('2d');
  let w = innerWidth, h = innerHeight;
  const DPR = Math.min(2, window.devicePixelRatio || 1);

  function setSize(){
    w = canvas.width = innerWidth; h = canvas.height = innerHeight;
    canvas.width = w * DPR; canvas.height = h * DPR;
    canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
    ctx.scale(DPR, DPR);
  }
  setSize();
  addEventListener('resize', ()=>{ setSize(); initParticles(); });

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let particles = [];
  function initParticles(){
    particles = [];
    // auto-scale count by viewport area (clamped)
    const area = (w*h) / (1920*1080);
    const target = Math.round(Math.max(20, Math.min(90, area * 60)));
    const count = prefersReduced ? Math.round(target * 0.4) : target;
    for(let i=0;i<count;i++){
      particles.push({
        x: Math.random()*w, y: Math.random()*h,
        r: Math.random()*4 + 1.2,
        vx: (Math.random()-0.5)*0.6, vy: (Math.random()-0.5)*0.6,
        col: ['rgba(0,240,255,0.09)','rgba(255,77,210,0.07)','rgba(124,255,178,0.06)'][Math.floor(Math.random()*3)]
      });
    }
  }
  initParticles();

  let mouse = {x:w/2, y:h/2};
  addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
  addEventListener('pointerdown', e => { mouse.down = true; });
  addEventListener('pointerup', e => { mouse.down = false; });

  function draw(){
    ctx.clearRect(0,0,w,h);
    for(const p of particles){
      // subtle attraction to pointer scaled by distance and screen size
      const dx = (mouse.x - p.x) * 0.0005;
      const dy = (mouse.y - p.y) * 0.0005;
      p.x += p.vx + dx;
      p.y += p.vy + dy;
      // wrap
      if(p.x < -30) p.x = w + 30;
      if(p.x > w + 30) p.x = -30;
      if(p.y < -30) p.y = h + 30;
      if(p.y > h + 30) p.y = -30;

      ctx.beginPath();
      ctx.fillStyle = p.col;
      ctx.shadowBlur = 18;
      ctx.shadowColor = p.col;
      ctx.globalCompositeOperation = 'lighter';
      ctx.arc(p.x, p.y, p.r, 0, Math.PI*2);
      ctx.fill();
      ctx.closePath();
      ctx.globalCompositeOperation = 'source-over';
    }
    requestAnimationFrame(draw);
  }
  draw();
})();

/* ---------- lightning (random flashes) ---------- */
(function lightning(){
  const container = document.getElementById('lightning'); if(!container) return;
  function flash(){
    const el = document.createElement('div');
    el.style.position = 'absolute';
    el.style.left = Math.random()*82 + 8 + '%';
    el.style.top = Math.random()*34 + '%';
    el.style.width = '3px';
    el.style.height = Math.random()*280 + 120 + 'px';
    el.style.background = 'linear-gradient(180deg, rgba(255,255,255,0.95), rgba(255,255,255,0.18))';
    el.style.transform = 'skewX(-16deg)';
    el.style.boxShadow = '0 0 26px rgba(255,255,255,0.9)';
    el.style.opacity = '0';
    container.appendChild(el);
    const t = 80 + Math.random()*260;
    setTimeout(()=>{ el.style.transition = 'opacity 90ms linear, transform 260ms linear'; el.style.opacity='0.95'; el.style.transform='skewX(-6deg) translateX(-8px)'; }, 10);
    setTimeout(()=>{ el.style.opacity='0'; el.style.transform='skewX(-6deg) translateX(36px)'; }, t);
    setTimeout(()=> el.remove(), t+220);
  }
  const mobile = /Mobi|Android/i.test(navigator.userAgent);
  const base = mobile ? 9000 : 4800;
  (function loop(){ flash(); setTimeout(loop, base + Math.random()*9000 ); })();
})();

/* ---------- profile card tilt ---------- */
(function tiltCard(){
  const card = document.getElementById('profileCard'); if(!card) return;
  function apply(x,y){
    const rX = (y - innerHeight/2) / (innerHeight/2) * 8;
    const rY = (x - innerWidth/2) / (innerWidth/2) * -12;
    card.style.transform = `translate3d(${rY}px,${rX}px,0) rotateX(${rX}deg) rotateY(${rY}deg)`;
  }
  addEventListener('mousemove', e => apply(e.clientX, e.clientY));
  addEventListener('mouseleave', ()=>card.style.transform='');
  addEventListener('touchmove', e => {
    if(!e.touches || !e.touches[0]) return;
    apply(e.touches[0].clientX, e.touches[0].clientY);
  }, {passive:true});
  addEventListener('touchend', ()=>card.style.transform='');
})();

/* ---------- skill bars animate when in view ---------- */
(function skillBars(){
  const fills = document.querySelectorAll('.bar .fill');
  if(!fills.length) return;
  function animate(){
    fills.forEach(f => {
      const p = f.getAttribute('data-percent') || '0%';
      f.style.width = p;
    });
  }
  window.addEventListener('load', ()=> setTimeout(animate, 320));
  const observer = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{ if(e.isIntersecting) animate(); });
  }, {threshold:0.25});
  const skills = document.getElementById('skills'); if(skills) observer.observe(skills);
})();

/* ---------- bubble gesture (mouse & touch) ---------- */
(function bubbles(){
  const layer = document.getElementById('bubble-layer'); if(!layer) return;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // create bubble at (x,y) with size & color
  function makeBubble(x,y,opts = {}){
    const b = document.createElement('div');
    b.className = 'bubble';
    if(opts.size === 'small') b.classList.add('small');
    if(opts.size === 'touch') b.classList.add('touch');

    // color variation using gradient
    const t = Math.random();
    const gradient = t < 0.45 ? `radial-gradient(circle at 30% 30%, rgba(0,240,255,0.95), rgba(0,240,255,0.18))`
                    : t < 0.8 ? `radial-gradient(circle at 30% 30%, rgba(255,77,210,0.95), rgba(255,77,210,0.18))`
                    : `radial-gradient(circle at 30% 30%, rgba(124,255,178,0.95), rgba(124,255,178,0.18))`;
    b.style.background = gradient;

    // initial pos
    b.style.left = x + 'px';
    b.style.top = y + 'px';

    layer.appendChild(b);
    if(prefersReduced){
      setTimeout(()=> b.remove(), 350);
      return;
    }
    // remove after animation
    setTimeout(()=> {
      b.remove();
    }, 1200);
  }

  // pointer trail (throttle to avoid too many)
  let last = 0;
  window.addEventListener('pointermove', (e)=>{
    const now = performance.now();
    if(now - last < 60) return; // ~16 per second
    last = now;
    makeBubble(e.clientX, e.clientY, {size:'small'});
  });

  // pointerdown ripple (bigger bubble)
  window.addEventListener('pointerdown', (e)=>{
    makeBubble(e.clientX, e.clientY, {size:'touch'});
  });

  // touch: create bubble at touch point on touchstart and touchmove (throttled)
  let tlast = 0;
  window.addEventListener('touchstart', (e)=>{
    if(!e.touches || !e.touches[0]) return;
    const t = e.touches[0];
    makeBubble(t.clientX, t.clientY, {size:'touch'});
  }, {passive:true});
  window.addEventListener('touchmove', (e)=>{
    const now = performance.now();
    if(now - tlast < 90) return;
    tlast = now;
    if(!e.touches || !e.touches[0]) return;
    const t = e.touches[0];
    makeBubble(t.clientX, t.clientY, {size:'small'});
  }, {passive:true});
})();

/* ---------- smooth scroll nav & swipe ---------- */
(function navAndSwipe(){
  document.querySelectorAll('a[href^="#"]').forEach(a=>{
    a.addEventListener('click', (e)=>{
      e.preventDefault();
      const id = a.getAttribute('href');
      const el = document.querySelector(id);
      if(el) el.scrollIntoView({behavior:'smooth',block:'start'});
    });
  });

  let sx=0, sy=0;
  addEventListener('touchstart', e => { if(e.touches && e.touches[0]){ sx = e.touches[0].clientX; sy = e.touches[0].clientY; }});
  addEventListener('touchend', e => {
    if(!e.changedTouches[0]) return;
    const ex = e.changedTouches[0].clientX, ey = e.changedTouches[0].clientY;
    const dx = ex - sx, dy = ey - sy;
    if(Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)){
      if(dx < 0){ const next = document.querySelector('#projects'); if(next) next.scrollIntoView({behavior:'smooth'}); }
      else { const prev = document.querySelector('#home'); if(prev) prev.scrollIntoView({behavior:'smooth'}); }
    }
  });
})();

/* ---------- contact demo form ---------- */
(function contactHandling(){
  const form = document.getElementById('contactForm'); if(!form) return;
  form.addEventListener('submit', (e)=>{
    e.preventDefault();
    alert('This form is demo-only. Use the mailto link or connect on LinkedIn.');
    form.reset();
  });
})();

document.getElementById('year') && (document.getElementById('year').textContent = new Date().getFullYear());
