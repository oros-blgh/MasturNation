(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  /* --- 1. Előadók kirakása az artists.js adataiból --- */
  var artists = Array.isArray(window.ARTISTS) ? window.ARTISTS : [];
  var list = $('#artistList');
  function textLink(label, href) {
    var a = el('a', 'tl', label);
    a.href = href; a.target = '_blank'; a.rel = 'noopener';
    return a;
  }
  if (list) {
    artists.forEach(function (a) {
      var row = el('article', 'artist');
      row.id = 'muvesz-' + a.slug;
      row.setAttribute('data-reveal', '');

      var art = el('div', 'art');
      var tile = function () {
        art.className = 'art';
        art.textContent = '';
        art.appendChild(el('b', '', a.name));
        if (a.sub) art.appendChild(el('small', '', a.sub));
      };
      if (a.cover) {
        art.className = 'art has-img';
        var img = document.createElement('img');
        img.src = a.cover; img.alt = a.coverAlt || a.name; img.loading = 'lazy';
        img.addEventListener('error', tile);
        art.appendChild(img);
      } else tile();

      var info = el('div', 'info');
      info.appendChild(el('h3', '', a.name));
      if (a.sub) info.appendChild(el('p', 'sub', a.sub));
      var links = el('div', 'links');
      if (a.spotify) links.appendChild(textLink('Spotify', a.spotify));
      if (a.soundcloud) links.appendChild(textLink('SoundCloud', a.soundcloud));
      info.appendChild(links);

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
            slot.appendChild(el('p', 'embed-note', 'A lejátszó a Spotify oldaláról töltődik be, ezért a Spotify adatot kap rólad.'));
            var lb = el('button', 'btn btn-line btn-sm', 'Lejátszó betöltése');
            lb.type = 'button';
            lb.addEventListener('click', function () { MNConsent.set(true); });
            slot.appendChild(lb);
          }
        };
        paint(); MNConsent.on(paint);
        info.appendChild(slot);
      }
      row.appendChild(art); row.appendChild(info);
      list.appendChild(row);
    });
    var join = el('p', 'join');
    join.setAttribute('data-reveal', '');
    join.appendChild(document.createTextNode('Van kint zenéd? '));
    var sg = document.querySelector('a.btn[href^="mailto:"]');
    var ja = el('a', 'tl', 'Írj nekünk');
    ja.href = sg ? sg.getAttribute('href') : 'mailto:masturnation.management@gmail.com';
    join.appendChild(ja);
    join.appendChild(document.createTextNode(', és te is itt lehetsz.'));
    list.appendChild(join);
  }

  /* --- 2. Megjelenés görgetésre --- */
  var items = $$('[data-reveal]');
  if (!('IntersectionObserver' in window) || reduce) {
    items.forEach(function (n) { n.classList.add('in'); });
  } else {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
    items.forEach(function (n) { ro.observe(n); });
  }

  /* --- 3. Fejléc vonala görgetéskor --- */
  var top = $('.top');
  function onScroll() { top.classList.toggle('is-scrolled', window.scrollY > 8); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* --- 4. Aktív menüpont --- */
  var links = $$('.nav a, .drawer a.d');
  function setActive(id) {
    links.forEach(function (a) {
      if (id && a.getAttribute('href').slice(-('#' + id).length) === '#' + id) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  }
  var secs = $$('main section[id]').filter(function (s) { return s.id === 'eloadoink' || s.id === 'arak'; });
  if ('IntersectionObserver' in window && secs.length) {
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) setActive(e.target.id); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    secs.forEach(function (s) { so.observe(s); });
    window.addEventListener('scroll', function () { if (window.scrollY < 200) setActive(null); }, { passive: true });
  }

  /* --- 5. Mobilmenü, fókusz csapdával --- */
  var drawer = $('#drawer'), openBtn = $('#menuOpen'), closeBtn = $('#menuClose'), bg = $('#drawerBg');
  function isOpen() { return drawer.dataset.open === 'true'; }
  function setDrawer(v, back) {
    drawer.dataset.open = v;
    drawer.setAttribute('aria-hidden', String(!v));
    openBtn.setAttribute('aria-expanded', String(v));
    document.body.style.overflow = v ? 'hidden' : '';
    if (v) closeBtn.focus(); else if (back !== false) openBtn.focus();
  }
  openBtn.addEventListener('click', function () { setDrawer(true); });
  closeBtn.addEventListener('click', function () { setDrawer(false); });
  bg.addEventListener('click', function () { setDrawer(false); });
  $$('a', drawer).forEach(function (a) { a.addEventListener('click', function () { setDrawer(false, false); }); });
  document.addEventListener('keydown', function (e) {
    if (!isOpen()) return;
    if (e.key === 'Escape') { setDrawer(false); return; }
    if (e.key !== 'Tab') return;
    var f = $$('a, button', drawer), first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  window.addEventListener('resize', function () { if (window.innerWidth >= 768 && isOpen()) setDrawer(false, false); });

  /* --- 6. Spórolás-számoló: a számok gördülnek, nem ugranak --- */
  var range = $('#months');
  if (range) {
    var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0'); };
    var out = $('#monthsOut'), eO = $('#resOurs'), eT = $('#resOther'), eS = $('#resSave');
    var cur = null, raf = 0;
    var target = function (n) { return [100 * n, 1200 * n, 1250 * n, 1100 * n, 1150 * n]; };
    function paint(v) {
      var r = v.map(Math.round);
      eO.textContent = fmt(r[0]) + ' Ft';
      eT.textContent = 'kb. ' + fmt(r[1]) + '–' + fmt(r[2]) + ' Ft';
      eS.textContent = 'kb. ' + fmt(r[3]) + '–' + fmt(r[4]) + ' Ft';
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

  /* --- 7. E-mail cím másolása --- */
  var toast = el('div', 'toast');
  toast.setAttribute('role', 'status');
  document.body.appendChild(toast);
  var tt = 0;
  function say(msg) {
    toast.textContent = msg; toast.classList.add('show');
    clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove('show'); }, 2200);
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

  /* --- 8. Hivatalos adatok a site-config.js-ből --- */
  var site = window.SITE || {};
  $$('[data-site]').forEach(function (n) {
    var v = site[n.getAttribute('data-site')];
    if (v) { n.textContent = v; n.classList.remove('todo'); }
  });
  $$('[data-site-mail]').forEach(function (n) {
    if (site.email) { n.textContent = site.email; n.href = 'mailto:' + site.email; }
  });

  var yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();
})();
