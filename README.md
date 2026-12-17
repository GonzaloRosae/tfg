# TFG · [ʋ] en Cádiz

Diario de avances del TFG de Gonzalo de la Rosa Palacio (Grado en Lingüística y Lenguas Aplicadas, Universidad de Cádiz), tutorizado por Luis Escoriza Morera.

- Web publicada: <https://gonzalo-rosae.github.io/tfg/>
- Es una web estática hecha a mano: HTML, CSS y JavaScript, sin compilación y sin nada que instalar. GitHub Pages sirve los archivos tal cual.
- Todo se puede actualizar desde el navegador, en github.com, sin tener el proyecto en tu ordenador.

---

## 1. Cómo está organizado

```
index.html, avances.html, ...   Las páginas de la web (casi no hace falta tocarlas)
config.js                       Configuración: repositorio, correo y comentarios (giscus)

content/
  index.json                    El índice de contenidos: una línea por archivo .md
  avances/                      Entradas del diario de avances
  preguntas/                    Preguntas para Luis
  decisiones/                   Registro de decisiones
  paginas/                      Textos fijos: inicio, metodología e índice en sucio

data/
  documents.json                Fichas de los documentos descargables
  bibliografia.json             Referencias bibliográficas
  estado.json                   Fase actual, siguiente hito y fases del trabajo

docs/                           Los archivos descargables (PDF, TXT...)
assets/                         Estilos, scripts e icono
```

La regla general: **el texto va en archivos `.md` y los listados van en archivos `.json`**.

---

## 2. Añadir una entrada de avances desde el navegador

1. Abre la página **Avances** de la web y pulsa **Nueva entrada**. Se abre el editor de GitHub en la carpeta `content/avances` con una plantilla ya escrita. (Si no aparece la plantilla, en la misma página, dentro de «Cómo añadir una entrada desde el navegador», está para copiarla.)
2. Cambia el nombre del archivo: la fecha y dos o tres palabras, **sin tildes, sin eñes y sin espacios**. Por ejemplo: `2027-01-10-piloto-de-grabacion.md`.
3. Rellena la cabecera y escribe el texto debajo:

   ```
   ---
   title: "Piloto de grabación"
   date: "2027-01-10"
   phase: "diseño"
   tags: [grabación, piloto]
   summary: "Primera prueba del equipo de grabación."
   documents: []
   ---

   Aquí va el texto de la entrada. Se pueden usar **negritas**, *cursivas*,
   listas con guiones, enlaces como [este](metodologia.html) y tablas.
   ```

   - `phase` es una de estas: `diseño`, `grabación`, `análisis`, `redacción`.
   - `tags` son palabras libres, separadas por comas, entre corchetes.
   - `documents` es opcional: los `id` de los documentos relacionados, por ejemplo `[indice-en-sucio]`.

4. Pulsa **Commit changes** (y otra vez **Commit changes** en la ventana que se abre).
5. **Paso obligatorio:** añade el archivo al índice. En la página Avances pulsa **Editar la lista de entradas** (o abre `content/index.json` en GitHub y pulsa el lápiz) y escribe una línea nueva **al principio** de la lista `"avances"`, justo debajo de `"avances": [`, **terminada en coma**:

   ```
   { "file": "avances/2027-01-10-piloto-de-grabacion.md", "title": "Piloto de grabación", "date": "2027-01-10", "phase": "diseño", "tags": ["grabación", "piloto"], "summary": "Primera prueba del equipo de grabación." },
   ```

   El formato exacto de cada línea es:

   ```
   { "file": "avances/NOMBRE-DEL-ARCHIVO.md", "title": "...", "date": "AAAA-MM-DD", "phase": "...", "tags": ["...", "..."], "summary": "..." },
   ```

6. Pulsa **Commit changes**. En uno o dos minutos la entrada aparece en la web, y la fecha de «Última actualización» del inicio se actualiza sola.

Notas sobre `content/index.json`:

- La ruta de `file` empieza por la carpeta (`avances/`, `preguntas/` o `decisiones/`), sin `content/`.
- En el índice, a diferencia de la cabecera del `.md`, las etiquetas van cada una entre comillas: `["grabación", "piloto"]`.
- Cada línea termina en coma **salvo la última de cada lista**. Si añades siempre al principio y con coma, no hay que pensar en ello.
- Si te equivocas en un dato del índice, no pasa nada grave: **la web usa siempre los datos del archivo `.md`**. El índice sirve sobre todo para saber qué archivos existen. Por eso, si no quieres repetir datos, basta con una línea corta: `{ "file": "avances/2027-01-10-piloto-de-grabacion.md" },`
- Si falta o sobra una coma, la web muestra un aviso rojo que lo dice. Basta con corregir la coma.

---

## 3. Subir un documento

