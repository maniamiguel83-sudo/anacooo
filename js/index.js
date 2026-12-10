/* ANACO · Lógica de la portada: demo, catálogo, vlogs, contacto */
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

  /* ============ 3. REPRODUCTOR DE CÁPSULAS ============ */
  (function vlogs() {
    var cv = $("#vlog-canvas"); if (!cv) return;
    var ctx = cv.getContext("2d"), W = cv.width, H = cv.height;
    var EPS = [
      { id: "VLG-01", t: "Cómo interpretar el margen de error y el cono de incertidumbre", d: 150,
        r: "Qué significa un MAPE de 3,8 % y por qué la banda de una proyección se ensancha con el horizonte.",
        g: [[0, "Una proyección no es una promesa: es la mejor estimación con un rango."], [25, "Primero miramos lo que ya pasó: la línea blanca son datos observados."], [55, "Desde hoy, la línea verde es la proyección del modelo."], [85, "El cono muestra el rango probable. Cuanto más lejos, más ancho."], [115, "MAPE ±3,8 % quiere decir que, en pruebas pasadas, el error promedio fue de ese tamaño."], [138, "Decide con el rango, no solo con el punto central."]] },
      { id: "VLG-02", t: "Exportaciones del país vs. ventas y costos de tu empresa", d: 130,
        r: "Por qué una tendencia nacional no equivale al resultado de tu empresa y cómo cruzar ambas lecturas.",
        g: [[0, "Que el país exporte más no significa que tu empresa venda más."], [28, "Las barras de la izquierda son las exportaciones nacionales de la partida."], [58, "Las de la derecha son tus ventas y tus costos."], [90, "Si el costo sube más que el precio, el margen se estrecha aunque el mercado crezca."], [115, "Compara siempre tendencia nacional, tu venta y tu costo."]] },
      { id: "VLG-03", t: "Checklist de datos antes de proyectar mercados", d: 110,
        r: "Seis verificaciones rápidas para confiar en los datos antes de usarlos en un modelo.",
        g: [[0, "Antes de proyectar, revisa seis cosas."], [18, "Uno: la fuente es oficial y tiene fecha de publicación."], [36, "Dos: la partida arancelaria es la correcta."], [54, "Tres: las unidades son consistentes."], [72, "Cuatro: no hay meses faltantes."], [90, "Cinco y seis: cruzaste dos fuentes y alguien más revisó el resultado."]] }
    ];
    var cur = 0, t = 0, playing = false, last = 0, done = false;
    var elEps = $("#vlog-eps"), elPlay = $("#vlog-play"), elSeek = $("#vlog-seek"), elTime = $("#vlog-time"), elRes = $("#vlog-resumen"), elScr = $("#vlog-script");
    var mmss = function (s) { s = Math.floor(s); return Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2); };
    elEps.innerHTML = EPS.map(function (e, i) { return '<button type="button" class="ep' + (i ? "" : " is-active") + '" data-i="' + i + '"><strong>' + e.t + "</strong><small>" + e.id + " · " + mmss(e.d) + "</small></button>"; }).join("");
    function info() {
      var e = EPS[cur]; elRes.textContent = e.r;
      elScr.innerHTML = e.g.map(function (l, i) { return '<p data-k="' + i + '"><b>' + mmss(l[0]) + "</b> · " + l[1] + "</p>"; }).join("");
      elSeek.max = e.d;
    }
    function line() { var e = EPS[cur], k = 0; e.g.forEach(function (l, i) { if (t >= l[0]) k = i; }); return k; }
    function wrap(text, mw) {
      var w = text.split(" "), ls = [], c = ""; w.forEach(function (x) { var tt = c ? c + " " + x : x; if (ctx.measureText(tt).width > mw && c) { ls.push(c); c = x; } else c = tt; }); ls.push(c); return ls;
    }
    function scene0(p) {
      var L = 70, R = W - 50, T = 90, B = H - 150, n = 24, i;
      var f = function (i) { return 0.5 + 0.16 * Math.sin(i / 3.2) + 0.012 * i; };
      var X = function (i) { return L + (R - L) * i / (n - 1); }, Y = function (v) { return B - (B - T) * (v - 0.2) / 0.9; };
      var kh = Math.min(1, p / 0.3) * 13, kf = Math.max(0, Math.min(1, (p - 0.3) / 0.5));
      ctx.strokeStyle = "#F4F8FB"; ctx.lineWidth = 3; ctx.beginPath();
      for (i = 0; i <= Math.min(12, kh); i++) { i ? ctx.lineTo(X(i), Y(f(i))) : ctx.moveTo(X(i), Y(f(i))); } ctx.stroke();
      if (kf > 0) {
        var steps = Math.floor(kf * 11), up = [], lo = [];
        for (i = 0; i <= steps; i++) { var v = f(12 + i), pc = 0.038 * 3.2 * i / 11; up.push([X(12 + i), Y(v * (1 + pc))]); lo.push([X(12 + i), Y(v * (1 - pc))]); }
        ctx.fillStyle = "rgba(0,140,158,.35)"; ctx.beginPath(); up.forEach(function (q, k) { k ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); });
        lo.slice().reverse().forEach(function (q) { ctx.lineTo(q[0], q[1]); }); ctx.closePath(); ctx.fill(); ctx.strokeStyle = "#35d3e6"; ctx.lineWidth = 1.2; ctx.stroke();
        ctx.strokeStyle = "#2de29a"; ctx.lineWidth = 3; ctx.setLineDash([10, 8]); ctx.beginPath();
        for (i = 0; i <= steps; i++) { i ? ctx.lineTo(X(12 + i), Y(f(12 + i))) : ctx.moveTo(X(12 + i), Y(f(12 + i))); } ctx.stroke(); ctx.setLineDash([]);
      }
      ctx.fillStyle = "#94A8BE"; ctx.font = "600 18px 'Segoe UI',sans-serif"; ctx.fillText("Observado", L, 70); ctx.fillStyle = "#2DE29A"; ctx.fillText("Proyección", X(12) + 10, 70);
      if (p > 0.8) { ctx.fillStyle = "#35D3E6"; ctx.fillText("MAPE ±3,8 %", R - 130, 70); }
    }
    function scene1(p) {
      var g = Math.min(1, p / 0.5), g2 = Math.max(0, Math.min(1, (p - 0.35) / 0.5)), base = H - 150, i;
      ctx.font = "600 18px 'Segoe UI',sans-serif"; ctx.fillStyle = "#94A8BE"; ctx.fillText("Exportaciones del país", 80, 80); ctx.fillText("Tu empresa", W / 2 + 60, 80);
      var nat = [0.45, 0.55, 0.7, 0.85], ven = [0.4, 0.46, 0.5, 0.52], cos = [0.3, 0.37, 0.45, 0.5];
      for (i = 0; i < 4; i++) {
        ctx.fillStyle = "#008C9E"; var h = nat[i] * 260 * g; ctx.fillRect(90 + i * 100, base - h, 60, h);
        ctx.fillStyle = "#00A86B"; h = ven[i] * 260 * g2; ctx.fillRect(W / 2 + 60 + i * 100 - 0, base - h, 34, h);
        ctx.fillStyle = "#F5B942"; h = cos[i] * 260 * g2; ctx.fillRect(W / 2 + 98 + i * 100, base - h, 34, h);
      }
      ctx.fillStyle = "#94A8BE"; ctx.font = "14px 'Segoe UI',sans-serif"; ctx.fillText("Verde: ventas · Ámbar: costos", W / 2 + 60, base + 30);
    }
    function scene2(p) {
      var items = ["Fuente oficial con fecha", "Partida arancelaria correcta", "Unidades consistentes", "Sin meses faltantes", "Dos fuentes cruzadas", "Revisión humana"], i;
      ctx.font = "600 26px 'Segoe UI',sans-serif";
      for (i = 0; i < items.length; i++) {
        var on = p > (i + 0.4) / 6.2, y = 120 + i * 52;
        ctx.strokeStyle = on ? "#2DE29A" : "#94A8BE"; ctx.lineWidth = 2.5; ctx.strokeRect(100, y - 24, 32, 32);
        if (on) { ctx.beginPath(); ctx.moveTo(106, y - 8); ctx.lineTo(115, y + 1); ctx.lineTo(127, y - 17); ctx.stroke(); }
        ctx.fillStyle = on ? "#F4F8FB" : "#94A8BE"; ctx.fillText(items[i], 156, y);
      }
    }
    function draw() {
      var e = EPS[cur], p = Math.min(1, t / e.d), g = ctx.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, "#050E1A"); g.addColorStop(1, "#0B2545"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = "rgba(53,211,230,.07)"; ctx.lineWidth = 1; var k;
      for (k = 0; k < W; k += 48) { ctx.beginPath(); ctx.moveTo(k, 0); ctx.lineTo(k, H); ctx.stroke(); }
      for (k = 0; k < H; k += 48) { ctx.beginPath(); ctx.moveTo(0, k); ctx.lineTo(W, k); ctx.stroke(); }
      ctx.fillStyle = "#35D3E6"; ctx.font = "700 20px 'Segoe UI',sans-serif"; ctx.fillText("ANACO · " + e.id, 40, 44);
      [scene0, scene1, scene2][cur](p);
      var cap = e.g[line()][1]; ctx.font = "600 26px 'Segoe UI',sans-serif";
      var ls = wrap(cap, W - 120), by = H - 40 - (ls.length - 1) * 32;
      ctx.fillStyle = "rgba(5,14,26,.82)"; ctx.fillRect(40, by - 34, W - 80, ls.length * 32 + 22);
      ctx.fillStyle = "#F4F8FB"; ls.forEach(function (l, i) { ctx.fillText(l, 60, by + i * 32); });
      ctx.fillStyle = "rgba(148,168,190,.78)"; ctx.font = "13px 'Segoe UI',sans-serif"; ctx.fillText("Cápsula ilustrativa · datos de demostración", W - 310, 44);
      if (!playing) {
        ctx.fillStyle = "rgba(5,14,26,.45)"; ctx.fillRect(0, 0, W, H - 150);
        ctx.fillStyle = "#00A86B"; ctx.beginPath(); ctx.arc(W / 2, (H - 150) / 2, 44, 0, 7); ctx.fill();
        ctx.fillStyle = "#03150e"; ctx.beginPath(); ctx.moveTo(W / 2 - 12, (H - 150) / 2 - 20); ctx.lineTo(W / 2 + 22, (H - 150) / 2); ctx.lineTo(W / 2 - 12, (H - 150) / 2 + 20); ctx.fill();
      }
    }
    var lastLine = -1;
    function tick(now) {
      if (playing) {
        t += (now - last) / 1000;
        if (t >= EPS[cur].d) { t = EPS[cur].d; playing = false; if (!done) { done = true; ANACO.track("vlog_complete", { episode_id: EPS[cur].id, episode_title: EPS[cur].t }); } elPlay.textContent = "↻ Repetir"; }
      }
      last = now; draw();
      elSeek.value = t; elTime.textContent = mmss(t) + " / " + mmss(EPS[cur].d);
      var l = line(); if (l !== lastLine) { lastLine = l; [].forEach.call(elScr.children, function (c, i) { c.classList.toggle("on", i === l); }); }
      requestAnimationFrame(tick);
    }
    function play() {
      if (t >= EPS[cur].d) { t = 0; done = false; }
      playing = true; last = performance.now(); elPlay.textContent = "❚❚ Pausar";
      ANACO.track("vlog_play", { episode_id: EPS[cur].id, episode_title: EPS[cur].t, progress_pct: Math.round(t / EPS[cur].d * 100) });
    }
    function pause() { playing = false; elPlay.textContent = "▶ Reproducir"; ANACO.track("vlog_pause", { episode_id: EPS[cur].id, progress_pct: Math.round(t / EPS[cur].d * 100) }); }
    function toggle() { playing ? pause() : play(); }
    elPlay.addEventListener("click", toggle); cv.addEventListener("click", toggle);
    elSeek.addEventListener("input", function () { t = +elSeek.value; done = false; });
    elEps.addEventListener("click", function (e) {
      var b = e.target.closest("[data-i]"); if (!b) return; cur = +b.dataset.i; t = 0; done = false; playing = false; lastLine = -1;
      [].forEach.call(elEps.children, function (c) { c.classList.toggle("is-active", c === b); }); elPlay.textContent = "▶ Reproducir"; info();
      ANACO.track("vlog_select", { episode_id: EPS[cur].id, episode_title: EPS[cur].t });
    });
    info(); requestAnimationFrame(tick);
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
