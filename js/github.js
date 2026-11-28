// Adaptador de la API pública de GitHub: sin tokens ni credenciales del usuario.
export function repositorioGitHub(valor) {
  let url;
  try { url = new URL(valor.trim()); } catch { return null; }
  if (!['https:', 'http:'].includes(url.protocol) || !['github.com', 'www.github.com'].includes(url.hostname) || url.username || url.password) return null;
  const m = url.pathname.match(/^\/([\w.-]+)\/([\w.-]+?)(?:\.git)?(?:\/tree\/(.+?))?\/?$/);
  if (!m || [m[1], m[2]].some((v) => v === '.' || v === '..')) return null;
  try { return { dueno: m[1], repo: m[2], ref: m[3] ? decodeURIComponent(m[3]) : 'HEAD' }; }
  catch { return null; }
}

export async function consultarGitHub(url) {
  try {
    return await fetch(url, { signal: AbortSignal.timeout(20000) });
  } catch {
    throw Object.assign(new Error('No se pudo conectar con GitHub o se agotó el tiempo de espera. Revisa tu conexión o sube el proyecto como .zip.'), { amable: true });
  }
}
