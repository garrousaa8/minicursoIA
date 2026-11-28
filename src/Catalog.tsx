import { useEffect, useState } from 'react';
import { api, formatPrice, type ProductPage } from './api';
import vaso from './assets/vaso.jpg';
import tigela from './assets/tigela.jpg';
import caneca from './assets/caneca.jpg';

const illustrations = new Map([
  ['Vaso Areia', { src: vaso, alt: 'Vaso de cerâmica marfim com corpo arredondado e gargalo estreito' }],
  ['Tigela Barro', { src: tigela, alt: 'Tigela baixa de terracota sobre uma superfície de pedra clara' }],
  ['Caneca Alba', { src: caneca, alt: 'Caneca de cerâmica clara com uma alça arredondada' }],
]);

export default function Catalog() {
  const [page, setPage] = useState(1);
  const [catalog, setCatalog] = useState<ProductPage | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const request = new AbortController();
    setStatus('loading');
    api<ProductPage>('/products?page=' + page, { signal: request.signal })
      .then(result => {
        if (request.signal.aborted) return;
        setCatalog(result);
        setStatus('ready');
      })
      .catch(() => {
        if (!request.signal.aborted) setStatus('error');
      });
    return () => request.abort();
  }, [page, retry]);

  return (
    <section className="container catalog" id="produtos" aria-labelledby="produtos-titulo">
      <div className="section-heading" data-reveal>
        <h2 id="produtos-titulo">Produtos</h2>
        <p>Conteúdo demonstrativo. Produtos e preços ilustrativos em reais.</p>
      </div>
      {status === 'loading' && <p role="status">Carregando a vitrine…</p>}
      {status === 'error' && (
        <div className="inline-feedback">
          <p role="status">Não foi possível carregar os produtos.</p>
          <button className="text-button" type="button" onClick={() => setRetry(value => value + 1)}>Tentar novamente</button>
        </div>
      )}
      {status === 'ready' && catalog?.data.length === 0 && <p role="status">Nenhum produto publicado no momento.</p>}
      {status === 'ready' && catalog && catalog.data.length > 0 && (
        <ul className="product-grid">
          {catalog.data.map(product => {
            const artwork = product.image_url
              ? { src: product.image_url, alt: product.name }
              : illustrations.get(product.name);
            return (
              <li key={product.id}>
                <article className="product-card">
                  <div className="product-image">
                    {artwork
                      ? <img src={artwork.src} alt={artwork.alt} loading="lazy" referrerPolicy="no-referrer" />
                      : <span>Imagem indisponível</span>}
                  </div>
                  <div className="product-title"><h3>{product.name}</h3><span>{formatPrice(product.price_cents)}</span></div>
                  {product.description && <p>{product.description}</p>}
                </article>
              </li>
            );
          })}
        </ul>
      )}
      {catalog && (page > 1 || catalog.pagination.total > catalog.pagination.limit) && (
        <div className="pagination" aria-label="Páginas do catálogo">
          <button type="button" className="text-button" disabled={page === 1 || status === 'loading'} onClick={() => setPage(page - 1)}>Anterior</button>
          <span aria-live="polite">Página {page}</span>
          <button type="button" className="text-button" disabled={page * catalog.pagination.limit >= catalog.pagination.total || status === 'loading'} onClick={() => setPage(page + 1)}>Próxima</button>
        </div>
      )}
    </section>
  );
}
