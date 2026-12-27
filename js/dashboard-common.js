/* Общая логика дашбордов: переключение вкладок по hash, мобильное меню */
(function () {
  'use strict';
  const PM = window.PM;

  PM.dashTabs = function (opts) {
    const panels = opts.tabs;
    let current = null;

    function resolve() {
      let h = (location.hash || '').replace('#', '');
      if (panels.indexOf(h) === -1) h = opts.defaultTab || panels[0];
      return h;
    }

    function closeSide() {
      const side = document.getElementById('side');
      const bd = document.getElementById('sideBackdrop');
      if (side) side.classList.remove('open');
      if (bd) bd.classList.remove('show');
    }

    function show() {
      const tab = resolve();
      current = tab;
      document.querySelectorAll('.tab-panel').forEach(function (p) {
        p.classList.toggle('active', p.id === 'tab-' + tab);
      });
      document.querySelectorAll('.side-nav a[data-tab]').forEach(function (a) {
        a.classList.toggle('active', a.getAttribute('data-tab') === tab);
      });
      const t = document.getElementById('topTitle');
      if (t) t.textContent = (opts.titles && opts.titles[tab]) || '';
      closeSide();
      if (opts.onShow) opts.onShow(tab);
    }

    window.addEventListener('hashchange', function () {
      show();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    const burger = document.getElementById('burger');
    const side = document.getElementById('side');
    const bd = document.getElementById('sideBackdrop');
    const closeBtn = document.getElementById('sideClose');
    if (burger && side) burger.addEventListener('click', function () { side.classList.add('open'); if (bd) bd.classList.add('show'); });
    if (closeBtn) closeBtn.addEventListener('click', closeSide);
    if (bd) bd.addEventListener('click', closeSide);

    show();

    return {
      go: function (tab) {
        if (resolve() === tab) show();
        else location.hash = tab;
      },
      current: function () { return current; },
      refresh: show
    };
  };

  /* Делегирование клика по элементам [data-goto] */
  document.addEventListener('click', function (e) {
    const g = e.target.closest('[data-goto]');
    if (!g) return;
    const tab = g.getAttribute('data-goto');
    if (location.hash.replace('#', '') === tab) {
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    } else {
      location.hash = tab;
    }
  });
})();
