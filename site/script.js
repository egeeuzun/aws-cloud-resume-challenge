/* Tüm sayfalarda ortak davranış: tema, menü, taşıma figürü, ziyaret sayacı. */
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
      try { localStorage.setItem('theme', next); } catch (e) { /* depolama kapalı */ }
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

  /* ── 404: geri dön ── */
  var backBtn = document.querySelector('[data-back]');
  if (backBtn) backBtn.addEventListener('click', function () { history.back(); });

  /* ── Taşıma figürü ── */
  var road = document.querySelector('.road');
  if (road) {
    var buttons = road.querySelectorAll('[data-road]');
    var setRoad = function (state) {
      road.setAttribute('data-state', state);
      buttons.forEach(function (b) {
        b.setAttribute('aria-pressed', String(b.getAttribute('data-road') === state));
      });
    };
    buttons.forEach(function (b) {
      b.addEventListener('click', function () { setRoad(b.getAttribute('data-road')); });
    });
  }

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
