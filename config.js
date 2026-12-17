/*
 * ==========================================================
 *  CONFIGURACIÓN DEL SITIO  ·  TFG · [ʋ] en Cádiz
 * ==========================================================
 *
 *  Este es el único archivo de configuración de la web.
 *  Se puede editar desde GitHub (botón del lápiz) sin instalar nada.
 *
 *  1. repo: dónde está el repositorio. Se usa para los botones
 *     «Editar en GitHub», «Nueva entrada» y «Subir documento».
 *
 *  2. email: dirección del botón «Enviar un comentario por correo»
 *     de la página de preguntas.
 *
 *  3. giscus: comentarios con GitHub Discussions.
 *     Mientras repoId y categoryId empiecen por «PEGA_AQUI», la web
 *     muestra un aviso en lugar de los comentarios.
 *     Los pasos para obtener esos valores están en el README.
 */
window.TFG_CONFIG = {
  repo: {
    owner: "gonzalo-rosae",
    name: "tfg",
    branch: "main"
  },

  email: "gonzalo.delarosapalacio@alum.uca.es",

  giscus: {
    repo: "gonzalo-rosae/tfg",
    repoId: "PEGA_AQUI_EL_REPO_ID",          // empieza por «R_»
    category: "Comentarios",
    categoryId: "PEGA_AQUI_EL_CATEGORY_ID",  // empieza por «DIC_»
    lang: "es"
  }
};
