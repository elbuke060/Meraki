/* Grupo Salazar — interacciones (IIFE, sin módulos) */
(function () {
  "use strict";

  var root = document.documentElement;
  root.classList.remove("no-js");
  root.classList.add("js");

  var WA_NUMBER = "51959312016";

  function safe(fn, name) {
    try { fn(); } catch (e) { if (window.console) console.warn("[init " + name + "]", e); }
  }

  /* ---------- Nav: fondo al hacer scroll + menú móvil ---------- */
  function initNav() {
    var nav = document.getElementById("nav");
    var toggle = document.getElementById("navToggle");
    var links = document.getElementById("navLinks");
    if (!nav) return;

    function onScroll() { nav.classList.toggle("is-solid", window.scrollY > 24); }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    function close() {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Abrir menú");
      document.body.style.overflow = "";
    }
    toggle.addEventListener("click", function () {
      var open = !nav.classList.contains("is-open");
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
      document.body.style.overflow = open ? "hidden" : "";
    });
    links.addEventListener("click", function (e) { if (e.target.closest("a")) close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
    window.addEventListener("resize", function () { if (window.innerWidth > 820) close(); });
  }

  /* ---------- Reveal on scroll (con red de seguridad) ---------- */
  function initReveal() {
    var items = [].slice.call(document.querySelectorAll(".reveal"));
    if (!("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("is-in"); });
      return;
    }
    // escalonado suave entre hermanos
    items.forEach(function (el) {
      var sibs = el.parentElement ? [].slice.call(el.parentElement.children).filter(function (c) { return c.classList.contains("reveal"); }) : [];
      var i = sibs.indexOf(el);
      if (i > 0) el.style.transitionDelay = Math.min(i * 70, 420) + "ms";
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.05, rootMargin: "0px 0px -6% 0px" });
    items.forEach(function (el) { io.observe(el); });

    // Seguridad: si algo sigue oculto a los 6 s y ya está en pantalla o arriba, se muestra
    setTimeout(function () {
      items.forEach(function (el) {
        if (!el.classList.contains("is-in") && el.getBoundingClientRect().top < window.innerHeight) el.classList.add("is-in");
      });
    }, 6000);
  }

  /* ---------- Contadores ---------- */
  function initCount() {
    var els = document.querySelectorAll("[data-count]");
    if (!els.length || !("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        var el = en.target, to = parseInt(el.getAttribute("data-count"), 10), t0 = null, dur = 1100;
        function step(t) {
          if (!t0) t0 = t;
          var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
          el.textContent = String(Math.round(to * e));
          if (p < 1) requestAnimationFrame(step);
        }
        el.textContent = "0";
        requestAnimationFrame(step);
      });
    }, { threshold: 0.05 });
    [].forEach.call(els, function (el) { io.observe(el); });
  }

  /* ---------- Catálogos (lista en catalogos/catalogos.js) ---------- */
  function initCatalogs() {
    var grid = document.getElementById("catGrid"), empty = document.getElementById("catEmpty");
    var list = (window.CATALOGOS || []).filter(function (c) { return c && c.archivo; });
    if (!grid || !list.length || grid.children.length) return;

    function text(tag, cls, value) {
      var n = document.createElement(tag);
      if (cls) n.className = cls;
      n.textContent = value;
      return n;
    }
    list.forEach(function (c) {
      var li = document.createElement("li"), a = document.createElement("a");
      a.href = "catalogos/" + encodeURIComponent(c.archivo);
      a.target = "_blank";
      a.rel = "noopener";
      var cover = text("div", "cat-cover", c.portada ? "" : c.editorial || "Catálogo");
      if (c.portada) {
        var img = document.createElement("img");
        img.src = "catalogos/" + encodeURIComponent(c.portada);
        img.alt = "";
        img.loading = "lazy";
        img.onerror = function () { cover.classList.remove("has-img"); cover.textContent = c.editorial || "Catálogo"; };
        cover.classList.add("has-img");
        cover.appendChild(img);
      }
      var info = text("div", "cat-info", "");
      info.appendChild(text("b", "", c.editorial || "Catálogo"));
      if (c.titulo) info.appendChild(text("span", "", c.titulo));
      info.appendChild(text("span", "cat-go", "Ver catálogo"));
      a.appendChild(cover);
      a.appendChild(info);
      li.appendChild(a);
      grid.appendChild(li);
    });
    grid.hidden = false;
    empty.hidden = true;
  }

  /* ---------- Abierto / cerrado (hora de Lima) ---------- */
  function limaNow() {
    var parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/Lima", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date());
    var o = {};
    parts.forEach(function (p) { o[p.type] = p.value; });
    var days = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return { day: days[o.weekday], min: (parseInt(o.hour, 10) % 24) * 60 + parseInt(o.minute, 10) };
  }
  var SCHEDULE = {
    1: [[540, 780], [930, 1140]], 2: [[540, 780], [930, 1140]], 3: [[540, 780], [930, 1140]],
    4: [[540, 780], [930, 1140]], 5: [[540, 780], [930, 1140]], 6: [[540, 840]], 0: []
  };
  function fmt(m) { return Math.floor(m / 60) + ":" + ("0" + (m % 60)).slice(-2); }

  function initStatus() {
    var el = document.getElementById("openStatus");
    if (!el) return;
    var label = el.querySelector("span");
    var now = limaNow(), today = SCHEDULE[now.day] || [];

    [].forEach.call(document.querySelectorAll(".hours [data-days]"), function (row) {
      if (row.getAttribute("data-days").split(",").indexOf(String(now.day)) > -1) row.classList.add("is-today");
    });

    for (var i = 0; i < today.length; i++) {
      if (now.min >= today[i][0] && now.min < today[i][1]) {
        el.setAttribute("data-state", "open");
        label.textContent = "Abierto ahora · cierra a las " + fmt(today[i][1]);
        return;
      }
    }
    // siguiente apertura
    for (var j = 0; j < today.length; j++) {
      if (now.min < today[j][0]) {
        el.setAttribute("data-state", "closed");
        label.textContent = "Cerrado · abrimos hoy a las " + fmt(today[j][0]);
        return;
      }
    }
    var names = ["el domingo", "el lunes", "el martes", "el miércoles", "el jueves", "el viernes", "el sábado"];
    for (var k = 1; k <= 7; k++) {
      var d = (now.day + k) % 7;
      if (SCHEDULE[d].length) {
        el.setAttribute("data-state", "closed");
        label.textContent = "Cerrado · abrimos " + (k === 1 ? "mañana" : names[d]) + " a las " + fmt(SCHEDULE[d][0][0]);
        return;
      }
    }
  }

  /* ---------- Formularios → WhatsApp ---------- */
  function waForm(id, requiredNames, buildLines) {
    var form = document.getElementById(id);
    if (!form) return;
    var required = requiredNames.map(function (n) { return form.elements[n]; });
    function val(n) { return form.elements[n].value.trim(); }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var firstBad = null;
      required.forEach(function (input) {
        var bad = !input.value.trim();
        input.closest(".field").classList.toggle("has-error", bad);
        if (bad && !firstBad) firstBad = input;
      });
      if (firstBad) { firstBad.focus(); return; }
      var text = buildLines(val).filter(function (l) { return l !== null; }).join("\n");
      window.open("https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(text), "_blank", "noopener");
    });
    required.forEach(function (input) {
      input.addEventListener("input", function () {
        if (input.value.trim()) input.closest(".field").classList.remove("has-error");
      });
    });
  }

  function initForms() {
    waForm("quoteForm", ["nombre", "mensaje"], function (val) {
      return [
        "Hola Grupo Salazar, quiero hacer un pedido.",
        "",
        "Nombre: " + val("nombre"),
        val("colegio") ? "Colegio: " + val("colegio") : null,
        "Nivel: " + val("nivel") + (val("grado") ? " · Grado: " + val("grado") : ""),
        "Textos: " + val("mensaje"),
        "Entrega: " + val("entrega")
      ];
    });
    waForm("schoolForm", ["colegio", "nombre", "mensaje"], function (val) {
      return [
        "Hola Grupo Salazar, les escribo de parte de un colegio.",
        "",
        "Colegio: " + val("colegio"),
        "Nombre: " + val("nombre") + (val("cargo") ? " (" + val("cargo") + ")" : ""),
        "Consulta: " + val("mensaje")
      ];
    });
  }

  function initYear() {
    var y = document.getElementById("year");
    if (y) y.textContent = String(new Date().getFullYear());
  }

  function boot() {
    safe(initNav, "nav");
    safe(initReveal, "reveal");
    safe(initCount, "count");
    safe(initCatalogs, "catalogs");
    safe(initStatus, "status");
    safe(initForms, "forms");
    safe(initYear, "year");
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
