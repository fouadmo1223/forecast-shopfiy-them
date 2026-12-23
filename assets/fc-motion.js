(function () {
  var doc = document, root = doc.documentElement;
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var editor = window.Shopify && window.Shopify.designMode;
  function uncover() { root.removeAttribute('data-fc-pass'); doc.querySelectorAll('.fc-pass').forEach(function (e) { e.remove(); }); }
  if (still || editor) { uncover(); return; }
  var GLIDE = 'cubic-bezier(.16,1,.3,1)', INOUT = 'cubic-bezier(.87,0,.13,1)';

  function words(el, text) {
    text.trim().split(/\s+/).forEach(function (w, i) {
      var o = doc.createElement('span'), n = doc.createElement('span');
      o.className = 'fc-cut'; o.setAttribute('aria-hidden', 'true');
      n.textContent = w; n.style.setProperty('--d', (i * 0.06) + 's');
      o.appendChild(n); el.appendChild(o); el.appendChild(doc.createTextNode(' '));
    });
  }

  var io = new IntersectionObserver(function (list) {
    list.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('fc-in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -10% 0px' });

  doc.querySelectorAll('.fc h1, .fc h2').forEach(function (h) {
    if (h.closest('dialog') || h.children.length || !h.textContent.trim()) return;
    var t = h.textContent.trim();
    h.setAttribute('aria-label', t); h.textContent = ''; words(h, t);
    if (!h.closest('.fc-hero,.fx-hero')) io.observe(h);
  });

  doc.querySelectorAll('.fc-card').forEach(function (c, i) {
    c.classList.add('fc-rise'); c.style.setProperty('--d', ((i % 5) * 0.07) + 's'); io.observe(c);
    c.addEventListener('transitionend', function done(e) {
      if (e.target === c && e.propertyName === 'translate') { c.classList.remove('fc-rise', 'fc-in'); c.removeEventListener('transitionend', done); }
    });
  });

  var hero = doc.querySelector('.fc-hero,.fx-hero');
  if (hero) {
    var h1 = hero.querySelector('h1');
    [['.fc-k', 0], ['p', 0.2], ['.fc-row', 0.28]].forEach(function (p) {
      var el = hero.querySelector(p[0]);
      if (el) { el.classList.add('fc-enter'); el.style.setProperty('--d', p[1] + 's'); }
    });
    if (h1) h1.querySelectorAll('.fc-cut>span').forEach(function (s, i) { s.style.setProperty('--d', (0.05 + i * 0.06) + 's'); });
  }
  var started = false;
  function go() {
    if (!hero || started) return;
    started = true; hero.setAttribute('data-go', '');
    var h = hero.querySelector('h1'); if (h) h.classList.add('fc-in');
  }
  setTimeout(go, 2000);

  var bar = doc.createElement('div'); bar.className = 'fc-progress'; doc.body.appendChild(bar);
  function progress() {
    var s = document.body.scrollTop > 0 ? document.body : root, max = s.scrollHeight - innerHeight;
    bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, s.scrollTop / max) : 0) + ')';
  }
  doc.addEventListener('scroll', progress, { passive: true, capture: true }); progress();

  var nav = doc.querySelector('.fc .fc-nav');
  if (nav) {
    var block = doc.createElement('i'); block.className = 'fc-block'; nav.appendChild(block);
    var links = nav.querySelectorAll('a');
    var here = nav.querySelector('[aria-current]');
    var to = function (a) {
      if (!a) { block.style.height = '0'; return; }
      block.style.left = a.offsetLeft + 'px'; block.style.width = a.offsetWidth + 'px'; block.style.height = a.offsetHeight + 'px';
    };
    links.forEach(function (a) {
      var s = doc.createElement('span'); s.className = 'fc-roll';
      s.textContent = a.textContent.trim(); s.setAttribute('data-t', s.textContent);
      a.textContent = ''; a.appendChild(s);
      a.addEventListener('pointerenter', function () { to(a); });
      a.addEventListener('focus', function () { to(a); });
    });
    nav.addEventListener('pointerleave', function () { to(here); });
    to(here);
  }

  /* page change: a curtain carrying the next page's name */
  var mark = (doc.querySelector('.fc-logo img') || {}).src;
  function cover(name) {
    var el = doc.createElement('div'); el.className = 'fc-pass'; el.setAttribute('aria-hidden', 'true');
    var mid = doc.createElement('div'); mid.className = 'fc-pm';
    if (mark) { var im = doc.createElement('img'); im.src = mark; im.alt = ''; mid.appendChild(im); }
    var line = doc.createElement('div'); words(line, name); mid.appendChild(line); mid.appendChild(doc.createElement('i'));
    el.appendChild(mid); doc.body.appendChild(el);
    return el;
  }
  function uncover() { doc.querySelectorAll('.fc-pass').forEach(function (x) { x.remove(); }); }
  var came = null, OPEN = 'inset(0% 0% 0% 0% round 0% 0% 0% 0%)';
  try { came = sessionStorage.getItem('fc-pass'); sessionStorage.removeItem('fc-pass'); } catch (e) {}
  if (came !== null) {
    var el = cover(came);
    el.querySelectorAll('.fc-cut>span').forEach(function (s) { s.style.transition = 'none'; s.style.transform = 'none'; });
    doc.documentElement.removeAttribute('data-fc-pass');
    el.querySelector('.fc-pm').animate([{ translate: '0 0', opacity: 1 }, { translate: '0 -50px', opacity: 0 }], { duration: 380, delay: 80, easing: INOUT, fill: 'forwards' });
    el.animate([{ clipPath: OPEN }, { clipPath: 'inset(0% 0% 100% 0% round 0% 0% 50% 50%)' }], { duration: 720, delay: 220, easing: INOUT, fill: 'forwards' }).onfinish = function () { el.remove(); };
  } else { doc.documentElement.removeAttribute('data-fc-pass'); }
  addEventListener('pageshow', function (e) { if (e.persisted) uncover(); });
  doc.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.target || a.hasAttribute('download') || a.closest('dialog')) return;
    var url = new URL(a.href, location.href);
    if (url.origin !== location.origin || /\/(checkout|account|cart\/)/.test(url.pathname)) return;
    if (url.pathname === location.pathname && url.search === location.search) return;
    e.preventDefault();
    var name = (a.getAttribute('aria-label') || a.textContent || '').trim();
    if (!name || name.length > 34) { var img = a.querySelector('img'); name = img && img.alt && img.alt.length <= 34 ? img.alt : 'Forecast'; }
    var el = cover(name);
    el.animate([{ clipPath: 'inset(100% 0% 0% 0% round 50% 50% 0% 0%)' }, { clipPath: OPEN }], { duration: 560, easing: INOUT, fill: 'both' });
    el.querySelector('.fc-pm').animate([{ translate: '0 60px', opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 600, delay: 220, easing: GLIDE, fill: 'both' });
    el.querySelectorAll('.fc-cut>span').forEach(function (s) { s.style.transition = 'none'; s.style.transform = 'none'; });
    setTimeout(function () {
      try { sessionStorage.setItem('fc-pass', name); } catch (err) {}
      location.href = url.href;
      setTimeout(uncover, 8000);
    }, 640);
  });

  /* cursor: a square point inside four corner marks */
  if (matchMedia('(pointer: fine)').matches) {
    var cur = doc.createElement('div'); cur.className = 'fc-cur'; cur.setAttribute('aria-hidden', 'true');
    cur.innerHTML = '<div class="fc-box"><b></b></div><div class="fc-dot"></div>';
    doc.body.appendChild(cur);
    var box = cur.firstChild, dot = cur.lastChild;
    var mx = 0, my = 0, down = false, c = { x: 0, y: 0, w: 28, h: 28 }, raf = 0;
    var frame = function () {
      var t = doc.elementFromPoint(mx, my);
      var hit = t && t.closest('a,button,select,summary,label,input,textarea,[role=button]');
      var text = hit && hit.matches('textarea,input:not([type=submit]):not([type=button]):not([type=checkbox]):not([type=radio]):not([type=range])');
      var snap = false, w = 34, h = 34, x = mx, y = my, k = 0.34, pull = down ? 6 : 0;
      if (hit && !text) {
        var r = hit.getBoundingClientRect();
        if (r.width < 520 && r.height < 130) { snap = true; w = r.width + 14; h = r.height + 10; x = r.left + r.width / 2; y = r.top + r.height / 2; k = 0.26; pull = down ? 4 : 0; }
        else { w = h = 56; }
      }
      cur.classList.toggle('text', !!text);
      cur.classList.toggle('snap', snap);
      if (t) cur.style.color = getComputedStyle(t).color;
      c.x += (x - c.x) * k; c.y += (y - c.y) * k; c.w += (w - pull * 2 - c.w) * k; c.h += (h - pull * 2 - c.h) * k;
      box.style.cssText = 'transform:translate(' + (c.x - c.w / 2) + 'px,' + (c.y - c.h / 2) + 'px);width:' + c.w + 'px;height:' + c.h + 'px;border-radius:' + (snap ? Math.min(c.h / 2, (parseFloat(getComputedStyle(hit).borderTopLeftRadius) || 4) + 6) : 60) + 'px';
      raf = Math.abs(x - c.x) + Math.abs(y - c.y) + Math.abs(w - pull * 2 - c.w) > 0.3 ? requestAnimationFrame(frame) : 0;
    };
    var wake = function () { if (!raf) raf = requestAnimationFrame(frame); };
    addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      mx = e.clientX; my = e.clientY;
      var modal = !!(e.target.closest && e.target.closest('dialog,[popover]'));
      root.classList.add('fc-cur-on'); cur.classList.toggle('on', !modal);
      dot.style.transform = 'translate(' + mx + 'px,' + my + 'px)'; wake();
    });
    addEventListener('pointerdown', function () { down = true; wake(); });
    var held = null;
    addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var b = e.target.closest && e.target.closest('.fc-btn');
      if (held && held !== b) held.style.translate = '';
      held = b;
      if (b) { var r = b.getBoundingClientRect(); b.style.translate = ((e.clientX - r.left - r.width / 2) * 0.16) + 'px ' + ((e.clientY - r.top - r.height / 2) * 0.24) + 'px'; }
    });
    addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse') return;
      var o = document.createElement('i'); o.className = 'fc-ripple'; o.style.left = e.clientX + 'px'; o.style.top = e.clientY + 'px';
      document.body.appendChild(o); setTimeout(function () { o.remove(); }, 700);
    });
    addEventListener('pointerup', function () { down = false; wake(); });
    doc.addEventListener('scroll', wake, { passive: true, capture: true });
    root.addEventListener('pointerleave', function () { cur.classList.remove('on'); });
  }

  var pic = hero && hero.querySelector('.fc-ph');
  if (pic) pic.classList.add('fc-reveal');
  go();

  /* footer: the shop name as radar returns, lit by a passing front */
  var foot = doc.querySelector('.fc-foot');
  if (foot) (function () {
    var label = ((foot.querySelector('.fc-logo') || {}).textContent || 'Forecast').trim().toUpperCase();
    var holder = doc.createElement('div'); holder.className = 'fc-word'; holder.setAttribute('aria-hidden', 'true');
    foot.parentNode.appendChild(holder);
    var cv = doc.createElement('canvas'), x = cv.getContext('2d'), dots = [], W = 0, H = 0, raf = 0, mx = -999, my = -999;
    holder.appendChild(cv);
    var build = function () {
      var b = holder.getBoundingClientRect(); W = Math.round(b.width); H = Math.round(b.height);
      if (!W || !H) return;
      var dpr = Math.min(devicePixelRatio || 1, 2);
      var s = doc.createElement('canvas'); s.width = W; s.height = H;
      var c = s.getContext('2d'), fam = getComputedStyle(foot.querySelector('.fc-logo') || foot).fontFamily, size = H * 0.95;
      c.font = '900 ' + size + 'px ' + fam;
      size *= Math.min(1, W * 0.96 / c.measureText(label).width);
      c.font = '900 ' + size + 'px ' + fam; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(label, W / 2, H / 2);
      var data = c.getImageData(0, 0, W, H).data, gap = Math.max(5, Math.round(W / 190));
      dots = [];
      for (var y = gap / 2; y < H; y += gap) for (var i = gap / 2; i < W; i += gap) if (data[((y | 0) * W + (i | 0)) * 4 + 3] > 128) dots.push([i, y, gap * 0.36]);
      cv.width = W * dpr; cv.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    var draw = function (now) {
      x.clearRect(0, 0, W, H);
      var front = (now / 3200 % 1) * (W + 320) - 160;
      var g = x.createLinearGradient(0, 0, W, 0);
      g.addColorStop(0, '#0e9f8f'); g.addColorStop(0.35, '#7fd8cc'); g.addColorStop(0.68, '#5b3df5'); g.addColorStop(1, '#f2b01e');
      x.fillStyle = g;
      dots.forEach(function (d) {
        var lit = Math.max(0, 1 - Math.abs(d[0] - front) / 130), near = Math.max(0, 1 - Math.hypot(d[0] - mx, d[1] - my) / 90);
        x.globalAlpha = 0.42 + 0.58 * Math.max(lit, near);
        x.beginPath(); x.arc(d[0], d[1] - near * 7, d[2] * (1 + lit * 0.25 + near * 0.6), 0, 7); x.fill();
      });
      x.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    };
    holder.addEventListener('pointermove', function (e) { var b = holder.getBoundingClientRect(); mx = e.clientX - b.left; my = e.clientY - b.top; });
    holder.addEventListener('pointerleave', function () { mx = my = -999; });
    new ResizeObserver(build).observe(holder);
    new IntersectionObserver(function (l) {
      if (l[0].isIntersecting) { if (!raf) raf = requestAnimationFrame(draw); } else { cancelAnimationFrame(raf); raf = 0; }
    }).observe(holder);
  })();
})();
