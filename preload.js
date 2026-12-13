/**
 * Puente entre el manager y la aplicación de escritorio.
 *
 * La web comprueba si existe `window.fairwayEscritorio`: si está, imprime por aquí,
 * sin diálogo ni ventanas. Si no está, es que corre en un navegador normal y sigue
 * usando su camino de siempre.
 */
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("fairwayEscritorio", {
  version: process.env.npm_package_version ?? "",
  imprimirHtml: (html, opciones) => ipcRenderer.invoke("imprimir:html", html, opciones),
  listarImpresoras: () => ipcRenderer.invoke("impresoras:listar"),
  leerAjustes: () => ipcRenderer.invoke("ajustes:leer"),
  guardarAjustes: (cambios) => ipcRenderer.invoke("ajustes:guardar", cambios),
});
