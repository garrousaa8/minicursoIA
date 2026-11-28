# PRD — Vitrine comercial e painel administrativo

## 1. Visão geral

Desenvolver uma aplicação web comercial para uma loja apresentar seus produtos aos clientes e, futuramente, gerenciá-los por meio de um painel administrativo.

A primeira etapa contempla **somente a interface visual da landing page**. O painel administrativo faz parte da visão do projeto, mas não será implementado nesta etapa.

## 2. Problema e objetivo

A loja precisa de uma presença digital que apresente seus produtos de forma clara, transmita confiança e incentive clientes a entrar em contato ou acessar um canal de compra.

**Objetivo da primeira etapa:** criar uma página de vendas responsiva, com apresentação da loja, vitrine de produtos e chamadas para ação.

## 3. Público-alvo

- **Clientes da loja:** pessoas que desejam conhecer os produtos e obter informações para comprar.
- **Equipe da loja:** pessoas que, em uma etapa futura, cadastrarão e atualizarão os produtos no painel.

O segmento da loja, o perfil detalhado dos clientes e a identidade visual ainda precisam ser definidos.

## 4. Escopo da primeira etapa

### Incluído

- Estrutura visual da landing page em HTML e CSS.
- Conteúdo e produtos de exemplo, identificados como ilustrativos.
- Layout adaptado para celular, tablet e computador.
- Navegação entre as seções da página.
- Botões e links com destinos de exemplo, até que os canais reais sejam informados.
- Cuidados básicos de acessibilidade e legibilidade.

### Fora do escopo

- Implementação do painel administrativo.
- Cadastro, edição ou exclusão de produtos.
- Banco de dados, API e autenticação.
- Carrinho, pagamento e processamento de pedidos.
- Integrações com sistemas externos ou atualização automática do catálogo.

## 5. Componentes da landing page

| Componente | Finalidade |
|---|---|
| Cabeçalho | Exibir nome ou marca da loja e links para as seções. |
| Seção principal | Apresentar a proposta da loja e uma chamada para ação. |
| Vitrine de produtos | Exibir cartões com imagem, nome, descrição curta e preço ilustrativo. |
| Diferenciais | Comunicar benefícios relevantes da loja, com conteúdo de exemplo. |
| Sobre a loja | Apresentar brevemente a marca e sua proposta. |
| Chamada para contato | Direcionar o visitante ao canal de atendimento ou compra, quando definido. |
| Rodapé | Reunir informações institucionais e links disponíveis. |

## 6. Requisitos funcionais

1. O visitante deve conseguir visualizar a apresentação da loja e os produtos sem fazer login.
2. O menu deve levar às respectivas seções da página.
3. Cada cartão de produto deve apresentar informações visíveis e organizadas.
4. As chamadas para ação devem indicar claramente a próxima ação esperada.
5. A página deve funcionar em diferentes tamanhos de tela.
6. Elementos interativos devem ser acessíveis por teclado e apresentar foco visível.

**Observação:** como esta fase é visual, os produtos e destinos dos botões poderão ser demonstrativos. Eles não devem sugerir que existe uma compra ou integração funcional quando ela ainda não existir.

## 7. Requisitos de qualidade

- Utilizar HTML semântico e textos alternativos em imagens relevantes.
- Garantir contraste e tamanho de texto adequados.
- Evitar que o conteúdo principal seja cortado ou exija rolagem horizontal em telas pequenas.
- Manter o código organizado para facilitar a futura integração com dados reais.
- Evitar dependências desnecessárias nesta primeira fase.

## 8. Estrutura de arquivos sugerida

A estrutura pode evoluir conforme o projeto crescer:

```text
/
├── index.html          # Landing page
├── style.css           # Estilos e responsividade
├── assets/
│   └── images/         # Imagens da loja e dos produtos
├── AGENTS.md           # Orientações para colaboradores
└── README.md           # Instruções de execução e visão do projeto
```

Um arquivo JavaScript poderá ser acrescentado caso a interface aprovada exija alguma interação que não seja atendida por HTML e CSS.

## 9. Evolução futura: painel administrativo

Em uma etapa posterior, o painel poderá permitir:

- Acesso autenticado para a equipe da loja.
- Cadastro, edição e remoção de produtos.
- Gerenciamento de nome, descrição, preço, imagens e disponibilidade.
- Publicação das alterações na vitrine.

