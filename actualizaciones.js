/**
 * Aviso de versión nueva de la aplicación, con los dos botones de siempre.
 *
 * Ojo con qué actualiza esto: SOLO la cáscara. El manager de dentro se actualiza solo
 * al publicar en Lovable, y de avisar de eso se encarga la propia web. Aquí se avisa
 * cuando cambia el programa instalado, que pasará muy de vez en cuando.
 */
const { dialog, app } = require("electron");

/** Cada cuánto se mira si hay versión nueva publicada. */
const CADA = 60 * 60 * 1000;

function vigilar(obtenerVentana) {
  // En desarrollo no hay nada publicado contra lo que comparar.
  if (!app.isPackaged) return;

  const { autoUpdater } = require("electron-updater");
  autoUpdater.autoDownload = false;
  autoUpdater.autoInstallOnAppQuit = true;

  let preguntando = false;

  autoUpdater.on("update-available", async (info) => {
    if (preguntando) return;
    preguntando = true;
    const respuesta = await dialog.showMessageBox(obtenerVentana(), {
      type: "info",
      title: "Fairway Manager",
      message: "Hay una versión nueva disponible",
      detail: `Versión ${info.version}. Se instala al cerrar la aplicación; no perderás nada de lo que tengas abierto.`,
      buttons: ["Actualizar", "Más tarde"],
      defaultId: 0,
      cancelId: 1,
    });
    preguntando = false;
    if (respuesta.response === 0) void autoUpdater.downloadUpdate();
  });

  autoUpdater.on("update-downloaded", async () => {
    const respuesta = await dialog.showMessageBox(obtenerVentana(), {
      type: "info",
      title: "Fairway Manager",
      message: "La actualización está lista",
      detail: "Se aplica al reiniciar. Si estás cobrando, termina primero.",
      buttons: ["Reiniciar ahora", "Al cerrar"],
      defaultId: 1,
      cancelId: 1,
    });
    if (respuesta.response === 0) autoUpdater.quitAndInstall();
  });

  // Un fallo al comprobar no debe molestar a nadie en el mostrador.
  autoUpdater.on("error", () => {});

  void autoUpdater.checkForUpdates();
  setInterval(() => void autoUpdater.checkForUpdates(), CADA);
}

module.exports = { vigilar };
