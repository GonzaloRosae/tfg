/*
 * Búsqueda en el navegador sobre avances, documentos, preguntas y decisiones.
 * No distingue mayúsculas ni tildes: «albanil» encuentra «albañil».
 */
(function () {
  "use strict";
  var TFG = window.TFG;

  function plain(md) {
    return String(md || "")
      .replace(/```[\s\S]*?```/g, " ")
      .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/\[((?:[^\[\]]|\[[^\[\]]*\])+)\]\([^)]*\)/g, "$1")
      .replace(/^ {0,3}(#{1,6}|>|[-*+]|\d+[.)]) +/gm, "")
      .replace(/^ *\|?[-:| ]+\|?[-:| ]*$/gm, " ")
      .replace(/[|*_`~]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  // Texto normalizado y, para cada carácter, su posición en el original.
  function normMap(str) {
    var text = "";
    var map = [];
    for (var i = 0; i < str.length; i++) {
      var n = TFG.normalize(str[i]);
      for (var k = 0; k < n.length; k++) {
        text += n[k];
        map.push(i);
      }
    }
    return { text: text, map: map };
  }

  function highlight(str, tokens) {
    var nm = normMap(str);
    var ranges = [];
    tokens.forEach(function (t) {
      var from = 0;
      var at;
      while (t && (at = nm.text.indexOf(t, from)) !== -1) {
        var s = nm.map[at];
        var e = nm.map[at + t.length - 1] + 1;
        while (e < str.length && /[̀-ͯ]/.test(str[e])) e++;
        ranges.push([s, e]);
        from = at + t.length;
      }
    });
    ranges.sort(function (a, b) { return a[0] - b[0]; });
    var merged = [];
    ranges.forEach(function (r) {
      var last = merged[merged.length - 1];
      if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1]);
      else merged.push(r.slice());
    });
    var html = "";
    var pos = 0;
    merged.forEach(function (r) {
      html += TFG.esc(str.slice(pos, r[0])) + "<mark>" + TFG.esc(str.slice(r[0], r[1])) + "</mark>";
      pos = r[1];
    });
    return html + TFG.esc(str.slice(pos));
  }

  function snippet(text, tokens) {
    var nm = normMap(text);
    var first = -1;
    tokens.forEach(function (t) {
      var at = nm.text.indexOf(t);
      if (at !== -1 && (first === -1 || at < first)) first = at;
    });
    var center = first === -1 ? 0 : nm.map[first];
    var start = Math.max(0, center - 70);
    var end = Math.min(text.length, center + 150);
    if (start > 0) start = text.indexOf(" ", start) + 1 || start;
    var piece = text.slice(start, end);
    return (start > 0 ? "… " : "") + highlight(piece, tokens) + (end < text.length ? " …" : "");
  }

  function buildIndex() {
    var avances = TFG.loadCollection("avances").then(function (list) {
      return list.map(function (e) {
        return {
          type: "Avance", href: "entrada.html?id=" + encodeURIComponent(e.slug), date: e.date,
          title: e.title, strong: e.tags.join(" ") + " " + TFG.phaseLabel(e.phase),
          text: plain((e.summary || "") + " " + e.body)
        };
      });
    });
    var preguntas = TFG.loadCollection("preguntas").then(function (list) {
      return list.map(function (q) {
        return {
          type: "Pregunta", href: "preguntas.html#" + encodeURIComponent(q.slug), date: q.date,
          title: q.title, strong: q.status || "",
          text: plain((q.answer ? "Respuesta: " + q.answer + " " : "") + q.body)
        };
      });
    });
    var decisiones = TFG.loadCollection("decisiones").then(function (list) {
      return list.map(function (d) {
        return {
          type: "Decisión", href: "decisiones.html#" + encodeURIComponent(d.slug), date: d.date,
          title: d.title, strong: d.who || "",
          text: plain((d.rationale || "") + " " + d.body)
        };
      });
    });
    var documentos = TFG.loadDocuments().then(function (list) {
      return list.map(function (d) {
        return {
          type: "Documento", href: "documentos.html#doc-" + TFG.slug(d.id), date: d.date,
          title: d.title + " (versión " + d.version + ")", strong: (d.type || "") + " " + (d.status || ""),
          text: plain((d.notes || "") + " " + (d.file || ""))
        };
      });
    });
    var failures = [];
    function soft(p) {
      return p.catch(function (err) { failures.push(err); return []; });
    }
    return Promise.all([soft(avances), soft(documentos), soft(preguntas), soft(decisiones)]).then(function (parts) {
      var all = [].concat.apply([], parts);
      all.forEach(function (d) {
        d.nTitle = TFG.normalize(d.title);
        d.nStrong = TFG.normalize(d.strong);
        d.nText = TFG.normalize(d.text);
      });
      return { docs: all, failures: failures };
    });
  }

  function search(index, query) {
    var tokens = TFG.normalize(query).split(/\s+/).filter(Boolean);
    if (!tokens.length) return { tokens: tokens, hits: [] };
    var hits = [];
    index.docs.forEach(function (d) {
      var score = 0;
      for (var i = 0; i < tokens.length; i++) {
        var t = tokens[i];
        var s = (d.nTitle.indexOf(t) !== -1 ? 5 : 0) + (d.nStrong.indexOf(t) !== -1 ? 3 : 0) + (d.nText.indexOf(t) !== -1 ? 1 : 0);
        if (!s) return;
        score += s;
      }
      hits.push({ doc: d, score: score });
    });
    hits.sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      return a.doc.date < b.doc.date ? 1 : a.doc.date > b.doc.date ? -1 : 0;
    });
    return { tokens: tokens, hits: hits };
  }

  TFG.pages.buscar = function () {
    var input = document.getElementById("q");
    var form = document.getElementById("form-buscar");
    var elCount = document.getElementById("recuento");
    var elResults = document.getElementById("resultados");
    var index = null;
    var timer = null;

    input.value = TFG.param("q") || "";
    input.focus();

    function render() {
      var q = input.value.trim();
      try {
        history.replaceState(null, "", location.pathname + (q ? "?q=" + encodeURIComponent(q) : ""));
      } catch (e) { /* sin historial */ }
      if (!index) return;
      if (!q) {
        elCount.textContent = index.docs.length + " elementos para buscar.";
        elResults.innerHTML = "";
        return;
      }
      var r = search(index, q);
      elCount.textContent = r.hits.length === 1 ? "1 resultado." : r.hits.length + " resultados.";
      elResults.innerHTML = r.hits.map(function (h) {
        var d = h.doc;
        return '<li class="tarjeta resultado"><div class="meta">' + TFG.badge(d.type, "tipo") +
          (d.date ? TFG.dateTag(d.date) : "") + "</div>" +
          '<h2><a href="' + TFG.esc(d.href) + '">' + highlight(d.title, r.tokens) + "</a></h2>" +
          (d.text ? "<p>" + snippet(d.text, r.tokens) + "</p>" : "") +
          "</li>";
      }).join("");
    }

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      render();
    });
    input.addEventListener("input", function () {
      clearTimeout(timer);
      timer = setTimeout(render, 150);
    });

    elCount.textContent = "Preparando la búsqueda…";
    buildIndex().then(function (result) {
      index = result;
      if (result.failures.length) {
        var warn = document.createElement("div");
        TFG.fail(warn, result.failures[0]);
        form.parentNode.insertBefore(warn, form.nextSibling);
      }
      render();
    });
  };
})();
