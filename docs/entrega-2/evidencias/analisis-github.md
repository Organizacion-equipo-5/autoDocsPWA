# autoDocsPWA

Origen: GitHub: Organizacion-equipo-5/autoDocsPWA · analizado 27/11/2026, 8:52:42 p.m.

| Archivos | Líneas de código | Funciones | Clases | Endpoints | Tablas | Calidad |
|---|---|---|---|---|---|---|
| 50 | 1376 | 73 | 0 | 0 | 0 | 41/100 |

## Lenguajes

| Lenguaje | Archivos | Líneas |
|---|---|---|
| JavaScript | 9 | 1067 |
| CSS | 1 | 252 |
| HTML | 1 | 57 |

## Estructura de carpetas

```
autoDocsPWA/
├── .github/
│   └── workflows/
│       └── pages.yml
├── css/
│   └── styles.css
├── docs/
│   ├── evidencias/
│   │   ├── 01_v241_proyectos.png
│   │   ├── 02_v241_estado.png
│   │   ├── 03_instalada_aun_en_v241.png
│   │   ├── 04_aviso_nueva_version.png
│   │   ├── 05_v250_estado.png
│   │   ├── 06_v250_proyectos.png
│   │   ├── 07_proyecto_fijado.png
│   │   ├── 08_orden_por_calidad.png
│   │   ├── 09_documentacion_generada.png
│   │   ├── 10_importar_copia_danada_v241.png
│   │   ├── 10_importar_copia_danada_v250.png
│   │   ├── 10b_lista_tras_importar_v241.png
│   │   ├── 10b_lista_tras_importar_v250.png
│   │   ├── 11_borrar_durante_analisis_v241_a.png
│   │   ├── 11_borrar_durante_analisis_v241_b.png
│   │   ├── 11_borrar_durante_analisis_v250_a.png
│   │   ├── 11_borrar_durante_analisis_v250_b.png
│   │   ├── 12_fix_importar_copia_danada_v250.png
│   │   ├── 13_modo_sin_conexion.png
│   │   ├── 14_v250_movil.png
│   │   ├── 15_reversion_antes_v250.png
│   │   ├── 16_reversion_aviso.png
│   │   ├── 17_reversion_estado.png
│   │   └── 18_reversion_proyectos.png
│   ├── LIBERACION.md
│   └── PLAN_DE_PRUEBAS.md
├── fonts/
│   ├── geist-latin.woff2
│   └── jetbrains-mono-latin.woff2
├── icons/
│   ├── favicon.svg
│   ├── icon-192.png
│   ├── icon-512.png
│   ├── maskable-512.png
│   ├── screenshot-mobile.png
│   └── screenshot-wide.png
├── js/
│   ├── analyzer.js
│   ├── app.js
│   ├── config.js
│   ├── db.js
│   ├── fx.js
│   ├── landing.js
│   ├── report.js
│   └── zip.js
├── .nojekyll
├── CHANGELOG.md
├── index.html
├── manifest.json
├── README.md
└── sw.js
```

## Funciones y clases

### js/analyzer.js

- función `esc` (línea 4) · sin documentar
- función `fallo` (línea 5) · sin documentar
- función `ext` (línea 12) · sin documentar
- función `aceptable` (línea 13) · sin documentar
- función `prefijoComun` (línea 36) · sin documentar
- función `arbolTexto` (línea 43) · sin documentar
- función `rec` (línea 47) · sin documentar
- función `tablasSQL` (línea 61) · sin documentar
- función `idm` (línea 93) · sin documentar
- función `diagramas` (línea 94) · sin documentar
- función `q` (línea 97) · sin documentar
- función `analizar` (línea 106) · sin documentar
- función `tiene` (línea 153) · sin documentar
- función `analizarZip` (línea 171) · sin documentar
- función `quitar` (línea 176) · sin documentar
- función `analizarGitHub` (línea 185) · sin documentar
- función `peso` (línea 198) · sin documentar
- función `obrero` (línea 204) · sin documentar

### js/app.js

