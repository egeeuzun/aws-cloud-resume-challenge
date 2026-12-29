/* Tüm sayfalarda ortak davranış: tema, menü, ziyaret sayacı. */
(function () {
  'use strict';

  var root = document.documentElement;

  /* ── Yıl ── */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ── Tema ── */
  var themeBtn = document.getElementById('themeToggle');
  if (themeBtn) {
    themeBtn.setAttribute('aria-pressed', String(root.getAttribute('data-theme') === 'dark'));
    themeBtn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      /* Eski 'theme' anahtarı okunmaz: önceki sürüm oraya cihazın temasını kendiliğinden yazıyordu. */
      try { localStorage.setItem('theme-choice', next); } catch (e) { /* depolama kapalı */ }
      themeBtn.setAttribute('aria-pressed', String(next === 'dark'));
      document.dispatchEvent(new CustomEvent('themechange', { detail: next }));
    });
  }

  /* ── Mobil menü ── */
  var navBtn = document.getElementById('navToggle');
  var nav = document.getElementById('main-nav');
  if (navBtn && nav) {
    var setMenu = function (open) {
      nav.classList.toggle('open', open);
      navBtn.setAttribute('aria-expanded', String(open));
    };
    navBtn.addEventListener('click', function () {
      setMenu(navBtn.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && navBtn.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        navBtn.focus();
      }
    });
  }

  /* ── "Bu sayfada" listesi: okunan bölümü vurgula ── */
  var tocLinks = Array.prototype.slice.call(document.querySelectorAll('.toc a[href^="#"]'));
  if (tocLinks.length) {
    var tocItems = tocLinks.map(function (a) {
      return { link: a, section: document.getElementById(a.getAttribute('href').slice(1)) };
    }).filter(function (item) { return item.section; });
    var clicked = null;
    var queued = false;

    // Dar ekranda liste, okunan bölümün adını gösteren açılır bir çubuğa dönüşür.
    var toc = document.querySelector('.toc');
    var tocBar = document.createElement('button');
    tocBar.type = 'button';
    tocBar.className = 'toc-bar';
    tocBar.innerHTML = '<span class="toc-num"></span><span class="toc-now"></span>' +
      '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';
    toc.insertBefore(tocBar, toc.firstChild);
    toc.classList.add('has-bar');
    var setToc = function (open) {
      toc.classList.toggle('open', open);
      tocBar.setAttribute('aria-expanded', String(open));
    };
    setToc(false);
    tocBar.addEventListener('click', function () { setToc(!toc.classList.contains('open')); });
    document.addEventListener('click', function (e) { if (!toc.contains(e.target)) setToc(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toc.classList.contains('open')) { setToc(false); tocBar.focus(); }
    });

    var markSection = function () {
      queued = false;
      var view = window.innerHeight;
      var left = root.scrollHeight - view - window.scrollY;
      // Çizgi ekranın üst üçte birinde durur; sayfa sonunda aşağı iner ki kısa son bölümler de seçilebilsin.
      var line = Math.max(view * 0.3, view - left);
      var current = tocItems[0];
      tocItems.forEach(function (item) {
        if (item.section.getBoundingClientRect().top <= line) current = item;
      });
      if (clicked) current = clicked;
      tocItems.forEach(function (item) {
        if (item === current) item.link.setAttribute('aria-current', 'location');
        else item.link.removeAttribute('aria-current');
      });
      tocBar.children[0].textContent = String(tocItems.indexOf(current) + 1).padStart(2, '0');
      tocBar.children[1].textContent = current.link.textContent;
    };
    var queueMark = function () {
      if (!queued) { queued = true; requestAnimationFrame(markSection); }
    };

    // Tıklanan bölüm, ziyaretçi kendisi kaydırana kadar seçili kalır.
    ['wheel', 'touchmove', 'keydown', 'pointerdown'].forEach(function (type) {
      window.addEventListener(type, function () { clicked = null; }, { passive: true });
    });
    tocItems.forEach(function (item) {
      item.link.addEventListener('click', function () { clicked = item; setToc(false); queueMark(); });
    });
    window.addEventListener('scroll', queueMark, { passive: true });
    window.addEventListener('resize', queueMark);
    window.addEventListener('load', queueMark);
    document.addEventListener('langchange', queueMark);
    markSection();
  }

  /* ── 404: geri dön ── */
  var backBtn = document.querySelector('[data-back]');
  if (backBtn) backBtn.addEventListener('click', function () { history.back(); });

  /* ── Dile göre sayı biçimi ── */
  function formatNumbers() {
    document.querySelectorAll('[data-num]').forEach(function (el) {
      var digits = Number(el.getAttribute('data-digits') || 0);
      el.textContent = Number(el.getAttribute('data-num')).toLocaleString(window.i18n.locale(), {
        minimumFractionDigits: digits, maximumFractionDigits: digits
      });
    });
  }
  document.addEventListener('langchange', formatNumbers);
  formatNumbers();

  /* ── Ziyaret sayacı (yalnızca ana sayfa) ── */
  var countEl = document.getElementById('visitorCount');
  var endpoint = window.VISITOR_COUNT_ENDPOINT || null;

  async function fetchCount() {
    if (!countEl || !endpoint) return;
    try {
      var response = await fetch(endpoint, {
        method: 'GET', mode: 'cors', cache: 'no-store', headers: { 'Accept': 'application/json' }
      });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      var data = await response.json();
      // Yanıt { count } ya da API Gateway zarfı { body: ... } olabilir.
      if (data && data.body) data = typeof data.body === 'string' ? JSON.parse(data.body) : data.body;
      if (!data || !Number.isFinite(data.count)) throw new Error('Beklenmeyen yanıt');
      countEl.setAttribute('data-num', data.count);
      formatNumbers();
    } catch (err) {
      console.error('Ziyaret sayacı okunamadı:', err);
    }
  }
  fetchCount();
})();
