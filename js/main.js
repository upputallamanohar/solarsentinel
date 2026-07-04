/* ═══════════════════════════════════════════════
   SOLARSENTINEL — main.js
   All animations, Three.js, GSAP, Charts, Sim
═══════════════════════════════════════════════ */

'use strict';

/* ── LOADER ── */
const loaderMsgs = [
  'Connecting to Aditya-L1...',
  'Loading SoLEXS telemetry...',
  'Calibrating HEL1OS flux...',
  'Initialising alert pipeline...',
  'Ready.'
];
let loaderStep = 0;
const loaderBar    = document.getElementById('loader-bar');
const loaderStatus = document.getElementById('loader-status');
const loader       = document.getElementById('loader');

function advanceLoader() {
  if (loaderStep >= loaderMsgs.length) return;
  loaderStatus.textContent = loaderMsgs[loaderStep];
  loaderBar.style.width = ((loaderStep + 1) / loaderMsgs.length * 100) + '%';
  loaderStep++;
  if (loaderStep < loaderMsgs.length) {
    setTimeout(advanceLoader, 380 + Math.random() * 220);
  } else {
    setTimeout(() => {
      loader.classList.add('done');
      initAll();
    }, 500);
  }
}
advanceLoader();

/* ── INIT ALL ── */
function initAll() {
  initNavbar();
  initHeroAnimations();
  initThreeJS();
  initParticles();
  initGallery();
  initXrayChart();
  initDashboardUpdater();
  initPipelineReveal();
  initScrollReveal();
  runSimulation();
  initCounters();
  initMobileNav();
}

/* ══════════════════════════════
   NAVBAR
══════════════════════════════ */
function initNavbar() {
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });
}

/* ══════════════════════════════
   MOBILE NAV
══════════════════════════════ */
function initMobileNav() {
  const btn = document.getElementById('nav-hamburger');
  const nav = document.getElementById('mobile-nav');
  btn.addEventListener('click', () => {
    btn.classList.toggle('open');
    nav.classList.toggle('open');
    document.body.style.overflow = nav.classList.contains('open') ? 'hidden' : '';
  });
}
function closeMobileNav() {
  const btn = document.getElementById('nav-hamburger');
  const nav = document.getElementById('mobile-nav');
  btn.classList.remove('open');
  nav.classList.remove('open');
  document.body.style.overflow = '';
}
window.closeMobileNav = closeMobileNav;

/* ══════════════════════════════
   HERO GSAP ANIMATIONS
══════════════════════════════ */
function initHeroAnimations() {
  const targets = [
    { el: '.hero-eyebrow',  delay: 0.1 },
    { el: '.hero-title',    delay: 0.3 },
    { el: '.hero-sub',      delay: 0.5 },
    { el: '.hero-buttons',  delay: 0.65 },
    { el: '.hero-stats',    delay: 0.85 },
  ];

  if (typeof gsap !== 'undefined') {
    targets.forEach(({ el, delay }) => {
      gsap.to(el, {
        opacity: 1, y: 0, duration: 0.9,
        delay, ease: 'power3.out'
      });
    });
  } else {
    // Fallback CSS animation
    targets.forEach(({ el, delay }) => {
      const node = document.querySelector(el);
      if (!node) return;
      node.style.transition = `opacity 0.9s ease ${delay}s, transform 0.9s ease ${delay}s`;
      requestAnimationFrame(() => {
        node.style.opacity = '1';
        node.style.transform = 'translateY(0)';
      });
    });
  }
}

/* ══════════════════════════════
   ANIMATED STAT COUNTERS
══════════════════════════════ */
function initCounters() {
  const nums = document.querySelectorAll('.stat-num[data-count]');
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el    = e.target;
      const target = parseFloat(el.dataset.count);
      const dur   = 1800;
      const start = performance.now();
      function tick(now) {
        const t = Math.min((now - start) / dur, 1);
        const ease = 1 - Math.pow(1 - t, 3);
        el.textContent = (target * ease).toFixed(target % 1 === 0 ? 0 : 1);
        if (t < 1) requestAnimationFrame(tick);
        else el.textContent = target;
      }
      requestAnimationFrame(tick);
      obs.unobserve(el);
    });
  }, { threshold: 0.5 });
  nums.forEach(n => obs.observe(n));
}

