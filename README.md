# Fairway Manager · Aplicación de escritorio

Aquí vive la aplicación de escritorio de **Fairway Manager** y sus instaladores.

👉 **Descarga la última versión en [Releases](../../releases).**

## Windows

Descarga el `.exe` y ejecútalo. Como el instalador no está firmado, Windows muestra un
aviso: pulsa **Más información → Ejecutar de todas formas**.

Una vez instalada, la aplicación avisa sola cuando hay una versión nueva.

## Qué es

Una cáscara fina alrededor del manager publicado: **no lleva la web dentro**, la carga
igual que lo haría un navegador. Lo que aporta es imprimir a la impresora térmica
**sin diálogo y sin ventanas**, que es algo que un navegador no puede hacer.

- `main.js` — ventana principal, impresión silenciosa y ajustes.
- `preload.js` — expone el puente que el manager usa para imprimir.
- `ajustes.js` — impresora elegida y dirección del manager, guardados en cada ordenador.
- `actualizaciones.js` — aviso de versión nueva, con «Actualizar» y «Más tarde».

Aquí no hay nada del manager ni datos de ningún club.

## Publicar una versión nueva

1. Sube el número de `version` en `package.json`.
2. Etiqueta y sube: `git tag v0.1.1 && git push --tags`.

El flujo **Instalador** compila en Windows y publica la versión solo. También se puede
lanzar a mano desde la pestaña *Actions*.
