/* ANACO · Detalle de servicio (?id=ANA-001 ... ANA-005) */
(function () {
  var root = document.getElementById("producto-root");
  var id = new URLSearchParams(location.search).get("id");
  var p = ANACO.getProducto(id);
  if (!p) {
    root.innerHTML = '<div class="glass empty"><h1>No encontramos ese servicio</h1><p>El identificador "' + String(id || "").replace(/[<>&"]/g, "") + '" no existe. Los válidos van de ANA-001 a ANA-005.</p><p style="margin-top:1rem"><a class="btn btn-primary" href="index.html#catalogo">Volver al catálogo</a></p></div>';
    ANACO.track("view_item_not_found", { item_id: String(id || "").slice(0, 20) });
    return;
  }
  document.title = p.nombre + " · ANACO";
  var li = function (a) { return a.map(function (x) { return "<li>" + x + "</li>"; }).join(""); };
  var otros = ANACO.PRODUCTOS.filter(function (x) { return x.id !== p.id; });
  root.innerHTML =
    '<div class="crumbs"><a href="index.html">Inicio</a> / <a href="index.html#catalogo">Servicios</a> / ' + p.nombre + "</div>" +
    '<span class="tag ' + (p.tipo === "SaaS" ? "green" : "") + '">' + p.categoria + "</span><h1 style=\"margin-top:.6rem\">" + p.nombre + '</h1><p class="muted" style="max-width:720px">' + p.resumen + "</p>" +
    '<div class="detail"><div class="glass panel"><h3>Alcance</h3><ul>' + li(p.alcance) + "</ul><h3>Entregables</h3><ul>" + li(p.entregables) + "</ul><h3>Perfil ideal</h3><p class=\"muted\">" + p.perfil + "</p></div>" +
    '<aside class="glass panel"><div class="price">' + ANACO.fmt(p.precio) + " <small>" + p.unidad + '</small></div><p class="muted" style="font-size:.85rem">Tarifa propuesta del proyecto empresarial, antes de IVA (simulación académica). Los plazos inician al recibir datos completos y validados.</p>' +
    '<div class="spec"><div><small>Plazo</small>' + p.plazo + "</div><div><small>Modalidad</small>" + p.modalidad + "</div></div>" +
    '<div style="display:flex;align-items:center;gap:.8rem;margin-bottom:1rem"><span class="muted">Cantidad</span><div class="qty"><button type="button" id="menos" aria-label="Menos">−</button><span id="q">1</span><button type="button" id="mas" aria-label="Más">+</button></div></div>' +
    '<button class="btn btn-primary" id="add" type="button" style="width:100%">Agregar al carrito</button>' +
    '<a class="btn btn-ghost" href="carrito.html" style="width:100%;margin-top:.6rem">Ir al carrito</a></aside></div>' +
    '<h3 style="margin:36px 0 14px">Otros servicios</h3><div class="grid-prod">' + otros.slice(0, 3).map(function (o) {
      return '<a class="glass card-prod" data-rel="' + o.id + '" href="producto.html?id=' + o.id + '" style="color:var(--text);text-decoration:none"><div class="tilt-in"><span class="glyph">' + o.glyph + "</span><h3>" + o.nombre + '</h3><p>' + o.resumen + '</p><div class="price">' + ANACO.fmt(o.precio) + " <small>" + o.unidad + "</small></div></div></a>";
    }).join("") + "</div>";

  ANACO.track("view_item", { currency: "COP", value: p.precio, items: [ANACO.toItem(p, 1)] });
  var q = 1, qe = document.getElementById("q");
  document.getElementById("mas").onclick = function () { q = Math.min(99, q + 1); qe.textContent = q; };
  document.getElementById("menos").onclick = function () { q = Math.max(1, q - 1); qe.textContent = q; };
  document.getElementById("add").onclick = function () {
    Cart.add(p.id, q); ANACO.toast("Agregado: " + p.nombre + " × " + q);
    ANACO.track("add_to_cart", { currency: "COP", value: p.precio * q, items: [ANACO.toItem(p, q)] });
  };
  root.querySelectorAll("[data-rel]").forEach(function (a) {
    a.addEventListener("click", function () {
      var o = ANACO.getProducto(a.dataset.rel);
      ANACO.track("select_item", { item_list_name: "Otros servicios", items: [ANACO.toItem(o, 1, { item_list_name: "Otros servicios" })] });
    });
  });
})();
