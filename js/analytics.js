/* ANACO · Capa de medición GA4 + Monitor visual de eventos.
   Regla del laboratorio: NUNCA enviar datos personales en parámetros de eventos. */
(function () {
  var cfg = window.TIENDA_CONFIG || {};
  var id = String(cfg.GA_MEASUREMENT_ID || "").trim();
  var live = /^G-[A-Z0-9]{6,}$/i.test(id) && id !== "G-XXXXXXXXXX";
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;

  var entries = [], listEl = null;
  function stamp() { return new Date().toLocaleTimeString("es-CO", { hour12: false }); }
  function render(e) {
    if (!listEl) return;
    var li = document.createElement("li");
    li.innerHTML = "<time></time><b></b><details><summary>parámetros</summary><pre></pre></details>";
    li.querySelector("time").textContent = e.t;
    li.querySelector("b").textContent = e.name;
    li.querySelector("pre").textContent = JSON.stringify(e.params, null, 1);
    listEl.prepend(li);
    while (listEl.children.length > 60) listEl.lastChild.remove();
  }
  function track(name, params) {
    params = params || {};
    if (live) window.gtag("event", name, params);
    var e = { t: stamp(), name: name, params: params };
    entries.push(e); render(e);
    if (cfg.DEBUG_MODE) console.log("[ANACO GA4]", live ? "ENVIADO" : "SIMULADO", name, params);
  }
  ANACO.track = track;
  ANACO.GA_LIVE = live;

  if (live) {
    var s = document.createElement("script");
    s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(id);
    document.head.appendChild(s);
    window.gtag("js", new Date());
    window.gtag("config", id, { debug_mode: !!cfg.DEBUG_MODE }); // envía page_view automáticamente
  }

  function buildMonitor() {
    if (!cfg.DEBUG_MODE) return;
    var el = document.createElement("aside");
    el.className = "ga-monitor"; el.setAttribute("aria-label", "Monitor de eventos GA4");
    el.innerHTML = '<header><strong>Monitor GA4</strong><button data-min type="button">—</button><button data-clr type="button">Limpiar</button></header>' +
      '<div class="ga-state ' + (live ? "live" : "sim") + '">' + (live ? "● Enviando a " + id : "● Modo simulación (pega tu ID en js/config.js)") + '</div><ol class="ga-list"></ol>';
    document.body.appendChild(el);
    listEl = el.querySelector(".ga-list");
    el.querySelector("[data-min]").onclick = function () { el.classList.toggle("min"); };
    el.querySelector("[data-clr]").onclick = function () { listEl.innerHTML = ""; };
    entries.forEach(render);
  }
  // page_view se registra en el monitor (GA lo envía solo vía config)
  entries.push({ t: stamp(), name: "page_view", params: { page_title: document.title, page_location: location.pathname + location.search } });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", buildMonitor); else buildMonitor();
})();
