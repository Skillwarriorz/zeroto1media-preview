// Zeroto1Media site interactions
(function () {
  // Duplicate marquee items for a seamless loop
  var track = document.getElementById('marqueeTrack');
  if (track) track.innerHTML += track.innerHTML;

  // Mobile menu
  var btn = document.getElementById('menuBtn'), links = document.getElementById('navLinks');
  if (btn && links) btn.addEventListener('click', function () { links.classList.toggle('open'); });
  if (links) links.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () { links.classList.remove('open'); });
  });

  // Count-up numbers
  function countUp(el) {
    var end = parseFloat(el.dataset.count), dec = +(el.dataset.decimals || 0), suf = el.dataset.suffix || '';
    var t0 = null, dur = 1600;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = (end * e).toFixed(dec) + suf;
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
  // Submissions go to the Cloudflare Worker in workers/contact-form (the form's action URL), which emails them to the agency inbox.
  // Until that address is set, the form falls back to the visitor's email app.
  var form = document.getElementById('contactForm');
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
