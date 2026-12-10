/* ANACO · Confirmación. El evento purchase se dispara UNA sola vez por pedido. */
(function () {
  var root = document.getElementById("gracias-root"), pedido = null;
  try { pedido = JSON.parse(localStorage.getItem("anaco_pedido")); } catch (e) {}
  if (!pedido || !pedido.items) {
    root.innerHTML = '<div class="glass empty"><h1>No hay un pedido para mostrar</h1><p>Completa una compra simulada para ver aquí tu confirmación.</p><p style="margin-top:1rem"><a class="btn btn-primary" href="index.html#catalogo">Ver servicios</a></p></div>';
    return;
  }
  var t = pedido.totales, it = pedido.items.map(function (r) { return { p: ANACO.getProducto(r.id), qty: r.qty }; }).filter(function (i) { return i.p; });
  var metodos = { tarjeta_simulada: "Tarjeta (simulada)", pse_simulado: "PSE (simulado)", transferencia_simulada: "Transferencia (simulada)" };
  root.innerHTML = '<div class="ok-mark" aria-hidden="true">✓</div><h1>¡Gracias! Tu pedido de prueba académica quedó confirmado</h1><p class="muted">No se procesó ningún cobro real. Este es un comprobante ilustrativo de demostración del laboratorio.</p>' +
    '<div class="glass invoice"><div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:1rem"><div><strong>ANACO S.A.S. (propuesta del proyecto empresarial)</strong><br><small class="muted">Comprobante de simulación académica · Pedido ' + pedido.id + '</small></div><div><small class="muted">Fecha: ' + new Date(pedido.fecha).toLocaleString("es-CO") + "<br>Pago: " + (metodos[pedido.metodo] || "Simulado") + "</small></div></div>" +
    '<table><thead><tr><th>Servicio</th><th class="n">Cant.</th><th class="n">Valor</th></tr></thead><tbody>' + it.map(function (i) {
      return "<tr><td>" + i.p.nombre + '</td><td class="n">' + i.qty + '</td><td class="n">' + ANACO.fmt(i.p.precio * i.qty) + "</td></tr>";
    }).join("") + "</tbody></table>" +
    '<div class="sum-line"><span>Subtotal</span><span>' + ANACO.fmt(t.subtotal) + "</span></div>" +
    (t.descuento ? '<div class="sum-line save"><span>Cupón ' + t.cupon + " (8 %)</span><span>−" + ANACO.fmt(t.descuento) + "</span></div>" : "") +
    '<div class="sum-line"><span>IVA 19 %</span><span>' + ANACO.fmt(t.iva) + '</span></div><div class="sum-line total"><span>Total</span><span>' + ANACO.fmt(t.total) + "</span></div></div>" +
    '<div class="no-print" style="display:flex;gap:.7rem;flex-wrap:wrap;margin-top:1.4rem"><button class="btn btn-ghost" type="button" onclick="window.print()">Imprimir comprobante</button><a class="btn btn-primary" href="index.html">Volver al inicio</a></div>';

  if (!pedido.enviado) {
    ANACO.track("purchase", Object.assign({
      transaction_id: pedido.id, currency: "COP", value: t.total, tax: t.iva,
      items: it.map(function (i) { return ANACO.toItem(i.p, i.qty); })
    }, t.cupon ? { coupon: t.cupon } : {}));
    pedido.enviado = true;
    try { localStorage.setItem("anaco_pedido", JSON.stringify(pedido)); } catch (e) {}
  }
})();
