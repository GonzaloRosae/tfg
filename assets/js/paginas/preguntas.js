/* Preguntas para Luis: cada pregunta con su hilo de comentarios y respuesta por correo. */
(function () {
  "use strict";
  var TFG = window.TFG;

  function template(today) {
    return [
      "---",
      'title: "¿Pregunta para Luis?"',
      'date: "' + today + '"',
      'status: "pendiente"',
      'answer: ""',
      'answer_date: ""',
      "---",
      "",
      "Contexto de la pregunta (opcional).",
      ""
    ].join("\n");
  }

  function manifestLine(today) {
    return '{ "file": "preguntas/' + today + '-pregunta-corta.md", "title": "¿Pregunta para Luis?", "date": "' + today + '", "status": "pendiente" },';
  }

  function mailto(subject) {
    return "mailto:" + TFG.config.email + "?subject=" + encodeURIComponent(subject);
  }

  function answered(q) {
    return TFG.normalize(q.status) === "respondida";
  }

  function card(q) {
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
      '<button type="button" class="boton boton-peq" data-hilo="' + TFG.esc(q.slug) + '" aria-expanded="false" aria-controls="hilo-' + TFG.esc(q.slug) + '">Ver comentarios y responder</button>' +
      '<a class="boton boton-sec boton-peq" href="' + TFG.esc(mailto("TFG · Pregunta: " + q.title)) + '">Responder por correo</a>' +
      '<a class="boton boton-sec boton-peq" href="' + TFG.esc(TFG.editUrl(q.path)) + '" target="_blank" rel="noopener">Editar en GitHub</a>' +
      "</div>" +
      '<div class="hilo" id="hilo-' + TFG.esc(q.slug) + '"></div>' +
      "</article>";
  }

  TFG.pages.preguntas = function () {
    var el = document.getElementById("preguntas");
    var today = TFG.today();

    document.getElementById("acciones").innerHTML =
      '<a class="boton" href="' + TFG.esc(mailto("TFG · Comentario sobre las preguntas")) + '">Enviar un comentario por correo</a>' +
      '<a class="boton boton-sec" href="' + TFG.esc(TFG.newFileUrl("content/preguntas", today + "-pregunta-corta.md", template(today))) +
      '" target="_blank" rel="noopener">Nueva pregunta</a>';

    document.getElementById("ayuda").innerHTML =
      "<p><strong>Para añadir una pregunta:</strong> pulsa <strong>Nueva pregunta</strong>, cambia el nombre del archivo, escribe la pregunta y pulsa <strong>Commit changes</strong>. " +
      "Si la plantilla no aparece, cópiala de aquí:</p>" +
      "<pre><code>" + TFG.esc(template(today)) + "</code></pre>" +
      '<p>Después, <a href="' + TFG.esc(TFG.editUrl("content/index.json")) + '" target="_blank" rel="noopener">edita content/index.json</a> y añade una línea al principio de la lista «preguntas», terminada en coma:</p>' +
      "<pre><code>" + TFG.esc(manifestLine(today)) + "</code></pre>" +
      "<p><strong>Para marcarla como respondida:</strong> pulsa <strong>Editar en GitHub</strong> en la pregunta y deja la cabecera así (la respuesta en una sola línea):</p>" +
      "<pre><code>" + TFG.esc('status: "respondida"\nanswer: "Texto de la respuesta."\nanswer_date: "' + today + '"') + "</code></pre>";

    function closeAll() {
      el.querySelectorAll("[data-hilo]").forEach(function (b) {
        b.setAttribute("aria-expanded", "false");
        b.textContent = "Ver comentarios y responder";
      });
      el.querySelectorAll(".hilo").forEach(function (h) { h.innerHTML = ""; });
    }

    function open(slug, scroll) {
      var button = el.querySelector('[data-hilo="' + CSS.escape(slug) + '"]');
      var host = document.getElementById("hilo-" + slug);
      if (!button || !host) return;
      closeAll();
      button.setAttribute("aria-expanded", "true");
      button.textContent = "Ocultar comentarios";
      TFG.mountComments(host, "preguntas/" + slug);
      // La dirección con #pregunta permite volver al mismo hilo tras iniciar sesión en GitHub.
      try { history.replaceState(null, "", location.pathname + location.search + "#" + slug); } catch (e) { /* sin historial */ }
      if (scroll) document.getElementById(slug).scrollIntoView({ block: "start" });
    }

    el.addEventListener("click", function (ev) {
      var b = ev.target.closest("[data-hilo]");
      if (!b) return;
      if (b.getAttribute("aria-expanded") === "true") {
        closeAll();
      } else {
        open(b.getAttribute("data-hilo"), false);
      }
    });

    TFG.loadCollection("preguntas").then(function (list) {
      var pending = list.filter(function (q) { return !answered(q); });
      var done = list.filter(answered);
      var html = "";
      html += "<h2>Pendientes (" + pending.length + ")</h2>";
      html += pending.length ? '<div class="lista-preguntas">' + pending.map(card).join("") + "</div>" : "<p>No hay preguntas pendientes.</p>";
      if (done.length) {
        html += "<h2>Respondidas (" + done.length + ")</h2>";
        html += '<div class="lista-preguntas">' + done.map(card).join("") + "</div>";
      }
      el.innerHTML = html;

      var hash = decodeURIComponent(location.hash.slice(1));
      if (hash && document.getElementById(hash)) open(hash, true);
    }).catch(function (err) {
      TFG.fail(el, err);
    });
  };
})();
