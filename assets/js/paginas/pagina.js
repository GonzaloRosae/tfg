/*
 * Páginas de texto (Metodología, Índice en sucio).
 * El HTML indica qué archivo leer con data-md y qué hilo de comentarios usar con data-term.
 */
(function () {
  "use strict";
  var TFG = window.TFG;

  TFG.pages.pagina = function () {
    var el = document.getElementById("pagina");
    var path = document.body.getAttribute("data-md");
    var term = document.body.getAttribute("data-term");

    TFG.loadPage(path).then(function (page) {
      var d = page.data;
      if (d.title) TFG.setTitle(d.title);
      el.innerHTML =
        "<h1>" + TFG.mdInline(d.title || "") + "</h1>" +
        (d.updated ? '<p class="meta">Actualizado el ' + TFG.dateTag(d.updated) + "</p>" : "") +
        (d.summary ? '<p class="entradilla">' + TFG.mdInline(d.summary) + "</p>" : "") +
        '<div class="prosa">' + page.html + "</div>" +
        '<p class="botones">' + TFG.editButton(path, "Editar esta página en GitHub") + "</p>" +
        TFG.commentsSection("hilo-pagina");
      TFG.mountComments(document.getElementById("hilo-pagina"), term);
      TFG.highlightHash();
    }).catch(function (err) {
      TFG.fail(el, err);
    });
  };
})();
