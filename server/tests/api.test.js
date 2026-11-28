import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { once } from 'node:events';
import { test } from 'node:test';
import { backup } from 'node:sqlite';
import { createApp } from '../src/app.js';
import { hashPassword } from '../src/auth.js';
import { openDatabase } from '../src/db/database.js';

const origin = 'http://127.0.0.1:5173';
const email = 'operador@example.test';
const password = 'senha exclusiva dos testes';
const post = (body) => ({ method: 'POST', body });
const patch = (body) => ({ method: 'PATCH', body });

async function fixture(t, production = false) {
  const dir = await mkdtemp(join(tmpdir(), 'vitrine-api-'));
  const path = join(dir, 'vitrine.sqlite');
  const db = openDatabase(path);
  const time = new Date().toISOString();
  const passwordHash = await hashPassword(password);
  assert.notEqual(passwordHash, password);
  db.prepare('INSERT INTO admin_users (email, password_hash, created_at, updated_at) VALUES (?, ?, ?, ?)').run(email, passwordHash, time, time);
  const server = createApp(db, { production, origins: [origin] }).listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(async () => {
    await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
    db.close();
    await rm(dir, { recursive: true, force: true });
  });
  async function request(endpoint, { method = 'GET', body, cookie, from = origin } = {}) {
    const headers = {};
    if (from) headers.Origin = from;
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (cookie) headers.Cookie = cookie;
    const response = await fetch('http://127.0.0.1:' + server.address().port + '/api/v1' + endpoint, {
      method, headers, body: body === undefined ? undefined : JSON.stringify(body),
    });
    return { status: response.status, json: response.status === 204 ? null : await response.json(), headers: response.headers };
  }
  async function signIn() {
    const result = await request('/auth/login', post({ email, password }));
    assert.equal(result.status, 200);
    return result.headers.get('set-cookie').split(';')[0];
  }
  return { db, dir, path, request, signIn };
}

test('valida autenticação e limita tentativas, com cookie seguro e revogação de sessão', async t => {
  const { db, request } = await fixture(t, true);
  assert.equal((await request('/admin/products')).status, 401);
  const login = await request('/auth/login', post({ email, password }));
  assert.equal(login.status, 200);
  const rawCookie = login.headers.get('set-cookie');
  assert.match(rawCookie, /^__Host-vitrine_session=/);
  assert.match(rawCookie, /; HttpOnly/);
  assert.match(rawCookie, /; Secure/);
  assert.match(rawCookie, /; SameSite=Strict/);
  const cookie = rawCookie.split(';')[0];
  const token = cookie.split('=')[1];
  assert.notEqual(db.prepare('SELECT token_hash FROM sessions').get().token_hash, token);
  assert.equal((await request('/admin/products', { cookie })).status, 200);
  assert.equal((await request('/admin/products', { cookie, ...post({ name: 'x', price_cents: 0 }), from: 'https://untrusted.example' })).status, 403);
  assert.equal((await request('/auth/logout', { method: 'POST', cookie })).status, 204);
  assert.equal((await request('/admin/products', { cookie })).status, 401);
  for (let attempt = 0; attempt < 8; attempt++) {
    assert.equal((await request('/auth/login', post({ email, password: 'incorreta' }))).status, 401);
  }
  assert.equal((await request('/auth/login', post({ email, password }))).status, 429);
});

test('valida campos, pagina catálogo, arquiva sem excluir e restaura um backup SQLite', async t => {
  const { db, dir, path, request, signIn } = await fixture(t);
  const cookie = await signIn();
  const create = (body) => request('/admin/products', { ...post(body), cookie });
  const base = { name: 'Vaso', price_cents: 14900 };
  for (const invalid of [{ ...base, price_cents: -1 }, { ...base, id: 3 }, { ...base, image_url: 'http://example.test/vaso.jpg' }, { ...base, status: 'other' }]) {
    const output = await create(invalid);
    assert.equal(output.status, 400);
    assert.equal(output.json.error.code, 'VALIDATION_ERROR');
  }
  const created = await create(base);
  assert.equal(created.status, 201);
  assert.equal(created.json.status, 'draft');
  assert.match(created.json.created_at, /Z$/);
  const id = created.json.id;
  assert.equal((await request('/admin/products/' + id, { cookie })).json.id, id);
  assert.equal((await request('/products/' + id)).status, 404);
  assert.equal((await request('/products')).json.pagination.total, 0);
  const published = await request('/admin/products/' + id, { ...patch({ status: 'published', description: 'Peça de cerâmica' }), cookie });
  assert.equal(published.json.status, 'published');
  assert.equal((await request('/products/' + id)).json.description, 'Peça de cerâmica');
  const second = await create({ name: 'Caneca', price_cents: 0, status: 'published' });
  const page1 = await request('/products?page=1&limit=1');
  assert.deepEqual(page1.json.pagination, { page: 1, limit: 1, total: 2 });
  assert.equal(page1.json.data[0].id, second.json.id);
  assert.equal((await request('/products?page=2&limit=1')).json.data[0].id, id);
  for (const query of ['?limit=51', '?page=0', '?page=1&page=2', '?status=draft']) {
    assert.equal((await request('/products' + query)).status, 400);
  }
  assert.equal((await request('/products/' + id + '?unknown=1')).status, 400);
  assert.equal((await request('/admin/products/' + id, { ...patch({}), cookie })).status, 400);
  assert.equal((await request('/admin/products/' + id, { method: 'DELETE', cookie })).status, 204);
  assert.equal((await request('/products/' + id)).status, 404);
  assert.equal((await request('/admin/products/' + id, { cookie })).json.status, 'archived');
  assert.equal((await request('/admin/products/' + id, { ...patch({ status: 'published' }), cookie })).status, 200);
  assert.equal((await request('/products/' + id)).status, 200);
  const persisted = openDatabase(path);
  try { assert.equal(persisted.prepare('SELECT count(*) AS total FROM products').get().total, 2); }
  finally { persisted.close(); }
  const target = join(dir, 'restored.sqlite');
  await backup(db, target);
  const restored = openDatabase(target);
  try {
    assert.equal(restored.prepare('PRAGMA quick_check').get().quick_check, 'ok');
    assert.equal(restored.prepare('SELECT price_cents FROM products WHERE id = ?').get(id).price_cents, 14900);
  } finally { restored.close(); }
});
