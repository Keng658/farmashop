/* Избранные товары */
(function () {
  'use strict';
  const PM = window.PM;
  const root = document.getElementById('favRoot');

  function render() {
    const items = PM.db.favorites.map(function (id) { return PM.product(id); }).filter(function (p) { return PM.productVisible(p); });
    if (!items.length) {
      root.innerHTML =
        '<div class="page-head"><div><h1 class="page-title">Избранное</h1><p class="page-sub">Сохраняйте товары, чтобы вернуться к ним позже</p></div></div>' +
        '<div class="card"><div class="empty"><span class="empty-ic">' + PM.icon('heart') + '</span><h3>В избранном пока пусто</h3>' +
        '<p>Нажимайте на сердечко в карточке товара — и он появится здесь. Так удобно откладывать то, что хотите купить позже.</p>' +
        '<a class="btn btn-primary btn-lg" href="catalog.html">Перейти в каталог ' + PM.icon('arrowRight') + '</a></div></div>';
      return;
    }
    root.innerHTML =
      '<div class="page-head"><div><h1 class="page-title">Избранное</h1><p class="page-sub">' + items.length + ' ' + PM.plural(items.length, ['товар', 'товара', 'товаров']) + ' сохранено</p></div>' +
      '<button class="btn btn-outline" type="button" id="favAddAll">' + PM.icon('cart') + ' Добавить всё в корзину</button></div>' +
      '<div class="p-grid">' + items.map(function (p) { return PM.productCard(p); }).join('') + '</div>';

    const addAll = document.getElementById('favAddAll');
    if (addAll) addAll.addEventListener('click', function () {
      let added = 0;
      items.forEach(function (p) { if (p.stock > 0) { PM.addToCart(p.id, 1); added++; } });
      PM.toast(added ? 'Товары из избранного добавлены в корзину' : 'Товаров нет в наличии', added ? 'success' : 'error');
      document.dispatchEvent(new CustomEvent('pm:cart'));
    });
  }

  document.addEventListener('DOMContentLoaded', render);
  document.addEventListener('pm:fav', render);
  document.addEventListener('pm:cart', render);
})();
