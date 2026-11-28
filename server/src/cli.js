import { openSync, closeSync, unlinkSync } from 'node:fs';
import { resolve } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';
import { backup, DatabaseSync } from 'node:sqlite';
import { hashPassword } from './auth.js';
import { readConfig } from './config.js';
import { openDatabase } from './db/database.js';
import { demoProducts } from './db/demo.js';
import { productRepository } from './products.js';
import { emailAddress } from './validation.js';

async function promptPassword() {
  if (process.env.ADMIN_PASSWORD !== undefined) return process.env.ADMIN_PASSWORD;
  if (!process.stdin.isTTY) throw new Error('Use um terminal interativo ou forneça ADMIN_PASSWORD por um gerenciador de segredos.');
  process.stdout.write('Senha do administrador (12 a 256 caracteres): ');
  const output = new Writable({ write(_chunk, _encoding, callback) { callback(); } });
  const readline = createInterface({ input: process.stdin, output, terminal: true });
  try { return await readline.question(''); }
  finally { readline.close(); process.stdout.write('\n'); }
}

async function saveBackup(db, target) {
  const path = resolve(target);
  closeSync(openSync(path, 'wx', 0o600));
  try {
    await backup(db, path);
    const copy = new DatabaseSync(path, { readOnly: true });
    try {
      const result = copy.prepare('PRAGMA quick_check').get();
      if (result.quick_check !== 'ok') throw new Error('A verificação do backup falhou.');
    } finally { copy.close(); }
  } catch (error) {
    unlinkSync(path);
    throw error;
  }
}

async function run([command, argument, ...extra]) {
  if (!['migrate', 'seed', 'admin', 'backup'].includes(command) || extra.length
    || (['admin', 'backup'].includes(command) !== Boolean(argument))) {
    throw new Error('Use migrate, seed, admin <email> ou backup <arquivo>.');
  }

  let account;
  if (command === 'admin') {
    const email = emailAddress(argument);
    const password = await promptPassword();
    if (password.length < 12 || password.length > 256) throw new Error('Use de 12 a 256 caracteres na senha.');
    account = { email, hash: await hashPassword(password) };
  }

  const db = openDatabase(readConfig().dbPath);
  try {
    if (command === 'migrate') console.log('Migrações concluídas.');
    if (command === 'seed') {
      const products = productRepository(db);
      db.exec('BEGIN IMMEDIATE');
      const empty = db.prepare('SELECT count(*) AS total FROM products').get().total === 0;
      if (empty) demoProducts.forEach(product => products.create({ ...product, status: 'published' }));
      db.exec('COMMIT');
      console.log(empty ? 'Catálogo ilustrativo inserido.' : 'O catálogo já possui produtos.');
    }
    if (command === 'admin') {
      const now = new Date().toISOString();
      const result = db.prepare('INSERT OR IGNORE INTO admin_users (email, password_hash, created_at, updated_at) VALUES (?, ?, ?, ?)')
        .run(account.email, account.hash, now, now);
      if (!result.changes) throw new Error('Já existe um administrador com esse e-mail.');
      console.log('Administrador criado.');
    }
    if (command === 'backup') {
      await saveBackup(db, argument);
      console.log('Backup SQLite criado e verificado.');
    }
  } finally { db.close(); }
}

run(process.argv.slice(2)).catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