Esses itens dependem de definição técnica e de requisitos próprios antes da implementação.

## 10. Critérios de aceite da primeira etapa

A etapa será considerada concluída quando:

- A landing page apresentar todos os componentes definidos para a primeira versão.
- A vitrine exibir produtos de exemplo de maneira consistente.
- A navegação e os links configurados funcionarem conforme seus destinos.
- A página for utilizável em telas pequenas e grandes.
- A navegação por teclado e os textos alternativos forem verificados.
- Conteúdos, preços e links demonstrativos estiverem claramente identificados.
- Nenhum painel administrativo ou fluxo de compra for apresentado como funcional.

## 11. Planejamento de execução

1. **Definição:** confirmar segmento, identidade visual, conteúdo e principal chamada para ação.
2. **Estrutura:** organizar as seções e preparar os arquivos da landing page.
3. **Interface:** implementar o layout, os cartões de produtos e os estados visuais.
4. **Responsividade e acessibilidade:** adaptar a página e verificar a navegação.
5. **Revisão:** testar em diferentes tamanhos de tela e ajustar o conteúdo demonstrativo.

## 12. Pontos a definir

- Qual é o segmento e o nome da loja?
- Quais produtos devem aparecer inicialmente?
- Qual é a identidade visual desejada?
- A principal ação será contato, acesso a uma loja externa ou outra opção?
- A loja já possui imagens, descrições e preços aprovados?

## 13. Arquitetura client-server planejada

A landing page e o futuro painel administrativo serão clientes da mesma API HTTP. O servidor Node.js concentrará as regras de negócio, a autenticação e o acesso ao banco SQLite; os clientes nunca acessarão o arquivo do banco diretamente. Esta seção descreve uma etapa posterior: a primeira entrega continua limitada à interface visual.

Tecnologias propostas: Node.js em uma versão LTS suportada, Express para as rotas HTTP e SQLite para persistência. A biblioteca de acesso ao SQLite e a estratégia de migrações serão escolhidas na implementação. A API retornará JSON e usará o prefixo `/api/v1`.

```text
Navegador: landing page e painel
              │ HTTPS / JSON
              ▼
        API Node.js / Express
              │
              ▼
        Banco de dados SQLite
```

## 14. Modelo de dados proposto

### Produtos

| Campo | Tipo | Regras |
|---|---|---|
| `id` | inteiro | Chave primária gerada pelo banco. |
| `name` | texto | Obrigatório, de 1 a 120 caracteres. |
| `description` | texto | Opcional, até 2.000 caracteres. |
| `price_cents` | inteiro | Obrigatório, não negativo; preço em centavos de real. |
| `image_url` | texto | Opcional; URL HTTPS de imagem hospedada externamente. |
| `status` | texto | `draft`, `published` ou `archived`; padrão `draft`. |
| `created_at`, `updated_at` | texto | Datas e horários em UTC, no formato ISO 8601. |

Apenas produtos `published` aparecem na vitrine pública. A disponibilidade será representada inicialmente pelo estado de publicação; controle de estoque fica fora do escopo até ser definido. A primeira versão armazenará URLs de imagens, sem upload de arquivos.

### Administradores e sessões

A tabela `admin_users` terá `id`, `email` único, `password_hash`, `created_at` e `updated_at`. Senhas nunca serão armazenadas em texto puro. A tabela `sessions` registrará o identificador protegido da sessão, o administrador, a expiração e a revogação. A criação inicial de administrador será feita por procedimento de provisionamento definido na implementação; não haverá cadastro público.

## 15. Contrato inicial da API

As respostas de sucesso retornam JSON, salvo exclusão ou saída sem conteúdo. Datas são UTC e preços usam centavos inteiros. Campos de saída de produtos correspondem ao modelo acima. Parâmetros e campos desconhecidos ou inválidos serão rejeitados com uma mensagem de erro clara.

