/* =========================================================
   PLAY LAYER (uji coba)
   - Pasir pixel di landing page (jatuh dari kursor / sentuhan, menumpuk di pita running text)
   - Jam pasir pixel di countdown (ketuk untuk membalik)
   - Mata di hero bisa diklik (berkedip + menyemburkan pixel, easter egg di klik ke-7)
   - Kuis singkat "Track kamu yang mana?" di bagian Cara Memilih Track
   Untuk mematikan semuanya: hapus baris <link play.css> dan <script play.js> di index.html.
   ========================================================= */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var DEADLINE = new Date('2027-01-01T23:59:59+07:00');
  var START = new Date('2026-11-28T00:00:00+07:00'); // titik awal isi jam pasir (tanggal website dirilis)

  /* =========================================================
     1. HERO PIXEL SAND
     ========================================================= */
  var hero = $('.hero');
  var sand = null;
  if (hero && !reduce) sand = makeSand(hero);

  function makeSand(host) {
    var cv = document.createElement('canvas');
    cv.className = 'sand'; cv.setAttribute('aria-hidden', 'true');
    host.insertBefore(cv, host.firstChild);
    var ctx = cv.getContext('2d');
    var COLORS = [null, '#050805', '#050805', '#050805', '#ffffff', '#006b00', '#0b2e0b'];
    var cell, cols, rows, grid, floor, dpr, count = 0, cap, active = 0, visible = true, dirty = true;

    function layout() {
      var r = host.getBoundingClientRect();
      var small = r.width < 720;
      cell = small ? 6 : 7;
      cap = small ? 1100 : 2600;
      var nc = Math.ceil(r.width / cell), nr = Math.ceil(r.height / cell);
      var old = grid, oc = cols, or = rows;
      cols = nc; rows = nr;
      grid = new Uint8Array(cols * rows);
      if (old) { // keep existing grains where possible
        for (var y = 0; y < Math.min(or, rows); y++) for (var x = 0; x < Math.min(oc, cols); x++) grid[y * cols + x] = old[y * oc + x];
      }
      dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
      computeFloor(r);
      // drop grains that are now under the floor
      count = 0;
      for (var x2 = 0; x2 < cols; x2++) for (var y2 = 0; y2 < rows; y2++) {
        var i = y2 * cols + x2; if (!grid[i]) continue;
        if (y2 >= floor[x2]) grid[i] = 0; else count++;
      }
      active = 90; dirty = true;
    }

    // floor = top edge of the black running-text band (falls back to hero bottom)
    function computeFloor(heroRect) {
      floor = new Int16Array(cols);
      for (var i = 0; i < cols; i++) floor[i] = rows;
      var path = document.getElementById('wavePath');
      if (!path || !path.getScreenCTM) return;
      var m = path.getScreenCTM(); if (!m) return;
      var len = path.getTotalLength(), N = 160, half = 34 * m.d;
      var pts = [];
      for (var k = 0; k <= N; k++) {
        var p = path.getPointAtLength(len * k / N);
        pts.push([m.a * p.x + m.c * p.y + m.e - heroRect.left, m.b * p.x + m.d * p.y + m.f - heroRect.top - half]);
      }
      for (var c = 0; c < cols; c++) {
        var cx = (c + .5) * cell, yv = null;
        for (var j = 0; j < pts.length - 1; j++) {
          var a = pts[j], b = pts[j + 1];
          if ((cx >= a[0] && cx <= b[0]) || (cx <= a[0] && cx >= b[0])) {
            var t = (cx - a[0]) / ((b[0] - a[0]) || 1); yv = a[1] + (b[1] - a[1]) * t; break;
          }
        }
        if (yv !== null) floor[c] = Math.max(0, Math.min(rows, Math.floor(yv / cell)));
      }
    }

    function put(px, py) {
      var x = Math.floor(px / cell), y = Math.floor(py / cell);
      if (x < 0 || x >= cols || y < 0 || y >= floor[x]) return;
      var i = y * cols + x; if (grid[i]) return;
      grid[i] = 1 + Math.floor(Math.random() * (COLORS.length - 1));
      count++; active = 90;
    }
    function spawn(px, py, n, spread) {
      for (var k = 0; k < n; k++) put(px + (Math.random() - .5) * spread, py + (Math.random() - .5) * spread);
    }

    function step() {
      var moved = false;
      for (var y = rows - 2; y >= 0; y--) {
        var ltr = (y + (Date.now() >> 4)) & 1;
        for (var k = 0; k < cols; k++) {
          var x = ltr ? k : cols - 1 - k, i = y * cols + x, v = grid[i];
          if (!v) continue;
          var ny = y + 1;
          if (ny < floor[x] && !grid[i + cols]) { grid[i + cols] = v; grid[i] = 0; moved = true; continue; }
          var d = Math.random() < .5 ? -1 : 1;
          for (var t = 0; t < 2; t++, d = -d) {
            var nx = x + d;
            if (nx < 0 || nx >= cols) continue;
            if (ny < floor[nx] && !grid[ny * cols + nx] && !grid[y * cols + nx]) { grid[ny * cols + nx] = v; grid[i] = 0; moved = true; break; }
          }
        }
      }
      return moved;
    }

    function melt() { // keep the pile from growing forever: dissolve random grains
      if (count <= cap) return;
      var remove = Math.ceil((count - cap * .85)), tries = 0;
      while (remove > 0 && tries < remove * 40) {
        tries++;
        var i = Math.floor(Math.random() * grid.length);
        if (grid[i]) { grid[i] = 0; count--; remove--; }
      }
      active = 90;
    }

    function draw() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cv.width, cv.height);
      var s = cell - 1;
      for (var c = 1; c < COLORS.length; c++) {
        ctx.fillStyle = COLORS[c];
        for (var i = 0; i < grid.length; i++) if (grid[i] === c) ctx.fillRect((i % cols) * cell, Math.floor(i / cols) * cell, s, s);
      }
    }

    var lastMelt = 0;
    function loop(t) {
      if (visible) {
        if (active > 0) { if (step()) { dirty = true; active = 90; } else active--; }
        if (t - lastMelt > 1200) { lastMelt = t; melt(); }
        if (dirty) { draw(); dirty = false; }
      }
      requestAnimationFrame(loop);
    }

    // input: mouse / pen trail
    var lx = null, ly = null, acc = 0;
    host.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      var r = host.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (lx !== null) acc += Math.hypot(x - lx, y - ly);
      lx = x; ly = y;
      while (acc > 9) { acc -= 9; spawn(x, y, 1, 14); }
    }, { passive: true });
    host.addEventListener('pointerleave', function () { lx = ly = null; });
    // touch trail (does not block scrolling)
    host.addEventListener('touchmove', function (e) {
      var r = host.getBoundingClientRect();
      for (var k = 0; k < e.touches.length; k++) spawn(e.touches[k].clientX - r.left, e.touches[k].clientY - r.top, 2, 18);
    }, { passive: true });
    // click on empty hero space = small burst
    host.addEventListener('click', function (e) {
      if (e.target.closest('a,button,.countdown,#heroArt,.hero__title')) return;
      var r = host.getBoundingClientRect();
      spawn(e.clientX - r.left, e.clientY - r.top, 26, 44);
    });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(host);
    }
    var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(layout, 150); });
    layout();
    // re-measure once fonts + splash have settled the layout
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
    setTimeout(layout, 3200);
    requestAnimationFrame(loop);

    return {
      burstAt: function (clientX, clientY, n, spread) {
        var r = host.getBoundingClientRect(); spawn(clientX - r.left, clientY - r.top, n, spread);
      }
    };
  }

  // little tip under the hero buttons (desktop/touch wording)
  var cta = $('.hero__cta');
  if (cta && sand) {
    var tip = document.createElement('p');
    tip.className = 'sand-tip fade-up d3';
    tip.textContent = window.matchMedia('(hover: hover)').matches ? 'Gerakkan kursor di area hijau, pixel-nya akan berjatuhan.' : 'Usap layar di area hijau, pixel-nya akan berjatuhan.';
    cta.parentNode.insertBefore(tip, cta.nextSibling);
  }

  /* =========================================================
     2. HOURGLASS IN COUNTDOWN
     ========================================================= */
  var units = $('.countdown__units');
  if (units) makeHourglass(units);

  function makeHourglass(unitsEl) {
    var row = document.createElement('div'); row.className = 'cd-row';
    unitsEl.parentNode.insertBefore(row, unitsEl); row.appendChild(unitsEl);
    var btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'hg';
    btn.setAttribute('aria-label', 'Jam pasir: ketuk untuk membalik');
    btn.innerHTML = '<canvas width="60" height="108"></canvas><small>Tap ⟲</small>';
    row.appendChild(btn);
    var cv = btn.querySelector('canvas'), ctx = cv.getContext('2d');
    var C = 15, R = 27, S = 4, MID = 7; // cols, rows, cell px; glass rows 1..25, caps at 0 and 26
    cv.width = C * S; cv.height = R * S;
    var allowed = new Uint8Array(C * R), grid = new Uint8Array(C * R);
    function hw(g) { if (g === 12) return 0; var gg = g < 12 ? g : 24 - g; return Math.round(6 - gg * 5 / 11); }
    for (var g = 0; g < 25; g++) { var w = hw(g); for (var x = MID - w; x <= MID + w; x++) allowed[(g + 1) * C + x] = 1; }
    // fill according to remaining time
    var ratio = Math.max(0, Math.min(1, (DEADLINE - new Date()) / (DEADLINE - START)));
    var capTop = 0; for (var g2 = 0; g2 < 12; g2++) capTop += hw(g2) * 2 + 1;
    var topN = Math.round(capTop * ratio), botN = capTop - topN;
    function fillFrom(startG, dir, n) {
      for (var g3 = startG; n > 0 && g3 >= 0 && g3 <= 24; g3 += dir) {
        var w3 = hw(g3), order = [MID];
        for (var d = 1; d <= w3; d++) { order.push(MID - d); order.push(MID + d); }
        for (var o = 0; o < order.length && n > 0; o++) { grid[(g3 + 1) * C + order[o]] = 1; n--; }
      }
    }
    fillFrom(11, -1, topN); fillFrom(24, -1, botN);

    var flipping = false, lastNeck = 0;
    function step(t) {
      var moved = false;
      for (var y = R - 2; y >= 0; y--) {
        var ltr = (y + (t >> 5)) & 1;
        for (var k = 0; k < C; k++) {
          var x = ltr ? k : C - 1 - k, i = y * C + x;
          if (!grid[i]) continue;
          var ny = y + 1, below = ny * C + x;
          if (y === 12 && t - lastNeck < 900) continue; // the neck lets one grain through at a time
          if (allowed[below] && !grid[below]) { grid[below] = 1; grid[i] = 0; moved = true; if (y === 12) lastNeck = t; continue; }
          var d = Math.random() < .5 ? -1 : 1;
          for (var s = 0; s < 2; s++, d = -d) {
            var nx = x + d; if (nx < 0 || nx >= C) continue;
            var j = ny * C + nx;
            if (allowed[j] && !grid[j]) { grid[j] = 1; grid[i] = 0; moved = true; if (y === 12) lastNeck = t; break; }
          }
        }
      }
      return moved;
    }
    function draw() {
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.fillStyle = '#00b300'; ctx.fillRect(0, 0, C * S, S); ctx.fillRect(0, (R - 1) * S, C * S, S);
      for (var y = 1; y < R - 1; y++) for (var x = 0; x < C; x++) {
        var i = y * C + x;
        if (allowed[i]) {
          ctx.fillStyle = grid[i] ? '#00ff00' : '#102910';
          ctx.fillRect(x * S, y * S, S - (grid[i] ? 0 : 1), S - (grid[i] ? 0 : 1));
        } else if ((x + 1 < C && allowed[i + 1]) || (x - 1 >= 0 && allowed[i - 1])) {
          ctx.fillStyle = '#006b00'; ctx.fillRect(x * S, y * S, S - 1, S - 1);
        }
      }
    }
    var tick = 0;
    function loop(t) {
      if (!flipping && !reduce) { if (++tick % 2 === 0) { step(t); draw(); } }
      requestAnimationFrame(loop);
    }
    draw(); requestAnimationFrame(loop);

    btn.addEventListener('click', function () {
      if (flipping) return; flipping = true;
      cv.classList.add('flip');
      setTimeout(function () {
        var copy = grid.slice();
        for (var y = 0; y < R; y++) for (var x = 0; x < C; x++) grid[y * C + x] = copy[(R - 1 - y) * C + (C - 1 - x)];
        cv.style.transition = 'none'; cv.classList.remove('flip'); draw();
        void cv.offsetWidth; cv.style.transition = '';
        flipping = false;
      }, reduce ? 0 : 720);
    });
  }

  /* =========================================================
     3. CLICKABLE EYE + EASTER EGG
     ========================================================= */
  var art = $('#heroArt'), pupil = $('#pupil');
  if (art && pupil) {
    var lid = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    lid.setAttribute('class', 'lid');
    pupil.parentNode.insertBefore(lid, pupil); lid.appendChild(pupil);
    var lens = art.querySelector('.lens');
    var hint = document.createElement('div');
    hint.className = 'play-hint'; hint.innerHTML = '<i>👁</i>psst… klik matanya';
    art.appendChild(hint);
    var clicks = 0, toastShown = false;
    art.addEventListener('click', function (e) {
      clicks++;
      hint.classList.add('is-gone');
      lid.classList.remove('blink'); void lid.getBoundingClientRect(); lid.classList.add('blink');
      lens.classList.remove('poke'); void lens.getBoundingClientRect(); lens.classList.add('poke');
      if (sand) {
        var r = pupil.getBoundingClientRect();
        sand.burstAt(r.left + r.width / 2, r.top + r.height / 2, 34, 110);
      }
      if (clicks === 7 && !toastShown) { toastShown = true; showToast(); }
    });
  }
  function showToast() {
    var t = document.createElement('div');
    t.className = 'play-toast'; t.setAttribute('role', 'status');
    t.innerHTML = '<div><b>7 klik, 7 track!</b><span>Matanya sudah lihat semua pilihanmu. Giliran kamu.</span></div><a href="#pilih-track">Lihat track →</a><button type="button" aria-label="Tutup">✕</button>';
    document.body.appendChild(t);
    requestAnimationFrame(function () { t.classList.add('is-on'); });
    var close = function () { t.classList.remove('is-on'); setTimeout(function () { t.remove(); }, 700); };
    t.querySelector('button').addEventListener('click', close);
    t.querySelector('a').addEventListener('click', close);
    setTimeout(close, 9000);
  }

  /* =========================================================
     4. QUIZ — "Track kamu yang mana?"
     ========================================================= */
  var host = $('#memilih .wrap');
  if (host) makeQuiz(host);

  function makeQuiz(wrap) {
    var TRACKS = {
      1: ['Company Internship', 'Mahasiswa yang ingin membangun portofolio kerja, memahami ritme industri, dan membuka peluang rekrutmen setelah lulus.'],
      2: ['Entrepreneurship', 'Mahasiswa yang sudah memiliki ide bisnis atau usaha berjalan dan ingin mengembangkannya secara serius dengan pendampingan.'],
      3: ['Research Fellowship', 'Mahasiswa yang berencana melanjutkan studi ke jenjang magister atau ingin memperdalam kemampuan riset dan penulisan ilmiah.'],
      4: ['Community Impact Internship', 'Mahasiswa yang ingin bekerja langsung bersama masyarakat dan melihat dampak karyanya di lapangan.'],
      5: ['Study Abroad', 'Mahasiswa yang ingin membangun international exposure, pengalaman multikultural, jejaring global, dan daya adaptasi.'],
      6: ['Specific Independent Study', 'Mahasiswa yang ingin memperdalam satu keahlian teknis secara terstruktur dan memiliki bukti sertifikasi.'],
      7: ['Further Study', 'Mahasiswa dengan rencana akademik jangka panjang yang ingin mempersingkat perjalanan dari S1 menuju S2.']
    };
    var QS = [
      { q: 'Setelah lulus, kamu paling ingin…', o: [
        ['Langsung berkarier di industri kreatif', { 1: 2 }],
        ['Punya bisnis atau startup sendiri', { 2: 2 }],
        ['Lanjut S2 atau berkarier di dunia akademik', { 3: 2, 7: 2 }],
        ['Berkarya untuk masyarakat dan lingkungan', { 4: 2 }]] },
      { q: 'Pengalaman apa yang paling kamu cari?', o: [
        ['Pengalaman profesional di industri', { 1: 2 }],
        ['Membangun bisnis sendiri', { 2: 2 }],
        ['Riset dan publikasi', { 3: 2 }],
        ['Pengalaman sosial dan kemasyarakatan', { 4: 2 }],
        ['Pengalaman internasional', { 5: 2 }],
        ['Sertifikasi industri yang spesifik', { 6: 2 }],
        ['Mempercepat jalan menuju S2', { 7: 2 }]] },
      { q: 'Cara belajar yang paling cocok buat kamu?', o: [
        ['Turun langsung ke lapangan bersama orang lain', { 4: 1, 1: 1 }],
        ['Membangun sesuatu dari nol', { 2: 1 }],
        ['Mendalami satu skill teknis sampai tuntas', { 6: 1 }],
        ['Beradaptasi di lingkungan dan budaya baru', { 5: 1 }],
        ['Membaca, menganalisis, dan menulis', { 3: 1, 7: 1 }]] }
    ];
    var box = document.createElement('div');
    box.className = 'quiz'; box.id = 'kuis'; box.setAttribute('aria-live', 'polite');
    var anchor = wrap.querySelector('.choose__list');
    wrap.insertBefore(box, anchor);
    var px = '<div class="quiz__px" aria-hidden="true"><i style="width:22px;height:22px;right:30px;top:30px"></i><i style="width:14px;height:14px;right:62px;top:20px"></i><i style="width:10px;height:10px;right:20px;top:64px"></i><i style="width:8px;height:8px;right:56px;top:56px;background:#fff"></i></div>';
    var idx = 0, score;

    function head() {
      var dots = ''; for (var k = 0; k < QS.length; k++) dots += '<i class="' + (k <= idx ? 'on' : '') + '"></i>';
      return px + '<div class="quiz__top"><span class="quiz__tag">✦ Kuis 30 detik · Track kamu yang mana?</span><div class="quiz__dots">' + dots + '</div></div>';
    }
    function start() { idx = 0; score = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0 }; render(); }
    function render() {
      var Q = QS[idx], opts = '';
      Q.o.forEach(function (o, k) { opts += '<button type="button" class="quiz__opt" data-k="' + k + '"><span>' + String.fromCharCode(65 + k) + '</span>' + o[0] + '</button>'; });
      box.innerHTML = head() + '<div class="quiz__stage"><h3 class="quiz__q"><small>Pertanyaan ' + (idx + 1) + ' dari ' + QS.length + '</small>' + Q.q + '</h3><div class="quiz__opts">' + opts + '</div></div>';
      Array.prototype.forEach.call(box.querySelectorAll('.quiz__opt'), function (b) {
        b.addEventListener('click', function () {
          var add = Q.o[+b.getAttribute('data-k')][1];
          for (var t in add) score[t] += add[t];
          idx++;
          if (idx < QS.length) render(); else result();
        });
      });
    }
    function result() {
      var list = Object.keys(score).map(Number).sort(function (a, b) { return score[b] - score[a] || a - b; });
      var best = [list[0]];
      if (score[list[1]] > 0 && score[list[0]] - score[list[1]] <= 1) best.push(list[1]);
      var cards = '';
      best.forEach(function (t, k) {
        cards += '<a class="quiz__card' + (k ? ' alt' : '') + '" href="#track-' + t + '"><span class="quiz__badge">' + (k ? 'Juga cocok' : 'Paling cocok') + '</span><span class="n">0' + t + '</span><b>' + TRACKS[t][0] + '</b><p>' + TRACKS[t][1] + '</p><em>Lihat detail track →</em></a>';
      });
      var notes = '<p>Company Internship tetap wajib minimal di salah satu semester. Hasil ini membantumu menimbang track untuk semester lainnya.</p>';
      if (best.indexOf(7) > -1) notes += '<p>Further Study: saat ini belum ada kerja sama lebih lanjut dengan DKV dan New Media.</p>';
      notes += '<p>Hasil kuis hanya gambaran awal. Pelajari syarat tiap track dan konsultasikan pilihanmu sebelum mendaftar.</p>';
      box.innerHTML = px + '<div class="quiz__top"><span class="quiz__tag">✦ Hasil kuis</span><div class="quiz__dots"><i class="on"></i><i class="on"></i><i class="on"></i></div></div><div class="quiz__stage"><h3 class="quiz__q"><small>Berdasarkan jawabanmu</small>Track yang paling nyambung</h3><div class="quiz__res">' + cards + '</div><div class="quiz__notes">' + notes + '</div><button type="button" class="quiz__again">↺ Ulangi kuis</button></div>';
      box.querySelector('.quiz__again').addEventListener('click', start);
    }
    start();
  }
})();
