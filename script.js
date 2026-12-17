(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* --- 0. Művészek kirakása az artists.js adataiból --- */
  var artists = Array.isArray(window.ARTISTS) ? window.ARTISTS : [];
  var grid = $('#artistGrid');
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  function linkBtn(label, href) {
    var a = el('a', 'btn btn-outline btn-sm', label);
    a.href = href; a.target = '_blank'; a.rel = 'noopener';
    return a;
  }
  if (grid) {
    artists.forEach(function (a) {
      var card = el('article', 'artist-card');
      card.id = 'muvesz-' + a.slug;
      card.setAttribute('data-reveal', '');
      var cover = el('div', 'cover');
      var tile = function () {
        cover.className = 'cover';
        cover.textContent = '';
        cover.setAttribute('aria-hidden', 'true');
        cover.appendChild(el('b', '', a.name));
        if (a.sub) cover.appendChild(el('small', '', a.sub));
      };
      if (a.cover) {
        cover.className = 'cover has-img';
        var img = document.createElement('img');
        img.src = a.cover; img.alt = a.coverAlt || a.name; img.loading = 'lazy';
        img.addEventListener('error', tile);
        cover.appendChild(img);
      } else tile();
      var body = el('div', 'artist-body');
      body.appendChild(el('h3', '', a.sub ? a.name + ' ' + a.sub : a.name));
      var listen = el('div', 'listen');
      if (a.spotify) listen.appendChild(linkBtn('Spotify', a.spotify));
      if (a.soundcloud) listen.appendChild(linkBtn('SoundCloud', a.soundcloud));
      body.appendChild(listen);
      if (a.spotify && window.MNConsent) {
        var slot = el('div', 'embed-slot');
        var paint = function () {
          slot.textContent = '';
          if (MNConsent.get().embeds) {
            var u;
            try { u = 'https://open.spotify.com/embed' + new URL(a.spotify).pathname; } catch (e) { return; }
            var f = document.createElement('iframe');
            f.src = u; f.loading = 'lazy'; f.title = 'Spotify lejátszó: ' + a.name;
            f.allow = 'encrypted-media; clipboard-write; fullscreen; picture-in-picture';
            slot.appendChild(f);
          } else {
            slot.appendChild(el('p', 'embed-note', 'A lejátszó a Spotify oldaláról töltődik be, ezért a Spotify adatot kap rólad. Ha rákattintasz, ezt engedélyezed.'));
            var lb = el('button', 'btn btn-outline btn-sm', 'Lejátszó betöltése');
            lb.type = 'button';
            lb.addEventListener('click', function () { MNConsent.set(true); });
            slot.appendChild(lb);
          }
        };
        paint(); MNConsent.on(paint);
        body.appendChild(slot);
      }
      card.appendChild(cover); card.appendChild(body);
      grid.appendChild(card);
    });
    var join = el('div', 'join-card');
    join.setAttribute('data-reveal', '');
    join.appendChild(el('h3', '', 'Ide kerülhet a te neved'));
    join.appendChild(el('p', '', 'Ha van kint zenéd, írj nekünk.'));
    var jb = el('a', 'btn btn-primary', 'Jelentkezem');
    var sg = document.querySelector('a.btn-primary[href^="mailto:"]');
    jb.href = sg ? sg.getAttribute('href') : 'mailto:masturnation.management@gmail.com';
    join.appendChild(jb);
    grid.appendChild(join);
  }
  var foot = $('#footArtists');
  if (foot) {
    artists.forEach(function (a) {
      var li = document.createElement('li');
      var l = el('a', '', a.name);
      l.href = (grid ? '' : 'index.html') + '#muvesz-' + a.slug;
      li.appendChild(l); foot.appendChild(li);
    });
  }

  /* --- 1. Reveal on scroll: one short fade and rise, siblings staggered --- */
  var items = $$('[data-reveal]');
  $$('.cards, .steps').forEach(function (group) {
    $$('[data-reveal]', group).forEach(function (el, i) { el.dataset.delay = i * 80; });
  });
  items.forEach(function (el) {
    if (el.dataset.delay) el.style.transitionDelay = el.dataset.delay + 'ms';
  });
  if (!('IntersectionObserver' in window) || reduce) {
    items.forEach(function (el) { el.classList.add('in'); el.style.transitionDelay = '0ms'; });
  } else {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (el) { ro.observe(el); });
  }

  /* --- 2. Header state on scroll --- */
  var header = $('.site-header');
  function onScroll() { header.classList.toggle('is-scrolled', window.scrollY > 8); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* --- 3. Active nav link follows the section in view --- */
  var links = $$('.nav-links a, .drawer a.d-link');
  var sections = $$('main section[id]');
  function setActive(id) {
    links.forEach(function (a) {
      if (id && a.getAttribute('href') === '#' + id) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  }
  if ('IntersectionObserver' in window) {
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) setActive(e.target.id); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { so.observe(s); });
    var topCheck = function () { if (window.scrollY < 200) setActive(null); };
    window.addEventListener('scroll', topCheck, { passive: true });
    topCheck();
  }

  /* --- 4. Mobile drawer with focus trap --- */
  var drawer = $('#drawer'), openBtn = $('#menuOpen'), closeBtn = $('#menuClose'), bg = $('#drawerBg');
  function drawerOpen() { return drawer.dataset.open === 'true'; }
  function setDrawer(v, returnFocus) {
    drawer.dataset.open = v;
    drawer.setAttribute('aria-hidden', String(!v));
    openBtn.setAttribute('aria-expanded', String(v));
    document.body.style.overflow = v ? 'hidden' : '';
    if (v) closeBtn.focus(); else if (returnFocus !== false) openBtn.focus();
  }
  openBtn.addEventListener('click', function () { setDrawer(true); });
  closeBtn.addEventListener('click', function () { setDrawer(false); });
  bg.addEventListener('click', function () { setDrawer(false); });
  $$('a', drawer).forEach(function (a) { a.addEventListener('click', function () { setDrawer(false, false); }); });
  document.addEventListener('keydown', function (e) {
    if (!drawerOpen()) return;
    if (e.key === 'Escape') { setDrawer(false); return; }
    if (e.key !== 'Tab') return;
    var f = $$('a, button', drawer);
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  window.addEventListener('resize', function () { if (window.innerWidth >= 768 && drawerOpen()) setDrawer(false, false); });

  /* --- 5. Savings calculator: numbers tween instead of jumping --- */
  var range = $('#months');
  if (range) {
    var nf = { format: function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0'); } };
    var out = $('#monthsOut'), elOurs = $('#resOurs'), elOther = $('#resOther'), elSave = $('#resSave');
    var cur = null, raf = 0;
    function target(n) {
      return [100 * n, 1200 * n, 1250 * n, 1100 * n, 1150 * n];
    }
    function paint(v) {
      var r = v.map(Math.round);
      elOurs.textContent = nf.format(r[0]) + ' Ft';
      elOther.textContent = 'kb. ' + nf.format(r[1]) + '–' + nf.format(r[2]) + ' Ft';
      elSave.textContent = 'kb. ' + nf.format(r[3]) + '–' + nf.format(r[4]) + ' Ft';
    }
    function update() {
      var n = +range.value, to = target(n);
      out.textContent = n + ' hónap';
      if (reduce || !cur) { cur = to; paint(to); return; }
      cancelAnimationFrame(raf);
      var from = cur.slice(), t0 = performance.now(), dur = 240;
      (function step(t) {
        var p = Math.min(1, (t - t0) / dur), k = 1 - Math.pow(1 - p, 3);
        cur = from.map(function (a, i) { return a + (to[i] - a) * k; });
        paint(cur);
        if (p < 1) raf = requestAnimationFrame(step); else cur = to;
      })(t0);
    }
    range.addEventListener('input', update);
    update();
  }

  /* --- 6. Copy the email address --- */
  var toast = document.createElement('div');
  toast.className = 'toast';
  toast.setAttribute('role', 'status');
  document.body.appendChild(toast);
  var tt = 0;
  function say(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(tt);
    tt = setTimeout(function () { toast.classList.remove('show'); }, 2200);
  }
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', '');
    ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
    return ok;
  }
  $$('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var text = b.getAttribute('data-copy');
      var done = function (ok) { say(ok ? 'Az e-mail cím másolva' : 'Nem sikerült másolni, jelöld ki kézzel'); };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallbackCopy(text)); });
      } else done(fallbackCopy(text));
    });
  });

  /* --- 6b. Hivatalos adatok kitöltése a site-config.js-ből --- */
  var site = window.SITE || {};
  $$('[data-site]').forEach(function (n) {
    var v = site[n.getAttribute('data-site')];
    if (v) { n.textContent = v; n.classList.remove('todo'); }
  });
  $$('[data-site-mail]').forEach(function (n) {
    if (site.email) { n.textContent = site.email; n.href = 'mailto:' + site.email; }
  });

  /* --- 7. Footer year --- */
  var yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();
})();
