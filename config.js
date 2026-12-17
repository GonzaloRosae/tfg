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
 *  2. email: tu dirección. La usan el botón «Enviar un comentario por
 *     correo» de la página de preguntas y el enlace de emergencia que
 *     aparece si el formulario de comentarios falla.
 *
 *  3. web3forms: la clave del formulario de comentarios. Los comentarios
 *     te llegan por correo a través de Web3Forms (https://web3forms.com).
 *     Si algún día cambias de clave, pega la nueva aquí, entre las comillas
 *     (los pasos están en el README). La clave puede ser pública: solo sirve
 *     para enviarte correos a ti. Si la sustituyes por un texto que empiece
 *     por PEGA_AQUI, el formulario deja de enviar y muestra el enlace de correo.
 */
window.TFG_CONFIG = {
  repo: {
    owner: "GonzaloRosae",
    name: "tfg",
    branch: "main"
  },

  email: "gonzalo.delarosapalacio@alum.uca.es",

  web3forms: {
    accessKey: "ade99356-9612-4519-b7bb-91cf880443e8"
  }
};
