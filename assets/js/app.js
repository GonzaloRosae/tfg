/*
 * Núcleo de la web: cabecera, pie, modo oscuro, carga de contenido,
 * enlaces de edición en GitHub y formulario de comentarios (Web3Forms).
 * Cada página tiene además su propio archivo en assets/js/paginas/.
 */
(function () {
  "use strict";

  var C = window.TFG_CONFIG || {};
  var MD = window.TFGMarkdown;
  var TFG = (window.TFG = window.TFG || {});
  TFG.pages = TFG.pages || {};
  TFG.config = C;

  var SITE = "TFG · [ʋ] en Cádiz";

  var NAV = [
    { id: "inicio", href: "index.html", label: "Inicio" },
    { id: "avances", href: "avances.html", label: "Avances" },
    { id: "documentos", href: "documentos.html", label: "Documentos" },
    { id: "metodologia", href: "metodologia.html", label: "Metodología" },
    { id: "bibliografia", href: "bibliografia.html", label: "Bibliografía" },
    { id: "preguntas", href: "preguntas.html", label: "Preguntas" },
    { id: "decisiones", href: "decisiones.html", label: "Decisiones" },
    { id: "buscar", href: "buscar.html", label: "Buscar" }
  ];

  var PHASES = {
    "diseno": "Diseño",
    "grabacion": "Grabación",
    "analisis": "Análisis",
    "redaccion": "Redacción",
    "analisis y redaccion": "Análisis y redacción",
    "entrega": "Entrega"
  };

  /* ---------- Utilidades ---------- */

  TFG.esc = MD.escape;
  TFG.md = MD.parse;
  TFG.mdInline = MD.inline;
  TFG.slug = MD.slugify;

  TFG.normalize = function (s) {
    return String(s == null ? "" : s)
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase();
  };

  TFG.capitalize = function (s) {
    s = String(s || "");
    return s.charAt(0).toUpperCase() + s.slice(1);
  };

  TFG.parseDate = function (s) {
    var m = String(s || "").match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
  };

  var fmtLong = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "long", year: "numeric" });
  TFG.formatDate = function (s) {
    var d = TFG.parseDate(s);
    return d ? fmtLong.format(d) : TFG.esc(s || "");
  };

  TFG.dateTag = function (s) {
    return '<time datetime="' + TFG.esc(s) + '">' + TFG.formatDate(s) + "</time>";
  };

  TFG.phaseKey = function (p) {
    return TFG.normalize(p).trim();
  };

  TFG.phaseLabel = function (p) {
    return PHASES[TFG.phaseKey(p)] || TFG.capitalize(p);
  };

  TFG.phaseChip = function (p) {
    if (!p) return "";
    return '<span class="fase fase-' + TFG.slug(p) + '">' + TFG.esc(TFG.phaseLabel(p)) + "</span>";
  };

  TFG.tagChip = function (t, href) {
    var inner = "#" + TFG.esc(t);
    return href
      ? '<a class="etiqueta" href="' + TFG.esc(href) + '">' + inner + "</a>"
      : '<span class="etiqueta">' + inner + "</span>";
  };

  TFG.badge = function (text, kind) {
    return '<span class="insignia insignia-' + TFG.slug(kind || text) + '">' + TFG.esc(text) + "</span>";
  };

  TFG.param = function (name) {
    return new URLSearchParams(location.search).get(name);
  };

  TFG.toArray = function (v) {
    if (Array.isArray(v)) return v.filter(function (x) { return x !== "" && x != null; });
    if (v == null || v === "") return [];
    return String(v).split(",").map(function (x) { return x.trim(); }).filter(Boolean);
  };

  TFG.setTitle = function (title) {
    document.title = title ? title + " · " + SITE : SITE;
  };

  /* ---------- Enlaces a GitHub ---------- */

  function encodePath(path) {
    return String(path).split("/").map(encodeURIComponent).join("/");
  }

  function repoBase() {
    var r = C.repo || {};
    return "https://github.com/" + r.owner + "/" + r.name;
  }

  TFG.repoUrl = function () {
    return repoBase();
  };

  TFG.editUrl = function (path) {
    return repoBase() + "/edit/" + C.repo.branch + "/" + encodePath(path);
  };

  TFG.newFileUrl = function (dir, filename, value) {
    var q = [];
    if (filename) q.push("filename=" + encodeURIComponent(filename));
    if (value) q.push("value=" + encodeURIComponent(value));
    return repoBase() + "/new/" + C.repo.branch + "/" + encodePath(dir) + (q.length ? "?" + q.join("&") : "");
  };

  TFG.uploadUrl = function (dir) {
    return repoBase() + "/upload/" + C.repo.branch + "/" + encodePath(dir);
  };

  /* ---------- Modo autor ----------
   * Solo quien tiene la clave del editor en este navegador (localStorage) ve
   * botones de edición y ayudas para añadir contenido. El resto, por ejemplo Luis,
   * solo ve el contenido y los formularios de comentarios. */
  TFG.canEdit = function () {
    try { return !!localStorage.getItem("tfg-clave-github"); } catch (e) { return false; }
  };
  if (TFG.canEdit()) document.documentElement.classList.add("edicion");

  TFG.editButton = function (path, label) {
    if (!TFG.canEdit()) return "";
    return '<a class="boton boton-sec" href="' + TFG.esc(TFG.editUrl(path)) + '" target="_blank" rel="noopener">' +
      TFG.esc(label || "Editar en GitHub") + "</a>";
  };

  TFG.today = function () {
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  };

  /* ---------- Carga de contenido ---------- */

  var cache = {};

  TFG.fetchText = function (path) {
    if (!cache[path]) {
      cache[path] = fetch(path, { cache: "no-cache" }).then(function (r) {
        if (!r.ok) throw new Error("No se encuentra el archivo " + path + " (error " + r.status + ").");
        return r.text();
      });
    }
    return cache[path];
  };

  TFG.fetchJSON = function (path) {
    return TFG.fetchText(path).then(function (text) {
      try {
        return JSON.parse(text);
      } catch (e) {
        throw new Error(
          "El archivo " + path + " tiene un error de formato. Lo más habitual es que falte o sobre una coma " +
          "al final de una línea, o que falte una comilla. Detalle técnico: " + e.message
        );
      }
    });
  };

  TFG.exists = function (path) {
    return fetch(path, { method: "HEAD", cache: "no-cache" })
      .then(function (r) { return r.ok; })
      .catch(function () { return false; });
  };

  TFG.loadManifest = function () {
    return TFG.fetchJSON("content/index.json");
  };

  function byDateDesc(a, b) {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    return a.index - b.index;
  }

  // Lee una colección del índice (avances, preguntas, decisiones) y sus archivos.
  // Si un dato aparece en el índice y en el archivo .md, manda el archivo .md.
  TFG.loadCollection = function (name) {
    return TFG.loadManifest().then(function (manifest) {
      var list = manifest[name];
      if (!Array.isArray(list)) {
        throw new Error("En content/index.json falta la lista «" + name + "».");
      }
      return Promise.all(list.map(function (raw, index) {
        var item = typeof raw === "string" ? { file: raw } : Object.assign({}, raw);
        var path = "content/" + item.file;
        function build(data, body, missing) {
          var e = Object.assign({}, item, data);
          e.file = item.file;
          e.path = path;
          e.body = body;
          e.index = index;
          e.missing = missing;
          e.slug = String(item.file).split("/").pop().replace(/\.md$/i, "");
          e.date = String(e.date || "");
          e.tags = TFG.toArray(e.tags);
          e.documents = TFG.toArray(e.documents);
          e.title = e.title || e.slug;
          return e;
        }
        return TFG.fetchText(path).then(function (text) {
          var fm = MD.frontmatter(text);
          return build(fm.data, fm.body, false);
        }, function () {
          return build({}, "", true);
        });
      })).then(function (items) {
        return items.sort(byDateDesc);
      });
    });
  };

  /* Documentos: varias versiones de un mismo documento comparten «id». */

  TFG.latestVersions = function (docs) {
    var groups = {};
    docs.forEach(function (d) {
      if (!groups[d.id] || TFG.compareVersions(d, groups[d.id]) < 0) groups[d.id] = d;
    });
    return groups;
  };

  // Ordena de más reciente a más antigua: primero por número de versión y luego por fecha.
  TFG.compareVersions = function (a, b) {
    var va = parseFloat(a.version), vb = parseFloat(b.version);
    if (!isNaN(va) && !isNaN(vb) && va !== vb) return vb - va;
    var da = String(a.date || ""), db = String(b.date || "");
    if (da !== db) return da < db ? 1 : -1;
    return 0;
  };

  TFG.loadDocuments = function () {
    return TFG.fetchJSON("data/documents.json").then(function (data) {
      var list = Array.isArray(data) ? data : data.documents;
      if (!Array.isArray(list)) throw new Error("En data/documents.json falta la lista «documents».");
      return list;
    });
  };

  TFG.loadPage = function (path) {
    return TFG.fetchText(path).then(function (text) {
      var fm = MD.frontmatter(text);
      return { data: fm.data, body: fm.body, html: MD.parse(fm.body), path: path };
    });
  };

  // Resalta y muestra el elemento de la dirección (#...) cuando se ha pintado después de cargar.
  TFG.highlightHash = function () {
    if (!location.hash) return;
    var target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (!target) return;
    target.classList.add("objetivo");
    target.scrollIntoView({ block: "start" });
  };

  TFG.fail = function (el, err) {
    if (!el) return;
    var local = location.protocol === "file:";
    el.innerHTML =
      '<div class="aviso aviso-error" role="alert"><p><strong>No se ha podido cargar este contenido.</strong></p>' +
      "<p>" + TFG.esc(err && err.message ? err.message : String(err)) + "</p>" +
      (local
        ? "<p>Has abierto la página como archivo local y el navegador no deja leer el contenido así. " +
          "Abre la versión publicada en GitHub Pages.</p>"
        : "") +
      "</div>";
    if (window.console) console.error(err);
  };

  TFG.loading = function (el, text) {
    if (el) el.innerHTML = '<p class="cargando">' + TFG.esc(text || "Cargando…") + "</p>";
  };

  /* ---------- Modo claro y oscuro ---------- */

  var ICON_MOON = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M21 14.5A9 9 0 0 1 9.5 3a.5.5 0 0 0-.6-.6A10 10 0 1 0 21.6 15.1a.5.5 0 0 0-.6-.6z"/></svg>';
  var ICON_SUN = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="12" r="4.5" fill="currentColor"/><g stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></g></svg>';

  TFG.theme = function () {
    return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  };

  function paintThemeButton() {
    var b = document.querySelector(".boton-tema");
    if (!b) return;
    var dark = TFG.theme() === "dark";
    b.innerHTML = dark ? ICON_SUN : ICON_MOON;
    b.setAttribute("aria-label", dark ? "Cambiar a modo claro" : "Cambiar a modo oscuro");
    b.title = dark ? "Modo claro" : "Modo oscuro";
  }

  TFG.setTheme = function (t, remember) {
    document.documentElement.setAttribute("data-theme", t);
    if (remember) {
      try { localStorage.setItem("tfg-tema", t); } catch (e) { /* sin almacenamiento */ }
    }
    paintThemeButton();
  };

  /* ---------- Comentarios: formulario que llega por correo (Web3Forms) ---------- */

  var WEB3FORMS_URL = "https://api.web3forms.com/submit";
  var SUBJECT = "[TFG web] Nuevo comentario";
  var formCount = 0;

  TFG.formReady = function () {
    var key = (C.web3forms && C.web3forms.accessKey) || "";
    return !!key && !/PEGA_AQUI/.test(key);
  };

  function mailtoFallback(data) {
    var body = "Página: " + (data.Pagina || "") + "\nDirección: " + (data.URL || "") + "\n\n" + (data.Comentario || "");
    return "mailto:" + C.email +
      "?subject=" + encodeURIComponent("[TFG web] Comentario sobre: " + (data.Pagina || "la web")) +
      "&body=" + encodeURIComponent(body);
  }

  function showError(status, data, detail) {
    status.innerHTML =
      '<div class="envio-error" role="alert">' +
      "<p><strong>No se ha podido enviar el comentario.</strong></p>" +
      '<p>Puedes enviármelo por correo a <a href="' + TFG.esc(mailtoFallback(data)) + '">' + TFG.esc(C.email) + "</a>" +
      " (el enlace abre tu correo con el comentario ya copiado).</p>" +
      (detail ? '<p class="detalle">Detalle: ' + TFG.esc(detail) + "</p>" : "") +
      "</div>";
  }

  function hidden(form, name, value) {
    var input = document.createElement("input");
    input.type = "hidden";
    input.name = name;
    input.value = value;
    form.insertBefore(input, form.firstChild);
  }

  // Pinta el formulario de comentarios dentro de host.
  // context.title identifica la página o la entrada en el correo; context.url es su dirección.
  TFG.commentForm = function (host, context) {
    if (!host) return;
    var n = ++formCount;
    host.innerHTML =
      '<form class="form-comentario" action="' + WEB3FORMS_URL + '" method="POST">' +
      '<p class="form-intro">Luis: puedes dejar aquí tu comentario; me llegará por correo y lo incorporaré a esta página.</p>' +
      '<input type="checkbox" name="botcheck" class="trampa" tabindex="-1" autocomplete="off" aria-hidden="true" style="display: none;">' +
      '<div class="campo"><label for="nombre-' + n + '">Nombre</label>' +
      '<input id="nombre-' + n + '" name="Nombre" type="text" autocomplete="name" maxlength="120" required></div>' +
      '<div class="campo"><label for="comentario-' + n + '">Comentario</label>' +
      '<textarea id="comentario-' + n + '" name="Comentario" rows="5" maxlength="8000" required></textarea></div>' +
      '<div><button class="boton" type="submit">Enviar comentario</button></div>' +
      '<div class="form-estado" aria-live="polite"></div>' +
      "</form>";

    var form = host.querySelector("form");
    hidden(form, "URL", context.url || location.href);
    hidden(form, "Pagina", context.title || document.title);
    hidden(form, "from_name", "Web del TFG");
    hidden(form, "subject", SUBJECT);
    hidden(form, "access_key", (C.web3forms && C.web3forms.accessKey) || "");

    var button = form.querySelector('button[type="submit"]');
    var status = form.querySelector(".form-estado");

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var data = {};
      new FormData(form).forEach(function (v, k) { data[k] = v; });
      data.access_key = (C.web3forms && C.web3forms.accessKey) || "";
      status.innerHTML = "";

      if (!String(data.Nombre || "").trim() || !String(data.Comentario || "").trim()) {
        status.innerHTML = '<p class="envio-aviso">Escribe tu nombre y el comentario antes de enviarlo.</p>';
        return;
      }
      if (!TFG.formReady()) {
        showError(status, data, "el formulario aún no tiene la clave de Web3Forms (config.js).");
        return;
      }

      button.disabled = true;
      button.textContent = "Enviando…";

      fetch(WEB3FORMS_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(data)
      })
        .then(function (r) {
          return r.json().catch(function () { return { success: false, message: "respuesta no válida (" + r.status + ")" }; });
        })
        .then(function (res) {
          if (!res || res.success !== true) {
            var msg = (res && (res.message || (res.body && res.body.message) || res.error)) || "error desconocido";
            throw new Error(msg);
          }
          var ok = document.createElement("p");
          ok.className = "envio-ok";
          ok.setAttribute("role", "status");
          ok.setAttribute("tabindex", "-1");
          ok.textContent = "Comentario enviado. Gracias, Luis.";
          form.replaceWith(ok);
          ok.focus();
        })
        .catch(function (err) {
          button.disabled = false;
          button.textContent = "Enviar comentario";
          showError(status, data, err && err.message);
        });
    });
  };

  TFG.commentsSection = function (id) {
    return '<section class="comentarios" aria-labelledby="titulo-comentarios-' + id + '">' +
      '<h2 id="titulo-comentarios-' + id + '">Comentarios</h2>' +
      '<div id="' + id + '"></div></section>';
  };

  /* ---------- Cabecera y pie ---------- */

  function renderHeader() {
    var header = document.getElementById("cabecera");
    if (!header) return;
    var current = document.body.getAttribute("data-nav");
    var links = NAV.map(function (n) {
      return '<li><a href="' + n.href + '"' + (n.id === current ? ' aria-current="page"' : "") + ">" + n.label + "</a></li>";
    }).join("");
    header.innerHTML =
      '<div class="cabecera-interior">' +
      '<a class="marca" href="index.html">' + TFG.esc(SITE) + "</a>" +
      '<button class="boton-menu" type="button" aria-expanded="false" aria-controls="menu">Menú</button>' +
      '<nav id="menu" class="menu" aria-label="Secciones"><ul>' + links + "</ul></nav>" +
      '<button class="boton-tema" type="button"></button>' +
      "</div>";
    paintThemeButton();
    header.querySelector(".boton-tema").addEventListener("click", function () {
      TFG.setTheme(TFG.theme() === "dark" ? "light" : "dark", true);
    });
    var menuButton = header.querySelector(".boton-menu");
    menuButton.addEventListener("click", function () {
      var open = header.classList.toggle("menu-abierto");
      menuButton.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  function renderFooter() {
    var footer = document.getElementById("pie");
    if (!footer) return;
    footer.innerHTML =
      '<div class="pie-interior">' +
      "<p>Diario de avances del TFG de <strong>Gonzalo de la Rosa Palacio</strong>, tutorizado por Luis Escoriza Morera. " +
      "Grado en Lingüística y Lenguas Aplicadas, Universidad de Cádiz.</p>" +
      "<p>Página compartida solo por enlace." +
      (TFG.canEdit() ? ' <a href="' + TFG.esc(repoBase()) + '" target="_blank" rel="noopener">Contenido en GitHub</a>' : "") + "</p>" +
      "</div>";
  }

  // Si la persona no ha elegido tema, seguir el del sistema.
  try {
    if (!localStorage.getItem("tfg-tema") && window.matchMedia) {
      window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function (e) {
        TFG.setTheme(e.matches ? "dark" : "light", false);
      });
    }
  } catch (e) { /* sin almacenamiento */ }

  /* ---------- Arranque ---------- */

  var chromeDone = false;

  TFG.start = function () {
    if (!chromeDone) {
      renderHeader();
      renderFooter();
      chromeDone = true;
    }
    var page = document.body.getAttribute("data-page");
    if (page && typeof TFG.pages[page] === "function") TFG.pages[page]();
  };

  TFG.resetCache = function () {
    cache = {};
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", TFG.start);
  } else {
    setTimeout(TFG.start, 0);
  }
})();
