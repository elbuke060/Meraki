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

  /* ---------- Hoja cuadriculada: se pinta sola y se puede pintar ---------- */
  var INK = { n: "#1f3a63", r: "#e2262b", y: "#f2c14e", o: "#f39324", g: "#8fd14f", b: "#a9cbee", t: "#ecd0a4", w: "#ffffff" };
  var DRAWINGS = [
    { name: "el Misti", rows: [
      "..................",
      ".............yy...",
      "............yyyy..",
      "............yyyy..",
      ".......bb....yy...",
      "......bbbb........",
      "......bbbbb.......",
      ".....bbnbbbn......",
      "....nbnnbnnnn.....",
      "....nnnnnnnnn.....",
      "...nnnnnnnnnnn....",
      "..nnnnnnnnnnnnn...",
      ".nnnnnnnnnnnnnnn..",
      "nnnnnnnnnnnnnnnnn.",
      "gggggggggggggggggg",
      "ggrgggggygggggrggg",
      "gggggrggggggyggggg",
      "gggggggggggggggggg"
    ] },
    { name: "un libro abierto", rows: [
      "..................",
      "..................",
      "..................",
      "..rrrrrr..rrrrrr..",
      ".rwwwwwwrrwwwwwwr.",
      ".rwnnnnwrrwyyyywr.",
      ".rwwwwwwrrwyyyywr.",
      ".rwnnnnwrrwyyyywr.",
      ".rwwwwwwrrwwwwwwr.",
      ".rwnnnnwrrwnnnnwr.",
      ".rwwwwwwrrwwwwwwr.",
      ".rwnnnwwrrwnnnwwr.",
      ".rwwwwwwrrwwwwwwr.",
      ".rrrrrrwrrwrrrrrr.",
      ".......rrrr.......",
      "..................",
      "..................",
      ".................."
    ] },
    { name: "un lápiz", rows: [
      "..................",
      "..............r...",
      ".............rrr..",
      "............rrrrr.",
      "...........bbrrr..",
      "..........yybbr...",
      ".........yyoyb....",
      "........yyoyy.....",
      ".......yyoyy......",
      "......yyoyy.......",
      ".....yyoyy........",
      "....yyoyy.........",
      "...ttoyy..........",
      "...ttty...........",
      "..nttt............",
      "..nn..............",
      "..................",
      ".................."
    ] }
  ];

  function initSheet() {
    var grid = document.getElementById("sheetGrid"), next = document.getElementById("sheetNext");
    if (!grid || grid.children.length) return;
    var size = 18, cells = [], current = 0, brush = 0, colors = ["r", "y", "n", "g", "o"];
    var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    for (var i = 0; i < size * size; i++) cells.push(grid.appendChild(document.createElement("i")));

    function draw() {
      var d = DRAWINGS[current];
      cells.forEach(function (c, i) {
        var x = i % size, y = Math.floor(i / size), ink = INK[d.rows[y].charAt(x)];
        // se pinta de abajo hacia arriba, con un poco de desorden
        c.style.setProperty("--d", calm ? "0s" : ((size - y) * 0.06 + Math.random() * 0.35).toFixed(2) + "s");
        if (ink) c.style.setProperty("--c", ink);
        c.classList.toggle("on", !!ink);
      });
      grid.setAttribute("aria-label", "Dibujo a cuadritos de " + d.name);
    }
    function paint(c) {
      if (!c || c.parentNode !== grid) return;
      c.style.setProperty("--d", "0s");
      c.style.setProperty("--c", INK[colors[brush]]);
      c.classList.add("on");
    }
    // clic o toque pinta un cuadrito; con el mouse también se puede arrastrar
    var last = null;
    grid.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      e.preventDefault();
      last = { x: e.clientX, y: e.clientY };
      paint(e.target);
    });
    grid.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse" || e.buttons !== 1 || !last) { last = null; return; }
      // rellena el tramo entre dos posiciones para no dejar huecos
      var dx = e.clientX - last.x, dy = e.clientY - last.y, n = Math.ceil(Math.hypot(dx, dy) / 8) || 1;
      for (var k = 1; k <= n; k++) paint(document.elementFromPoint(last.x + dx * k / n, last.y + dy * k / n));
      last = { x: e.clientX, y: e.clientY };
    });
    grid.addEventListener("click", function (e) { paint(e.target); brush = (brush + 1) % colors.length; });
    next.addEventListener("click", function () { current = (current + 1) % DRAWINGS.length; draw(); });
    setTimeout(draw, 350);
  }

  /* ---------- Estante: cada libro abre el catálogo de su editorial ---------- */
  function initShelf() {
    var shelf = document.getElementById("shelf"), note = document.getElementById("shelfNote"), lead = document.getElementById("shelfLead"), picks = document.getElementById("shelfPicks");
    if (!shelf) return;
    var files = window.CATALOGOS || {}, ready = 0, open = null;
    var books = [].slice.call(shelf.querySelectorAll("[data-editorial]"));

    function link(file, label) {
      var a = document.createElement("a");
      a.href = /^https?:\/\//i.test(file) ? file : "catalogos/" + encodeURIComponent(file);
      a.target = "_blank";
      a.rel = "noopener";
      a.setAttribute("aria-label", label);
      return a;
    }
    function mark(el, sign) {
      var i = document.createElement("i");
      i.textContent = sign;
      i.setAttribute("aria-hidden", "true");
      el.classList.add("ready");
      el.appendChild(i);
    }
    function closePicks() {
      picks.hidden = true;
      if (open) open.setAttribute("aria-expanded", "false");
      open = null;
    }
    // Varios catálogos: el libro muestra las opciones debajo del estante
    function showPicks(btn, name, list) {
      var same = open === btn;
      closePicks();
      note.textContent = "";
      if (same) return;
      picks.textContent = "";
      var title = document.createElement("p"), row = document.createElement("div");
      var videos = list.every(function (c) { return /\.mp4$/i.test(c[1]); });
      title.textContent = (videos ? "Videos de " : "Catálogos de ") + name;
      list.forEach(function (c) {
        var a = link(c[1], c[0] + ", " + name);
        a.className = "btn";
        a.textContent = c[0] + " \u2197";
        row.appendChild(a);
      });
      picks.appendChild(title);
      picks.appendChild(row);
      // el panel toma el color del libro abierto
      var look = getComputedStyle(btn);
      picks.style.backgroundColor = look.backgroundColor;
      picks.style.color = look.color;
      picks.hidden = false;
      open = btn;
      btn.setAttribute("aria-expanded", "true");
      picks.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }

    books.forEach(function (li) {
      var name = li.getAttribute("data-editorial"), value = files[name] || "", btn = li.querySelector("button");
      if (!btn) return;
      if (typeof value === "object") {
        var list = Object.keys(value).filter(function (k) { return value[k]; }).map(function (k) { return [k, value[k].trim()]; });
        if (list.length) {
          ready++;
          mark(btn, "+");
          btn.setAttribute("aria-label", "Ver los catálogos de " + name);
          btn.setAttribute("aria-expanded", "false");
          btn.setAttribute("aria-controls", "shelfPicks");
          btn.addEventListener("click", function () { showPicks(btn, name, list); });
          return;
        }
        value = "";
      }
      if (!value.trim()) {
        btn.setAttribute("aria-label", name + ": catálogo próximamente");
        btn.addEventListener("click", function () { closePicks(); note.textContent = "El catálogo de " + name + " estará disponible pronto."; });
        return;
      }
      ready++;
      var a = link(value.trim(), "Abrir el catálogo de " + name);
      a.appendChild(btn.querySelector("span"));
      mark(a, "\u2197");
      li.replaceChild(a, btn);
    });
    if (ready) lead.textContent = ready === books.length
      ? "Toca un libro para abrir el catálogo de esa editorial."
      : "Los libros marcados con un círculo ya tienen catálogo. Iremos sumando los demás.";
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
        val("colegio") ? "Colegio o jardín: " + val("colegio") : null,
        "Nivel: " + val("nivel") + (val("grado") ? " · Grado: " + val("grado") : ""),
        "Textos: " + val("mensaje"),
        "Entrega: " + val("entrega")
      ];
    });
    waForm("schoolForm", ["institucion", "nombre", "mensaje"], function (val) {
      return [
        "Hola Grupo Salazar, les escribo de parte de una institución educativa.",
        "",
        "Institución: " + val("institucion") + " (" + val("tipo") + ")",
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
    safe(initSheet, "sheet");
    safe(initShelf, "shelf");
    safe(initStatus, "status");
    safe(initForms, "forms");
    safe(initYear, "year");
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
