# TFG · [ʋ] en Cádiz

Diario de avances del TFG de Gonzalo de la Rosa Palacio (Grado en Lingüística y Lenguas Aplicadas, Universidad de Cádiz), tutorizado por Luis Escoriza Morera.

- Web publicada: <https://gonzalorosae.es/tfg/> (la dirección <https://gonzalorosae.github.io/tfg/> redirige ahí)
- Repositorio: <https://github.com/GonzaloRosae/tfg>
- Es una web estática hecha a mano: HTML, CSS y JavaScript, sin compilación y sin nada que instalar. GitHub Pages sirve los archivos tal cual.
- Todo se puede actualizar desde el navegador, en github.com, sin tener el proyecto en tu ordenador.

---

## 1. Cómo está organizado

```
index.html, avances.html, ...   Las páginas de la web (casi no hace falta tocarlas)
config.js                       Configuración: repositorio, correo y clave del formulario de comentarios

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

## 2. Añadir, editar y borrar entradas de avances

### La forma fácil: el editor de la web

La web tiene un editor propio para las entradas de **Avances**. Escribes en un formulario normal (título, fecha, fase, etiquetas, resumen, documentos relacionados y texto) y, al pulsar **Publicar entrada**, la web guarda en GitHub el archivo `.md` y su línea de `content/index.json` a la vez, en un solo cambio. No hay que tocar el índice ni preocuparse por las comas.

**Activarlo (una sola vez por navegador):**

1. Abre <https://gonzalorosae.es/tfg/editar.html>. Como aún no hay clave, la página explica los pasos.
2. Crea en GitHub una clave de acceso limitada a este repositorio: entra en <https://github.com/settings/personal-access-tokens/new> y rellena:
   - **Token name:** por ejemplo, `Web del TFG`.
   - **Expiration:** la duración que prefieras. Cuando caduque, crea otra y pégala de nuevo.
   - **Repository access:** **Only select repositories** → `GonzaloRosae/tfg`.
   - **Permissions → Repository permissions → Contents:** **Read and write**.
3. Pulsa **Generate token**, copia la clave (empieza por `github_pat_`), pégala en `editar.html` y pulsa **Guardar la clave**. La web comprueba que funciona.

La clave se guarda **solo en ese navegador** (no va al repositorio ni a ningún otro sitio). En el móvil o en otro ordenador hay que pegarla otra vez. Luis no tiene clave, así que no ve ningún botón de edición.

**Usarlo:**

- **Nueva entrada:** en **Avances**, pulsa **Nueva entrada** (con la edición activada, abre el editor de la web en vez de GitHub). El nombre del archivo se crea solo a partir de la fecha y el título.
- **Editar:** abre la entrada y pulsa **Editar**. El texto se lee directamente de GitHub, así que siempre es la versión más reciente.
- **Borrar:** abre la entrada y pulsa **Borrar** (pide confirmación), o usa **Borrar entrada** dentro del editor. Se borran el archivo y su línea del índice. GitHub guarda una copia en el historial, así que se puede recuperar.
- **Vista previa** enseña cómo quedará el texto antes de guardarlo.
- Después de guardar, la web publicada tarda uno o dos minutos en mostrar el cambio.
- Si cambias la fecha de una entrada ya creada, el nombre del archivo se queda como estaba. No pasa nada: la web ordena por la fecha de dentro.
- **Desactivar** (al pie del editor) borra la clave de ese navegador. Si pierdes un dispositivo o crees que alguien tiene la clave, bórrala también en GitHub: **Settings → Developer settings → Personal access tokens → Fine-grained tokens**.

El editor solo cubre las entradas de Avances. Preguntas, decisiones, documentos y páginas se siguen editando como se explica abajo.

### La otra forma: el editor de GitHub

Sin la edición activada, todo funciona como antes:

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

Debajo de cada pregunta hay un formulario de comentarios (sección 9): la respuesta de Luis te llega por correo y tú la pasas a la pregunta. La página tiene además los botones **Enviar un comentario por correo** y **Responder por correo**, que abren directamente su programa de correo.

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

## 8. Cómo se publica

Ya está configurado; esta sección es solo de referencia.

- El repositorio es `GonzaloRosae/tfg` y es **público**.
- GitHub Pages publica la rama `main` desde la carpeta **`/ (root)`** (en **Settings → Pages**, «Deploy from a branch»). No elijas `/docs`: esa carpeta es la de los documentos.
- La cuenta GonzaloRosae tiene el dominio propio `gonzalorosae.es` en su web personal (repositorio `GonzaloRosae.github.io`), así que esta web sale en <https://gonzalorosae.es/tfg/>. Si algún día creas una carpeta `tfg` en la web personal, quedaría tapada por esta.
- No hace falta GitHub Actions: cada cambio que guardes en `main` se publica solo en uno o dos minutos.
- El archivo vacío `.nojekyll` es importante: sin él, GitHub transformaría los `.md` y la web no podría leerlos.

---

## 9. Comentarios (formulario que llega por correo)

Al final de cada entrada de avances, del índice en sucio, de la metodología y de cada pregunta hay un formulario con dos campos, **Nombre** y **Comentario**, y el botón **Enviar comentario**. Quien comenta no necesita ninguna cuenta. Lo que escribe te llega por correo a través de Web3Forms (<https://web3forms.com>), un servicio gratuito que reenvía formularios. Los comentarios **no se publican solos** en la web: tú decides qué pasar a la página.

### La clave de Web3Forms

**Ya está puesta** en `config.js`, con la cuenta de Web3Forms de `gonzalo.delarosapalacio@alum.uca.es`: los comentarios llegan a ese correo. Estos pasos quedan como referencia, por si algún día hay que crear una clave nueva:

1. Entra en <https://web3forms.com>, crea una cuenta con el correo en el que quieres recibir los comentarios y elige el plan gratuito.
2. En «Create Your First Form» (o, más adelante, al crear un formulario nuevo en el panel de <https://app.web3forms.com>), escribe un nombre para reconocerlo en «Form Name», por ejemplo `TFG · comentarios`, y `gonzalorosae.es/tfg` en «Website URL». Pulsa **Create Form**.
3. En el paso siguiente aparece la clave de acceso («access key»): una serie larga de letras y números separados por guiones. Cópiala. Siempre se puede volver a consultar en el panel de Web3Forms.
4. Abre `config.js` en GitHub, pulsa el lápiz y pega la clave en `accessKey`, sin borrar las comillas:

   ```
   web3forms: {
     accessKey: "aquí-va-la-clave"
   }
   ```

5. Pulsa **Commit changes**. En uno o dos minutos el formulario ya usa la clave nueva. Para comprobarlo, deja un comentario de prueba en cualquier entrada y mira que te llega el correo (la primera vez, revisa también la carpeta de correo no deseado).

La clave puede quedar a la vista en el repositorio público: según Web3Forms, solo sirve para enviarte correos a ti. Si algún día empieza a llegarte spam, crea una clave nueva en el panel de Web3Forms y cámbiala en `config.js`.

Si en `accessKey` hay un texto que empieza por `PEGA_AQUI`, el formulario se ve, pero al enviarlo muestra un aviso con un enlace para mandar el comentario por correo.

### Cómo funciona en el día a día

1. **Luis comenta.** Escribe su nombre y su comentario al final de una entrada, de una página o de una pregunta, y pulsa **Enviar comentario**. Sin salir de la página, ve el aviso «Comentario enviado. Gracias, Luis.».
2. **Te llega un correo** con el asunto **[TFG web] Nuevo comentario**. Dentro van `Nombre`, `Comentario` y dos datos para saber a qué se refiere: `Pagina` (el título de la entrada, de la página o de la pregunta, por ejemplo «Avance: Reunión inicial con Luis Escoriza: acuerdos» o «Pregunta: …») y `URL` (la dirección exacta). Lo envía `notify@web3forms.com`. **El correo puede tardar un rato en llegar**: en la primera prueba tardó varios minutos. Si Luis te dice que ha comentado y aún no tienes el correo, mira en el panel de Web3Forms (ver «Detalles»).
3. **Lo pasas a la web:**
   - **Comentario sobre una entrada de avances:** abre la entrada, pulsa **Editar esta entrada en GitHub** y añade el comentario al final del texto, por ejemplo:

     ```
     ## Comentario de Luis (12 de enero de 2027)

     > Texto del comentario.
     ```

   - **Respuesta a una pregunta:** pulsa **Editar en GitHub** en la pregunta y márcala como respondida (sección 4): `status: "respondida"`, la respuesta en `answer` y la fecha en `answer_date`. La pregunta pasa sola al grupo «Respondidas».
   - **Comentario sobre el índice en sucio o la metodología:** pulsa **Editar esta página en GitHub** y corrige o añade lo que haga falta.
4. Pulsa **Commit changes**. En uno o dos minutos el cambio está en la web.

Si el envío falla (sin conexión, clave mal copiada o un fallo de Web3Forms), el formulario no borra nada y muestra un aviso con un enlace a tu correo. Ese enlace abre el programa de correo de Luis con el comentario ya copiado, así que no se pierde.

Detalles:

- **Copia de los comentarios en Web3Forms:** además de enviarte el correo, Web3Forms guarda cada comentario durante 30 días (plan gratuito) en su panel: entra en <https://app.web3forms.com> y abre **TFG · comentarios → Submissions**. Ahí aparecen el nombre, el comentario, la página y la dirección, aunque el correo aún no haya llegado. El plan gratuito admite 250 comentarios al mes.
- El formulario lleva un campo oculto (`botcheck`) que las personas no ven y que Web3Forms usa para filtrar envíos automáticos de spam.
- No se pide el correo de Luis. Para contestarle, escríbele tú directamente.
- Si cambias el título de una entrada, los correos nuevos llevan el título nuevo; los antiguos conservan el que tenía al enviarse.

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

- **El repositorio tiene que ser público** (GitHub Pages gratuito lo exige). Cualquiera que entre en github.com/GonzaloRosae/tfg puede leer todos los archivos, y GitHub sí aparece en los buscadores. Escribe pensando en que es público.
- Las páginas llevan `noindex, nofollow` para que la web no aparezca en los buscadores. El `robots.txt` está incluido, pero los buscadores solo leen el que está en la raíz del dominio (aquí, `gonzalorosae.es/robots.txt`, que es el de la web personal), así que la protección real son las etiquetas `noindex`.
- No subas nunca grabaciones, datos de participantes ni información personal de nadie más allá de tu nombre y el de Luis.
- Los comentarios del formulario pasan por Web3Forms y te llegan por correo; no se guardan en el repositorio ni se publican en la web hasta que tú los copies. Al copiarlos, deja fuera cualquier dato personal que no deba ser público.
- La clave de GitHub del editor permite cambiar el repositorio: actívala solo en tus propios dispositivos. Está limitada al repositorio `tfg` y solo a su contenido.
- Los commits llevan el nombre y el correo configurados en git. Si prefieres no mostrar tu correo, GitHub ofrece una dirección `noreply` en **Settings → Emails**.

---

## 12. Si algo no se ve bien

- **Aviso rojo en una página:** casi siempre es una coma o unas comillas en un `.json`. El aviso dice qué archivo es.
- **Un cambio no aparece:** espera uno o dos minutos y recarga. A veces la caché de GitHub tarda hasta diez minutos.
- **El editor dice que «el repositorio ha cambiado mientras guardabas»:** se ha guardado otro cambio a la vez (por ejemplo, desde GitHub). Recarga la página y vuelve a guardar; si ya habías escrito mucho, copia antes el texto.
- **El editor dice que GitHub no acepta la clave:** ha caducado o está mal copiada. Pulsa **Desactivar**, crea una clave nueva y pégala.
- **Una entrada no aparece en la lista:** falta su línea en `content/index.json`, o la ruta de `file` no coincide con el nombre real del archivo (mayúsculas, tildes, extensión).

---

## 13. Cómo funciona por dentro

Para quien mantenga la web (o para Claude Code):

- `assets/js/app.js`: núcleo. Pinta la cabecera y el pie, gestiona el modo oscuro, carga `content/index.json` y los `.md` (con `fetch`), construye los enlaces de edición a partir de `config.js` y pinta el formulario de comentarios (`TFG.commentForm`).
- `assets/js/markdown.js`: un analizador de Markdown propio y pequeño, sin dependencias externas. Admite encabezados, párrafos, negrita, cursiva, enlaces, listas anidadas, citas, tablas, código y líneas horizontales. No admite HTML en bruto (se muestra como texto).
- `assets/js/paginas/*.js`: un archivo por página. Cada HTML indica su página con `data-page` en `<body>`.
- `assets/js/editor.js` y `assets/js/paginas/editar.js`: el editor de entradas. Con la clave guardada en `localStorage` (`tfg-clave-github`), usa la API de Git de GitHub (`git/refs`, `git/trees`, `git/commits`) para hacer un único commit con el `.md` y `content/index.json`. Lee el índice del mismo commit sobre el que escribe y actualiza la rama sin forzar, así que si alguien ha cambiado algo entretanto, el guardado falla en vez de pisarlo. Escribe el índice con el mismo formato de una línea por archivo.
- La búsqueda se hace en el navegador: lee el índice, los `.md` y `data/documents.json` y no distingue mayúsculas ni tildes.
- El formulario de comentarios envía con `fetch` un JSON a `https://api.web3forms.com/submit` con `access_key`, `subject` («[TFG web] Nuevo comentario»), `from_name`, `Pagina`, `URL`, `Nombre` y `Comentario` (más `botcheck` si un robot marca la casilla oculta). Muestra la confirmación o el error en la misma página, sin recargarla.
- No hay compilación: lo que está en `main` es exactamente lo que se publica.
