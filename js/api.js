// API propia de AutoDocs, compartida con el cliente móvil. Nunca se cachea.
export const API_BASE = 'https://autodocs-1.onrender.com';
let tokenMemoria = '';
export function tokenActual() {
  try { return sessionStorage.getItem('autodocs-token') || tokenMemoria; } catch { return tokenMemoria; }
}
export function guardarToken(token) {
  tokenMemoria = token || '';
  try { token ? sessionStorage.setItem('autodocs-token', token) : sessionStorage.removeItem('autodocs-token'); } catch { /* sesión en memoria */ }
}
export async function api(ruta, { method = 'GET', body, archivo = false } = {}) {
  const headers = {};
  const token = tokenActual();
  if (token) headers.Authorization = 'Bearer ' + token;
  if (body && !(body instanceof FormData)) headers['Content-Type'] = 'application/json';
  let respuesta;
  try {
    respuesta = await fetch(API_BASE + ruta, {
      method, headers, body: body instanceof FormData ? body : body ? JSON.stringify(body) : undefined,
      cache: 'no-store', signal: AbortSignal.timeout(60000)
    });
  } catch {
    throw new Error('No se pudo conectar con el servidor. Revisa tu conexión o inténtalo más tarde. El modo local sigue disponible.');
  }
  if (respuesta.status === 401 || respuesta.status === 422) {
    guardarToken('');
    throw Object.assign(new Error(ruta === '/api/auth/login' ? 'Correo o contraseña incorrectos.' : 'La sesión no es válida o expiró. Inicia sesión de nuevo.'), { status: respuesta.status });
  }
  if (respuesta.status === 403) throw Object.assign(new Error('No tienes permisos para realizar esta operación.'), { status: 403 });
  if (respuesta.status === 503) throw Object.assign(new Error('El servidor está suspendido o temporalmente fuera de servicio. Inténtalo más tarde; puedes seguir usando el modo local.'), { status: 503 });
  if (archivo && respuesta.ok) return respuesta.blob();
  let datos;
  try { datos = await respuesta.json(); } catch { throw new Error('El servidor no devolvió una respuesta válida.'); }
  if (!respuesta.ok) throw Object.assign(new Error(datos.error || 'No se pudo completar la operación.'), { status: respuesta.status });
  return datos;
}
