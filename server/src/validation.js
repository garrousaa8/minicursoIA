export class RequestError extends Error {
  constructor(status, code, message, details = []) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

const invalid = (field, message) => {
  throw new RequestError(400, 'VALIDATION_ERROR', 'Dados inválidos.', [{ field, message }]);
};

function fields(input, allowed) {
  if (!input || Object.getPrototypeOf(input) !== Object.prototype) invalid('body', 'Envie um objeto JSON.');
  for (const key of Object.keys(input)) if (!allowed.includes(key)) invalid(key, 'Campo desconhecido.');
}

export function pagination(query) {
  for (const key of Object.keys(query)) if (!['page', 'limit'].includes(key)) invalid(key, 'Parâmetro desconhecido.');
  const page = query.page === undefined ? 1 : positiveInteger(query.page, 'page');
  const limit = query.limit === undefined ? 12 : positiveInteger(query.limit, 'limit');
  if (limit > 50) invalid('limit', 'Deve estar entre 1 e 50.');
  if (!Number.isSafeInteger((page - 1) * limit)) invalid('page', 'Página acima do limite.');
  return { page, limit };
}

export function positiveInteger(value, key) {
  if (typeof value !== 'string' || !/^[1-9][0-9]*$/.test(value) || !Number.isSafeInteger(Number(value))) {
    invalid(key, 'Informe um inteiro positivo.');
  }
  return Number(value);
}

export function emailAddress(value) {
  const normalized = typeof value === 'string' ? value.trim().toLowerCase() : '';
  if (normalized.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) invalid('email', 'Informe um e-mail válido.');
  return normalized;
}

export function credentials(input) {
  fields(input, ['email', 'password']);
  const email = emailAddress(input.email);
  if (typeof input.password !== 'string' || input.password.length < 1 || input.password.length > 256) {
    invalid('password', 'Informe uma senha válida.');
  }
  return { email, password: input.password };
}

export function productFields(input, creating) {
  fields(input, ['name', 'description', 'price_cents', 'image_url', 'status']);
  const output = {};
  if (creating || Object.hasOwn(input, 'name')) {
    const name = typeof input.name === 'string' ? input.name.trim() : '';
    if (!name || name.length > 120) invalid('name', 'Informe um nome de 1 a 120 caracteres.');
    output.name = name;
  }
  if (creating || Object.hasOwn(input, 'price_cents')) {
    if (!Number.isSafeInteger(input.price_cents) || input.price_cents < 0) invalid('price_cents', 'Informe centavos inteiros e não negativos.');
    output.price_cents = input.price_cents;
  }
  if (Object.hasOwn(input, 'description')) {
    if (input.description !== null && (typeof input.description !== 'string' || input.description.length > 2000)) {
      invalid('description', 'Use até 2.000 caracteres.');
    }
    output.description = input.description?.trim() || null;
  }
  if (Object.hasOwn(input, 'image_url')) {
    if (input.image_url === null) output.image_url = null;
    else {
      if (typeof input.image_url !== 'string' || input.image_url.length > 2048) invalid('image_url', 'Informe uma URL HTTPS válida.');
      let url;
      try { url = new URL(input.image_url); } catch { invalid('image_url', 'Informe uma URL HTTPS válida.'); }
      if (url.protocol !== 'https:' || url.username || url.password) invalid('image_url', 'Use HTTPS sem credenciais.');
      output.image_url = url.href;
    }
  }
  if (Object.hasOwn(input, 'status')) {
    if (!['draft', 'published', 'archived'].includes(input.status)) invalid('status', 'Informe um estado válido.');
    output.status = input.status;
  }
  if (!Object.keys(output).length) invalid('body', 'Informe ao menos um campo para atualizar.');
  return output;
}
