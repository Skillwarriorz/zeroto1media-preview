// Zeroto1Media site interactions
(function () {
  // Duplicate marquee items for a seamless loop
  var track = document.getElementById('marqueeTrack');
  if (track) track.innerHTML += track.innerHTML;

  // Mobile menu
  var btn = document.getElementById('menuBtn'), links = document.getElementById('navLinks');
  if (btn && links) btn.addEventListener('click', function () { var open = links.classList.toggle('open'); btn.setAttribute('aria-expanded', open ? 'true' : 'false'); });
  if (links) links.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () { links.classList.remove('open'); });
  });

  // Count-up numbers (about 12 updates a second is plenty and keeps the page responsive)
  function countUp(el) {
    var end = parseFloat(el.dataset.count), dec = +(el.dataset.decimals || 0), suf = el.dataset.suffix || '';
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { el.textContent = end.toFixed(dec) + suf; return; }
    var t0 = null, dur = 1400, lastDraw = 0;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      if (p === 1 || t - lastDraw > 80) { el.textContent = (end * e).toFixed(dec) + suf; lastDraw = t; }
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  // Reveal on scroll
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('in');
        en.target.querySelectorAll('[data-count]').forEach(countUp);
        io.unobserve(en.target);
      });
    }, { threshold: 0.12 });
    document.querySelectorAll('.reveal, .hero-stat').forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
  }
  // Safety net: anything at or above the bottom of the screen is shown, even if the observer missed it
  // (fast scrolling or a slow phone can skip frames), and everything shows after a few seconds.
  function revealPassed() {
    var limit = window.innerHeight * 0.98;
    document.querySelectorAll('.reveal:not(.in), .hero-stat:not(.in)').forEach(function (el) {
      if (el.getBoundingClientRect().top < limit) { el.classList.add('in'); el.querySelectorAll('[data-count]').forEach(countUp); }
    });
  }
  var ticking = false;
  function onScroll() { if (ticking) return; ticking = true; requestAnimationFrame(function () { ticking = false; revealPassed(); }); }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  window.addEventListener('hashchange', onScroll);
  window.addEventListener('load', function () { revealPassed(); setTimeout(function () { document.querySelectorAll('.reveal:not(.in)').forEach(function (el) { if (el.getBoundingClientRect().top < window.innerHeight * 3) el.classList.add('in'); }); }, 2500); });

  // Work filters
  var filters = document.getElementById('filters');
  if (filters) filters.addEventListener('click', function (e) {
    var b = e.target.closest('.filter'); if (!b) return;
    this.querySelectorAll('.filter').forEach(function (x) { x.classList.toggle('active', x === b); });
    var f = b.dataset.filter;
    document.querySelectorAll('#workGrid .work-card').forEach(function (c) {
      c.classList.toggle('hide', f !== 'all' && c.dataset.cat !== f);
    });
  });

  // Contact form
  // Submissions go to /contact.php on the web host, which emails them to the agency inbox.
  // If the form's action is not a real address (for example in the preview), it falls back to the visitor's email app.
  var form = document.getElementById('contactForm');
  if (form && form._t) form._t.value = String(Date.now());
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var msg = document.getElementById('formMsg'), f = this, btn = f.querySelector('button[type="submit"]');
    function show(text) { msg.textContent = text; msg.classList.add('show'); }
    if (!f.name.value.trim() || !/^\S+@\S+\.\S+$/.test(f.email.value)) {
      return show('Please add your name and a valid email so we can reach you.');
    }
    var first = f.name.value.trim().split(' ')[0];
    // Until the form endpoint is set, open the visitor's email app with the
    // enquiry filled in, addressed to the agency inbox.
    if (f.action.indexOf('__FORM_ENDPOINT__') !== -1) {
      var body = [
        'Name: ' + f.name.value.trim(),
        'Business or brand: ' + f.business.value.trim(),
        'Email: ' + f.email.value.trim(),
        'Instagram or website: ' + f.link.value.trim(),
        'What I need: ' + f.service.value,
        '',
        f.message.value.trim()
      ].join('\n');
      var subject = 'Website enquiry: ' + f.service.value + (f.business.value.trim() ? ' for ' + f.business.value.trim() : '');
      window.location.href = 'mailto:' + (f.dataset.email || 'contact@zeroto1media.com') +
        '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      return show('Thanks ' + first + '! Your email app should open with your message ready. Just press send. If it does not open, email us at contact@zeroto1media.com.');
    }
    btn.disabled = true;
    fetch(f.action, { method: 'POST', body: new FormData(f), headers: { Accept: 'application/json' } })
      .then(function (r) {
        if (!r.ok) throw new Error(r.status);
        show('Thanks ' + first + '! We have your details and will get back to you within 24 hours.');
        f.reset();
      })
      .catch(function () {
        show('Sorry, your message did not send. Please try again or contact us on Instagram or email.');
      })
      .then(function () { btn.disabled = false; });
  });

  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();

