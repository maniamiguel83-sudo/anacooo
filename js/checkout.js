/* ANACO · Checkout en 2 pasos. Los datos del formulario NUNCA se guardan ni se envían a GA4. */
(function () {
  var it = Cart.items();
  if (!it.length) { location.replace("carrito.html"); return; }
  var t = Cart.totals(), ga = it.map(function (i) { return ANACO.toItem(i.p, i.qty); });
  var coupon = t.cupon ? { coupon: t.cupon } : {};
  document.getElementById("resumen").innerHTML = "<h3>Tu pedido</h3>" + it.map(function (i) {
    return '<div class="sum-line"><span>' + i.p.nombre + " × " + i.qty + "</span><span>" + ANACO.fmt(i.p.precio * i.qty) + "</span></div>";
  }).join("") + '<div class="sum-line"><span>Subtotal</span><span>' + ANACO.fmt(t.subtotal) + "</span></div>" +
    (t.descuento ? '<div class="sum-line save"><span>Cupón ' + t.cupon + '</span><span>−' + ANACO.fmt(t.descuento) + "</span></div>" : "") +
    '<div class="sum-line"><span>IVA 19 %</span><span>' + ANACO.fmt(t.iva) + '</span></div><div class="sum-line total"><span>Total</span><span>' + ANACO.fmt(t.total) + "</span></div>";
  ANACO.track("begin_checkout", Object.assign({ currency: "COP", value: t.total, items: ga }, coupon));

  var p1 = document.getElementById("paso1"), p2 = document.getElementById("paso2");
  function step(n) {
    p1.style.display = n === 1 ? "block" : "none"; p2.style.display = n === 2 ? "block" : "none";
    document.querySelectorAll("#stepper [data-s]").forEach(function (d) { var s = +d.dataset.s; d.className = s === n ? "on" : (s < n ? "done" : ""); });
  }
  p1.addEventListener("submit", function (e) {
    e.preventDefault();
    var ok = ["k-nombre", "k-nit", "k-correo", "k-ciudad"].every(function (i) { return document.getElementById(i).value.trim(); });
    document.getElementById("e1").hidden = ok; if (!ok) return;
    step(2);
    ANACO.track("add_shipping_info", Object.assign({ currency: "COP", value: t.total, shipping_tier: "Entrega digital", items: ga }, coupon));
  });
  document.getElementById("atras").onclick = function () { step(1); };
  p2.addEventListener("submit", function (e) {
    e.preventDefault();
    var metodo = p2.querySelector("input[name=metodo]:checked").value;
    ANACO.track("add_payment_info", Object.assign({ currency: "COP", value: t.total, payment_type: metodo, items: ga }, coupon));
    var pedido = {
      id: "ANACO-" + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 4).toUpperCase(),
      fecha: new Date().toISOString(), metodo: metodo, totales: t, enviado: false,
      items: it.map(function (i) { return { id: i.p.id, qty: i.qty }; })
    };
    try { localStorage.setItem("anaco_pedido", JSON.stringify(pedido)); } catch (err) {}
    Cart.clear();
    setTimeout(function () { location.href = "gracias.html"; }, 150);
  });
})();
