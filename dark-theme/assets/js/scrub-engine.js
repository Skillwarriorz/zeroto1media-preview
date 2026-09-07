/* ============================================================================
   ZERO TO ONE MEDIA — lets-scroll 3D World Engine (Dark-Tech Edition)
   Deep Cybernetic Diorama & Camera-Flight Architecture
   Palette: Onyx Black (#07090E), Neon Blue (#0050FF), Cyan Glow (#38BDF8)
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
  container.classList.add('sw-root', 'sw-theme-dark');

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
        accent: SECTIONS[i + 1].accent || '#38BDF8', 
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
    brand.href = (config.brand.href || 'index.html');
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
    c.href = config.cta.href || 'contact.html';
    c.innerHTML = `<span>${config.cta.label}</span> <svg class="sw-btn-arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>`;
    headerActions.appendChild(c);
  }
  topbar.appendChild(headerActions);

  const stage = el('div', 'sw-stage');
  const topMask = el('div', 'sw-top-mask');
  stage.appendChild(topMask);

  const copylayer = el('div', 'sw-copylayer');
  const route = el('nav', 'sw-route');
  const hint = el('div', 'sw-hint');
  hint.innerHTML = '<i></i><span>SCROLL TO EXPLORE ARCHITECTURE</span>';

  const track = el('div', 'sw-track');

  container.appendChild(sky);
  container.appendChild(stage);
  container.appendChild(copylayer);
  container.appendChild(scrollbar);
  container.appendChild(topbar);
  if (config.route !== false) container.appendChild(route);
  if (config.hint !== false) container.appendChild(hint);
  container.appendChild(track);

  // Build Scenes & Navigation Dots
  const sceneEls = [];
  const navItems = [];
  const routeDots = [];
  const copyEls = [];

  SEGMENTS.forEach((seg, k) => {
    const s = el('div', 'sw-scene');
    seg.el = s;

    // Background video or still image
    if (seg.clip) {
      s.classList.add('has-clip');
      const v = document.createElement('video');
      v.className = 'sw-scene__video';
      v.muted = true;
      v.playsInline = true;
      v.preload = 'auto';
      v.setAttribute('aria-hidden', 'true');
      seg.video = v;
      s.appendChild(v);
    }
    if (seg.still) {
      const img = document.createElement('img');
      img.className = 'sw-scene__still';
      img.alt = '';
      img.setAttribute('aria-hidden', 'true');
      seg.img = img;
      s.appendChild(img);
    }
    stage.appendChild(s);
    sceneEls.push(s);
  });

  SECTIONS.forEach((sec, i) => {
    // Top Nav button
    const nb = el('button', 'sw-nav__item');
    nb.type = 'button';
    nb.textContent = sec.nav || sec.title || `0${i+1}`;
    nb.addEventListener('click', () => jumpToSection(i));
    nav.appendChild(nb);
    navItems.push(nb);

    // Right HUD Route Dot
    const rdot = el('button', 'sw-route__dot');
    rdot.type = 'button';
    rdot.setAttribute('aria-label', `Navigate to ${sec.title || 'Scene ' + (i+1)}`);
    rdot.innerHTML = `<i></i><span class="sw-route__label">${sec.title}</span>`;
    rdot.addEventListener('click', () => jumpToSection(i));
    route.appendChild(rdot);
    routeDots.push(rdot);

    // Glass Copy Card
    const c = el('article', 'sw-copy');
    
    // Eyebrow & Badging
    if (sec.badge) {
      const b = el('div', 'sw-copy__badge');
      b.innerHTML = `<span class="sw-badge-dot"></span><span>${sec.badge}</span>`;
      c.appendChild(b);
    } else if (sec.eyebrow) {
      const ey = el('span', 'sw-copy__eyebrow');
      ey.textContent = sec.eyebrow;
      c.appendChild(ey);
    }

    if (sec.title) {
      const h = el('h2', 'sw-copy__title');
      h.innerHTML = sec.title;
      c.appendChild(h);
    }
    if (sec.body) {
      const p = el('p', 'sw-copy__body');
      p.innerHTML = sec.body;
      c.appendChild(p);
    }
    if (sec.tags && sec.tags.length) {
      const ul = el('ul', 'sw-copy__tags');
      sec.tags.forEach(t => {
        const li = el('li');
        li.innerHTML = `<span class="sw-tag-dot">✦</span> ${t}`;
        ul.appendChild(li);
      });
      c.appendChild(ul);
    }
    if (sec.primaryCta || sec.ghostCta) {
      const ctaWrap = el('div', 'sw-copy__cta');
      if (sec.primaryCta) {
        const a = el('a', 'sw-btn sw-btn--primary');
        a.href = sec.primaryCta.href || 'contact.html';
        a.textContent = sec.primaryCta.label;
        ctaWrap.appendChild(a);
      }
      if (sec.ghostCta) {
        const a2 = el('a', 'sw-btn sw-btn--ghost');
        a2.href = sec.ghostCta.href || 'services.html';
        a2.textContent = sec.ghostCta.label;
        ctaWrap.appendChild(a2);
      }
      c.appendChild(ctaWrap);
    }
    copylayer.appendChild(c);
    copyEls.push(c);
    sec._copyEl = c;
  });

  // Track height calculation
  let cumWeight = 0;
  SEGMENTS.forEach(seg => {
    seg.startW = cumWeight;
    cumWeight += seg.w;
    seg.endW = cumWeight;
  });
  const totalWeight = cumWeight;

  function updateSources() {
    const mobile = isMobile();
    SEGMENTS.forEach(seg => {
      const clipSrc = (mobile && seg.clipM) ? seg.clipM : seg.clip;
      const stillSrc = (mobile && seg.stillM) ? seg.stillM : seg.still;
      if (seg.video && clipSrc && seg.video.src !== clipSrc && !seg.video.src.endsWith(clipSrc)) {
        seg.video.src = clipSrc;
        seg.video.load();
      }
      if (seg.img && stillSrc && seg.img.src !== stillSrc && !seg.img.src.endsWith(stillSrc)) {
        seg.img.src = stillSrc;
      }
    });
  }
  updateSources();
  window.addEventListener('resize', updateSources);

  // Background Particles (Glowing cyan/blue data dust)
  if (!reduce) {
    const ptCount = 28;
    for (let i = 0; i < ptCount; i++) {
      const p = el('div', 'sw-pt');
      p.style.left = (Math.random() * 100) + '%';
      p.style.top = (Math.random() * 100) + '%';
      p.style.animationDelay = (Math.random() * 8) + 's';
      p.style.animationDuration = (8 + Math.random() * 12) + 's';
      particles.appendChild(p);
    }
  }

  // Calculate Layout & Scroll Bounds
  let trackHeight = 0;
  function updateMetrics() {
    const vh = window.innerHeight;
    trackHeight = Math.max(vh * totalWeight, vh * 2);
    track.style.height = trackHeight + 'px';
  }
  updateMetrics();
  window.addEventListener('resize', updateMetrics);

  // Navigation Jump Helper
  function jumpToSection(index) {
    const sec = SECTIONS[index];
    if (!sec || !sec._seg) return;
    const targetP = (sec._seg.startW + (sec._seg.w * 0.18)) / totalWeight;
    const maxScroll = trackHeight - window.innerHeight;
    window.scrollTo({
      top: targetP * maxScroll,
      behavior: 'smooth'
    });
  }

  // Primary Scroll Engine Loop (rAF Scrubbing)
  let lastP = -1;
  let activeSecIdx = 0;

  function onScroll() {
    const maxScroll = trackHeight - window.innerHeight;
    if (maxScroll <= 0) return;
    const y = Math.max(0, Math.min(window.scrollY, maxScroll));
    const p = y / maxScroll;

    if (Math.abs(p - lastP) < 0.0001) return;
    lastP = p;

    // Progress Bar
    scrollbarFill.style.transform = `scaleX(${p})`;

    // Hint Fade
    if (p > 0.03) {
      hint.style.opacity = '0';
      hint.style.pointerEvents = 'none';
    } else {
      hint.style.opacity = '1';
    }

    const currentW = p * totalWeight;

    // Evaluate Segments
    SEGMENTS.forEach((seg, k) => {
      const sStart = seg.startW;
      const sEnd = seg.endW;
      const inRange = currentW >= sStart && currentW <= sEnd;
      const segP = inRange ? (currentW - sStart) / (sEnd - sStart) : (currentW < sStart ? 0 : 1);

      // Scene Opacity (Crossfade with neighbors)
      let opacity = 0;
      if (inRange) {
        opacity = 1;
        // Fade in at head
        if (segP < CROSSFADE && k > 0) {
          opacity = segP / CROSSFADE;
        }
        // Fade out at tail
        else if (segP > (1 - CROSSFADE) && k < NSEG - 1) {
          opacity = (1 - segP) / CROSSFADE;
        }
      } else if (currentW < sStart && (sStart - currentW) < (CROSSFADE * totalWeight) && k > 0) {
        opacity = Math.max(0, 1 - (sStart - currentW) / (CROSSFADE * totalWeight));
      } else if (currentW > sEnd && (currentW - sEnd) < (CROSSFADE * totalWeight) && k < NSEG - 1) {
        opacity = Math.max(0, 1 - (currentW - sEnd) / (CROSSFADE * totalWeight));
      }

      seg.el.style.opacity = opacity.toFixed(3);
      seg.el.style.pointerEvents = opacity > 0.5 ? 'auto' : 'none';

      // Still Image Parallax Scale
      if (seg.img && opacity > 0.01) {
        const scale = 1.0 + (segP * 0.08);
        const transY = (segP - 0.5) * -18;
        seg.img.style.transform = `scale(${scale.toFixed(4)}) translateY(${transY.toFixed(2)}px)`;
      }

      // Video Frame Scrub
      if (seg.video && seg.video.duration && opacity > 0.01) {
        const targetTime = Math.max(0, Math.min(seg.video.duration, segP * seg.video.duration));
        if (Math.abs(seg.video.currentTime - targetTime) > 0.04) {
          seg.video.currentTime = targetTime;
        }
      }
    });

    // Evaluate Copy Cards & Navigation Active State
    SECTIONS.forEach((sec, i) => {
      const seg = sec._seg;
      const cEl = sec._copyEl;
      if (!seg || !cEl) return;

      const sStart = seg.startW;
      const sEnd = seg.endW;
      const sLen = sEnd - sStart;
      const sP = (currentW - sStart) / sLen;

      let cOpacity = 0;
      let cTransY = 30;

      // In dive zone
      if (sP >= 0 && sP <= 1) {
        activeSecIdx = i;
        if (sP < 0.25) {
          // Entrance
          const t = sP / 0.25;
          cOpacity = t;
          cTransY = 30 * (1 - t);
        } else if (sP <= (1 - 0.25)) {
          // Centered & full
          cOpacity = 1;
          cTransY = 0;
        } else {
          // Exit
          const t = (sP - (1 - 0.25)) / 0.25;
          cOpacity = 1 - t;
          cTransY = -30 * t;
        }
      } else if (sP < 0 && sP > -0.2) {
        // Approaching
        const t = (sP + 0.2) / 0.2;
        cOpacity = t * 0.4;
        cTransY = 30 + (1 - t) * 20;
      }

      cEl.style.opacity = cOpacity.toFixed(3);
      cEl.style.transform = `translateY(calc(-50% + ${cTransY.toFixed(1)}px))`;
      cEl.style.pointerEvents = cOpacity > 0.6 ? 'auto' : 'none';
    });

    // Update Nav & Route Indicators
    navItems.forEach((nb, i) => {
      nb.classList.toggle('is-active', i === activeSecIdx);
    });
    routeDots.forEach((rd, i) => {
      rd.classList.toggle('is-active', i === activeSecIdx);
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Keyboard navigation
  window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'PageDown') {
      if (activeSecIdx < N - 1) {
        e.preventDefault();
        jumpToSection(activeSecIdx + 1);
      }
    } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
      if (activeSecIdx > 0) {
        e.preventDefault();
        jumpToSection(activeSecIdx - 1);
      }
    }
  });
}

function el(tag, cls) {
  const d = document.createElement(tag);
  if (cls) d.className = cls;
  return d;
}

function injectCSS() {
  if (document.getElementById('sw-dark-css')) return;
  const css = `
  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800;900&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap');

  :root {
    --sw-font-display: 'Outfit', -apple-system, BlinkMacSystemFont, sans-serif;
    --sw-font-body: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
    --sw-font-mono: 'JetBrains Mono', monospace;
  }

  .sw-root {
    position: relative;
    width: 100%;
    min-height: 100vh;
    background: #07090E;
    color: #FFFFFF;
    font-family: var(--sw-font-body);
    -webkit-font-smoothing: antialiased;
    overflow-x: hidden;
  }

  /* Atmospheric Cyber Layers */
  .sw-sky {
    position: fixed;
    inset: 0;
    z-index: 0;
    pointer-events: none;
    overflow: hidden;
  }

  .sw-sky__grad {
    position: absolute;
    inset: 0;
    background: radial-gradient(circle at 50% 20%, #0D162B 0%, #07090E 70%);
  }

  .sw-sky__glow {
    position: absolute;
    top: -10%;
    left: 20%;
    width: 60vw;
    height: 60vh;
    background: radial-gradient(circle, rgba(0, 80, 255, 0.18) 0%, transparent 70%);
    filter: blur(80px);
  }

  .sw-sky__grid {
    position: absolute;
    inset: 0;
    background-image: 
      linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px);
    background-size: 60px 60px;
    mask-image: radial-gradient(circle at 50% 50%, black 30%, transparent 80%);
    -webkit-mask-image: radial-gradient(circle at 50% 50%, black 30%, transparent 80%);
  }

  .sw-particles {
    position: absolute;
    inset: 0;
  }

  .sw-pt {
    position: absolute;
    width: 3px;
    height: 3px;
    border-radius: 50%;
    background: #38BDF8;
    box-shadow: 0 0 10px #38BDF8;
    opacity: 0;
    animation: sw-float linear infinite;
  }

  @keyframes sw-float {
    0% { transform: translateY(0) scale(0.5); opacity: 0; }
    20% { opacity: 0.8; }
    80% { opacity: 0.8; }
    100% { transform: translateY(-160px) scale(1.2); opacity: 0; }
  }

  /* Progress Scroller */
  .sw-scrollbar {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    height: 3px;
    z-index: 100;
    background: rgba(255, 255, 255, 0.08);
  }

  .sw-scrollbar span {
    display: block;
    height: 100%;
    width: 100%;
    transform-origin: 0 50%;
    transform: scaleX(0);
    background: linear-gradient(90deg, #0050FF 0%, #38BDF8 50%, #10B981 100%);
    box-shadow: 0 0 12px rgba(56, 189, 248, 0.6);
  }

  /* Top Navigation Bar - Dark Frosted Cyber Glass */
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
    background: rgba(7, 9, 14, 0.85);
    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px);
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    box-shadow: 0 4px 30px rgba(0, 0, 0, 0.5);
  }

  .sw-brand {
    display: flex;
    align-items: center;
    gap: 10px;
    text-decoration: none;
    color: #FFFFFF;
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
    background: linear-gradient(135deg, #0050FF 0%, #38BDF8 100%);
    box-shadow: 0 0 14px rgba(0, 80, 255, 0.5);
  }

  .sw-brand__name {
    font-family: var(--sw-font-display);
    font-weight: 800;
    font-size: 1.15rem;
    letter-spacing: -0.02em;
    color: #FFFFFF;
  }

  .sw-nav {
    display: flex;
    gap: 4px;
    padding: 4px 6px;
    background: rgba(18, 24, 40, 0.85);
    backdrop-filter: blur(12px);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 9999px;
  }

  .sw-nav__item {
    font-family: var(--sw-font-display);
    font-size: 0.82rem;
    font-weight: 600;
    color: #94A3B8;
    border: 0;
    background: transparent;
    cursor: pointer;
    padding: 6px 14px;
    border-radius: 9999px;
    transition: all 0.2s ease;
  }

  .sw-nav__item:hover {
    color: #FFFFFF;
  }

  .sw-nav__item.is-active {
    color: #FFFFFF;
    background: #0050FF;
    box-shadow: 0 0 14px rgba(0, 80, 255, 0.6);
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
    color: #94A3B8;
    text-decoration: none;
    transition: color 0.2s ease;
    padding: 6px 10px;
    border-radius: 9999px;
  }

  .sw-top-link:hover, .sw-top-link.is-active {
    color: #38BDF8;
  }

  .sw-topcta {
    text-decoration: none;
    font-family: var(--sw-font-display);
    font-weight: 700;
    font-size: 0.88rem;
    color: #FFFFFF;
    background: linear-gradient(135deg, #0050FF 0%, #003ECC 100%);
    padding: 10px 22px;
    border-radius: 9999px;
    white-space: nowrap;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
    box-shadow: 0 4px 18px rgba(0, 80, 255, 0.4);
    border: 1px solid rgba(255, 255, 255, 0.15);
  }

  .sw-topcta:hover {
    background: linear-gradient(135deg, #003ECC 0%, #002A99 100%);
    transform: translateY(-2px);
    box-shadow: 0 8px 26px rgba(0, 80, 255, 0.6);
  }

  .sw-btn-arrow {
    transition: transform 0.2s ease;
  }

  .sw-topcta:hover .sw-btn-arrow {
    transform: translateX(3px);
  }

  /* Stage & Gradient Fog */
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
    background: linear-gradient(to bottom, #07090E 0%, rgba(7, 9, 14, 0.92) 28%, rgba(7, 9, 14, 0.6) 65%, transparent 100%);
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
    filter: brightness(0.95) contrast(1.08);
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

  /* Pinned Dark Glass Editorial Card Layer */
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
    background: rgba(13, 18, 31, 0.88);
    backdrop-filter: blur(28px);
    -webkit-backdrop-filter: blur(28px);
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 28px;
    padding: clamp(24px, 3vw, 40px);
    box-shadow: 0 24px 60px -15px rgba(0, 0, 0, 0.7), 0 0 40px rgba(0, 80, 255, 0.15);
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
    color: #38BDF8;
    background: rgba(56, 189, 248, 0.1);
    border: 1px solid rgba(56, 189, 248, 0.25);
    padding: 5px 12px;
    border-radius: 9999px;
    margin-bottom: 12px;
  }

  .sw-badge-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #38BDF8;
    box-shadow: 0 0 8px rgba(56, 189, 248, 0.8);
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
    color: #38BDF8;
    margin-bottom: 8px;
  }

  .sw-copy__title {
    font-family: var(--sw-font-display);
    font-weight: 800;
    color: #FFFFFF;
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
    color: #94A3B8;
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
    color: #E2E8F0;
    padding: 6px 14px;
    border-radius: 9999px;
    background: rgba(18, 24, 40, 0.9);
    border: 1px solid rgba(255, 255, 255, 0.1);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }

  .sw-tag-dot {
    color: #38BDF8;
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
    background: linear-gradient(135deg, #0050FF 0%, #003ECC 100%);
    box-shadow: 0 4px 18px rgba(0, 80, 255, 0.4);
    border: 1px solid rgba(255, 255, 255, 0.15);
  }

  .sw-btn--primary:hover {
    background: linear-gradient(135deg, #003ECC 0%, #002A99 100%);
    transform: translateY(-2px);
    box-shadow: 0 8px 28px rgba(0, 80, 255, 0.65);
  }

  .sw-btn--ghost {
    color: #FFFFFF;
    background: rgba(18, 24, 40, 0.8);
    border: 1px solid rgba(255, 255, 255, 0.15);
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
  }

  .sw-btn--ghost:hover {
    background: rgba(30, 41, 59, 0.9);
    border-color: rgba(56, 189, 248, 0.4);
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
    background: rgba(255, 255, 255, 0.1);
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
    background: rgba(255, 255, 255, 0.3);
    transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
  }

  .sw-route__dot:hover i {
    transform: scale(1.3);
    background: #38BDF8;
  }

  .sw-route__dot.is-active i {
    background: #0050FF;
    transform: scale(1.5);
    box-shadow: 0 0 0 4px rgba(0, 80, 255, 0.4), 0 0 12px #38BDF8;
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
    color: #FFFFFF;
    background: rgba(13, 18, 31, 0.95);
    backdrop-filter: blur(12px);
    padding: 5px 12px;
    border-radius: 9999px;
    opacity: 0;
    pointer-events: none;
    transition: all 0.25s ease;
    border: 1px solid rgba(255, 255, 255, 0.1);
    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.4);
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
    color: #94A3B8;
    transition: opacity 0.3s ease;
  }

  .sw-hint i {
    width: 22px;
    height: 34px;
    border-radius: 12px;
    border: 2px solid rgba(255, 255, 255, 0.25);
    position: relative;
    background: rgba(13, 18, 31, 0.8);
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
    background: #38BDF8;
    box-shadow: 0 0 6px #38BDF8;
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
  style.id = 'sw-dark-css';
  style.textContent = css;
  document.head.appendChild(style);
}

if (typeof module !== 'undefined' && module.exports) module.exports = { mountLetsScroll };
if (typeof window !== 'undefined') window.mountLetsScroll = mountLetsScroll;
