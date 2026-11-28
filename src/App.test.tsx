import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import App from './App';

afterEach(cleanup);

describe('navegação pública', () => {
  it('apresenta as regiões semânticas e a marca', () => {
    render(<App />);
    expect(screen.getByRole('banner')).toHaveTextContent('Vitrine Exemplo');
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
  });

  it('liga cada item do menu à seção correspondente, na ordem prevista', () => {
    render(<App />);
    const expected = [
      ['Início', 'inicio'], ['Produtos', 'produtos'], ['Diferenciais', 'diferenciais'],
      ['Sobre', 'sobre'], ['Contato', 'contato'],
    ];
    const links = within(screen.getByRole('navigation', { name: 'Navegação principal' })).getAllByRole('link');
    expect(links.map((link) => link.textContent)).toEqual(expected.map(([label]) => label));
    expect(screen.getAllByRole('region').map((section) => section.id)).toEqual(expected.map(([, id]) => id));
    expected.forEach(([label, id], index) => {
      expect(links[index]).toHaveAttribute('href', `#${id}`);
      const section = within(document.getElementById(id)!);
      if (id !== 'contato') expect(document.getElementById(id)).toHaveTextContent('Conteúdo demonstrativo');
      expect(section.getByRole('heading', { level: id === 'inicio' ? 1 : 2 })).toBeInTheDocument();
      expect(links[index]).toHaveTextContent(label);
    });
  });
});
