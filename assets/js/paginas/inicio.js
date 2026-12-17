/* Inicio: resumen, estado actual, fases y últimas entradas. */
(function () {
  "use strict";
  var TFG = window.TFG;

  function entryCard(e, level) {
    var h = level || "h3";
    return '<li class="tarjeta entrada">' +
      '<div class="meta">' + TFG.dateTag(e.date) + TFG.phaseChip(e.phase) + "</div>" +
      "<" + h + '><a href="entrada.html?id=' + encodeURIComponent(e.slug) + '">' + TFG.mdInline(e.title) + "</a></" + h + ">" +
      (e.summary ? "<p>" + TFG.mdInline(e.summary) + "</p>" : "") +
      "</li>";
  }
  TFG.entryCard = entryCard;

  function renderTracker(estado) {
    var phases = estado.phases || [];
    var current = TFG.phaseKey(estado.current_phase);
    var pos = phases.findIndex(function (p) { return TFG.phaseKey(p.id) === current; });
    return '<ol class="fases">' + phases.map(function (p, i) {
      var state = pos === -1 ? "pendiente" : i < pos ? "hecha" : i === pos ? "actual" : "pendiente";
      var label = state === "hecha" ? "Completada" : state === "actual" ? "En curso" : "Pendiente";
      return '<li class="' + state + '"' + (state === "actual" ? ' aria-current="step"' : "") + ">" +
        '<span class="fase-nombre">' + TFG.esc(p.name) + "</span>" +
        '<span class="fase-ventana">' + TFG.esc(p.window) + "</span>" +
        (state === "actual" ? '<span class="fase-estado fase">' + label + "</span>" : '<span class="visualmente-oculto">' + label + "</span>") +
        "</li>";
    }).join("") + "</ol>";
  }

  function currentPhaseName(estado) {
    var current = TFG.phaseKey(estado.current_phase);
    var found = (estado.phases || []).filter(function (p) { return TFG.phaseKey(p.id) === current; })[0];
    return found ? found.name : TFG.phaseLabel(estado.current_phase);
  }

  TFG.pages.inicio = function () {
    var elResumen = document.getElementById("resumen");
    var elEstado = document.getElementById("estado");
    var elFases = document.getElementById("fases");
    var elRecientes = document.getElementById("recientes");

    TFG.loadPage("content/paginas/inicio.md").then(function (page) {
      var d = page.data;
      elResumen.innerHTML =
        (d.kicker ? '<p class="antetitulo">' + TFG.esc(d.kicker) + "</p>" : "") +
        "<h1>" + TFG.mdInline(d.title || "TFG · [ʋ] en Cádiz") + "</h1>" +
        (d.byline ? '<p class="autoria">' + TFG.mdInline(d.byline) + "</p>" : "") +
        '<div class="prosa">' + page.html + "</div>" +
        '<p class="botones">' + TFG.editButton(page.path, "Editar este resumen en GitHub") + "</p>";
    }).catch(function (err) { TFG.fail(elResumen, err); });

    var pEstado = TFG.fetchJSON("data/estado.json");
    var pEntries = TFG.loadCollection("avances");

    pEstado.then(function (estado) {
      elFases.innerHTML = renderTracker(estado) +
        '<p class="botones">' + TFG.editButton("data/estado.json", "Editar fases y estado en GitHub") + "</p>";
    }).catch(function (err) { TFG.fail(elFases, err); });

    pEntries.then(function (entries) {
      if (!entries.length) {
        elRecientes.innerHTML = "<p>Todavía no hay entradas.</p>";
        return;
      }
      elRecientes.innerHTML =
        '<ul class="lista-entradas">' + entries.slice(0, 3).map(function (e) { return entryCard(e, "h3"); }).join("") + "</ul>" +
        '<p class="ver-todo"><a class="boton boton-sec" href="avances.html">Ver todos los avances (' + entries.length + ")</a></p>";
    }).catch(function (err) { TFG.fail(elRecientes, err); });

    // La fecha de «Última actualización» sale siempre de la entrada más reciente.
    Promise.all([
      pEstado.catch(function () { return {}; }),
      pEntries.catch(function () { return []; })
    ]).then(function (res) {
      var estado = res[0];
      var last = res[1].length ? res[1][0] : null;
      elEstado.innerHTML =
        '<h2 id="titulo-estado">Estado actual</h2><dl>' +
        "<dt>Fase actual</dt><dd>" + TFG.esc(currentPhaseName(estado) || "Sin datos") + "</dd>" +
        "<dt>Siguiente hito</dt><dd>" + TFG.mdInline(estado.next_milestone || "Por definir") + "</dd>" +
        "<dt>Última actualización</dt><dd>" +
        (last
          ? '<span id="ultima-actualizacion">' + TFG.dateTag(last.date) + "</span><br>" +
            '<a href="entrada.html?id=' + encodeURIComponent(last.slug) + '">' + TFG.mdInline(last.title) + "</a>"
          : "Sin entradas todavía") +
        "</dd></dl>";
    });
  };
})();
