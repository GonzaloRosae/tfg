/*
 * Páginas de texto (Metodología, Índice en sucio).
 * El HTML indica qué archivo leer con data-md.
 */
(function () {
  "use strict";
  var TFG = window.TFG;

  // Solo con la edición activada: «Editar» abre el editor de la web (o GitHub, si la página no está en él).
  function editButton(path) {
    var gh = TFG.gh;
    if (gh && gh.canEdit()) {
      var id = Object.keys(gh.pages).filter(function (k) { return gh.pages[k].path === path; })[0];
      if (id) return '<a class="boton" href="editar.html?tipo=pagina&id=' + encodeURIComponent(id) + '">Editar esta página</a>';
    }
    return TFG.editButton(path, "Editar esta página en GitHub");
  }

  TFG.pages.pagina = function () {
    var el = document.getElementById("pagina");
    var path = document.body.getAttribute("data-md");

    TFG.loadPage(path).then(function (page) {
      var d = page.data;
      if (d.title) TFG.setTitle(d.title);
      el.innerHTML =
        "<h1>" + TFG.mdInline(d.title || "") + "</h1>" +
        (d.updated ? '<p class="meta">Actualizado el ' + TFG.dateTag(d.updated) + "</p>" : "") +
        (d.summary ? '<p class="entradilla">' + TFG.mdInline(d.summary) + "</p>" : "") +
        '<div class="prosa">' + page.html + "</div>" +
        '<p class="botones">' + editButton(path) + "</p>" +
        TFG.commentsSection("comentar-pagina");
      TFG.commentForm(document.getElementById("comentar-pagina"), {
        title: d.title || document.title,
        url: location.href.split("#")[0]
      });
      TFG.highlightHash();
    }).catch(function (err) {
      TFG.fail(el, err);
    });
  };
})();