1. En la página **Índice y documentos** pulsa **Subir documento** (abre la subida de GitHub en la carpeta `docs/`). Arrastra el archivo y pulsa **Commit changes**. Usa un nombre sin tildes, eñes ni espacios: `indice-en-sucio-tfg-v2.pdf`.
2. Pulsa **Editar la lista de documentos** (abre `data/documents.json`) y añade una ficha al principio de la lista `"documents"`, terminada en coma:

   ```
   { "id": "indice-en-sucio", "title": "Índice en sucio del TFG", "version": 2, "date": "2027-01-10", "type": "índice", "file": "docs/indice-en-sucio-tfg-v2.pdf", "notes": "Versión corregida.", "status": "enviado a Luis" },
   ```

   - `id`: identificador del documento. **Para una versión nueva de un documento que ya existe, repite el mismo `id`** y sube el número de `version`. La web enseña la más reciente y pliega las anteriores.
   - `type`: `índice`, `metodología`, `materiales`, `resultados` u `otro`.
   - `status`: `borrador`, `enviado a Luis` o `definitivo`.
   - `file`: la ruta del archivo, empezando por `docs/`.

3. Si el archivo aún no está subido, el botón de descarga se sustituye por «Archivo pendiente de subir». Cuando lo subas, quita también «Pendiente de subir» de las notas.

**Otra opción:** pedírselo a Claude Code en la carpeta del repositorio, por ejemplo: «Añade este PDF como versión 2 del índice en sucio, con estado enviado a Luis».

---

## 4. Preguntas para Luis

**Añadir una pregunta:** en la página **Preguntas** pulsa **Nueva pregunta**, cambia el nombre del archivo y escribe la pregunta:

```
---
title: "¿Pregunta para Luis?"
date: "2027-01-10"
status: "pendiente"
answer: ""
answer_date: ""
---

Contexto de la pregunta (opcional).
```

Después añade la línea al principio de la lista `"preguntas"` de `content/index.json`:

```
{ "file": "preguntas/2027-01-10-pregunta-corta.md", "title": "¿Pregunta para Luis?", "date": "2027-01-10", "status": "pendiente" },
```

**Marcarla como respondida:** pulsa **Editar en GitHub** en esa pregunta y cambia la cabecera:

```
status: "respondida"
answer: "Texto de la respuesta, en una sola línea."
answer_date: "2027-01-12"
```

Cada pregunta tiene su propio hilo de comentarios. Además, la página tiene botones **Enviar un comentario por correo** y **Responder por correo**, para que Luis pueda contestar aunque no tenga cuenta de GitHub.

---

## 5. Decisiones

En la página **Decisiones** pulsa **Nueva decisión**:

```
---
title: "Decisión tomada"
date: "2027-01-10"
who: "ambos"
rationale: "Motivo en una línea."
---
```

`who` es `Gonzalo`, `Luis` o `ambos`. Después añade la línea al principio de la lista `"decisiones"` de `content/index.json`:

```
{ "file": "decisiones/2027-01-10-decision-corta.md", "title": "Decisión tomada", "date": "2027-01-10", "who": "ambos", "rationale": "Motivo en una línea." },
```

---

## 6. Otras cosas que se editan a menudo

| Qué | Archivo |
|---|---|
| Fase actual, siguiente hito y fases | `data/estado.json` |
| Resumen y título de la portada | `content/paginas/inicio.md` |
| Metodología | `content/paginas/metodologia.md` |
| Índice en sucio | `content/paginas/indice-en-sucio.md` |
| Bibliografía | `data/bibliografia.json` |

Todas las páginas tienen un botón **Editar en GitHub** que abre directamente el archivo correspondiente.

En la bibliografía, `status` es `verificada` o `por completar` (esta última muestra una etiqueta visible), y el `doi` se escribe solo con el número, por ejemplo `10.3989/loquens.2020.067`. No inventes datos: si falta algo, deja el campo vacío y marca `por completar`.

---

## 7. Reglas de la cabecera de los archivos `.md`

- La cabecera va entre dos líneas `---` al principio del archivo.
- Una línea por dato: `nombre: "valor"`. Pon los textos **entre comillas dobles**, sobre todo si llevan dos puntos.
- Las fechas siempre como `AAAA-MM-DD`: `"2027-01-10"`.
- Las listas, entre corchetes y separadas por comas: `[reunión, acuerdos]`.
- Dentro de los textos, usa comillas angulares («»), no comillas rectas.
- Los símbolos del AFI ([ʋ], [β̞], /b/...) se escriben tal cual. Los corchetes solo se convierten en enlace si van pegados a un paréntesis con dirección: `[texto](pagina.html)`.

---

## 8. Publicar la web (una sola vez)

1. En GitHub, crea un repositorio **público** y vacío llamado `tfg` (sin README, sin licencia, sin .gitignore).
2. En la carpeta del proyecto, conecta y sube:

   ```
   git remote add origin https://github.com/gonzalo-rosae/tfg.git
   git push -u origin main
   ```

3. En el repositorio: **Settings → Pages → Build and deployment → Source: Deploy from a branch**. Elige la rama `main` y la carpeta **`/ (root)`** (no `/docs`: esa carpeta es la de los documentos). Guarda.
4. En uno o dos minutos la web estará en <https://gonzalo-rosae.github.io/tfg/>.

