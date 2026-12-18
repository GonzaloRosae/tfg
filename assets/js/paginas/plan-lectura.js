/* El seguimiento es local. Cada tarea conserva su identificador aunque cambie de orden. */
(function () {
  "use strict";
  var TFG = window.TFG;

  TFG.pages.plan = function () {
    var plan = document.querySelector(".plan");
    var boxes = Array.from(plan.querySelectorAll('input[type="checkbox"]'));
    var toggle = document.getElementById("alternar");
    var next = document.getElementById("siguiente");
    var progress = document.getElementById("progreso");
    var count = document.getElementById("recuento");
    var notice = document.getElementById("aviso-plan");
    var prefix = "tfg-lectura-2027-01:";
    var view = prefix + "vista";
    var groups = Array.from(plan.querySelectorAll("nav a")).map(function (link) {
      var badge = document.createElement("span");
      badge.className = "personal";
      link.appendChild(badge);
      return { badge: badge, boxes: Array.from(document.querySelector(link.hash).querySelectorAll("input")) };
    });

    function warn() {
      notice.setAttribute("role", "alert");
      notice.textContent = "Este navegador ha bloqueado el guardado. Las marcas nuevas pueden perderse al cerrar la página.";
    }

    function read(key) {
      try { return localStorage.getItem(key); }
      catch (e) { warn(); return null; }
    }

    function save(key, value) {
      try { localStorage.setItem(key, value); }
      catch (e) { warn(); }
    }

    function checked(box) { return box.checked; }

    function update() {
      var done = boxes.filter(checked).length;
      progress.value = done;
      count.textContent = done === boxes.length ? "Completado" : done + " de " + boxes.length;
      next.hidden = done === boxes.length;
      groups.forEach(function (group) {
        group.badge.textContent = group.boxes.filter(checked).length + "/" + group.boxes.length;
      });
      boxes.forEach(function (box) {
        box.closest("li").classList.toggle("hecha", box.checked);
      });
    }

    function show(enabled) {
      plan.classList.toggle("seguimiento", enabled);
      boxes.forEach(function (box) { box.disabled = !enabled; });
      toggle.textContent = enabled ? "Ocultar mi lista" : "Activar mi lista";
      toggle.hidden = false;
    }

    function restore() {
      boxes.forEach(function (box) { box.checked = read(prefix + box.id) === "1"; });
      update();
    }

    // El enlace directo activa la lista sin requerir credenciales de edición.
    var url = new URL(location.href);
    if (url.searchParams.get("seguimiento") === "1") {
      show(true);
      save(view, "1");
      url.searchParams.delete("seguimiento");
      history.replaceState(null, "", url);
    } else {
      var preference = read(view);
      show(preference === null ? TFG.canEdit() : preference === "1");
    }
    progress.max = boxes.length;
    restore();

    toggle.addEventListener("click", function () {
      var enabled = !plan.classList.contains("seguimiento");
      show(enabled);
      save(view, enabled ? "1" : "0");
    });
    next.addEventListener("click", function () {
      var pending = boxes.find(function (box) { return !box.checked; });
      if (pending) {
        pending.focus({ preventScroll: true });
        pending.scrollIntoView({ block: "start" });
      }
    });
    boxes.forEach(function (box) {
      box.addEventListener("change", function () {
        save(prefix + box.id, box.checked ? "1" : "0");
        update();
      });
    });
    window.addEventListener("storage", function (event) {
      if (event.key === null || (event.key !== view && event.key.startsWith(prefix))) restore();
    });
    window.addEventListener("pageshow", function (event) {
      if (event.persisted) restore();
    });
  };
})();
