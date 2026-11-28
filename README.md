# Vitrine Exemplo

Vitrine responsiva em React, TypeScript e GSAP, com catálogo servido por uma API Express e armazenado em SQLite. O painel administrativo fica em `/admin`. Os produtos, preços, fotos e o destino de contato são ilustrativos.

## Executar localmente

Use Node.js 22.20 ou mais recente. No PowerShell, use `npm.cmd` se `npm` estiver bloqueado.

```sh
npm ci
npm run db:migrate
npm run db:seed
npm run db:admin -- seu-email@example.com
npm run dev
```

O provisionamento pede uma senha de 12 a 256 caracteres, sem eco. Em automação, forneça `ADMIN_PASSWORD` por um gerenciador de segredos. O cadastro de administrador só existe pelo terminal. O comando de dados ilustrativos insere os exemplos apenas em um catálogo vazio. Para iniciar sem exemplos, pule `db:seed`.

Abra `http://127.0.0.1:5173/` para a vitrine e `http://127.0.0.1:5173/admin` para entrar no painel. O Vite encaminha `/api/v1` ao Express na porta 4311 por padrão. As alterações ficam no banco local e aparecem na vitrine no próximo carregamento. Apenas produtos publicados são públicos.

## Canais de contato

Preencha `VITE_CONTACT_EMAIL`, `VITE_CONTACT_INSTAGRAM` e `VITE_CONTACT_WHATSAPP` no `.env` com os canais públicos da loja. Use o `@usuário` ou apenas o usuário para o Instagram. Para WhatsApp, use o código do país, o DDD e o número, sem espaços nem pontuação. Cada configuração válida ativa o link correspondente. Os demais canais continuam como exemplos sem links. Reinicie o Vite em desenvolvimento ou rode `npm run build` novamente para atualizar o site compilado.

## Operar o catálogo

- **Rascunho** é o estado inicial e mantém o produto oculto.
- **Publicado** torna o produto visível no catálogo público.
- **Arquivado** oculta o produto e mantém seus dados. Para restaurá-lo, edite o produto e troque seu estado.
- O preço é informado em reais no painel e armazenado em centavos inteiros. URLs de imagens externas devem usar HTTPS. O projeto inclui imagens locais para os exemplos.

## Build e operação

```sh
npm test
npm run test:api
npm run build
npm start
```

`npm start` serve o build, o painel e a API na mesma origem. Localmente, use `http://127.0.0.1:4311/`. A configuração é lida do ambiente ou, quando disponível, de `.env`. Consulte `.env.example`. O banco padrão é `.data/vitrine.sqlite` e as migrações versionadas são aplicadas ao abrir o banco.

Em produção, configure `NODE_ENV=production`, a origem pública HTTPS em `APP_ORIGIN` e um volume persistente em `DB_PATH`. Termine HTTPS em um proxy reverso e preserve o cabeçalho `Origin` nos pedidos. Use a mesma origem para interface e API. Se houver um cliente em outra origem do mesmo site, configure `CLIENT_ORIGIN` explicitamente para CORS. O limite de login é mantido em memória, por IP e endereço de e-mail. Em uma implantação com proxy, a aplicação trata o endereço direto do proxy como IP e mantém o limite por e-mail. O fluxo foi projetado para uma instância do aplicativo com SQLite.

A API pública usa `/api/v1/products`. As rotas administrativas estão em `/api/v1/admin/products` e exigem sessão. As rotas, os formatos de dados e as regras de publicação estão no [PRD](prd.md).

## Backup e restauração

```sh
npm run db:backup -- caminho/backup.sqlite
```

Crie o diretório de destino antes do backup. O comando usa a API de backup do SQLite, verifica a cópia e recusa sobrescrever um arquivo existente. Mantenha os backups em armazenamento protegido, pois incluem dados administrativos. Para testar uma restauração, copie o backup para um caminho separado, inicie uma instância local com `DB_PATH` apontando para a cópia e confira o catálogo e o painel. Para restaurar a instância principal, pare-a e aponte `DB_PATH` para a cópia validada antes de reiniciar. Os testes de API usam um banco temporário e incluem uma restauração verificada.
