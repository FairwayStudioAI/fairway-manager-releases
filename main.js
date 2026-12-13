/**
 * Fairway Manager de escritorio.
 *
 * Es una cáscara fina: carga el manager publicado, igual que lo haría el navegador. El
 * contenido se sigue actualizando al publicar en Lovable; esta aplicación solo cambia
 * cuando cambia la cáscara, que es casi nunca.
 *
 * Lo que aporta, y es el único motivo de existir: imprimir a la térmica SIN diálogo,
 * sin ventana que parpadee y sin congelar la caja. Un navegador no puede hacerlo.
 */
const { app, BrowserWindow, ipcMain, dialog, shell } = require("electron");
const { join } = require("node:path");
const ajustes = require("./ajustes");

/** 1 px CSS = 1/96 pulgada = 264,58 micras. Electron mide las páginas en micras. */
const MICRAS_POR_PX = 25400 / 96;

let ventana = null;

function crearVentana() {
  const { url } = ajustes.leer();
  ventana = new BrowserWindow({
    width: 1440,
    height: 900,
    show: false,
    autoHideMenuBar: true,
    backgroundColor: "#14301f",
    title: "Fairway Manager",
    webPreferences: {
      preload: join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  ventana.once("ready-to-show", () => ventana.show());
  ventana.loadURL(url);

  ventana.webContents.setWindowOpenHandler(({ url: destino }) => {
    // La ventana de impresión del navegador se abre con `window.open("")`, es decir
    // about:blank, y se rellena después. Si se bloquea, el manager cree que el navegador
    // le ha prohibido imprimir y da error. Aquí siempre se permite: es nuestra.
    if (!destino || destino === "about:blank") return { action: "allow" };

    // Solo las direcciones web de verdad salen al navegador del sistema; cualquier otro
    // esquema se descarta, que es por donde se cuelan los enlaces con mala idea.
    if (!/^https?:\/\//i.test(destino)) return { action: "deny" };

    if (!destino.startsWith(url)) {
      void shell.openExternal(destino);
      return { action: "deny" };
    }
    return { action: "allow" };
  });

  ventana.on("closed", () => {
    ventana = null;
  });
}

/**
 * Imprime un documento HTML sin diálogo.
 *
 * El alto se mide sobre el propio documento ya compuesto y se le pasa a la impresora:
 * un tique no tiene una altura fija, y si se declara una página de A4 sale medio metro
 * de papel en blanco detrás de cada ticket.
 */
async function imprimirHtml(html, opciones = {}) {
  const { impresora, anchoPapelMm } = ajustes.leer();
  const anchoMm = opciones.anchoPapelMm ?? anchoPapelMm;

  const oculta = new BrowserWindow({
    show: false,
    webPreferences: { offscreen: false, contextIsolation: true, nodeIntegration: false },
  });

  try {
    await oculta.loadURL("data:text/html;charset=utf-8," + encodeURIComponent(html));

    // Esperar a que carguen las imágenes (el logo del club llega por URL).
    await oculta.webContents.executeJavaScript(`
      Promise.all([...document.images].map((img) =>
        img.complete ? null : new Promise((listo) => {
          img.addEventListener("load", listo, { once: true });
          img.addEventListener("error", listo, { once: true });
        })
      )).then(() => true)
    `);

    const altoPx = await oculta.webContents.executeJavaScript(
      "Math.ceil(document.documentElement.getBoundingClientRect().height)",
    );

    await new Promise((listo, fallo) => {
      oculta.webContents.print(
        {
          silent: true,
          printBackground: true,
          deviceName: opciones.impresora || impresora || undefined,
          margins: { marginType: "none" },
          pageSize: {
            width: Math.round(anchoMm * 1000),
            height: Math.max(Math.round(altoPx * MICRAS_POR_PX), 20000),
          },
        },
        (correcto, motivo) => (correcto ? listo() : fallo(new Error(motivo || "Impresión cancelada"))),
      );
    });
  } finally {
    oculta.destroy();
  }
}

ipcMain.handle("impresoras:listar", async () => {
  if (!ventana) return [];
  const lista = await ventana.webContents.getPrintersAsync();
  return lista.map((p) => ({ nombre: p.name, descripcion: p.displayName, pordefecto: p.isDefault }));
});

ipcMain.handle("ajustes:leer", () => ajustes.leer());
ipcMain.handle("ajustes:guardar", (_e, cambios) => ajustes.guardar(cambios ?? {}));
ipcMain.handle("imprimir:html", async (_e, html, opciones) => {
  await imprimirHtml(String(html), opciones ?? {});
  return true;
});

app.whenReady().then(() => {
  crearVentana();
  require("./actualizaciones").vigilar(() => ventana);

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) crearVentana();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

process.on("unhandledRejection", (motivo) => {
  dialog.showErrorBox("Fairway Manager", String(motivo));
});