/* ══════════════════════════════
   THREE.JS — 3D SOLAR SPHERE
══════════════════════════════ */
function initThreeJS() {
  const canvas   = document.getElementById('hero-canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;

  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.set(0, 0, 4.5);

  /* ---- Sun sphere ---- */
  const sunGeo = new THREE.SphereGeometry(1.5, 128, 128);
  const sunMat = new THREE.MeshStandardMaterial({
    color:              new THREE.Color(0xFF8C00),
    emissive:           new THREE.Color(0xFF4500),
    emissiveIntensity:  0.55,
    roughness:          0.65,
    metalness:          0.05,
  });
  const sun = new THREE.Mesh(sunGeo, sunMat);
  scene.add(sun);

  /* ---- Corona layers ---- */
  const coronaLayers = [
    { r: 1.75, op: 0.14, color: 0xFF6B35 },
    { r: 2.1,  op: 0.07, color: 0xFFB347 },
    { r: 2.6,  op: 0.03, color: 0xFF9922 },
  ];
  const coronaMeshes = coronaLayers.map(({ r, op, color }) => {
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(r, 32, 32),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op, side: THREE.BackSide })
    );
    scene.add(m);
    return m;
  });

  /* ---- Solar flare arc (ring) ---- */
  const arcGeo = new THREE.TorusGeometry(1.7, 0.03, 8, 60, Math.PI * 0.7);
  const arcMat = new THREE.MeshBasicMaterial({ color: 0xFF6B35, transparent: true, opacity: 0.55 });
  const arc    = new THREE.Mesh(arcGeo, arcMat);
  arc.rotation.x = 0.4; arc.rotation.z = -0.6;
  scene.add(arc);

  /* ---- Second arc ---- */
  const arc2Geo = new THREE.TorusGeometry(1.9, 0.02, 6, 50, Math.PI * 0.5);
  const arc2Mat = new THREE.MeshBasicMaterial({ color: 0xFFB347, transparent: true, opacity: 0.35 });
  const arc2    = new THREE.Mesh(arc2Geo, arc2Mat);
  arc2.rotation.x = -0.5; arc2.rotation.z = 0.8;
  scene.add(arc2);

  /* ---- Lights ---- */
  const pointLight = new THREE.PointLight(0xFFFF99, 2.5, 30);
  pointLight.position.set(4, 4, 6);
  scene.add(pointLight);
  scene.add(new THREE.AmbientLight(0x110818, 1.5));

  /* ---- Position off-centre ---- */
  const group = new THREE.Group();
  group.add(sun);
  coronaMeshes.forEach(m => group.add(m));
  group.add(arc); group.add(arc2);
  group.position.set(2.8, -0.5, 0);
  scene.add(group);

  /* ---- Mouse parallax ---- */
  let mx = 0, my = 0;
  document.addEventListener('mousemove', e => {
    mx = (e.clientX / window.innerWidth  - 0.5) * 2;
    my = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  /* ---- Animate ---- */
  let t = 0;
  function animate() {
    requestAnimationFrame(animate);
    t += 0.012;

    sun.rotation.y  += 0.0025;
    sun.rotation.x  += 0.0005;

    // Pulsing emissive
    sunMat.emissiveIntensity = 0.55 + Math.sin(t * 1.8) * 0.18;

    // Corona pulse
    coronaMeshes.forEach((m, i) => {
      m.material.opacity = coronaLayers[i].op * (1 + Math.sin(t * 0.9 + i) * 0.35);
    });

    // Arc spin
    arc.rotation.y  += 0.003;
    arc2.rotation.z += 0.002;
    arcMat.opacity   = 0.4 + Math.sin(t * 2.2) * 0.2;
    arc2Mat.opacity  = 0.2 + Math.sin(t * 1.6) * 0.15;

    // Mouse parallax
    group.rotation.y = mx * 0.06;
    group.rotation.x = my * 0.04;

    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
}

/* ══════════════════════════════
   PARTICLE CANVAS
══════════════════════════════ */
function initParticles() {
  const canvas = document.getElementById('particle-canvas');
  const ctx    = canvas.getContext('2d');
  let W, H, particles;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const STAR_COUNT = 220;
  particles = Array.from({ length: STAR_COUNT }, () => ({
    x:   Math.random() * window.innerWidth,
    y:   Math.random() * window.innerHeight,
    r:   Math.random() * 1.6 + 0.3,
    op:  Math.random() * 0.6 + 0.1,
    spd: Math.random() * 0.25 + 0.02,
    twinkleSpeed: Math.random() * 0.03 + 0.008,
    twinkleOff:   Math.random() * Math.PI * 2,
    color: Math.random() > 0.85 ? '#FFD580' : (Math.random() > 0.7 ? '#C8E6FF' : '#ffffff'),
  }));

  let frame = 0;
  function draw() {
    requestAnimationFrame(draw);
    ctx.clearRect(0, 0, W, H);
    frame += 0.016;

    particles.forEach(p => {
      const alpha = p.op * (0.6 + 0.4 * Math.sin(frame * p.twinkleSpeed * 60 + p.twinkleOff));
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = alpha;
      ctx.fill();

      // Drift upward slowly
      p.y -= p.spd;
      if (p.y < -5) { p.y = H + 5; p.x = Math.random() * W; }
    });
    ctx.globalAlpha = 1;
  }
  draw();
}

/* ══════════════════════════════
   GALLERY CAROUSEL
══════════════════════════════ */
function initGallery() {
  const track   = document.getElementById('gallery-track');
  const prev    = document.getElementById('gallery-prev');
  const next    = document.getElementById('gallery-next');
  if (!track || !prev || !next) return;

  const cards   = track.querySelectorAll('.gallery-card');
  const total   = cards.length;
  let   current = 0;
  let   autoTimer;

  function getVisible() {
    return window.innerWidth < 768 ? 1 : 3;
  }
  function getCardPct() {
    return window.innerWidth < 768 ? 90 : 100 / 3;
  }
  function getGapPx() {
    return 24;
  }

  function goTo(idx) {
    const vis   = getVisible();
    const max   = Math.max(0, total - vis);
    current     = Math.max(0, Math.min(idx, max));
    const pct   = current * (getCardPct());
    // Translate using percentage widths
    track.style.transform = `translateX(calc(-${pct}% - ${current * getGapPx()}px))`;
  }

  prev.addEventListener('click', () => { goTo(current - 1); resetAuto(); });
  next.addEventListener('click', () => { goTo(current + 1); resetAuto(); });

  // Touch / drag
  let startX = 0, dragging = false;
  track.addEventListener('touchstart', e => { startX = e.touches[0].clientX; dragging = true; });
  track.addEventListener('touchend',   e => {
    if (!dragging) return;
    const diff = startX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) diff > 0 ? goTo(current + 1) : goTo(current - 1);
    dragging = false;
    resetAuto();
  });

  function resetAuto() {
    clearInterval(autoTimer);
    autoTimer = setInterval(() => {
      const vis = getVisible();
      if (current >= total - vis) goTo(0); else goTo(current + 1);
    }, 4500);
  }

  // Add entrance animation on intersection
  const gallObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      cards.forEach((card, i) => {
        setTimeout(() => {
          card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
          card.style.opacity = '1';
          card.style.transform = 'translateY(0)';
        }, i * 120);
      });
      gallObs.unobserve(e.target);
    });
  }, { threshold: 0.2 });

  cards.forEach(c => { c.style.opacity = '0'; c.style.transform = 'translateY(30px)'; });
  gallObs.observe(track);

  window.addEventListener('resize', () => goTo(current));
  resetAuto();
}

