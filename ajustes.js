// Ajustes propios de este ordenador: qué impresora usar y de dónde se carga el manager.
// Viven en la carpeta de datos de la aplicación, no en el repositorio.
const { app } = require("electron");
const { join } = require("node:path");
const { readFileSync, writeFileSync } = require("node:fs");

const PORDEFECTO = {
  url: "https://manager.pitchandputtvendrell.com",
  impresora: "",
  anchoPapelMm: 72,
};

const fichero = () => join(app.getPath("userData"), "ajustes.json");

function leer() {
  try {
    return { ...PORDEFECTO, ...JSON.parse(readFileSync(fichero(), "utf8")) };
  } catch {
    return { ...PORDEFECTO };
  }
}

function guardar(cambios) {
  const nuevos = { ...leer(), ...cambios };
  writeFileSync(fichero(), JSON.stringify(nuevos, null, 2), "utf8");
  return nuevos;
}

module.exports = { leer, guardar, PORDEFECTO };
