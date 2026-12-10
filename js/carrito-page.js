/* ANACO · Página del carrito */
(function () {
  var root = document.getElementById("carrito-root"), first = true;
  function itemsGA(it) { return it.map(function (i) { return ANACO.toItem(i.p, i.qty); }); }
  function draw() {
    var it = Cart.items(), t = Cart.totals();
    if (!it.length) {
      root.innerHTML = '<div class="glass empty"><h3>Tu carrito está vacío</h3><p>Agrega un servicio desde el catálogo para simular una compra.</p><p style="margin-top:1rem"><a class="btn btn-primary" href="index.html#catalogo">Ver servicios</a></p></div>';
      if (first) ANACO.track("view_cart", { currency: "COP", value: 0, items: [] });
      first = false; return;
    }
    root.innerHTML = '<div class="cart-layout"><div class="glass" style="padding:8px 24px">' + it.map(function (i) {
      return '<div class="cart-row" data-id="' + i.p.id + '"><div><strong>' + i.p.nombre + '</strong><br><small class="muted">' + i.p.id + " · " + ANACO.fmt(i.p.precio) + " " + i.p.unidad + '</small></div>' +
        '<div class="qty"><button type="button" data-d="-1" aria-label="Menos">−</button><span>' + i.qty + '</span><button type="button" data-d="1" aria-label="Más">+</button></div>' +
        "<strong>" + ANACO.fmt(i.p.precio * i.qty) + '</strong><button class="link-btn" type="button" data-rm>Quitar</button></div>';
    }).join("") + '</div><aside class="glass summary"><h3>Resumen</h3>' +
      '<div class="coupon"><input class="input" id="cup" placeholder="Cupón" value="' + t.cupon + '" aria-label="Cupón"><button class="btn btn-ghost btn-sm" id="cup-ok" type="button">Aplicar</button></div><p class="msg" id="cup-msg"></p>' +
      '<div class="sum-line"><span>Subtotal</span><span>' + ANACO.fmt(t.subtotal) + "</span></div>" +
      (t.descuento ? '<div class="sum-line save"><span>Cupón ' + t.cupon + " (8 %)</span><span>−" + ANACO.fmt(t.descuento) + "</span></div>" : "") +
      '<div class="sum-line"><span>IVA 19 %</span><span>' + ANACO.fmt(t.iva) + "</span></div>" +
      '<div class="sum-line total"><span>Total</span><span>' + ANACO.fmt(t.total) + "</span></div>" +
      (t.descuento ? '<p class="msg ok">Ahorras ' + ANACO.fmt(t.descuento) + " con tu cupón.</p>" : '<p class="msg muted">Prueba el cupón ANUAL8 para obtener 8 % de descuento.</p>') +
      '<a class="btn btn-primary" id="go" href="checkout.html" style="width:100%;margin-top:1rem">Ir al checkout</a></aside></div>';
    if (first) { ANACO.track("view_cart", { currency: "COP", value: t.subtotal, items: itemsGA(it) }); first = false; }
  }
  root.addEventListener("click", function (e) {
    var row = e.target.closest("[data-id]"), p = row && ANACO.getProducto(row.dataset.id);
    if (e.target.closest("[data-d]")) {
      var d = +e.target.closest("[data-d]").dataset.d, cur = Cart.items().find(function (i) { return i.p.id === p.id; }).qty;
      if (cur + d < 1) return; Cart.setQty(p.id, cur + d); draw();
      ANACO.track(d > 0 ? "add_to_cart" : "remove_from_cart", { currency: "COP", value: p.precio, items: [ANACO.toItem(p, 1)] });
    }
    if (e.target.closest("[data-rm]")) {
      var q = Cart.items().find(function (i) { return i.p.id === p.id; }).qty; Cart.remove(p.id); draw();
      ANACO.track("remove_from_cart", { currency: "COP", value: p.precio * q, items: [ANACO.toItem(p, q)] });
    }
    if (e.target.closest("#cup-ok")) {
      var code = document.getElementById("cup").value, ok = Cart.setCoupon(code);
      if (ok) { draw(); var m = document.getElementById("cup-msg"); m.className = "msg ok"; m.textContent = "Cupón aplicado: 8 % de descuento."; ANACO.track("apply_coupon", { coupon: Cart.CUPON, valid: true }); }
      else { Cart.clearCoupon(); draw(); var m2 = document.getElementById("cup-msg"); m2.className = "msg err"; m2.textContent = "Ese cupón no es válido."; ANACO.track("apply_coupon", { valid: false }); }
    }
  });
  draw();
})();
