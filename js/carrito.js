/* ANACO · Carrito (localStorage solo con id y cantidad; nunca datos personales) */
(function () {
  var K = "anaco_carrito", C = "anaco_cupon", CUPON = "ANUAL8", DTO = 0.08, IVA = 0.19;
  function read() { try { return JSON.parse(localStorage.getItem(K)) || []; } catch (e) { return []; } }
  function write(a) { try { localStorage.setItem(K, JSON.stringify(a)); } catch (e) {} badge(); }
  function badge() {
    var n = Cart.count();
    document.querySelectorAll("[data-cart-count]").forEach(function (el) { el.textContent = n; });
  }
  var Cart = {
    CUPON: CUPON, DTO: DTO, IVA: IVA,
    items: function () {
      return read().map(function (r) { return { p: ANACO.getProducto(r.id), qty: r.qty }; })
        .filter(function (i) { return i.p; });
    },
    add: function (id, q) {
      var a = read(), f = a.find(function (r) { return r.id === id; });
      if (f) f.qty = Math.min(99, f.qty + (q || 1)); else a.push({ id: id, qty: q || 1 });
      write(a);
    },
    setQty: function (id, q) {
      var a = read(); var f = a.find(function (r) { return r.id === id; });
      if (f) { f.qty = Math.max(1, Math.min(99, q)); write(a); }
    },
    remove: function (id) { write(read().filter(function (r) { return r.id !== id; })); },
    clear: function () { write([]); try { localStorage.removeItem(C); } catch (e) {} badge(); },
    count: function () { return read().reduce(function (s, r) { return s + r.qty; }, 0); },
    coupon: function () { try { return localStorage.getItem(C) || ""; } catch (e) { return ""; } },
    setCoupon: function (code) {
      code = (code || "").trim().toUpperCase();
      if (code === CUPON) { try { localStorage.setItem(C, code); } catch (e) {} return true; }
      return false;
    },
    clearCoupon: function () { try { localStorage.removeItem(C); } catch (e) {} },
    totals: function () {
      var it = this.items();
      var subtotal = it.reduce(function (s, i) { return s + i.p.precio * i.qty; }, 0);
      var cupon = this.coupon() === CUPON ? CUPON : "";
      var descuento = cupon ? Math.round(subtotal * DTO) : 0;
      var base = subtotal - descuento, iva = Math.round(base * IVA);
      return { subtotal: subtotal, descuento: descuento, base: base, iva: iva, total: base + iva, cupon: cupon };
    }
  };
  window.Cart = Cart;
  ANACO.toast = function (msg) {
    var t = document.querySelector(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add("show");
    clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove("show"); }, 2200);
  };
  document.addEventListener("DOMContentLoaded", badge);
})();
