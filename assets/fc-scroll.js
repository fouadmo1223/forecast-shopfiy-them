(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || (window.Shopify && window.Shopify.designMode)) return;
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(v) { return v * v * (3 - 2 * v); }
  function all(s, el) { return [].slice.call((el || document).querySelectorAll(s)); }
  var live = new Set(), raf = 0, items = new Map();
  var io = new IntersectionObserver(function (l) {
    l.forEach(function (e) { live[e.isIntersecting ? 'add' : 'delete'](e.target); });
    if (live.size && !raf) raf = requestAnimationFrame(tick);
  }, { rootMargin: '10% 0px' });
  function watch(el, fn) {
    if (!items.has(el)) { items.set(el, []); io.observe(el); }
    items.get(el).push(fn);
  }
  function set(el, k, v) {
    v = v.toFixed(3);
    if (el['_' + k] !== v) { el['_' + k] = v; el.style.setProperty(k, v); }
  }
  /* measured every frame while on screen, so it does not depend on which box scrolls */
  function tick() {
    var H = innerHeight;
    live.forEach(function (el) { var r = el.getBoundingClientRect(); items.get(el).forEach(function (fn) { fn(r, H); }); });
    raf = live.size ? requestAnimationFrame(tick) : 0;
  }
  function entry(r, H, run) { return ease(clamp((H - r.top) / (H * run))); }

  all('.fc-stack').forEach(function (stack) {
    stack.classList.add('is-on');
    var panes = all('.fc-pane', stack);
    panes.forEach(function (pane, i) {
      var inner = pane.firstElementChild, next = panes[i + 1];
      watch(pane, function (r, H) {
        set(inner, '--e', entry(r, H, 0.75));
        set(inner, '--c', next ? clamp((r.height - (next.getBoundingClientRect().top - r.top)) / r.height) : 0);
      });
    });
  });
  all('.shopify-section > .fc.fc-dark, .shopify-section > .fx-banner.is-flip').forEach(function (el) {
    if (el.closest('[class*="header"],[class*="footer"],.fc-hero')) return;
    el.classList.add('fc-grow');
    watch(el, function (r, H) { set(el, '--e', entry(r, H, 0.7)); });
  });
  all('.shopify-section .fc-2 > .fc-ph, .fx-banner > .fx-shot').forEach(function (ph) {
    var box = ph.parentElement, side = ph.nextElementSibling;
    if (box.closest('.fc-hero')) return;
    if (ph.tagName !== 'A') {
      ph.classList.add('fc-par');
      watch(box, function (r, H) { set(ph, '--p', Math.max(-1, Math.min(1, (r.top + r.height / 2 - H / 2) / H))); });
    }
    if (side) {
      side.classList.add('fc-side');
      watch(box, function (r, H) { set(side, '--e', entry(r, H, 0.65)); });
    }
  });
  all('.fc-radar').forEach(function (el) {
    el.classList.add('fc-turn');
    watch(el.parentElement, function (r, H) { set(el, '--e', entry(r, H, 0.75)); });
  });
})();
