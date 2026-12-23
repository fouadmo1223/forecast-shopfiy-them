(function () {
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches || (window.Shopify && window.Shopify.designMode);
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function smooth(a, b, v) { var t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function add(b) {
    b.disabled = true;
    return fetch(window.Shopify.routes.root + 'cart/add.js', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items: [{ id: +b.dataset.fxAdd, quantity: 1 }] }) })
      .then(function (r) {
        b.disabled = false;
        if (!r.ok) return false;
        var bag = b.parentElement.querySelector('[data-fx-bag]');
        if (bag) bag.hidden = false;
        b.classList.add('fx-done');
        setTimeout(function () { b.classList.remove('fx-done'); }, 1600);
        return true;
      }, function () { b.disabled = false; return false; });
  }
  document.querySelectorAll('.fx-story').forEach(function (root) {
    var stage = root.querySelector('.fx-stage');
    var scenes = [].slice.call(root.querySelectorAll('.fx-chapter'));
    var LAST = scenes.length - 1, HOLD = 0.12, doors = [], W = 0, H = 0, at = 0, raf = 0, seen = false;
    var run = !still && LAST > 0;
    function top(i) { return root.getBoundingClientRect().top + i / (LAST + 0.5) * (root.offsetHeight - H) + 8; }
    /* moves the page frame by frame: the page may scroll in <body> or in the window */
    function glide(total) {
      var start = performance.now(), done = 0;
      requestAnimationFrame(function step(now) {
        var k = clamp((now - start) / 1200, 0, 1);
        var d = Math.round(total * (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(2 - 2 * k, 3) / 2)) - done;
        done += d;
        window.scrollBy({ top: d, behavior: 'instant' });
        document.body.scrollBy({ top: d, behavior: 'instant' });
        if (k < 1) requestAnimationFrame(step);
      });
    }
    scenes.forEach(function (scene, i) {
      var b = scene.querySelector('[data-fx-add]');
      if (b) b.addEventListener('click', function () {
        add(b).then(function (ok) { if (ok && run && i < LAST) setTimeout(function () { glide(top(i + 1)); }, 350); });
      });
    });
    if (!run) return;
    root.classList.add('is-on');
    function measure() {
      W = stage.clientWidth; H = stage.clientHeight;
      doors = scenes.map(function (s) {
        var el = s.querySelector('[data-door]');
        if (!el) return null;
        var x = 0, y = 0, n = el;
        while (n && n !== s) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
        var w = el.offsetWidth, h = el.offsetHeight, zoom = Math.max(W / w, H / h) * 1.04;
        return { x: x, y: y, w: w, h: h, zoom: zoom, r: parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0,
          ox: (zoom * (x + w / 2) - W / 2) / (zoom - 1), oy: (zoom * (y + h / 2) - H / 2) / (zoom - 1) };
      });
    }
    function render(p) {
      var i = Math.min(LAST, Math.floor(p)), f = p - i;
      var z = clamp((f - HOLD) / (1 - HOLD), 0, 1), e = z * z * (3 - 2 * z);
      var d = doors[i], s = d ? Math.pow(d.zoom, e) : 1;
      scenes.forEach(function (el, k) {
        var here = k === i, next = k === i + 1 && z > 0;
        el.style.visibility = here || next ? 'visible' : 'hidden';
        el.inert = !here; el.classList.toggle('fx-now', (here && z < 0.5) || (next && e > 0.6));
        el.style.zIndex = next ? 1 : 0;
        el.style.setProperty('--z', next ? 1.25 - 0.25 * e : 1);
        if (here) {
          el.style.clipPath = 'none';
          el.style.transformOrigin = d ? d.ox + 'px ' + d.oy + 'px' : '';
          el.style.transform = s > 1 ? 'scale(' + s + ')' : 'none';
          el.style.setProperty('--press', smooth(0.04, 0.12, f) * (1 - smooth(0.02, 0.15, e)));
        }
        if (next) {
          var x = d ? d.ox + s * (d.x - d.ox) : 0, y = d ? d.oy + s * (d.y - d.oy) : (1 - e) * H;
          el.style.transform = 'none';
          el.style.clipPath = d
            ? 'inset(' + Math.max(0, y) + 'px ' + Math.max(0, W - x - d.w * s) + 'px ' + Math.max(0, H - y - d.h * s) + 'px ' + Math.max(0, x) + 'px round ' + d.r * s * (1 - e) + 'px)'
            : 'inset(' + y + 'px 0 0 0)';
        }
      });
    }
    function target() {
      var r = root.getBoundingClientRect(), len = r.height - H;
      return clamp((len > 0 ? -r.top / len : 0) * (LAST + 0.5), 0, LAST);
    }
    function tick() {
      var to = target(), was = at;
      at += (to - at) * 0.09;
      if (Math.abs(to - at) < 0.001) at = to;
      if (at !== was) render(at);
      raf = seen ? requestAnimationFrame(tick) : 0;
    }
    function reset() { measure(); at = target(); render(at); }
    new ResizeObserver(reset).observe(stage);
    if (document.fonts) document.fonts.ready.then(reset);
    new IntersectionObserver(function (l) {
      seen = l[l.length - 1].isIntersecting;
      if (seen && !raf) raf = requestAnimationFrame(tick);
    }).observe(root);
  });
})();
