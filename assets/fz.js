(function () {
  var doc = document, root = doc.documentElement;
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches || (window.Shopify && window.Shopify.designMode);
  function all(s, el) { return [].slice.call((el || doc).querySelectorAll(s)); }
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(v) { return v * v * (3 - 2 * v); }
  var base = (window.Shopify && window.Shopify.routes && window.Shopify.routes.root) || '/';
  var rtl = root.dir === 'rtl';
  var head = doc.getElementById('header-group');
  function setTop() { root.style.setProperty('--fz-top', (head ? head.offsetHeight : 0) + 'px'); }
  setTop();
  if (head && window.ResizeObserver) new ResizeObserver(setTop).observe(head);

  /* add to bag without leaving the page */
  var toast = doc.createElement('div'), timer;
  toast.className = 'fz-toast'; toast.setAttribute('role', 'status'); doc.body.appendChild(toast);
  function say(ok) {
    var t = window.fzText || {};
    toast.textContent = ok ? t.added : t.failed;
    if (ok) { var a = doc.createElement('a'); a.href = base + 'cart'; a.textContent = t.view; toast.appendChild(a); }
    toast.classList.add('is-on'); clearTimeout(timer);
    timer = setTimeout(function () { toast.classList.remove('is-on'); }, 3200);
  }
  function count() {
    fetch(base + 'cart.js', { headers: { Accept: 'application/json' } }).then(function (r) { return r.json(); }).then(function (c) {
      all('[data-fc-count]').forEach(function (b) { b.textContent = c.item_count; });
    }).catch(function () {});
  }
  window.fzAdded = function (ok) { say(ok); if (ok) count(); };
  function add(id, btn) {
    btn.disabled = true;
    fetch(base + 'cart/add.js', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ items: [{ id: +id, quantity: 1 }] }) })
      .then(function (r) { return r.ok; }, function () { return false; })
      .then(function (ok) {
        btn.disabled = false; window.fzAdded(ok);
        if (ok) { btn.classList.add('fz-done'); setTimeout(function () { btn.classList.remove('fz-done'); }, 1600); }
      });
  }
  window.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-fz-add], .fx-add');
    if (!b) return;
    var id = b.getAttribute('data-fz-add') || (b.form && b.form.elements.id && b.form.elements.id.value);
    if (!id) return;
    e.preventDefault(); e.stopImmediatePropagation();
    add(id, b);
  }, true);

  /* mega menus */
  var menus = all('.fz-mm'), closing;
  if (menus.length) {
    var links = all('.fc-nav a');
    var close = function () { menus.forEach(function (m) { m.classList.remove('is-open'); }); links.forEach(function (a) { a.removeAttribute('aria-expanded'); }); };
    var later = function () { clearTimeout(closing); closing = setTimeout(close, 220); };
    links.forEach(function (a) {
      var m = menus.filter(function (x) { return x.dataset.path === a.pathname; })[0];
      var open = function () { clearTimeout(closing); close(); if (m) { m.classList.add('is-open'); a.setAttribute('aria-expanded', 'true'); } };
      a.addEventListener('pointerenter', open); a.addEventListener('focus', open); a.addEventListener('pointerleave', later);
    });
    menus.forEach(function (m) {
      m.addEventListener('pointerenter', function () { clearTimeout(closing); });
      m.addEventListener('pointerleave', later);
      m.addEventListener('focusin', function () { clearTimeout(closing); });
      m.addEventListener('focusout', later);
    });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  }

  /* reveal as things arrive */
  if (!still && window.IntersectionObserver) {
    root.classList.add('fz-on');
    var io = new IntersectionObserver(function (l) {
      l.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('fz-in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    all('[data-r]').forEach(function (el) { io.observe(el); });
  }

  all('.fz-panels').forEach(function (g) {
    var items = all('.fz-dept', g);
    function on(d) { items.forEach(function (x) { x.classList.toggle('is-on', x === d); }); }
    items.forEach(function (d) {
      d.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') on(d); });
      d.addEventListener('click', function () { on(d); });
      d.addEventListener('focusin', function () { on(d); });
    });
  });

  function cycle(box, slides, tabs, ms, attr) {
    var at = 0, t = 0, seen = false, held = false;
    function show(i) {
      at = (i + slides.length) % slides.length;
      slides.forEach(function (s, k) { s.classList.toggle('is-on', k === at); s.inert = k !== at; });
      tabs.forEach(function (b, k) {
        if (attr === 'aria-selected') b.setAttribute(attr, k === at ? 'true' : 'false');
        else if (k === at) b.setAttribute(attr, 'true'); else b.removeAttribute(attr);
      });
      plan();
    }
    function plan() {
      clearTimeout(t);
      var run = seen && !held && !still;
      box.classList.toggle('is-auto', run);
      if (run) t = setTimeout(function () { show(at + 1); }, ms);
    }
    tabs.forEach(function (b, i) { b.addEventListener('click', function () { show(i); }); });
    box.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && box.classList.contains('fz-week')) { held = true; plan(); } });
    box.addEventListener('pointerleave', function () { held = false; plan(); });
    if (window.IntersectionObserver) new IntersectionObserver(function (l) { seen = l[l.length - 1].isIntersecting; plan(); }, { threshold: 0.3 }).observe(box);
    show(0);
  }
  all('.fz-week').forEach(function (w) { cycle(w, all('.fz-pick', w), all('.fz-day', w), 5000, 'aria-selected'); });
  all('.fz-show').forEach(function (w) { cycle(w, all('.fz-frame2', w), all('.fz-dots button', w), 5000, 'aria-current'); });

  all('.fz-flow').forEach(function (f) {
    var d = all('.fz-disc', f), at = Math.floor(d.length / 2), x = null, moved = false;
    function show(i) {
      at = (i + d.length) % d.length;
      d.forEach(function (el, k) {
        var o = k - at; if (o > d.length / 2) o -= d.length; if (o < -d.length / 2) o += d.length;
        el.style.setProperty('--o', o); el.style.setProperty('--a', Math.abs(o));
        el.tabIndex = o ? -1 : 0; el.style.visibility = Math.abs(o) > 3 ? 'hidden' : '';
      });
    }
    all('[data-step]', f).forEach(function (b) { b.addEventListener('click', function () { show(at + +b.dataset.step); }); });
    var ring = f.querySelector('.fz-ring');
    ring.addEventListener('pointerdown', function (e) { x = e.clientX; moved = false; });
    ring.addEventListener('pointerup', function (e) { if (x !== null && Math.abs(e.clientX - x) > 40) { moved = true; show(at + (e.clientX < x ? 1 : -1)); } x = null; });
    ring.addEventListener('dragstart', function (e) { e.preventDefault(); });
    ring.addEventListener('click', function (e) {
      var k = d.indexOf(e.target.closest('.fz-disc'));
      if (moved || (k > -1 && k !== at)) { e.preventDefault(); if (!moved) show(k); }
    });
    show(at);
  });

  all('.fz-slide input').forEach(function (i) { i.addEventListener('input', function () { i.parentElement.style.setProperty('--v', i.value + '%'); }); });
  all('.fz-spot>button').forEach(function (b) {
    b.addEventListener('click', function () {
      var spot = b.parentElement, was = spot.classList.contains('is-open');
      all('.fz-spot.is-open').forEach(function (s) { s.classList.remove('is-open'); s.firstElementChild.setAttribute('aria-expanded', 'false'); });
      if (!was) { spot.classList.add('is-open'); b.setAttribute('aria-expanded', 'true'); }
    });
  });
  all('.fz-coin').forEach(function (c) { c.addEventListener('click', function (e) { if (!e.target.closest('a')) c.classList.toggle('is-flip'); }); });
  all('.fz-card3').forEach(function (c) {
    var f = c.querySelector('.fz-face');
    c.addEventListener('pointermove', function (e) {
      if (still || e.pointerType !== 'mouse') return;
      var r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      f.style.setProperty('--ry', (px - 0.5) * 14 + 'deg'); f.style.setProperty('--rx', (0.5 - py) * 10 + 'deg');
      f.style.setProperty('--mx', px * 100 + '%'); f.style.setProperty('--my', py * 100 + '%');
    });
    c.addEventListener('pointerleave', function () { f.style.setProperty('--ry', '0deg'); f.style.setProperty('--rx', '0deg'); });
  });
  all('.fz-row').forEach(function (row) {
    var p = row.querySelector('.fz-peek');
    row.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse' || !p) return;
      var x = Math.min(innerWidth - 290, e.clientX + 36), y = Math.max(8, Math.min(innerHeight - 330, e.clientY - 160));
      p.style.translate = '0 0';
      p.style.left = '0px'; p.style.top = '0px';
      var o = p.getBoundingClientRect();
      p.style.left = (x - (o.left + o.width / 2) + 130) + 'px'; p.style.top = (y - (o.top + o.height / 2) + 160) + 'px';
    });
  });

  all('.fz-split').forEach(function (s) {
    var shots = all('.fz-shot', s), notes = all('.fz-note', s);
    if (!window.IntersectionObserver) return;
    var o = new IntersectionObserver(function (l) {
      l.forEach(function (e) { if (e.isIntersecting) { var k = notes.indexOf(e.target); shots.forEach(function (x, i) { x.classList.toggle('is-on', i === k); }); } });
    }, { rootMargin: '-45% 0px -45% 0px' });
    notes.forEach(function (n) { o.observe(n); });
  });

  if (still) return;
  /* scroll-linked parts, eased toward the scroll position so they glide */
  var live = [], raf = 0, items = all('[data-pin], [data-p]').map(function (el) {
    var pin = el.hasAttribute('data-pin');
    if (pin) el.classList.add('fz-pinned');
    return { el: el, pin: pin, v: null };
  });
  function measure(it) {
    var r = it.el.getBoundingClientRect(), H = innerHeight;
    if (!it.pin) return clamp((H - r.top) / (H + r.height));
    var top = head ? head.offsetHeight : 0;
    return clamp((top - r.top) / Math.max(1, r.height - (H - top)));
  }
  function paint(it) {
    var el = it.el, q = it.v;
    if (!it.pin) { el.style.setProperty('--p', q.toFixed(4)); return; }
    el.style.setProperty('--q', q.toFixed(4));
    el.style.setProperty('--g1', ease(clamp(q / 0.6)).toFixed(4));
    el.style.setProperty('--g2', ease(clamp((q - 0.45) / 0.3)).toFixed(4));
    el.style.setProperty('--o', ease(clamp(q / 0.55)).toFixed(4));
    var rail = el.querySelector('.fz-rail');
    if (rail) el.style.setProperty('--x', ((rtl ? 1 : -1) * q * Math.max(0, rail.scrollWidth - el.clientWidth)).toFixed(1) + 'px');
  }
  function tick() {
    live.forEach(function (it) {
      var to = measure(it);
      if (it.v === null) it.v = to;
      else { if (Math.abs(to - it.v) < 0.0005) { if (it.v === to) return; it.v = to; } else it.v += (to - it.v) * 0.09; }
      paint(it);
    });
    raf = live.length ? requestAnimationFrame(tick) : 0;
  }
  var seen = new IntersectionObserver(function (l) {
    l.forEach(function (e) {
      var it = items.filter(function (x) { return x.el === e.target; })[0], k = live.indexOf(it);
      if (e.isIntersecting && k < 0) live.push(it);
      if (!e.isIntersecting && k > -1) { it.v = measure(it); paint(it); live.splice(k, 1); }
    });
    if (live.length && !raf) raf = requestAnimationFrame(tick);
  }, { rootMargin: '10% 0px' });
  items.forEach(function (it) { it.v = measure(it); paint(it); seen.observe(it.el); });
})();
