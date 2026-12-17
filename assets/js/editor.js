/*
 * Edición desde la web (solo para el autor).
 *
 * Guarda y borra avances, preguntas, decisiones, referencias de la bibliografía
 * y páginas de texto directamente en el repositorio de GitHub,
 * usando una clave de acceso personal que se guarda solo en este navegador
 * (localStorage). Cada guardado o borrado es un único cambio (commit); en las
 * colecciones toca a la vez el archivo .md y su línea de content/index.json.
 *
 * Sin clave, este archivo no hace nada visible: los botones de edición no aparecen.
 */
(function () {
  "use strict";
  var TFG = window.TFG;
  var C = TFG.config;
  var KEY = "tfg-clave-github";
  var API = "https://api.github.com";
  var MANIFEST = "content/index.json";

  var gh = TFG.gh = {};

  /* ---------- Clave ---------- */

  gh.token = function () {
    try { return localStorage.getItem(KEY) || ""; } catch (e) { return ""; }
  };
  gh.canEdit = function () {
    return TFG.canEdit();
  };
  gh.setToken = function (t) {
    localStorage.setItem(KEY, String(t).trim());
  };
  gh.clearToken = function () {
    try { localStorage.removeItem(KEY); } catch (e) { /* nada */ }
  };

  /* ---------- Botones «Editar» y «Borrar» en las listas ---------- */

  gh.itemButtons = function (editHref, key) {
    return '<a class="boton boton-sec boton-peq" href="' + TFG.esc(editHref) + '">Editar</a>' +
      '<button type="button" class="boton boton-peligro boton-peq" data-borrar="' + TFG.esc(key) + '">Borrar</button>';
  };

  // Un solo manejador para todos los «Borrar» de una lista.
  // opts: noun («la pregunta»), box (selector del elemento que contiene el botón),
  // find(key) → { name, remove() → promesa } y done(box, item) tras borrar.
  gh.wireDeletes = function (root, opts) {
    root.addEventListener("click", function (ev) {
      var btn = ev.target.closest("button[data-borrar]");
      if (!btn || !root.contains(btn)) return;
      var item = opts.find(btn.getAttribute("data-borrar"));
      if (!item) return;
      if (!window.confirm("¿Borrar " + opts.noun + " «" + item.name + "»? Desaparecerá de la web (GitHub guarda una copia en el historial).")) return;
      var box = btn.closest(opts.box);
      var status = box.querySelector(".estado-borrado");
      btn.disabled = true;
      btn.textContent = "Borrando…";
      if (status) status.innerHTML = "";
      item.remove().then(function () {
        TFG.resetCache();
        opts.done(box, item);
      }, function (err) {
        btn.disabled = false;
        btn.textContent = "Borrar";
        var html = '<div class="envio-error" role="alert"><p><strong>No se ha podido borrar.</strong></p><p>' + TFG.esc(err.message) + "</p></div>";
        if (status) status.innerHTML = html;
        else window.alert("No se ha podido borrar. " + err.message);
      });
    });
  };

  // Aviso que sustituye a lo que se acaba de borrar.
  gh.deletedNotice = function (name) {
    return '<div class="envio-ok borrado" role="status"><p>«' + TFG.esc(name) + "» se ha borrado. " +
      "La web publicada tarda uno o dos minutos en reflejarlo.</p></div>";
  };

  /* ---------- Llamadas a la API ---------- */

  function explain(status, msg) {
    if (status === 401) return "GitHub no acepta la clave (puede estar mal copiada o caducada). Desactiva la edición y pega una clave nueva.";
    if (status === 403) return "La clave no tiene permiso para escribir en el repositorio. Revisa que tenga «Contents: Read and write» para tfg.";
    if (status === 404) return "GitHub no encuentra el repositorio o el archivo. Revisa que la clave tenga acceso al repositorio tfg.";
    if (status === 409 || status === 422) return "El repositorio ha cambiado mientras guardabas. Recarga la página y vuelve a intentarlo.";
    return "Error de GitHub (" + status + ")" + (msg ? ": " + msg : ".");
  }

  function api(method, path, body) {
    var r = C.repo;
    var url = API + "/repos/" + r.owner + "/" + r.name + path;
    return fetch(url, {
      method: method,
      cache: "no-store",
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: "Bearer " + gh.token(),
        "X-GitHub-Api-Version": "2022-11-28",
        "Content-Type": "application/json"
      },
      body: body ? JSON.stringify(body) : undefined
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        if (!res.ok) throw new Error(explain(res.status, data && data.message));
        return data;
      });
    }, function () {
      throw new Error("No se ha podido conectar con GitHub. Comprueba la conexión y vuelve a intentarlo.");
    });
  }

  function decodeBase64(b64) {
    var bin = atob(String(b64).replace(/\s/g, ""));
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder("utf-8").decode(bytes);
  }

  function encodePath(path) {
    return String(path).split("/").map(encodeURIComponent).join("/");
  }

  // Comprueba que la clave sirve para este repositorio.
  gh.check = function () {
    return api("GET", "");
  };

  // Lee un archivo del repositorio tal y como está en GitHub (no en la web publicada).
  gh.readFile = function (path, ref) {
    return api("GET", "/contents/" + encodePath(path) + "?ref=" + encodeURIComponent(ref || C.repo.branch))
      .then(function (d) { return decodeBase64(d.content); });
  };

  function head() {
    return api("GET", "/git/ref/heads/" + encodeURIComponent(C.repo.branch)).then(function (ref) {
      return api("GET", "/git/commits/" + ref.object.sha).then(function (commit) {
        return { sha: ref.object.sha, tree: commit.tree.sha };
      });
    });
  }

  // Un único commit con varios archivos. changes: [{ path, content }] o [{ path, remove: true }].
  function commit(base, changes, message) {
    var tree = changes.map(function (c) {
      return c.remove
        ? { path: c.path, mode: "100644", type: "blob", sha: null }
        : { path: c.path, mode: "100644", type: "blob", content: c.content };
    });
    return api("POST", "/git/trees", { base_tree: base.tree, tree: tree })
      .then(function (t) {
        return api("POST", "/git/commits", { message: message, tree: t.sha, parents: [base.sha] });
      })
      .then(function (c) {
        return api("PATCH", "/git/refs/heads/" + encodeURIComponent(C.repo.branch), { sha: c.sha, force: false })
          .then(function () { return { sha: c.sha, url: TFG.repoUrl() + "/commit/" + c.sha }; });
      });
  }

  /* ---------- Formato de los archivos ---------- */

  function yamlValue(v) {
    if (Array.isArray(v)) {
      return "[" + v.map(function (x) {
        x = String(x).trim();
        return /[,\[\]"':#]/.test(x) ? JSON.stringify(x) : x;
      }).join(", ") + "]";
    }
    if (v === true || v === false) return String(v);
    return '"' + String(v == null ? "" : v).replace(/\\/g, "\\\\").replace(/"/g, '\\"') + '"';
  }

  var ORDER = ["title", "date", "updated", "phase", "status", "answer", "answer_date", "who", "rationale",
    "tags", "summary", "documents"];

  // Cabecera y cuerpo de un .md, con los campos en el orden habitual.
  // Sin texto, el archivo acaba justo después de la cabecera (como las decisiones escritas a mano).
  gh.buildMarkdown = function (data, body) {
    var keys = ORDER.filter(function (k) { return k in data; })
      .concat(Object.keys(data).filter(function (k) { return ORDER.indexOf(k) === -1; }));
    var lines = keys.map(function (k) { return k + ": " + yamlValue(data[k]); });
    var text = String(body || "").replace(/\r\n?/g, "\n").replace(/^\n+/, "").replace(/\s+$/, "");
    return "---\n" + lines.join("\n") + "\n---\n" + (text ? "\n" + text + "\n" : "");
  };

  function jsonValue(v) {
    if (Array.isArray(v)) return "[" + v.map(function (x) { return JSON.stringify(x); }).join(", ") + "]";
    return JSON.stringify(v);
  }

  function jsonLine(obj) {
    return "{ " + Object.keys(obj).map(function (k) { return JSON.stringify(k) + ": " + jsonValue(obj[k]); }).join(", ") + " }";
  }

  // Escribe content/index.json con el mismo formato que a mano: una línea por archivo.
  gh.buildManifest = function (m) {
    var parts = Object.keys(m).map(function (k) {
      var v = m[k];
      if (!Array.isArray(v)) return "  " + JSON.stringify(k) + ": " + JSON.stringify(v);
      if (!v.length) return "  " + JSON.stringify(k) + ": []";
      return "  " + JSON.stringify(k) + ": [\n" + v.map(function (item) {
        return "    " + (typeof item === "string" ? JSON.stringify(item) : jsonLine(item));
      }).join(",\n") + "\n  ]";
    });
    return "{\n" + parts.join(",\n\n") + "\n}\n";
  };

  // Nombre de archivo: fecha y unas palabras del título, sin tildes, eñes ni símbolos.
  gh.fileSlug = function (date, title, fallback) {
    var words = String(title).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
      .replace(/[^a-z0-9]+/g, " ").trim().split(" ").filter(Boolean);
    var short = [];
    words.forEach(function (w) {
      if (short.length < 6 && (short.join("-") + "-" + w).length <= 50) short.push(w);
    });
    return date + "-" + (short.join("-") || fallback || "entrada");
  };

  /* ---------- Colecciones: avances, preguntas y decisiones ---------- */

  // Qué guarda content/index.json de cada tipo y cómo se llaman los cambios en GitHub.
  var KINDS = {
    avances: {
      item: function (file, d) {
        return { file: file, title: d.title, date: d.date, phase: d.phase, tags: d.tags, summary: d.summary };
      },
      fallback: "entrada", nuevo: "Nueva entrada: ", edita: "Edita la entrada: ", borra: "Borra la entrada: "
    },
    preguntas: {
      item: function (file, d) { return { file: file, title: d.title, date: d.date, status: d.status }; },
      fallback: "pregunta", nuevo: "Nueva pregunta: ", edita: "Edita la pregunta: ", borra: "Borra la pregunta: "
    },
    decisiones: {
      item: function (file, d) { return { file: file, title: d.title, date: d.date, who: d.who, rationale: d.rationale }; },
      fallback: "decision", nuevo: "Nueva decisión: ", edita: "Edita la decisión: ", borra: "Borra la decisión: "
    }
  };
  gh.kinds = KINDS;

  function fileOf(it) {
    return typeof it === "string" ? it : it.file;
  }

  // Crea o actualiza un archivo de una colección. entry: { file (solo al editar), data, body }.
  // El archivo .md y su línea de content/index.json cambian en un único commit.
  gh.saveItem = function (kind, entry) {
    var K = KINDS[kind];
    var base;
    return head().then(function (h) {
      base = h;
      return gh.readFile(MANIFEST, base.sha);
    }).then(function (text) {
      var m = JSON.parse(text);
      if (!Array.isArray(m[kind])) m[kind] = [];
      var files = m[kind].map(fileOf);
      var file = entry.file;
      var isNew = !file;
      if (isNew) {
        var slug = gh.fileSlug(entry.data.date, entry.data.title, K.fallback);
        var n = 2;
        file = kind + "/" + slug + ".md";
        while (files.indexOf(file) !== -1) file = kind + "/" + slug + "-" + (n++) + ".md";
        m[kind].unshift(K.item(file, entry.data));
      } else {
        var pos = files.indexOf(file);
        if (pos === -1) m[kind].unshift(K.item(file, entry.data));
        else m[kind][pos] = K.item(file, entry.data);
      }
      return commit(base, [
        { path: "content/" + file, content: gh.buildMarkdown(entry.data, entry.body) },
        { path: MANIFEST, content: gh.buildManifest(m) }
      ], (isNew ? K.nuevo : K.edita) + entry.data.title).then(function (res) {
        res.file = file;
        res.slug = file.split("/").pop().replace(/\.md$/, "");
        return res;
      });
    });
  };

  // Borra el archivo .md y su línea del índice, en un solo cambio.
  gh.deleteItem = function (kind, file, title) {
    var base;
    return head().then(function (h) {
      base = h;
      return gh.readFile(MANIFEST, base.sha);
    }).then(function (text) {
      var m = JSON.parse(text);
      m[kind] = (m[kind] || []).filter(function (it) { return fileOf(it) !== file; });
      return commit(base, [
        { path: "content/" + file, remove: true },
        { path: MANIFEST, content: gh.buildManifest(m) }
      ], KINDS[kind].borra + (title || file));
    });
  };

  gh.saveEntry = function (entry) { return gh.saveItem("avances", entry); };
  gh.deleteEntry = function (file, title) { return gh.deleteItem("avances", file, title); };

  /* ---------- Páginas de texto (Metodología, Índice en sucio) ---------- */

  // Solo estas páginas se pueden editar desde la web: archivo → página donde se ve.
  gh.pages = {
    "metodologia": { path: "content/paginas/metodologia.md", href: "metodologia.html", nav: "metodologia" },
    "indice-en-sucio": { path: "content/paginas/indice-en-sucio.md", href: "indice.html", nav: "indice" }
  };

  gh.savePage = function (path, data, body) {
    return head().then(function (base) {
      return commit(base, [{ path: path, content: gh.buildMarkdown(data, body) }],
        "Edita la página: " + (data.title || path));
    });
  };

  /* ---------- Bibliografía (data/bibliografia.json) ---------- */

  var BIB = "data/bibliografia.json";
  var REF_KEYS = ["theme", "authors", "year", "title", "source", "doi", "url", "status", "note"];

  // Mismo formato que a mano: los temas en una línea y una línea por referencia.
  gh.buildBibliography = function (b) {
    var parts = Object.keys(b).map(function (k) {
      var v = b[k];
      if (!Array.isArray(v)) return "  " + JSON.stringify(k) + ": " + JSON.stringify(v);
      if (!v.length) return "  " + JSON.stringify(k) + ": []";
      if (typeof v[0] !== "object") return "  " + JSON.stringify(k) + ": " + jsonValue(v);
      return "  " + JSON.stringify(k) + ": [\n" + v.map(function (r) { return "    " + jsonLine(r); }).join(",\n") + "\n  ]";
    });
    return "{\n" + parts.join(",\n\n") + "\n}\n";
  };

  // Clave estable de una referencia, para enlazar a su edición.
  gh.refKey = function (r) {
    return TFG.slug([r.authors, r.year, r.title].join(" "));
  };

  gh.refLabel = function (r) {
    return (r.authors || "Sin autor") + " (" + (r.year || "s. f.") + ")";
  };

  function cleanRef(r) {
    var out = {};
    REF_KEYS.forEach(function (k) { out[k] = String(r[k] == null ? "" : r[k]).trim(); });
    Object.keys(r).forEach(function (k) { if (!(k in out)) out[k] = r[k]; });
    return out;
  }

  function sameRef(a, b) {
    return JSON.stringify(a) === JSON.stringify(b);
  }

  // Lee la bibliografía de GitHub y localiza la referencia original (si se edita o borra).
  function withBibliography(original, change, message) {
    var base;
    return head().then(function (h) {
      base = h;
      return gh.readFile(BIB, base.sha);
    }).then(function (text) {
      var b = JSON.parse(text);
      if (!Array.isArray(b.references)) b.references = [];
      var pos = -1;
      if (original) {
        b.references.forEach(function (r, i) { if (pos === -1 && sameRef(r, original)) pos = i; });
        if (pos === -1) throw new Error("Esa referencia ha cambiado en GitHub desde que abriste la página. Recarga y vuelve a intentarlo.");
      }
      change(b, pos);
      return commit(base, [{ path: BIB, content: gh.buildBibliography(b) }], message);
    });
  }

  // original: la referencia tal como estaba (null si es nueva). ref: los datos nuevos.
  gh.saveReference = function (original, ref) {
    var r = cleanRef(ref);
    return withBibliography(original, function (b, pos) {
      if (r.theme) {
        if (!Array.isArray(b.themes)) b.themes = [];
        if (b.themes.indexOf(r.theme) === -1) b.themes.push(r.theme);
      }
      if (pos === -1) b.references.push(r);
      else b.references[pos] = r;
    }, (original ? "Edita la referencia: " : "Nueva referencia: ") + gh.refLabel(r));
  };

  gh.deleteReference = function (original) {
    return withBibliography(original, function (b, pos) {
      b.references.splice(pos, 1);
    }, "Borra la referencia: " + gh.refLabel(original));
  };
})();
