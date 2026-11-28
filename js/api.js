// API original de la plataforma web. Destinos explícitos; nunca se cachea.
export const API_PREDETERMINADA = 'http://127.0.0.1:5000';
export const SERVIDORES = Object.freeze([API_PREDETERMINADA, 'http://127.0.0.1:5001']);
export function validarServidor(valor) {
  switch (valor.trim().replace(/\/$/, '')) {
    case 'http://127.0.0.1:5000': return 'http://127.0.0.1:5000';
    case 'http://127.0.0.1:5001': return 'http://127.0.0.1:5001';
    default: return null;
  }
}
function servidorGuardado() {
  try { return validarServidor(localStorage.getItem('autodocs-servidor') || '') || API_PREDETERMINADA; }
  catch { return API_PREDETERMINADA; }
}
let servidor = servidorGuardado();
export const obtenerServidor = () => servidor;
let tokenMemoria = '';
export function tokenActual() {
  try { return sessionStorage.getItem('autodocs-token') || tokenMemoria; } catch { return tokenMemoria; }
}
export function guardarToken(token) {
  tokenMemoria = token || '';
  try { token ? sessionStorage.setItem('autodocs-token', token) : sessionStorage.removeItem('autodocs-token'); } catch { /* sesión en memoria */ }
}
export function configurarServidor(valor) {
  const url = validarServidor(valor);
  if (!url) throw new Error('Selecciona uno de los servidores locales de AutoDocs permitidos.');
  if (url !== servidor) guardarToken('');
  servidor = url;
  try { localStorage.setItem('autodocs-servidor', url); } catch { /* configuración en memoria */ }
}
function contenidoPeticion(body) {
  if (!body) return undefined;
  return body instanceof FormData ? body : JSON.stringify(body);
}
function comprobarEstado(respuesta, ruta) {
  if (respuesta.status === 401 || respuesta.status === 422) {
    guardarToken('');
    throw Object.assign(new Error(ruta === '/api/auth/login' ? 'Correo o contraseña incorrectos.' : 'La sesión no es válida o expiró. Inicia sesión de nuevo.'), { status: respuesta.status });
  }
  if (respuesta.status === 403) throw Object.assign(new Error('No tienes permisos para realizar esta operación.'), { status: 403 });
  if (respuesta.status === 503) throw Object.assign(new Error('El servidor está suspendido o temporalmente fuera de servicio. Inténtalo más tarde; puedes seguir usando el modo local.'), { status: 503 });
}
export async function api(ruta, { method = 'GET', body, archivo = false } = {}) {
  // Solo contratos de AutoDocs; nunca rutas, consultas ni destinos arbitrarios.
  if (!/^\/api\/(?:auth\/(?:register|login|me)|projects\/(?:[a-z0-9_-]{1,100})?|analysis\/[a-z0-9_-]{1,100}\/(?:start|status|results)|export\/[a-z0-9_-]{1,100}\/(?:markdown|html|pdf)|admin\/(?:users(?:\/[a-z0-9_-]{1,100})?|projects))$/i.test(ruta)) {
    throw new Error('La ruta solicitada no pertenece a la API de AutoDocs.');
  }
  const headers = {};
  const token = tokenActual();
  if (token) headers.Authorization = 'Bearer ' + token;
  if (body && !(body instanceof FormData)) headers['Content-Type'] = 'application/json';
  let respuesta;
  try {
    respuesta = await fetch(servidor + ruta, {
      method, headers, body: contenidoPeticion(body),
      cache: 'no-store', signal: AbortSignal.timeout(60000)
    });
  } catch {
    throw new Error('No se pudo conectar con el servidor. Comprueba la dirección en Mi cuenta y que AutoDocs esté ejecutándose. El modo local sigue disponible.');
  }
  comprobarEstado(respuesta, ruta);
  if (archivo && respuesta.ok) return respuesta.blob();
  let datos;
  try { datos = await respuesta.json(); } catch { throw new Error('El servidor no devolvió una respuesta válida.'); }
  if (!respuesta.ok) throw Object.assign(new Error(datos.error || 'No se pudo completar la operación.'), { status: respuesta.status });
  return datos;
}
