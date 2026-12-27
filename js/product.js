/* Карточка товара: описание, покупка, отзывы, похожие товары */
(function () {
  'use strict';
  const PM = window.PM;

  const root = document.getElementById('pdRoot');
  const crumbs = document.getElementById('pdCrumbs');
  const params = new URLSearchParams(location.search);
  const productId = params.get('id');
  let product = PM.product(productId);
  let qty = 1;

  function renderNotFound() {
    if (crumbs) crumbs.innerHTML = '<a href="index.html">Главная</a>' + PM.icon('chevronRight') + '<a href="catalog.html">Каталог</a>' + PM.icon('chevronRight') + '<b>Товар недоступен</b>';
    root.innerHTML = '<div class="card"><div class="empty"><span class="empty-ic">' + PM.icon('store') + '</span><h3>Товар временно недоступен</h3><p>Аптека-продавец приостановила работу или проходит проверку. Загляните в каталог — там много других предложений от проверенных аптек.</p><a class="btn btn-primary" href="catalog.html">Перейти в каталог</a></div></div>';
  }

  function reviewsBlock() {
    const list = PM.productReviews(product.id);
    const allSame = PM.db.reviews.filter(function (r) { return r.productId === product.id; });
    const avg = allSame.length ? (allSame.reduce(function (s, r) { return s + Number(r.rating); }, 0) / allSame.length) : Number(product.rating || 0);
    return '<div class="reviews-layout" id="reviewsBlock">' +
      '<div class="reviews-summary card" id="reviewsSummary">' +
        '<div class="reviews-score">' + avg.toFixed(1) + '</div>' +
        PM.stars(avg) +
        '<small>' + allSame.length + ' ' + PM.plural(allSame.length, ['отзыв', 'отзыва', 'отзывов']) + ' с текстом</small>' +
        '<div class="badge badge-green" style="margin-top:6px">' + PM.icon('check') + ' Покупки подтверждены</div>' +
        '<p class="muted small" style="margin-top:8px">Отзывы оставляют только покупатели после получения заказа. Ваше мнение помогает другим выбрать лучшее.</p>' +
      '</div>' +
      '<div>' +
        '<div class="card review-form">' +
          '<h3>Оставить отзыв</h3>' +
          '<div class="form-grid">' +
            '<div class="field"><label for="rvName">Ваше имя</label><input class="input" id="rvName" type="text" maxlength="40" value="' + PM.esc(PM.db.profile.name.split(' ')[0] + ' ' + (PM.db.profile.name.split(' ')[1] || '').charAt(0) + '.') + '"></div>' +
            '<div class="field"><label>Оценка</label><div class="rating-pick" id="rvStars" role="radiogroup" aria-label="Оценка">' +
              [1, 2, 3, 4, 5].map(function (i) { return '<button type="button" data-star="' + i + '" class="' + (i <= 5 ? 'on' : '') + '" aria-label="' + i + ' из 5">' + PM.icon('star') + '</button>'; }).join('') +
            '</div></div>' +
            '<div class="field full"><label for="rvText">Комментарий</label><textarea class="textarea" id="rvText" maxlength="500" placeholder="Расскажите о товаре, качестве упаковки и доставке…"></textarea></div>' +
          '</div>' +
          '<div><button class="btn btn-primary" type="button" id="rvSubmit">' + PM.icon('send') + ' Отправить отзыв</button></div>' +
        '</div>' +
        '<div class="card" id="reviewsList">' + reviewItems(list) + '</div>' +
      '</div>' +
    '</div>';
  }

  function reviewItems(list) {
    if (!list.length) return '<div class="empty"><span class="empty-ic">' + PM.icon('sparkles') + '</span><h3>Пока нет отзывов</h3><p>Станьте первым, кто поделится впечатлением об этом товаре.</p></div>';
    return list.map(function (r) {
      return '<div class="review-item">' +
        '<div class="review-head"><span class="avatar">' + PM.esc(PM.initials(r.author)) + '</span><div class="grow"><b>' + PM.esc(r.author) + '</b><small>' + PM.formatDate(r.date) + ' · покупка подтверждена</small></div>' + PM.stars(r.rating) + '</div>' +
        '<p>' + PM.esc(r.text) + '</p>' +
        (r.reply ? '<div class="review-reply"><b>Ответ аптеки:</b> ' + PM.esc(r.reply) + '</div>' : '') +
      '</div>';
    }).join('');
  }

  function render() {
    product = PM.product(productId);
    if (!product || !PM.pharmacyActive(product.pharmacyId)) { renderNotFound(); return; }
    document.title = product.name + ' — АптекаМаркет';
    const ph = PM.pharmacy(product.pharmacyId) || { name: 'Аптека', city: '', rating: 0, verified: false, license: '' };
    const disc = PM.discountPercent(product);
    const out = product.stock <= 0;
    const fav = PM.isFavorite(product.id);
    const inCart = PM.cartQty(product.id);
    const related = PM.visibleProducts().filter(function (p) { return p.category === product.category && p.id !== product.id; }).slice(0, 4);
    const fallback = related.length ? related : PM.visibleProducts().filter(function (p) { return p.id !== product.id; }).sort(function (a, b) { return b.reviews - a.reviews; }).slice(0, 4);

    if (crumbs) {
      crumbs.innerHTML = '<a href="index.html">Главная</a>' + PM.icon('chevronRight') + '<a href="catalog.html">Каталог</a>' + PM.icon('chevronRight') + '<a href="catalog.html?cat=' + encodeURIComponent(product.category) + '">' + PM.esc(product.category) + '</a>' + PM.icon('chevronRight') + '<b>' + PM.esc(product.name) + '</b>';
    }

    root.innerHTML =
      '<div class="product-layout">' +
        '<div class="pd-gallery card">' +
          '<div id="pdArt">' + PM.art(product) + '</div>' +
          '<div class="row wrap" style="justify-content:space-between;gap:8px;padding:2px 4px 4px">' +
            '<span class="badge badge-green">' + PM.icon('shield') + ' Проверенный товар</span>' +
            '<span class="badge badge-green">' + PM.icon('truck') + ' Доставка от 1 часа</span>' +
            '<span class="badge badge-green">' + PM.icon('check') + ' Возврат по закону</span>' +
          '</div>' +
        '</div>' +
        '<div class="pd-info">' +
          '<div class="row wrap gap-6" style="margin-bottom:10px">' +
            '<a class="badge badge-gray" href="catalog.html?cat=' + encodeURIComponent(product.category) + '">' + PM.esc(product.category) + '</a>' +
            (product.badge ? '<span class="badge ' + (disc ? 'badge-red' : 'badge-green') + '">' + PM.esc(product.badge) + '</span>' : '') +
          '</div>' +
          '<h1>' + PM.esc(product.name) + '</h1>' +
          '<div class="pd-sub">' + PM.esc(product.subtitle) + '</div>' +
          '<div class="pd-rating">' + PM.stars(product.rating) + '<b>' + Number(product.rating).toFixed(1) + '</b><span>·</span><a href="#reviewsBlock">' + product.reviews + ' ' + PM.plural(product.reviews, ['отзыв', 'отзыва', 'отзывов']) + '</a></div>' +

          '<div class="pd-price-card">' +
            '<div class="pd-price-row">' +
              '<span class="pd-price">' + PM.fmt(product.price) + '</span>' +
              (product.oldPrice > product.price ? '<span class="pd-old">' + PM.fmt(product.oldPrice) + '</span><span class="pd-save">−' + disc + '%</span>' : '') +
            '</div>' +
            (out
              ? '<div class="pd-stock out">' + PM.icon('info') + ' Нет в наличии</div>'
              : '<div class="pd-stock">' + PM.icon('check') + ' В наличии: ' + product.stock + ' шт. в ' + PM.esc(ph.name) + '</div>') +
            '<div class="pd-buy">' +
              '<div class="qty-ctl"><button type="button" id="pdMinus" aria-label="Уменьшить количество">' + PM.icon('minus') + '</button><span id="pdQty">' + qty + '</span><button type="button" id="pdPlus" aria-label="Увеличить количество">' + PM.icon('plus') + '</button></div>' +
              '<button class="btn btn-primary btn-lg" type="button" id="pdAdd"' + (out ? ' disabled' : '') + '>' + PM.icon('cart') + ' ' + (out ? 'Нет в наличии' : 'В корзину за ' + PM.fmt(product.price * qty)) + '</button>' +
              '<button class="pd-fav-btn' + (fav ? ' active' : '') + '" type="button" id="pdFav" aria-label="В избранное">' + PM.icon('heart') + '</button>' +
            '</div>' +
            '<div class="small" id="pdInCart" style="margin-top:10px">' + (inCart ? '<a class="link-more" href="cart.html">В корзине: ' + inCart + ' шт. — перейти в корзину ' + PM.icon('arrowRight') + '</a>' : '') + '</div>' +
          '</div>' +

          '<div class="pd-perks">' +
            '<div class="pd-perk">' + PM.icon('truck') + '<div><b>Быстрая доставка</b><span>Курьером от 1 часа или самовывоз из аптеки — бесплатно</span></div></div>' +
            '<div class="pd-perk">' + PM.icon('shield') + '<div><b>Только лицензированные аптеки</b><span>Аптека «' + PM.esc(ph.name.replace(/^Аптека\s*/, '')) + '» прошла проверку документов</span></div></div>' +
            '<div class="pd-perk">' + PM.icon('headset') + '<div><b>Помощь фармацевта 24/7</b><span>Подскажем по составу, аналогам и приёму препарата</span></div></div>' +
          '</div>' +

          '<div class="pd-seller">' +
            '<span class="avatar lg">' + PM.esc(PM.initials(ph.name)) + '</span>' +
            '<div class="grow"><b>' + PM.esc(ph.name) + (ph.verified ? ' <span class="badge badge-green" style="vertical-align:2px">' + PM.icon('check') + ' Проверена</span>' : '') + '</b>' +
            '<small>' + PM.esc(ph.city) + ', ' + PM.esc(ph.address || '') + ' · рейтинг ' + Number(ph.rating || 0).toFixed(1) + ' · лицензия ' + PM.esc(ph.license || '—') + '</small></div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="pd-text card">' +
        '<h2>Описание</h2>' +
        '<p>' + PM.esc(product.description) + '</p>' +
        '<div class="pd-specs">' +
          '<div class="pd-spec"><small>Категория</small><b>' + PM.esc(product.category) + '</b></div>' +
          '<div class="pd-spec"><small>Форма и фасовка</small><b>' + PM.esc(product.subtitle) + '</b></div>' +
          '<div class="pd-spec"><small>Аптека-продавец</small><b>' + PM.esc(ph.name) + '</b></div>' +
          '<div class="pd-spec"><small>Наличие</small><b>' + (out ? 'Нет в наличии' : product.stock + ' шт.') + '</b></div>' +
        '</div>' +
      '</div>' +

      '<div id="reviews">' + reviewsBlock() + '</div>' +

      '<section class="section">' +
        '<div class="section-head"><div><h2 class="section-title">Похожие товары</h2><p class="section-sub">Часто выбирают вместе с «' + PM.esc(product.name) + '»</p></div><a class="link-more" href="catalog.html?cat=' + encodeURIComponent(product.category) + '">Смотреть все ' + PM.icon('arrowRight') + '</a></div>' +
        '<div class="p-grid" id="relatedGrid">' + fallback.map(function (p) { return PM.productCard(p); }).join('') + '</div>' +
      '</section>';

    bind();
  }

  function renderSummaryAndList() {
    product = PM.product(productId);
    if (!product) return;
    const block = document.getElementById('reviewsBlock');
    if (block) block.outerHTML = reviewsBlock();
    bindReviews();
  }

  function bindReviews() {
    let rating = 5;
    const starsEl = document.getElementById('rvStars');
    if (starsEl) {
      starsEl.querySelectorAll('[data-star]').forEach(function (b) {
        b.addEventListener('click', function () {
          rating = Number(b.getAttribute('data-star'));
          starsEl.querySelectorAll('[data-star]').forEach(function (x) { x.classList.toggle('on', Number(x.getAttribute('data-star')) <= rating); });
        });
      });
    }
    const submit = document.getElementById('rvSubmit');
    if (submit) {
      submit.addEventListener('click', function () {
        const nameEl = document.getElementById('rvName');
        const textEl = document.getElementById('rvText');
        const text = (textEl.value || '').trim();
        if (text.length < 5) { PM.toast('Напишите хотя бы несколько слов о товаре', 'error'); textEl.focus(); return; }
        PM.addReview(product.id, { author: nameEl.value || 'Покупатель', rating: rating, text: text });
        PM.toast('Спасибо! Отзыв опубликован');
        render();
        const rv = document.getElementById('reviews');
        if (rv) rv.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  }

  function updateBuyUI() {
    const q = document.getElementById('pdQty');
    if (q) q.textContent = qty;
    const add = document.getElementById('pdAdd');
    if (add && product.stock > 0) add.innerHTML = PM.icon('cart') + ' В корзину за ' + PM.fmt(product.price * qty);
    const inCart = PM.cartQty(product.id);
    const info = document.getElementById('pdInCart');
    if (info) info.innerHTML = inCart ? '<a class="link-more" href="cart.html">В корзине: ' + inCart + ' шт. — перейти в корзину ' + PM.icon('arrowRight') + '</a>' : '';
  }

  function bind() {
    const minus = document.getElementById('pdMinus');
    const plus = document.getElementById('pdPlus');
    const add = document.getElementById('pdAdd');
    const fav = document.getElementById('pdFav');

    if (minus) minus.addEventListener('click', function () { qty = Math.max(1, qty - 1); updateBuyUI(); });
    if (plus) plus.addEventListener('click', function () { qty = Math.min(Math.max(1, product.stock), qty + 1); updateBuyUI(); });
    if (add) add.addEventListener('click', function () {
      if (product.stock <= 0) return;
      PM.addToCart(product.id, qty);
      PM.toast(product.name + ' — добавлено в корзину (' + qty + ' шт.)');
      document.dispatchEvent(new CustomEvent('pm:cart'));
      updateBuyUI();
    });
    if (fav) fav.addEventListener('click', function () {
      const on = PM.toggleFavorite(product.id);
      fav.classList.toggle('active', on);
      PM.toast(on ? 'Добавлено в избранное' : 'Удалено из избранного');
      document.dispatchEvent(new CustomEvent('pm:fav'));
    });

    bindReviews();
  }

  function init() {
    qty = 1;
    render();
  }

  document.addEventListener('DOMContentLoaded', init);
  document.addEventListener('pm:cart', function () {
    if (!product) return;
    const add = document.getElementById('pdAdd');
    if (add) add.innerHTML = PM.icon('cart') + ' В корзину за ' + PM.fmt(product.price * qty);
    const inCart = PM.cartQty(product.id);
    const info = document.getElementById('pdInCart');
    if (info) info.innerHTML = inCart ? '<a class="link-more" href="cart.html">В корзине: ' + inCart + ' шт. — перейти в корзину ' + PM.icon('arrowRight') + '</a>' : '';
  });
})();
