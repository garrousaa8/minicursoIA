export function productRepository(db) {
  const columns = 'id, name, description, price_cents, image_url, status, created_at, updated_at';
  const publicOnly = " WHERE status = 'published'";
  const list = [true, false].map(visible => {
    const filter = visible ? publicOnly : '';
    return {
      page: db.prepare('SELECT ' + columns + ' FROM products' + filter + ' ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?'),
      count: db.prepare('SELECT count(*) AS total FROM products' + filter),
    };
  });
  const byId = db.prepare('SELECT ' + columns + ' FROM products WHERE id = ?');
  const publicById = db.prepare('SELECT ' + columns + " FROM products WHERE id = ? AND status = 'published'");
  const insert = db.prepare('INSERT INTO products (name, description, price_cents, image_url, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?) RETURNING ' + columns);
  const update = db.prepare('UPDATE products SET name = ?, description = ?, price_cents = ?, image_url = ?, status = ?, updated_at = ? WHERE id = ? RETURNING ' + columns);
  return {
    list({ page, limit }, visible) {
      const { page: select, count } = list[visible ? 0 : 1];
      return { data: select.all(limit, (page - 1) * limit), pagination: { page, limit, total: count.get().total } };
    },
    find(id, visible = false) { return (visible ? publicById : byId).get(id); },
    create(input) {
      const now = new Date().toISOString();
      return insert.get(input.name, input.description ?? null, input.price_cents, input.image_url ?? null, input.status ?? 'draft', now, now);
    },
    update(id, changes) {
      const previous = byId.get(id);
      if (!previous) return undefined;
      const next = { ...previous, ...changes };
      return update.get(next.name, next.description, next.price_cents, next.image_url, next.status, new Date().toISOString(), id);
    },
  };
}