No hace falta GitHub Actions: cada cambio que guardes en `main` se publica solo. El archivo vacío `.nojekyll` es importante: sin él, GitHub transformaría los `.md` y la web no podría leerlos.

---

## 9. Activar los comentarios (giscus)

Los comentarios se guardan en GitHub Discussions del propio repositorio. Mientras no los actives, la web muestra un aviso en su lugar.

1. **Activa Discussions:** en el repositorio, **Settings → General → Features**, marca **Discussions**.
2. **Crea una categoría para los comentarios:** en la pestaña **Discussions**, pulsa el lápiz junto a **Categories → New category**. Nombre: `Comentarios`. Formato: **Announcement** (así solo giscus y tú podéis abrir hilos nuevos; los demás responden dentro). Guarda.
3. **Instala la app de giscus:** entra en <https://github.com/apps/giscus>, pulsa **Install** y elige **Only select repositories → tfg**.
4. **Consigue los identificadores:** entra en <https://giscus.app/es>. En «Repositorio» escribe `gonzalo-rosae/tfg` (debe salir en verde). En «Categoría de Discussion» elige `Comentarios`. Baja hasta «Habilitar giscus»: en el código que aparece, copia el valor de `data-repo-id` (empieza por `R_`) y el de `data-category-id` (empieza por `DIC_`).
5. **Pégalos en `config.js`:** ábrelo en GitHub, pulsa el lápiz y sustituye `PEGA_AQUI_EL_REPO_ID` y `PEGA_AQUI_EL_CATEGORY_ID` por esos valores. Pulsa **Commit changes**.

Detalles:

- Para comentar hace falta una cuenta de GitHub. Por eso la página de preguntas tiene también los botones de correo.
- Cada entrada, la metodología, el índice en sucio y cada pregunta tienen su propio hilo. El hilo se crea en Discussions con el primer comentario y se llama como el archivo, por ejemplo `avances/2026-12-17-reunion-inicial-acuerdos`. **Si cambias el nombre de un archivo, su hilo antiguo deja de mostrarse** (no se borra, sigue en Discussions).
- Los comentarios cambian a modo claro u oscuro junto con la web.

---

## 10. Ver la web en tu ordenador

Abrir `index.html` con doble clic **no funciona**: el navegador no deja que una página abierta como archivo lea los `.md` y `.json`, y la web muestra un aviso. Lo más sencillo es mirar la versión publicada, que se actualiza uno o dos minutos después de cada cambio.

Si algún día quieres verla en local antes de publicar, cualquier servidor estático sirve. Por ejemplo, con Python ya instalado, en la carpeta del proyecto:

```
python -m http.server 8000
```

y abre <http://localhost:8000/>.

---

## 11. Privacidad

- **El repositorio tiene que ser público** (GitHub Pages gratuito y giscus lo exigen). Cualquiera que entre en github.com/gonzalo-rosae/tfg puede leer todos los archivos, y GitHub sí aparece en los buscadores. Escribe pensando en que es público.
- Las páginas llevan `noindex, nofollow` para que la web no aparezca en los buscadores. El `robots.txt` está incluido, pero los buscadores solo leen el que está en la raíz del dominio (`gonzalo-rosae.github.io/robots.txt`), así que la protección real son las etiquetas `noindex`.
- No subas nunca grabaciones, datos de participantes ni información personal de nadie más allá de tu nombre y el de Luis.
- Los commits llevan el nombre y el correo configurados en git. Si prefieres no mostrar tu correo, GitHub ofrece una dirección `noreply` en **Settings → Emails**.

---

## 12. Si algo no se ve bien

- **Aviso rojo en una página:** casi siempre es una coma o unas comillas en un `.json`. El aviso dice qué archivo es.
- **Un cambio no aparece:** espera uno o dos minutos y recarga. A veces la caché de GitHub tarda hasta diez minutos.
- **Una entrada no aparece en la lista:** falta su línea en `content/index.json`, o la ruta de `file` no coincide con el nombre real del archivo (mayúsculas, tildes, extensión).

---

## 13. Cómo funciona por dentro

Para quien mantenga la web (o para Claude Code):

- `assets/js/app.js`: núcleo. Pinta la cabecera y el pie, gestiona el modo oscuro, carga `content/index.json` y los `.md` (con `fetch`), construye los enlaces de edición a partir de `config.js` y monta giscus.
- `assets/js/markdown.js`: un analizador de Markdown propio y pequeño, sin dependencias externas. Admite encabezados, párrafos, negrita, cursiva, enlaces, listas anidadas, citas, tablas, código y líneas horizontales. No admite HTML en bruto (se muestra como texto).
- `assets/js/paginas/*.js`: un archivo por página. Cada HTML indica su página con `data-page` en `<body>`.
- La búsqueda se hace en el navegador: lee el índice, los `.md` y `data/documents.json` y no distingue mayúsculas ni tildes.
- giscus usa `mapping: specific` con un término fijo por hilo (`avances/<archivo>`, `preguntas/<archivo>`, `paginas/<archivo>`), porque todas las entradas comparten la misma página `entrada.html?id=...`.
- No hay compilación: lo que está en `main` es exactamente lo que se publica.
