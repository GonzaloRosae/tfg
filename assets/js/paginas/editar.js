/*
 * Editor de entradas de Avances: editar.html (nueva) y editar.html?id=<archivo> (editar).
 * Guarda directamente en GitHub con la clave de este navegador (assets/js/editor.js).
 */
(function () {
  "use strict";
  var TFG = window.TFG;
  var MD = window.TFGMarkdown;
  var PHASES = ["diseño", "grabación", "análisis", "redacción"];
  var NEW_TOKEN_URL = "https://github.com/settings/personal-access-tokens/new";

  function setupHTML() {
    return "<h1>Activar la edición desde la web</h1>" +
      '<p class="entradilla">Para guardar entradas desde aquí, la web necesita una clave de GitHub que solo tú tienes. Se pega una vez y se guarda únicamente en este navegador.</p>' +
      '<ol class="pasos">' +
      '<li>Abre <a href="' + NEW_TOKEN_URL + '" target="_blank" rel="noopener">la página de GitHub para crear una clave</a> (con la sesión de GonzaloRosae iniciada).</li>' +
      "<li>En <strong>Token name</strong> escribe, por ejemplo, <code>Web del TFG</code>, y en <strong>Expiration</strong> elige la duración que prefieras (cuando caduque, se crea otra).</li>" +
      "<li>En <strong>Repository access</strong> elige <strong>Only select repositories</strong> y marca <code>GonzaloRosae/tfg</code>.</li>" +
      "<li>En <strong>Permissions → Repository permissions</strong>, pon <strong>Contents</strong> en <strong>Read and write</strong>.</li>" +
      "<li>Pulsa <strong>Generate token</strong>, copia la clave (empieza por <code>github_pat_</code>) y pégala aquí:</li>" +
      "</ol>" +
      '<form id="form-clave" class="form-editor">' +
      '<div class="campo"><label for="clave">Clave de GitHub</label>' +
      '<input id="clave" type="password" autocomplete="off" spellcheck="false" required></div>' +
      '<div class="botones"><button class="boton" type="submit">Guardar la clave</button></div>' +
      '<div class="form-estado" aria-live="polite"></div>' +
      "</form>" +
      '<p class="texto-suave">Usa esta página solo en tus propios dispositivos: la clave permite cambiar el repositorio. Si la pierdes o sospechas que alguien la tiene, bórrala en GitHub (Settings → Developer settings → Personal access tokens).</p>';
  }

  function formHTML(isNew, d, body, docs) {
    var docIds = TFG.toArray(d.documents);
    var known = docs.map(function (x) { return x.id; });
    var docChecks = docs.map(function (x) {
      return '<label class="casilla"><input type="checkbox" name="documents" value="' + TFG.esc(x.id) + '"' +
        (docIds.indexOf(x.id) !== -1 ? " checked" : "") + "> " + TFG.mdInline(x.title) + "</label>";
    }).concat(docIds.filter(function (id) { return known.indexOf(id) === -1; }).map(function (id) {
      return '<label class="casilla"><input type="checkbox" name="documents" value="' + TFG.esc(id) + '" checked> ' +
        TFG.esc(id) + ' <span class="texto-suave">(no está en la lista de documentos)</span></label>';
    })).join("");

    var phase = TFG.normalize(d.phase || "diseño");
    return '<form id="form-entrada" class="form-editor" novalidate>' +
      '<div class="campo"><label for="f-title">Título</label>' +
      '<input id="f-title" name="title" type="text" required value="' + TFG.esc(d.title || "") + '"></div>' +
      '<div class="fila-campos">' +
      '<div class="campo"><label for="f-date">Fecha</label>' +
      '<input id="f-date" name="date" type="date" required value="' + TFG.esc(d.date || TFG.today()) + '"></div>' +
      '<div class="campo"><label for="f-phase">Fase</label><select id="f-phase" name="phase">' +
      PHASES.map(function (p) {
        return '<option value="' + p + '"' + (TFG.normalize(p) === phase ? " selected" : "") + ">" + TFG.esc(TFG.phaseLabel(p)) + "</option>";
      }).join("") + "</select></div>" +
      "</div>" +
      '<div class="campo"><label for="f-tags">Etiquetas</label>' +
      '<input id="f-tags" name="tags" type="text" value="' + TFG.esc(TFG.toArray(d.tags).join(", ")) + '" aria-describedby="ayuda-tags">' +
      '<p class="ayuda-campo" id="ayuda-tags">Separadas por comas, por ejemplo: reunión, metodología</p></div>' +
      '<div class="campo"><label for="f-summary">Resumen</label>' +
      '<textarea id="f-summary" name="summary" rows="2" aria-describedby="ayuda-resumen">' + TFG.esc(d.summary || "") + "</textarea>" +
      '<p class="ayuda-campo" id="ayuda-resumen">Una o dos frases. Sale en la lista de Avances y en el inicio.</p></div>' +
      (docChecks ? '<fieldset class="campo"><legend>Documentos relacionados</legend>' + docChecks + "</fieldset>" : "") +
      '<div class="campo"><label for="f-body">Texto</label>' +
      '<textarea id="f-body" name="body" rows="18" class="texto-largo" aria-describedby="ayuda-texto">' + TFG.esc(body || "") + "</textarea>" +
      '<p class="ayuda-campo" id="ayuda-texto">Markdown: <code>**negrita**</code>, <code>*cursiva*</code>, listas con guiones, <code>## Subtítulo</code> y enlaces como <code>[texto](metodologia.html)</code>. Los símbolos del AFI se escriben tal cual.</p></div>' +
      '<div class="botones">' +
      '<button class="boton" type="submit">' + (isNew ? "Publicar entrada" : "Guardar cambios") + "</button>" +
      '<button class="boton boton-sec" type="button" id="b-vista">Vista previa</button>' +
      '<a class="boton boton-sec" href="' + (isNew ? "avances.html" : "entrada.html?id=" + encodeURIComponent(TFG.param("id"))) + '">Cancelar</a>' +
      (isNew ? "" : '<button class="boton boton-peligro" type="button" id="b-borrar">Borrar entrada</button>') +
      "</div>" +
      '<div class="form-estado" aria-live="polite"></div>' +
      '<section id="vista" class="vista-previa" hidden aria-label="Vista previa"></section>' +
      "</form>";
  }

  function footerHTML() {
    return '<p class="texto-suave sesion-edicion">La edición desde la web está activada en este navegador. ' +
      '<button type="button" class="enlace" id="b-desactivar">Desactivar</button></p>';
  }

  function oneLine(s) {
    return String(s || "").replace(/\s+/g, " ").trim();
  }

  function readForm(form, original) {
    function val(name) { return form.elements.namedItem(name).value; }
    var data = Object.assign({}, original);
    data.title = oneLine(val("title"));
    data.date = val("date");
    data.phase = val("phase");
    data.tags = TFG.toArray(val("tags").replace(/[\[\]]/g, ""));
    data.summary = oneLine(val("summary"));
    data.documents = [].slice.call(form.querySelectorAll('input[name="documents"]:checked')).map(function (i) { return i.value; });
    return { data: data, body: val("body") };
  }

  function busy(form, on, label) {
    [].forEach.call(form.querySelectorAll("button"), function (b) { b.disabled = on; });
    var main = form.querySelector('button[type="submit"]');
    if (on) { main.dataset.label = main.textContent; main.textContent = label; }
    else if (main.dataset.label) main.textContent = main.dataset.label;
  }

  function showError(form, err) {
    form.querySelector(".form-estado").innerHTML =
      '<div class="envio-error" role="alert"><p><strong>No se ha podido guardar.</strong></p><p>' + TFG.esc(err.message || err) + "</p></div>";
  }

  function done(el, title, html) {
    el.innerHTML = "<h1>" + TFG.esc(title) + "</h1>" +
      '<div class="envio-ok" role="status">' + html + "</div>" +
      '<p class="texto-suave">La web publicada tarda uno o dos minutos en mostrar el cambio. Si no lo ves, espera un poco y recarga.</p>';
    window.scrollTo(0, 0);
  }

  TFG.pages.editar = function () {
    var el = document.getElementById("editor");
    var gh = TFG.gh;
    var id = TFG.param("id");
    var isNew = !id;
    var dirty = false;

    window.addEventListener("beforeunload", function (ev) {
      if (dirty) { ev.preventDefault(); ev.returnValue = ""; }
    });

    if (!gh.canEdit()) {
      TFG.setTitle("Activar la edición");
      el.innerHTML = setupHTML();
      var fk = document.getElementById("form-clave");
      fk.addEventListener("submit", function (ev) {
        ev.preventDefault();
        var value = fk.querySelector("#clave").value.trim();
        var status = fk.querySelector(".form-estado");
        if (!value) return;
        gh.setToken(value);
        status.innerHTML = '<p class="envio-aviso">Comprobando la clave…</p>';
        gh.check().then(function () {
          location.reload();
        }, function (err) {
          gh.clearToken();
          status.innerHTML = '<div class="envio-error" role="alert"><p><strong>La clave no funciona.</strong></p><p>' + TFG.esc(err.message) + "</p></div>";
        });
      });
      return;
    }

    TFG.setTitle(isNew ? "Nueva entrada" : "Editar entrada");
    var path = "content/avances/" + id + ".md";

    Promise.all([
      isNew ? Promise.resolve(null) : gh.readFile(path),
      TFG.loadDocuments().catch(function () { return []; })
    ]).then(function (res) {
      var fm = res[0] === null ? { data: {}, body: "" } : MD.frontmatter(res[0]);
      var latest = TFG.latestVersions(res[1]);
      var docs = Object.keys(latest).map(function (k) { return latest[k]; });

      el.innerHTML =
        '<p class="migas"><a href="avances.html">← Avances</a></p>' +
        "<h1>" + (isNew ? "Nueva entrada" : "Editar entrada") + "</h1>" +
        (isNew ? "" : '<p class="texto-suave">Archivo: <code>' + TFG.esc(path) + "</code></p>") +
        formHTML(isNew, fm.data, fm.body, docs) + footerHTML();

      var form = document.getElementById("form-entrada");
      var vista = document.getElementById("vista");
      var status = form.querySelector(".form-estado");

      form.addEventListener("input", function () { dirty = true; });

      document.getElementById("b-vista").addEventListener("click", function () {
        if (!vista.hidden) { vista.hidden = true; this.textContent = "Vista previa"; return; }
        var e = readForm(form, fm.data);
        vista.innerHTML = '<p class="texto-suave">Vista previa</p>' +
          '<div class="meta">' + TFG.dateTag(e.data.date) + TFG.phaseChip(e.data.phase) + "</div>" +
          "<h2>" + TFG.mdInline(e.data.title || "(sin título)") + "</h2>" +
          (e.data.summary ? '<p class="entradilla">' + TFG.mdInline(e.data.summary) + "</p>" : "") +
          '<div class="prosa">' + TFG.md(e.body) + "</div>";
        vista.hidden = false;
        this.textContent = "Ocultar vista previa";
      });

      form.addEventListener("submit", function (ev) {
        ev.preventDefault();
        var e = readForm(form, fm.data);
        status.innerHTML = "";
        if (!e.data.title || !/^\d{4}-\d{2}-\d{2}$/.test(e.data.date)) {
          status.innerHTML = '<p class="envio-aviso">Falta el título o la fecha.</p>';
          return;
        }
        busy(form, true, "Guardando…");
        gh.saveEntry({ file: isNew ? null : "avances/" + id + ".md", data: e.data, body: e.body }).then(function (res) {
          dirty = false;
          TFG.resetCache();
          done(el, isNew ? "Entrada publicada" : "Cambios guardados",
            "<p>«" + TFG.esc(e.data.title) + "» está guardada en GitHub.</p>" +
            '<p class="botones"><a class="boton" href="entrada.html?id=' + encodeURIComponent(res.slug) + '">Ver la entrada</a>' +
            '<a class="boton boton-sec" href="editar.html">Escribir otra entrada</a>' +
            '<a class="boton boton-sec" href="' + TFG.esc(res.url) + '" target="_blank" rel="noopener">Ver el cambio en GitHub</a></p>');
        }, function (err) {
          busy(form, false);
          showError(form, err);
        });
      });

      var del = document.getElementById("b-borrar");
      if (del) {
        del.addEventListener("click", function () {
          if (!window.confirm("¿Borrar la entrada «" + (fm.data.title || id) + "»? Desaparecerá de la web (GitHub guarda una copia en el historial).")) return;
          busy(form, true, "Borrando…");
          gh.deleteEntry("avances/" + id + ".md", fm.data.title).then(function () {
            dirty = false;
            TFG.resetCache();
            done(el, "Entrada borrada", "<p>«" + TFG.esc(fm.data.title || id) + "» se ha borrado.</p>" +
              '<p class="botones"><a class="boton" href="avances.html">Volver a Avances</a></p>');
          }, function (err) {
            busy(form, false);
            showError(form, err);
          });
        });
      }

      document.getElementById("b-desactivar").addEventListener("click", function () {
        if (!window.confirm("¿Desactivar la edición en este navegador? Para volver a activarla tendrás que pegar la clave otra vez.")) return;
        gh.clearToken();
        dirty = false;
        location.href = "avances.html";
      });
    }).catch(function (err) {
      TFG.fail(el, err);
    });
  };
})();
