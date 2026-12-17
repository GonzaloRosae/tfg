/* Bibliografía: data/bibliografia.json agrupada por tema. */
(function () {
  "use strict";
  var TFG = window.TFG;

  function link(r) {
    if (r.doi) {
      var doi = String(r.doi).replace(/^https?:\/\/(dx\.)?doi\.org\//i, "");
      return ' <a href="https://doi.org/' + TFG.esc(doi) + '" target="_blank" rel="noopener">https://doi.org/' + TFG.esc(doi) + "</a>";
    }
    if (r.url) return ' <a href="' + TFG.esc(r.url) + '" target="_blank" rel="noopener">' + TFG.esc(r.url) + "</a>";
    return "";
  }

  function end(text) {
    var t = String(text || "").trim();
    return /[.?!]$/.test(t) ? t : t + ".";
  }

  function reference(r) {
    var pending = TFG.normalize(r.status) === "por completar";
    return "<li>" +
      TFG.esc(r.authors) + " (" + TFG.esc(r.year) + "). " +
      TFG.mdInline(end(r.title)) +
      (r.source ? " <em>" + TFG.mdInline(end(r.source)) + "</em>" : "") +
      link(r) +
      (pending ? TFG.badge("por completar") : "") +
      (r.note ? '<span class="nota">' + TFG.mdInline(r.note) + "</span>" : "") +
      "</li>";
  }

  function sortKey(r) {
    return TFG.normalize(r.authors) + " " + String(r.year);
  }

  TFG.pages.bibliografia = function () {
    var el = document.getElementById("bibliografia");

    document.getElementById("acciones").innerHTML = TFG.editButton("data/bibliografia.json", "Editar la bibliografía en GitHub");

    document.getElementById("ayuda").innerHTML =
      '<p>Las referencias están en <code>data/bibliografia.json</code>. Pulsa <a href="' + TFG.esc(TFG.editUrl("data/bibliografia.json")) +
      '" target="_blank" rel="noopener">Editar la bibliografía en GitHub</a> y añade una ficha a la lista «references», terminada en coma:</p>' +
      "<pre><code>" + TFG.esc('{ "theme": "Percepción", "authors": "Apellido, N.", "year": "2025", "title": "Título del trabajo", "source": "Revista, 1(1), 1-20", "doi": "", "url": "", "status": "por completar", "note": "Por qué importa, en una línea." },') + "</code></pre>" +
      "<p>El tema debe ser uno de los de la lista «themes» (puedes añadir temas nuevos ahí). El estado es «verificada» o «por completar». Si tiene DOI, escribe solo el número, por ejemplo <code>10.3989/loquens.2020.067</code>.</p>";

    TFG.fetchJSON("data/bibliografia.json").then(function (data) {
      var refs = data.references || [];
      var themes = (data.themes || []).slice();
      refs.forEach(function (r) {
        if (r.theme && themes.indexOf(r.theme) === -1) themes.push(r.theme);
      });
      var pending = refs.filter(function (r) { return TFG.normalize(r.status) === "por completar"; }).length;

      var html = '<p class="recuento">' + refs.length + " referencias" +
        (pending ? ", " + pending + " por completar" : "") + ".</p>";

      themes.forEach(function (theme) {
        var group = refs.filter(function (r) { return r.theme === theme; });
        if (!group.length) return;
        group.sort(function (a, b) { return sortKey(a).localeCompare(sortKey(b), "es"); });
        html += '<section aria-labelledby="tema-' + TFG.slug(theme) + '"><h2 id="tema-' + TFG.slug(theme) + '">' + TFG.esc(theme) + "</h2>" +
          '<ul class="referencias">' + group.map(reference).join("") + "</ul></section>";
      });

      var loose = refs.filter(function (r) { return !r.theme; });
      if (loose.length) {
        html += "<section><h2>Sin tema</h2><ul class=\"referencias\">" + loose.map(reference).join("") + "</ul></section>";
      }
      el.innerHTML = html;
    }).catch(function (err) {
      TFG.fail(el, err);
    });
  };
})();
