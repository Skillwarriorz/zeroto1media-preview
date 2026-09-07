/* ============================================================================
   ZERO TO ONE MEDIA — lets-scroll 3D World Engine (Light Theme Edition)
   Clean Daylight Landscape & Solarpunk Camera-Flight Architecture
   Palette: Pure White (#FFFFFF), Deep Slate (#0F172A), Electric Blue (#0050FF)
   ========================================================================== */

function mountLetsScroll(container, config) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
  const smallMQ = window.matchMedia('(max-width: 860px)');
  const isMobile = () => coarse || smallMQ.matches;
  const SECTIONS = config.sections || [];
  const CONNECTORS = config.connectors || [];
  const CONNECTORS_M = config.connectorsMobile || [];
  const DIVE_W = config.diveScroll || 1.35;
  const CONN_W = config.connScroll || 0.95;
  const CROSSFADE = (config.crossfade != null) ? config.crossfade : 0.16;
  const N = SECTIONS.length;
  if (!N) return;

  injectCSS();
  container.classList.add('sw-root');

  // Interleaved segment chain: dive0, conn0, dive1, ...
  const SEGMENTS = [];
  SECTIONS.forEach((s, i) => {
    const dive = { 
      kind: 'dive', 
      si: i, 
      clip: s.clip, 
      clipM: s.clipMobile, 
      still: s.still, 
      stillM: s.stillMobile,
      accent: s.accent || '#0050FF', 
      w: s.scroll || DIVE_W, 
      linger: s.linger || 0.4 
    };
    SEGMENTS.push(dive);
    s._seg = dive;
    if (i < N - 1 && CONNECTORS[i]) {
      SEGMENTS.push({ 
        kind: 'conn', 
        si: i, 
        clip: CONNECTORS[i], 
        clipM: CONNECTORS_M[i],
        still: SECTIONS[i + 1].still, 
        stillM: SECTIONS[i + 1].stillMobile,
        accent: SECTIONS[i + 1].accent || '#0284C7', 
        w: CONN_W 
      });
    }
  });
  const NSEG = SEGMENTS.length;

  // DOM Elements
  const sky = el('div', 'sw-sky');
  if (config.atmosphere !== false) {
    sky.appendChild(el('div', 'sw-sky__grad'));
    sky.appendChild(el('div', 'sw-sky__glow'));
    sky.appendChild(el('div', 'sw-sky__grid'));
  }
  const particles = el('div', 'sw-particles'); 
  sky.appendChild(particles);

  const scrollbar = el('div', 'sw-scrollbar');
  const scrollbarFill = el('span'); 
  scrollbar.appendChild(scrollbarFill);

  const topbar = el('header', 'sw-topbar');
  if (config.brand) {
    const brand = el('a', 'sw-brand'); 
    brand.href = (config.brand.href || '/');
    if (config.brand.logo) {
      const logoImg = el('img', 'sw-brand__logo');
      logoImg.src = config.brand.logo;
      logoImg.alt = config.brand.name || 'Zero to One Media';
      brand.appendChild(logoImg);
    } else {
      brand.appendChild(el('span', 'sw-brand__mark'));
      const nm = el('span', 'sw-brand__name'); 
      nm.textContent = config.brand.name || 'Zero to One'; 
      brand.appendChild(nm);
    }
    topbar.appendChild(brand);
  }
  
  const nav = el('nav', 'sw-nav'); 
  if (config.nav !== false) topbar.appendChild(nav);
  
  const headerActions = el('div', 'sw-top-actions');
  if (config.links) {
    config.links.forEach(l => {
      const a = el('a', 'sw-top-link' + (l.active ? ' is-active' : ''));
      a.href = l.href;
      a.textContent = l.label;
      headerActions.appendChild(a);
    });
  }
  if (config.cta && config.cta.label) {
    const c = el('a', 'sw-topcta'); 
    c.href = config.cta.href || '#audit'; 
    c.innerHTML = `<span>${esc(config.cta.label)}</span><span class="sw-btn-arrow">→</span>`;
    headerActions.appendChild(c);
  }
  topbar.appendChild(headerActions);

  const stage = el('div', 'sw-stage');
  
  // Top gradient mask to blend sunlit landscape with pure white sky/hero
  const topMask = el('div', 'sw-top-mask');
  stage.appendChild(topMask);

  const copylayer = el('div', 'sw-copylayer');
  const route = el('div', 'sw-route');
  const hint = el('div', 'sw-hint');
  const hintText = el('span'); 
  hintText.textContent = config.hint || 'SCROLL TO EXPLORE FUNNEL'; 
  hint.appendChild(hintText);
  hint.appendChild(el('i'));
  const track = el('div', 'sw-track');

  [sky, scrollbar, topbar, stage, copylayer, route, hint, track].forEach(n => container.appendChild(n));

  // Segment scenes
  SEGMENTS.forEach((s, idx) => {
    const scene = el('div', 'sw-scene'); 
    scene.style.setProperty('--sw-accent', s.accent || '#0050FF');
    const img = el('img', 'sw-scene__still'); 
    img.alt = 'Zero to One Media Acquisition Engine Scene ' + (idx + 1); 
    img.decoding = 'async'; 
    img.loading = idx === 0 ? 'eager' : 'lazy';
    const poster = (isMobile() && s.stillM) ? s.stillM : s.still;
    if (poster) img.src = poster;
    scene.appendChild(img); 
    stage.appendChild(scene);
    s.el = scene; 
    s.img = img; 
    s.video = null; 
    s.hasClip = false;
    s.loading = false; 
    s.ready = false; 
    s.cur = 0; 
    s.target = 0; 
    s.visible = false;
  });

  // Per-section copy / route / nav
  const copies = [], dots = [];
  SECTIONS.forEach((s, i) => {
    const c = el('article', 'sw-copy'); 
    c.style.setProperty('--sw-accent', s.accent || '#0050FF');
    
    // In Scene 1, add social proof avatar stack matching reference
    const socialBadge = (i === 0) ? `
      <div class="sw-social-proof-pill">
        <div class="sw-avatar-group">
          <span class="sw-avatar" style="background:#0050FF;">JD</span>
          <span class="sw-avatar" style="background:#0284C7;">SR</span>
          <span class="sw-avatar" style="background:#10B981;">AK</span>
        </div>
        <span class="sw-proof-text">Trusted by 500+ SaaS Founders &amp; Agencies</span>
      </div>
    ` : '';

    c.innerHTML =
      socialBadge +
      `<div class="sw-copy__badge"><span class="sw-badge-dot"></span><span>STAGE ${pad(i + 1)} / ${pad(N)}</span></div>` +
      (s.eyebrow ? `<span class="sw-copy__eyebrow">${esc(s.eyebrow)}</span>` : '') +
      (s.title ? `<h2 class="sw-copy__title">${esc(s.title)}</h2>` : '') +
      (s.body ? `<p class="sw-copy__body">${esc(s.body)}</p>` : '') +
      (s.tags && s.tags.length ? `<ul class="sw-copy__tags">${s.tags.map(t => `<li><span class="sw-tag-dot">●</span>${esc(t)}</li>`).join('')}</ul>` : '') +
      (s.cta ? `<div class="sw-copy__cta">${ctaBtns(s.cta)}</div>` : '');
    copylayer.appendChild(c); 
    copies.push(c);

    const dot = el('button', 'sw-route__dot'); 
    dot.setAttribute('aria-label', s.label || ('Stage ' + (i + 1)));
    dot.style.setProperty('--sw-accent', s.accent || '#0050FF');
    dot.innerHTML = `<span class="sw-route__label">${esc(s.label || '')}</span><i></i>`;
    dot.addEventListener('click', () => jumpTo(i)); 
    route.appendChild(dot); 
    dots.push(dot);

    if (config.nav !== false) {
      const b = el('button', 'sw-nav__item'); 
      b.textContent = s.label || '';
      b.addEventListener('click', () => jumpTo(i)); 
      nav.appendChild(b);
    }
  });

  // Interpolation Math
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const lingerEase = (x, L) => { 
    L = clamp(L); 
    const c = x - 0.5; 
    return (1 - L) * x + L * (4 * c * c * c + 0.5); 
  };
  
  let vh = window.innerHeight, stageX = 0, totalW = 0, activeIndex = -1, ticking = false;
  let laidOutW = window.innerWidth;

  function layout() {
    vh = window.innerHeight;
    laidOutW = window.innerWidth;
    stageX = window.innerWidth > 860 ? 2 : 0;
    let off = 0;
    SEGMENTS.forEach(s => { 
      s.start = off * vh; 
      off += s.w; 
      s.end = off * vh; 
    });
    totalW = off;
    track.style.height = (totalW * vh + vh) + 'px';
    read();
  }

  function jumpTo(i) {
    const seg = SECTIONS[i]._seg;
    window.scrollTo({ 
      top: seg.start + (seg.end - seg.start) * 0.45, 
      behavior: reduce ? 'auto' : 'smooth' 
    });
  }

  function loadClip(s) {
    if (reduce || s.loading || !s.clip) return;
    s.loading = true;
    const url = (isMobile() && s.clipM) ? s.clipM : s.clip;
    fetch(url).then(r => r.ok ? r.blob() : Promise.reject(new Error('404')))
      .then(blob => {
        const v = document.createElement('video');
        v.className = 'sw-scene__video';
        v.muted = true; 
        v.playsInline = true; 
        v.preload = 'auto';
        v.setAttribute('muted', ''); 
        v.setAttribute('playsinline', '');
        v.src = URL.createObjectURL(blob);
        v.addEventListener('loadedmetadata', () => { s.ready = true; read(); });
        v.addEventListener('seeked', () => { s.el.classList.add('has-clip'); }, { once: true });
        v.addEventListener('loadeddata', () => { try { v.pause(); } catch (e) {} if (userReady) primeVideo(v); });
        s.el.appendChild(v); 
        s.video = v; 
        s.hasClip = true;
      }).catch(() => { s.loading = false; });
  }

  function read() {
    const y = window.scrollY || window.pageYOffset;
    const fade = CROSSFADE * vh;
    let ci = 0;
    for (let i = 0; i < NSEG; i++) {
      if (y >= SEGMENTS[i].start) ci = i;
    }

    for (let i = 0; i < NSEG; i++) {
      const s = SEGMENTS[i];
      if (y > s.start - 1.8 * vh && y < s.end + 1.8 * vh) loadClip(s);
      const local = clamp((y - s.start) / (s.end - s.start), 0, 1);
      s.target = s.linger ? lingerEase(local, s.linger) : local;
      
      let outside = 0;
      if (y < s.start) outside = s.start - y; 
      else if (y > s.end) outside = y - s.end;
      
      const op = smooth(1 - outside / fade);
      s.el.style.opacity = op; 
      s.visible = op > 0.001;
      s.el.style.zIndex = (i === ci) ? '120' : String(100 + Math.round(op * 10));
      
      if (!s.hasClip || !s.ready) {
        const sc = reduce ? 1 : 1.02 + local * 0.10;
        s.img.style.transform = `translateX(${stageX}vw) scale(${sc.toFixed(3)})`;
      }
    }

    for (let i = 0; i < N; i++) {
      const seg = SECTIONS[i]._seg;
      const pr = clamp((y - seg.start) / (seg.end - seg.start), 0, 1);
      const before = y < seg.start, after = y > seg.end;
      let cop;
      if (i === 0) cop = after ? 0 : smooth(1 - pr / 0.68);
      else if (i === N - 1) cop = before ? 0 : smooth(pr / 0.45);
      else cop = (before || after) ? 0 : smooth(1 - Math.abs(pr - 0.5) / 0.48);
      
      const c = copies[i];
      c.style.opacity = cop;
      c.style.transform = reduce ? 'none' : `translateY(${(0.5 - pr) * 3}vh)`;
      c.style.pointerEvents = cop > 0.5 ? 'auto' : 'none';
    }

    const cur = SEGMENTS[ci];
    const near = clamp(cur.kind === 'dive' ? cur.si
      : (((y - cur.start) / (cur.end - cur.start)) > 0.5 ? cur.si + 1 : cur.si), 0, N - 1);
      
    if (near !== activeIndex) {
      activeIndex = near;
      dots.forEach((d, k) => d.classList.toggle('is-active', k === near));
      nav.querySelectorAll('.sw-nav__item').forEach((n, k) => n.classList.toggle('is-active', k === near));
      container.style.setProperty('--sw-accent', SECTIONS[near].accent || '#0050FF');
    }
    scrollbarFill.style.transform = `scaleX(${clamp(y / (totalW * vh))})`;
    hint.style.opacity = clamp(1 - y / (0.45 * vh));
    if (particles) particles.style.transform = `translate3d(0, ${-y * 0.04}px, 0)`;
    ticking = false;
  }

  function raf() {
    const eps = isMobile() ? 0.02 : 0.008;
    for (let i = 0; i < NSEG; i++) {
      const s = SEGMENTS[i];
      if (!s.hasClip || !s.ready || !s.video) continue;
      if (s.video.seeking) continue;
      if (!s.visible && Math.abs(s.cur - s.target) < 0.002) continue;
      s.cur += (s.target - s.cur) * (reduce ? 1 : 0.18);
      const dur = s.video.duration || 1;
      const t = clamp(s.cur, 0, 0.999) * dur;
      if (Math.abs(s.video.currentTime - t) > eps) { 
        try { s.video.currentTime = t; } catch (e) {} 
      }
    }
    requestAnimationFrame(raf);
  }

  let userReady = false;
  function primeVideo(v) {
    if (!isMobile() || !v) return;
    try { 
      const p = v.play(); 
      if (p && p.then) p.then(() => { try { v.pause(); } catch (e) {} }).catch(() => {}); 
    } catch (e) {}
  }
  
  function onFirstGesture() {
    if (userReady) return;
    userReady = true;
    SEGMENTS.forEach(s => primeVideo(s.video));
  }
  window.addEventListener('pointerdown', onFirstGesture, { once: true, passive: true });
  window.addEventListener('touchstart', onFirstGesture, { once: true, passive: true });

  seedParticles(particles, reduce || coarse);
  window.addEventListener('scroll', () => { 
    if (!ticking) { 
      ticking = true; 
      requestAnimationFrame(read); 
    } 
  }, { passive: true });

  function onResize() {
    if (coarse && window.innerWidth === laidOutW) return;
    layout();
  }
  window.addEventListener('resize', onResize);
  window.addEventListener('orientationchange', layout);
  window.addEventListener('load', layout);
  
  layout();
  requestAnimationFrame(raf);

  // Helpers
  function el(tag, cls) { const n = document.createElement(tag); if (cls) n.className = cls; return n; }
  function pad(n) { return String(n).padStart(2, '0'); }
  function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
  function ctaBtns(cta) {
    let h = '';
    if (cta.primary) h += `<a class="sw-btn sw-btn--primary" href="${esc(cta.primary.href || '#')}">${esc(cta.primary.label)}</a>`;
    if (cta.secondary) h += `<a class="sw-btn sw-btn--ghost" href="${esc(cta.secondary.href || '#')}">${esc(cta.secondary.label)}</a>`;
    return h;
  }
}

