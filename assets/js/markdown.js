/*
 * Mini Markdown para esta web (sin dependencias).
 *
 * Admite: encabezados (#), párrafos, negrita, cursiva, tachado, código,
 * enlaces, imágenes, listas (con viñetas, numeradas y anidadas), citas (>),
 * tablas, bloques de código (```) y líneas horizontales (---).
 * No admite HTML en bruto: se muestra como texto, por seguridad.
 *
 * Los corchetes fonéticos como [ʋ] o [β̞] se dejan tal cual: solo se
 * convierten en enlace cuando van seguidos de (dirección), sin espacio.
 *
 * Uso: TFGMarkdown.parse(texto) y TFGMarkdown.frontmatter(texto).
 */
(function () {
  "use strict";

  var LIST_RE = /^( *)([-*+]|\d{1,9}[.)])( +|$)(.*)$/;
  var HR_RE = /^ {0,3}([-*_])( *\1){2,} *$/;
  var HEADING_RE = /^ {0,3}(#{1,6})(?: +(.*?))?(?: +#+)? *$/;
  var FENCE_RE = /^ {0,3}(`{3,}|~{3,}) *([\w+-]*)/;
  var QUOTE_RE = /^ {0,3}> ?/;
  var TABLE_DELIM_RE = /^ *\|? *:?-+:? *(\| *:?-+:? *)*\|? *$/;

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function slugify(text) {
    return String(text)
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/<[^>]+>/g, "")
      .replace(/&[a-z]+;/g, "")
      .replace(/[^\p{L}\p{N}]+/gu, "-")
      .replace(/^-+|-+$/g, "");
  }

  function safeUrl(url) {
    var u = String(url).trim().replace(/&amp;/g, "&");
    if (/^\s*(javascript|vbscript|data):/i.test(u)) return "#";
    return escapeHtml(u);
  }

  function isExternal(url) {
    return /^https?:\/\//i.test(url);
  }

  /* ---------- Elementos en línea ---------- */

  function inline(text) {
    var slots = [];
    function keep(html) {
      slots.push(html);
      return "\u0000" + (slots.length - 1) + "\u0000";
    }

    // 1. Código en línea: `código`
    text = text.replace(/(`+)([^`]|[^`][\s\S]*?[^`])\1(?!`)/g, function (_, ticks, code) {
      return keep("<code>" + escapeHtml(code.replace(/^ (.*) $/, "$1")) + "</code>");
    });

    // 2. Barra invertida para escapar signos: \* \_ \[ ...
    text = text.replace(/\\([\\`*_{}\[\]()#+\-.!|~>])/g, function (_, ch) {
      return keep(escapeHtml(ch));
    });

    text = escapeHtml(text);

    // 3. Imágenes: ![texto](dirección)
    text = text.replace(/!\[([^\]]*)\]\(([^)\s]+)(?: +&quot;(.*?)&quot;)?\)/g, function (_, alt, src, title) {
      return keep('<img src="' + safeUrl(src) + '" alt="' + alt + '"' + (title ? ' title="' + title + '"' : "") + ' loading="lazy">');
    });

    // 4. Enlaces: [texto](dirección)
    text = text.replace(/\[((?:[^\[\]]|\[[^\[\]]*\])+)\]\(([^)\s]+)(?: +&quot;(.*?)&quot;)?\)/g, function (_, label, href, title) {
      var ext = isExternal(href.replace(/&amp;/g, "&"));
      return keep(
        '<a href="' + safeUrl(href) + '"' +
        (title ? ' title="' + title + '"' : "") +
        (ext ? ' target="_blank" rel="noopener"' : "") + ">" +
        emphasis(label) + "</a>"
      );
    });

    // 5. Enlaces automáticos: <https://...> y direcciones sueltas
    text = text.replace(/&lt;(https?:\/\/[^\s]+?)&gt;/g, function (_, url) {
      return keep('<a href="' + safeUrl(url) + '" target="_blank" rel="noopener">' + url + "</a>");
    });
    text = text.replace(/(^|[\s(«])(https?:\/\/[^\s<\u0000]*[^\s<\u0000.,;:!?)»'])/g, function (_, pre, url) {
      return pre + keep('<a href="' + safeUrl(url) + '" target="_blank" rel="noopener">' + url + "</a>");
    });

    text = emphasis(text);

    // 6. Salto de línea forzado: dos espacios o \ al final de la línea
    text = text.replace(/(?: {2,}|\\)\n/g, "<br>\n");

    // Restaurar lo guardado (puede haber anidamiento)
    for (var guard = 0; guard < 5 && text.indexOf("\u0000") !== -1; guard++) {
      text = text.replace(/\u0000(\d+)\u0000/g, function (_, n) { return slots[+n]; });
    }
    return text;
  }

  function emphasis(text) {
    return text
      .replace(/\*\*(?=\S)([\s\S]*?\S)\*\*/g, "<strong>$1</strong>")
      .replace(/(^|[^\p{L}\p{N}_])__(?=\S)([\s\S]*?\S)__(?![\p{L}\p{N}_])/gu, "$1<strong>$2</strong>")
      .replace(/\*(?=\S)([\s\S]*?\S)\*/g, "<em>$1</em>")
      .replace(/(^|[^\p{L}\p{N}_])_(?=\S)([\s\S]*?\S)_(?![\p{L}\p{N}_])/gu, "$1<em>$2</em>")
      .replace(/~~(?=\S)([\s\S]*?\S)~~/g, "<del>$1</del>");
  }

  /* ---------- Bloques ---------- */

  function isBlank(line) {
    return /^\s*$/.test(line);
  }

  function indentOf(line) {
    return line.match(/^ */)[0].length;
  }

  function startsBlock(line, next) {
    if (HEADING_RE.test(line) && /^ {0,3}#{1,6}( |$)/.test(line)) return true;
    if (FENCE_RE.test(line) || QUOTE_RE.test(line) || HR_RE.test(line)) return true;
    var m = line.match(LIST_RE);
    if (m && m[4].trim() !== "" && (!/\d/.test(m[2]) || /^1[.)]$/.test(m[2]))) return true;
    if (next !== undefined && line.indexOf("|") !== -1 && TABLE_DELIM_RE.test(next) && next.indexOf("-") !== -1) return true;
    return false;
  }

  function splitRow(line) {
    var s = line.trim();
    if (s.charAt(0) === "|") s = s.slice(1);
    if (s.slice(-1) === "|" && s.slice(-2) !== "\\|") s = s.slice(0, -1);
    var cells = [];
    var cur = "";
    for (var k = 0; k < s.length; k++) {
      if (s[k] === "\\" && s[k + 1] === "|") { cur += "\\|"; k++; continue; }
      if (s[k] === "|") { cells.push(cur.trim()); cur = ""; continue; }
      cur += s[k];
    }
    cells.push(cur.trim());
    return cells;
  }

  function parseTable(lines, i) {
    var head = splitRow(lines[i]);
    var aligns = splitRow(lines[i + 1]).map(function (c) {
      var l = c.charAt(0) === ":";
      var r = c.slice(-1) === ":";
      return l && r ? "center" : r ? "right" : l ? "left" : "";
    });
    function cell(tag, content, k) {
      var a = aligns[k] ? ' style="text-align:' + aligns[k] + '"' : "";
      return "<" + tag + a + ">" + inline(content || "") + "</" + tag + ">";
    }
    var html = '<div class="tabla"><table><thead><tr>';
    head.forEach(function (c, k) { html += cell("th", c, k); });
    html += "</tr></thead><tbody>";
    i += 2;
    while (i < lines.length && !isBlank(lines[i]) && lines[i].indexOf("|") !== -1) {
      var row = splitRow(lines[i]);
      html += "<tr>";
      for (var k = 0; k < head.length; k++) html += cell("td", row[k], k);
      html += "</tr>";
      i++;
    }
    html += "</tbody></table></div>";
    return { html: html, next: i };
  }

  function parseList(lines, i) {
    var first = lines[i].match(LIST_RE);
    var base = first[1].length;
    var ordered = /\d/.test(first[2]);
    var start = ordered ? parseInt(first[2], 10) : 1;
    var items = [];
    var current = null;
    var loose = false;
    var blank = false;

    while (i < lines.length) {
      var line = lines[i];

      if (isBlank(line)) {
        var j = i + 1;
        while (j < lines.length && isBlank(lines[j])) j++;
        if (j >= lines.length) break;
        var nm = lines[j].match(LIST_RE);
        var sameList = nm && nm[1].length === base && /\d/.test(nm[2]) === ordered;
        if (sameList || indentOf(lines[j]) > base) {
          if (current) current.lines.push("");
          blank = true;
          i++;
          continue;
        }
        break;
      }

      var m = line.match(LIST_RE);
      var ind = indentOf(line);

      if (m && ind <= base + 1 && ind >= base) {
        if (/\d/.test(m[2]) !== ordered) break;
        if (blank && current) loose = true;
        blank = false;
        current = { lines: [m[4]], pad: m[1].length + m[2].length + Math.max(1, Math.min(m[3].length, 4)) };
        items.push(current);
        i++;
        continue;
      }

      if (current && ind > base) {
        if (blank && !LIST_RE.test(line.trim())) loose = true;
        blank = false;
        current.lines.push(line.slice(Math.min(ind, current.pad)));
        i++;
        continue;
      }

      // Continuación perezosa del texto del elemento
      if (current && !blank && !startsBlock(line, lines[i + 1])) {
        current.lines.push(line.trim());
        i++;
        continue;
      }
      break;
    }

    var tag = ordered ? "ol" : "ul";
    var html = "<" + tag + (ordered && start !== 1 ? ' start="' + start + '"' : "") + ">";
    items.forEach(function (it) {
      var inner = blocks(it.lines);
      if (!loose) inner = inner.replace(/^<p>([\s\S]*?)<\/p>/, "$1");
      inner = inner.replace(/^\[( |x|X)\] /, function (_, mark) {
        return '<input type="checkbox" disabled' + (mark === " " ? "" : " checked") + "> ";
      });
      html += "<li>" + inner + "</li>";
    });
    return { html: html + "</" + tag + ">", next: i };
  }

  function blocks(lines) {
    var out = [];
    var i = 0;

    while (i < lines.length) {
      var line = lines[i];

      if (isBlank(line)) { i++; continue; }

      // Bloque de código con ``` o ~~~
      var fence = line.match(FENCE_RE);
      if (fence) {
        var marker = fence[1];
        var code = [];
        i++;
        while (i < lines.length && lines[i].trim().indexOf(marker) !== 0) {
          code.push(lines[i]);
          i++;
        }
        i++;
        out.push("<pre><code" + (fence[2] ? ' class="language-' + escapeHtml(fence[2]) + '"' : "") + ">" + escapeHtml(code.join("\n")) + "</code></pre>");
        continue;
      }

      // Encabezado
      var h = line.match(HEADING_RE);
      if (h && /^ {0,3}#{1,6}( |$)/.test(line)) {
        var level = h[1].length;
        var content = inline(h[2] || "");
        out.push("<h" + level + ' id="' + slugify(content) + '">' + content + "</h" + level + ">");
        i++;
        continue;
      }

      // Línea horizontal
      if (HR_RE.test(line)) {
        out.push("<hr>");
        i++;
        continue;
      }

      // Cita
      if (QUOTE_RE.test(line)) {
        var quote = [];
        while (i < lines.length && !isBlank(lines[i])) {
          quote.push(lines[i].replace(QUOTE_RE, ""));
          i++;
        }
        out.push("<blockquote>" + blocks(quote) + "</blockquote>");
        continue;
      }

      // Tabla
      if (line.indexOf("|") !== -1 && i + 1 < lines.length && TABLE_DELIM_RE.test(lines[i + 1]) && lines[i + 1].indexOf("-") !== -1) {
        var t = parseTable(lines, i);
        out.push(t.html);
        i = t.next;
        continue;
      }

      // Lista
      if (LIST_RE.test(line) && line.match(LIST_RE)[4].trim() !== "") {
        var l = parseList(lines, i);
        out.push(l.html);
        i = l.next;
        continue;
      }

      // Párrafo
      var para = [line.replace(/^ +/, "")];
      i++;
      while (i < lines.length && !isBlank(lines[i]) && !startsBlock(lines[i], lines[i + 1])) {
        para.push(lines[i].replace(/^ +/, ""));
        i++;
      }
      out.push("<p>" + inline(para.join("\n")) + "</p>");
    }
    return out.join("\n");
  }

  function parse(markdown) {
    var text = String(markdown || "")
      .replace(/^﻿/, "")
      .replace(/\r\n?/g, "\n")
      .replace(/\t/g, "    ");
    return blocks(text.split("\n"));
  }

  /* ---------- Cabecera YAML (frontmatter) ---------- */

  function splitFlow(inner) {
    var parts = [];
    var cur = "";
    var quote = null;
    for (var k = 0; k < inner.length; k++) {
      var ch = inner[k];
      if (quote) {
        cur += ch;
        if (ch === quote && inner[k - 1] !== "\\") quote = null;
      } else if (ch === '"' || ch === "'") {
        quote = ch;
        cur += ch;
      } else if (ch === ",") {
        parts.push(cur);
        cur = "";
      } else {
        cur += ch;
      }
    }
    if (cur.trim() !== "") parts.push(cur);
    return parts;
  }

  function scalar(raw) {
    var s = String(raw).trim();
    if (s.length >= 2 && s.charAt(0) === '"' && s.slice(-1) === '"') {
      return s.slice(1, -1).replace(/\\"/g, '"').replace(/\\\\/g, "\\");
    }
    if (s.length >= 2 && s.charAt(0) === "'" && s.slice(-1) === "'") {
      return s.slice(1, -1).replace(/''/g, "'");
    }
    s = s.replace(/\s+#.*$/, "");
    if (s === "true") return true;
    if (s === "false") return false;
    if (s === "null" || s === "~") return "";
    return s;
  }

  function value(raw) {
    var s = String(raw).trim();
    if (s.charAt(0) === "[" && s.slice(-1) === "]") {
      var inner = s.slice(1, -1).trim();
      return inner ? splitFlow(inner).map(scalar) : [];
    }
    return scalar(s);
  }

  function frontmatter(text) {
    var src = String(text || "").replace(/^﻿/, "").replace(/\r\n?/g, "\n");
    var m = src.match(/^---[ \t]*\n([\s\S]*?)\n---[ \t]*(?:\n|$)/);
    if (!m) return { data: {}, body: src };
    var data = {};
    var key = null;
    m[1].split("\n").forEach(function (line) {
      if (/^\s*(#.*)?$/.test(line)) return;
      var item = line.match(/^\s*-\s+(.*)$/);
      if (item && key) {
        if (!Array.isArray(data[key])) data[key] = [];
        data[key].push(scalar(item[1]));
        return;
      }
      var kv = line.match(/^([A-Za-z_][\w-]*)\s*:\s*(.*)$/);
      if (kv) {
        key = kv[1];
        data[key] = value(kv[2]);
      }
    });
    return { data: data, body: src.slice(m[0].length) };
  }

  window.TFGMarkdown = {
    parse: parse,
    inline: inline,
    frontmatter: frontmatter,
    escape: escapeHtml,
    slugify: slugify
  };
})();
