import { api, guardarToken, tokenActual, obtenerServidor, configurarServidor, SERVIDORES } from './api.js';
import { repositorioGitHub } from './github.js';

// Los datos del servidor se insertan como texto, nunca como HTML ejecutable.
function el(tag, props = {}, hijos = []) {
  const nodo = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key === 'text') nodo.textContent = String(value ?? '');
    else if (key.startsWith('on')) nodo.addEventListener(key.slice(2), value);
    else if (key === 'class') nodo.className = value;
    else if (['hidden', 'disabled', 'required'].includes(key)) nodo[key] = value;
    else nodo.setAttribute(key, value);
  }
  nodo.append(...hijos);
  return nodo;
}
const par = (text, clase = '') => el('p', { text, class: clase });
const titulo = (text) => el('h2', { text, class: 'sub' });
const tarjeta = (...hijos) => el('section', { class: 'tarjeta' }, hijos);
const acciones = (...hijos) => el('div', { class: 'acciones' }, hijos);
const enlace = (text, href) => el('a', { text, href, class: 'btn' });
const boton = (text, onclick) => el('button', { text, type: 'button', class: 'btn', onclick });
const submit = (text) => el('button', { text, type: 'submit', class: 'btn primary' });
const errorCampo = (id) => el('p', { id, role: 'alert', class: 'error', hidden: true });
const hero = (text, desc) => el('section', { class: 'hero' }, [el('h1', { text }), par(desc)]);
function campo(label, id, props = {}) {
  return el('div', { class: 'campo' }, [el('label', { for: id, text: label }), el('input', { id, ...props })]);
}
function mostrarError(nodo, error) { nodo.textContent = error.message; nodo.hidden = false; }
function errorVista(main, text, error) {
  main.replaceChildren(hero(text, error.message), acciones(enlace('Iniciar sesión', '#/cuenta'), enlace('Mis proyectos en servidor', '#/nube'), enlace('Modo local', '#/proyectos')));
}
export function textoDocumentacion(documentacion) {
  const texto = typeof documentacion === 'string' ? documentacion : documentacion?.full_markdown || documentacion?.readme || 'El servidor todavía no generó la documentación.';
  return texto.replace(/<img\b[^>]*>/gi, '[Diagrama disponible en la vista con formato y en los archivos exportados]');
}
async function perfil() {
  if (!tokenActual()) throw new Error('Inicia sesión para acceder a los datos del servidor.');
  return api('/api/auth/me');
}
function cabecera(usuario, main, aviso) {
  const salida = boton('Cerrar sesión', async () => {
    guardarToken('');
    if (location.hash === '#/cuenta') await vistaCuenta(main, aviso);
    else location.hash = '#/cuenta';
  });
  const links = [enlace('Mis proyectos en servidor', '#/nube')];
  if (usuario.role === 'admin') links.push(enlace('Administración', '#/admin'));
  links.push(salida);
  return el('section', {}, [par(usuario.name + ' · ' + (usuario.role === 'admin' ? 'Administrador' : 'Cliente'), 'meta'), acciones(...links)]);
}
function configuracion(main, aviso) {
  const selector = el('select', { id: 'api-servidor' }, SERVIDORES.map((url) => el('option', { value: url, text: url })));
  selector.value = obtenerServidor();
  const error = errorCampo('servidor-error');
  const form = el('form', { id: 'servidor-cuenta', onsubmit: async (e) => {
    e.preventDefault();
    try { configurarServidor(selector.value); await vistaCuenta(main, aviso); aviso('Servidor de cuenta guardado'); }
    catch (err) { mostrarError(error, err); }
  } }, [el('label', { for: 'api-servidor', text: 'Servidor AutoDocs' }), selector,
    par('Puerto 5000: tu plataforma web local. Puerto 5001: instancia local de verificación. Tu contraseña y los proyectos enviados usarán el servidor elegido.'), submit('Guardar servidor'), error]);
  return el('details', { class: 'tarjeta' }, [el('summary', { text: 'Servidor de mi cuenta' }), form]);
}
function formularioAcceso(registro, main, aviso) {
  const id = registro ? 'registro' : 'login', error = errorCampo(id + '-error'), btn = submit(registro ? 'Crear cuenta' : 'Entrar');
  const campos = [titulo(registro ? 'Crear cuenta de cliente' : 'Iniciar sesión')];
  if (registro) campos.push(campo('Nombre', id + '-nombre', { name: 'name', autocomplete: 'name', required: true, maxlength: '120' }));
  campos.push(campo('Correo electrónico', id + '-email', { name: 'email', type: 'email', autocomplete: registro ? 'email' : 'username', required: true, maxlength: '254' }));
  const password = { name: 'password', type: 'password', autocomplete: registro ? 'new-password' : 'current-password', required: true };
  if (registro) Object.assign(password, { minlength: '8', pattern: '(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9]).{8,}' });
  campos.push(campo(registro ? 'Contraseña (mínimo 8 caracteres, mayúscula, minúscula y número)' : 'Contraseña', id + '-password', password));
  if (registro) campos.push(par('El registro crea una cuenta en AutoDocs. Los proyectos enviados al servidor pueden procesarse con proveedores de IA según su configuración. Usa código que tengas autorización de compartir.'));
  const form = el('form', { id, class: 'tarjeta', onsubmit: async (e) => {
    e.preventDefault(); btn.disabled = true; error.hidden = true;
    try {
      const datos = Object.fromEntries(new FormData(form)); datos.email = datos.email.trim();
      const sesion = await api('/api/auth/' + (registro ? 'register' : 'login'), { method: 'POST', body: datos });
      if (typeof sesion.token !== 'string' || !sesion.token) throw new Error('El servidor no devolvió una sesión válida.');
      guardarToken(sesion.token); form.reset();
      const usuario = await perfil(); aviso('Sesión iniciada');
      location.hash = usuario.role === 'admin' ? '#/admin' : '#/nube';
    } catch (err) { mostrarError(error, err); }
    finally { btn.disabled = false; }
  } }, [...campos, btn, error]);
  return form;
}
export async function vistaCuenta(main, aviso) {
  if (tokenActual()) {
    try {
      const usuario = await perfil();
      main.replaceChildren(hero('Mi cuenta', 'Tu cuenta y tus permisos se verifican con el servidor.'), cabecera(usuario, main, aviso));
      return;
    } catch (error) { if (tokenActual()) return errorVista(main, 'Mi cuenta', error); }
  }
  main.replaceChildren(hero('Cuenta de AutoDocs', 'Accede a tus proyectos en el servidor. El rol de administrador lo asigna y valida el backend.'), configuracion(main, aviso), formularioAcceso(false, main, aviso), formularioAcceso(true, main, aviso), par('Servidor: ' + obtenerServidor(), 'meta'), enlace('Analizar archivos localmente sin cuenta', '#/nuevo'));
}
function textoFormulario(datos, key) {
  const valor = datos.get(key);
  return typeof valor === 'string' ? valor.trim() : '';
}
async function crearProyectoServidor(form) {
  const datos = new FormData(form), file = datos.get('file'), url = textoFormulario(datos, 'github_url');
  datos.set('name', textoFormulario(datos, 'name'));
  if (!datos.get('name')) throw new Error('Escribe un nombre para el proyecto.');
  if (!file?.size && !url) throw new Error('Selecciona un archivo .zip o escribe la URL del repositorio.');
  if (file?.size && url) throw new Error('Elige solo una fuente: archivo .zip o repositorio de GitHub.');
  if (file?.size && (!/\.zip$/i.test(file.name) || file.size > 50 * 1048576)) throw new Error('El archivo debe ser un .zip de hasta 50 MB.');
  if (url && !repositorioGitHub(url)) throw new Error('Escribe una URL válida de un repositorio de github.com.');
  if (!file?.size) datos.delete('file');
  const proyecto = await api('/api/projects/', { method: 'POST', body: datos });
  if (proyecto.error) throw new Error(proyecto.error);
  if (!proyecto.id) throw new Error('No se recibió el identificador del proyecto.');
  return proyecto;
}
function formularioProyecto(aviso) {
  const btn = submit('Crear y analizar en servidor'), error = errorCampo('cloud-error');
  const form = el('form', { id: 'crear-nube', onsubmit: async (e) => {
    e.preventDefault(); error.hidden = true; btn.disabled = true;
    try {
      const proyecto = await crearProyectoServidor(form);
      try { await api('/api/analysis/' + encodeURIComponent(proyecto.id) + '/start', { method: 'POST' }); }
      catch (err) { aviso(err.message); }
      location.hash = '#/remoto/' + encodeURIComponent(proyecto.id);
    } catch (err) { mostrarError(error, err); }
    finally { btn.disabled = false; }
  } }, [campo('Nombre', 'cloud-name', { name: 'name', required: true, maxlength: '120' }),
    campo('Repositorio público de GitHub (o selecciona un .zip)', 'cloud-url', { name: 'github_url', type: 'url', placeholder: 'https://github.com/usuario/repositorio' }),
    campo('Archivo .zip (máximo 50 MB)', 'cloud-file', { name: 'file', type: 'file', accept: '.zip,application/zip' }),
    par('Este formulario envía el proyecto al servidor de AutoDocs para su análisis.'), btn, error]);
  return el('details', { class: 'tarjeta' }, [el('summary', { text: 'Nuevo proyecto en servidor' }), form]);
}
export async function vistaNube(main, aviso) {
  try {
    const usuario = await perfil(), proyectos = await api('/api/projects/');
    const lista = el('ul', { class: 'lista' }, proyectos.map((p) => {
      const contenido = [el('a', { text: p.name, href: '#/remoto/' + encodeURIComponent(p._id) }), par(p.status + ' · ' + p.language, 'meta')];
      if (p.error_message) contenido.push(par(p.error_message, 'error'));
      return el('li', { class: 'item' }, [el('div', {}, contenido)]);
    }));
    if (!proyectos.length) lista.append(el('li', { text: 'Aún no tienes proyectos en el servidor.' }));
    main.replaceChildren(hero('Proyectos en servidor', 'Los proyectos de esta sección se almacenan en tu cuenta. Requiere conexión; los proyectos del modo local permanecen en tu navegador.'), cabecera(usuario, main, aviso), formularioProyecto(aviso), tarjeta(titulo('Proyectos de la cuenta'), boton('Actualizar lista', async () => { await vistaNube(main, aviso); }), lista));
  } catch (error) { errorVista(main, 'Proyectos en servidor', error); }
}
function estadistica(label, valor) { return el('div', {}, [el('dt', { text: label }), el('dd', { text: valor })]); }
async function exportar(clave, tipo) {
  const blob = await api('/api/export/' + clave + '/' + tipo, { archivo: true });
  const url = URL.createObjectURL(blob);
  const a = el('a', { href: url, download: 'autodocs-documentacion.' + (tipo === 'markdown' ? 'md' : tipo) });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function documento(datos, clave, aviso) {
  const pre = el('pre', { class: 'documentacion-remota', text: textoDocumentacion(datos.documentation) });
  const marco = el('iframe', { id: 'documento-formato', title: 'Vista previa del documento técnico', sandbox: '', referrerpolicy: 'no-referrer', hidden: true });
  const preview = boton('Vista previa con formato', async () => {
    preview.disabled = true;
    try {
      const blob = await api('/api/export/' + clave + '/html', { archivo: true });
      const url = URL.createObjectURL(blob);
      marco.onload = () => URL.revokeObjectURL(url);
      marco.src = url; marco.hidden = false; pre.hidden = true; aviso('Vista con formato cargada');
    } catch (error) { aviso(error.message); }
    finally { preview.disabled = false; }
  });
  const descargas = ['markdown', 'html', 'pdf'].map((tipo) => {
    const btn = boton('Descargar ' + tipo.toUpperCase(), async () => {
      btn.disabled = true;
      try { await exportar(clave, tipo); } catch (error) { aviso(error.message); } finally { btn.disabled = false; }
    });
    return btn;
  });
  return el('section', {}, [acciones(...descargas), tarjeta(titulo('Documentación generada'), preview, marco, pre)]);
}
export async function vistaRemoto(main, id, aviso) {
  const clave = encodeURIComponent(id);
  try {
    await perfil();
    const estado = await api('/api/analysis/' + clave + '/status');
    const contenido = [hero('Análisis en servidor', 'Estado: ' + estado.status)];
    if (estado.error || estado.error_message) contenido.push(par(estado.error || estado.error_message, 'error'));
    const botones = [boton('Consultar estado', async () => { await vistaRemoto(main, id, aviso); }), enlace('Volver a mis proyectos', '#/nube')];
    if (['pending', 'error'].includes(estado.status)) {
      const start = boton('Iniciar análisis', async () => {
        start.disabled = true;
        try { await api('/api/analysis/' + clave + '/start', { method: 'POST' }); await vistaRemoto(main, id, aviso); }
        catch (error) { aviso(error.message); start.disabled = false; }
      });
      botones.push(start);
    }
    contenido.push(acciones(...botones));
    if (estado.status === 'completed') contenido.push(documento(await api('/api/analysis/' + clave + '/results'), clave, aviso));
    else contenido.push(par('Consulta el estado para ver el resultado cuando termine. Puedes volver a la lista mientras se procesa.'));
    main.replaceChildren(...contenido);
  } catch (error) { errorVista(main, 'Análisis en servidor', error); }
}
function usuarioAdmin(u, i, aviso) {
  const input = el('input', { id: 'usuario-' + i, name: 'name', value: u.name, required: true, maxlength: '120' }), btn = submit('Guardar nombre de usuario');
  const form = el('form', { onsubmit: async (e) => {
    e.preventDefault(); const name = input.value.trim();
    if (!name) return aviso('El nombre no puede estar vacío.');
    btn.disabled = true;
    try { await api('/api/admin/users/' + encodeURIComponent(u._id), { method: 'PUT', body: { name } }); aviso('Usuario actualizado en el servidor'); }
    catch (error) { aviso(error.message); }
    finally { btn.disabled = false; }
  } }, [el('label', { for: 'usuario-' + i, text: 'Nombre de ' + u.email }), input, par('Rol: ' + u.role + ' · Plan: ' + u.plan, 'meta'), btn]);
  return el('li', { class: 'item' }, [form]);
}
export async function vistaAdmin(main, aviso) {
  try {
    const usuario = await perfil();
    const [usuarios, proyectos] = await Promise.all([api('/api/admin/users'), api('/api/admin/projects')]);
    const listaProyectos = proyectos.map((p) => el('li', { class: 'item' }, [el('div', {}, [el('strong', { text: p.name }), par(p.owner + ' · ' + p.status), par('Calidad: ' + (p.quality_score ?? 'Sin análisis'), 'meta')])]));
    if (!proyectos.length) listaProyectos.push(el('li', { text: 'Sin proyectos.' }));
    main.replaceChildren(hero('Administración', 'Cuentas y proyectos consultados desde la API protegida de AutoDocs.'), cabecera(usuario, main, aviso),
      el('dl', { class: 'datos' }, [estadistica('Usuarios', usuarios.length), estadistica('Proyectos', proyectos.length), estadistica('Terminados', proyectos.filter((p) => p.status === 'completed').length)]),
      tarjeta(titulo('Usuarios del sistema'), el('ul', { class: 'lista' }, usuarios.map((u, i) => usuarioAdmin(u, i, aviso)))),
      tarjeta(titulo('Proyectos del sistema'), el('ul', { class: 'lista' }, listaProyectos)));
  } catch (error) { errorVista(main, 'Administración', error); }
}
