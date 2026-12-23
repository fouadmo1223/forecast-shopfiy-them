(function () {
  var doc = document, base = (window.Shopify && window.Shopify.routes && window.Shopify.routes.root) || '/';
  function all(s, el) { return [].slice.call((el || doc).querySelectorAll(s)); }

  var tabs = doc.querySelector('.fc-tabs');
  if (tabs) {
    var items = [].slice.call(tabs.children), home = tabs.querySelector('[aria-current]');
    var at = function (x) { items.forEach(function (i) { i.classList.toggle('is-at', i === x); }); };
    at(home);
    items.forEach(function (i) { i.addEventListener('click', function () { at(i); }); });
    all('dialog').forEach(function (d) { d.addEventListener('close', function () { at(home); }); });
  }

  if (doc.querySelector('[data-template=cart]') || /\/cart$/.test(location.pathname)) {
    var done = window.fzAdded;
    window.fzAdded = function (ok) { if (done) done(ok); if (ok) setTimeout(function () { location.reload(); }, 800); };
  }

  var bar = doc.querySelector('[data-fzs-bar]');
  if (bar) {
    var main = doc.querySelector('.product-information') || doc.querySelector('#MainContent>.shopify-section');
    var check = function () {
      var r = main.getBoundingClientRect(), foot = doc.querySelector('footer');
      bar.classList.toggle('is-on', r.bottom < innerHeight * 0.45 && (!foot || foot.getBoundingClientRect().top > innerHeight));
    };
    if (main) { doc.addEventListener('scroll', check, { passive: true, capture: true }); check(); }
    var qty = 1, out = bar.querySelector('output'), buy = bar.querySelector('[data-fzs-buy]');
    all('[data-q]', bar).forEach(function (b) { b.addEventListener('click', function () { qty = Math.max(1, Math.min(20, qty + +b.dataset.q)); out.textContent = qty; }); });
    var dd = bar.querySelector('.fzs-dd');
    if (dd) {
      var btn = dd.firstElementChild, list = dd.querySelector('ul');
      var shut = function () { list.hidden = true; btn.setAttribute('aria-expanded', 'false'); };
      btn.addEventListener('click', function () { list.hidden = !list.hidden; btn.setAttribute('aria-expanded', String(!list.hidden)); });
      all('li button', list).forEach(function (o) {
        o.addEventListener('click', function () {
          all('li button', list).forEach(function (x) { x.setAttribute('aria-selected', String(x === o)); });
          btn.textContent = o.textContent; buy.dataset.id = o.dataset.id; bar.querySelector('[data-fzs-price]').textContent = o.dataset.price; shut();
        });
      });
      doc.addEventListener('click', function (e) { if (!dd.contains(e.target)) shut(); });
      dd.addEventListener('keydown', function (e) { if (e.key === 'Escape') { shut(); btn.focus(); } });
    }
    if (buy) buy.addEventListener('click', function () {
      buy.disabled = true;
      fetch(base + 'cart/add.js', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ items: [{ id: +buy.dataset.id, quantity: qty }] }) })
        .then(function (r) { return r.ok; }, function () { return false; })
        .then(function (ok) { buy.disabled = false; if (window.fzAdded) window.fzAdded(ok); });
    });
  }

  all('.fzs-gal').forEach(function (g) {
    var d = g.querySelector('dialog'), img = d.querySelector('img');
    all('.fzs-shot', g).forEach(function (s) { s.addEventListener('click', function () { img.src = s.dataset.full; img.alt = s.querySelector('img') ? s.querySelector('img').alt : ''; d.showModal(); }); });
    d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('.fzs-x')) d.close(); });
  });

  all('[data-fzs-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (!navigator.clipboard) return;
      navigator.clipboard.writeText(location.href).then(function () { var t = b.textContent; b.textContent = b.dataset.fzsCopy; setTimeout(function () { b.textContent = t; }, 1600); });
    });
  });

  var KEY = 'fz-recent', seen = [];
  try { seen = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) {}
  all('.fzs-recent').forEach(function (box) {
    var skip = box.dataset.skip, list = seen.filter(function (h) { return h !== skip; }).slice(0, 8);
    var rail = box.querySelector('.fzs-rail'), cur = (window.Shopify && window.Shopify.currency && window.Shopify.currency.active) || 'EGP';
    var money = new Intl.NumberFormat(doc.documentElement.lang || 'en', { style: 'currency', currency: cur });
    Promise.all(list.map(function (h) { return fetch(base + 'products/' + encodeURIComponent(h) + '.js').then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); })).then(function (ps) {
      ps.filter(Boolean).forEach(function (p) {
        var a = doc.createElement('a'); a.className = 'fzs-card'; a.href = p.url;
        var ph = doc.createElement('span'); ph.className = 'fzs-ph';
        if (p.featured_image) { var i = doc.createElement('img'); i.src = p.featured_image + (p.featured_image.indexOf('?') > -1 ? '&' : '?') + 'width=600'; i.alt = ''; i.loading = 'lazy'; ph.appendChild(i); }
        var n = doc.createElement('b'); n.textContent = p.title;
        var m = doc.createElement('span'); m.className = 'fzs-pr'; m.textContent = money.format(p.price / 100);
        a.appendChild(ph); a.appendChild(n); a.appendChild(m); rail.appendChild(a);
      });
      box.hidden = !rail.children.length;
    });
    var clear = box.querySelector('[data-fzs-clear]');
    if (clear) clear.addEventListener('click', function () { try { localStorage.removeItem(KEY); } catch (e) {} box.hidden = true; });
  });
  var here = doc.querySelector('[data-fzs-handle]');
  if (here) {
    var h = here.dataset.fzsHandle;
    seen = [h].concat(seen.filter(function (x) { return x !== h; })).slice(0, 12);
    try { localStorage.setItem(KEY, JSON.stringify(seen)); } catch (e) {}
  }
})();
