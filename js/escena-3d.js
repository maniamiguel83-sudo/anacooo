/* ANACO · Módulo visual 3D autocontenido (solo portada index.html)
   - Esfera orbital / malla geodésica 3D con rutas desde Colombia
   - Reacción sutil al cursor en el prisma de datos 3D
   - Tilt 3D suave en tarjetas clave
   Respeta prefers-reduced-motion y mantiene pointer-events: none en capas decorativas. */
(function () {
  "use strict";

  var motionQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  var reduceMotion = !!(motionQuery && motionQuery.matches);

  /* ============ 1. GLOBO ORBITAL / MALLA GEODÉSICA 3D ============ */
  function initGlobe() {
    var cv = document.getElementById("globe");
    if (!cv || !cv.getContext) return;
    var ctx = cv.getContext("2d");
    var W = 0, H = 0, dpr = 1;
    var rafId = 0, isVisible = true, lastTime = performance.now();

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      var r = cv.getBoundingClientRect();
      W = r.width || 320;
      H = r.height || 320;
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reduceMotion) drawFrame(performance.now(), 0);
    }

    function ll(lat, lon) {
      var a = (lat * Math.PI) / 180;
      var b = (lon * Math.PI) / 180;
      return [Math.cos(a) * Math.sin(b), Math.sin(a), Math.cos(a) * Math.cos(b)];
    }

    function slerp(a, b, t) {
      var dot = Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
      var om = Math.acos(dot);
      var s = Math.sin(om) || 1;
      var k1 = Math.sin((1 - t) * om) / s;
      var k2 = Math.sin(t * om) / s;
      return [a[0] * k1 + b[0] * k2, a[1] * k1 + b[1] * k2, a[2] * k1 + b[2] * k2];
    }

    // Malla geodésica (puntos Fibonacci + paralelos/meridianos)
    var N = 640, pts = [], i;
    for (i = 0; i < N; i++) {
      var y = 1 - (2 * (i + 0.5)) / N;
      var rad = Math.sqrt(Math.max(0, 1 - y * y));
      var th = i * 2.39996323;
      pts.push([Math.cos(th) * rad, y, Math.sin(th) * rad]);
    }

    var latitudes = [-45, -20, 0, 20, 45];
    var meridians = 8;

    var CO = ll(4.7, -74.0);
    var destinos = [
      { n: "EE. UU.", v: ll(38, -97) },
      { n: "Unión Europea", v: ll(50.5, 6) },
      { n: "Alianza del Pacífico", v: ll(-33, -70) },
      { n: "Asia", v: ll(35, 139) }
    ];

    var yaw = 1.15, pitch = 0.24, tx = 0, ty = 0;

    window.addEventListener("mousemove", function (e) {
      if (reduceMotion) return;
      var r = cv.getBoundingClientRect();
      if (!r.width || !r.height) return;
      var nx = (e.clientX - r.left) / r.width - 0.5;
      var ny = (e.clientY - r.top) / r.height - 0.5;
      tx = Math.max(-0.85, Math.min(0.85, nx));
      ty = Math.max(-0.65, Math.min(0.65, ny));
    }, { passive: true });

    function rot(v, extraYaw, extraPitch) {
      var yw = yaw + (extraYaw || 0);
      var pt = pitch + (extraPitch || 0);
      var cy = Math.cos(yw), sy = Math.sin(yw);
      var x = v[0] * cy + v[2] * sy;
      var z = -v[0] * sy + v[2] * cy;
      var cp = Math.cos(pt), sp = Math.sin(pt);
      var y2 = v[1] * cp - z * sp;
      var z2 = v[1] * sp + z * cp;
      return [x, y2, z2];
    }

    function proj(v, R, cx, cy) {
      var k = 3.5 / (3.5 - v[2]);
      return [cx + v[0] * R * k, cy - v[1] * R * k, v[2]];
    }

    function drawOrbitRing(radiusScale, tiltX, tiltZ, spin, color, cx, cy, R) {
      var seg = 64, s, prev = null;
      var cX = Math.cos(tiltX), sX = Math.sin(tiltX);
      var cZ = Math.cos(tiltZ), sZ = Math.sin(tiltZ);
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.1;
      for (s = 0; s <= seg; s++) {
        var ang = (s / seg) * Math.PI * 2 + spin;
        var px = Math.cos(ang) * radiusScale;
        var py = 0;
        var pz = Math.sin(ang) * radiusScale;
        // Rotar anillo en X y Z
        var y1 = py * cX - pz * sX;
        var z1 = py * sX + pz * cX;
        var x2 = px * cZ - y1 * sZ;
        var y2 = px * sZ + y1 * cZ;
        var pr = proj([x2, y2, z1], R, cx, cy);
        if (prev) {
          ctx.globalAlpha = pr[2] > 0 ? 0.52 : 0.16;
          ctx.beginPath();
          ctx.moveTo(prev[0], prev[1]);
          ctx.lineTo(pr[0], pr[1]);
          ctx.stroke();
        }
        prev = pr;
      }
      ctx.globalAlpha = 1;
    }

    function drawGeodesicGrid(R, cx, cy) {
      var s, m, l;
      ctx.lineWidth = 0.85;
      // Paralelos
      for (l = 0; l < latitudes.length; l++) {
        var latR = (latitudes[l] * Math.PI) / 180;
        var rLat = Math.cos(latR), yLat = Math.sin(latR);
        var prev = null;
        for (s = 0; s <= 44; s++) {
          var lon = (s / 44) * Math.PI * 2;
          var q = rot([rLat * Math.sin(lon), yLat, rLat * Math.cos(lon)]);
          var p = proj(q, R, cx, cy);
          if (prev && q[2] > -0.1 && prev[2] > -0.1) {
            ctx.strokeStyle = "rgba(0,140,158," + (0.08 + Math.max(0, q[2]) * 0.16).toFixed(2) + ")";
            ctx.beginPath(); ctx.moveTo(prev[0], prev[1]); ctx.lineTo(p[0], p[1]); ctx.stroke();
          }
          prev = p;
        }
      }
      // Meridianos
      for (m = 0; m < meridians; m++) {
        var lonM = (m / meridians) * Math.PI;
        var prevM = null;
        for (s = 0; s <= 40; s++) {
          var phi = (s / 40) * Math.PI * 2;
          var qM = rot([Math.cos(phi) * Math.sin(lonM), Math.sin(phi), Math.cos(phi) * Math.cos(lonM)]);
          var pM = proj(qM, R, cx, cy);
          if (prevM && qM[2] > -0.1 && prevM[2] > -0.1) {
            ctx.strokeStyle = "rgba(168,189,210," + (0.06 + Math.max(0, qM[2]) * 0.12).toFixed(2) + ")";
            ctx.beginPath(); ctx.moveTo(prevM[0], prevM[1]); ctx.lineTo(pM[0], pM[1]); ctx.stroke();
          }
          prevM = pM;
        }
      }
    }

    function drawFrame(now, dt) {
      if (!reduceMotion) {
        yaw += dt * 0.00032 + tx * dt * 0.00045;
        var targetPitch = 0.24 + ty * 0.34;
        pitch += (targetPitch - pitch) * 0.05;
      }

      ctx.clearRect(0, 0, W, H);
      var cx = W / 2, cy = H / 2 - 10;
      var R = Math.min(W, H) * 0.35;

      // Halo atmosférico con paleta oficial (#0B2545 -> #008C9E)
      var halo = ctx.createRadialGradient(cx, cy, R * 0.18, cx, cy, R * 1.42);
      halo.addColorStop(0, "rgba(11,37,69,.92)");
      halo.addColorStop(0.68, "rgba(0,140,158,.18)");
      halo.addColorStop(1, "rgba(5,14,26,0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.42, 0, Math.PI * 2);
      ctx.fill();

      // Anillos orbitales 3D
      var spin = reduceMotion ? 0 : now * 0.00024;
      drawOrbitRing(1.24, 0.95, 0.28, spin, "rgba(53,211,230,.55)", cx, cy, R);
      drawOrbitRing(1.34, -0.78, -0.35, -spin * 0.7, "rgba(0,168,107,.5)", cx, cy, R);

      // Borde de la esfera
      ctx.strokeStyle = "rgba(53,211,230,.32)";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.stroke();

      // Malla geodésica y nodos
      drawGeodesicGrid(R, cx, cy);

      var j, q, p;
      for (j = 0; j < pts.length; j++) {
        q = rot(pts[j]);
        p = proj(q, R, cx, cy);
        var alpha = q[2] > 0 ? 0.22 + q[2] * 0.58 : 0.06;
        ctx.fillStyle = "rgba(53,211,230," + alpha.toFixed(2) + ")";
        ctx.fillRect(p[0], p[1], 1.6, 1.6);
      }

      // Rutas comerciales desde Colombia hacia mercados destino
      destinos.forEach(function (d, idx) {
        var seg = 46, prev = null, s;
        for (s = 0; s <= seg; s++) {
          var tt = s / seg;
          var v = slerp(CO, d.v, tt);
          var h = 1 + 0.26 * Math.sin(Math.PI * tt);
          var pr = proj(rot([v[0] * h, v[1] * h, v[2] * h]), R, cx, cy);
          if (prev) {
            var vis = (pr[2] + prev[2]) * 0.5;
            ctx.strokeStyle = "rgba(45,226,154," + (vis > -0.15 ? 0.72 : 0.12) + ")";
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(prev[0], prev[1]);
            ctx.lineTo(pr[0], pr[1]);
            ctx.stroke();
          }
          prev = pr;
        }

        if (!reduceMotion) {
          var pt = ((now * 0.00018) + idx * 0.23) % 1;
          var pv = slerp(CO, d.v, pt);
          var ph = 1 + 0.26 * Math.sin(Math.PI * pt);
          var pp = proj(rot([pv[0] * ph, pv[1] * ph, pv[2] * ph]), R, cx, cy);
          if (pp[2] > -0.15) {
            ctx.fillStyle = "#F4F8FB";
            ctx.shadowColor = "#2DE29A";
            ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.arc(pp[0], pp[1], 2.9, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
          }
        }

        var endPt = proj(rot(d.v), R, cx, cy);
        if (endPt[2] > 0.05) {
          ctx.fillStyle = "#35D3E6";
          ctx.beginPath();
          ctx.arc(endPt[0], endPt[1], 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#F4F8FB";
          ctx.font = "600 12px 'Segoe UI', system-ui, sans-serif";
          ctx.fillText(d.n, endPt[0] + 8, endPt[1] - 6);
        }
      });

      // Nodo origen: Colombia
      var col = proj(rot(CO), R, cx, cy);
      if (col[2] > -0.05) {
        var pulse = reduceMotion ? 10 : 9 + Math.sin(now * 0.004) * 3;
        ctx.strokeStyle = "rgba(45,226,154,.45)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(col[0], col[1], pulse, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = "#00A86B";
        ctx.shadowColor = "#00A86B";
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.arc(col[0], col[1], 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        ctx.fillStyle = "#F4F8FB";
        ctx.font = "700 12px 'Segoe UI', system-ui, sans-serif";
        ctx.fillText("Colombia", col[0] + 10, col[1] + 4);
      }
    }

    function loop(now) {
      var dt = Math.min(64, Math.max(0, now - lastTime));
      lastTime = now;
      if (isVisible && !document.hidden && !reduceMotion) {
        drawFrame(now, dt);
        rafId = requestAnimationFrame(loop);
      } else {
        rafId = 0;
      }
    }

    function startLoop() {
      if (reduceMotion) {
        drawFrame(performance.now(), 0);
        return;
      }
      if (!rafId && isVisible && !document.hidden) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(loop);
      }
    }

    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        isVisible = entries[0].isIntersecting;
        if (isVisible) startLoop();
      }, { threshold: 0.05 });
      io.observe(cv);
    }

    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) startLoop();
    });

    resize();
    window.addEventListener("resize", resize);
    startLoop();
    return startLoop;
  }

  /* ============ 2. PRISMA DE DATOS 3D (REACCIÓN SUTIL AL CURSOR) ============ */
  function initPrism() {
    var prism = document.getElementById("anaco-prism-tilt");
    if (!prism) return;
    var stage = prism.closest(".prism-stage");
    if (!stage) return;
    var demoRoot = document.getElementById("demo-root") || stage;

    demoRoot.addEventListener("mousemove", function (e) {
      if (reduceMotion) {
        prism.style.transform = "";
        return;
      }
      var r = demoRoot.getBoundingClientRect();
      if (!r.width || !r.height) return;
      var nx = (e.clientX - r.left) / r.width - 0.5;
      var ny = (e.clientY - r.top) / r.height - 0.5;
      prism.style.transform = "rotateX(" + (-ny * 14).toFixed(2) + "deg) rotateY(" + (nx * 18).toFixed(2) + "deg)";
    }, { passive: true });

    demoRoot.addEventListener("mouseleave", function () {
      prism.style.transform = "";
    });
  }

  /* ============ 3. TILT 3D SUAVE EN TARJETAS CLAVE ============ */
  function bindTiltCard(el) {
    if (el.dataset.tiltBound || el.classList.contains("blog-card") || el.closest("#blog-grid")) return;
    el.dataset.tiltBound = "1";

    el.addEventListener("mousemove", function (e) {
      if (reduceMotion) return;
      var r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      var x = (e.clientX - r.left) / r.width;
      var y = (e.clientY - r.top) / r.height;
      var rx = ((0.5 - y) * 8.5).toFixed(2);
      var ry = ((x - 0.5) * 10).toFixed(2);
      el.classList.add("is-tilting");
      el.style.transform = "perspective(1100px) rotateX(" + rx + "deg) rotateY(" + ry + "deg) scale(1.012)";
      el.style.setProperty("--mx", (x * 100).toFixed(1) + "%");
      el.style.setProperty("--my", (y * 100).toFixed(1) + "%");
    });

    el.addEventListener("mouseleave", function () {
      el.classList.remove("is-tilting");
      el.style.transform = "";
    });
  }

  function refreshTilt(scope) {
    (scope || document).querySelectorAll(".tilt").forEach(bindTiltCard);
  }

  function initTilt() {
    refreshTilt(document);
    var grid = document.getElementById("catalogo-grid");
    if (grid && "MutationObserver" in window) {
      var mo = new MutationObserver(function () { refreshTilt(grid); });
      mo.observe(grid, { childList: true });
    }
  }

  var restartGlobe = null;

  if (motionQuery && motionQuery.addEventListener) {
    motionQuery.addEventListener("change", function (ev) {
      reduceMotion = ev.matches;
      if (reduceMotion) {
        document.querySelectorAll(".tilt").forEach(function (el) {
          el.classList.remove("is-tilting");
          el.style.transform = "";
        });
        var prism = document.getElementById("anaco-prism-tilt");
        if (prism) prism.style.transform = "";
      }
      if (restartGlobe) restartGlobe();
    });
  }

  window.ANACO_3D = { refreshTilt: refreshTilt };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      restartGlobe = initGlobe();
      initPrism();
      initTilt();
    });
  } else {
    restartGlobe = initGlobe();
    initPrism();
    initTilt();
  }
})();
