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

  function card(e) {
    return '<li class="tarjeta entrada">' +
      '<div class="meta">' + TFG.dateTag(e.date) + TFG.phaseChip(e.phase) + "</div>" +
      '<h2><a href="entrada.html?id=' + encodeURIComponent(e.slug) + '">' + TFG.mdInline(e.title) + "</a></h2>" +
      (e.summary ? "<p>" + TFG.mdInline(e.summary) + "</p>" : "") +
      (e.tags.length ? "<p>" + e.tags.map(function (t) { return TFG.tagChip(t, tagHref(t)); }).join("") + "</p>" : "") +
      (e.missing ? '<p class="aviso aviso-error">No se encuentra el archivo <code>' + TFG.esc(e.path) + "</code>.</p>" : "") +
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

    // Con la edición activada en este navegador, «Nueva entrada» abre el editor de la web.
    document.getElementById("acciones").innerHTML =
      (TFG.gh && TFG.gh.canEdit()
        ? '<a class="boton" href="editar.html">Nueva entrada</a>'
        : '<a class="boton" href="' + TFG.esc(TFG.newFileUrl("content/avances", today + "-titulo-corto.md", template(today))) +
          '" target="_blank" rel="noopener">Nueva entrada</a>') +
      TFG.editButton("content/index.json", "Editar la lista de entradas");

    document.getElementById("ayuda").innerHTML =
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
        ? '<ul class="lista-entradas">' + shown.map(card).join("") + "</ul>"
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
