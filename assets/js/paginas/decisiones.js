/* Decisiones: registro con fecha, decisión, quién decidió y motivo. */
(function () {
  "use strict";
  var TFG = window.TFG;

  var WHO = { "gonzalo": "Gonzalo", "luis": "Luis", "ambos": "Ambos" };

  function item(d, canEdit) {
    var who = WHO[TFG.normalize(d.who)] || TFG.capitalize(d.who || "");
    var body = String(d.body || "").trim();
    return '<li class="tarjeta decision" id="' + TFG.esc(d.slug) + '">' +
      '<div class="fecha">' + TFG.dateTag(d.date) + "</div>" +
      "<div>" +
      "<h2>" + TFG.mdInline(d.title) + "</h2>" +
      (d.rationale ? "<p>" + TFG.mdInline(d.rationale) + "</p>" : "") +
      (body ? '<div class="prosa">' + TFG.md(body) + "</div>" : "") +
      (d.missing ? '<p class="aviso aviso-error">No se encuentra el archivo <code>' + TFG.esc(d.path) + "</code>.</p>" : "") +
      '<div class="pie-decision"><span>Decidido por ' + TFG.badge(who, "quien") + "</span>" +
      (canEdit
        ? '<span class="acciones-fila">' + TFG.gh.itemButtons("editar.html?tipo=decision&id=" + encodeURIComponent(d.slug), d.slug) + "</span>"
        : "") +
      "</div>" +
      (canEdit ? '<div class="estado-borrado" aria-live="polite"></div>' : "") +
      "</div></li>";
  }

  TFG.pages.decisiones = function () {
    var el = document.getElementById("decisiones");
    var canEdit = TFG.canEdit() && !!TFG.gh;

    document.getElementById("acciones").innerHTML = canEdit ? '<a class="boton" href="editar.html?tipo=decision">Nueva decisión</a>' : "";

    if (canEdit) {
      var sum = document.querySelector("details.ayuda summary");
      if (sum) sum.textContent = "Cómo añadir, editar y borrar decisiones";
      document.getElementById("ayuda").innerHTML =
        "<ul>" +
        "<li><strong>Nueva decisión</strong> abre el editor de la web: decisión, fecha, quién decidió y motivo.</li>" +
        "<li><strong>Editar</strong>, en cada decisión, abre el editor con ella ya rellena.</li>" +
        "<li><strong>Borrar</strong> la quita de la web. GitHub guarda una copia en el historial.</li>" +
        "<li>Los cambios tardan uno o dos minutos en verse en la web publicada.</li>" +
        "</ul>";
    }

    TFG.loadCollection("decisiones").then(function (list) {
      el.innerHTML = list.length
        ? '<ol class="lista-decisiones" reversed>' + list.map(function (d) { return item(d, canEdit); }).join("") + "</ol>"
        : "<p>Todavía no hay decisiones registradas.</p>";
      if (canEdit) {
        TFG.gh.wireDeletes(el, {
          noun: "la decisión",
          box: "li.decision",
          find: function (slug) {
            var d = list.filter(function (x) { return x.slug === slug; })[0];
            return d && { name: d.title, remove: function () { return TFG.gh.deleteItem("decisiones", d.file, d.title); } };
          },
          done: function (box, it) { box.outerHTML = '<li class="borrado">' + TFG.gh.deletedNotice(it.name) + "</li>"; }
        });
      }
      TFG.highlightHash();
    }).catch(function (err) {
      TFG.fail(el, err);
    });
  };
})();
