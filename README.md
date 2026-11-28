# AutoDocs AI (PWA)

Plataforma web que analiza el código fuente de un proyecto y genera su documentación técnica: estructura de carpetas, funciones, clases, endpoints de API, tablas SQL, métricas de calidad y diagramas. Se exporta a **PDF, HTML o Markdown**. Funciona sin conexión (con `.zip`) y se puede instalar.

Sin dependencias ni paso de *build*: HTML, CSS y JavaScript puro.

## Funciones
- Subir un `.zip` o indicar la URL de un repositorio público de GitHub.
- Análisis en segundo plano (el código no sale de tu navegador; solo GitHub requiere red).
- Detecta funciones y clases (JS/TS, Python, Java, C#, PHP, Go, Ruby), endpoints (Express, Flask, FastAPI, NestJS, Spring, Laravel, Django) y `CREATE TABLE` en SQL.
- Métricas: líneas de código, % de funciones documentadas, README, pruebas, `.gitignore`, archivos largos, TODO/FIXME, puntaje 0–100 y recomendaciones.
- Diagramas Mermaid: estructura, clases y entidad-relación (se dibujan con conexión; el código siempre se exporta).
- Proyectos guardados en IndexedDB (se pueden **fijar** y **ordenar** por fecha, nombre o calidad), copia de seguridad JSON, instalación y actualización controlada.

## Segunda entrega · 28 de noviembre de 2026 · v2.6.0
La PWA combina el modo local con la API Flask existente de AutoDocs:
- `#/cuenta`: registro de cliente, inicio y cierre de sesión; JWT en `sessionStorage`.
- `#/nube`: proyectos de la cuenta, creación desde ZIP/GitHub, análisis y consulta de resultados en servidor.
- `#/remoto/:id`: estado, documentación y descargas con `Authorization: Bearer`.
- `#/admin`: usuarios y proyectos; permite actualizar nombres de usuario. El backend valida JWT y rol en cada operación administrativa.
- `#/proyectos`, `#/nuevo` y `#/estado`: análisis local, almacenamiento IndexedDB y funciones PWA existentes.

Se reutiliza la API de la plataforma web AutoDocs IA y su generador de documentación profesional. La dirección predeterminada es `http://127.0.0.1:5000`, igual que en la plataforma web local. **Mi cuenta → Servidor de mi cuenta** permite elegir la API original (5000) o la instancia aislada de verificación (5001); cambiar de servidor cierra la sesión anterior. Los destinos están definidos explícitamente en `js/api.js`. No requiere Render ni crea un backend nuevo.

**GitHub Pages publica el frontend; la API local debe estar ejecutándose en el equipo que abre la PWA.** Desde otro dispositivo se necesita una API HTTPS accesible para ese dispositivo. No se presenta la dirección de loopback como un servidor público.

Los proyectos locales no se transfieren automáticamente al servidor. El formulario de servidor indica explícitamente cuándo se envía el código. No se guardan contraseñas ni se envían JWT en URLs. Los planes comerciales siguen fuera del alcance de esta actualización. Los repositorios privados no se admiten.

Documentación de la entrega: [criterios, arquitectura y verificación](docs/entrega-2/ENTREGA.md).

## Pruebas
Node.js 24 o superior, sin instalar paquetes:
```bash
npm test
```
Para verificar los permisos con los blueprints reales del backend y una base aislada en memoria:
```bash
python tests/backend_roles.py --backend ../autoDocs-main
```
Esta segunda prueba requiere Flask, Flask-JWT-Extended y las dependencias de importación de `routes/auth.py` y `routes/admin.py`. No llama a servicios remotos ni MongoDB. El reporte también incluye una verificación HTTP con la API original y MongoDB real en una base exclusiva de pruebas.

## Probar en local
```bash
python3 -m http.server 8080   # abrir http://localhost:8080
```

## Publicar
Rutas relativas: sirve en la raíz o en una subcarpeta. GitHub Pages: *Settings → Pages → Deploy from a branch → main / (root)*. Netlify/Vercel: sin build command, directorio de salida `.`

## Probar la actualización
1. En `sw.js` sube `VERSION` (p. ej. `'2.5.0'` a `'2.5.1'`).
2. En `js/config.js` cambia el texto de `WELCOME`.
3. Publica y abre la app instalada: aparece **Actualizar ahora**. Los proyectos siguen ahí (IndexedDB, no caché).

## Estructura
```
index.html        App shell
manifest.json     Nombre, íconos, colores, atajos
sw.js             Service worker (caché versionada)
css/styles.css
js/app.js         Pantallas, rutas, instalación y actualización
js/analyzer.js    Motor de análisis (.zip y GitHub)
js/zip.js         Lector de .zip sin librerías
js/report.js      Documentación en HTML y Markdown
js/db.js          IndexedDB
js/config.js      Texto de bienvenida
docs/PLAN_DE_PRUEBAS.md
CHANGELOG.md      Registro de cambios por versión
```

## Versionado y liberación
Se usa [versionado semántico](https://semver.org/lang/es/) (`MAJOR.MINOR.PATCH`) con etiquetas Git `vX.Y.Z`. La versión vive en `sw.js` (`VERSION`) y debe coincidir con la etiqueta y con `CHANGELOG.md`. Flujo: rama `feature/*` → Pull Request → versión candidata `vX.Y.Z-rc.N` → validación → merge a `main` (publica GitHub Pages) → etiqueta `vX.Y.Z`. Para volver atrás: `git revert` del merge y publicar como parche (ver `docs/LIBERACION.md`).
