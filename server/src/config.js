import { resolve } from 'node:path';

function parseOrigin(value, production) {
  const url = new URL(value);
  if (url.origin !== value || !['http:', 'https:'].includes(url.protocol) || (production && url.protocol !== 'https:')) {
    throw new Error('Use uma origem sem caminho e com HTTPS em produção.');
  }
  return url.origin;
}

export function readConfig(env = process.env) {
  const production = env.NODE_ENV === 'production';
  const port = Number(env.PORT ?? 4311);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT inválida.');
  if (production && !env.APP_ORIGIN) throw new Error('APP_ORIGIN é obrigatória em produção.');
  const origins = env.APP_ORIGIN
    ? [parseOrigin(env.APP_ORIGIN, production)]
    : ['localhost', '127.0.0.1'].flatMap(host => [5173, 4173, port].map(localPort => 'http://' + host + ':' + localPort));
  const clientOrigin = env.CLIENT_ORIGIN ? parseOrigin(env.CLIENT_ORIGIN, production) : undefined;
  if (clientOrigin) origins.push(clientOrigin);
  return {
    host: env.HOST ?? '127.0.0.1',
    port,
    production,
    origins,
    clientOrigin,
    dbPath: resolve(env.DB_PATH ?? '.data/vitrine.sqlite'),
    distPath: resolve('dist'),
  };
}
