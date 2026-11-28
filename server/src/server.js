import { createApp } from './app.js';
import { readConfig } from './config.js';
import { openDatabase } from './db/database.js';

const config = readConfig();
const db = openDatabase(config.dbPath);
const server = createApp(db, config).listen(config.port, config.host, () => {
  console.log('Vitrine API: http://' + config.host + ':' + config.port + '/api/v1/products');
});
server.on('error', error => {
  console.error('Não foi possível iniciar a API:', error.code ?? error.name);
  db.close();
  process.exitCode = 1;
});
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => server.close(() => db.close()));
}
