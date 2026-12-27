/* Главная страница магазина */
(function () {
  'use strict';
  const PM = window.PM;

  const CAT_ICONS = {
    'Обезболивающие': 'pill',
    'Витамины': 'sparkles',
    'Простуда и грипп': 'thermometer',
    'ЖКТ': 'leaf',
    'Аллергия': 'shield',
    'Сердце и сосуды': 'heart',
    'Успокоительные': 'moon',
    'Дерматология': 'drop'
  };

  let tab = 'all';
  const grid = document.getElementById('homeGrid');
  const catsRow = document.getElementById('catsRow');
  const promosEl = document.getElementById('homePromos');
  const tabsEl = document.getElementById('homeTabs');

  function renderCats() {
    if (!catsRow) return;
    catsRow.innerHTML = PM.CATEGORIES.map(function (cat) {
      const count = PM.visibleProducts().filter(function (p) { return p.category === cat; }).length;
      return '<a class="cat-pill" href="catalog.html?cat=' + encodeURIComponent(cat) + '"><i>' + PM.icon(CAT_ICONS[cat] || 'pill') + '</i>' + PM.esc(cat) + ' <span class="muted small" style="font-weight:600">' + count + '</span></a>';
    }).join('');
  }

  function renderGrid() {
    if (!grid) return;
    let list = PM.visibleProducts();
    if (tab === 'hit') list = list.filter(function (p) { return p.badge === 'Хит' || p.rating >= 4.8; }).sort(function (a, b) { return b.reviews - a.reviews; });
    else if (tab === 'sale') list = list.filter(function (p) { return p.oldPrice > p.price; }).sort(function (a, b) { return PM.discountPercent(b) - PM.discountPercent(a); });
    else if (tab === 'vit') list = list.filter(function (p) { return p.category === 'Витамины'; });
    else list.sort(function (a, b) { return b.reviews - a.reviews; });
    list = list.slice(0, 8);
    grid.innerHTML = list.length ? list.map(function (p) { return PM.productCard(p); }).join('') : '<div class="empty" style="grid-column:1/-1"><h3>Товары не найдены</h3><p>Попробуйте выбрать другую подборку.</p></div>';
  }

  function renderPromos() {
    if (!promosEl) return;
    const promos = PM.db.promotions.filter(function (p) { return p.active && /Главная/.test(p.placement || ''); }).slice(0, 3);
    if (!promos.length) { promosEl.innerHTML = ''; return; }
    promosEl.innerHTML = promos.map(function (p) {
      const hasCode = p.code && p.discount > 0;
      return '<div class="promo-card"><span class="promo-deco"></span>' +
        '<div><h3>' + PM.esc(p.title) + '</h3><p>' + PM.esc(p.subtitle) + '</p></div>' +
        '<div class="promo-foot">' +
          (hasCode ? '<a class="promo-code" href="cart.html">' + PM.icon('tag') + ' ' + PM.esc(p.code) + '</a>' : '<a class="btn btn-outline btn-sm" href="catalog.html">К товарам</a>') +
          '<a class="promo-arrow" href="' + (hasCode ? 'cart.html' : 'catalog.html') + '" aria-label="Перейти">' + PM.icon('arrowRight') + '</a>' +
        '</div></div>';
    }).join('');
  }

  function init() {
    renderCats();
    renderGrid();
    renderPromos();
    if (tabsEl) {
      tabsEl.addEventListener('click', function (e) {
        const btn = e.target.closest('[data-tab]');
        if (!btn) return;
        tab = btn.getAttribute('data-tab');
        tabsEl.querySelectorAll('[data-tab]').forEach(function (b) { b.classList.toggle('active', b === btn); });
        renderGrid();
      });
    }
  }

  document.addEventListener('DOMContentLoaded', init);
  document.addEventListener('pm:cart', renderGrid);
  document.addEventListener('pm:fav', renderGrid);
})();
