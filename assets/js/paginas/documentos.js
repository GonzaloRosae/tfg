/* Índice y documentos: fichas de data/documents.json agrupadas por «id». */
(function () {
  "use strict";
  var TFG = window.TFG;

  var TYPES = {
    "indice": "Índice",
    "metodologia": "Metodología",
    "materiales": "Materiales",
    "resultados": "Resultados",
    "otro": "Otro"
  };

  function typeLabel(t) {
    return TYPES[TFG.normalize(t)] || TFG.capitalize(t);
  }

  function statusBadge(s) {
    return s ? TFG.badge(TFG.capitalize(s), s) : "";
  }

  function download(d, small) {
    if (!d.file) return "";
    return '<a class="boton' + (small ? " boton-sec boton-peq" : " boton-peq") + '" href="' + TFG.esc(d.file) +
      '" download data-file="' + TFG.esc(d.file) + '">Descargar' + (small ? "" : " (" + TFG.esc(d.file.split(".").pop().toUpperCase()) + ")") + "</a>";
  }

  function versionLine(d) {
    return "Versión " + TFG.esc(d.version) + " · " + TFG.dateTag(d.date);
  }

  function group(versions) {
    var d = versions[0];
    var older = versions.slice(1);
    return '<article class="tarjeta documento" id="doc-' + TFG.slug(d.id) + '">' +
      '<div class="documento-cabecera"><h3>' + TFG.mdInline(d.title) + "</h3>" +
      TFG.badge(typeLabel(d.type), "tipo") + statusBadge(d.status) + "</div>" +
      '<div class="meta">' + versionLine(d) + "</div>" +
      (d.notes ? '<p class="nota">' + TFG.mdInline(d.notes) + "</p>" : "") +
      '<div class="acciones">' + download(d, false) + "</div>" +
      (older.length
        ? "<details><summary>Versiones anteriores (" + older.length + ")</summary><ul class=\"versiones\">" +
          older.map(function (o) {
            return "<li><div class=\"meta\">" + versionLine(o) + statusBadge(o.status) + "</div>" +
              (o.notes ? "<p>" + TFG.mdInline(o.notes) + "</p>" : "") +
              '<div class="acciones">' + download(o, true) + "</div></li>";
          }).join("") + "</ul></details>"
        : "") +
      "</article>";
  }

  function checkFiles(root) {
    root.querySelectorAll("[data-file]").forEach(function (a) {
      TFG.exists(a.getAttribute("data-file")).then(function (ok) {
        if (ok) return;
        var span = document.createElement("span");
        span.className = a.className;
        span.setAttribute("aria-disabled", "true");
        span.title = "El archivo todavía no está en la carpeta docs/";
        span.textContent = "Archivo pendiente de subir";
        a.replaceWith(span);
      });
    });
  }

  TFG.pages.documentos = function () {
    var el = document.getElementById("documentos");
    var today = TFG.today();

    // Subir documentos sigue haciéndose en GitHub; solo lo ve quien tiene la edición activada.
    if (TFG.canEdit()) document.getElementById("acciones").innerHTML =
      '<a class="boton" href="' + TFG.esc(TFG.uploadUrl("docs")) + '" target="_blank" rel="noopener">Subir documento</a>' +
      TFG.editButton("data/documents.json", "Editar la lista de documentos");

    var example = '{ "id": "indice-en-sucio", "title": "Índice en sucio del TFG", "version": 2, "date": "' + today +
      '", "type": "índice", "file": "docs/indice-en-sucio-tfg-v2.pdf", "notes": "Versión corregida.", "status": "borrador" },';

    if (TFG.canEdit()) document.getElementById("ayuda").innerHTML =
      "<p>Hay dos maneras de añadir un documento:</p>" +
      "<h3>1. Desde GitHub, en el navegador</h3>" +
      "<ol>" +
      '<li>Pulsa <a href="' + TFG.esc(TFG.uploadUrl("docs")) + '" target="_blank" rel="noopener">Subir documento</a>, arrastra el archivo y pulsa <strong>Commit changes</strong>. Usa un nombre sin tildes, eñes ni espacios.</li>' +
      '<li>Pulsa <a href="' + TFG.esc(TFG.editUrl("data/documents.json")) + '" target="_blank" rel="noopener">Editar la lista de documentos</a> y añade una ficha al principio de la lista «documents», terminada en coma:</li>' +
      "</ol>" +
      "<pre><code>" + TFG.esc(example) + "</code></pre>" +
      "<p>Para una versión nueva de un documento que ya existe, repite su <code>id</code> y sube el número de <code>version</code>: la web muestra la más reciente y pliega las anteriores. " +
      "Tipos posibles: índice, metodología, materiales, resultados, otro. Estados posibles: borrador, enviado a Luis, definitivo.</p>" +
      "<h3>2. Pidiéndoselo a Claude Code</h3>" +
      "<p>Abre Claude Code en la carpeta del repositorio y pídele, por ejemplo: «Añade este PDF como versión 2 del índice en sucio, con estado enviado a Luis». Se encarga de copiar el archivo a <code>docs/</code> y de escribir la ficha.</p>" +
      '<p class="texto-suave">El repositorio es público: no subas grabaciones, datos de participantes ni información personal.</p>';

    TFG.loadDocuments().then(function (list) {
      var groups = {};
      var order = [];
      list.forEach(function (d) {
        if (!groups[d.id]) { groups[d.id] = []; order.push(d.id); }
        groups[d.id].push(d);
      });
      var sorted = order.map(function (id) { return groups[id].sort(TFG.compareVersions); });
      sorted.sort(function (a, b) {
        var da = String(a[0].date || ""), db = String(b[0].date || "");
        return da === db ? 0 : da < db ? 1 : -1;
      });
      el.innerHTML = sorted.length
        ? '<div class="lista-documentos">' + sorted.map(group).join("") + "</div>"
        : "<p>Todavía no hay documentos.</p>";
      checkFiles(el);
      TFG.highlightHash();
    }).catch(function (err) {
      TFG.fail(el, err);
    });
  };
})();
