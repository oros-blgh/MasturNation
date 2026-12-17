/*
  Süti- és külső tartalom hozzájárulás.
  Alapból semmi külső nem töltődik be. A döntést a böngésző localStorage-ában
  tároljuk 12 hónapig. Új külső szolgáltatót csak úgy szabad betenni az
  oldalra, ha MNConsent.get().embeds igaz, és a Süti tájékoztatóban is szerepel.
*/
(function () {
  'use strict';
  var KEY = 'mn_consent', MAX = 365 * 24 * 3600 * 1000, listeners = [];

  function read() {
    try {
      var r = JSON.parse(localStorage.getItem(KEY));
      if (r && r.v === 1 && Date.now() - Date.parse(r.ts) < MAX) return r;
    } catch (e) {}
    return null;
  }
  var state = read();

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  var banner, dialog, embedBox;

  function save(embeds) {
    state = { v: 1, ts: new Date().toISOString(), embeds: !!embeds };
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
    if (banner) banner.hidden = true;
    if (dialog && dialog.open) dialog.close();
    listeners.forEach(function (fn) { fn(state); });
  }

  function btn(label, cls, onclick) {
    var b = el('button', 'btn btn-line btn-sm ' + (cls || ''), label);
    b.type = 'button';
    b.addEventListener('click', onclick);
    return b;
  }

  function build() {
    /* Sáv az oldal alján: két egyenrangú gomb */
    banner = el('section', 'consent');
    banner.setAttribute('aria-label', 'Süti beállítások');
    banner.hidden = !!state;
    var copy = el('div', 'consent-copy');
    copy.appendChild(el('h2', 'consent-title', 'Sütik és külső tartalom'));
    var p = el('p', 'consent-text', 'Az oldal alapból nem követ, és nem tölt be semmit másoktól. A működéshez csak a döntésedet tároljuk el a böngésződben. Ha engedélyezed, betöltjük a Spotify lejátszót, és ezzel a Spotify is kap adatot rólad. ');
    var more = el('a', '', 'Süti tájékoztató');
    more.href = 'sutik.html';
    p.appendChild(more); p.appendChild(document.createTextNode('.'));
    copy.appendChild(p);
    banner.appendChild(copy);
    var row = el('div', 'consent-actions');
    row.appendChild(btn('Csak a szükséges', '', function () { save(false); }));
    row.appendChild(btn('Mindet engedélyezem', '', function () { save(true); }));
    var set = el('button', 'consent-link', 'Beállítások');
    set.type = 'button';
    set.addEventListener('click', openDialog);
    row.appendChild(set);
    banner.appendChild(row);
    document.body.appendChild(banner);

    /* Részletes beállítások */
    dialog = el('dialog', 'consent-dialog');
    dialog.setAttribute('aria-labelledby', 'consentDlgTitle');
    var h = el('h2', 'consent-title', 'Süti beállítások'); h.id = 'consentDlgTitle';
    dialog.appendChild(h);

    var r1 = el('div', 'consent-row');
    var t1 = el('div');
    t1.appendChild(el('b', '', 'Szükséges'));
    t1.appendChild(el('p', '', 'A döntésed megjegyzése a böngésződben. Ez nélkül nem működne a beállítás, ezért mindig be van kapcsolva.'));
    var s1 = el('input', 'switch'); s1.type = 'checkbox'; s1.checked = true; s1.disabled = true;
    s1.setAttribute('aria-label', 'Szükséges, mindig bekapcsolva');
    r1.appendChild(t1); r1.appendChild(s1);

    var r2 = el('div', 'consent-row');
    var t2 = el('div');
    t2.appendChild(el('b', '', 'Külső tartalom'));
    t2.appendChild(el('p', '', 'Spotify lejátszó. Ha bekapcsolod, a lejátszó a Spotify szervereiről töltődik be, és a Spotify sütit vagy más azonosítót helyezhet el.'));
    embedBox = el('input', 'switch'); embedBox.type = 'checkbox';
    embedBox.setAttribute('aria-label', 'Külső tartalom engedélyezése');
    r2.appendChild(t2); r2.appendChild(embedBox);

    dialog.appendChild(r1); dialog.appendChild(r2);
    var act = el('div', 'consent-actions');
    act.appendChild(btn('Csak a szükséges', '', function () { save(false); }));
    act.appendChild(btn('Mentés', '', function () { save(embedBox.checked); }));
    act.appendChild(btn('Mindet engedélyezem', '', function () { save(true); }));
    dialog.appendChild(act);
    var x = el('button', 'consent-link', 'Mégse');
    x.type = 'button';
    x.addEventListener('click', function () { dialog.close(); });
    dialog.appendChild(x);
    document.body.appendChild(dialog);
  }

  function openDialog() {
    embedBox.checked = !!(state && state.embeds);
    if (typeof dialog.showModal === 'function') dialog.showModal(); else dialog.setAttribute('open', '');
  }

  function init() {
    build();
    Array.prototype.forEach.call(document.querySelectorAll('[data-open-consent]'), function (b) {
      b.addEventListener('click', openDialog);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

  window.MNConsent = {
    get: function () { return state || { embeds: false }; },
    decided: function () { return !!state; },
    set: function (embeds) { save(embeds); },
    open: function () { if (dialog) openDialog(); },
    on: function (fn) { listeners.push(fn); }
  };
})();
