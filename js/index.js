/* ANACO · Lógica de la portada: demo, catálogo, blog analítico, pestañas ejecutivas, contacto */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var nf = function (n, d) { return Number(n).toLocaleString("es-CO", { maximumFractionDigits: d || 0 }); };

  /* ============ 1. DEMO INTERACTIVA ============ */
  (function demo() {
    var root = $("#demo-root"); if (!root) return;
    var MAPE = 0.038, HN = 12, FN = 6;
    var MESES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
    var P = {
      cafe: { label: "0901 · Café sin tostar → EE. UU.", dem: { b: 1900, tr: 0.006, a: 0.1, ph: 1.2 }, fob: { b: 4800, tr: 0.003, a: 0.04, ph: 0.4 } },
      cacao: { label: "1801 · Cacao en grano → Países Bajos", dem: { b: 620, tr: 0.012, a: 0.14, ph: 2.1 }, fob: { b: 8200, tr: 0.004, a: 0.06, ph: 1.1 } },
      aguacate: { label: "0804 · Aguacate Hass → España", dem: { b: 1350, tr: 0.01, a: 0.18, ph: 0.2 }, fob: { b: 2300, tr: 0.002, a: 0.07, ph: 2.6 } }
    };
    var st = { p: "cafe", view: "dem", costo: 0, vol: 40 };
    var elP = $("#demo-partidas"), elC = $("#demo-chart"), elK = $("#demo-kpis");
    var sc = $("#sim-costo"), sv = $("#sim-vol");
    Object.keys(P).forEach(function (k, i) {
      var b = document.createElement("button"); b.type = "button"; b.className = "chip" + (i ? "" : " is-active");
      b.dataset.p = k; b.textContent = P[k].label; elP.appendChild(b);
    });
    function series(c) {
      var o = [], i; for (i = 0; i < HN + FN; i++) {
        var noise = i < HN ? Math.sin(i * 12.9898 + c.ph) * 0.012 : 0;
        o.push(c.b * (1 + c.tr * i) * (1 + c.a * Math.sin(2 * Math.PI * i / 12 + c.ph) + noise));
      } return o;
    }
    function avgFob() { var s = series(P[st.p].fob).slice(HN); return s.reduce(function (a, b) { return a + b; }, 0) / s.length; }
    function setSliders() {
      var b = P[st.p].fob.b; sc.min = Math.round(b * 0.5); sc.max = Math.round(b * 1.15);
      sc.step = 10; st.costo = Math.round(avgFob() * 0.78 / 10) * 10; sc.value = st.costo;
    }
    function path(arr, x, y) { return arr.map(function (v, i) { return (i ? "L" : "M") + x(v[0]).toFixed(1) + " " + y(v[1]).toFixed(1); }).join(" "); }
    function lineChart(anim) {
      var W = 640, Hh = 300, m = { l: 58, r: 14, t: 14, b: 30 }, key = st.view === "dem" ? "dem" : "fob";
      var s = series(P[st.p][key]), fc = s.slice(HN - 1);
      var up = fc.map(function (v, j) { return v * (1 + MAPE * j / FN); }), lo = fc.map(function (v, j) { return v * (1 - MAPE * j / FN); });
      var vals = s.concat(up, lo); if (st.view === "fob") vals.push(st.costo);
      var mn = Math.min.apply(null, vals), mx = Math.max.apply(null, vals), pad = (mx - mn) * 0.12 || 1; mn -= pad; mx += pad;
      var x = function (i) { return m.l + (W - m.l - m.r) * i / (HN + FN - 1); };
      var y = function (v) { return m.t + (Hh - m.t - m.b) * (1 - (v - mn) / (mx - mn)); };
      var o = '<svg viewBox="0 0 ' + W + " " + Hh + '" role="img" aria-label="Gráfica de ' + (key === "dem" ? "demanda" : "precio FOB") + ' con cono de incertidumbre MAPE ±3,8 %">';
      var g; for (g = 0; g <= 4; g++) {
        var gv = mn + (mx - mn) * g / 4, gy = y(gv);
        o += '<line x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + gy + '" y2="' + gy + '" stroke="rgba(148,168,190,.18)"/><text x="' + (m.l - 8) + '" y="' + (gy + 4) + '" fill="#94A8BE" font-size="11" text-anchor="end">' + nf(gv) + "</text>";
      }
      var i; for (i = 0; i < HN + FN; i += 3) o += '<text x="' + x(i) + '" y="' + (Hh - 8) + '" fill="#94A8BE" font-size="11" text-anchor="middle">' + MESES[i % 12] + "</text>";
      var cone = fc.map(function (v, j) { return [HN - 1 + j, up[j]]; }), back = fc.map(function (v, j) { return [HN - 1 + j, lo[j]]; }).reverse();
      var poly = cone.concat(back).map(function (p) { return x(p[0]).toFixed(1) + "," + y(p[1]).toFixed(1); }).join(" ");
      o += '<polygon class="fade" points="' + poly + '" fill="rgba(0,140,158,.30)" stroke="rgba(53,211,230,.58)" stroke-width="1"/>';
      o += '<line x1="' + x(HN - 1) + '" x2="' + x(HN - 1) + '" y1="' + m.t + '" y2="' + (Hh - m.b) + '" stroke="#94A8BE" stroke-dasharray="3 4"/><text x="' + (x(HN - 1) + 6) + '" y="' + (m.t + 12) + '" fill="#94A8BE" font-size="11">Hoy</text>';
      o += '<path class="draw" pathLength="1" d="' + path(s.slice(0, HN).map(function (v, i) { return [i, v]; }), x, y) + '" fill="none" stroke="#F4F8FB" stroke-width="2.4"/>';
      o += '<path class="fade" d="' + path(fc.map(function (v, j) { return [HN - 1 + j, v]; }), x, y) + '" fill="none" stroke="#2DE29A" stroke-width="2.6" stroke-dasharray="6 5"/>';
      if (st.view === "fob") {
        o += '<line x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + y(st.costo) + '" y2="' + y(st.costo) + '" stroke="#F5B942" stroke-width="1.6" stroke-dasharray="2 4"/><text x="' + (m.l + 6) + '" y="' + (y(st.costo) - 6) + '" fill="#F5B942" font-size="11">Tu costo FOB: ' + nf(st.costo) + " USD/t</text>";
      }
      o += '<text x="' + (W - m.r - 4) + '" y="' + (m.t + 12) + '" fill="#35D3E6" font-size="12" text-anchor="end">Cono de incertidumbre · MAPE ±3,8 %</text>';
      o += '<text x="' + (m.l) + '" y="' + (m.t + 12) + '" fill="#94A8BE" font-size="11">' + (key === "dem" ? "Demanda (t/mes)" : "Precio FOB (USD/t)") + " · Datos ilustrativos de demostración</text></svg>";
      return o;
    }
    function scen() {
      var pr = avgFob(), f = [0.92, 1, 1.08], lb = ["Pesimista (−8 %)", "Base", "Optimista (+8 %)"];
      return f.map(function (k, i) { var pp = pr * k; return { l: lb[i], m: (pp - st.costo) / pp * 100 }; });
    }
    function barChart() {
      var W = 640, Hh = 300, m = { t: 30, b: 44, l: 20, r: 20 }, d = scen();
      var mn = Math.min(0, Math.min.apply(null, d.map(function (e) { return e.m; })) - 2), mx = Math.max(5, Math.max.apply(null, d.map(function (e) { return e.m; })) + 4);
      var y = function (v) { return m.t + (Hh - m.t - m.b) * (1 - (v - mn) / (mx - mn)); };
      var o = '<svg viewBox="0 0 ' + W + " " + Hh + '" role="img" aria-label="Margen bruto por escenario"><line x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + y(0) + '" y2="' + y(0) + '" stroke="#94A8BE"/>';
      d.forEach(function (e, i) {
        var bw = 110, bx = 70 + i * 190, y0 = y(0), y1 = y(e.m), top = Math.min(y0, y1), h = Math.abs(y1 - y0);
        var col = e.m >= 0 ? (i === 1 ? "#008C9E" : "#00A86B") : "#FF7A7A";
        o += '<rect class="grow" x="' + bx + '" y="' + top + '" width="' + bw + '" height="' + Math.max(h, 1) + '" rx="8" fill="' + col + '" style="transform-origin:' + (e.m >= 0 ? "bottom" : "top") + '"/>';
        o += '<text x="' + (bx + bw / 2) + '" y="' + (e.m >= 0 ? top - 8 : top + h + 16) + '" fill="#F4F8FB" font-size="14" font-weight="700" text-anchor="middle">' + nf(e.m, 1) + " %</text>";
        o += '<text x="' + (bx + bw / 2) + '" y="' + (Hh - 16) + '" fill="#94A8BE" font-size="12" text-anchor="middle">' + e.l + "</text>";
      });
      return o + '<text x="' + m.l + '" y="16" fill="#94A8BE" font-size="11">Margen bruto % sobre precio proyectado · Datos ilustrativos de demostración</text></svg>';
    }
    function kpis() {
      var pr = avgFob(), ing = pr * st.vol, mar = ing - st.costo * st.vol, pct = pr ? mar / ing * 100 : 0;
      elK.innerHTML =
        '<div class="kpi"><small>Precio FOB proyectado</small><strong>' + nf(pr) + ' USD/t</strong></div>' +
        '<div class="kpi"><small>Ingreso estimado (±3,8 %)</small><strong>' + nf(ing) + '</strong><small>USD ' + nf(ing * (1 - MAPE)) + " – " + nf(ing * (1 + MAPE)) + "</small></div>" +
        '<div class="kpi ' + (mar >= 0 ? "good" : "bad") + '"><small>Margen bruto</small><strong>' + nf(mar) + ' USD</strong></div>' +
        '<div class="kpi ' + (pct >= 0 ? "good" : "bad") + '"><small>Margen %</small><strong>' + nf(pct, 1) + " %</strong></div>";
    }
    function render(anim) {
      elC.classList.toggle("no-anim", !anim);
      elC.innerHTML = st.view === "mar" ? barChart() : lineChart();
      kpis();
      $("#sim-costo-v").textContent = nf(st.costo); $("#sim-vol-v").textContent = nf(st.vol);
    }
    var tm;
    function simEvent() { clearTimeout(tm); tm = setTimeout(function () { ANACO.track("demo_simulate", { partida: st.p, costo_fob_usd_t: st.costo, volumen_t: st.vol, vista: st.view }); }, 700); }
    elP.addEventListener("click", function (e) {
      var b = e.target.closest("[data-p]"); if (!b) return;
      st.p = b.dataset.p; [].forEach.call(elP.children, function (c) { c.classList.toggle("is-active", c === b); });
      setSliders(); render(true); ANACO.track("demo_select_partida", { partida: st.p, partida_label: P[st.p].label });
    });
    $("#demo-vistas").addEventListener("click", function (e) {
      var b = e.target.closest("[data-view]"); if (!b) return;
      st.view = b.dataset.view; [].forEach.call(b.parentNode.children, function (c) { c.classList.toggle("is-active", c === b); });
      render(true); ANACO.track("demo_change_view", { vista: st.view, partida: st.p });
    });
    sc.addEventListener("input", function () { st.costo = +sc.value; render(false); simEvent(); });
    sv.addEventListener("input", function () { st.vol = +sv.value; render(false); simEvent(); });
    setSliders(); render(true);
  })();

  /* ============ 2. CATÁLOGO ============ */
  (function catalogo() {
    var grid = $("#catalogo-grid"); if (!grid) return;
    var f = { tipo: "Todos", sector: "Todos los sectores" }, LIST = "Catálogo ANACO";
    function render(track) {
      var list = ANACO.PRODUCTOS.filter(function (p) {
        return (f.tipo === "Todos" || p.tipo === f.tipo) && (f.sector === "Todos los sectores" || p.sectores.indexOf(f.sector) > -1);
      });
      grid.innerHTML = list.length ? list.map(function (p) {
        return '<article class="glass card-prod tilt" data-id="' + p.id + '"><div class="tilt-in"><span class="glyph" aria-hidden="true">' + p.glyph + '</span>' +
          '<div><span class="tag ' + (p.tipo === "SaaS" ? "green" : "") + '">' + (p.tipo === "SaaS" ? "Plataforma SaaS" : "Servicio profesional") + "</span></div><h3>" + p.nombre + "</h3><p>" + p.resumen + "</p>" +
          '<div class="chips-mini">' + p.sectores.map(function (s) { return '<span class="tag">' + s + "</span>"; }).join("") + "</div>" +
          '<div class="price">' + ANACO.fmt(p.precio) + " <small>" + p.unidad + '</small></div><div class="card-actions"><a class="btn btn-ghost btn-sm" data-sel href="producto.html?id=' + p.id + '">Ver detalle</a><button class="btn btn-primary btn-sm" data-add type="button">Agregar</button></div></div></article>';
      }).join("") : '<div class="glass empty" style="grid-column:1/-1">No hay servicios para ese filtro. Prueba con otro sector.</div>';
      if (window.ANACO_3D && window.ANACO_3D.refreshTilt) window.ANACO_3D.refreshTilt(grid);
      if (track && list.length) ANACO.track("view_item_list", { item_list_id: "catalogo_anaco", item_list_name: LIST, items: list.map(function (p, i) { return ANACO.toItem(p, 1, { index: i, item_list_name: LIST }); }) });
    }
    grid.addEventListener("click", function (e) {
      var card = e.target.closest("[data-id]"); if (!card) return;
      var p = ANACO.getProducto(card.dataset.id), idx = ANACO.PRODUCTOS.indexOf(p);
      if (e.target.closest("[data-sel]")) ANACO.track("select_item", { item_list_name: LIST, items: [ANACO.toItem(p, 1, { index: idx, item_list_name: LIST })] });
      if (e.target.closest("[data-add]")) {
        Cart.add(p.id, 1); ANACO.toast("Agregado: " + p.nombre);
        ANACO.track("add_to_cart", { currency: "COP", value: p.precio, items: [ANACO.toItem(p, 1, { item_list_name: LIST })] });
      }
    });
    $("#f-tipo").addEventListener("click", function (e) {
      var b = e.target.closest("[data-tipo]"); if (!b) return; f.tipo = b.dataset.tipo;
      [].forEach.call(b.parentNode.children, function (c) { c.classList.toggle("is-active", c === b); });
      render(true); ANACO.track("filter_catalog", { filtro: "tipo", valor: f.tipo });
    });
    $("#f-sector").addEventListener("change", function (e) { f.sector = e.target.value; render(true); ANACO.track("filter_catalog", { filtro: "sector", valor: f.sector }); });
    render(true);
    var sel = $("#c-servicio");
    sel.innerHTML = '<option value="">Selecciona un servicio</option>' + ANACO.PRODUCTOS.map(function (p) { return '<option value="' + p.id + '">' + p.nombre + "</option>"; }).join("");
  })();

  /* ============ 3. BLOG ANALÍTICO Y LECTOR EN MODAL ============ */
  (function blog() {
    var grid = $("#blog-grid"), modal = $("#blog-modal");
    if (!grid || !modal) return;
    var ARTICLES = {
      "ART-01": {
        id: "ART-01",
        tag: "Rigor Estadístico",
        tagClass: "tag",
        time: "4 min de lectura",
        title: "Cómo interpretar el margen de error (MAPE/WAPE) y el cono de incertidumbre en exportaciones",
        html:
          "<p>En comercio exterior ningún modelo serio puede prometer un número exacto a seis meses vista. Factores climáticos, logística portuaria y variaciones arancelarias generan volatilidad real. Por eso ANACO no vende certezas absolutas: entrega proyecciones acompañadas de su historial de error medido con validación temporal retrospectiva.</p>" +
          "<h4>1. Qué significan MAPE y WAPE en la práctica</h4>" +
          "<ul><li><strong>MAPE (Error Porcentual Absoluto Medio):</strong> muestra, en promedio, cuánto se desvió el modelo en pruebas pasadas frente a datos reales observados (por ejemplo, ±3,8 % en el ejercicio del sandbox).</li>" +
          "<li><strong>WAPE (Error Porcentual Absoluto Ponderado):</strong> pondera el error por volumen exportado, evitando que meses de despacho muy bajo distorsionen la lectura. En su hoja de ruta técnica, ANACO valida mejoras de al menos 10 % en WAPE frente a modelos base de referencia.</li></ul>" +
          "<h4>2. Cómo leer el cono de incertidumbre antes de cerrar un negocio</h4>" +
          "<ul><li><strong>Horizonte cercano (meses 1–2):</strong> la banda es más estrecha porque el modelo recoge la inercia reciente de embarques y precios FOB.</li>" +
          "<li><strong>Horizonte extendido (meses 4–6):</strong> el cono se ensancha de forma natural; negocia cláusulas de ajuste o coberturas considerando el límite inferior de la banda, no únicamente la línea central.</li></ul>" +
          '<div class="blog-takeaway"><strong>Regla práctica ANACO:</strong> evalúa si tu operación sigue siendo rentable en el borde inferior del cono antes de comprometer volumen o precio fijo con un comprador internacional.</div>'
      },
      "ART-02": {
        id: "ART-02",
        tag: "Rentabilidad Pyme",
        tagClass: "tag green",
        time: "5 min de lectura",
        title: "Exportaciones agregadas de Colombia vs. ventas y márgenes reales de tu pyme",
        html:
          "<p>Uno de los errores más frecuentes al analizar mercados externos es asumir que, si las exportaciones nacionales de una partida arancelaria crecen, cualquier empresa del sector aumentará automáticamente sus utilidades. La realidad operativa exige separar las capas de análisis.</p>" +
          "<h4>1. Separación analítica en tres niveles</h4>" +
          "<ul><li><strong>Exportaciones históricas de Colombia (DIAN / DANE):</strong> reflejan la oferta agregada del país, estacionalidad nacional y comportamiento de grandes y pequeños jugadores.</li>" +
          "<li><strong>Importaciones del mercado destino (TradeMap / UN Comtrade):</strong> muestran la demanda total del país comprador, precios internacionales de referencia y competencia frente a otros orígenes.</li>" +
          "<li><strong>Ventas y costos propios de tu empresa:</strong> responden a tu estructura real de materia prima, empaque, flete interno, puerto y tasa de cambio.</li></ul>" +
          "<h4>2. El cruce que protege el margen</h4>" +
          "<p>Incluso en mercados con demanda creciente, si tu costo FOB por tonelada sube más rápido que el precio FOB internacional proyectado, el margen bruto se comprime. Al cruzar la proyección de precios con tus costos propios en escenarios (−8 %, base y +8 %), identificas a tiempo qué referencias priorizar.</p>" +
          '<div class="blog-takeaway"><strong>Regla práctica ANACO:</strong> nunca apruebes un despacho solo con cifras macro país; valida siempre tu costo FOB unitario contra el escenario pesimista (−8 %) en el simulador.</div>'
      },
      "ART-03": {
        id: "ART-03",
        tag: "Calidad de Datos",
        tagClass: "tag",
        time: "4 min de lectura",
        title: "Checklist de calidad de datos antes de proyectar nuevos destinos",
        html:
          "<p>Un modelo predictivo es tan confiable como los registros históricos con los que se entrena. Antes de proyectar demanda o evaluar tres mercados destino para cacao, frutas frescas o procesadas, flores, confecciones o manufacturas seleccionadas, verifica esta lista de control:</p>" +
          "<h4>Lista de verificación previa (6 puntos)</h4>" +
          "<ul><li><strong>1. Fuente oficial con fecha de corte:</strong> confirma si cada serie proviene de DIAN, DANE, TradeMap o UN Comtrade y registra su última fecha de actualización.</li>" +
          "<li><strong>2. Partida arancelaria exacta:</strong> valida el código armonizado (6 a 10 dígitos) para no mezclar producto fresco con procesado o subproductos.</li>" +
          "<li><strong>3. Consistencia de unidades:</strong> unifica kilogramos netos vs. toneladas métricas y valores FOB en USD antes de calcular precios implícitos (USD/t).</li>" +
          "<li><strong>4. Continuidad temporal sin vacíos ocultos:</strong> distingue entre un mes con cero despachos reales y un mes faltante por rezago en el reporte aduanero.</li>" +
          "<li><strong>5. Separación de devoluciones y muestras:</strong> excluye envíos sin valor comercial que distorsionan el precio promedio unitario.</li>" +
          "<li><strong>6. Validación humana antes de decidir:</strong> recuerda que los plazos de entrega de ANACO inician cuando los datos están completos y validados junto con un analista.</li></ul>" +
          '<div class="blog-takeaway"><strong>Regla práctica ANACO:</strong> dedicar 30 minutos a depurar unidades y partidas arancelarias evita errores de cálculo de dos dígitos en tus proyecciones de margen.</div>'
      }
    };
    var mTag = $("#blog-modal-tag"), mTime = $("#blog-modal-time"), mTitle = $("#blog-modal-title"), mBody = $("#blog-modal-body");
    var lastOpener = null;

    function openArticle(id, opener) {
      var art = ARTICLES[id]; if (!art) return;
      lastOpener = opener || null;
      mTag.className = art.tagClass; mTag.textContent = art.tag;
      mTime.textContent = art.time;
      mTitle.textContent = art.title;
      mBody.innerHTML = art.html;
      modal.hidden = false;
      document.body.style.overflow = "hidden";
      $("#blog-modal-close").focus();
      ANACO.track("select_content", { content_type: "blog_article", content_id: art.id });
    }
    function closeModal() {
      if (modal.hidden) return;
      modal.hidden = true;
      document.body.style.overflow = "";
      if (lastOpener && typeof lastOpener.focus === "function") lastOpener.focus();
    }

    grid.querySelectorAll("[data-read]").forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        openArticle(btn.dataset.read, btn);
      });
    });
    grid.querySelectorAll(".blog-card[data-article]").forEach(function (card) {
      card.addEventListener("click", function (e) {
        if (window.getSelection && String(window.getSelection())) return;
        var opener = card.querySelector("[data-read]") || card;
        openArticle(card.dataset.article, opener);
      });
    });
    $("#blog-modal-close").addEventListener("click", closeModal);
    $("#blog-modal-done").addEventListener("click", closeModal);
    $("#blog-modal-demo").addEventListener("click", closeModal);
    modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !modal.hidden) closeModal(); });
  })();

  /* ============ 4. CONTACTO SIMULADO (sin guardar ni enviar datos personales) ============ */
  (function contacto() {
    var f = $("#form-contacto"); if (!f) return;
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var ids = ["c-nombre", "c-canal", "c-servicio", "c-mensaje"], ok = ids.every(function (i) { return $("#" + i).value.trim(); });
      $("#c-error").hidden = ok; if (!ok) return;
      var pid = $("#c-servicio").value, p = ANACO.getProducto(pid);
      var ref = "SIM-" + Math.random().toString(36).slice(2, 8).toUpperCase();
      var r = $("#c-receipt"); r.hidden = false;
      r.innerHTML = "<strong>Solicitud simulada registrada solo en pantalla</strong><br>Referencia: " + ref + "<br>Servicio de interés: " + (p ? p.nombre : "—") + "<br>Fecha: " + new Date().toLocaleString("es-CO") + '<br><small class="muted">No se guardó ni se envió ningún dato. Es un comprobante visual del laboratorio.</small>';
      ANACO.track("generate_lead", { lead_source: "formulario_contacto_academico", servicio_interes: pid, simulado: true });
      f.reset();
    });
  })();

  /* ============ 5. PESTAÑAS EJECUTIVAS DEL PROYECTO ============ */
  (function execTabs() {
    var tabs = $("#exec-tabs"); if (!tabs) return;
    tabs.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-tab]"); if (!btn) return;
      var targetId = "tab-" + btn.dataset.tab;
      tabs.querySelectorAll("[data-tab]").forEach(function (b) {
        var on = b === btn;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-selected", on ? "true" : "false");
      });
      document.querySelectorAll(".exec-panel").forEach(function (p) {
        p.hidden = p.id !== targetId;
      });
      ANACO.track("select_content", { content_type: "proyecto_tab", content_id: btn.dataset.tab });
    });
  })();

  /* ============ 6. VISTA DE SECCIONES (una vez por sección) ============ */
  (function secciones() {
    if (!("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { io.unobserve(e.target); ANACO.track("view_section", { section_id: e.target.dataset.section }); }
      });
    }, { threshold: 0.35 });
    document.querySelectorAll("[data-section]").forEach(function (s) { io.observe(s); });
    document.querySelectorAll("[data-cta]").forEach(function (a) { a.addEventListener("click", function () { ANACO.track("select_content", { content_type: "cta", content_id: a.dataset.cta }); }); });
  })();
})();
