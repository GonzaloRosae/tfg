/* Avances: lista de entradas con filtros por fase y etiqueta. */
(function () {
  "use strict";
  var TFG = window.TFG;

  var PHASE_ORDER = ["diseno", "grabacion", "analisis", "redaccion"];

  function template(today) {
    return [
      "---",
      'title: "Título de la entrada"',
      'date: "' + today + '"',
      'phase: "diseño"',
      "tags: [etiqueta, otra etiqueta]",
      'summary: "Resumen de una o dos frases."',
      "documents: []",
      "---",
      "",
      "Texto de la entrada. Puedes usar **negrita**, *cursiva*, listas con guiones y enlaces.",
      ""
    ].join("\n");
  }

  function manifestLine(today) {
    return '{ "file": "avances/' + today + '-titulo-corto.md", "title": "Título de la entrada", "date": "' + today +
      '", "phase": "diseño", "tags": ["etiqueta", "otra etiqueta"], "summary": "Resumen de una o dos frases." },';
  }

  function tagHref(tag) {
    return "avances.html?etiqueta=" + encodeURIComponent(tag);
  }

  function card(e, canEdit) {
    return '<li class="tarjeta entrada" data-slug="' + TFG.esc(e.slug) + '">' +
      '<div class="meta">' + TFG.dateTag(e.date) + TFG.phaseChip(e.phase) + "</div>" +
      '<h2><a href="entrada.html?id=' + encodeURIComponent(e.slug) + '">' + TFG.mdInline(e.title) + "</a></h2>" +
      (e.summary ? "<p>" + TFG.mdInline(e.summary) + "</p>" : "") +
      (e.tags.length ? "<p>" + e.tags.map(function (t) { return TFG.tagChip(t, tagHref(t)); }).join("") + "</p>" : "") +
      (e.missing ? '<p class="aviso aviso-error">No se encuentra el archivo <code>' + TFG.esc(e.path) + "</code>.</p>" : "") +
      (canEdit
        ? '<p class="botones acciones-entrada">' +
          '<a class="boton boton-sec boton-peq" href="editar.html?id=' + encodeURIComponent(e.slug) + '">Editar</a>' +
          '<button type="button" class="boton boton-peligro boton-peq" data-borrar="' + TFG.esc(e.slug) + '">Borrar</button>' +
          "</p>" +
          '<div class="estado-borrado" aria-live="polite"></div>'
        : "") +
      "</li>";
  }

  function chip(label, value, group, active) {
    return '<button type="button" class="chip" data-group="' + group + '" data-value="' + TFG.esc(value) + '" aria-pressed="' +
      (active ? "true" : "false") + '">' + TFG.esc(label) + "</button>";
  }

  TFG.pages.avances = function () {
    var today = TFG.today();
    var elList = document.getElementById("lista");
    var elFilters = document.getElementById("filtros");
    var elCount = document.getElementById("recuento");

    // Con la edición activada en este navegador, todo se hace desde la web:
    // «Nueva entrada» abre el editor y cada tarjeta lleva «Editar» y «Borrar».
    var canEdit = !!(TFG.gh && TFG.gh.canEdit());
    document.getElementById("acciones").innerHTML = canEdit
      ? '<a class="boton" href="editar.html">Nueva entrada</a>'
      : '<a class="boton" href="' + TFG.esc(TFG.newFileUrl("content/avances", today + "-titulo-corto.md", template(today))) +
        '" target="_blank" rel="noopener">Nueva entrada</a>' +
        TFG.editButton("content/index.json", "Editar la lista de entradas");

    if (canEdit) {
      var sum = document.querySelector("details.ayuda summary");
      if (sum) sum.textContent = "Cómo añadir, editar y borrar entradas";
      document.getElementById("ayuda").innerHTML =
        "<ul>" +
        "<li><strong>Nueva entrada</strong> abre el editor de la web. Rellena los datos y pulsa <strong>Publicar entrada</strong>.</li>" +
        "<li><strong>Editar</strong>, en cada entrada, abre el mismo editor con la entrada ya rellena. Pulsa <strong>Guardar cambios</strong>.</li>" +
        "<li><strong>Borrar</strong> quita la entrada de la web y de esta lista. GitHub guarda una copia en el historial, así que se puede recuperar.</li>" +
        "<li>Los cambios tardan uno o dos minutos en verse en la web publicada.</li>" +
        "</ul>" +
        '<p class="texto-suave">La edición está activada en este navegador. Para desactivarla, ve a <a href="editar.html">Nueva entrada</a> y pulsa «Desactivar».</p>';
    } else document.getElementById("ayuda").innerHTML =
      "<ol>" +
      "<li>Pulsa <strong>Nueva entrada</strong>. Se abre el editor de GitHub en la carpeta <code>content/avances</code> con esta plantilla ya escrita (si no aparece, cópiala de aquí):</li>" +
      "</ol>" +
      "<pre><code>" + TFG.esc(template(today)) + "</code></pre>" +
      '<ol start="2">' +
      "<li>Cambia el nombre del archivo: fecha y dos o tres palabras, sin tildes, eñes ni espacios. Por ejemplo <code>" + today + "-piloto-de-grabacion.md</code>.</li>" +
      "<li>Rellena los datos y escribe el texto. La fase es una de estas: diseño, grabación, análisis, redacción. Pulsa <strong>Commit changes</strong>.</li>" +
      "<li>Pulsa <strong>Editar la lista de entradas</strong> y añade una línea como esta al principio de la lista «avances», terminada en coma:</li>" +
      "</ol>" +
      "<pre><code>" + TFG.esc(manifestLine(today)) + "</code></pre>" +
      '<ol start="5"><li>Guarda con <strong>Commit changes</strong>. La entrada aparece en la web en uno o dos minutos.</li></ol>';

    var state = { fase: TFG.param("fase") || "", etiqueta: TFG.param("etiqueta") || "" };
    var entries = [];

    function syncUrl() {
      var q = new URLSearchParams();
      if (state.fase) q.set("fase", state.fase);
      if (state.etiqueta) q.set("etiqueta", state.etiqueta);
      var qs = q.toString();
      try {
        history.replaceState(null, "", location.pathname + (qs ? "?" + qs : ""));
      } catch (e) { /* sin historial */ }
    }

    function renderFilters() {
      var phases = [];
      var tags = [];
      entries.forEach(function (e) {
        if (e.phase && phases.indexOf(TFG.phaseKey(e.phase)) === -1) phases.push(TFG.phaseKey(e.phase));
        e.tags.forEach(function (t) { if (tags.indexOf(t) === -1) tags.push(t); });
      });
      phases.sort(function (a, b) {
        var ia = PHASE_ORDER.indexOf(a), ib = PHASE_ORDER.indexOf(b);
        return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
      });
      tags.sort(function (a, b) { return a.localeCompare(b, "es"); });

      var current = TFG.phaseKey(state.fase);
      elFilters.innerHTML =
        '<fieldset class="filtros"><legend>Fase</legend><div class="chips">' +
        chip("Todas", "", "fase", !state.fase) +
        phases.map(function (p) { return chip(TFG.phaseLabel(p), p, "fase", current === p); }).join("") +
        "</div></fieldset>" +
        '<fieldset class="filtros"><legend>Etiqueta</legend><div class="chips">' +
        chip("Todas", "", "etiqueta", !state.etiqueta) +
        tags.map(function (t) { return chip("#" + t, t, "etiqueta", TFG.normalize(state.etiqueta) === TFG.normalize(t)); }).join("") +
        "</div></fieldset>";
    }

    function renderList() {
      var fase = TFG.phaseKey(state.fase);
      var tag = TFG.normalize(state.etiqueta);
      var shown = entries.filter(function (e) {
        if (fase && TFG.phaseKey(e.phase) !== fase) return false;
        if (tag && !e.tags.some(function (t) { return TFG.normalize(t) === tag; })) return false;
        return true;
      });
      var total = entries.length;
      elCount.textContent = shown.length === total
        ? total + (total === 1 ? " entrada" : " entradas")
        : shown.length + " de " + total + " entradas";
      elList.innerHTML = shown.length
        ? '<ul class="lista-entradas">' + shown.map(function (e) { return card(e, canEdit); }).join("") + "</ul>"
        : '<p class="aviso">No hay entradas con estos filtros.</p>';
    }

    function update() {
      syncUrl();
      renderFilters();
      renderList();
    }

    elFilters.addEventListener("click", function (ev) {
      var b = ev.target.closest(".chip");
      if (!b) return;
      state[b.getAttribute("data-group")] = b.getAttribute("data-value");
      update();
    });

    elList.addEventListener("click", function (ev) {
      var del = ev.target.closest("button[data-borrar]");
      if (del) {
        var slug = del.getAttribute("data-borrar");
        var e = entries.filter(function (x) { return x.slug === slug; })[0];
        if (!e) return;
        if (!window.confirm("¿Borrar la entrada «" + e.title + "»? Desaparecerá de la web (GitHub guarda una copia en el historial).")) return;
        var li = del.closest("li");
        var status = li.querySelector(".estado-borrado");
        del.disabled = true;
        del.textContent = "Borrando…";
        status.innerHTML = "";
        TFG.gh.deleteEntry(e.file, e.title).then(function () {
          TFG.resetCache();
          entries = entries.filter(function (x) { return x.slug !== slug; });
          update();
          elCount.textContent += " · «" + e.title + "» se ha borrado (la web publicada tarda uno o dos minutos en reflejarlo)";
        }, function (err) {
          del.disabled = false;
          del.textContent = "Borrar";
          status.innerHTML = '<div class="envio-error" role="alert"><p><strong>No se ha podido borrar.</strong></p><p>' +
            TFG.esc(err.message) + "</p></div>";
        });
        return;
      }
      var a = ev.target.closest("a.etiqueta");
      if (!a) return;
      ev.preventDefault();
      state.etiqueta = new URLSearchParams(a.getAttribute("href").split("?")[1] || "").get("etiqueta") || "";
      update();
      elFilters.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    TFG.loadCollection("avances").then(function (list) {
      entries = list;
      update();
    }).catch(function (err) {
      elCount.textContent = "";
      TFG.fail(elList, err);
    });
  };
})();
