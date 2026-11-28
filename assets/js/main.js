/* Enrichment New Media 2027 — interactions */
(function () {
  'use strict';

  // ===== Batas placement magang (WIB, UTC+7). Ganti di sini bila tanggal berubah. =====
  var DEADLINE = new Date('2027-01-01T23:59:59+07:00');

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Setiap kali dibuka / di-refresh: selalu mulai dari splash + landing page (paling atas)
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  window.scrollTo(0, 0);
  window.addEventListener('pageshow', function () { window.scrollTo(0, 0); });
  var body = document.body;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------------- SPLASH ---------------- */
  var splash = $('#splash');
  function buildSplash() {
    // label letters
    var lab = $('#splashLabel');
    var txt = lab.textContent; lab.textContent = '';
    txt.split('').forEach(function (ch, i) {
      var s = document.createElement('span');
      s.textContent = ch === ' ' ? ' ' : ch;
      s.style.animationDelay = (1.3 + i * 0.03) + 's';
      lab.appendChild(s);
    });
    // pixel scatter (echo of logo)
    var box = $('#splashPixels');
    var n = window.innerWidth < 700 ? 26 : 48;
    for (var i = 0; i < n; i++) {
      var p = document.createElement('i');
      var size = [6, 8, 10, 14, 18][Math.floor(Math.random() * 5)];
      p.style.width = p.style.height = size + 'px';
      // cluster to upper-right of center like the logo, plus random noise
      var cx = 50 + (Math.random() * 38 - 6), cy = 50 - (Math.random() * 36 + 2);
      if (Math.random() < .35) { cx = Math.random() * 100; cy = Math.random() * 100; }
      p.style.left = cx + '%'; p.style.top = cy + '%';
      p.style.animationDelay = (0.2 + Math.random() * 1.6) + 's';
      box.appendChild(p);
    }
  }

  var splashDone = false;
  function endSplash() {
    if (splashDone) return; splashDone = true;
    splash.classList.add('is-out');
    setTimeout(function () {
      splash.classList.add('is-gone');
      body.classList.remove('is-locked');
      body.classList.add('is-ready');
      startReveal();
      setTimeout(maybeShowWaModal, reduce ? 0 : 900);
    }, reduce ? 10 : 720);
    setTimeout(function () { splash.remove(); }, reduce ? 50 : 1700);
  }

  function runSplash() {
    if (reduce) { endSplash(); return; }
    buildSplash();
    var cnt = $('#splashCount');
    var t0 = performance.now(), dur = 2300;
    (function tick(now) {
      var k = Math.min(1, (now - t0) / dur);
      var e = 1 - Math.pow(1 - k, 3);
      cnt.textContent = String(Math.round(e * 100)).padStart(3, '0');
      if (k < 1 && !splashDone) requestAnimationFrame(tick);
      else setTimeout(endSplash, 250);
    })(t0);
    $('#splashSkip').addEventListener('click', endSplash);
    splash.addEventListener('click', function (e) { if (e.target.id !== 'splashSkip') endSplash(); });
  }

  /* ---------------- COUNTDOWN ---------------- */
  var cdEls = { d: $$('[data-cd="d"]'), h: $$('[data-cd="h"]'), m: $$('[data-cd="m"]'), s: $$('[data-cd="s"]') };
  var cdDays = $$('[data-cd-days]');
  var last = {};
  function pad(n) { return String(n).padStart(2, '0'); }
  function setUnit(key, val) {
    if (last[key] === val) return;
    last[key] = val;
    cdEls[key].forEach(function (el) {
      el.textContent = val;
      if (!reduce) { el.classList.remove('tick'); void el.offsetWidth; el.classList.add('tick'); }
    });
  }
  function updateCountdown() {
    var diff = DEADLINE - new Date();
    if (diff <= 0) {
      var cd = $('#countdown');
      cd.classList.add('is-over');
      $('#cdNote').innerHTML = '<strong style="color:#00ff00">Deadline sudah lewat.</strong> Belum mendapat placement? Ajukan perpindahan track lewat BINUS Support.';
      cdDays.forEach(function (el) { el.textContent = '0'; });
      return false;
    }
    var s = Math.floor(diff / 1000);
    var d = Math.floor(s / 86400); s -= d * 86400;
    var h = Math.floor(s / 3600); s -= h * 3600;
    var m = Math.floor(s / 60); s -= m * 60;
    setUnit('d', pad(d)); setUnit('h', pad(h)); setUnit('m', pad(m)); setUnit('s', pad(s));
    cdDays.forEach(function (el) { el.textContent = d; });
    return true;
  }
  if (updateCountdown()) {
    var cdTimer = setInterval(function () { if (!updateCountdown()) clearInterval(cdTimer); }, 1000);
  }

  /* ---------------- MENU ---------------- */
  var menu = $('#menu'), menuBtn = $('#menuBtn');
  function openMenu() {
    menu.classList.add('is-open'); menuBtn.setAttribute('aria-expanded', 'true');
    body.classList.add('is-locked');
    setTimeout(function () { var f = $('.menu__close', menu); f && f.focus(); }, 300);
  }
  function closeMenu() {
    menu.classList.remove('is-open'); menuBtn.setAttribute('aria-expanded', 'false');
    body.classList.remove('is-locked');
  }
  menuBtn.addEventListener('click', openMenu);
  $$('[data-close]', menu).forEach(function (el) { el.addEventListener('click', closeMenu); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('is-open')) { closeMenu(); menuBtn.focus(); } });

  /* ---------------- HEADER THEME + SCROLL ---------------- */
  var header = $('#header');
  var themed = $$('[data-head]');
  var toTop = $('#toTop');
  function onScroll() {
    var y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 120);
    toTop.classList.toggle('is-on', y > 900);
    var probe = 48, dark = false;
    for (var i = 0; i < themed.length; i++) {
      var r = themed[i].getBoundingClientRect();
      if (r.top <= probe && r.bottom > probe) { dark = themed[i].getAttribute('data-head') === 'dark'; break; }
    }
    header.classList.toggle('is-dark', dark);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });

  /* ---------------- BADGES (Pick your track) ---------------- */
  var tracks = [
    { n: '01', name: 'Company Internship', ill: 'ill-intern', disc: '#00ff00', txt: '#050805', inner: '#ffffff', acc: '#00ff00', must: true },
    { n: '02', name: 'Entrepreneurship', ill: 'ill-entre', disc: '#ffffff', txt: '#050805', inner: '#00ff00', acc: '#ffffff' },
    { n: '03', name: 'Research Fellowship', ill: 'ill-research', disc: '#66ff66', txt: '#050805', inner: '#ffffff', acc: '#66ff66' },
    { n: '04', name: 'Community Impact', ill: 'ill-community', disc: '#050805', txt: '#00ff00', inner: '#00ff00', acc: '#ffffff' },
    { n: '05', name: 'Study Abroad', ill: 'ill-abroad', disc: '#ccffcc', txt: '#050805', inner: '#ffffff', acc: '#00ff00' },
    { n: '06', name: 'Independent Study', ill: 'ill-cert', disc: '#00b300', txt: '#050805', inner: '#ccffcc', acc: '#ffffff' },
    { n: '07', name: 'Further Study', ill: 'ill-further', disc: '#ffffff', txt: '#006b00', inner: '#99ff99', acc: '#ffffff' }
  ];
  var badgeWrap = $('#badges');
  tracks.forEach(function (t, i) {
    var id = 'rim' + i;
    var rim = ('TRACK ' + t.n + ' ✦ ' + t.name.toUpperCase() + ' ✦ ');
    while (rim.length < 52) rim += rim;
    rim = rim.slice(0, 60);
    var a = document.createElement('a');
    a.className = 'badge'; a.href = '#track-' + (i + 1);
    a.setAttribute('aria-label', 'Track ' + t.n + ': ' + t.name);
    a.innerHTML =
      '<div class="badge__disc">' + (t.must ? '<span class="badge__must">WAJIB</span>' : '') +
      '<svg viewBox="0 0 200 200" aria-hidden="true">' +
      '<circle cx="100" cy="100" r="97" fill="' + t.disc + '" stroke="#050805" stroke-width="3"/>' +
      '<g class="badge__rim"><path id="' + id + '" d="M100,100 m-80,0 a80,80 0 1,1 160,0 a80,80 0 1,1 -160,0" fill="none"/>' +
      '<text font-family="Barlow Condensed, sans-serif" font-weight="800" font-size="15" letter-spacing="1.5" fill="' + t.txt + '"><textPath href="#' + id + '" textLength="500" lengthAdjust="spacing">' + rim + '</textPath></text></g>' +
      '<circle cx="100" cy="100" r="62" fill="' + t.inner + '" stroke="#050805" stroke-width="3"/>' +
      '<svg x="54" y="54" width="92" height="92" viewBox="0 0 240 240" style="color:#050805;--acc:' + t.acc + ';--paper:' + t.inner + '"><use href="#' + t.ill + '"/></svg>' +
      '</svg></div><span class="badge__name">' + t.name + '</span>';
    badgeWrap.appendChild(a);
  });

  /* ---------------- REVEAL ON SCROLL ---------------- */
  function startReveal() {
    var els = $$('[data-reveal],[data-stagger]');
    $$('[data-stagger]').forEach(function (g) {
      Array.prototype.forEach.call(g.children, function (c, i) { c.style.transitionDelay = (i * 0.08) + 's'; });
    });
    if (!('IntersectionObserver' in window) || reduce) { els.forEach(function (e) { e.classList.add('is-in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (e) { io.observe(e); });

    // "do now" words light up when near the middle of the viewport
    var words = $$('.now__w');
    var io2 = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { en.target.classList.toggle('is-on', en.isIntersecting); });
    }, { rootMargin: '-35% 0px -35% 0px' });
    words.forEach(function (w) { io2.observe(w); });
  }

  /* ---------------- HERO: pupil follows pointer ---------------- */
  var pupil = $('#pupil'), art = $('#heroArt');
  if (pupil && art && !reduce) {
    window.addEventListener('pointermove', function (e) {
      var r = art.getBoundingClientRect();
      var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      var dx = e.clientX - cx, dy = e.clientY - cy;
      var dist = Math.min(1, Math.hypot(dx, dy) / 500);
      var ang = Math.atan2(dy, dx);
      pupil.style.transform = 'translate(' + (Math.cos(ang) * 34 * dist).toFixed(1) + 'px,' + (Math.sin(ang) * 34 * dist).toFixed(1) + 'px)';
    }, { passive: true });
  }

  /* ---------------- HERO: text running along the wave ---------------- */
  var waveText = $('#waveText');
  if (waveText && !reduce) {
    var off = 0, unit = 0;
    try {
      var full = waveText.getComputedTextLength ? waveText.parentNode.getComputedTextLength() : 0;
      unit = full / 3; // text is repeated 3x
    } catch (e) { unit = 0; }
    if (unit > 0) {
      (function loop() {
        off -= 0.6; if (off <= -unit) off += unit;
        waveText.setAttribute('startOffset', off.toFixed(1));
        requestAnimationFrame(loop);
      })();
    }
  }

  /* ---------------- CHECKLIST (localStorage, optional) ---------------- */
  var boxes = $$('#checklistItems input');
  var KEY = 'enrichment-nm-2027-checklist';
  var saved = [];
  try { saved = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { saved = []; }
  function renderCheck() {
    var c = boxes.filter(function (b) { return b.checked; }).length;
    $('#chkCount').textContent = c;
    $('#chkBar').style.width = (c / boxes.length * 100) + '%';
  }
  boxes.forEach(function (b, i) {
    b.checked = !!saved[i];
    b.addEventListener('change', function () {
      try { localStorage.setItem(KEY, JSON.stringify(boxes.map(function (x) { return x.checked; }))); } catch (e) {}
      renderCheck();
    });
  });
  renderCheck();

  /* ---------------- WA GROUP: modal + floating button ---------------- */
  var waModal = $('#waModal'), waFloat = $('#waFloat');
  var JOINED = 'enrichment-nm-2027-wa-joined', LATER = 'enrichment-nm-2027-wa-later';
  function store(kind, key, val) { try { window[kind].setItem(key, val); } catch (e) {} }
  function read(kind, key) { try { return window[kind].getItem(key); } catch (e) { return null; } }
  var lastFocus = null;
  function openWa() {
    lastFocus = document.activeElement;
    waModal.hidden = false; body.classList.add('is-locked');
    setTimeout(function () { var b = $('.wa-modal__go', waModal); b && b.focus(); }, 80);
  }
  function closeWa() {
    if (waModal.hidden) return;
    waModal.hidden = true;
    if (!menu.classList.contains('is-open')) body.classList.remove('is-locked');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  // Pop-up selalu muncul setiap halaman dibuka / di-refresh
  function maybeShowWaModal() { openWa(); }
  var joinedNow = false;
  function syncPulse() { waFloat.classList.toggle('is-pulse', !joinedNow); }
  $$('[data-wa-close]', waModal).forEach(function (el) {
    el.addEventListener('click', function () { store('sessionStorage', LATER, '1'); closeWa(); });
  });
  $('#waDone').addEventListener('click', function () { joinedNow = true; syncPulse(); closeWa(); });
  $$('[data-wa-join]').forEach(function (el) {
    el.addEventListener('click', function () { store('sessionStorage', LATER, '1'); setTimeout(closeWa, 150); });
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !waModal.hidden) { store('sessionStorage', LATER, '1'); closeWa(); } });
  syncPulse();

  /* ---------------- Coordinator office hours (WIB) ---------------- */
  var coordStatus = $('#coordStatus');
  function updateCoord() {
    if (!coordStatus) return;
    var now = new Date(Date.now() + 7 * 3600 * 1000); // shift to WIB, read with UTC getters
    var day = now.getUTCDay(), mins = now.getUTCHours() * 60 + now.getUTCMinutes();
    var open = day >= 1 && day <= 5 && mins >= 8 * 60 && mins < 17 * 60;
    coordStatus.classList.toggle('is-open', open);
    if (open) { coordStatus.textContent = 'Available now'; return; }
    var names = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    var next = day, sameDay = day >= 1 && day <= 5 && mins < 8 * 60;
    if (!sameDay) { do { next = (next + 1) % 7; } while (next === 0 || next === 6); }
    var label = sameDay ? 'today' : (next === (day + 1) % 7 ? 'tomorrow' : names[next]);
    coordStatus.textContent = 'Outside office hours · back ' + label + ' 08.00 WIB';
  }
  updateCoord(); setInterval(updateCoord, 60000);

  /* ---------------- GO ---------------- */
  runSplash();
})();
