/* Entrada individual: entrada.html?id=<nombre del archivo sin .md> */
(function () {
  "use strict";
  var TFG = window.TFG;

  TFG.pages.entrada = function () {
    var el = document.getElementById("entrada");
    var id = TFG.param("id") || "";

    Promise.all([
      TFG.loadCollection("avances"),
      TFG.loadDocuments().catch(function () { return []; })
    ]).then(function (res) {
      var entries = res[0];
      var docs = res[1];
      var pos = entries.findIndex(function (e) { return e.slug === id; });

      if (pos === -1) {
        TFG.setTitle("Entrada no encontrada");
        el.innerHTML = '<p class="migas"><a href="avances.html">← Avances</a></p>' +
          "<h1>Entrada no encontrada</h1>" +
          "<p>No hay ninguna entrada con este nombre. Puede que haya cambiado de nombre o que falte su línea en <code>content/index.json</code>.</p>" +
          '<p><a class="boton" href="avances.html">Ver todos los avances</a></p>';
        return;
      }

      var e = entries[pos];
      var newer = entries[pos - 1];
      var older = entries[pos + 1];
      var latest = TFG.latestVersions(docs);
      var canEdit = !!(TFG.gh && TFG.gh.canEdit());

      TFG.setTitle(e.title);

      var related = "";
      if (e.documents.length) {
        related = '<section class="relacionados"><h2>Documentos relacionados</h2><ul>' +
          e.documents.map(function (docId) {
            var d = latest[docId];
            if (!d) return "<li>" + TFG.esc(docId) + ' <span class="texto-suave">(no está en la lista de documentos)</span></li>';
            return '<li><a href="documentos.html#doc-' + TFG.slug(d.id) + '">' + TFG.mdInline(d.title) + "</a> " +
              '<span class="texto-suave">· versión ' + TFG.esc(d.version) + "</span></li>";
          }).join("") + "</ul></section>";
      }

      el.innerHTML =
        '<p class="migas"><a href="avances.html">← Avances</a></p>' +
        '<header class="cabecera-entrada">' +
        '<div class="meta">' + TFG.dateTag(e.date) + TFG.phaseChip(e.phase) + "</div>" +
        "<h1>" + TFG.mdInline(e.title) + "</h1>" +
        (e.tags.length ? "<p>" + e.tags.map(function (t) {
          return TFG.tagChip(t, "avances.html?etiqueta=" + encodeURIComponent(t));
        }).join("") + "</p>" : "") +
        (e.summary ? '<p class="entradilla">' + TFG.mdInline(e.summary) + "</p>" : "") +
        "</header>" +
        (e.missing
          ? '<p class="aviso aviso-error">No se encuentra el archivo <code>' + TFG.esc(e.path) + "</code>.</p>"
          : '<div class="prosa">' + TFG.md(e.body) + "</div>") +
        related +
        '<p class="botones">' +
        (canEdit
          ? '<a class="boton" href="editar.html?id=' + encodeURIComponent(e.slug) + '">Editar</a>' +
            '<button type="button" class="boton boton-peligro" id="b-borrar-entrada">Borrar</button>'
          : "") +
        TFG.editButton(e.path, "Editar esta entrada en GitHub") + "</p>" +
        '<div id="estado-borrado" aria-live="polite"></div>' +
        '<nav class="paginacion" aria-label="Otras entradas">' +
        (older ? '<a class="anterior" href="entrada.html?id=' + encodeURIComponent(older.slug) + '">← ' + TFG.mdInline(older.title) + "</a>" : "") +
        (newer ? '<a class="siguiente" href="entrada.html?id=' + encodeURIComponent(newer.slug) + '">' + TFG.mdInline(newer.title) + " →</a>" : "") +
        "</nav>" +
        TFG.commentsSection("comentar-entrada");

      var del = document.getElementById("b-borrar-entrada");
      if (del) {
        del.addEventListener("click", function () {
          if (!window.confirm("¿Borrar la entrada «" + e.title + "»? Desaparecerá de la web (GitHub guarda una copia en el historial).")) return;
          del.disabled = true;
          del.textContent = "Borrando…";
          TFG.gh.deleteEntry(e.file, e.title).then(function () {
            TFG.resetCache();
            el.innerHTML = '<p class="migas"><a href="avances.html">← Avances</a></p><h1>Entrada borrada</h1>' +
              '<div class="envio-ok" role="status"><p>«' + TFG.esc(e.title) + '» se ha borrado.</p></div>' +
              '<p class="texto-suave">La web publicada tarda uno o dos minutos en mostrar el cambio.</p>' +
              '<p class="botones"><a class="boton" href="avances.html">Volver a Avances</a></p>';
          }, function (err) {
            del.disabled = false;
            del.textContent = "Borrar";
            document.getElementById("estado-borrado").innerHTML =
              '<div class="envio-error" role="alert"><p><strong>No se ha podido borrar.</strong></p><p>' + TFG.esc(err.message) + "</p></div>";
          });
        });
      }

      TFG.commentForm(document.getElementById("comentar-entrada"), {
        title: "Avance: " + e.title,
        url: location.href.split("#")[0]
      });
    }).catch(function (err) {
      TFG.fail(el, err);
    });
  };
})();
