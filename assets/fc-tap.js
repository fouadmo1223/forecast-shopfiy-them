(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || (window.Shopify && window.Shopify.designMode)) return;
  var HOLD = 0.12, LAST = 4;
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function smooth(a, b, v) { var t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  document.querySelectorAll('.fc-tap:not(.is-on)').forEach(function (root) {
    var stage = root.querySelector('.fc-stage'), clock = root.querySelector('.fc-clock');
    var scenes = [].slice.call(root.querySelectorAll('.fc-scene'));
    var doors = [], W = 0, H = 0, at = 0, raf = 0, seen = false;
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
        el.inert = !here;
        if (here) {
          el.style.clipPath = 'none';
          el.style.transformOrigin = d ? d.ox + 'px ' + d.oy + 'px' : '';
          el.style.transform = s > 1 ? 'scale(' + s + ')' : 'none';
          el.style.setProperty('--label', 1 - smooth(0.05, 0.32, e));
          el.style.setProperty('--press', smooth(0.12, 0.34, f) * (1 - smooth(0.02, 0.15, e)));
        }
        if (next) {
          var x = d.ox + s * (d.x - d.ox), y = d.oy + s * (d.y - d.oy);
          el.style.transform = 'none';
          el.style.clipPath = 'inset(' + Math.max(0, y) + 'px ' + Math.max(0, W - x - d.w * s) + 'px ' + Math.max(0, H - y - d.h * s) + 'px ' + Math.max(0, x) + 'px round ' + d.r * s * (1 - e) + 'px)';
        }
        el.firstElementChild.style.transform = next ? 'scale(' + (0.8 + 0.2 * e) + ')' : 'none';
      });
      clock.textContent = (p / LAST * 0.5).toFixed(2) + ' s';
    }
    function target() {
      var r = root.getBoundingClientRect(), run = r.height - H;
      return clamp((run > 0 ? -r.top / run : 0) * 4.5, 0, LAST);
    }
    /* reads the section's position every frame while it is on screen: the page may scroll inside <body>, which sends no window scroll event */
    function tick() {
      var to = target(), was = at;
      at += (to - at) * 0.15;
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
    /* moves the page itself, frame by frame: a second smooth scroll call cancels the first one in some browsers */
    function glide(total) {
      var start = performance.now(), done = 0;
      requestAnimationFrame(function step(now) {
        var k = Math.min(1, Math.max(0, (now - start) / 900));
        var d = Math.round(total * (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(2 - 2 * k, 3) / 2)) - done;
        done += d;
        /* only one of these is the real scroller; the other ignores the call */
        window.scrollBy({ top: d, behavior: 'instant' });
        document.body.scrollBy({ top: d, behavior: 'instant' });
        if (k < 1) requestAnimationFrame(step);
      });
    }
    root.querySelectorAll('[data-next]').forEach(function (b, i) {
      b.addEventListener('click', function () {
        glide(root.getBoundingClientRect().top + (i + 1) / 4.5 * (root.offsetHeight - H) + 8);
      });
    });
    reset();
  });
})();
