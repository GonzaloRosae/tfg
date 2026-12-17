/*
 * Edición desde la web (solo para el autor).
 *
 * Guarda y borra entradas de Avances directamente en el repositorio de GitHub,
 * usando una clave de acceso personal que se guarda solo en este navegador
 * (localStorage). Cada guardado o borrado es un único cambio (commit) que
 * toca a la vez el archivo .md y content/index.json.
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
    return !!gh.token();
  };
  gh.setToken = function (t) {
    localStorage.setItem(KEY, String(t).trim());
  };
  gh.clearToken = function () {
    try { localStorage.removeItem(KEY); } catch (e) { /* nada */ }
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

  var ORDER = ["title", "date", "phase", "tags", "summary", "documents"];

  // Cabecera y cuerpo de un .md, con los campos en el orden habitual.
  gh.buildMarkdown = function (data, body) {
    var keys = ORDER.filter(function (k) { return k in data; })
      .concat(Object.keys(data).filter(function (k) { return ORDER.indexOf(k) === -1; }));
    var lines = keys.map(function (k) { return k + ": " + yamlValue(data[k]); });
    var text = String(body || "").replace(/\r\n?/g, "\n").replace(/^\n+/, "").replace(/\s+$/, "");
    return "---\n" + lines.join("\n") + "\n---\n\n" + text + "\n";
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
  gh.fileSlug = function (date, title) {
    var words = String(title).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
      .replace(/[^a-z0-9]+/g, " ").trim().split(" ").filter(Boolean);
    var short = [];
    words.forEach(function (w) {
      if (short.length < 6 && (short.join("-") + "-" + w).length <= 50) short.push(w);
    });
    return date + "-" + (short.join("-") || "entrada");
  };

  /* ---------- Entradas de Avances ---------- */

  function manifestItem(file, d) {
    return { file: file, title: d.title, date: d.date, phase: d.phase, tags: d.tags, summary: d.summary };
  }

  // Crea o actualiza una entrada. entry: { file (solo al editar), data, body }.
  gh.saveEntry = function (entry) {
    var base;
    return head().then(function (h) {
      base = h;
      return gh.readFile(MANIFEST, base.sha);
    }).then(function (text) {
      var m = JSON.parse(text);
      if (!Array.isArray(m.avances)) m.avances = [];
      var files = m.avances.map(function (it) { return typeof it === "string" ? it : it.file; });
      var file = entry.file;
      var isNew = !file;
      if (isNew) {
        var slug = gh.fileSlug(entry.data.date, entry.data.title);
        var n = 2;
        file = "avances/" + slug + ".md";
        while (files.indexOf(file) !== -1) file = "avances/" + slug + "-" + (n++) + ".md";
        m.avances.unshift(manifestItem(file, entry.data));
      } else {
        var pos = files.indexOf(file);
        if (pos === -1) m.avances.unshift(manifestItem(file, entry.data));
        else m.avances[pos] = manifestItem(file, entry.data);
      }
      return commit(base, [
        { path: "content/" + file, content: gh.buildMarkdown(entry.data, entry.body) },
        { path: MANIFEST, content: gh.buildManifest(m) }
      ], (isNew ? "Nueva entrada: " : "Edita la entrada: ") + entry.data.title).then(function (res) {
        res.file = file;
        res.slug = file.split("/").pop().replace(/\.md$/, "");
        return res;
      });
    });
  };

  // Borra el archivo .md y su línea del índice, en un solo cambio.
  gh.deleteEntry = function (file, title) {
    var base;
    return head().then(function (h) {
      base = h;
      return gh.readFile(MANIFEST, base.sha);
    }).then(function (text) {
      var m = JSON.parse(text);
      m.avances = (m.avances || []).filter(function (it) { return (typeof it === "string" ? it : it.file) !== file; });
      return commit(base, [
        { path: "content/" + file, remove: true },
        { path: MANIFEST, content: gh.buildManifest(m) }
      ], "Borra la entrada: " + (title || file));
    });
  };
})();