/* ══════════════════════════════
   LIVE X-RAY CHART
══════════════════════════════ */
function initXrayChart() {
  const canvas = document.getElementById('xray-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const DPR = Math.min(window.devicePixelRatio, 2);

  function resize() {
    canvas.width  = canvas.offsetWidth  * DPR;
    canvas.height = canvas.offsetHeight * DPR;
    ctx.scale(DPR, DPR);
  }
  resize();

  const N = 60;
  let softData = [], hardData = [];

  function seedData() {
    softData = [];
    hardData = [];
    for (let i = 0; i < N; i++) {
      const base = 0.07 + Math.random() * 0.018;
      softData.push(base + Math.sin(i * 0.12) * 0.025);
    }
    // Mini flares
    [20, 21, 22, 23, 24].forEach((i, j) => { softData[i] += 0.08 * Math.exp(-Math.pow(j-2,2)); });
    [44, 45, 46, 47, 48, 49].forEach((i, j) => { softData[i] += 0.22 * Math.exp(-Math.pow(j-3,2)*0.7); });
    softData.forEach((v, i) => { hardData.push(v * 0.55 + Math.random() * 0.008 + 0.01); });
  }
  seedData();

  const PAD = { l: 52, r: 16, t: 14, b: 8 };

  function drawChart() {
    const W = canvas.offsetWidth, H = canvas.offsetHeight;
    ctx.clearRect(0, 0, W, H);
    const cW = W - PAD.l - PAD.r, cH = H - PAD.t - PAD.b;
    const maxSoft = Math.max(...softData) * 1.12 || 1;

    // Grid
    ctx.save();
    for (let i = 0; i <= 4; i++) {
      const y = PAD.t + (cH / 4) * i;
      ctx.strokeStyle = 'rgba(255,255,255,0.05)';
      ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.moveTo(PAD.l, y); ctx.lineTo(PAD.l + cW, y); ctx.stroke();

      // Y labels
      const val = (1 - i / 4).toFixed(1);
      ctx.fillStyle = 'rgba(255,245,224,0.2)';
      ctx.font = `10px 'Space Mono', monospace`;
      ctx.textAlign = 'right';
      ctx.fillText(val, PAD.l - 6, y + 4);
    }
    // Y axis label
    ctx.save();
    ctx.translate(14, PAD.t + cH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = 'rgba(255,245,224,0.2)';
    ctx.font = `9px 'Space Mono', monospace`;
    ctx.textAlign = 'center';
    ctx.fillText('Flux (norm.)', 0, 0);
    ctx.restore();
    ctx.restore();

    // M-class threshold line
    const threshY = PAD.t + cH * 0.22;
    ctx.save();
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = 'rgba(255,68,68,0.45)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(PAD.l, threshY); ctx.lineTo(PAD.l + cW, threshY); ctx.stroke();
    ctx.fillStyle = 'rgba(255,68,68,0.6)';
    ctx.font = `9px 'Space Mono', monospace`;
    ctx.textAlign = 'left';
    ctx.fillText('M-class', PAD.l + 4, threshY - 4);
    ctx.setLineDash([]);
    ctx.restore();

    function drawLine(data, color, glowColor, fill) {
      const n = data.length;
      const max = Math.max(...data) * 1.12 || 1;
      ctx.save();
      ctx.beginPath();
      data.forEach((v, i) => {
        const x = PAD.l + (i / (n - 1)) * cW;
        const y = PAD.t + cH * (1 - v / max);
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      });
      if (fill) {
        // Area fill
        const grad = ctx.createLinearGradient(0, PAD.t, 0, PAD.t + cH);
        grad.addColorStop(0, color.replace('rgb', 'rgba').replace(')', ',0.18)'));
        grad.addColorStop(1, color.replace('rgb', 'rgba').replace(')', ',0)'));
        ctx.lineTo(PAD.l + cW, PAD.t + cH);
        ctx.lineTo(PAD.l, PAD.t + cH);
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.beginPath();
        data.forEach((v, i) => {
          const x = PAD.l + (i / (n - 1)) * cW;
          const y = PAD.t + cH * (1 - v / max);
          i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        });
      }
      ctx.shadowColor  = glowColor;
      ctx.shadowBlur   = 10;
      ctx.strokeStyle  = color;
      ctx.lineWidth    = 2;
      ctx.lineJoin     = 'round';
      ctx.stroke();
      ctx.shadowBlur   = 0;
      ctx.restore();
    }

    drawLine(hardData, 'rgb(0,212,255)', '#00D4FF', false);
    drawLine(softData, 'rgb(139,92,246)', '#8B5CF6', true);

    // Event markers (mini flares)
    [[24, 'B6.2'], [48, 'C2.1']].forEach(([idx, label]) => {
      const x = PAD.l + (idx / (N - 1)) * cW;
      const max = Math.max(...softData) * 1.12;
      const y = PAD.t + cH * (1 - softData[idx] / max);
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#FFB347';
      ctx.shadowColor = '#FFB347';
      ctx.shadowBlur  = 10;
      ctx.fill();
      ctx.shadowBlur  = 0;
      ctx.fillStyle   = 'rgba(255,179,71,0.85)';
      ctx.font        = `9px 'Space Mono', monospace`;
      ctx.textAlign   = 'center';
      ctx.fillText(label, x, y - 10);
      ctx.restore();
    });
  }

  drawChart();

  // Live update: push new point every 1.5 s
  setInterval(() => {
    const newSoft = 0.07 + Math.random() * 0.018 + Math.sin(Date.now() * 0.001) * 0.02;
    const newHard = newSoft * 0.53 + Math.random() * 0.006;
    softData.shift(); softData.push(newSoft);
    hardData.shift(); hardData.push(newHard);
    drawChart();
  }, 1500);

  window.addEventListener('resize', () => { resize(); drawChart(); });
}

/* ══════════════════════════════
   DASHBOARD LIVE UPDATER
══════════════════════════════ */
function initDashboardUpdater() {
  const probs = [4.2, 5.8, 9.1, 14.4, 22.7, 38.6, 48.2, 29.3, 15.1, 7.4, 4.9];
  let pidx = 0;

  setInterval(() => {
    pidx = (pidx + 1) % probs.length;
    const prob = probs[pidx];

    const probEl    = document.getElementById('m-prob');
    const levelEl   = document.getElementById('forecast-level');
    const pillEl    = document.getElementById('alert-pill');
    const fluxBar   = document.getElementById('flux-bar');
    const goesClass = document.getElementById('goes-class');
    if (!probEl) return;

    probEl.textContent = prob.toFixed(1);

    if (prob > 35) {
      levelEl.textContent   = 'HIGH RISK';
      levelEl.style.color   = 'var(--red)';
      pillEl.className      = 'alert-pill danger';
      pillEl.innerHTML      = '<span class="alert-dot"></span> FLARE LIKELY — monitor closely';
      fluxBar.style.width   = '80%';
      fluxBar.style.background = 'var(--red)';
      goesClass.textContent  = 'M1.2';
      goesClass.className    = 'sc-value class-m';
    } else if (prob > 15) {
      levelEl.textContent   = 'MODERATE';
      levelEl.style.color   = 'var(--amber)';
      pillEl.className      = 'alert-pill warning';
      pillEl.innerHTML      = '<span class="alert-dot"></span> Elevated activity — watching';
      fluxBar.style.width   = '50%';
      fluxBar.style.background = 'var(--amber)';
      goesClass.textContent  = 'C4.7';
      goesClass.className    = 'sc-value class-c';
    } else {
      levelEl.textContent   = 'LOW RISK';
      levelEl.style.color   = 'var(--green)';
      pillEl.className      = 'alert-pill safe';
      pillEl.innerHTML      = '<span class="alert-dot"></span> All systems nominal';
      fluxBar.style.width   = '18%';
      fluxBar.style.background = 'linear-gradient(90deg,var(--teal),var(--purple))';
      goesClass.textContent  = 'B3.4';
      goesClass.className    = 'sc-value class-b';
    }
  }, 3200);
}

/* ══════════════════════════════
   PIPELINE SCROLL REVEAL
══════════════════════════════ */
function initPipelineReveal() {
  const steps = document.querySelectorAll('.pipe-step');
  const obs   = new IntersectionObserver(entries => {
    entries.forEach((e, i) => {
      if (!e.isIntersecting) return;
      setTimeout(() => e.target.classList.add('visible'), i * 150);
      obs.unobserve(e.target);
    });
  }, { threshold: 0.15 });
  steps.forEach(s => obs.observe(s));
}

/* ══════════════════════════════
   GENERIC SCROLL REVEAL
══════════════════════════════ */
function initScrollReveal() {
  const els = document.querySelectorAll('[data-gsap]');
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
    els.forEach(el => {
      gsap.fromTo(el,
        { opacity: 0, y: 36 },
        {
          opacity: 1, y: 0, duration: 0.9, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 85%', once: true }
        }
      );
    });

    // Slide left / right
    document.querySelectorAll('[data-gsap="slide-left"]').forEach(el => {
      gsap.fromTo(el,
        { opacity: 0, x: -48 },
        { opacity: 1, x: 0, duration: 0.9, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 85%', once: true } }
      );
    });
    document.querySelectorAll('[data-gsap="slide-right"]').forEach(el => {
      gsap.fromTo(el,
        { opacity: 0, x: 48 },
        { opacity: 1, x: 0, duration: 0.9, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 85%', once: true } }
      );
    });
  } else {
    // CSS fallback
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        e.target.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
        e.target.style.opacity    = '1';
        e.target.style.transform  = 'translateY(0) translateX(0)';
        obs.unobserve(e.target);
      });
    }, { threshold: 0.12 });
    els.forEach(el => {
      el.style.opacity   = '0';
      el.style.transform = 'translateY(30px)';
      obs.observe(el);
    });
  }
}

