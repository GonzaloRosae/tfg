/*
 * Editor de la web (solo para el autor). Guarda directamente en GitHub con la clave
 * de este navegador (assets/js/editor.js).
 *
 *   editar.html                               nueva entrada de Avances
 *   editar.html?id=<archivo>                  editar una entrada de Avances
 *   editar.html?tipo=pregunta[&id=<archivo>]  nueva pregunta o editar una
 *   editar.html?tipo=decision[&id=<archivo>]  nueva decisión o editar una
 *   editar.html?tipo=referencia[&ref=<clave>] nueva referencia o editar una
 *   editar.html?tipo=pagina&id=metodologia    editar una página de texto
 */
(function () {
  "use strict";
  var TFG = window.TFG;
  var MD = window.TFGMarkdown;
  var PHASES = ["diseño", "grabación", "análisis", "redacción"];
  var NEW_TOKEN_URL = "https://github.com/settings/personal-access-tokens/new";

  /* ---------- Piezas de formulario ---------- */

  function oneLine(s) {
    return String(s || "").replace(/\s+/g, " ").trim();
  }

  function help(id, text) {
    return text ? '<p class="ayuda-campo" id="ayuda-' + id + '">' + text + "</p>" : "";
  }

  function described(id, text) {
    return text ? ' aria-describedby="ayuda-' + id + '"' : "";
  }

  function input(name, label, value, opts) {
    opts = opts || {};
    return '<div class="campo"><label for="f-' + name + '">' + label + "</label>" +
      '<input id="f-' + name + '" name="' + name + '" type="' + (opts.type || "text") + '"' +
      (opts.required ? " required" : "") + (opts.list ? ' list="' + opts.list + '"' : "") +
      ' value="' + TFG.esc(value == null ? "" : value) + '"' + described(name, opts.help) + ">" +
      help(name, opts.help) + "</div>";
  }

  function area(name, label, value, rows, opts) {
    opts = opts || {};
    return '<div class="campo"><label for="f-' + name + '">' + label + "</label>" +
      '<textarea id="f-' + name + '" name="' + name + '" rows="' + rows + '"' +
      (opts.big ? ' class="texto-largo"' : "") + described(name, opts.help) + ">" + TFG.esc(value || "") + "</textarea>" +
      help(name, opts.help) + "</div>";
  }

  function select(name, label, value, options) {
    var v = TFG.normalize(value);
    return '<div class="campo"><label for="f-' + name + '">' + label + '</label><select id="f-' + name + '" name="' + name + '">' +
      options.map(function (o) {
        return '<option value="' + TFG.esc(o[0]) + '"' + (TFG.normalize(o[0]) === v ? " selected" : "") + ">" + TFG.esc(o[1]) + "</option>";
      }).join("") + "</select></div>";
  }

  function row(html) {
    return '<div class="fila-campos">' + html + "</div>";
  }

  function val(form, name) {
    var f = form.elements.namedItem(name);
    return f ? f.value : "";
  }

  var MD_HELP = "Markdown: <code>**negrita**</code>, <code>*cursiva*</code>, listas con guiones, <code>## Subtítulo</code> y enlaces como " +
    "<code>[texto](metodologia.html)</code>. Los símbolos del AFI se escriben tal cual.";
  var ISO = /^\d{4}-\d{2}-\d{2}$/;

  /* ---------- Tipos de contenido ---------- */

  var TYPES = {
    avance: {
      kind: "avances", list: "avances.html", crumb: "Avances", nav: "avances",
      nuevo: "Nueva entrada", editar: "Editar entrada", publicar: "Publicar entrada", nombre: "la entrada",
      otra: "Escribir otra entrada", hecho: "Entrada publicada",
      view: function (slug) { return "entrada.html?id=" + encodeURIComponent(slug); },
      fields: function (d, body, ctx) {
        var docIds = TFG.toArray(d.documents);
        var known = ctx.docs.map(function (x) { return x.id; });
        var docChecks = ctx.docs.map(function (x) {
          return '<label class="casilla"><input type="checkbox" name="documents" value="' + TFG.esc(x.id) + '"' +
            (docIds.indexOf(x.id) !== -1 ? " checked" : "") + "> " + TFG.mdInline(x.title) + "</label>";
        }).concat(docIds.filter(function (id) { return known.indexOf(id) === -1; }).map(function (id) {
          return '<label class="casilla"><input type="checkbox" name="documents" value="' + TFG.esc(id) + '" checked> ' +
            TFG.esc(id) + ' <span class="texto-suave">(no está en la lista de documentos)</span></label>';
        })).join("");
        return input("title", "Título", d.title, { required: true }) +
          row(input("date", "Fecha", d.date || TFG.today(), { type: "date", required: true }) +
            select("phase", "Fase", d.phase || "diseño", PHASES.map(function (p) { return [p, TFG.phaseLabel(p)]; }))) +
          input("tags", "Etiquetas", TFG.toArray(d.tags).join(", "), { help: "Separadas por comas, por ejemplo: reunión, metodología" }) +
          area("summary", "Resumen", d.summary, 2, { help: "Una o dos frases. Sale en la lista de Avances y en el inicio." }) +
          (docChecks ? '<fieldset class="campo"><legend>Documentos relacionados</legend>' + docChecks + "</fieldset>" : "") +
          area("body", "Texto", body, 18, { big: true, help: MD_HELP });
      },
      read: function (form, data) {
        data.title = oneLine(val(form, "title"));
        data.date = val(form, "date");
        data.phase = val(form, "phase");
        data.tags = TFG.toArray(val(form, "tags").replace(/[\[\]]/g, ""));
        data.summary = oneLine(val(form, "summary"));
        data.documents = [].slice.call(form.querySelectorAll('input[name="documents"]:checked')).map(function (i) { return i.value; });
        return { data: data, body: val(form, "body") };
      },
      check: function (e) {
        return !e.data.title || !ISO.test(e.data.date) ? "Falta el título o la fecha." : "";
      },
      preview: function (e) {
        return '<div class="meta">' + TFG.dateTag(e.data.date) + TFG.phaseChip(e.data.phase) + "</div>" +
          "<h2>" + TFG.mdInline(e.data.title || "(sin título)") + "</h2>" +
          (e.data.summary ? '<p class="entradilla">' + TFG.mdInline(e.data.summary) + "</p>" : "") +
          '<div class="prosa">' + TFG.md(e.body) + "</div>";
      }
    },

    pregunta: {
      kind: "preguntas", list: "preguntas.html", crumb: "Preguntas", nav: "preguntas",
      nuevo: "Nueva pregunta", editar: "Editar pregunta", publicar: "Publicar pregunta", nombre: "la pregunta",
      otra: "Escribir otra pregunta", hecho: "Pregunta publicada",
      view: function (slug) { return "preguntas.html#" + encodeURIComponent(slug); },
      fields: function (d, body) {
        return area("title", "Pregunta", d.title, 2, { help: "En una o dos líneas. Sale como título de la pregunta." }) +
          row(input("date", "Fecha", d.date || TFG.today(), { type: "date", required: true }) +
            select("status", "Estado", d.status || "pendiente", [["pendiente", "Pendiente"], ["respondida", "Respondida"]])) +
          area("body", "Contexto (opcional)", body, 5, { help: MD_HELP }) +
          area("answer", "Respuesta de Luis", d.answer, 3, {
            help: "Se guarda en un solo párrafo. Al escribirla, el estado pasa a «Respondida» y se pone la fecha de hoy."
          }) +
          input("answer_date", "Fecha de la respuesta", d.answer_date, { type: "date" });
      },
      wire: function (form) {
        // Escribir una respuesta marca la pregunta como respondida, con la fecha de hoy si no hay otra.
        form.elements.namedItem("answer").addEventListener("input", function () {
          if (!this.value.trim()) return;
          form.elements.namedItem("status").value = "respondida";
          var ad = form.elements.namedItem("answer_date");
          if (!ad.value) ad.value = TFG.today();
        });
      },
      read: function (form, data) {
        data.title = oneLine(val(form, "title"));
        data.date = val(form, "date");
        data.status = val(form, "status");
        data.answer = oneLine(val(form, "answer"));
        data.answer_date = val(form, "answer_date");
        return { data: data, body: val(form, "body") };
      },
      check: function (e) {
        return !e.data.title || !ISO.test(e.data.date) ? "Falta la pregunta o la fecha." : "";
      },
      preview: function (e) {
        var done = TFG.normalize(e.data.status) === "respondida";
        return "<h3>" + TFG.mdInline(e.data.title || "(sin pregunta)") + "</h3>" +
          '<div class="meta"><span>Preguntada el ' + TFG.dateTag(e.data.date) + "</span>" +
          TFG.badge(done ? "Respondida" : "Pendiente", done ? "respondida" : "pendiente") + "</div>" +
          (e.body.trim() ? '<div class="contexto prosa">' + TFG.md(e.body) + "</div>" : "") +
          (e.data.answer ? '<div class="respuesta"><p class="respuesta-titulo">Respuesta' +
            (e.data.answer_date ? " · " + TFG.dateTag(e.data.answer_date) : "") + "</p>" + TFG.md(e.data.answer) + "</div>" : "");
      }
    },

    decision: {
      kind: "decisiones", list: "decisiones.html", crumb: "Decisiones", nav: "decisiones",
      nuevo: "Nueva decisión", editar: "Editar decisión", publicar: "Publicar decisión", nombre: "la decisión",
      otra: "Escribir otra decisión", hecho: "Decisión publicada",
      view: function (slug) { return "decisiones.html#" + encodeURIComponent(slug); },
      fields: function (d, body) {
        return input("title", "Decisión", d.title, { required: true }) +
          row(input("date", "Fecha", d.date || TFG.today(), { type: "date", required: true }) +
            select("who", "Decidido por", d.who || "ambos", [["Gonzalo", "Gonzalo"], ["Luis", "Luis"], ["ambos", "Ambos"]])) +
          area("rationale", "Motivo", d.rationale, 2, { help: "En una o dos frases. Se guarda en un solo párrafo." }) +
          area("body", "Detalles (opcional)", body, 5, { help: MD_HELP });
      },
      read: function (form, data) {
        data.title = oneLine(val(form, "title"));
        data.date = val(form, "date");
        data.who = val(form, "who");
        data.rationale = oneLine(val(form, "rationale"));
        return { data: data, body: val(form, "body") };
      },
      check: function (e) {
        return !e.data.title || !ISO.test(e.data.date) ? "Falta la decisión o la fecha." : "";
      },
      preview: function (e) {
        return '<div class="meta">' + TFG.dateTag(e.data.date) + TFG.badge(TFG.capitalize(e.data.who), "quien") + "</div>" +
          "<h2>" + TFG.mdInline(e.data.title || "(sin título)") + "</h2>" +
          (e.data.rationale ? "<p>" + TFG.mdInline(e.data.rationale) + "</p>" : "") +
          (e.body.trim() ? '<div class="prosa">' + TFG.md(e.body) + "</div>" : "");
      }
    },

    pagina: {
      list: "index.html", editar: "Editar página",
      fields: function (d, body) {
        return input("title", "Título", d.title, { required: true }) +
          input("updated", "Actualizado el", TFG.today(), {
            type: "date", help: "Se pone la fecha de hoy. Antes ponía: " + (d.updated ? TFG.esc(TFG.formatDate(d.updated)) : "nada") + "."
          }) +
          area("summary", "Entradilla", d.summary, 2, { help: "Una o dos frases debajo del título." }) +
          area("body", "Texto", body, 28, { big: true, help: MD_HELP + " Para enlazar a una sección de esta página, cada <code>## Subtítulo</code> tiene su ancla." });
      },
      read: function (form, data) {
        data.title = oneLine(val(form, "title"));
        data.updated = val(form, "updated");
        data.summary = oneLine(val(form, "summary"));
        if (!data.summary) delete data.summary;
        if (!data.updated) delete data.updated;
        return { data: data, body: val(form, "body") };
      },
      check: function (e) {
        return !e.data.title ? "Falta el título." : "";
      },
      preview: function (e) {
        return "<h1>" + TFG.mdInline(e.data.title || "") + "</h1>" +
          (e.data.updated ? '<p class="meta">Actualizado el ' + TFG.dateTag(e.data.updated) + "</p>" : "") +
          (e.data.summary ? '<p class="entradilla">' + TFG.mdInline(e.data.summary) + "</p>" : "") +
          '<div class="prosa">' + TFG.md(e.body) + "</div>";
      }
    },

    referencia: {
      list: "bibliografia.html", crumb: "Bibliografía", nav: "bibliografia",
      nuevo: "Nueva referencia", editar: "Editar referencia", publicar: "Añadir referencia", nombre: "la referencia",
      otra: "Añadir otra referencia", hecho: "Referencia añadida",
      fields: function (r, body, ctx) {
        return '<datalist id="temas">' + ctx.themes.map(function (t) { return '<option value="' + TFG.esc(t) + '">'; }).join("") + "</datalist>" +
          input("theme", "Tema", r.theme || ctx.themes[0] || "", { list: "temas", help: "Elige uno de la lista o escribe uno nuevo: se añadirá a los temas." }) +
          input("authors", "Autores", r.authors, { required: true, help: "Como en el resto: <code>Apellido, N.</code> o <code>Apellido, N. y Apellido, N.</code>" }) +
          row(input("year", "Año", r.year, { required: true }) +
            select("status", "Estado", r.status || "por completar", [["verificada", "Verificada"], ["por completar", "Por completar"]])) +
          input("title", "Título", r.title, { required: true }) +
          input("source", "Publicación", r.source, { help: "Revista, volumen(número), páginas; o editorial; o tipo de trabajo." }) +
          row(input("doi", "DOI", r.doi, { help: "Solo el número, por ejemplo <code>10.3989/loquens.2020.067</code>." }) +
            input("url", "Enlace", r.url, { type: "url", help: "Solo si no tiene DOI." })) +
          area("note", "Nota", r.note, 2, { help: "Por qué importa, en una línea. Se guarda en un solo párrafo." }) +
          '<p class="ayuda-campo">No inventes datos: si falta algo, déjalo vacío y marca «Por completar».</p>';
      },
      read: function (form, data) {
        ["theme", "authors", "year", "title", "source", "url", "status"].forEach(function (k) { data[k] = oneLine(val(form, k)); });
        data.doi = oneLine(val(form, "doi")).replace(/^https?:\/\/(dx\.)?doi\.org\//i, "");
        data.note = oneLine(val(form, "note"));
        return { data: data, body: "" };
      },
      check: function (e) {
        return !e.data.authors || !e.data.year || !e.data.title ? "Faltan los autores, el año o el título." : "";
      },
      preview: function (e) {
        var r = e.data;
        var end = function (t) { t = String(t || "").trim(); return /[.?!]$/.test(t) ? t : t + "."; };
        return '<ul class="referencias"><li>' + TFG.esc(r.authors) + " (" + TFG.esc(r.year) + "). " + TFG.mdInline(end(r.title)) +
          (r.source ? " <em>" + TFG.mdInline(end(r.source)) + "</em>" : "") +
          (r.doi ? " https://doi.org/" + TFG.esc(r.doi) : r.url ? " " + TFG.esc(r.url) : "") +
          (TFG.normalize(r.status) === "por completar" ? TFG.badge("por completar") : "") +
          (r.note ? '<span class="nota">' + TFG.mdInline(r.note) + "</span>" : "") + "</li></ul>" +
          (r.theme ? '<p class="texto-suave">Tema: ' + TFG.esc(r.theme) + "</p>" : "");
      }
    }
  };

  /* ---------- Pantallas ---------- */

  function setupHTML() {
    return "<h1>Activar la edición desde la web</h1>" +
      '<p class="entradilla">Para guardar cambios desde aquí, la web necesita una clave de GitHub que solo tú tienes. Se pega una vez y se guarda únicamente en este navegador.</p>' +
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

  function footerHTML() {
    return '<p class="texto-suave sesion-edicion">La edición desde la web está activada en este navegador. ' +
      '<button type="button" class="enlace" id="b-desactivar">Desactivar</button></p>';
  }

  function busy(form, on, label) {
    [].forEach.call(form.querySelectorAll("button"), function (b) { b.disabled = on; });
    var main = form.querySelector('button[type="submit"]');
    if (on) { main.dataset.label = main.textContent; main.textContent = label; }
    else if (main.dataset.label) main.textContent = main.dataset.label;
  }

  function showError(form, err, what) {
    form.querySelector(".form-estado").innerHTML =
      '<div class="envio-error" role="alert"><p><strong>No se ha podido ' + (what || "guardar") + ".</strong></p><p>" +
      TFG.esc(err.message || err) + "</p></div>";
  }

  function done(el, title, html) {
    el.innerHTML = "<h1>" + TFG.esc(title) + "</h1>" +
      '<div class="envio-ok" role="status">' + html + "</div>" +
      '<p class="texto-suave">La web publicada tarda uno o dos minutos en mostrar el cambio. Si no lo ves, espera un poco y recarga.</p>';
    window.scrollTo(0, 0);
  }

  function githubLink(url) {
    return '<a class="boton boton-sec" href="' + TFG.esc(url) + '" target="_blank" rel="noopener">Ver el cambio en GitHub</a>';
  }

  /* ---------- Arranque ---------- */

  var tipo = TFG.param("tipo") || "avance";
  if (!TYPES[tipo]) tipo = "avance";
  var T = TYPES[tipo];
  if (tipo === "pagina") {
    var pg = TFG.gh.pages[TFG.param("id")];
    if (pg) { T.list = T.view = pg.href; T.nav = pg.nav; T.crumb = null; }
  }
  // La sección marcada en el menú es la del contenido que se edita.
  if (T.nav) document.body.setAttribute("data-nav", T.nav);

  // Carga lo que hace falta para el formulario: { data, body, ctx, original, path }.
  function load(gh, id) {
    if (tipo === "referencia") {
      return gh.readFile("data/bibliografia.json").then(function (text) {
        var b = JSON.parse(text);
        var refs = b.references || [];
        var themes = (b.themes || []).slice();
        refs.forEach(function (r) { if (r.theme && themes.indexOf(r.theme) === -1) themes.push(r.theme); });
        var original = null;
        var key = TFG.param("ref");
        if (key) {
          original = refs.filter(function (r) { return gh.refKey(r) === key; })[0];
          if (!original) throw new Error("No encuentro esa referencia en GitHub. Puede que se haya cambiado o borrado: vuelve a la bibliografía y recarga.");
        }
        return { data: Object.assign({}, original || {}), body: "", ctx: { themes: themes }, original: original, path: "data/bibliografia.json" };
      });
    }
    if (tipo === "pagina") {
      var pg = gh.pages[id];
      if (!pg) return Promise.reject(new Error("Esta página no se puede editar desde la web."));
      return gh.readFile(pg.path).then(function (text) {
        var fm = MD.frontmatter(text);
        return { data: fm.data, body: fm.body, ctx: {}, path: pg.path };
      });
    }
    var path = id ? "content/" + T.kind + "/" + id + ".md" : null;
    return Promise.all([
      path ? gh.readFile(path) : Promise.resolve(null),
      tipo === "avance" ? TFG.loadDocuments().catch(function () { return []; }) : Promise.resolve([])
    ]).then(function (res) {
      var fm = res[0] === null ? { data: {}, body: "" } : MD.frontmatter(res[0]);
      var latest = TFG.latestVersions(res[1]);
      return { data: fm.data, body: fm.body, ctx: { docs: Object.keys(latest).map(function (k) { return latest[k]; }) }, path: path };
    });
  }

  TFG.pages.editar = function () {
    var el = document.getElementById("editor");
    var gh = TFG.gh;
    var id = TFG.param("id");
    var isNew = tipo === "referencia" ? !TFG.param("ref") : !id;
    var canDelete = !isNew && tipo !== "pagina";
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

    var heading = isNew ? T.nuevo : T.editar;
    TFG.setTitle(heading);

    load(gh, id).then(function (st) {
      var cancelHref = isNew || tipo === "referencia" || tipo === "pagina" ? T.list
        : T.view(id);
      if (tipo === "pagina") {
        heading = "Editar «" + (st.data.title || id) + "»";
        TFG.setTitle(heading);
      }

      el.innerHTML =
        '<p class="migas"><a href="' + TFG.esc(T.list) + '">← ' + TFG.esc(T.crumb || st.data.title || "Volver") + "</a></p>" +
        "<h1>" + TFG.esc(heading) + "</h1>" +
        (st.path && !isNew ? '<p class="texto-suave">Archivo: <code>' + TFG.esc(st.path) + "</code></p>" : "") +
        '<form id="form-entrada" class="form-editor" novalidate>' +
        T.fields(st.data, st.body, st.ctx) +
        '<div class="botones">' +
        '<button class="boton" type="submit">' + (isNew ? T.publicar : "Guardar cambios") + "</button>" +
        '<button class="boton boton-sec" type="button" id="b-vista">Vista previa</button>' +
        '<a class="boton boton-sec" href="' + TFG.esc(cancelHref) + '">Cancelar</a>' +
        (canDelete ? '<button class="boton boton-peligro" type="button" id="b-borrar">Borrar ' + T.nombre.replace(/^la /, "") + "</button>" : "") +
        "</div>" +
        '<div class="form-estado" aria-live="polite"></div>' +
        '<section id="vista" class="vista-previa" hidden aria-label="Vista previa"></section>' +
        "</form>" + footerHTML();

      var form = document.getElementById("form-entrada");
      var vista = document.getElementById("vista");
      var status = form.querySelector(".form-estado");
      function current() { return T.read(form, Object.assign({}, st.data)); }

      form.addEventListener("input", function () { dirty = true; });
      if (T.wire) T.wire(form);

      document.getElementById("b-vista").addEventListener("click", function () {
        if (!vista.hidden) { vista.hidden = true; this.textContent = "Vista previa"; return; }
        vista.innerHTML = '<p class="texto-suave">Vista previa</p>' + T.preview(current());
        vista.hidden = false;
        this.textContent = "Ocultar vista previa";
      });

      form.addEventListener("submit", function (ev) {
        ev.preventDefault();
        var e = current();
        status.innerHTML = "";
        var problem = T.check(e);
        if (problem) {
          status.innerHTML = '<p class="envio-aviso">' + TFG.esc(problem) + "</p>";
          return;
        }
        busy(form, true, "Guardando…");
        var saving;
        if (tipo === "referencia") saving = gh.saveReference(st.original, e.data);
        else if (tipo === "pagina") saving = gh.savePage(st.path, e.data, e.body);
        else saving = gh.saveItem(T.kind, { file: isNew ? null : T.kind + "/" + id + ".md", data: e.data, body: e.body });

        saving.then(function (res) {
          dirty = false;
          TFG.resetCache();
          var name = tipo === "referencia" ? gh.refLabel(e.data) : e.data.title;
          var viewHref = tipo === "referencia" || tipo === "pagina" ? T.list : T.view(res.slug);
          var newHref = "editar.html" + (tipo === "avance" ? "" : "?tipo=" + tipo);
          done(el, isNew ? T.hecho : "Cambios guardados",
            "<p>«" + TFG.esc(name) + "» está guardada en GitHub.</p>" +
            '<p class="botones"><a class="boton" href="' + TFG.esc(viewHref) + '">Ver en la web</a>' +
            (tipo === "pagina" ? "" : '<a class="boton boton-sec" href="' + TFG.esc(newHref) + '">' + T.otra + "</a>") +
            githubLink(res.url) + "</p>");
        }, function (err) {
          busy(form, false);
          showError(form, err);
        });
      });

      var del = document.getElementById("b-borrar");
      if (del) {
        del.addEventListener("click", function () {
          var name = tipo === "referencia" ? gh.refLabel(st.data) : st.data.title || id;
          if (!window.confirm("¿Borrar " + T.nombre + " «" + name + "»? Desaparecerá de la web (GitHub guarda una copia en el historial).")) return;
          busy(form, true, "Borrando…");
          var deleting = tipo === "referencia"
            ? gh.deleteReference(st.original)
            : gh.deleteItem(T.kind, T.kind + "/" + id + ".md", st.data.title);
          deleting.then(function () {
            dirty = false;
            TFG.resetCache();
            done(el, "Borrado", "<p>«" + TFG.esc(name) + "» se ha borrado.</p>" +
              '<p class="botones"><a class="boton" href="' + TFG.esc(T.list) + '">Volver a ' + TFG.esc(T.crumb) + "</a></p>");
          }, function (err) {
            busy(form, false);
            showError(form, err, "borrar");
          });
        });
      }

      document.getElementById("b-desactivar").addEventListener("click", function () {
        if (!window.confirm("¿Desactivar la edición en este navegador? Para volver a activarla tendrás que pegar la clave otra vez.")) return;
        gh.clearToken();
        dirty = false;
        location.href = T.list;
      });
    }).catch(function (err) {
      TFG.fail(el, err);
    });
  };
})();
