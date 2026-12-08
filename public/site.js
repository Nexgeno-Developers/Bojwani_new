/* The Grand site motion ("Template 2", ported from The-Grand-New-2.html).
   All text and pictures come from the page markup (filled from the admin); nothing here is content.
   - hero: picture opens from a rounded frame, tilts with the pointer, zooms as you scroll; the light tubes in the picture glow
   - experience / residences / highlights / location / amenities / legacy / legal: scroll-driven moves, see each block below */
(function () {
  if (window.__grandMotion) return; // Next can run the script again on client navigation
  window.__grandMotion = true;
  var $ = function (s, c) { return (c || document).querySelector(s); },
    $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };
  var vh = innerHeight; addEventListener('resize', function () { vh = innerHeight; });
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var raf = function (f) { requestAnimationFrame(f); };

  /* start the hero reveal */
  document.body.classList.remove('lock');
  setTimeout(function () { document.body.classList.add('ready'); }, 120);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { dispatchEvent(new Event('resize')); });

  /* reveal sections as they come into view */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: .15 });
  $$('.obs').forEach(function (el) { io.observe(el); });
  $$('#ht .up').forEach(function (el) {
    var t = setInterval(function () { if (document.body.classList.contains('ready')) { el.classList.add('in'); clearInterval(t); } }, 200);
  });

  /* icons draw themselves: every path gets length 1 */
  $$('.ic path,.ic circle,.ic rect,.ic line,.ic polyline,.ic polygon,.ic ellipse').forEach(function (p) { p.setAttribute('pathLength', '1'); });
  $$('.bento .fc').forEach(function (li) { var ic = li.querySelector('.ic'); if (ic) ic.style.setProperty('--i', li.style.getPropertyValue('--i')); });

  /* main scroll loop: parallax, header, hero, amenities panel, residence cards */
  var par = $$('[data-par]').map(function (el) { return { el: el, s: parseFloat(el.dataset.par), y: 0, box: el.parentElement }; });
  var hd = $('#hd'), exp = $('#exp'), himg = $('#himg'), ht = $('#ht'), panel = $('#panel'), rh = $('#rh'), rhd = $('#res .hdr'), cards = $$('.card');
  var mx3d = 0, my3d = 0, tx3d = 0, ty3d = 0;
  addEventListener('mousemove', function (e) { tx3d = e.clientX / innerWidth * 2 - 1; ty3d = e.clientY / innerHeight * 2 - 1; });
  (function tick() {
    var y = scrollY;
    par.forEach(function (o) {
      var r = o.box.getBoundingClientRect(); if (r.bottom < -200 || r.top > vh + 200) return;
      var t = (r.top + r.height / 2 - vh / 2) * o.s; o.y += (t - o.y) * .1; o.el.style.transform = 'translate3d(0,' + o.y.toFixed(1) + 'px,0)';
    });
    if (hd && exp) hd.classList.toggle('show', exp.getBoundingClientRect().bottom < 70);
    var hp = clamp(y / vh, 0, 1); mx3d += (tx3d - mx3d) * .06; my3d += (ty3d - my3d) * .06;
    if (himg) himg.style.transform = 'perspective(1600px) rotateX(' + (-my3d * 2.4).toFixed(3) + 'deg) rotateY(' + (mx3d * 3).toFixed(3) + 'deg) scale(' + (1.05 + hp * .3) + ')';
    if (ht) { ht.style.transform = 'translateY(' + (-hp * 90) + 'px)'; ht.style.opacity = 1 - hp * 1.3; }
    if (panel) { var pr = panel.getBoundingClientRect(); panel.style.setProperty('--p', clamp(1 - (pr.top - vh * .1) / (vh * .8), 0, 1).toFixed(3)); }
    if (rh && rhd) { var rr = rhd.getBoundingClientRect(); rh.style.transform = 'translate3d(' + (clamp((rr.top - vh * .2) / vh, -1, 1) * -12) + 'vw,0,0)'; }
    cards.forEach(function (c, i) {
      var nx = cards[i + 1]; if (!nx) return;
      var r = nx.getBoundingClientRect(), p = clamp(1 - r.top / vh, 0, 1);
      c.style.transformOrigin = '50% 0';
      c.style.transform = 'perspective(1400px) rotateX(' + (p * 7).toFixed(2) + 'deg) translateZ(' + (-p * 90).toFixed(1) + 'px) scale(' + (1 - p * .04) + ')';
      var dm = $('.dm', c); if (dm) dm.style.opacity = p * .55;
    });
    raf(tick);
  })();

  /* cursor with a label over [data-cur] */
  var cur = $('#cur');
  if (cur) {
    var cx = 0, cy = 0, mx = 0, my = 0;
    addEventListener('mousemove', function (e) { mx = e.clientX; my = e.clientY; cur.classList.add('on'); });
    (function f() { cx += (mx - cx) * .2; cy += (my - cy) * .2; cur.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0)'; raf(f); })();
    $$('[data-cur]').forEach(function (el) {
      el.addEventListener('mouseenter', function () { cur.classList.add('big'); cur.firstChild.textContent = el.dataset.cur; });
      el.addEventListener('mouseleave', function () { cur.classList.remove('big'); });
    });
  }

  /* dialogs */
  $$('[data-open-dialog]').forEach(function (b) { b.addEventListener('click', function () { var d = document.getElementById(b.dataset.openDialog); if (d && d.showModal) d.showModal(); }); });
  $$('[data-close-dialog]').forEach(function (b) { b.addEventListener('click', function () { b.closest('dialog').close(); }); });
  $$('dialog').forEach(function (d) { d.addEventListener('click', function (e) { if (e.target === d) d.close(); }); });

  /* active menu link follows the section in view */
  var links = $$('#hd nav a'), secs = links.map(function (a) { return $(a.getAttribute('href')); });
  var mlinks = $$('#menuDlg .md-nav a');
  mlinks.forEach(function (a) { a.addEventListener('click', function () { var d = $('#menuDlg'); if (d && d.open) d.close(); }); });
  function spy() {
    var c = 0, line = innerHeight * .4, resEl = $('#res');
    secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top <= line) c = i; });
    if (exp && resEl && exp.getBoundingClientRect().top <= line && resEl.getBoundingClientRect().top > line) c = 0;
    links.forEach(function (a, i) { a.classList.toggle('on', i === c); if (mlinks[i]) mlinks[i].classList.toggle('on', i === c); });
  }
  addEventListener('scroll', spy, { passive: true }); spy();

  /* hero light tubes: find the bright tubes in the picture, then light each one in turn; scrolling sweeps a wave across them */
  (function () {
    var host = $('#himg'), raw = getComputedStyle(document.documentElement).getPropertyValue('--i-hero'), m = raw.match(/url\(\s*["']?([^"')]+)["']?\s*\)/);
    if (!host || !m) return;
    var im = new Image();
    im.onload = function () {
      var W = 900, H = Math.round(im.naturalHeight * W / im.naturalWidth), c = document.createElement('canvas'); c.width = W; c.height = H;
      var x = c.getContext('2d'); x.drawImage(im, 0, 0, W, H);
      var d; try { d = x.getImageData(0, 0, W, H).data; } catch (e) { return; } // picture from another site: skip the glow
      var lim = Math.round(H * .62), mask = new Uint8Array(W * H);
      for (var y = 0; y < lim; y++) for (var xx = 0; xx < W; xx++) { var i = (y * W + xx) * 4; if (Math.min(d[i], d[i + 1], d[i + 2]) >= 214) mask[y * W + xx] = 1; }
      var seen = new Uint8Array(W * H), comps = [];
      for (var p = 0; p < W * H; p++) {
        if (!mask[p] || seen[p]) continue; var st = [p], px = []; seen[p] = 1;
        while (st.length) {
          var q = st.pop(); px.push(q); var qx = q % W, qy = (q - qx) / W;
          for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
            var nx = qx + dx, ny = qy + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= lim) continue;
            var n = ny * W + nx; if (mask[n] && !seen[n]) { seen[n] = 1; st.push(n); }
          }
        }
        if (px.length < 14 || px.length > W * H * .012) continue;
        var x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1, sx = 0;
        px.forEach(function (q) { var a = q % W, b = (q - a) / W; if (a < x0) x0 = a; if (a > x1) x1 = a; if (b < y0) y0 = b; if (b > y1) y1 = b; sx += a; });
        if (Math.max(x1 - x0 + 1, y1 - y0 + 1) < 10) continue;
        comps.push({ px: px, cx: sx / px.length });
      }
      comps.sort(function (a, b) { return a.cx - b.cx; });
      var grp = document.createElement('div'); grp.className = 'tubes'; host.appendChild(grp);
      var tmp = document.createElement('canvas'); tmp.width = W; tmp.height = H; var tx = tmp.getContext('2d');
      var tubes = comps.map(function (cp) {
        tx.clearRect(0, 0, W, H); var id = tx.createImageData(W, H);
        cp.px.forEach(function (q) { var o = q * 4; id.data[o] = 255; id.data[o + 1] = 246; id.data[o + 2] = 215; id.data[o + 3] = 255; });
        tx.putImageData(id, 0, 0);
        var cv = document.createElement('canvas'); cv.width = W; cv.height = H; var g = cv.getContext('2d');
        g.shadowColor = 'rgba(255,214,120,.95)'; g.shadowBlur = 26; g.drawImage(tmp, 0, 0);
        g.shadowColor = 'rgba(255,238,175,1)'; g.shadowBlur = 9; g.drawImage(tmp, 0, 0); g.shadowBlur = 0; g.drawImage(tmp, 0, 0);
        cv.className = 'tube'; grp.appendChild(cv); return cv;
      });
      var N = tubes.length; if (!N) return; var t0 = null, ready = false, last = [];
      (function loop(t) {
        if (document.body.classList.contains('ready') && !ready) { ready = true; t0 = t; }
        if (scrollY > innerHeight * 1.15 || document.hidden) { raf(loop); return; }
        var sc = Math.min(scrollY / innerHeight, 1), T = t / 1000;
        tubes.forEach(function (cv, i) {
          var ig = ready ? Math.max(0, Math.min(1, ((t - t0) / 1000 - 1.2 - i * .16) / .7)) : 0,
            fl = .62 + .22 * Math.sin(T * 1.4 + i * 1.9),
            wave = Math.max(0, 1 - Math.abs(sc * (N + 3) - i - 1) / 2.4);
          var v = Math.min(1, ig * (fl + .7 * wave)).toFixed(2); if (last[i] !== v) { last[i] = v; cv.style.opacity = v; }
        });
        raf(loop);
      })(0);
    };
    var go = function () { im.src = m[1]; };
    if (window.requestIdleCallback) requestIdleCallback(function () { setTimeout(go, 1200); }, { timeout: 3500 }); else setTimeout(go, 2200);
  })();

  /* highlights: plain static grid (no scroll animation) */

  /* legacy: pinned story - the number fills with gold, the heading rises word by word, the text follows */
  (function () {
    var sec = $('#leg'), st = sec && $('.legs', sec); if (!st) return;
    var big = $('#bigy', st), yrs = $('.yrs', st), words = $$('h2 .w>span', st), ps = $$('.lgcard p', st), card = $('.lgcard', st),
      rail = $('.rail', st), fill = rail && rail.firstElementChild, ring = $('.ring', st), spot = $('.spot', st), bg = $('.bg2', st), c = 0;
    var ez = function (t) { return 1 - Math.pow(1 - t, 3); }, seg = function (p, a, b) { return clamp((p - a) / (b - a), 0, 1); };
    (function loop() {
      var r = sec.getBoundingClientRect(); if (r.bottom < -50 || r.top > vh + 50) { raf(loop); return; }
      var p = clamp(-r.top / (r.height - vh), 0, 1); c += (p - c) * .13;
      var ea = ez(seg(c, 0, .3));
      if (big) {
        big.style.transform = 'translate3d(' + (26 * (1 - ea)).toFixed(2) + 'vw,' + (14 * (1 - ea)).toFixed(2) + 'vh,0) scale(' + (1 + 1.15 * (1 - ea)).toFixed(3) + ')';
        big.style.opacity = (.35 + .65 * ea).toFixed(3); big.style.setProperty('--f', (ez(seg(c, .04, .3)) * 100).toFixed(1) + '%');
      }
      if (spot) spot.style.transform = 'translate3d(' + (c * 70 - 10).toFixed(1) + 'vw,' + (Math.sin(c * 3.2) * 8).toFixed(1) + 'vh,0)';
      if (yrs) { var yq = ez(seg(c, .22, .34)); yrs.style.opacity = yq.toFixed(3); yrs.style.transform = 'translateY(' + ((1 - yq) * 16).toFixed(1) + 'px)'; }
      words.forEach(function (w, i) {
        var q = ez(seg(c, .3 + i * .05, .3 + i * .05 + .12));
        w.style.transform = 'translateY(' + ((1 - q) * 105).toFixed(1) + '%)'; w.style.filter = q < 1 ? 'blur(' + ((1 - q) * 8).toFixed(1) + 'px)' : 'none'; w.style.opacity = (.2 + .8 * q).toFixed(3);
      });
      if (card) { var cq = ez(seg(c, .5, .74)); card.style.opacity = cq.toFixed(3); card.style.transform = 'translate3d(' + ((1 - cq) * 9).toFixed(2) + 'vw,0,0) rotateY(' + ((1 - cq) * -18).toFixed(1) + 'deg)'; }
      ps.forEach(function (el, i) { var q = ez(seg(c, .6 + i * .09, .72 + i * .09)); el.style.opacity = q.toFixed(3); el.style.transform = 'translateY(' + ((1 - q) * 30).toFixed(1) + 'px)'; });
      if (fill) fill.style.transform = 'scaleY(' + clamp(c / .97, 0, 1).toFixed(3) + ')';
      if (ring) { ring.style.transform = 'scale(' + (.7 + .5 * c).toFixed(3) + ') rotate(' + (c * 40).toFixed(1) + 'deg)'; ring.style.opacity = (.2 + .8 * Math.sin(Math.PI * clamp(c, 0, 1))).toFixed(3); }
      if (bg) bg.style.transform = 'scale(' + (1.12 - .12 * c).toFixed(4) + ') translate3d(' + (-2 + 4 * c).toFixed(2) + '%,0,0)';
      raf(loop);
    })();
  })();

  /* 3D tilt that follows the pointer */
  (function () {
    if (matchMedia('(hover:none)').matches) return;
    var items = [];
    [['.amg .am', 12, 22], ['.gl-map', 5, 14]].forEach(function (x) {
      $$(x[0]).forEach(function (el) {
        var o = { el: el, k: x[1], z: x[2], rx: 0, ry: 0, tz: 0, trx: 0, try_: 0, ttz: 0, on: false }; items.push(o); el.classList.add('tilting');
        el.addEventListener('mousemove', function (e) { var r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5; o.trx = -py * o.k * 2; o.try_ = px * o.k * 2; o.ttz = o.z; o.on = true; });
        el.addEventListener('mouseleave', function () { o.trx = 0; o.try_ = 0; o.ttz = 0; });
      });
    });
    (function loop() {
      items.forEach(function (o) {
        o.rx += (o.trx - o.rx) * .12; o.ry += (o.try_ - o.ry) * .12; o.tz += (o.ttz - o.tz) * .12;
        var mag = Math.sqrt(o.rx * o.rx + o.ry * o.ry);
        if (mag < .01 && Math.abs(o.tz) < .05) { if (o.on) { o.el.style.rotate = ''; o.el.style.translate = ''; o.on = false; } return; }
        o.el.style.rotate = (-o.rx / mag || 0) + ' ' + (o.ry / mag || 0) + ' 0 ' + mag.toFixed(3) + 'deg';
        o.el.style.translate = '0 0 ' + o.tz.toFixed(2) + 'px';
      });
      raf(loop);
    })();
  })();

  /* location: full-screen live map of The Grand that zooms in as you scroll; everything but the place is dimmed */
  (function () {
    var sec = $('#loc'), map = sec && $('.gl-map', sec); if (!map) return;
    var embed = sec.dataset.embed, titleText = (sec.dataset.title || '').trim();
    var mz = document.createElement('div'); mz.className = 'mz';
    if (embed) {
      var old = $('img', map); if (old && old.closest('a')) old.closest('a').remove(); else if (old) old.remove();
      var ifr = document.createElement('iframe'); ifr.className = 'gmap'; ifr.src = embed; ifr.title = 'Live map: ' + (sec.dataset.pin || 'location');
      ifr.loading = 'lazy'; ifr.referrerPolicy = 'no-referrer-when-downgrade'; ifr.allowFullscreen = true;
      ifr.addEventListener('load', function () { ifr.style.opacity = 1; });
      mz.appendChild(ifr);
    } else {
      var a = $('a', map); if (a) { mz.appendChild(a); a.style.cssText = 'position:absolute;inset:0'; var im = $('img', a); if (im) im.style.cssText = 'width:100%;height:100%;max-height:none;object-fit:cover;border-radius:0'; }
    }
    map.insertBefore(mz, map.firstChild);
    var spot = document.createElement('div'); spot.className = 'mspot'; map.appendChild(spot);
    var veil = document.createElement('div'); veil.className = 'mveil'; map.appendChild(veil);
    var murl = sec.dataset.mapUrl, pin = document.createElement(murl ? 'a' : 'div'); pin.className = 'mpin';
    if (murl) { pin.href = murl; pin.target = '_blank'; pin.rel = 'noopener'; pin.setAttribute('aria-label', (sec.dataset.pin || 'Location') + ' - open in Google Maps'); }
    pin.innerHTML = '<b></b><b></b><b></b><i></i><span class="mhit"></span><div class="mlabel"></div>';
    var lbl = pin.querySelector('.mlabel'); lbl.textContent = sec.dataset.pin || '';
    if (sec.dataset.pinSub) { var sm = document.createElement('small'); sm.textContent = sec.dataset.pinSub; lbl.appendChild(sm); }
    if (!sec.dataset.pin) lbl.style.display = 'none';
    map.appendChild(pin);
    var title = document.createElement('div'); title.className = 'mtitle'; title.setAttribute('aria-hidden', 'true');
    var tw = titleText ? titleText.split(/\s+/) : [];
    var half = Math.ceil(tw.length / 2), lines = tw.length > 1 ? [tw.slice(0, half).join(' '), tw.slice(half).join(' ')] : tw;
    lines.forEach(function (t) { var s = document.createElement('span'), i = document.createElement('i'); i.textContent = t; s.appendChild(i); title.appendChild(s); });
    sec.querySelector('.gl-grid').appendChild(title);
    var geo = { px: 0, py: 0, dx: 0, dy: 0 };
    function layout() {
      var ew = map.clientWidth, eh = map.clientHeight, px = ew / 2, py = eh / 2, mob = innerWidth <= 860, tx = ew * (mob ? .5 : .3), ty = eh * (mob ? .3 : .5);
      geo.px = px; geo.py = py; geo.dx = tx - px; geo.dy = ty - py; mz.style.setProperty('--ox', px + 'px'); mz.style.setProperty('--oy', py + 'px');
    }
    layout(); addEventListener('resize', layout);
    var ez = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }, c = 0;
    (function loop() {
      var r = sec.getBoundingClientRect(); if (r.bottom < -50 || r.top > vh + 50) { raf(loop); return; }
      var p = clamp(-r.top / (r.height - vh), 0, 1); c += (p - c) * .12;
      var pr = ez(clamp(c / .55, 0, 1)), z = 1 + .9 * (1 - pr);
      mz.style.transform = 'translate(' + (geo.dx * pr).toFixed(2) + 'px,' + (geo.dy * pr).toFixed(2) + 'px) scale(' + z.toFixed(4) + ')';
      map.style.setProperty('--px', (geo.px + geo.dx * pr).toFixed(2) + 'px'); map.style.setProperty('--py', (geo.py + geo.dy * pr).toFixed(2) + 'px');
      map.style.setProperty('--sr', (11 + 9 * ez(clamp(c / .7, 0, 1))).toFixed(2) + 'vmin');
      var en = clamp((vh - r.top) / (vh * .9), 0, 1), ee = 1 - Math.pow(1 - en, 3); mz.style.setProperty('--bl', ((1 - ee) * 5).toFixed(2) + 'px');
      var tp = clamp(c / .34, 0, 1), ws = title.children;
      if (ws[0]) {
        var xo = tp * 22, yo = (1 - ee) * 112;
        ws[0].firstChild.style.transform = 'translate3d(' + (-xo).toFixed(2) + 'vw,' + yo.toFixed(1) + '%,0)';
        if (ws[1]) ws[1].firstChild.style.transform = 'translate3d(' + xo.toFixed(2) + 'vw,' + (yo * 1.25).toFixed(1) + '%,0)';
      }
      veil.style.opacity = (1 - ez(clamp(c / .3, 0, 1))).toFixed(3);
      title.style.opacity = (1 - tp).toFixed(3); title.style.transform = 'translateY(-50%) scale(' + (1 + tp * .9).toFixed(3) + ') translateZ(0)';
      map.style.setProperty('--lb', clamp((c - .3) / .25, 0, 1).toFixed(3)); sec.classList.toggle('show', c > .55);
      raf(loop);
    })();
  })();

  /* smooth scrolling for in-page links */
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var h = a.getAttribute('href'), t = h.length > 1 && $(h); if (!t) return;
      e.preventDefault();
      var to = t.getBoundingClientRect().top + scrollY, from = scrollY, s = performance.now();
      (function f(n) { var p = clamp((n - s) / 1400, 0, 1), e2 = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; scrollTo(0, from + (to - from) * e2); if (p < 1) raf(f); })(s);
    });
  });
})();