| Método e rota | Acesso | Comportamento |
|---|---|---|
| `GET /api/v1/products?page=1&limit=12` | Público | Lista produtos publicados, ordenados por criação mais recente e depois por ID; `limit` entre 1 e 50. |
| `GET /api/v1/products/:id` | Público | Retorna um produto publicado ou `404`. |
| `POST /api/v1/auth/login` | Público | Recebe `email` e `password`; cria sessão administrativa. |
| `POST /api/v1/auth/logout` | Administrador | Revoga a sessão atual e retorna `204`. |
| `GET /api/v1/admin/products?page=1&limit=12` | Administrador | Lista produtos de todos os estados, com a mesma paginação. |
| `GET /api/v1/admin/products/:id` | Administrador | Retorna detalhes de um produto em qualquer estado. |
| `POST /api/v1/admin/products` | Administrador | Cria produto a partir dos campos editáveis e retorna `201`. |
| `PATCH /api/v1/admin/products/:id` | Administrador | Atualiza parcialmente campos editáveis e retorna o produto atualizado. |
| `DELETE /api/v1/admin/products/:id` | Administrador | Arquiva o produto e retorna `204`; a operação é reversível via atualização de `status`. |

As listagens usam `{ "data": [...], "pagination": { "page": 1, "limit": 12, "total": 0 } }`. Erros usam `{ "error": { "code": "VALIDATION_ERROR", "message": "Dados inválidos.", "details": [] } }`. Códigos esperados: `400` para dados inválidos, `401` para sessão ausente ou inválida, `403` para acesso não autorizado, `404` para recurso inexistente, `429` para limite de tentativas e `500` para erro inesperado. Respostas de erro não devem expor detalhes internos.

## 16. Segurança, operação e testes

- Proteger todas as rotas administrativas no servidor. Usar senhas com hash seguro, sessões com expiração e cookies `HttpOnly`, `Secure` em produção e `SameSite`, além de proteção contra CSRF nas operações autenticadas.
- Usar HTTPS em produção, limitar tentativas de login e configurar CORS apenas para origens autorizadas quando cliente e API estiverem em origens diferentes.
- Validar entradas no servidor e usar consultas parametrizadas. Limitar tamanho das requisições e registrar erros sem dados sensíveis.
- Configurar porta, origem permitida e caminho do banco por variáveis de ambiente. Não versionar credenciais, sessões ou o arquivo SQLite de produção.
- Manter o banco em armazenamento persistente, executar migrações versionadas e definir backups e teste de restauração. Avaliar outro banco se o volume de escritas concorrentes ou a implantação em múltiplas instâncias ultrapassar as capacidades adequadas ao SQLite.
- Testar validação, autenticação, autorização, CRUD, paginação e visibilidade de produtos. Usar banco isolado para testes e verificar os fluxos público e administrativo de ponta a ponta.

## 17. Estrutura e execução previstas para a API

```text
server/
├── src/
│   ├── app.js             # Configuração HTTP e middlewares
│   ├── server.js          # Inicialização do servidor
│   ├── routes/             # Rotas públicas, de autenticação e administrativas
│   ├── controllers/        # Entrada e resposta HTTP
│   ├── services/           # Regras de negócio
│   ├── repositories/       # Consultas ao SQLite
│   ├── middleware/         # Autenticação, validação e erros
│   └── db/                 # Conexão e migrações
├── tests/                  # Testes com banco isolado
├── package.json
└── .env.example            # Nomes de configuração, sem segredos
```

Os comandos de instalação, provisionamento, migração, inicialização, teste e backup estão no [README](README.md). O código da API fica em `server/` e usa as dependências instaladas na raiz do projeto.

## 18. Etapas posteriores e critérios de aceite da API

1. Confirmar requisitos de catálogo, autenticação, implantação e imagens.
2. Criar o servidor, a configuração, as migrações e o provisionamento inicial do administrador.
3. Implementar autenticação e operações administrativas de produtos.
4. Implementar leitura pública e integrar a vitrine à API.
5. Adicionar testes, instruções de operação, backup e revisão de segurança.
6. Desenvolver o painel administrativo em etapa própria.

A API estará pronta para integração quando as rotas documentadas funcionarem, produtos não publicados permanecerem ocultos ao público, operações administrativas exigirem autenticação, dados persistirem após reinicialização e os testes previstos passarem. A implementação e a integração não fazem parte da entrega visual inicial.

Em 27/11/2026, a vitrine, a API e o painel foram implementados e verificados localmente. Os exemplos foram mantidos enquanto os dados comerciais e o destino oficial de atendimento não são definidos. Para usar o painel fora dos testes, provisione um administrador seguindo o README. A configuração e a verificação da hospedagem ficam para a implantação.
