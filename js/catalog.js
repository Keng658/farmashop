/* Каталог: поиск, фильтры, сортировка */
(function () {
  'use strict';
  const PM = window.PM;

  const filtersEl = document.getElementById('filters');
  const gridEl = document.getElementById('catalogGrid');
  const countEl = document.getElementById('catCount');
  const sortEl = document.getElementById('catSort');
  const tagsEl = document.getElementById('activeFilters');
  const toggleBtn = document.getElementById('filtersToggle');

  const state = { cats: [], q: '', min: '', max: '', sale: false, stock: false, sort: 'popular' };

  function readParams() {
    const params = new URLSearchParams(location.search);
    const cat = params.get('cat');
    if (cat) {
      cat.split(',').forEach(function (c) { if (PM.CATEGORIES.indexOf(c) !== -1 && state.cats.indexOf(c) === -1) state.cats.push(c); });
    }
    state.q = params.get('q') || '';
    if (params.get('sale') === '1') state.sale = true;
  }

  function filterList() {
    const q = state.q.trim().toLowerCase();
    const min = state.min !== '' ? Number(state.min) : null;
    const max = state.max !== '' ? Number(state.max) : null;
    let list = PM.visibleProducts().filter(function (p) {
      if (state.cats.length && state.cats.indexOf(p.category) === -1) return false;
      if (state.sale && !(p.oldPrice > p.price)) return false;
      if (state.stock && p.stock <= 0) return false;
      if (min !== null && p.price < min) return false;
      if (max !== null && p.price > max) return false;
      if (q) {
        const hay = (p.name + ' ' + p.subtitle + ' ' + p.category + ' ' + p.description).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
    switch (state.sort) {
      case 'price-asc': list.sort(function (a, b) { return a.price - b.price; }); break;
      case 'price-desc': list.sort(function (a, b) { return b.price - a.price; }); break;
      case 'rating': list.sort(function (a, b) { return b.rating - a.rating; }); break;
      case 'discount': list.sort(function (a, b) { return PM.discountPercent(b) - PM.discountPercent(a); }); break;
      default: list.sort(function (a, b) { return b.reviews - a.reviews; });
    }
    return list;
  }

  function renderFilters() {
    if (!filtersEl) return;
    const counts = {};
    PM.visibleProducts().forEach(function (p) { counts[p.category] = (counts[p.category] || 0) + 1; });

    filtersEl.innerHTML =
      '<div class="f-group">' +
        '<h4>Поиск</h4>' +
        '<input class="input" id="fQuery" type="search" placeholder="Название товара…" value="' + PM.esc(state.q) + '">' +
      '</div>' +
      '<div class="f-group">' +
        '<h4>Категории</h4>' +
        '<div class="f-list">' + PM.CATEGORIES.map(function (c) {
          return '<label class="f-check"><input type="checkbox" data-cat="' + PM.esc(c) + '"' + (state.cats.indexOf(c) !== -1 ? ' checked' : '') + '><span>' + PM.esc(c) + '</span><span class="c">' + (counts[c] || 0) + '</span></label>';
        }).join('') + '</div>' +
      '</div>' +
      '<div class="f-group">' +
        '<h4>Цена, ₽</h4>' +
        '<div class="f-price"><input class="input" id="fMin" type="number" min="0" placeholder="от" inputmode="numeric"><input class="input" id="fMax" type="number" min="0" placeholder="до" inputmode="numeric"></div>' +
      '</div>' +
      '<div class="f-group">' +
        '<h4>Дополнительно</h4>' +
        '<div class="f-list">' +
          '<label class="f-check"><input type="checkbox" id="fSale"><span>Только со скидкой</span></label>' +
          '<label class="f-check"><input type="checkbox" id="fStock"><span>Только в наличии</span></label>' +
        '</div>' +
      '</div>' +
      '<button class="btn btn-ghost" id="fReset" type="button">Сбросить фильтры</button>';

    filtersEl.querySelectorAll('[data-cat]').forEach(function (cb) {
      cb.addEventListener('change', function () {
        const cat = cb.getAttribute('data-cat');
        if (cb.checked) { if (state.cats.indexOf(cat) === -1) state.cats.push(cat); }
        else state.cats = state.cats.filter(function (c) { return c !== cat; });
        renderAll();
      });
    });
    const qEl = filtersEl.querySelector('#fQuery');
    qEl.addEventListener('input', function () { state.q = qEl.value; renderResults(); });
    const minEl = filtersEl.querySelector('#fMin');
    const maxEl = filtersEl.querySelector('#fMax');
    minEl.addEventListener('input', function () { state.min = minEl.value; renderResults(); });
    maxEl.addEventListener('input', function () { state.max = maxEl.value; renderResults(); });
    const saleEl = filtersEl.querySelector('#fSale');
    saleEl.checked = state.sale;
    saleEl.addEventListener('change', function () { state.sale = saleEl.checked; renderResults(); });
    const stockEl = filtersEl.querySelector('#fStock');
    stockEl.checked = state.stock;
    stockEl.addEventListener('change', function () { state.stock = stockEl.checked; renderResults(); });
    filtersEl.querySelector('#fReset').addEventListener('click', resetFilters);
  }

  function resetFilters() {
    state.cats = []; state.q = ''; state.min = ''; state.max = ''; state.sale = false; state.stock = false;
    const qEl = filtersEl.querySelector('#fQuery'); if (qEl) qEl.value = '';
    const minEl = filtersEl.querySelector('#fMin'); if (minEl) minEl.value = '';
    const maxEl = filtersEl.querySelector('#fMax'); if (maxEl) maxEl.value = '';
    filtersEl.querySelectorAll('[data-cat]').forEach(function (cb) { cb.checked = false; });
    const saleEl = filtersEl.querySelector('#fSale'); if (saleEl) saleEl.checked = false;
    const stockEl = filtersEl.querySelector('#fStock'); if (stockEl) stockEl.checked = false;
    renderAll();
    PM.toast('Фильтры сброшены');
  }

  function renderTags() {
    const tags = [];
    if (state.q.trim()) tags.push({ key: 'q', label: 'Поиск: «' + state.q.trim() + '»' });
    state.cats.forEach(function (c) { tags.push({ key: 'cat:' + c, label: c }); });
    if (state.min !== '') tags.push({ key: 'min', label: 'Цена от ' + state.min + ' ₽' });
    if (state.max !== '') tags.push({ key: 'max', label: 'Цена до ' + state.max + ' ₽' });
    if (state.sale) tags.push({ key: 'sale', label: 'Со скидкой' });
    if (state.stock) tags.push({ key: 'stock', label: 'В наличии' });
    tagsEl.innerHTML = tags.map(function (t) {
      return '<span class="af-tag">' + PM.esc(t.label) + '<button type="button" data-remove="' + PM.esc(t.key) + '" aria-label="Убрать фильтр">' + PM.icon('x') + '</button></span>';
    }).join('');
  }

  function renderResults() {
    const list = filterList();
    countEl.innerHTML = 'Найдено: <b>' + list.length + '</b> ' + PM.plural(list.length, ['товар', 'товара', 'товаров']);
    renderTags();
    if (!list.length) {
      gridEl.innerHTML = '<div class="empty card" style="grid-column:1/-1"><span class="empty-ic">' + PM.icon('search') + '</span><h3>Ничего не найдено</h3><p>Попробуйте изменить запрос или сбросить фильтры — в каталоге точно есть что-то подходящее.</p><button class="btn btn-primary" type="button" id="emptyReset">Сбросить фильтры</button></div>';
      const b = document.getElementById('emptyReset');
      if (b) b.addEventListener('click', resetFilters);
      return;
    }
    gridEl.innerHTML = list.map(function (p) { return PM.productCard(p); }).join('');
  }

  function renderAll() { renderResults(); }

  function init() {
    readParams();
    if (sortEl) {
      sortEl.value = state.sort;
      sortEl.addEventListener('change', function () { state.sort = sortEl.value; renderResults(); });
    }
    if (toggleBtn && filtersEl) {
      toggleBtn.addEventListener('click', function () { filtersEl.classList.toggle('open'); });
    }
    renderFilters();
    renderResults();
  }

  if (tagsEl) {
    tagsEl.addEventListener('click', function (e) {
      const btn = e.target.closest('[data-remove]');
      if (!btn) return;
      const key = btn.getAttribute('data-remove');
      if (key === 'q') { state.q = ''; const qEl = filtersEl.querySelector('#fQuery'); if (qEl) qEl.value = ''; }
      else if (key.indexOf('cat:') === 0) {
        const c = key.slice(4);
        state.cats = state.cats.filter(function (x) { return x !== c; });
        const cb = filtersEl.querySelector('[data-cat="' + c.replace(/"/g, '\\"') + '"]');
        if (cb) cb.checked = false;
      }
      else if (key === 'min') { state.min = ''; const el = filtersEl.querySelector('#fMin'); if (el) el.value = ''; }
      else if (key === 'max') { state.max = ''; const el = filtersEl.querySelector('#fMax'); if (el) el.value = ''; }
      else if (key === 'sale') { state.sale = false; const el = filtersEl.querySelector('#fSale'); if (el) el.checked = false; }
      else if (key === 'stock') { state.stock = false; const el = filtersEl.querySelector('#fStock'); if (el) el.checked = false; }
      renderResults();
    });
  }

  document.addEventListener('DOMContentLoaded', init);
  document.addEventListener('pm:cart', renderResults);
  document.addEventListener('pm:fav', renderResults);
})();
