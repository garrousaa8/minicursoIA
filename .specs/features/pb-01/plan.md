# PB-01 — Estrutura da página e navegação

**Approved**: 2026-11-26 - user: "aprovo, implemente"
**Settled mid-build:** user: "faça em react e typescript"
**Review:** sent at 9b561ac
**Fix pass:** done - sem alterações; a execução de navegador permanece bloqueada neste ambiente e as lacunas de teste da revisão permanecem abertas.

## Problem

A loja ainda não possui uma página pela qual visitantes possam conhecer sua apresentação e navegar até as áreas previstas. O PRD informa que a loja precisa de presença digital para apresentar produtos e incentivar o contato ou acesso a um canal de compra; não apresenta dados quantitativos sobre o problema.

Ao concluir este item, qualquer visitante poderá acessar uma estrutura de página demonstrativa e navegar pelo teclado ou por ponteiro até suas seções, sem login.

## Shape

A estrutura reutiliza as seções e os limites da primeira entrega descritos em `prd.md` e `PRODUCT_BACKLOG.md`, sem duplicar os conteúdos reservados aos próximos itens. React e TypeScript renderizam links e destinos HTML, verificáveis por testes e no navegador (AD-002).

1. O visitante abre `index.html` (exists), que carrega `src/main.tsx` (new) e renderiza `src/App.tsx` (new), com cabeçalho, navegação e regiões semânticas.
2. O visitante ativa um link renderizado por `src/App.tsx` (new); o navegador segue seu fragmento até a seção correspondente.
3. `style.css` (exists) fornece apresentação adaptável e foco visível aos links da página.

```mermaid
flowchart LR
    A[Visitante] -->|1. abre| B[src/App.tsx]
    B -->|2. link por fragmento| C[Seção em src/App.tsx]
    D[style.css] -->|3. apresentação e foco| B
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domínio | Nenhum comportamento existente é alterado; ainda não há implementação. |
| dados armazenados | Nada a migrar. |
| leitores | Visitantes acessam a interface React compilada (AD-002). |

Data: none - a página não lê nem grava dados persistidos.

## Surface

None - nothing consumed outside; a interface não adiciona API.

## Landing

| One-way door | Literal shape | Alternative rejected |
| --- | --- | --- |
| Endereços das seções | Fragmentos `#inicio`, `#produtos`, `#diferenciais`, `#sobre` e `#contato` nos links e IDs correspondentes. | URLs de páginas separadas: o PRD pede navegação entre seções de uma landing page. |

| Ferramentas da interface | React, React DOM, TypeScript e Vite, configurados em `package.json`. | HTML estático: substituído por solicitação expressa do usuário. |

- Nothing else in this change is hard to reverse

## Criteria

### S1: Acessar a página e navegar pelas seções (P1)

O visitante abre a página pública e alcança cada seção prevista pelo menu.

**Acceptance Criteria**

1. WHEN uma pessoa abre `index.html` THEN a página SHALL exibir a marca ilustrativa “Vitrine Exemplo” e as regiões semânticas de cabeçalho, navegação, conteúdo principal e rodapé, sem exigir autenticação.
2. The página SHALL conter regiões identificáveis para apresentação principal, produtos, diferenciais, sobre a loja e contato, nessa ordem, além do rodapé.
3. WHILE o conteúdo definitivo dessas regiões ainda não tiver sido implementado THEN a página SHALL apresentar em cada uma um título e um aviso de conteúdo demonstrativo.
4. The menu SHALL apresentar os links “Início”, “Produtos”, “Diferenciais”, “Sobre” e “Contato”, nessa ordem, apontando respectivamente para `#inicio`, `#produtos`, `#diferenciais`, `#sobre` e `#contato`.
5. WHEN uma pessoa ativa qualquer link do menu THEN o navegador SHALL levar à seção identificada pelo fragmento correspondente, inclusive para apresentação e produtos, sem solicitar login.
6. WHEN uma pessoa navega pelo menu com Tab e ativa um link com Enter THEN o foco SHALL ser visível no link e o navegador SHALL chegar à seção correspondente.
7. WHILE a página é exibida com largura de 320 px, 768 px ou 1440 px THEN todos os links do menu e títulos das seções SHALL permanecer visíveis e utilizáveis sem rolagem horizontal da página.
8. The página SHALL identificar “Vitrine Exemplo” como nome demonstrativo, sem apresentar contato, compra ou integração como funcionais.

## Out of scope

| Excluded | Why |
| --- | --- |
| Apresentação completa e chamada principal | PB-02. |
| Cartões e dados de produtos | PB-03. |
| Conteúdo de diferenciais e sobre | PB-04. |
| Chamada e destino de contato | PB-05. |
| Informações e links institucionais completos | PB-06. |
| Revisão da página completa | PB-07; o PB-01 ainda verifica sua própria navegação. |
| API, banco de dados, autenticação, painel e compra | Fora da primeira entrega segundo o PRD. |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Seções futuras | Títulos e avisos de conteúdo demonstrativo, com links no menu. | Usuário respondeu “sim” à recomendação. | y |
| Larguras de verificação | 320 px, 768 px e 1440 px. | Usuário respondeu “sim” à recomendação. | y |
| Marca provisória | “Vitrine Exemplo”. | Usuário respondeu “sim” à recomendação. | y |

**Open questions:** none - all resolved or logged above.

## Sources

- `PRODUCT_BACKLOG.md` — PB-01, prioridade, critérios e dependências.
- `prd.md` — primeira entrega, componentes e exclusões.
- `.specs/features/pb-01/request.md` — pedido do usuário.





