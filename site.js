(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  (function () {
    var m = /^#bs-move=([^&]*)(?:&at=(.*))?$/.exec(location.hash); if (!m) return;
    var at = m[2] ? '#' + m[2] : '';
    try { history.replaceState(null, '', location.pathname + location.search + at); } catch (e) {  }
    try {
      if (!localStorage.getItem('bs-moved')) {
        var d = JSON.parse(decodeURIComponent(m[1])), put = function (k, v) { if (localStorage.getItem(k) === null) localStorage.setItem(k, JSON.stringify(v)); };
        ['bs-view', 'bs-view-en'].forEach(function (k) { if (typeof d[k] === 'string' && /^[a-z]{2,8}$/.test(d[k])) put(k, d[k]); });
        if (typeof d['bs-slow'] === 'boolean') put('bs-slow', d['bs-slow']);
        if (Array.isArray(d['bs-words'])) { 
          var w = d['bs-words'].slice(0, 2000).map(function (s) { var x = /^([A-Za-z][A-Za-z' -]{0,47})@((?:[a-z0-9]{3}\/\d{1,3})?)$/.exec(s); return x && { w: x[1], at: x[2] }; }).filter(Boolean);
          if (w.length) put('bs-words', w);
        }
        localStorage.setItem('bs-moved', '1');
      }
    } catch (e) {  }
    if (at) { try { var t = document.getElementById(decodeURIComponent(at.slice(1))); if (t) t.scrollIntoView(); } catch (e) {  } }
  })();
  var picks = $('#picks'), today = $('#today');
  if (picks && today) {
    var list = JSON.parse(picks.textContent), now = new Date();
    var day = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 864e5);
    var p = list[(day * 5) % list.length]; 
    today.href = p.u;
    $('b', today).textContent = p.t; $('.ref', today).textContent = p.r; $('.d', today).textContent = p.d;
    if (p.v) $('.d', today).setAttribute('data-bsb', p.v); 
    var im = $('#today-img'); im.href = today.href; $('img', im).src = p.i;
  }
  $$('[data-tell]').forEach(function (b) {
    var url = b.dataset.tell, can = !!navigator.share; if (!can && !navigator.clipboard) return;
    if (!can) b.textContent = "Copy the website address";
    b.hidden = false;
    b.addEventListener('click', function () {
      if (can) { navigator.share({ title: "Bible Story", text: "Bible stories to see and hear", url: url }).catch(function () {}); return; }
      navigator.clipboard.writeText(url).then(function () { b.textContent = "The address is copied"; }, function () { b.textContent = url.replace(/^https?:\/\/|\/$/g, ''); });
    });
  });
  var menu = $('.mn-more');
  if (menu) {
    document.addEventListener('click', function (ev) { if (menu.open && !menu.contains(ev.target)) menu.open = false; });
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && menu.open) { menu.open = false; $('summary', menu).focus(); } });
    addEventListener('pageshow', function () { menu.open = false; });
  }
  var find = $('#find');
  if (find) {
    var split = function (s) {
      return s.trim().toLowerCase().replace(/(\d+)\s*:\s*\d+(?:\s*[-~–—,]\s*\d+)*/g, '$1').replace(/\b([1-3])\s+(?=[a-z])/g, '$1').replace(/([a-z])\s+(\d+)/g, '$1$2').replace(/\bpsalm(?=\d)/g, 'psalms').split(/\s+/).filter(Boolean);
    };
    var hit = function (t, w) { var d = ' ' + t.dataset.w + ' '; return /[a-z]\d+$/.test(w) ? d.indexOf(' ' + w + ' ') >= 0 : d.indexOf(w) >= 0; };
    var run = function () {
      var words = split(find.value), any = false;
      var loose = !$$('.tile[data-w]').some(function (t) { return words.every(function (w) { return hit(t, w); }); });
      $$('.group').forEach(function (g) {
        var n = 0;
        $$('.tile', g).forEach(function (t) {
          var ok = words.every(function (w) { return hit(t, w, loose); });
          t.hidden = !ok; if (ok) n++;
        });
        g.hidden = !n; if (n) any = true;
      });
      $('#none').hidden = any;
    };
    var q = new URLSearchParams(location.search).get('q');
    if (q) { find.value = q; run(); }
    find.addEventListener('input', run);
  }
  $$('.quiz fieldset').forEach(function (f) {
    f.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b || f.dataset.done) return;
      if (b.hasAttribute('data-ok')) {
        b.classList.add('right'); f.dataset.done = 1; $('.hint', f).hidden = true;
        $$('button', f).forEach(function (x) { x.disabled = x !== b; });
      } else { b.classList.add('wrong'); b.disabled = true; $('.hint', f).hidden = false; }
    });
  });
  $$('[data-from]').forEach(function (x) { if (Date.now() >= Date.parse(x.dataset.from)) x.hidden = false; });
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-yt]');
    if (b) {
      var i = document.createElement('iframe');
      i.src = 'https://www.youtube-nocookie.com/embed/' + b.dataset.yt + '?autoplay=1&rel=0&playsinline=1';
      i.title = b.getAttribute('aria-label'); i.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture'; i.allowFullscreen = true;
      i.referrerPolicy = 'strict-origin-when-cross-origin';
      b.replaceWith(i);
    }
    if (ev.target.closest('[data-print]')) window.print();
  });
  addEventListener('beforeprint', function () { document.querySelectorAll('.passage').forEach(function (d) { d.open = true; }); });
})();
