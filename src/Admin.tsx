import { useEffect, useRef, useState, type FormEvent } from 'react';
import { api, ApiError, formatPrice, productStatuses, type Product, type ProductInput, type ProductPage, type ProductStatus } from './api';

const base = '/admin/products';
const newProduct = { name: '', description: '', price: '', image: '', status: 'draft' as ProductStatus };
const priceText = (cents: number) => Math.trunc(cents / 100) + ',' + String(cents % 100).padStart(2, '0');
const message = (error: unknown) => error instanceof ApiError ? error.message : 'Não foi possível conectar à API. Tente novamente.';

function parsePrice(value: string) {
  if (!/^\d+(?:[,.]\d{1,2})?$/.test(value)) return null;
  const [whole, fraction = ''] = value.split(/[,.]/);
  const cents = Number(whole + fraction.padEnd(2, '0'));
  return Number.isSafeInteger(cents) ? cents : null;
}

export default function Admin() {
  const [access, setAccess] = useState<'loading' | 'guest' | 'admin' | 'error'>('loading');
  const [catalog, setCatalog] = useState<ProductPage | null>(null);
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [editing, setEditing] = useState<number | null>(null);
  const [form, setForm] = useState(newProduct);
  const [busy, setBusy] = useState(false);
  const [loadingList, setLoadingList] = useState(true);
  const [listError, setListError] = useState('');
  const [feedback, setFeedback] = useState<{ text: string; error?: boolean } | null>(null);
  const formHeading = useRef<HTMLHeadingElement>(null);
  const loginHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    document.title = 'Painel administrativo | Vitrine Exemplo';
  }, []);

  useEffect(() => {
    const request = new AbortController();
    setLoadingList(true);
    setListError('');
    api<ProductPage>(base + '?page=' + page, { signal: request.signal })
      .then(result => {
        if (request.signal.aborted) return;
        setCatalog(result);
        setAccess('admin');
      })
      .catch(error => {
        if (request.signal.aborted) return;
        if (error instanceof ApiError && error.status === 401) {
          setCatalog(null);
          setEditing(null);
          setForm(newProduct);
          setAccess('guest');
        } else {
          setAccess(value => value === 'admin' ? value : 'error');
          setListError(message(error));
        }
      })
      .finally(() => { if (!request.signal.aborted) setLoadingList(false); });
    return () => request.abort();
  }, [page, revision]);

  function reload(first = false) {
    if (first) setPage(1);
    setRevision(value => value + 1);
  }

  function resetForm() {
    setEditing(null);
    setForm(newProduct);
  }

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setFeedback(null);
    try { await action(); }
    catch (error) {
      setFeedback({ text: message(error), error: true });
      if (error instanceof ApiError && error.status === 401 && access === 'admin') {
        setCatalog(null);
        resetForm();
        setAccess('guest');
      }
    } finally { setBusy(false); }
  }

  function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    void run(async () => {
      await api('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: values.get('email'), password: values.get('password') }),
      });
      setAccess('loading');
      reload(true);
    });
  }

  function logout() {
    void run(async () => {
      await api('/auth/logout', { method: 'POST' });
      setCatalog(null);
      resetForm();
      setAccess('guest');
      requestAnimationFrame(() => loginHeading.current?.focus());
    });
  }

  function edit(product: Product) {
    setFeedback(null);
    setEditing(product.id);
    setForm({
      name: product.name,
      description: product.description ?? '',
      price: priceText(product.price_cents),
      image: product.image_url ?? '',
      status: product.status,
    });
    requestAnimationFrame(() => formHeading.current?.focus());
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cents = parsePrice(form.price.trim());
    if (cents === null) {
      setFeedback({ text: 'Informe um preço como 149,90.', error: true });
      return;
    }
    const fields: ProductInput = {
      name: form.name.trim(), description: form.description.trim() || null, price_cents: cents,
      image_url: form.image.trim() || null, status: form.status,
    };
    void run(async () => {
      await api(editing === null ? base : base + '/' + editing, {
        method: editing === null ? 'POST' : 'PATCH',
        body: JSON.stringify(fields),
      });
      setFeedback({ text: editing === null ? 'Produto cadastrado.' : 'Alterações salvas.' });
      if (editing === null) resetForm();
      reload(editing === null);
    });
  }

  function archive(product: Product) {
    void run(async () => {
      await api(base + '/' + product.id, { method: 'DELETE' });
      if (editing === product.id) resetForm();
      setFeedback({ text: 'Produto arquivado. Você pode publicá-lo novamente pelo formulário.' });
      reload();
    });
  }

  return (
    <>
      <header className="site-header">
        <div className="container header-inner">
          <a className="brand" href="/"><span className="brand-mark" aria-hidden="true">V</span><strong>Vitrine Exemplo</strong></a>
          {access === 'admin' && <button className="text-button" type="button" disabled={busy || loadingList} onClick={logout}>Sair</button>}
        </div>
      </header>
      <main className="container admin">
        {access === 'loading' && <p role="status">Verificando sessão…</p>}
        {access === 'error' && (
          <div className="admin-login">
            <h1>Painel administrativo</h1>
            <p role="alert">{listError}</p>
            <button className="text-button" type="button" onClick={() => reload(true)}>Tentar novamente</button>
          </div>
        )}
        {access === 'guest' && (
          <div className="admin-login">
            <h1 ref={loginHeading} tabIndex={-1}>Painel administrativo</h1>
            <form className="admin-form" onSubmit={login}>
              <label>E-mail<input type="email" name="email" autoComplete="username" maxLength={254} required /></label>
              <label>Senha<input type="password" name="password" autoComplete="current-password" maxLength={256} required /></label>
              <button className="action-button" type="submit" disabled={busy}>{busy ? 'Entrando…' : 'Entrar'}</button>
              {feedback && <p role="alert">{feedback.text}</p>}
            </form>
          </div>
        )}
        {access === 'admin' && (
          <>
            <div className="admin-title"><h1>Gerenciar catálogo</h1><a href="/">Ver vitrine pública</a></div>
            <div className="admin-grid">
              <section className="admin-editor" aria-labelledby="editor-heading">
                <h2 id="editor-heading" ref={formHeading} tabIndex={-1}>{editing === null ? 'Novo produto' : 'Editar produto'}</h2>
                <form className="admin-form" onSubmit={save}>
                  <label>Nome<input required maxLength={120} value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} /></label>
                  <label>Descrição<textarea rows={4} maxLength={2000} value={form.description} onChange={event => setForm({ ...form, description: event.target.value })} /></label>
                  <label>Preço em reais<input required inputMode="decimal" placeholder="149,90" value={form.price} onChange={event => setForm({ ...form, price: event.target.value })} /></label>
                  <label>URL HTTPS da imagem<input type="url" maxLength={2048} value={form.image} onChange={event => setForm({ ...form, image: event.target.value })} /></label>
                  <label>Estado<select value={form.status} onChange={event => setForm({ ...form, status: event.target.value as ProductStatus })}>
                    {Object.entries(productStatuses).map(([value, label]) => <option value={value} key={value}>{label}</option>)}
                  </select></label>
                  <div className="form-actions">
                    <button className="action-button" type="submit" disabled={busy}>{editing === null ? 'Cadastrar produto' : 'Salvar alterações'}</button>
                    {editing !== null && <button className="text-button" type="button" onClick={() => { resetForm(); setFeedback(null); }} disabled={busy}>Novo produto</button>}
                  </div>
                  {feedback && <p role={feedback.error ? 'alert' : 'status'}>{feedback.text}</p>}
                </form>
              </section>
              <section aria-labelledby="admin-catalog-heading">
                <h2 id="admin-catalog-heading">Produtos</h2>
                {loadingList && <p role="status">Carregando produtos…</p>}
                {listError && <p role="alert">{listError} <button className="text-button" type="button" onClick={() => reload()}>Tentar novamente</button></p>}
                {!loadingList && !listError && catalog?.data.length === 0 && <p>Nenhum produto nesta página.</p>}
                {!listError && catalog && (
                  <ul className="admin-products">
                    {catalog.data.map(product => (
                      <li key={product.id}>
                        <div><h3>{product.name}</h3><p>{formatPrice(product.price_cents)} · {productStatuses[product.status]}</p></div>
                        <div className="form-actions">
                          <button className="text-button" type="button" disabled={busy || loadingList} onClick={() => edit(product)} aria-label={'Editar ' + product.name}>Editar</button>
                          {product.status !== 'archived' && <button className="text-button" type="button" disabled={busy || loadingList} onClick={() => archive(product)} aria-label={'Arquivar ' + product.name}>Arquivar</button>}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
                {catalog && (page > 1 || catalog.pagination.total > catalog.pagination.limit) && (
                  <div className="pagination">
                    <button className="text-button" type="button" disabled={page === 1 || loadingList || busy} onClick={() => setPage(page - 1)}>Anterior</button>
                    <span>Página {page}</span>
                    <button className="text-button" type="button" disabled={page * catalog.pagination.limit >= catalog.pagination.total || loadingList || busy} onClick={() => setPage(page + 1)}>Próxima</button>
                  </div>
                )}
              </section>
            </div>
          </>
        )}
      </main>
    </>
  );
}
