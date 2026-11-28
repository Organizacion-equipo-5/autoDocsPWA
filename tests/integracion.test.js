import { test, afterEach } from 'node:test';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { repositorioGitHub } from '../js/github.js';
import { analizar, analizarGitHub, analizarZip, esc } from '../js/analyzer.js';
import { reporteMD, documentoHTML } from '../js/report.js';
import { api, guardarToken, tokenActual, obtenerServidor, API_PREDETERMINADA, validarServidor, configurarServidor } from '../js/api.js';
import { textoDocumentacion } from '../js/cloud.js';

const originalFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = originalFetch; configurarServidor(API_PREDETERMINADA); guardarToken(''); });
test('Utiliza full_markdown del generador profesional de la API original', () => {
  assert.equal(textoDocumentacion({ full_markdown: '# Documento profesional', readme: 'Resumen' }), '# Documento profesional');
  assert.equal(textoDocumentacion('Texto heredado'), 'Texto heredado');
  assert.equal(textoDocumentacion({ readme: 'Resumen' }), 'Resumen');
  assert.ok(!textoDocumentacion('<img src="data:image/png;base64,AAAA">').includes('base64'));
});
test('Servidor configurable admite solo los destinos locales explícitos de AutoDocs', () => {
  assert.equal(validarServidor('http://127.0.0.1:5000'), 'http://127.0.0.1:5000');
  assert.equal(validarServidor('http://127.0.0.1:5001/'), 'http://127.0.0.1:5001');
  for (const url of ['http://api.example.test', 'https://user:pass@api.example.test', 'https://api.example.test/path', 'https://api.example.test?token=abc']) assert.equal(validarServidor(url), null);
  guardarToken('sesion-anterior');
  configurarServidor('http://127.0.0.1:5001');
  assert.equal(tokenActual(), '');
});
test('URL de repositorio, .git y ramas con /', () => {
  assert.deepEqual(repositorioGitHub('https://github.com/equipo/proyecto.git'), { dueno: 'equipo', repo: 'proyecto', ref: 'HEAD' });
  assert.equal(repositorioGitHub('https://github.com/equipo/proyecto/tree/feature/pwa').ref, 'feature/pwa');
});
test('Rechaza dominios engañosos, credenciales y URL ajenas', () => {
  for (const url of ['https://evil.test/github.com/a/b', 'https://github.com.evil.test/a/b', 'javascript:alert(1)', 'https://user:pass@github.com/a/b', 'hola']) assert.equal(repositorioGitHub(url), null);
});
test('Error explícito ante repositorio inexistente', async () => {
  globalThis.fetch = async () => new Response('', { status: 404 });
  await assert.rejects(analizarGitHub('https://github.com/a/b', () => {}), /No se encontró/);
});
test('Límites de GitHub 403 y 429', async () => {
  for (const status of [403, 429]) {
    globalThis.fetch = async () => new Response('', { status });
    await assert.rejects(analizarGitHub('https://github.com/a/b', () => {}), /limitó/);
  }
});
test('No genera éxito cuando fallan todas las descargas', async () => {
  globalThis.fetch = async (url) => url.includes('api.github') ? Response.json({ tree: [{ type: 'blob', path: 'a.js', size: 10 }] }) : new Response('', { status: 500 });
  await assert.rejects(analizarGitHub('https://github.com/a/b', () => {}), /ningún archivo/);
});
test('Advierte análisis parcial y árbol truncado', async () => {
  globalThis.fetch = async (url) => url.includes('api.github') ? Response.json({ truncated: true, tree: ['a.js', 'b.js'].map((path) => ({ type: 'blob', path, size: 10 })) }) : url.endsWith('a.js') ? new Response('function saludar() {}') : new Response('', { status: 500 });
  const result = await analizarGitHub('https://github.com/a/b', () => {});
  assert.equal(result.funciones[0].nombre, 'saludar');
  assert.ok(result.avisos.some((m) => m.includes('parcial')));
  assert.ok(result.avisos.some((m) => m.includes('incompleto')));
});
test('Respuesta inesperada de GitHub se informa', async () => {
  globalThis.fetch = async () => Response.json({});
  await assert.rejects(analizarGitHub('https://github.com/a/b', () => {}), /no válida/);
});
test('API propia usa Bearer y no almacena en caché', async () => {
  guardarToken('token-de-prueba');
  globalThis.fetch = async (url, opciones) => {
    assert.equal(url, obtenerServidor() + '/api/auth/me');
    assert.equal(opciones.headers.Authorization, 'Bearer token-de-prueba');
    assert.equal(opciones.cache, 'no-store');
    assert.ok(!url.includes('token='));
    return Response.json({ role: 'user' });
  };
  assert.equal((await api('/api/auth/me')).role, 'user');
});
test('API rechaza rutas arbitrarias, traversal y consultas antes de enviar credenciales', async () => {
  globalThis.fetch = async () => { throw new Error('No debe llamar a la red'); };
  for (const ruta of ['https://evil.test', '/api/analysis/../../auth/me/status', '/api/auth/me?token=abc', '/api/analysis/%2e%2e/status']) {
    await assert.rejects(api(ruta), /no pertenece/);
  }
});
test('401 elimina la sesión expirada', async () => {
  guardarToken('caducado');
  globalThis.fetch = async () => Response.json({ msg: 'expired' }, { status: 401 });
  await assert.rejects(api('/api/auth/me'), /expiró/);
  assert.equal(tokenActual(), '');
});
test('403 no convierte un cliente en administrador', async () => {
  globalThis.fetch = async () => Response.json({ error: 'Forbidden' }, { status: 403 });
  await assert.rejects(api('/api/admin/users'), (e) => e.status === 403 && /permisos/.test(e.message));
});
test('503 de Render produce mensaje útil aunque sea HTML', async () => {
  globalThis.fetch = async () => new Response('<html>Service Suspended</html>', { status: 503 });
  await assert.rejects(api('/api/auth/login', { method: 'POST', body: {} }), /suspendido/);
});
test('Fallo de red no rompe el modo local', async () => {
  globalThis.fetch = async () => { throw new TypeError('Failed to fetch'); };
  await assert.rejects(api('/api/auth/me'), /modo local/);
});
test('Multipart conserva el boundary generado por el navegador', async () => {
  const body = new FormData(); body.set('name', 'Demo');
  globalThis.fetch = async (_, opciones) => {
    assert.equal(opciones.body, body);
    assert.equal(opciones.headers['Content-Type'], undefined);
    return Response.json({ id: 'p1' }, { status: 201 });
  };
  assert.equal((await api('/api/projects/', { method: 'POST', body })).id, 'p1');
});
test('Exportación autenticada devuelve Blob', async () => {
  globalThis.fetch = async () => new Response('# Documentación', { headers: { 'Content-Type': 'text/markdown' } });
  assert.equal(await (await api('/api/export/p1/markdown', { archivo: true })).text(), '# Documentación');
});
test('Análisis local detecta función, clase y endpoint; exporta sin HTML inyectado', async () => {
  const analisis = await analizar({ nombre: '<script>alert(1)</script>', origen: 'fixture', rutas: ['app.js', 'README.md'], archivos: [{ path: 'app.js', text: '// Saluda\nfunction saludar() {}\nclass Usuario {}\napp.get("/saludo", saludar);' }] });
  assert.equal(analisis.funciones.length, 2);
  assert.equal(analisis.endpoints[0].ruta, '/saludo');
  assert.ok(analisis.metricas.puntaje >= 0 && analisis.metricas.puntaje <= 100);
  assert.ok(reporteMD(analisis).includes('saludar'));
  assert.ok(documentoHTML(analisis).includes('&lt;script&gt;'));
  assert.equal(esc('"<>&'), '&quot;&lt;&gt;&amp;');
});
test('ZIP real comprimido detecta Python, endpoint y tabla SQL sin red', async () => {
  globalThis.fetch = async () => { throw new Error('No debe usar red'); };
  const bytes = await readFile(new URL('./fixtures/demo.zip', import.meta.url));
  const archivo = new File([bytes], 'demo.zip');
  const result = await analizarZip(archivo, () => {});
  assert.equal(result.resumen.archivos, 3);
  assert.equal(result.funciones[0].nombre, 'saludar');
  assert.equal(result.endpoints[0].ruta, '/saludo');
  assert.equal(result.tablas[0].nombre, 'usuarios');
  assert.equal(result.tablas[0].columnas[0].pk, true);
});