function seedParticles(host, reduce) {
  if (!host || reduce) return;
  const kinds = ['dot', 'dot', 'ring'];
  const seeds = [7, 23, 41, 58, 71, 88, 12, 34, 52, 66, 83, 95, 18, 29, 47, 63, 77, 91, 5, 38, 55, 69, 82, 97];
  for (let k = 0; k < 20; k++) {
    const s = document.createElement('span');
    s.className = 'sw-pt sw-pt--' + kinds[k % kinds.length];
    s.style.left = seeds[k % seeds.length] + 'vw';
    s.style.top = ((seeds[(k * 3) % seeds.length] * 1.3) % 100) + 'vh';
    s.style.setProperty('--sw-sc', (0.45 + ((seeds[(k * 5) % seeds.length] % 60) / 60) * 1.1).toFixed(2));
    const dur = 18 + (seeds[(k * 7) % seeds.length] % 20);
    s.style.animationDuration = dur + 's';
    s.style.animationDelay = (-(seeds[(k * 2) % seeds.length] % dur)) + 's';
    host.appendChild(s);
  }
}

function injectCSS() {
  if (document.getElementById('sw-css')) return;
  const css = `
  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800;900&family=Plus+Jakarta+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=JetBrains+Mono:wght@400;500;600;700&display=swap');

  .sw-root {
    --sw-bg: #FFFFFF;
    --sw-surface: #F8FAFC;
    --sw-card: rgba(255, 255, 255, 0.94);
    --sw-ink: #0F172A;
    --sw-ink-soft: #475569;
    --sw-accent: #0050FF;
    --sw-cyan: #0284C7;
    --sw-emerald: #10B981;
    --sw-border: rgba(15, 23, 42, 0.08);
    --sw-font-display: 'Outfit', -apple-system, BlinkMacSystemFont, sans-serif;
    --sw-font-body: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
    --sw-font-mono: 'JetBrains Mono', monospace;
    color: var(--sw-ink);
    font-family: var(--sw-font-body);
  }

  html, body {
    margin: 0;
    padding: 0;
    background: #FFFFFF;
    color: var(--sw-ink);
    overflow-x: hidden;
    font-family: var(--sw-font-body);
    -webkit-font-smoothing: antialiased;
  }

  .sw-sky {
    position: fixed;
    inset: 0;
    z-index: 0;
    overflow: hidden;
    pointer-events: none;
    background: #FFFFFF;
  }

  .sw-sky__grad {
    position: absolute;
    inset: -10%;
    background: radial-gradient(circle at 65% 25%, rgba(0, 80, 255, 0.04) 0%, rgba(2, 132, 199, 0.02) 45%, #FFFFFF 75%);
  }

  .sw-sky__glow {
    position: absolute;
    inset: 0;
    background: radial-gradient(circle at 20% 80%, rgba(0, 80, 255, 0.03) 0%, transparent 60%);
  }

  .sw-sky__grid {
    position: absolute;
    inset: 0;
    background-image: radial-gradient(rgba(15, 23, 42, 0.03) 1px, transparent 1px);
    background-size: 32px 32px;
    opacity: 0.7;
  }

  .sw-particles {
    position: absolute;
    inset: -6% -2%;
    will-change: transform;
  }

  .sw-pt {
    position: absolute;
    width: 8px;
    height: 8px;
    transform: scale(var(--sw-sc, 1));
    opacity: 0;
    animation: sw-drift linear infinite;
  }

  .sw-pt::before {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: 50%;
  }

  .sw-pt--dot::before {
    background: radial-gradient(circle at 35% 30%, #38BDF8, #0050FF 80%);
    box-shadow: 0 0 8px rgba(56, 189, 248, 0.4);
  }

  .sw-pt--ring::before {
    background: transparent;
    border: 1.5px solid rgba(0, 80, 255, 0.3);
  }

  @keyframes sw-drift {
    0% { opacity: 0; transform: scale(var(--sw-sc)) translate(0, 8vh) rotate(0deg); }
    15% { opacity: 0.5; }
    85% { opacity: 0.35; }
    100% { opacity: 0; transform: scale(var(--sw-sc)) translate(4vw, -16vh) rotate(180deg); }
  }

  .sw-scrollbar {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    height: 3px;
    z-index: 70;
    background: rgba(15, 23, 42, 0.06);
  }

  .sw-scrollbar span {
    display: block;
    height: 100%;
    width: 100%;
    transform-origin: 0 50%;
    transform: scaleX(0);
    background: linear-gradient(90deg, #0050FF 0%, #0284C7 50%, #10B981 100%);
    box-shadow: 0 0 10px rgba(0, 80, 255, 0.4);
  }

  /* Top Navigation Bar - Clean Frosted Glass */
  .sw-topbar {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    z-index: 60;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: clamp(14px, 1.8vw, 20px) clamp(20px, 4.5vw, 60px);
    background: rgba(255, 255, 255, 0.88);
    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px);
    border-bottom: 1px solid rgba(15, 23, 42, 0.06);
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.03);
  }

  .sw-brand {
    display: flex;
    align-items: center;
    gap: 10px;
    text-decoration: none;
    color: #0F172A;
  }

  .sw-brand__logo {
    height: clamp(34px, 30px + 0.6vw, 42px);
    width: auto;
    display: block;
    object-fit: contain;
  }

  .sw-brand__mark {
    width: 26px;
    height: 26px;
    border-radius: 8px;
    background: linear-gradient(135deg, #0050FF 0%, #0284C7 100%);
    box-shadow: 0 0 14px rgba(0, 80, 255, 0.3);
  }

  .sw-brand__name {
    font-family: var(--sw-font-display);
    font-weight: 800;
    font-size: 1.15rem;
    letter-spacing: -0.02em;
    color: #0F172A;
  }

  .sw-nav {
    display: flex;
    gap: 4px;
    padding: 4px 6px;
    background: rgba(241, 245, 249, 0.85);
    backdrop-filter: blur(12px);
    border: 1px solid rgba(15, 23, 42, 0.06);
    border-radius: 9999px;
  }

  .sw-nav__item {
    font-family: var(--sw-font-display);
    font-size: 0.82rem;
    font-weight: 600;
    color: #64748B;
    border: 0;
    background: transparent;
    cursor: pointer;
    padding: 6px 14px;
    border-radius: 9999px;
    transition: all 0.2s ease;
  }

  .sw-nav__item:hover {
    color: #0F172A;
  }

  .sw-nav__item.is-active {
    color: #FFFFFF;
    background: #0050FF;
    box-shadow: 0 2px 10px rgba(0, 80, 255, 0.35);
  }

  .sw-top-actions {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  .sw-top-link {
    font-family: var(--sw-font-display);
    font-size: 0.88rem;
    font-weight: 600;
    color: #475569;
    text-decoration: none;
    transition: color 0.2s ease;
    padding: 6px 10px;
    border-radius: 9999px;
  }

  .sw-top-link:hover, .sw-top-link.is-active {
    color: #0050FF;
  }

  /* Reference-matching dark pill CTA */
  .sw-topcta {
    text-decoration: none;
    font-family: var(--sw-font-display);
    font-weight: 700;
    font-size: 0.88rem;
    color: #FFFFFF;
    background: #0F172A;
    padding: 10px 22px;
    border-radius: 9999px;
    white-space: nowrap;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
    box-shadow: 0 4px 14px rgba(15, 23, 42, 0.15);
  }

  .sw-topcta:hover {
    background: #0050FF;
    transform: translateY(-2px);
    box-shadow: 0 8px 22px rgba(0, 80, 255, 0.35);
  }

  .sw-btn-arrow {
    transition: transform 0.2s ease;
  }

  .sw-topcta:hover .sw-btn-arrow {
    transform: translateX(3px);
  }

  /* Stage & Top Gradient Fog Mask */
  .sw-stage {
    position: fixed;
    inset: 0;
    z-index: 10;
    pointer-events: none;
  }

  .sw-top-mask {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: clamp(140px, 32vh, 320px);
    background: linear-gradient(to bottom, #FFFFFF 0%, rgba(255, 255, 255, 0.92) 28%, rgba(255, 255, 255, 0.6) 65%, transparent 100%);
    pointer-events: none;
    z-index: 15;
  }

  .sw-scene {
    position: absolute;
    inset: 0;
    opacity: 0;
    overflow: hidden;
    will-change: opacity;
  }

  .sw-scene__video, .sw-scene__still {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center 30%;
    filter: brightness(1.02) contrast(1.03);
  }

  .sw-scene__still {
    will-change: transform;
    transition: transform 0.1s ease-out;
  }

  .sw-scene.has-clip .sw-scene__still {
    opacity: 0;
  }

  .sw-scene__video {
    z-index: 1;
  }

  /* Pinned Editorial Card Layer */
  .sw-copylayer {
    position: fixed;
    inset: 0;
    z-index: 20;
    pointer-events: none;
  }

  .sw-copy {
    position: absolute;
    left: clamp(20px, 4.5vw, 64px);
    top: 50%;
    transform: translateY(-50%);
    width: min(48vw, 580px);
    opacity: 0;
    will-change: opacity, transform;
    background: rgba(255, 255, 255, 0.86);
    backdrop-filter: blur(28px);
    -webkit-backdrop-filter: blur(28px);
    border: 1px solid rgba(255, 255, 255, 0.95);
    border-radius: 28px;
    padding: clamp(24px, 3vw, 40px);
    box-shadow: 0 24px 60px -15px rgba(15, 23, 42, 0.12), 0 0 1px rgba(0,0,0,0.06);
  }

  /* Social Proof Avatar Pill (Scene 1) */
  .sw-social-proof-pill {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    background: #FFFFFF;
    border: 1px solid rgba(15, 23, 42, 0.08);
    padding: 4px 12px 4px 6px;
    border-radius: 9999px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.04);
    margin-bottom: 16px;
  }

  .sw-avatar-group {
    display: flex;
    align-items: center;
  }

  .sw-avatar {
    width: 24px;
    height: 24px;
    border-radius: 50%;
    color: #FFFFFF;
    font-size: 0.62rem;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 2px solid #FFFFFF;
    margin-left: -6px;
  }

  .sw-avatar:first-child {
    margin-left: 0;
  }

  .sw-proof-text {
    font-family: var(--sw-font-display);
    font-size: 0.78rem;
    font-weight: 700;
    color: #334155;
  }

  .sw-copy__badge {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-family: var(--sw-font-mono);
    font-size: 0.74rem;
    font-weight: 700;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: #0050FF;
    background: rgba(0, 80, 255, 0.08);
    border: 1px solid rgba(0, 80, 255, 0.2);
    padding: 5px 12px;
    border-radius: 9999px;
    margin-bottom: 12px;
  }

  .sw-badge-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #0050FF;
    box-shadow: 0 0 6px rgba(0, 80, 255, 0.6);
    animation: sw-pulse 2s infinite ease-in-out;
  }

  @keyframes sw-pulse {
    0%, 100% { transform: scale(1); opacity: 1; }
    50% { transform: scale(1.4); opacity: 0.5; }
  }

  .sw-copy__eyebrow {
    display: block;
    font-family: var(--sw-font-display);
    font-weight: 700;
    font-size: 0.82rem;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: #0284C7;
    margin-bottom: 8px;
  }

  .sw-copy__title {
    font-family: var(--sw-font-display);
    font-weight: 800;
    color: #0F172A;
    font-size: clamp(2rem, 3.4vw, 3.1rem);
    line-height: 1.1;
    letter-spacing: -0.035em;
    margin: 0 0 14px 0;
    text-wrap: balance;
  }

  .sw-copy__body {
    margin: 0;
    font-size: clamp(0.98rem, 1.1vw, 1.12rem);
    line-height: 1.65;
    color: #475569;
    max-width: 48ch;
  }

  .sw-copy__tags {
    list-style: none;
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin: 20px 0 0 0;
    padding: 0;
  }

  .sw-copy__tags li {
    font-family: var(--sw-font-mono);
    font-size: 0.76rem;
    font-weight: 600;
    color: #334155;
    padding: 6px 14px;
    border-radius: 9999px;
    background: #FFFFFF;
    border: 1px solid rgba(15, 23, 42, 0.08);
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.03);
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }

  .sw-tag-dot {
    color: #10B981;
    font-size: 0.7em;
  }

  .sw-copy__cta {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    margin-top: 24px;
    pointer-events: auto;
  }

  .sw-btn {
    text-decoration: none;
    font-family: var(--sw-font-display);
    font-weight: 700;
    font-size: 0.95rem;
    padding: 14px 28px;
    border-radius: 9999px;
    transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
  }

  .sw-btn--primary {
    color: #FFFFFF;
    background: #0F172A;
    box-shadow: 0 4px 16px rgba(15, 23, 42, 0.2);
  }

  .sw-btn--primary:hover {
    background: #0050FF;
    transform: translateY(-2px);
    box-shadow: 0 8px 24px rgba(0, 80, 255, 0.4);
  }

  .sw-btn--ghost {
    color: #0F172A;
    background: #FFFFFF;
    border: 1px solid rgba(15, 23, 42, 0.12);
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.04);
  }

  .sw-btn--ghost:hover {
    background: #F8FAFC;
    border-color: rgba(15, 23, 42, 0.25);
    transform: translateY(-2px);
  }

  /* Right Route Indicator */
  .sw-route {
    position: fixed;
    right: clamp(14px, 2.4vw, 32px);
    top: 50%;
    z-index: 40;
    transform: translateY(-50%);
    display: flex;
    flex-direction: column;
    gap: 24px;
    padding: 18px 10px;
  }

  .sw-route::before {
    content: "";
    position: absolute;
    left: 50%;
    top: 24px;
    bottom: 24px;
    width: 2px;
    transform: translateX(-50%);
    background: rgba(15, 23, 42, 0.1);
  }

  .sw-route__dot {
    position: relative;
    border: 0;
    background: transparent;
    cursor: pointer;
    width: 16px;
    height: 16px;
    display: grid;
    place-items: center;
    padding: 0;
  }

  .sw-route__dot i {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: rgba(15, 23, 42, 0.25);
    transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
  }

  .sw-route__dot:hover i {
    transform: scale(1.3);
    background: #0050FF;
  }

  .sw-route__dot.is-active i {
    background: #0050FF;
    transform: scale(1.5);
    box-shadow: 0 0 0 4px rgba(0, 80, 255, 0.25);
  }

  .sw-route__label {
    position: absolute;
    right: 26px;
    top: 50%;
    transform: translateY(-50%) translateX(8px);
    white-space: nowrap;
    font-family: var(--sw-font-display);
    font-size: 0.78rem;
    font-weight: 700;
    color: #0F172A;
    background: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(12px);
    padding: 5px 12px;
    border-radius: 9999px;
    opacity: 0;
    pointer-events: none;
    transition: all 0.25s ease;
    border: 1px solid rgba(15, 23, 42, 0.08);
    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.08);
  }

  .sw-route__dot:hover .sw-route__label,
  .sw-route__dot.is-active .sw-route__label {
    opacity: 1;
    transform: translateY(-50%) translateX(0);
  }

  .sw-hint {
    position: fixed;
    left: 50%;
    bottom: 28px;
    z-index: 30;
    transform: translateX(-50%);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    font-family: var(--sw-font-mono);
    font-size: 0.74rem;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: #64748B;
    transition: opacity 0.3s ease;
  }

  .sw-hint i {
    width: 22px;
    height: 34px;
    border-radius: 12px;
    border: 2px solid rgba(15, 23, 42, 0.2);
    position: relative;
    background: rgba(255, 255, 255, 0.8);
    backdrop-filter: blur(8px);
  }

  .sw-hint i::after {
    content: "";
    position: absolute;
    left: 50%;
    top: 7px;
    width: 4px;
    height: 7px;
    border-radius: 2px;
    background: #0050FF;
    transform: translateX(-50%);
    animation: sw-wheel 1.8s ease-in-out infinite;
  }

  @keyframes sw-wheel {
    0% { opacity: 0; top: 6px; }
    40% { opacity: 1; }
    100% { opacity: 0; top: 18px; }
  }

  .sw-track {
    position: relative;
    z-index: 1;
    width: 100%;
    pointer-events: none;
  }

  @media (max-width: 860px) {
    .sw-nav { display: none; }
    .sw-copy {
      left: clamp(16px, 5vw, 32px);
      right: clamp(16px, 5vw, 32px);
      top: auto;
      bottom: calc(clamp(32px, 8dvh, 72px) + env(safe-area-inset-bottom));
      transform: none;
      width: auto;
      max-width: 580px;
      padding: 24px;
    }
    .sw-copy__title {
      font-size: clamp(1.75rem, 6.5vw, 2.4rem);
    }
    .sw-copy__body {
      max-width: none;
      font-size: clamp(0.92rem, 3.4vw, 1.05rem);
    }
    .sw-scene__video, .sw-scene__still {
      object-position: center 25%;
    }
    .sw-hint {
      bottom: calc(16px + env(safe-area-inset-bottom));
    }
    .sw-route {
      gap: 16px;
      right: 8px;
    }
    .sw-route__label {
      display: none;
    }
  }

  @media (hover: none) and (pointer: coarse) {
    .sw-route { padding: 12px 4px; }
    .sw-route__dot { width: 28px; height: 28px; }
    .sw-btn { padding: 15px 28px; }
  }

  @media (prefers-reduced-motion: reduce) {
    .sw-hint i::after { animation: none; }
    .sw-pt { display: none; }
  }
  `;

  const style = document.createElement('style'); 
  style.id = 'sw-css';
  style.textContent = css;
  document.head.appendChild(style);
}

if (typeof module !== 'undefined' && module.exports) module.exports = { mountLetsScroll };
if (typeof window !== 'undefined') window.mountLetsScroll = mountLetsScroll;