/* ══════════════════════════════
   FLARE SIMULATOR
══════════════════════════════ */
window.runSimulation = function runSimulation() {
  const cls      = (document.getElementById('sim-class')   || {}).value || 'M';
  const noise    = (document.getElementById('sim-noise')   || {}).value || 'med';
  const winMin   = parseInt((document.getElementById('sim-window') || {}).value || '10');

  const canvas = document.getElementById('sim-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const DPR = Math.min(window.devicePixelRatio, 2);
  canvas.width  = canvas.offsetWidth  * DPR;
  canvas.height = canvas.offsetHeight * DPR;
  ctx.scale(DPR, DPR);
  const W = canvas.offsetWidth, H = canvas.offsetHeight;

  const mag   = { X: 1.0, M: 0.62, C: 0.32, B: 0.15 }[cls];
  const nL    = { low: 0.008, med: 0.022, high: 0.05 }[noise];
  const color = { X: '#FF3A3A', M: '#FFCA28', C: '#FF6B35', B: '#00D4FF' }[cls];
  const N = 120, peakAt = 78;

  function profile(i, scale, noise, hardness) {
    const base = 0.06 + Math.random() * noise;
    if (i < peakAt - 20) return base + Math.sin(i * 0.1) * noise * 0.5;
    if (i < peakAt) {
      const r = (i - (peakAt - 20)) / 20;
      return base + scale * Math.pow(r, hardness || 2.5);
    }
    const d = (i - peakAt) / (N - peakAt);
    return base + scale * Math.exp(-d * 4);
  }

  const soft = Array.from({ length: N }, (_, i) => profile(i, mag, nL, 2.5));
  const hard = Array.from({ length: N }, (_, i) => profile(i, mag * 0.72, nL * 0.7, 1.8));

  const alertAt = peakAt - winMin;
  const PAD = { l: 48, r: 16, t: 20, b: 28 };
  const cW  = W - PAD.l - PAD.r, cH = H - PAD.t - PAD.b;
  const allVals = [...soft, ...hard];
  const maxV = Math.max(...allVals) * 1.1 || 1;

  ctx.clearRect(0, 0, W, H);

  // Background
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.roundRect ? ctx.roundRect(PAD.l, PAD.t, cW, cH, 6) : ctx.rect(PAD.l, PAD.t, cW, cH);
  ctx.fill();

  // Grid
  ctx.save();
  for (let i = 0; i <= 4; i++) {
    const y = PAD.t + (cH / 4) * i;
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.moveTo(PAD.l, y); ctx.lineTo(PAD.l + cW, y); ctx.stroke();
    ctx.fillStyle = 'rgba(255,245,224,0.18)';
    ctx.font = `9px 'Space Mono', monospace`;
    ctx.textAlign = 'right';
    ctx.fillText((1 - i / 4).toFixed(1), PAD.l - 5, y + 4);
  }
  ctx.restore();

  // Alert zone
  const ax = PAD.l + (alertAt / N) * cW;
  const px = PAD.l + (peakAt  / N) * cW;
  ctx.fillStyle = 'rgba(255,202,40,0.07)';
  ctx.fillRect(ax, PAD.t, px - ax, cH);

  ctx.save();
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = 'rgba(255,202,40,0.6)';
  ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(ax, PAD.t); ctx.lineTo(ax, PAD.t + cH); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(255,202,40,0.9)';
  ctx.font = `9px 'Space Mono', monospace`;
  ctx.textAlign = 'left';
  ctx.fillText('▲ ALERT', ax + 4, PAD.t + 13);
  ctx.restore();

  ctx.save();
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = 'rgba(255,80,80,0.6)';
  ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(px, PAD.t); ctx.lineTo(px, PAD.t + cH); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(255,80,80,0.9)';
  ctx.font = `9px 'Space Mono', monospace`;
  ctx.textAlign = 'left';
  ctx.fillText('PEAK', px + 4, PAD.t + 13);
  ctx.restore();

  function drawSimLine(data, lineColor, glowColor, doFill) {
    const n = data.length;
    ctx.save();
    if (doFill) {
      const grad = ctx.createLinearGradient(0, PAD.t, 0, PAD.t + cH);
      grad.addColorStop(0, lineColor + '33');
      grad.addColorStop(1, lineColor + '00');
      ctx.beginPath();
      data.forEach((v, i) => {
        const x = PAD.l + (i / (n - 1)) * cW;
        const y = PAD.t + cH * (1 - v / maxV);
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      });
      ctx.lineTo(PAD.l + cW, PAD.t + cH);
      ctx.lineTo(PAD.l, PAD.t + cH);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
    }
    ctx.beginPath();
    data.forEach((v, i) => {
      const x = PAD.l + (i / (n - 1)) * cW;
      const y = PAD.t + cH * (1 - v / maxV);
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.strokeStyle  = lineColor;
    ctx.lineWidth    = 2.2;
    ctx.lineJoin     = 'round';
    ctx.shadowColor  = glowColor;
    ctx.shadowBlur   = 10;
    ctx.stroke();
    ctx.shadowBlur   = 0;
    ctx.restore();
  }

  drawSimLine(hard, '#00D4FF', '#00D4FF', false);
  drawSimLine(soft, color, color, true);

  // Peak marker
  const peakY = PAD.t + cH * (1 - soft[peakAt] / maxV);
  ctx.save();
  ctx.beginPath(); ctx.arc(px, peakY, 5, 0, Math.PI * 2);
  ctx.fillStyle  = color;
  ctx.shadowColor = color; ctx.shadowBlur = 14;
  ctx.fill(); ctx.shadowBlur = 0;
  ctx.fillStyle   = color;
  ctx.font        = `bold 9px 'Space Mono', monospace`;
  ctx.textAlign   = 'center';
  ctx.fillText(cls + '-class', px, peakY - 14);
  ctx.restore();

  // Legend
  ctx.save();
  ctx.fillStyle = 'rgba(0,212,255,0.85)'; ctx.font = `9px 'Space Mono', monospace`;
  ctx.fillRect(PAD.l + 4, H - PAD.b - 6, 14, 2);
  ctx.fillText('HEL1OS (HXR)', PAD.l + 22, H - PAD.b - 1);
  ctx.fillStyle = color;
  ctx.fillRect(PAD.l + 130, H - PAD.b - 6, 14, 2);
  ctx.fillText('SoLEXS (SXR)', PAD.l + 148, H - PAD.b - 1);
  ctx.restore();

  // Results
  const perf = {
    X: { tpr: 98.2, far: 4.1, conf: 97 },
    M: { tpr: 93.8, far: 8.4, conf: 91 },
    C: { tpr: 85.4, far: 12.7, conf: 83 },
    B: { tpr: 71.2, far: 21.3, conf: 68 },
  }[cls];

  const leadTime = winMin + (Math.random() * 2.5 - 1.2);
  const tprEl  = document.getElementById('sim-tpr');
  const leadEl = document.getElementById('sim-lead');
  const farEl  = document.getElementById('sim-far');
  const confEl = document.getElementById('sim-conf');
  if (tprEl)  tprEl.textContent  = perf.tpr.toFixed(1) + '%';
  if (leadEl) leadEl.textContent = Math.max(1, leadTime).toFixed(1) + ' min';
  if (farEl)  farEl.textContent  = perf.far.toFixed(1) + '%';
  if (confEl) confEl.textContent = perf.conf + '%';
};

/* ══════════════════════════════
   SMOOTH ANCHOR SCROLL
══════════════════════════════ */
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    const target = document.querySelector(link.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});
