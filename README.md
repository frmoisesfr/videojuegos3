# MFR Arcade

Videojuegos de Moisés Fernández Ruiz y proyectos de aula del IES Cura Valera.

**[Abrir la web](https://frmoisesfr.github.io/videojuegos3/)**

## Añadir un juego

Edita `juegos.js`: copia un bloque y cambia sus datos. Los juegos propios usan `media/<id>-fondo.webp` y `media/<id>-figura.webp` (1942 x 809), más sus versiones `-s` (1200 x 500).

Si cambias un archivo `.css` o `.js`, sube el número `?v=` en todos los archivos donde aparece (`index.html`, `sw.js` y los `.js`), y cambia también `REVISION` en `sw.js`.

## Escenas 3D

- `arcade3d.js`: máquinas recreativas de Juegos destacados.
- `academia3d.js`: el vídeo de Academia convertido en partículas.
- `sobre3d.js`: retrato, trayectoria, mapa de las aulas y habilidades.
- `modelos3d.js`: objetos de la trayectoria y las habilidades.
- `institutos3d.js`: maquetas de los tres institutos. La del IES Cura Valera se basa en su visita virtual; las otras dos son interpretaciones libres.
- `mapa-datos.js` y `media/andalucia*.webp`: límites, imagen de satélite y alturas de Andalucía.

## Licencias

three.js (MIT), Unbounded e Inter Tight (SIL Open Font License, textos en `media/`).
Iconos: Simple Icons (CC0) y Lucide (ISC). Contorno de Andalucía: es-atlas (MIT), con datos del Instituto Geográfico Nacional.
Imagen de satélite: © ESA WorldCover project 2021, contiene datos modificados de Copernicus Sentinel (CC BY 4.0). Relieve: Terrain Tiles de Mapzen en AWS (SRTM y EU-DEM, entre otras fuentes).
