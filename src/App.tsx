const links = [
  { id: 'inicio', label: 'Início' },
  { id: 'produtos', label: 'Produtos' },
  { id: 'diferenciais', label: 'Diferenciais' },
  { id: 'sobre', label: 'Sobre' },
  { id: 'contato', label: 'Contato' },
];

const sections = [
  { id: 'produtos', number: '01 / VITRINE', title: 'Produtos', text: 'Os produtos serão adicionados em breve.' },
  { id: 'diferenciais', number: '02 / DIFERENCIAIS', title: 'Diferenciais', text: 'Os diferenciais serão adicionados em breve.' },
  { id: 'sobre', number: '03 / A LOJA', title: 'Sobre a loja', text: 'As informações sobre a loja serão adicionadas em breve.' },
  { id: 'contato', number: '04 / CONTATO', title: 'Contato', text: 'O canal de contato será definido em breve.' },
];

export default function App() {
  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <div className="brand"><strong>Vitrine Exemplo</strong><span>Nome demonstrativo</span></div>
          <nav aria-label="Navegação principal">
            {links.map(({ id, label }) => <a key={id} href={`#${id}`}>{label}</a>)}
          </nav>
        </div>
      </header>
      <main>
        <section id="inicio" className="hero" aria-labelledby="inicio-titulo">
          <div className="container">
            <p className="eyebrow">Uma vitrine para descobrir</p>
            <h1 id="inicio-titulo">Apresentação da loja</h1>
            <p className="intro">Conteúdo demonstrativo. A apresentação da loja será adicionada em breve.</p>
          </div>
        </section>
        {sections.map(({ id, number, title, text }) => (
          <section id={id} key={id} aria-labelledby={`${id}-titulo`}>
            <div className="container section-inner">
              <p className="section-number">{number}</p>
              <div><h2 id={`${id}-titulo`}>{title}</h2><p>Conteúdo demonstrativo. {text}</p></div>
            </div>
          </section>
        ))}
      </main>
      <footer><div className="container">Vitrine Exemplo <span>· Página demonstrativa</span></div></footer>
    </>
  );
}
