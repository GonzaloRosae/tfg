/* Preguntas para Luis: cada pregunta con su propio formulario de comentarios, que llega por correo. */
(function () {
  "use strict";
  var TFG = window.TFG;

  function mailto(subject) {
    return "mailto:" + TFG.config.email + "?subject=" + encodeURIComponent(subject);
  }

  function answered(q) {
    return TFG.normalize(q.status) === "respondida";
  }

  function card(q, canEdit) {
    var body = String(q.body || "").trim();
    return '<article class="tarjeta pregunta" id="' + TFG.esc(q.slug) + '">' +
      "<h3>" + TFG.mdInline(q.title) + "</h3>" +
      '<div class="meta"><span>Preguntada el ' + TFG.dateTag(q.date) + "</span>" +
      TFG.badge(answered(q) ? "Respondida" : "Pendiente", answered(q) ? "respondida" : "pendiente") + "</div>" +
      (body ? '<div class="contexto prosa">' + TFG.md(body) + "</div>" : "") +
      (q.answer
        ? '<div class="respuesta"><p class="respuesta-titulo">Respuesta' +
          (q.answer_date ? " · " + TFG.dateTag(q.answer_date) : "") + "</p>" + TFG.md(q.answer) + "</div>"
        : "") +
      (q.missing ? '<p class="aviso aviso-error">No se encuentra el archivo <code>' + TFG.esc(q.path) + "</code>.</p>" : "") +
      '<div class="acciones">' +
      '<a class="boton boton-sec boton-peq" href="' + TFG.esc(mailto("TFG · Pregunta: " + q.title)) + '">Responder por correo</a>' +
      (canEdit ? TFG.gh.itemButtons("editar.html?tipo=pregunta&id=" + encodeURIComponent(q.slug), q.slug) : "") +
      "</div>" +
      (canEdit ? '<div class="estado-borrado" aria-live="polite"></div>' : "") +
      '<div class="comentar" data-pregunta="' + TFG.esc(q.slug) + '"></div>' +
      "</article>";
  }

  TFG.pages.preguntas = function () {
    var el = document.getElementById("preguntas");
    var canEdit = TFG.canEdit() && !!TFG.gh;

    document.getElementById("acciones").innerHTML =
      '<a class="boton" href="' + TFG.esc(mailto("TFG · Comentario sobre las preguntas")) + '">Enviar un comentario por correo</a>' +
      (canEdit ? '<a class="boton boton-sec" href="editar.html?tipo=pregunta">Nueva pregunta</a>' : "");

    if (canEdit) {
      document.getElementById("ayuda").innerHTML =
        "<ul>" +
        "<li><strong>Nueva pregunta</strong> abre el editor de la web.</li>" +
        "<li><strong>Editar</strong>, en cada pregunta, abre el editor con ella ya rellena. Para marcarla como respondida, escribe la respuesta de Luis: el estado y la fecha se ponen solos.</li>" +
        "<li><strong>Borrar</strong> la quita de la web. GitHub guarda una copia en el historial.</li>" +
        "<li>Los cambios tardan uno o dos minutos en verse en la web publicada.</li>" +
        "</ul>";
    }

    TFG.loadCollection("preguntas").then(function (list) {
      var pending = list.filter(function (q) { return !answered(q); });
      var done = list.filter(answered);
      var html = "";
      html += "<h2>Pendientes (" + pending.length + ")</h2>";
      var draw = function (q) { return card(q, canEdit); };
      html += pending.length ? '<div class="lista-preguntas">' + pending.map(draw).join("") + "</div>" : "<p>No hay preguntas pendientes.</p>";
      if (done.length) {
        html += "<h2>Respondidas (" + done.length + ")</h2>";
        html += '<div class="lista-preguntas">' + done.map(draw).join("") + "</div>";
      }
      el.innerHTML = html;

      if (canEdit) {
        TFG.gh.wireDeletes(el, {
          noun: "la pregunta",
          box: "article.pregunta",
          find: function (slug) {
            var q = list.filter(function (x) { return x.slug === slug; })[0];
            return q && { name: q.title, remove: function () { return TFG.gh.deleteItem("preguntas", q.file, q.title); } };
          },
          done: function (box, item) { box.outerHTML = TFG.gh.deletedNotice(item.name); }
        });
      }

      var base = location.href.split("#")[0];
      list.forEach(function (q) {
        TFG.commentForm(el.querySelector('[data-pregunta="' + CSS.escape(q.slug) + '"]'), {
          title: "Pregunta: " + q.title,
          url: base + "#" + q.slug
        });
      });
      TFG.highlightHash();
    }).catch(function (err) {
      TFG.fail(el, err);
    });
  };
})();