- función `aviso` (línea 16)
- función `fechaCorta` (línea 22) · sin documentar
- función `rutaActual` (línea 23) · sin documentar
- función `descargar` (línea 24) · sin documentar
- función `nombreArchivo` (línea 32) · sin documentar
- función `notificar` (línea 33) · sin documentar
- función `marcar` (línea 37) · sin documentar
- función `procesar` (línea 46)
- función `iniciar` (línea 74) · sin documentar
- función `ordenGuardado` (línea 89) · sin documentar
- función `vistaProyectos` (línea 93) · sin documentar
- función `fijados` (línea 96) · sin documentar
- función `pintar` (línea 110) · sin documentar
- función `vistaNuevo` (línea 168) · sin documentar
- función `cargarMermaid` (línea 212) · sin documentar
- función `vistaVer` (línea 221) · sin documentar
- función `versionSW` (línea 255) · sin documentar
- función `vistaEstado` (línea 266) · sin documentar
- función `mb` (línea 275) · sin documentar
- función `valido` (línea 320)
- función `noEncontrado` (línea 340) · sin documentar
- función `enrutar` (línea 345)
- función `vistaInicio` (línea 369) · sin documentar
- función `ir` (línea 388) · sin documentar
- función `estadoRed` (línea 394) · sin documentar
- función `ofrecerActualizacion` (línea 417) · sin documentar

### js/fx.js

- función `aplicarTema` (línea 20) · sin documentar
- función `tamano` (línea 44)
- función `crearParticulas` (línea 55) · sin documentar
- función `colorParticula` (línea 67) · sin documentar
- función `pintarFondo` (línea 73) · sin documentar
- función `paso` (línea 84) · sin documentar
- función `iniciarFondo` (línea 102) · sin documentar
- función `detenerFondo` (línea 113) · sin documentar

### js/zip.js

- función `leerZip` (línea 3)

### js/report.js

- función `tabla` (línea 6) · sin documentar
- función `md` (línea 7) · sin documentar
- función `mdTabla` (línea 8) · sin documentar
- función `agrupar` (línea 9) · sin documentar
- función `conteo` (línea 10) · sin documentar
- función `recomendaciones` (línea 12) · sin documentar
- función `metricasFilas` (línea 23) · sin documentar
- función `reporteHTML` (línea 25) · sin documentar
- función `reporteMD` (línea 46) · sin documentar
- función `sec` (línea 48) · sin documentar
- función `documentoHTML` (línea 54) · sin documentar

### js/db.js

- función `abrir` (línea 7) · sin documentar
- función `tx` (línea 23) · sin documentar
- función `getAll` (línea 33) · sin documentar
- función `get` (línea 34) · sin documentar
- función `put` (línea 35) · sin documentar
- función `del` (línea 36) · sin documentar
- función `clear` (línea 37) · sin documentar

### js/landing.js

- función `ic` (línea 11) · sin documentar
- función `li` (línea 32) · sin documentar

## Endpoints de API

No se detectaron endpoints.

## Base de datos SQL

No se encontraron archivos .sql con CREATE TABLE.

## Métricas de calidad

| Métrica | Valor |
|---|---|
| Puntaje de calidad | 41/100 |
| Funciones y clases documentadas | 8% |
| Líneas de comentario | 3% |
| README | Sí |
| Pruebas automáticas | No |
| .gitignore | No |
| Marcas TODO/FIXME | 5 |

- Solo el 8% de las funciones y clases tiene comentario o docstring; documenta las más importantes.
- No se detectaron pruebas automáticas; agrega pruebas para la lógica principal.
- Agrega un archivo .gitignore.
- Divide los archivos de más de 400 líneas: js/app.js.

## Diagramas (Mermaid)

### Estructura general

```mermaid
flowchart LR
  R["autoDocsPWA"]
  R --> D0["docs (26)"]
  R --> D1["js (8)"]
  R --> D2["(raíz) (6)"]
  R --> D3["icons (6)"]
  R --> D4["fonts (2)"]
  R --> D5[".github (1)"]
  R --> D6["css (1)"]
```
