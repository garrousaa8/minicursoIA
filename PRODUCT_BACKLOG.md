# Product Backlog — Vitrine comercial

**Objetivo da primeira entrega:** disponibilizar uma landing page responsiva que apresente a loja e produtos ilustrativos, com navegação e chamadas para ação claras.

A ordem abaixo é uma proposta, pois o PRD não atribui prioridades individuais. **P1** identifica os elementos centrais para apresentar a loja e os produtos; **P2**, os demais componentes exigidos para concluir a primeira entrega. Todos são necessários para o aceite da etapa. As dependências indicam a sequência de implementação, que pode diferir da prioridade.

Cada item representa uma solicitação de funcionalidade, e não uma lista de tarefas de implementação. Para usar a TLC Spec Lean, selecione um item por vez e forneça seu objetivo, critérios, dependências e o PRD como contexto. Os critérios abaixo são pontos de partida: decisões pendentes e critérios verificáveis serão refinados no fluxo da skill antes da implementação. A seleção de um item não aprova automaticamente seu plano.

## Primeira entrega: interface visual

### PB-01 — Estrutura da página e navegação

**Objetivo:** Permitir que o visitante acesse a página e navegue entre suas seções sem fazer login.

**Critérios de aceitação:**

- A página possui estrutura em HTML semântico e regiões para os componentes previstos no PRD.
- O cabeçalho exibe um nome ou marca ilustrativa e links para as seções correspondentes.
- Cada link do menu leva à seção indicada.
- Os links podem ser acessados por teclado e apresentam foco visível.
- A apresentação da loja e a vitrine são acessíveis sem autenticação.

**Prioridade:** P1  
**Dependências:** Nenhuma.

### PB-02 — Apresentação principal da loja

**Objetivo:** Apresentar a proposta da loja e indicar ao visitante uma próxima ação.

**Critérios de aceitação:**

- A seção principal contém uma apresentação breve da loja e uma chamada para ação.
- A chamada descreve claramente a ação esperada e funciona conforme seu destino configurado.
- Conteúdo e destino de exemplo são identificados como demonstrativos, sem sugerir uma integração ou compra funcional.
- O texto é legível e a chamada pode ser acessada por teclado, com foco visível.

**Prioridade:** P1  
**Dependências:** PB-01.

### PB-03 — Vitrine de produtos ilustrativos

**Objetivo:** Permitir que o visitante conheça exemplos de produtos de forma clara e consistente.

**Critérios de aceitação:**

- A vitrine apresenta cartões com imagem, nome, descrição curta e preço para cada produto de exemplo.
- Produtos e preços são identificados como ilustrativos.
- As informações são legíveis e organizadas de maneira consistente.
- Imagens relevantes possuem texto alternativo adequado.
- Os cartões não apresentam um fluxo de compra como funcional.

**Prioridade:** P1  
**Dependências:** PB-01.

### PB-04 — Diferenciais e apresentação da loja

**Objetivo:** Comunicar os benefícios e a proposta da loja para ajudar o visitante a conhecê-la.

**Critérios de aceitação:**

- A página apresenta uma seção de diferenciais e outra sobre a loja.
- O conteúdo de exemplo está identificado como ilustrativo.
- As seções utilizam marcação semântica e texto legível.
- Os links correspondentes do menu chegam às respectivas seções.

**Prioridade:** P2  
**Dependências:** PB-01.

### PB-05 — Chamada para contato ou canal de compra

**Objetivo:** Mostrar ao visitante qual será o próximo passo para entrar em contato ou acessar o canal de compra.

**Critérios de aceitação:**

- A seção contém uma chamada que descreve claramente a próxima ação.
- O link ou botão funciona conforme o destino configurado e é acessível por teclado, com foco visível.
- Enquanto o canal real não estiver definido, o destino é identificado como exemplo.
- A interface não sugere que existe atendimento, compra ou integração funcional quando não houver.

**Prioridade:** P2  
**Dependências:** PB-01.

### PB-06 — Rodapé institucional

**Objetivo:** Reunir as informações institucionais e os links disponíveis ao final da página.

**Critérios de aceitação:**

- O rodapé apresenta informações institucionais e links disponíveis.
- Informações e destinos demonstrativos estão identificados.
- Os links configurados funcionam conforme seus destinos e podem ser usados por teclado, com foco visível.
- O conteúdo utiliza marcação semântica e é legível.

**Prioridade:** P2  
**Dependências:** PB-01.

### PB-07 — Responsividade e revisão de acessibilidade

**Objetivo:** Garantir que a página completa seja utilizável em celular, tablet e computador.

**Critérios de aceitação:**

- As seções e os cartões se adaptam a telas pequenas e grandes sem cortar o conteúdo principal nem exigir rolagem horizontal da página em telas pequenas.
- Textos e controles mantêm tamanho e contraste adequados.
- Todos os elementos interativos podem ser alcançados e usados por teclado, com foco visível.
- As imagens relevantes possuem textos alternativos verificados.
- A navegação, os destinos configurados e a identificação do conteúdo demonstrativo são revisados na página completa.

**Prioridade:** P1  
**Dependências:** PB-02, PB-03, PB-04, PB-05 e PB-06. Embora seja P1 para o aceite, a revisão completa ocorre após a implementação dos componentes.

## Etapas futuras

O PRD descreve uma API com catálogo, autenticação e operações administrativas, seguida da integração da vitrine e de um painel administrativo. Essas etapas **não fazem parte da entrega visual inicial** e exigem confirmação de requisitos antes de serem detalhadas em itens de implementação. Carrinho, pagamento e processamento de pedidos também estão fora do escopo inicial.

## Premissas e decisões pendentes

- Serão usados nome, identidade, conteúdo, produtos, preços e destinos ilustrativos enquanto os dados reais não forem definidos.
- Permanecem pendentes o segmento e nome da loja, a identidade visual, os produtos iniciais, a chamada principal e os materiais aprovados.
- A primeira entrega usa HTML e CSS, evitando dependências desnecessárias. JavaScript só será considerado se a interface aprovada exigir uma interação que HTML e CSS não atendam.
- A TLC Spec Lean está disponível para especificar cada item individualmente; suas instruções e requisitos vigentes devem ser consultados ao iniciar o trabalho.