// Contact shortcuts: click tracking (GA4, only if it is installed) and the chat helper
(function () {
  var WA = '919919706572';
  var waLink = function (text) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(text); };

  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-track]') : null;
    if (el && typeof window.gtag === 'function') window.gtag('event', 'contact_click', { method: el.getAttribute('data-track') });
  });

  var QA = [
    { q: 'What services do you offer?', a: 'SEO, AEO, GEO, Google Business Profile, social media marketing, content writing, video generation and editing, graphic design, Meta ads and Google Ads, plus AI product photos, fashion shoots and video in our AI Creative Studio.', link: ['See all services', '/zeroto1media-preview/upgrade-preview/services/'] },
    { q: 'How much does it cost?', a: 'Our AI Creative Studio has fixed packages from \u20b94,999 per project. For SEO, social media and ads we quote after a free audit, because it depends on your goals, city and competition.', link: ['See AI packages', '/zeroto1media-preview/upgrade-preview/ai-creative-studio'] },
    { q: 'Where are you based?', a: 'We are based in Lucknow, Uttar Pradesh, and work with businesses and creators across India, including Bangalore and Jaipur.', link: ['Our locations', '/zeroto1media-preview/upgrade-preview/locations/'] },
    { q: 'How do I get started?', a: 'Message us on WhatsApp or send the contact form. We reply within 24 hours with a free growth audit of your page or website.', link: ['Open the contact form', '/zeroto1media-preview/upgrade-preview/contact'] },
    { q: 'Do you guarantee rankings?', a: 'No. Nobody can honestly guarantee rankings or lead numbers. We share monthly Search Console, Meta and GA4 reports so you can see the progress yourself.', link: ['See real results', '/zeroto1media-preview/upgrade-preview/results'] }
  ];

  var fab = document.createElement('button');
  fab.className = 'chat-fab'; fab.type = 'button'; fab.setAttribute('aria-expanded', 'false'); fab.setAttribute('aria-controls', 'chatPanel');
  fab.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/></svg><span>Chat with us</span>';
  var panel = document.createElement('div');
  panel.className = 'chat-panel'; panel.id = 'chatPanel'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Chat with Zeroto1Media');
  panel.innerHTML = '<div class="chat-head"><div><b>Zeroto1Media</b><small>Quick answers, or message us on WhatsApp</small></div><button type="button" aria-label="Close chat">\u00d7</button></div>' +
    '<div class="chat-body" aria-live="polite"></div>' +
    '<div class="chat-foot"><a class="btn btn-wa" target="_blank" rel="noopener" data-track="whatsapp_chat" href="' + waLink('Hi Zeroto1Media, I have a question.') + '">Chat on WhatsApp</a></div>';
  document.body.appendChild(panel); document.body.appendChild(fab);

  var body = panel.querySelector('.chat-body');
  function msg(text, me, link) {
    var d = document.createElement('div'); d.className = 'chat-msg' + (me ? ' me' : ''); d.textContent = text;
    if (link) { d.appendChild(document.createElement('br')); var a = document.createElement('a'); a.href = link[1]; a.textContent = link[0] + ' \u2192'; a.style.cssText = 'color:var(--blue);font-weight:600'; d.appendChild(a); }
    body.appendChild(d); body.scrollTop = body.scrollHeight;
  }
  function questions() {
    var wrap = document.createElement('div'); wrap.className = 'chat-q';
    QA.forEach(function (item) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = item.q;
      b.addEventListener('click', function () { msg(item.q, true); msg(item.a, false, item.link); body.appendChild(wrap); body.scrollTop = body.scrollHeight; });
      wrap.appendChild(b);
    });
    body.appendChild(wrap);
  }
  msg('Hi! Ask a quick question below, or message us on WhatsApp and a real person will reply.', false);
  questions();

  function setOpen(open) {
    panel.classList.toggle('open', open); fab.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) panel.querySelector('.chat-head button').focus(); else fab.focus();
  }
  fab.addEventListener('click', function () { setOpen(!panel.classList.contains('open')); });
  panel.querySelector('.chat-head button').addEventListener('click', function () { setOpen(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && panel.classList.contains('open')) setOpen(false); });
})();

// Video pop-up: reels play on the site instead of sending visitors to another website
(function () {
  var links = document.querySelectorAll('a.reel[data-video]');
  if (!links.length) return;
  var dlg = document.createElement('dialog');
  dlg.className = 'video-dialog'; dlg.setAttribute('aria-label', 'Video player');
  dlg.innerHTML = '<button type="button" class="video-close" aria-label="Close video">\u00d7</button><video controls playsinline preload="none"></video><p class="video-title"></p>';
  document.body.appendChild(dlg);
  var v = dlg.querySelector('video'), title = dlg.querySelector('.video-title'), close = dlg.querySelector('.video-close'), last = null;
  function open(a) {
    last = a; v.poster = a.getAttribute('data-poster') || ''; v.src = a.getAttribute('data-video'); title.textContent = a.getAttribute('data-title') || '';
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    var p = v.play(); if (p && p.catch) p.catch(function () {});
  }
  function shut() {
    v.pause(); v.removeAttribute('src'); v.load();
    if (dlg.close) dlg.close(); else dlg.removeAttribute('open');
    if (last) last.focus();
  }
  links.forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault(); open(a);
      if (typeof window.gtag === 'function') window.gtag('event', 'video_play', { video: a.getAttribute('data-title') });
    });
  });
  close.addEventListener('click', shut);
  dlg.addEventListener('click', function (e) { if (e.target === dlg) shut(); });
  dlg.addEventListener('cancel', function (e) { e.preventDefault(); shut(); });
})();
