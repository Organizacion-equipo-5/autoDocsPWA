# Segunda entrega · AutoDocs AI · 28 de noviembre de 2026

## Alcance y continuidad con la primera entrega
La primera entrega describe la API Flask, MongoDB, JWT y los servicios de análisis/IA del repositorio `Organizacion-equipo-5/autoDocs`. La PWA es otro repositorio: `Organizacion-equipo-5/autoDocsPWA`. La versión 2.6.0 integra ambos recorridos: mantiene análisis y proyectos locales y añade una interfaz para las cuentas, proyectos y permisos de la API Flask existente. No traslada Python a GitHub Pages.

Documento de referencia: [primera entrega en Drive](https://docs.google.com/document/d/1tQlXvHsxqyBL-vMMHSC3qeaYVX5liSte/edit).

## Matriz de ambas columnas de la rúbrica

| Columna | Criterio | Implementación / evidencia | Verificación |
|---|---|---|---|
| Sugerido 1 | Justificación de herramientas para desarrollar componentes | HTML, CSS, módulos ES, IndexedDB, Service Worker, Fetch API, Flask y MongoDB; tabla de justificación en el informe | Documentado |
| Sugerido 1 | Justificación de patrones de diseño | Adaptadores para GitHub y API propia; capa de persistencia; vistas separadas del analizador; enrutador hash; eventos del SW | Documentado con módulos concretos |
| Sugerido 1 | Justificación de lenguajes | HTML: estructura y accesibilidad; CSS: presentación adaptable; JavaScript: cliente/PWA; Python: servidor y pruebas de roles | Documentado |
| Sugerido 2 | Archivos de código fuente y configuración | `js/`, `css/`, `index.html`, `manifest.json`, `sw.js`, `package.json`, `.github/workflows/` | Código entregado en repositorio |
| Sugerido 3 | Evidencia de almacenamiento y documentación en plataforma de versionado | Historial Git, README, CHANGELOG, esta matriz, resultados y capturas en `docs/entrega-2/` | PR 2 fusionada, commit y Pages registrados en el acta |
| Para entregar | Sitio de presencia con proyecto y servicios | `#/`: funcionalidades, flujo, tecnologías, servicios y enlaces de acceso | Revisado en navegador |
| Para entregar | Apartados de cliente y administrador | `#/cuenta`, `#/nube`, `#/remoto/:id`, `#/admin`; JWT y permisos comprobados por Flask | Pruebas aisladas de roles y HTTP con MongoDB real |
| Para entregar | Módulo principal con API(s) | Análisis local desde GitHub REST + archivos públicos; integración REST de proyectos/análisis/exportaciones en Flask | GitHub real y API original local probados |

## Herramientas y patrones

| Herramienta | Uso y justificación |
|---|---|
| HTML y CSS | Formularios con etiquetas, foco y mensajes accesibles; interfaz adaptable sin compilación |
| JavaScript con módulos ES | Reutiliza los componentes actuales y las APIs nativas del navegador; evita una migración de framework |
| IndexedDB | Conserva proyectos locales entre sesiones y versiones del SW; opera sin conexión |
| Service Worker y manifest | App shell cacheado, iconos, instalación y actualización controlada |
| Fetch API | Comunicación HTTPS, JWT en cabecera, timeout, JSON, multipart y descargas |
| Flask, JWT y MongoDB | Reutiliza el backend de la primera entrega: cuentas, propiedad de proyectos y autorización administrativa |
| Node test / unittest | Verifica reglas, errores, serialización y permisos con datos aislados, sin modificar producción |
| Git y GitHub Actions | Historial de cambios y pruebas obligatorias antes de desplegar Pages |

`github.js` adapta URL y red de GitHub; `api.js` encapsula el servidor y la sesión; `db.js` encapsula IndexedDB. `analyzer.js` concentra el análisis y `report.js` produce exportaciones. `cloud.js` contiene las vistas de cuenta, cliente y administrador. `app.js` enruta las pantallas. La arquitectura utiliza módulos por responsabilidad y adaptadores funcionales. El análisis local es asíncrono en el hilo principal.

| Patrón o principio | Aplicación concreta y justificación |
|---|---|
| Adaptador | `api.js` y `github.js` convierten los contratos de dos servicios distintos en funciones reutilizables. Centralizan errores, cabeceras y tiempos de espera para que las vistas no dupliquen esas reglas. |
| Encapsulación de persistencia | `db.js` concentra transacciones y operaciones IndexedDB. Las vistas no dependen de detalles de apertura ni de las solicitudes de bajo nivel. |
| Separación de responsabilidades | Análisis, reportes, persistencia, acceso a API y vistas están en módulos separados. Permite probar el motor sin DOM y conservar el generador profesional del servidor. |
| Observador mediante eventos | Los eventos `online`, `offline`, `hashchange` y `statechange` actualizan conectividad, navegación y avisos de actualización cuando cambia el estado correspondiente. |

## Justificación de los lenguajes

| Lenguaje | Justificación en los componentes |
|---|---|
| HTML | Estructura semántica, formularios nativos, etiquetas y controles compatibles con teclado y lectores de pantalla. |
| CSS | Reutiliza el diseño existente y adapta navegación, formularios y tablas al ancho disponible mediante media queries. |
| JavaScript | Ejecuta módulos ES y APIs nativas del navegador: Fetch, IndexedDB, Service Worker, Blob y DecompressionStream. Mantiene la PWA sin compilación ni dependencias npm de ejecución. |
| Python | Reutiliza Flask, el analizador, el generador profesional y el exportador de la primera entrega. Mantener esa implementación evita duplicar sus reglas en el cliente y permite probar la autorización con unittest. |

## Configuración y contratos

- Frontend: sitio estático, rutas relativas y navegación hash, compatible con `/autoDocsPWA/`.
- API existente de la plataforma web: `http://127.0.0.1:5000`, predeterminada en `js/api.js`; no contiene secretos. Mi cuenta permite elegir la API original en 5000 o la instancia de verificación en 5001. La lista de destinos es explícita; una futura API HTTPS debe agregarse en la configuración del código.
- No se configura Render. GitHub Pages sirve el frontend: para las cuentas se necesita ejecutar la API local en el equipo que abre la PWA, o usar un servidor HTTPS accesible desde ese dispositivo. Loopback no es un despliegue público del backend.
- JWT: `sessionStorage` por pestaña, con respaldo solo en memoria si el almacenamiento no está disponible; se elimina al cerrar sesión o ante 401/422. No se guarda la contraseña.
- Exportación remota: Bearer en cabecera y Blob descargable; no se añade el token a la URL.
- ZIP local/remoto: máximo 50 MB en los formularios. GitHub local: 150 archivos seleccionados, máximo 300 000 bytes por archivo de texto.
- GitHub: 6 descargas concurrentes, timeout de 20 s y aviso de resultados parciales. API propia: timeout de 60 s y `cache: no-store`.
- SW: `autodocs-v2.6.0`, IndexedDB v2. Las peticiones al backend externo no se interceptan ni cachean.
- Pruebas del frontend: Node 24, `npm test`, sin dependencias npm.

| Método y ruta | Función | Protección |
|---|---|---|
| POST `/api/auth/register` | Crear cuenta de cliente | El backend establece rol `user` |
| POST `/api/auth/login` | Obtener JWT | Verificación de contraseña en servidor |
| GET `/api/auth/me` | Consultar perfil | JWT válido |
| GET/POST `/api/projects/` | Consultar / crear proyecto | JWT; reglas de usuario y plan del backend |
| POST `/api/analysis/:id/start` | Iniciar análisis | JWT y validaciones del backend |
| GET `/api/analysis/:id/status`, `/results` | Estado / documentación | JWT y propiedad en backend |
| GET `/api/export/:id/:tipo` | Markdown, HTML o PDF | JWT y restricciones de plan |
| GET `/api/admin/users`, `/projects` | Gestión global | JWT + rol admin leído de la base de datos |
| PUT `/api/admin/users/:id` | Actualizar nombre desde la PWA | JWT + rol admin en servidor |

La primera entrega ya describe las variables secretas y dependencias del servidor. No se copian credenciales al frontend. Se reutilizan `services/doc_generator.py` y `services/exporter.py` de la plataforma web: la PWA lee `documentation.full_markdown` y descarga los formatos del mismo exportador mediante la API. No se reemplaza el generador profesional por el analizador local.

## Resultados comprobados

- 19 pruebas JavaScript aprobadas, 0 fallas. Incluyen servidor permitido, validación de rutas antes de enviar credenciales, contrato `full_markdown`, URL, 403/429 de GitHub, descarga parcial, árbol truncado, fallo total, Bearer/no-store, expiración, 403 de permisos, 503, red, multipart, exportación Blob, detección y ZIP comprimido sin red.
- 8 pruebas de los blueprints Flask reales de la copia local, con Flask test client y colecciones de memoria: sin JWT 401; cliente 403; admin 200; un claim `role=admin` no eleva al cliente; cambiar el rol revoca permisos; login/perfil; contraseña incorrecta; registro no crea un admin.
- Estas 27 pruebas aisladas se complementan con 22 comprobaciones HTTP a la misma aplicación Flask y MongoDB real, usando una base exclusiva de verificación y cuentas sintéticas. Se verifican registro, login, perfil, cliente 403, administrador 200, modificación de nombre, proyecto ZIP, análisis `completed`, documentación profesional, exportación Markdown/HTML/PDF y aislamiento entre usuarios. No se usaron claves de Groq ni se modificaron usuarios o proyectos existentes.
- Navegador Chrome: sitio de presencia, formularios de cuenta, bloqueo administrativo sin sesión, validación ZIP vacío y análisis real de `Organizacion-equipo-5/autoDocsPWA` mediante GitHub. Resultado: 50 archivos, 73 funciones, 41/100 sobre el código remoto anterior a esta actualización; es una métrica del analizador, no una calificación de la entrega.
- Exportación Markdown descargada y verificada. Vista móvil de cuenta comprobada a 390 × 844, sin desbordamiento horizontal después de corregir el encabezado.
- ZIP comprimido real verificado en la prueba automatizada con la red bloqueada. La carga del ZIP mediante la extensión del navegador no se completó por su permiso de archivos locales; no se presenta como prueba manual aprobada.

Resultados reproducibles: `resultados/node-tests.txt`, `resultados/backend-roles.txt`, `tests/integracion.test.js`, `tests/backend_roles.py` y `tests/fixtures/demo.zip`.

## Verificación de despliegue y alcance de las pruebas

Las cuentas y los permisos se probaron contra la API original local con MongoDB real. El frontend se publicó y actualizó a 2.6.0. La evidencia distingue las comprobaciones HTTP de los recorridos realizados en Chrome:

1. HTTP aprobado: registro y login de cliente; perfil sin contraseña.
2. HTTP aprobado: cliente consulta sus proyectos y recibe 403 en `/api/admin/users`.
3. HTTP aprobado: administrador consulta usuarios/proyectos y guarda un cambio de nombre autorizado.
4. HTTP aprobado: cliente crea un proyecto ZIP, inicia análisis, obtiene `completed`, consulta documentación y exporta Markdown, HTML y PDF.
5. HTTP aprobado: una segunda cuenta no obtiene resultados ni exportaciones de un proyecto ajeno.
6. Chrome aprobado: actualización de la PWA pública a SW 2.6.0. La conservación de proyectos entre versiones no se atribuye a una migración manual probada: IndexedDB permanece en versión 2. El ZIP sin red fue probado automáticamente; no se afirma una prueba manual completa de recarga offline.

El acta de publicación registra el commit, la ejecución de Pages y las evidencias de los recorridos verificados. El uso desde otros equipos requiere que esos equipos tengan acceso a una API HTTPS o ejecuten su propia instancia local.

## Enlaces

- [PWA pública](https://organizacion-equipo-5.github.io/autoDocsPWA/)
- [Repositorio PWA](https://github.com/Organizacion-equipo-5/autoDocsPWA)
- [Historial de commits](https://github.com/Organizacion-equipo-5/autoDocsPWA/commits/main/)
- [GitHub Actions](https://github.com/Organizacion-equipo-5/autoDocsPWA/actions)
- [Repositorio backend](https://github.com/Organizacion-equipo-5/autoDocs)
- [Carpeta de entrega en Drive](https://drive.google.com/drive/folders/1GQVZjAv54VntFHvrQfuRxUrBnTBMsEgW)

El video demostrativo corresponde a la primera entrega (31/10/2026). Este reporte cubre los criterios de la segunda entrega del 28/11/2026 y utiliza resultados de pruebas de la versión 2.6.0.
