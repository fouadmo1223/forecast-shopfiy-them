(function () {
  var doc = document;
  function all(s, el) { return [].slice.call((el || doc).querySelectorAll(s)); }
  function el(tag, cls) { var n = doc.createElement(tag); n.className = cls; return n; }

  /* product sliders: per-row numbers come from the section settings */
  function mount(box) {
    if (box.fzSw || !window.Swiper || !box.children.length) return;
    var d = +box.dataset.d || 4, m = +box.dataset.m || 1;
    var sw = el('div', 'swiper'), wrap = el('div', 'swiper-wrapper');
    [].slice.call(box.children).forEach(function (c) { var s = el('div', 'swiper-slide'); s.appendChild(c); wrap.appendChild(s); });
    var ctl = el('div', 'fzw-ctl'), line = el('div', 'fzw-line'), prev = el('button', 'fzw-b fzw-prev'), next = el('button', 'fzw-b fzw-next');
    prev.type = next.type = 'button';
    prev.setAttribute('aria-label', box.dataset.prev || 'Previous'); next.setAttribute('aria-label', box.dataset.next || 'Next');
    sw.appendChild(wrap); ctl.appendChild(line); ctl.appendChild(prev); ctl.appendChild(next);
    box.appendChild(sw); box.appendChild(ctl);
    box.fzSw = new Swiper(sw, {
      slidesPerView: m === 1 ? 1.25 : m + 0.15, spaceBetween: 12, watchOverflow: true, speed: 800,
      breakpoints: { 750: { slidesPerView: Math.min(d, 3), spaceBetween: 16 }, 1100: { slidesPerView: d, spaceBetween: 18 } },
      navigation: { prevEl: prev, nextEl: next }, scrollbar: { el: line, draggable: true }
    });
  }
  function mountAll() { all('[data-sw]').forEach(mount); }
  mountAll();
  addEventListener('load', mountAll);
  all('[data-sw]').forEach(function (b) { if (!b.children.length) new MutationObserver(function () { mount(b); }).observe(b, { childList: true }); });
  doc.addEventListener('shopify:section:load', mountAll);

  /* skeleton cards while the next ten products are on the way */
  var list = doc.querySelector('results-list');
  if (list) {
    var skel = function () {
      var mark = list.querySelector('[data-fz-total]'), grid = list.querySelector('.product-grid');
      if (!mark || !grid) return;
      var shown = grid.querySelectorAll('.product-grid__item').length, more = shown < +mark.dataset.fzTotal, k = list.querySelector('.fzw-skel');
      if (more && !k) {
        k = el('div', 'fzw-skel'); k.setAttribute('aria-hidden', 'true');
        for (var i = 0; i < 5; i++) { var c = el('div', ''); c.innerHTML = '<i></i><b></b><s></s>'; k.appendChild(c); }
        grid.parentNode.insertBefore(k, grid.nextSibling);
      } else if (!more && k) k.remove();
    };
    new MutationObserver(skel).observe(list, { childList: true, subtree: true });
    skel();
  }

  /* about and contact pages */
  var io = window.IntersectionObserver && new IntersectionObserver(function (l) {
    l.forEach(function (e) {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      var n = +e.target.dataset.count, t0 = 0;
      requestAnimationFrame(function step(t) {
        t0 = t0 || t; var q = Math.min(1, (t - t0) / 1400);
        e.target.textContent = Math.round(n * (1 - Math.pow(1 - q, 3)));
        if (q < 1) requestAnimationFrame(step);
      });
    });
  }, { threshold: 0.6 });
  if (io && !matchMedia('(prefers-reduced-motion: reduce)').matches) all('[data-count]').forEach(function (n) { io.observe(n); });

  all('[data-top]').forEach(function (b) { b.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); doc.body.scrollTo({ top: 0, behavior: 'smooth' }); }); });
  all('.fzw-mark').forEach(function (m) {
    m.addEventListener('pointermove', function (e) { var r = m.getBoundingClientRect(); m.style.setProperty('--mx', (e.clientX - r.left) + 'px'); m.style.setProperty('--my', (e.clientY - r.top) + 'px'); });
  });
})();
/* step line: runs to the last number once the steps are on screen */
[].forEach.call(document.querySelectorAll('.fzp-line ol'), function (ol) {
  if (!window.IntersectionObserver) return ol.classList.add('is-run');
  var io = new IntersectionObserver(function (l) {
    if (l[0].isIntersecting) { ol.classList.add('is-run'); io.disconnect(); }
  }, { threshold: 0.6, rootMargin: '0px 0px -10% 0px' });
  io.observe(ol);
});
