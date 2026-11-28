import { api, guardarToken, tokenActual, API_BASE, configurarServidor } from './api.js';
import { esc } from './analyzer.js';
import { repositorioGitHub } from './github.js';

export function textoDocumentacion(documentacion) {
  const texto = typeof documentacion === 'string' ? documentacion : documentacion?.full_markdown || documentacion?.readme || 'El servidor todavía no generó la documentación.';
  return texto.replace(/<img\b[^>]*>/gi, '[Diagrama disponible en la vista con formato y en los archivos exportados]');
}

const enlaceSesion = '<a class="btn primary" href="#/cuenta">Iniciar sesión</a>';
function errorVista(main, titulo, error) {
  main.innerHTML = `<section class="hero"><h1>${titulo}</h1><p class="error" role="alert">${esc(error.message)}</p></section>
    <div class="acciones">${enlaceSesion}<a class="btn" href="#/nube">Mis proyectos en servidor</a><a class="btn" href="#/proyectos">Modo local</a></div>`;
}
async function perfil() {
  if (!tokenActual()) throw new Error('Inicia sesión para acceder a los datos del servidor.');
  return api('/api/auth/me');
}
function cabecera(usuario) {
  return `<p class="meta">${esc(usuario.name)} · ${usuario.role === 'admin' ? 'Administrador' : 'Cliente'}</p>
    <div class="acciones"><a class="btn" href="#/nube">Mis proyectos en servidor</a>
    ${usuario.role === 'admin' ? '<a class="btn" href="#/admin">Administración</a>' : ''}
    <button class="btn" id="cerrar-sesion" type="button">Cerrar sesión</button></div>`;
}
function enlazarSalida(main, aviso) {
  document.getElementById('cerrar-sesion')?.addEventListener('click', () => {
    guardarToken('');
    if (location.hash === '#/cuenta') vistaCuenta(main, aviso);
    else location.hash = '#/cuenta';
  });
}
export async function vistaCuenta(main, aviso) {
  if (tokenActual()) {
    try {
      const usuario = await perfil();
      main.innerHTML = `<section class="hero"><h1>Mi cuenta</h1></section>${cabecera(usuario)}<p>Tu cuenta y tus permisos se verifican con el servidor.</p>`;
      enlazarSalida(main, aviso);
      return;
    } catch (error) { if (tokenActual()) return errorVista(main, 'Mi cuenta', error); }
  }
  main.innerHTML = `<section class="hero"><h1>Cuenta de AutoDocs</h1><p>Accede a tus proyectos en el servidor. El rol de administrador lo asigna y valida el backend.</p></section>
    <details class="tarjeta"><summary>Servidor de mi cuenta</summary><form id="servidor-cuenta">
      <div class="campo"><label for="api-servidor">Dirección del servidor AutoDocs</label><input id="api-servidor" type="url" value="${esc(API_BASE)}" required></div>
      <p>El acceso a tu cuenta y los proyectos que envíes usarán esta dirección. Para tu plataforma web local, inicia AutoDocs en http://127.0.0.1:5000. En otros dispositivos se necesita una API HTTPS accesible desde ellos.</p>
      <button class="btn" type="submit">Guardar servidor</button><p id="servidor-error" class="error" role="alert" hidden></p></form></details>
    <form id="login" class="tarjeta"><h2 class="sub">Iniciar sesión</h2>
      <div class="campo"><label for="login-email">Correo electrónico</label><input id="login-email" name="email" type="email" autocomplete="username" required maxlength="254"></div>
      <div class="campo"><label for="login-password">Contraseña</label><input id="login-password" name="password" type="password" autocomplete="current-password" required></div>
      <button class="btn primary" type="submit">Entrar</button><p class="error" role="alert" id="login-error" hidden></p></form>
    <form id="registro" class="tarjeta"><h2 class="sub">Crear cuenta de cliente</h2>
      <div class="campo"><label for="registro-nombre">Nombre</label><input id="registro-nombre" name="name" autocomplete="name" required maxlength="120"></div>
      <div class="campo"><label for="registro-email">Correo electrónico</label><input id="registro-email" name="email" type="email" autocomplete="email" required maxlength="254"></div>
      <div class="campo"><label for="registro-password">Contraseña (mínimo 8 caracteres, mayúscula, minúscula y número)</label><input id="registro-password" name="password" type="password" autocomplete="new-password" required minlength="8" pattern="(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9]).{8,}"></div>
      <p>El registro crea una cuenta en AutoDocs. Los proyectos enviados al servidor pueden procesarse con proveedores de IA según su configuración. Usa código que tengas autorización de compartir.</p>
      <button class="btn" type="submit">Crear cuenta</button><p class="error" role="alert" id="registro-error" hidden></p></form>
    <p class="meta">Servidor: ${esc(API_BASE)}. También puedes <a href="#/nuevo">analizar archivos localmente sin cuenta</a>.</p>`;
  document.getElementById('servidor-cuenta').onsubmit = async (e) => {
    e.preventDefault();
    try { configurarServidor(document.getElementById('api-servidor').value); await vistaCuenta(main, aviso); aviso('Servidor de cuenta guardado'); }
    catch (error) { const el = document.getElementById('servidor-error'); el.textContent = error.message; el.hidden = false; }
  };
  for (const [id, ruta] of [['login', 'login'], ['registro', 'register']]) {
    const form = document.getElementById(id);
    form.onsubmit = async (e) => {
      e.preventDefault();
      const boton = form.querySelector('button');
      const error = document.getElementById(id + '-error');
      boton.disabled = true; error.hidden = true;
      try {
        const datos = Object.fromEntries(new FormData(form));
        datos.email = datos.email.trim();
        const sesion = await api('/api/auth/' + ruta, { method: 'POST', body: datos });
        if (typeof sesion.token !== 'string' || !sesion.token) throw new Error('El servidor no devolvió una sesión válida.');
        guardarToken(sesion.token);
        form.reset();
        const usuario = await perfil();
        aviso('Sesión iniciada');
        location.hash = usuario.role === 'admin' ? '#/admin' : '#/nube';
      } catch (err) { error.textContent = err.message; error.hidden = false; }
      finally { boton.disabled = false; }
    };
  }
}
export async function vistaNube(main, aviso) {
  try {
    const usuario = await perfil();
    const proyectos = await api('/api/projects/');
    main.innerHTML = `<section class="hero"><h1>Proyectos en servidor</h1><p>Los proyectos de esta sección se almacenan en tu cuenta. Requiere conexión; los proyectos del modo local permanecen en tu navegador.</p></section>${cabecera(usuario)}
      <form id="crear-nube" class="tarjeta"><h2 class="sub">Nuevo proyecto en servidor</h2>
        <div class="campo"><label for="cloud-name">Nombre</label><input id="cloud-name" name="name" required maxlength="120"></div>
        <div class="campo"><label for="cloud-url">Repositorio público de GitHub (o selecciona un .zip)</label><input id="cloud-url" name="github_url" type="url" placeholder="https://github.com/usuario/repositorio"></div>
        <div class="campo"><label for="cloud-file">Archivo .zip (máximo 50 MB)</label><input id="cloud-file" name="file" type="file" accept=".zip,application/zip"></div>
        <p>Este formulario envía el proyecto al servidor de AutoDocs para su análisis.</p>
        <button class="btn primary" type="submit">Crear y analizar en servidor</button><p id="cloud-error" class="error" role="alert" hidden></p></form>
      <section class="tarjeta"><h2 class="sub">Proyectos de la cuenta</h2><button class="btn small" id="cloud-refresh" type="button">Actualizar lista</button>
        <ul class="lista">${proyectos.length ? proyectos.map((p) => `<li class="item"><div><a href="#/remoto/${encodeURIComponent(p._id)}">${esc(p.name)}</a><p class="meta">${esc(p.status)} · ${esc(p.language)}</p>${p.error_message ? `<p class="error">${esc(p.error_message)}</p>` : ''}</div></li>`).join('') : '<li>Aún no tienes proyectos en el servidor.</li>'}</ul></section>`;
    enlazarSalida(main, aviso);
    document.getElementById('cloud-refresh').onclick = () => vistaNube(main, aviso);
    document.getElementById('crear-nube').onsubmit = async (e) => {
      e.preventDefault();
      const form = e.target, boton = form.querySelector('button'), error = document.getElementById('cloud-error');
      error.hidden = true; boton.disabled = true;
      try {
        const datos = new FormData(form), file = datos.get('file'), url = String(datos.get('github_url')).trim();
        datos.set('name', String(datos.get('name')).trim());
        if (!datos.get('name')) throw new Error('Escribe un nombre para el proyecto.');
        if (!file?.size && !url) throw new Error('Selecciona un archivo .zip o escribe la URL del repositorio.');
        if (file?.size && url) throw new Error('Elige solo una fuente: archivo .zip o repositorio de GitHub.');
        if (file?.size && (!/\.zip$/i.test(file.name) || file.size > 50 * 1048576)) throw new Error('El archivo debe ser un .zip de hasta 50 MB.');
        if (url && !repositorioGitHub(url)) throw new Error('Escribe una URL válida de un repositorio de github.com.');
        if (!file?.size) datos.delete('file');
        const proyecto = await api('/api/projects/', { method: 'POST', body: datos });
        if (proyecto.error) throw new Error(proyecto.error);
        if (!proyecto.id) throw new Error('No se recibió el identificador del proyecto.');
        // Si el inicio falla, el proyecto permanece visible en la lista y puede reintentarse.
        try { await api(`/api/analysis/${encodeURIComponent(proyecto.id)}/start`, { method: 'POST' }); }
        catch (err) { aviso(err.message); }
        location.hash = '#/remoto/' + encodeURIComponent(proyecto.id);
      } catch (err) { error.textContent = err.message; error.hidden = false; }
      finally { boton.disabled = false; }
    };
  } catch (error) { errorVista(main, 'Proyectos en servidor', error); }
}
export async function vistaRemoto(main, id, aviso) {
  const clave = encodeURIComponent(id);
  try {
    await perfil();
    const estado = await api(`/api/analysis/${clave}/status`);
    const datos = estado.status === 'completed' ? await api(`/api/analysis/${clave}/results`) : null;
    main.innerHTML = `<section class="hero"><h1>Análisis en servidor</h1><p role="status">Estado: ${esc(estado.status)}</p></section>
      ${estado.error || estado.error_message ? `<p class="error">${esc(estado.error || estado.error_message)}</p>` : ''}
      <div class="acciones"><button class="btn" id="remoto-refresh" type="button">Consultar estado</button>
      ${['pending', 'error'].includes(estado.status) ? '<button class="btn primary" id="remoto-start" type="button">Iniciar análisis</button>' : ''}
      <a class="btn" href="#/nube">Volver a mis proyectos</a></div>
      ${datos ? `<div class="acciones">${['markdown', 'html', 'pdf'].map((tipo) => `<button type="button" class="btn" data-exportar="${tipo}">Descargar ${tipo.toUpperCase()}</button>`).join('')}</div>
      <article class="tarjeta"><h2 class="sub">Documentación generada</h2><button class="btn" id="remoto-preview" type="button">Vista previa con formato</button>
      <iframe id="documento-formato" title="Vista previa del documento técnico" sandbox="" referrerpolicy="no-referrer" hidden></iframe>
      <pre class="documentacion-remota">${esc(textoDocumentacion(datos.documentation))}</pre></article>` : '<p>Consulta el estado para ver el resultado cuando termine. Puedes volver a la lista mientras se procesa.</p>'}`;
    const preview = document.getElementById('remoto-preview');
    if (preview) preview.onclick = async () => {
      preview.disabled = true;
      try {
        const blob = await api(`/api/export/${clave}/html`, { archivo: true });
        const marco = document.getElementById('documento-formato');
        marco.srcdoc = await blob.text();
        marco.hidden = false;
        main.querySelector('.documentacion-remota').hidden = true;
        aviso('Vista con formato cargada');
      } catch (error) { aviso(error.message); }
      finally { preview.disabled = false; }
    };
    document.getElementById('remoto-refresh').onclick = () => vistaRemoto(main, id, aviso);
    const start = document.getElementById('remoto-start');
    if (start) start.onclick = async () => {
      start.disabled = true;
      try { await api(`/api/analysis/${clave}/start`, { method: 'POST' }); await vistaRemoto(main, id, aviso); }
      catch (error) { aviso(error.message); start.disabled = false; }
    };
    main.querySelectorAll('[data-exportar]').forEach((boton) => {
      boton.onclick = async () => {
        boton.disabled = true;
        try {
          const tipo = boton.dataset.exportar;
          const blob = await api(`/api/export/${clave}/${tipo}`, { archivo: true });
          const url = URL.createObjectURL(blob);
          const a = Object.assign(document.createElement('a'), { href: url, download: 'autodocs-documentacion.' + (tipo === 'markdown' ? 'md' : tipo) });
          document.body.appendChild(a); a.click(); a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
        } catch (error) { aviso(error.message); }
        finally { boton.disabled = false; }
      };
    });
  } catch (error) { errorVista(main, 'Análisis en servidor', error); }
}
export async function vistaAdmin(main, aviso) {
  try {
    const usuario = await perfil();
    // El servidor aplica jwt_required + admin_required a ambos endpoints.
    const [usuarios, proyectos] = await Promise.all([api('/api/admin/users'), api('/api/admin/projects')]);
    main.innerHTML = `<section class="hero"><h1>Administración</h1><p>Cuentas y proyectos consultados desde la API protegida de AutoDocs.</p></section>${cabecera(usuario)}
      <dl class="datos"><div><dt>Usuarios</dt><dd>${usuarios.length}</dd></div><div><dt>Proyectos</dt><dd>${proyectos.length}</dd></div><div><dt>Terminados</dt><dd>${proyectos.filter((p) => p.status === 'completed').length}</dd></div></dl>
      <section class="tarjeta"><h2 class="sub">Usuarios del sistema</h2><ul class="lista">${usuarios.map((u, i) => `<li class="item"><form data-usuario="${esc(u._id)}"><label for="usuario-${i}">Nombre de ${esc(u.email)}</label><input id="usuario-${i}" name="name" value="${esc(u.name)}" required maxlength="120"><p class="meta">Rol: ${esc(u.role)} · Plan: ${esc(u.plan)}</p><button class="btn small" type="submit">Guardar nombre de usuario</button></form></li>`).join('')}</ul></section>
      <section class="tarjeta"><h2 class="sub">Proyectos del sistema</h2><ul class="lista">${proyectos.length ? proyectos.map((p) => `<li class="item"><div><strong>${esc(p.name)}</strong><p>${esc(p.owner)} · ${esc(p.status)}</p><p class="meta">Calidad: ${esc(p.quality_score ?? 'Sin análisis')}</p></div></li>`).join('') : '<li>Sin proyectos.</li>'}</ul></section>`;
    enlazarSalida(main, aviso);
    main.querySelectorAll('[data-usuario]').forEach((form) => {
      form.onsubmit = async (e) => {
        e.preventDefault();
        const name = form.elements.name.value.trim(), boton = form.querySelector('button');
        if (!name) return aviso('El nombre no puede estar vacío.');
        boton.disabled = true;
        try { await api('/api/admin/users/' + encodeURIComponent(form.dataset.usuario), { method: 'PUT', body: { name } }); aviso('Usuario actualizado en el servidor'); }
        catch (error) { aviso(error.message); }
        finally { boton.disabled = false; }
      };
    });
  } catch (error) { errorVista(main, 'Administración', error); }
}
