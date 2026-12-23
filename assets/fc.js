document.addEventListener('click', function (e) {
  var b = e.target.closest('[data-fc-filter]');
  if (b) {
    var s = b.closest('[data-fc-root]'), g = b.dataset.fcGroup || 'a';
    s.querySelectorAll('[data-fc-filter]').forEach(function (x) { if ((x.dataset.fcGroup || 'a') === g) x.setAttribute('aria-pressed', x === b); });
    var on = [].slice.call(s.querySelectorAll('[data-fc-filter][aria-pressed=true]'));
    var max = +s.dataset.limit || 8, n = 0;
    s.querySelectorAll('[data-price]').forEach(function (c) {
      var ok = on.every(function (f) {
        var v = f.dataset.fcFilter.split(':');
        if (v[0] === 'price') return +c.dataset.price >= +v[1] && +c.dataset.price < +v[2];
        return c.dataset.dept === v[1];
      });
      c.hidden = !ok || n >= max; if (!c.hidden) n++;
    });
  }
  var a = e.target.closest('[data-fc-addall]');
  if (a) {
    var items = a.dataset.fcAddall.split(',').filter(Boolean).map(function (id) { return { id: +id, quantity: 1 }; });
    a.disabled = true;
    fetch(window.Shopify.routes.root + 'cart/add.js', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items: items }) })
      .then(function (r) { if (r.ok) location.href = window.Shopify.routes.root + 'cart'; else a.disabled = false; });
  }
});
function fcClock() {
  document.querySelectorAll('[data-fc-end]').forEach(function (el) {
    var d = Math.max(0, (new Date(el.dataset.fcEnd).getTime() - Date.now()) / 1000) || 0;
    var v = [Math.floor(d / 3600), Math.floor(d % 3600 / 60), Math.floor(d % 60)];
    el.querySelectorAll('b').forEach(function (b, i) { b.textContent = String(v[i]).padStart(2, '0'); });
  });
}
fcClock(); setInterval(fcClock, 1000);
(function () {
  function box() { return document.getElementById('fc-search'); }
  function open(id) {
    var d = document.getElementById(id);
    if (!d || d.open) return;
    d.showModal();
    var i = d.querySelector('input'); if (i) i.focus();
  }
  document.addEventListener('click', function (e) {
    var o = e.target.closest('[data-fc-open]');
    if (o) return open(o.dataset.fcOpen);
    var c = e.target.closest('[data-fc-close]');
    if (c) return c.closest('dialog').close();
    if (e.target.matches('dialog.fc-sheet')) e.target.close();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && !e.target.isContentEditable) { e.preventDefault(); open('fc-search'); }
  });
  var timer, request;
  function money(format, value) {
    var n = Number(value).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return format.replace(/\{\{\s*\w+\s*\}\}/, n);
  }
  function el(tag, text) { var n = document.createElement(tag); if (text) n.textContent = text; return n; }
  document.addEventListener('input', function (e) {
    var d = box();
    if (!d || !d.contains(e.target)) return;
    var q = e.target.value.trim(), status = d.querySelector('[data-fc-status]'), hits = d.querySelector('[data-fc-hits]'), more = d.querySelector('[data-fc-more]'), idle = d.querySelector('[data-fc-idle]');
    clearTimeout(timer); if (request) request.abort();
    idle.hidden = q.length > 1;
    if (q.length < 2) { status.textContent = ''; hits.textContent = ''; more.hidden = true; return; }
    status.textContent = status.dataset.searching;
    timer = setTimeout(function () {
      request = new AbortController();
      var url = d.dataset.url + '?q=' + encodeURIComponent(q) + '&resources[type]=product&resources[limit]=8';
      fetch(url, { signal: request.signal }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (data) {
        var list = data.resources.results.products || [];
        hits.textContent = '';
        list.forEach(function (p, i) {
          var a = el('a'), img = el('img'), text = el('div');
          a.className = 'fc-hit'; a.href = p.url; a.style.animationDelay = i * 40 + 'ms';
          img.alt = ''; if (p.image) img.src = p.image + (p.image.indexOf('?') < 0 ? '?' : '&') + 'width=160';
          text.append(el('span', p.title), el('small', money(d.dataset.money, p.price)));
          a.append(img, text); hits.append(a);
        });
        status.textContent = list.length ? status.dataset.found + ' · ' + list.length : status.dataset.none;
        var full = d.querySelector('form').action + '?q=' + encodeURIComponent(q);
        more.href = full; more.hidden = !list.length;
      }).catch(function (err) { if (err.name !== 'AbortError') { status.textContent = status.dataset.none; more.hidden = true; } });
    }, 220);
  });
  function count() {
    fetch(window.Shopify.routes.root + 'cart.js').then(function (r) { return r.json(); }).then(function (c) {
      document.querySelectorAll('[data-fc-count]').forEach(function (n) { n.textContent = c.item_count; });
    });
  }
  if (window.PerformanceObserver) new PerformanceObserver(function (l) {
    if (l.getEntries().some(function (x) { return /\/cart\/(add|change|update|clear)/.test(x.name); })) count();
  }).observe({ type: 'resource' });
  window.addEventListener('pageshow', function (e) { if (e.persisted) count(); });
})();
