import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Catalog from './Catalog';
import { contacts } from './contacts';
import heroPhoto from './assets/vitrine-ceramica.jpg';
import studioPhoto from './assets/atelie-ceramica.jpg';

const links = [
  { id: 'inicio', label: 'Início' },
  { id: 'produtos', label: 'Produtos' },
  { id: 'diferenciais', label: 'Diferenciais' },
  { id: 'sobre', label: 'Sobre' },
  { id: 'contato', label: 'Contato' },
];

const benefits = [
  { title: 'Fáceis de combinar', description: 'Tons de areia, marfim e terracota que funcionam juntos ou com as peças que você já tem.' },
  { title: 'Texturas à vista', description: 'Acabamentos foscos e formas suaves dão destaque ao material, da mesa à prateleira.' },
  { title: 'Feitas para a rotina', description: 'Canecas, tigelas e vasos para acompanhar pequenos momentos, do primeiro café às flores do fim de semana.' },
];

export default function App() {
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const main = mainRef.current;
    if (!main || typeof window.matchMedia !== 'function') return;

    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.registerPlugin(ScrollTrigger);

      gsap.timeline({ defaults: { ease: 'power2.out', clearProps: 'transform,opacity' } })
        .from('[data-hero-photo]', { opacity: 0.12, duration: 0.85 })
        .from('[data-hero-copy]', { y: 18, opacity: 0.35, duration: 0.55, stagger: 0.09 }, '<0.1')
        .from('[data-hero-action]', { y: 12, duration: 0.45 }, '<0.25');

      gsap.fromTo('[data-hero-photo] img', { yPercent: -2.5, scale: 1.08 }, {
        yPercent: 2.5,
        scale: 1.08,
        ease: 'none',
        scrollTrigger: { trigger: '[data-hero-photo]', start: 'top top', end: 'bottom top', scrub: 0.45 },
      });

      gsap.to('.scroll-progress', {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: { start: 0, end: 'max', scrub: true },
      });

      main.querySelectorAll('[data-reveal]').forEach((section) => {
        gsap.from(section.children, {
          y: 22,
          opacity: 0.35,
          duration: 0.65,
          stagger: 0.09,
          ease: 'power2.out',
          immediateRender: false,
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: section, start: 'top 88%', once: true },
        });
      });

      if (typeof ResizeObserver === 'function') {
        const layout = new ResizeObserver(() => ScrollTrigger.refresh());
        layout.observe(main);
        return () => layout.disconnect();
      }
    }, main);

    return () => media.revert();
  }, []);

  return (
    <>
      <header className="site-header">
        <div className="container header-inner">
          <a className="brand" href="#inicio">
            <span className="brand-mark" aria-hidden="true">V</span>
            <strong>Vitrine Exemplo</strong>
          </a>
          <nav aria-label="Navegação principal">
            {links.map(({ id, label }) => (
              <a key={id} href={`#${id}`} className={id === 'contato' ? 'nav-contact' : undefined}>
                {label}
              </a>
            ))}
          </nav>
        </div>
      </header>
      <main ref={mainRef}>
        <div className="scroll-progress" aria-hidden="true" />
        <section id="inicio" className="hero" aria-labelledby="inicio-titulo">
          <figure className="hero-visual" data-hero-photo>
            <img src={heroPhoto} width="1122" height="1402" alt="Vaso e tigela de cerâmica sobre uma base de pedra, iluminados pelo sol." fetchPriority="high" />
          </figure>
          <div className="container hero-frame">
            <div className="hero-copy">
              <h1 id="inicio-titulo" data-hero-copy>Uma vitrine para <em>descobrir.</em></h1>
              <p className="intro" data-hero-copy>Cerâmicas para a mesa e para a casa. Conheça a proposta da loja neste catálogo ilustrativo. <span className="demo-label">Conteúdo demonstrativo.</span></p>
              <a className="button button-primary" href="#produtos" data-hero-action>
                Explorar a vitrine <span aria-hidden="true">↓</span>
              </a>
            </div>
          </div>
        </section>
        <Catalog />
        <section className="container benefits-section" id="diferenciais" aria-labelledby="diferenciais-titulo">
          <div className="section-heading" data-reveal>
            <h2 id="diferenciais-titulo">Diferenciais</h2>
            <p>O que orienta a seleção de peças. <span className="demo-label">Conteúdo demonstrativo.</span></p>
          </div>
          <ul className="benefits" data-reveal>
            {benefits.map(({ title, description }) => (
              <li key={title}>
                <h3>{title}</h3>
                <p>{description}</p>
              </li>
            ))}
          </ul>
        </section>
        <section className="container about-section" id="sobre" aria-labelledby="sobre-titulo" data-reveal>
          <img src={studioPhoto} width="1448" height="1086" loading="lazy" alt="Peças de cerâmica, ferramentas e um pano de linho sobre uma bancada de madeira." />
          <div className="about-copy">
            <h2 id="sobre-titulo">Sobre a loja</h2>
            <p>A Vitrine Exemplo reúne cerâmicas para a mesa e para a casa. A seleção parte de uma ideia simples: as peças que usamos todos os dias também podem dar personalidade ao ambiente.</p>
            <p>O catálogo vai das canecas e tigelas para as refeições aos vasos que encontram lugar na estante ou na mesa.</p>
            <p className="demo-label">Conteúdo demonstrativo. Foto ilustrativa.</p>
            <a className="button" href="#produtos">Conhecer os produtos <span aria-hidden="true">↑</span></a>
          </div>
        </section>
        <section className="contact-section container" id="contato" aria-labelledby="contato-titulo">
          <div className="contact-inner" data-reveal>
            <div className="contact-heading">
              <h2 id="contato-titulo">Contato</h2>
              <p>{contacts.some(({ href }) => href) ? 'Escolha um canal para falar sobre as peças e o catálogo.' : 'Os canais oficiais de atendimento serão divulgados aqui.'}</p>
              {contacts.some(({ href }) => !href) && <p className="demo-label">Conteúdo demonstrativo nos canais marcados como exemplo.</p>}
            </div>
            <ul className="contact-channels" id="canal-exemplo">
              {contacts.map(({ name, value, href }) => (
                <li key={name}>
                  {href ? (
                    <a className="contact-channel" href={href}>
                      <span><strong>{name}</strong><span className="contact-value">{value}</span></span>
                      <span aria-hidden="true">↗</span>
                    </a>
                  ) : (
                    <div className="contact-channel">
                      <span><strong>{name}</strong><span className="contact-value">{value}</span></span>
                      <span className="contact-example">Exemplo</span>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <footer className="container footer-inner">
        <div><span className="footer-brand">Vitrine Exemplo</span><p>Catálogo e preços ilustrativos.</p></div>
        <nav aria-label="Links institucionais">
          <a href="#sobre">Sobre a loja</a>
          <a href="#contato">Contato</a>
          <a href="#inicio">Voltar ao início <span aria-hidden="true">↑</span></a>
        </nav>
      </footer>
    </>
  );
}
