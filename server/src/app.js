import express from 'express';
import { join } from 'node:path';
import { authService } from './auth.js';
import { productRepository } from './products.js';
import { credentials, pagination, positiveInteger, productFields, RequestError } from './validation.js';

export function createApp(db, config) {
  const app = express();
  app.disable('x-powered-by');
  app.set('query parser', 'simple');
  const products = productRepository(db);
  const auth = authService(db, config.production);
  const api = express.Router();

  app.use((_req, res, next) => {
    res.set({
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'X-Frame-Options': 'DENY',
    });
    if (config.production) {
      res.set('Strict-Transport-Security', 'max-age=31536000');
      const connect = config.clientOrigin ? " 'self' " + config.clientOrigin : " 'self'";
      res.set('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' https:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'; connect-src" + connect);
    }
    next();
  });

  api.use((req, res, next) => {
    const origin = req.get('Origin');
    if (config.clientOrigin) res.vary('Origin');
    if (config.clientOrigin && origin === config.clientOrigin) {
      res.set({ 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Credentials': 'true' });
      if (req.method === 'OPTIONS') {
        res.set({ 'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE', 'Access-Control-Allow-Headers': 'Content-Type' });
        return res.status(204).end();
      }
    }
    if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method) && !config.origins.includes(origin)) {
      throw new RequestError(403, 'FORBIDDEN', 'Origem não autorizada.');
    }
    next();
  });
  api.use(express.json({ limit: '16kb' }));
  api.use((req, _res, next) => {
    if ((req.method === 'DELETE' || req.path === '/auth/logout') && req.body !== undefined) {
      throw new RequestError(400, 'VALIDATION_ERROR', 'Esta rota não aceita corpo.');
    }
    if (!/^(GET|HEAD)$/.test(req.method) || !['/products', '/admin/products'].includes(req.path.replace(/\/$/, ''))) {
      if (Object.keys(req.query).length) throw new RequestError(400, 'VALIDATION_ERROR', 'Esta rota não aceita parâmetros de consulta.');
    }
    next();
  });

  function productOr404(product) {
    if (!product) throw new RequestError(404, 'NOT_FOUND', 'Produto não encontrado.');
    return product;
  }
  const id = (req) => positiveInteger(req.params.id, 'id');

  api.get('/products', (req, res) => res.json(products.list(pagination(req.query), true)));
  api.get('/products/:id', (req, res) => res.json(productOr404(products.find(id(req), true))));
  api.post('/auth/login', (req, res) => auth.login(credentials(req.body), req.ip, res));
  api.post('/auth/logout', auth.requireSession, (_req, res) => auth.logout(res));

  api.use('/admin', auth.requireSession);
  api.get('/admin/products', (req, res) => res.json(products.list(pagination(req.query), false)));
  api.get('/admin/products/:id', (req, res) => res.json(productOr404(products.find(id(req)))));
  api.post('/admin/products', (req, res) => {
    const product = products.create(productFields(req.body, true));
    res.location('/api/v1/admin/products/' + product.id).status(201).json(product);
  });
  api.patch('/admin/products/:id', (req, res) => res.json(productOr404(products.update(id(req), productFields(req.body, false)))));
  api.delete('/admin/products/:id', (req, res) => {
    productOr404(products.update(id(req), { status: 'archived' }));
    res.status(204).end();
  });

  app.use('/api/v1', api);
  app.use('/api', (_req, _res, next) => next(new RequestError(404, 'NOT_FOUND', 'Rota não encontrada.')));
  if (config.distPath) {
    app.get('/admin', (_req, res) => res.sendFile(join(config.distPath, 'index.html')));
    app.use(express.static(config.distPath));
  }
  app.use((_req, _res, next) => next(new RequestError(404, 'NOT_FOUND', 'Página não encontrada.')));
  app.use((error, _req, res, _next) => {
    if (res.headersSent) return _next(error);
    const known = error instanceof RequestError ? error : error.type === 'entity.too.large'
      ? new RequestError(400, 'VALIDATION_ERROR', 'Requisição acima do limite de tamanho.')
      : error.type === 'entity.parse.failed'
        ? new RequestError(400, 'VALIDATION_ERROR', 'Envie um JSON válido.')
        : error.status === 404
          ? new RequestError(404, 'NOT_FOUND', 'Página não encontrada.')
          : new RequestError(500, 'INTERNAL_ERROR', 'Não foi possível concluir a solicitação.');
    if (known.status === 500) console.error('Falha interna da API:', error.code ?? error.name);
    res.status(known.status).json({ error: { code: known.code, message: known.message, details: known.details } });
  });
  return app;
}
