/* Корзина: товары, промокод, оформление заказа */
(function () {
  'use strict';
  const PM = window.PM;

  const root = document.getElementById('cartRoot');
  let lastOrder = null;

  const PAYMENTS = { card: 'Картой онлайн', cash: 'Наличными при получении' };

  function freeNote(subtotal, discount) {
    const left = PM.db.settings.freeDeliveryFrom - (subtotal - discount);
    if (left <= 0) return 'Доставка курьером бесплатно';
    return 'До бесплатной доставки: ' + PM.fmt(left);
  }

  function renderEmpty() {
    const popular = PM.visibleProducts().sort(function (a, b) { return b.reviews - a.reviews; }).slice(0, 4);
    root.innerHTML =
      '<div class="page-head"><div><h1 class="page-title">Корзина</h1><p class="page-sub">Ваши выбранные товары</p></div></div>' +
      '<div class="card"><div class="empty"><span class="empty-ic">' + PM.icon('cart') + '</span><h3>Корзина пока пуста</h3>' +
      '<p>Добавьте лекарства и витамины из каталога — мы соберём заказ в ближайшей проверенной аптеке.</p>' +
      '<a class="btn btn-primary btn-lg" href="catalog.html">Перейти в каталог ' + PM.icon('arrowRight') + '</a></div></div>' +
      '<section class="section"><div class="section-head"><div><h2 class="section-title">Может пригодиться</h2><p class="section-sub">Популярные товары у других покупателей</p></div></div>' +
      '<div class="p-grid">' + popular.map(function (p) { return PM.productCard(p); }).join('') + '</div></section>';
  }

  function renderSuccess(order) {
    const d = order;
    const items = d.items.reduce(function (s, i) { return s + i.qty; }, 0);
    root.innerHTML =
      '<div class="page-head"><div><h1 class="page-title">Корзина</h1></div></div>' +
      '<div class="card checkout-success">' +
        '<span class="success-ic">' + PM.icon('check') + '</span>' +
        '<h2>Заказ оформлен!</h2>' +
        '<p>Заказ №' + PM.esc(d.id) + ' принят. Аптека «' + PM.esc(PM.pharmacyName(d.pharmacyId).replace(/^Аптека\s*/, '')) + '» уже получила его и скоро начнёт собирать.</p>' +
        '<div class="order-recap">' +
          '<div class="cs-row"><span>Номер заказа</span><b>№' + PM.esc(d.id) + '</b></div>' +
          '<div class="cs-row"><span>Дата</span><b>' + PM.formatDate(d.date) + '</b></div>' +
          '<div class="cs-row"><span>Получение</span><b>' + (d.deliveryType === 'pickup' ? 'Самовывоз' : 'Курьером') + '</b></div>' +
          '<div class="cs-row"><span>Товары (' + items + ' шт.)</span><b>' + PM.fmt(d.subtotal) + '</b></div>' +
          (d.discount ? '<div class="cs-row"><span>Скидка' + (d.promo ? ' по промокоду ' + PM.esc(d.promo) : '') + '</span><b class="minus">−' + PM.fmt(d.discount) + '</b></div>' : '') +
          '<div class="cs-row"><span>Доставка</span><b>' + (d.delivery ? PM.fmt(d.delivery) : 'Бесплатно') + '</b></div>' +
          '<div class="cs-row total"><span>Итого</span><span>' + PM.fmt(d.total) + '</span></div>' +
        '</div>' +
        '<div class="row wrap" style="justify-content:center;margin-top:8px">' +
          '<a class="btn btn-primary btn-lg" href="account.html#orders">Мои заказы</a>' +
          '<a class="btn btn-outline btn-lg" href="catalog.html">Продолжить покупки</a>' +
        '</div>' +
      '</div>';
  }

  function renderCart() {
    if (lastOrder) { renderSuccess(lastOrder); return; }
    const d = PM.cartDetails('courier');
    if (!d.items.length) { renderEmpty(); return; }

    const ph = PM.pharmacy(d.items[0].product.pharmacyId);
    const promoInput = '<form class="promo-form" id="promoForm">' +
        '<input class="input" id="promoInput" type="text" placeholder="Промокод" autocomplete="off" aria-label="Промокод">' +
        '<button class="btn btn-dark" type="submit">Применить</button></form>';
    const promoActive = PM.db.cartPromo ? PM.activePromo() : null;

    root.innerHTML =
      '<div class="page-head"><div><h1 class="page-title">Корзина</h1><p class="page-sub">' + d.count + ' ' + PM.plural(d.count, ['товар', 'товара', 'товаров']) + ' в заказе</p></div></div>' +
      '<div class="cart-layout">' +
        '<div class="card cart-list">' +
          d.items.map(function (it) {
            const p = it.product;
            const seller = PM.pharmacy(p.pharmacyId);
            return '<div class="cart-item">' +
              '<a href="product.html?id=' + p.id + '" aria-label="' + PM.esc(p.name) + '">' + PM.art(p) + '</a>' +
              '<div class="grow">' +
                '<a class="ci-name" href="product.html?id=' + p.id + '">' + PM.esc(p.name) + '</a>' +
                '<div class="ci-sub">' + PM.esc(p.subtitle) + '</div>' +
                '<div class="ci-seller">' + PM.icon('shield') + (seller ? PM.esc(seller.name) + ' · ' + PM.esc(seller.city) : 'Аптека') + '</div>' +
                '<div class="ci-controls">' +
                  '<div class="qty-ctl"><button type="button" data-cart-dec="' + p.id + '" aria-label="Уменьшить">' + PM.icon('minus') + '</button><span>' + it.qty + '</span><button type="button" data-cart-inc="' + p.id + '" aria-label="Увеличить">' + PM.icon('plus') + '</button></div>' +
                  '<button class="ci-remove" type="button" data-cart-remove="' + p.id + '">' + PM.icon('trash') + ' Удалить</button>' +
                '</div>' +
              '</div>' +
              '<div class="ci-sum">' + PM.fmt(it.sum) + '<span class="ci-unit">' + PM.fmt(p.price) + ' / шт.</span></div>' +
            '</div>';
          }).join('') +
        '</div>' +

        '<aside class="card cart-summary">' +
          '<h3>Ваш заказ</h3>' +
          '<div class="cs-row"><span>Товары (' + d.count + ' шт.)</span><b>' + PM.fmt(d.subtotal) + '</b></div>' +
          (d.discount > 0 ? '<div class="cs-row"><span>Скидка' + (d.promo ? ' «' + PM.esc(d.promo.code) + '»' : '') + '</span><b class="minus">−' + PM.fmt(d.discount) + '</b></div>' : '') +
          '<div class="cs-row"><span>Доставка курьером</span>' + (d.delivery ? '<b>' + PM.fmt(d.delivery) + '</b>' : '<b class="free">Бесплатно</b>') + '</div>' +
          '<div class="small muted">' + freeNote(d.subtotal, d.discount) + ' · самовывоз из аптеки — бесплатно</div>' +
          '<hr class="divider">' +
          (promoActive
            ? '<div class="promo-applied">' + PM.icon('tag') + '<span>Промокод ' + PM.esc(promoActive.code) + ' · −' + promoActive.discount + '%</span><button type="button" id="promoRemove" aria-label="Убрать промокод">' + PM.icon('x') + '</button></div>'
            : promoInput) +
          (promoActive ? '<div class="small muted">Промокод применён к сумме товаров. Скидка сохранится при переходе к оформлению.</div>' : '<div class="small muted">Есть промокод? Например, <b>ЗДОРОВЬЕ15</b> — −15% на заказ.</div>') +
          '<div class="cs-row total"><span>Итого</span><span>' + PM.fmt(d.total) + '</span></div>' +
          '<button class="btn btn-primary btn-lg btn-block" type="button" id="checkoutBtn">Оформить заказ ' + PM.icon('arrowRight') + '</button>' +
          '<div class="cs-note">' + PM.icon('shield') + '<span>Оплата при получении или онлайн. Все аптеки проходят проверку лицензии перед публикацией на платформе.</span></div>' +
          '<a class="link-more" href="catalog.html" style="justify-content:center">' + PM.icon('chevronLeft') + ' Продолжить покупки</a>' +
        '</aside>' +
      '</div>';

    bind();
  }

  function bind() {
    const promoForm = document.getElementById('promoForm');
    if (promoForm) {
      promoForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const input = document.getElementById('promoInput');
        const res = PM.applyPromo(input.value);
        if (!res.ok) { PM.toast(res.message, 'error'); return; }
        PM.toast(res.message);
        renderCart();
      });
    }
    const promoRemove = document.getElementById('promoRemove');
    if (promoRemove) promoRemove.addEventListener('click', function () { PM.removePromo(); toastRemoved(); renderCart(); });

    const checkoutBtn = document.getElementById('checkoutBtn');
    if (checkoutBtn) checkoutBtn.addEventListener('click', openCheckout);
  }

  function toastRemoved() { PM.toast('Промокод убран'); }

  root.addEventListener('click', function (e) {
    const inc = e.target.closest('[data-cart-inc]');
    const dec = e.target.closest('[data-cart-dec]');
    const rem = e.target.closest('[data-cart-remove]');
    if (inc) { const id = inc.getAttribute('data-cart-inc'); PM.setQty(id, PM.cartQty(id) + 1); afterChange(); }
    else if (dec) { const id = dec.getAttribute('data-cart-dec'); PM.setQty(id, PM.cartQty(id) - 1); afterChange(); }
    else if (rem) {
      const id = rem.getAttribute('data-cart-remove');
      const p = PM.product(id);
      PM.removeFromCart(id);
      PM.toast((p ? p.name : 'Товар') + ' — удалено из корзины');
      afterChange();
    }
  });

  function afterChange() {
    document.dispatchEvent(new CustomEvent('pm:cart'));
    renderCart();
  }

  /* ---------- Оформление заказа ---------- */
  function openCheckout() {
    const prof = PM.db.profile;
    const points = PM.db.pharmacies.filter(function (p) { return p.status === 'active'; });
    const body =
      '<div class="order-recap" id="coRecap"></div>' +
      '<div class="form-grid">' +
        '<div class="field"><label for="coName">Имя и фамилия</label><input class="input" id="coName" type="text" value="' + PM.esc(prof.name) + '" placeholder="Как к вам обращаться"></div>' +
        '<div class="field"><label for="coPhone">Телефон</label><input class="input" id="coPhone" type="tel" value="' + PM.esc(prof.phone) + '" placeholder="+7 (___) ___-__-__"></div>' +
        '<div class="field full"><label>Способ получения</label>' +
          '<div class="row wrap gap-6">' +
            '<label class="f-check"><input type="radio" name="coDelivery" value="courier" checked> Курьером</label>' +
            '<label class="f-check" style="margin-left:14px"><input type="radio" name="coDelivery" value="pickup"> Самовывоз из аптеки</label>' +
          '</div>' +
        '</div>' +
        '<div class="field full" id="coAddressField"><label for="coAddress">Адрес доставки</label><input class="input" id="coAddress" type="text" value="' + PM.esc(prof.address) + '" placeholder="Город, улица, дом, квартира"></div>' +
        '<div class="field full hidden" id="coPickupField"><label for="coPickup">Аптека самовывоза</label><select class="select" id="coPickup">' +
          points.map(function (p) { return '<option value="' + p.id + '">' + PM.esc(p.name) + ' — ' + PM.esc(p.city) + ', ' + PM.esc(p.address) + '</option>'; }).join('') +
        '</select></div>' +
        '<div class="field"><label for="coPayment">Оплата</label><select class="select" id="coPayment"><option value="card">Картой онлайн</option><option value="cash">Наличными при получении</option></select></div>' +
        '<div class="field"><label for="coComment">Комментарий <span class="muted" style="font-weight:500">(необязательно)</span></label><input class="input" id="coComment" type="text" placeholder="Подъезд, домофон, пожелания"></div>' +
      '</div>' +
      '<div class="small muted">Нажимая «Подтвердить заказ», вы соглашаетесь с правилами продажи лекарственных препаратов. Отпуск рецептурных препаратов — только при наличии рецепта.</div>';

    PM.openModal({
      title: 'Оформление заказа',
      body: body,
      wide: true,
      footer: '<button class="btn btn-outline" type="button" data-modal-close>Назад в корзину</button><button class="btn btn-primary btn-lg" type="button" id="coSubmit">Подтвердить заказ</button>',
      onOpen: function (wrap) {
        const getType = function () { return wrap.querySelector('input[name="coDelivery"]:checked').value; };
        const updateRecap = function () {
          const d = PM.cartDetails(getType());
          wrap.querySelector('#coRecap').innerHTML =
            '<div class="cs-row"><span>Товары (' + d.count + ' шт.)</span><b>' + PM.fmt(d.subtotal) + '</b></div>' +
            (d.discount ? '<div class="cs-row"><span>Скидка' + (d.promo ? ' «' + PM.esc(d.promo.code) + '»' : '') + '</span><b class="minus">−' + PM.fmt(d.discount) + '</b></div>' : '') +
            '<div class="cs-row"><span>' + (getType() === 'pickup' ? 'Самовывоз' : 'Доставка курьером') + '</span><b>' + (d.delivery ? PM.fmt(d.delivery) : 'Бесплатно') + '</b></div>' +
            '<div class="cs-row total" style="padding-top:8px;font-size:17px"><span>К оплате</span><span>' + PM.fmt(d.total) + '</span></div>';
        };
        updateRecap();

        wrap.querySelectorAll('input[name="coDelivery"]').forEach(function (r) {
          r.addEventListener('change', function () {
            const pickup = getType() === 'pickup';
            wrap.querySelector('#coAddressField').classList.toggle('hidden', pickup);
            wrap.querySelector('#coPickupField').classList.toggle('hidden', !pickup);
            updateRecap();
          });
        });

        wrap.querySelector('#coSubmit').addEventListener('click', function () {
          const name = wrap.querySelector('#coName').value.trim();
          const phone = wrap.querySelector('#coPhone').value.trim();
          const type = getType();
          const address = wrap.querySelector('#coAddress').value.trim();
          const pickupSel = wrap.querySelector('#coPickup');
          const comment = wrap.querySelector('#coComment').value.trim();
          if (name.length < 2) { PM.toast('Укажите имя и фамилию', 'error'); return; }
          if (phone.replace(/\D/g, '').length < 10) { PM.toast('Укажите корректный телефон', 'error'); return; }
          if (type === 'courier' && address.length < 6) { PM.toast('Укажите адрес доставки', 'error'); return; }

          const pickupPh = PM.pharmacy(pickupSel.value);
          const order = PM.createOrder({
            customer: name,
            phone: phone,
            deliveryType: type,
            address: type === 'pickup' ? 'Самовывоз: ' + (pickupPh ? pickupPh.name + ', ' + pickupPh.city + ', ' + pickupPh.address : 'аптека') : address,
            pickupPoint: pickupPh ? pickupPh.name + ', ' + pickupPh.city + ', ' + pickupPh.address : '',
            payment: wrap.querySelector('#coPayment').value,
            comment: comment
          });
          if (!order) { PM.toast('Корзина пуста', 'error'); return; }
          lastOrder = order;
          PM.closeModal();
          document.dispatchEvent(new CustomEvent('pm:cart'));
          renderSuccess(order);
          window.scrollTo({ top: 0, behavior: 'smooth' });
          PM.toast('Заказ №' + order.id + ' успешно оформлен');
        });
      }
    });
  }

  function init() { lastOrder = null; renderCart(); }

  document.addEventListener('DOMContentLoaded', init);
  document.addEventListener('pm:fav', function () { if (!lastOrder) renderCart(); });
})();
