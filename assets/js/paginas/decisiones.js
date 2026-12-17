/* Decisiones: registro con fecha, decisión, quién decidió y motivo. */
(function () {
  "use strict";
  var TFG = window.TFG;

  var WHO = { "gonzalo": "Gonzalo", "luis": "Luis", "ambos": "Ambos" };

  function template(today) {
    return [
      "---",
      'title: "Decisión tomada"',
      'date: "' + today + '"',
      'who: "ambos"',
      'rationale: "Motivo en una línea."',
      "---",
      "",
      "Detalles (opcional).",
      ""
    ].join("\n");
  }

  function manifestLine(today) {
    return '{ "file": "decisiones/' + today + '-decision-corta.md", "title": "Decisión tomada", "date": "' + today +
      '", "who": "ambos", "rationale": "Motivo en una línea." },';
  }

  function item(d) {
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
      '<a href="' + TFG.esc(TFG.editUrl(d.path)) + '" target="_blank" rel="noopener">Editar en GitHub</a></div>' +
      "</div></li>";
  }

  TFG.pages.decisiones = function () {
    var el = document.getElementById("decisiones");
    var today = TFG.today();

    document.getElementById("acciones").innerHTML =
      '<a class="boton" href="' + TFG.esc(TFG.newFileUrl("content/decisiones", today + "-decision-corta.md", template(today))) +
      '" target="_blank" rel="noopener">Nueva decisión</a>' +
      TFG.editButton("content/index.json", "Editar la lista");

    document.getElementById("ayuda").innerHTML =
      "<p>Pulsa <strong>Nueva decisión</strong>, cambia el nombre del archivo, rellena los datos y pulsa <strong>Commit changes</strong>. " +
      "En <code>who</code> escribe Gonzalo, Luis o ambos. Si la plantilla no aparece, cópiala de aquí:</p>" +
      "<pre><code>" + TFG.esc(template(today)) + "</code></pre>" +
      "<p>Después, edita <code>content/index.json</code> y añade una línea al principio de la lista «decisiones», terminada en coma:</p>" +
      "<pre><code>" + TFG.esc(manifestLine(today)) + "</code></pre>";

    TFG.loadCollection("decisiones").then(function (list) {
      el.innerHTML = list.length
        ? '<ol class="lista-decisiones" reversed>' + list.map(item).join("") + "</ol>"
        : "<p>Todavía no hay decisiones registradas.</p>";
      TFG.highlightHash();
    }).catch(function (err) {
      TFG.fail(el, err);
    });
  };
})();
