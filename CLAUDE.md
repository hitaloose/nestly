# CLAUDE.md — Nestly

> **Nestly** — app de controle financeiro do casal (código e pacotes: `nestly`)

## Como trabalhar neste projeto (leia primeiro)

1. **Não tome decisões sozinho.** Qualquer escolha que não esteja escrita aqui (biblioteca nova, padrão novo, mudança de schema, mudança de regra de negócio, nome de algo público) deve ser **perguntada antes** de implementar. Na dúvida, pergunte.
2. **TDD obrigatório.** Ciclo vermelho → verde → refatorar. Nenhum código de produção sem um teste que falhou antes.
3. **Passos pequenos.** Uma feature / um caso de uso por vez. Commits pequenos e com mensagem clara.
4. Ao terminar uma tarefa, rode testes, lint e type-check antes de dizer que está pronto.
5. Mantenha este arquivo atualizado quando uma decisão nova for tomada com o Hitalo.

### Fluxo de git

- **Até a primeira release, todo trabalho é feito direto na `main`**: sem branches de feature e sem PR. Commits pequenos, cada um com testes, lint e type-check passando.
- Remote `origin` = `git@hitaloose.github.com:hitaloose/nestly.git` (alias do `~/.ssh/config` com a chave da conta hitaloose; o host `github.com` puro entra com outra conta). **Faça push da `main` depois de cada commit.**

## O que é o app

App web (PWA, mobile first) de controle financeiro para 2 pessoas (Hitalo e esposa), rodando no homelab, acessado **só pela VPN** — por isso **não há autenticação** por enquanto.

- As compras dos cartões e contas (Nubank e Mercado Pago, todas no CPF da esposa) chegam pela **Pluggy** (conector gratuito **Meu Pluggy**, 1 conta, Open Finance).
- A Pluggy atualiza os dados **1x por dia**; o app sincroniza por **cron diário** e por um **botão manual**.
- Cada compra nova é **classificada automaticamente** em uma categoria (regras aprendidas primeiro, depois Claude Haiku).
- Orçamento por categoria, despesas recorrentes (fixas e estimadas), previsão dos próximos meses (faturas + parcelas + recorrentes).
- Relatório diário no **Telegram** depois do sync do cron (ver "Relatório diário no Telegram").

### Telas (design de referência)

Design: https://claude.ai/artifact/9dWELHcsFJLLaEXYZbvw4J

Ícone do app: opção **D3 · Casa de moedas empilhadas** (telhado branco sobre três moedas, a de cima em `#F3D9BF`, fundo primary), escolhida em https://claude.ai/artifact/GV1GizN7YSSmtXtBFHki8P. Fonte em `apps/web/public/icon.svg`; os PNGs (192, 512, maskable 512 e apple-touch 180) foram renderizados a partir dele com o Chrome headless — se o ícone mudar, gere de novo a partir do SVG.

| Tela | Rota (web) | Feature principal |
|---|---|---|
| Hoje | `/` | summary |
| Despesas › Compras | `/transactions` | transactions |
| Despesas › Contas do mês | `/transactions/bills` | recurring (lançamentos do mês) |
| Orçamento | `/budget` | budget |
| Lançamentos de uma categoria | `/budget/categories/:categoryId`, `/budget/uncategorized` | budget |
| Próximos meses | `/forecast` | forecast |
| Ajustes | `/settings` | settings, sync, daily-report |
| Recorrentes (+ modal nova, + modal reajuste) | `/settings/recurring` | recurring |
| Categorias | `/settings/categories` | categories |

Navegação inferior: Hoje · Despesas · Orçamento · Próximos · Ajustes.

## Stack

| Camada | Escolha |
|---|---|
| Linguagem | TypeScript (strict) em todo o projeto |
| Monorepo | pnpm workspaces |
| Back-end | Node + **NestJS** |
| ORM | **TypeORM** |
| Banco | **PostgreSQL** |
| Front-end | **React + Vite**, PWA |
| Dados no front | **TanStack Query** |
| Rotas no front | **React Router** |
| Estilo | **Tailwind v4** (plugin `@tailwindcss/vite`), com os tokens do design em `@theme` no arquivo `apps/web/src/shared/styles/theme.css` (sem `tailwind.config`) |
| Fontes | **`@fontsource-variable/inter`** e **`@fontsource-variable/space-grotesk`** (self-hosted, funcionam offline na PWA) |
| Classificação | **Claude Agent SDK (TypeScript)**, modelo Haiku, usando o login do Claude já existente no homelab (sem chave de API) |
| Agendamento | `@nestjs/schedule` (cron diário; horário configurável na tela de Ajustes) |
| Testes | **Jest** na API e em `packages/shared`, **Vitest** na web, Testing Library no front, **Testcontainers** (Postgres) nos testes de integração |
| Lint e formatação | **ESLint + Prettier** |
| Migrações | Geradas pelo TypeORM a partir das entidades (`migration:generate`) e **revisadas à mão** antes do commit |
| Deploy | **Docker Compose** no homelab |
| Versões | Node **22.24.0** e pnpm **10.34.5** fixados em `.tool-versions` (asdf) |
| Integração bancária | SDK oficial **`pluggy-sdk`**, isolado em `features/sync/infrastructure` |
| Datas e fuso | **`date-fns` + `@date-fns/tz`** |
| Validação de entrada (API) | **`class-validator` + `class-transformer`** com `ValidationPipe` |
| Servir a web | **`@nestjs/serve-static`**; todas as rotas da API sob o prefixo **`/api`** |
| PWA | **`vite-plugin-pwa`** (manifest + service worker) |
| Idioma | **Código em inglês** (variáveis, funções, classes, tabelas, colunas, rotas da API **e rotas do front**). **Interface em português (pt-BR)** |

## Estrutura do monorepo

```
nestly/
├─ apps/
│  ├─ api/            # NestJS
│  └─ web/            # React + Vite (PWA)
├─ packages/
│  └─ shared/         # tipos e contratos compartilhados (DTOs de resposta, enums, YearMonth, formatação de dinheiro)
├─ Dockerfile            # imagem de produção (API + build da web)
├─ docker-compose.yml    # só o Postgres de desenvolvimento
├─ deploy/homelab/       # compose.yml, service.env e .env.example do serviço no homelab
├─ scripts/deploy-homelab.sh
├─ pnpm-workspace.yaml
└─ CLAUDE.md
```

## Arquitetura do back-end (apps/api)

**Organização por feature, com camadas dentro de cada feature.** Cada feature é um módulo Nest.

```
apps/api/src/
├─ features/
│  ├─ transactions/        # compras vindas da Pluggy
│  ├─ categories/
│  ├─ classification/      # regras aprendidas + Claude Haiku
│  ├─ budget/
│  ├─ recurring/           # recorrentes, versões de valor, lançamentos mensais
│  ├─ card-bills/          # faturas de cartão, ciclos e planos de parcelas
│  ├─ forecast/            # próximos meses
│  ├─ sync/                # integração Pluggy + cron
│  ├─ summary/             # resumo do dia (tela Hoje)
│  ├─ daily-report/        # relatório diário no Telegram
│  └─ settings/
├─ shared/
│  ├─ domain/              # Money, CalendarDate, erros de domínio (YearMonth vem de packages/shared)
│  └─ infrastructure/      # config, conexão TypeORM, clock
└─ main.ts
```

Dentro de cada feature:

```
features/recurring/
├─ domain/                 # entidades e regras puras (sem Nest, sem TypeORM)
│  ├─ recurring-expense.ts
│  ├─ recurring-value-version.ts
│  └─ monthly-entry.ts
├─ application/            # casos de uso + portas (interfaces)
│  ├─ create-recurring-expense.use-case.ts
│  ├─ adjust-recurring-value.use-case.ts
│  ├─ settle-monthly-entry.use-case.ts
│  └─ ports/
│     └─ recurring-expense.repository.ts   # interface
├─ infrastructure/         # implementações das portas
│  ├─ typeorm/
│  │  ├─ recurring-expense.orm-entity.ts
│  │  ├─ recurring-expense.mapper.ts
│  │  └─ typeorm-recurring-expense.repository.ts
├─ presentation/           # HTTP
│  ├─ recurring.controller.ts
│  └─ dto/
└─ recurring.module.ts
```

### Regra de dependência

`presentation → application → domain` e `infrastructure → application/domain`.

- **domain** não importa nada de Nest, TypeORM, HTTP ou SDKs. É TypeScript puro e 100% testável em unidade.
- **application** depende só do domain e de **interfaces** (portas). Nunca de implementações. **Exceção permitida:** os casos de uso podem usar `@Injectable()` e `@Inject(TOKEN)` do `@nestjs/common`.
- Portas e seus tokens (`Symbol`) ficam junto da interface. A porta `Clock` (e o token `CLOCK`) fica em `shared/domain/clock.ts`; o `SystemClock` em `shared/infrastructure/clock`; os fakes de teste (`FakeClock`, repositórios in-memory) em pastas `testing/`, fora do build.
- **Erros de domínio → HTTP** (filtro global): subclasses de `NotFoundError` → 404, de `ConflictError` → 409, qualquer outro `DomainError` → 422. Corpo: `{ error: <nome da classe>, message }`.
- `GET /api/health` roda `SELECT 1` no banco e responde `{ status: 'ok' }` (usado no healthcheck do Docker).
- **infrastructure** implementa as portas (TypeORM, Pluggy, Claude Agent SDK, Telegram).
- **presentation** só traduz HTTP ↔ caso de uso. Controller não tem regra de negócio.
- Entidade do TypeORM (`*.orm-entity.ts`) **não é** a entidade de domínio. Converta com um mapper.
- Portas são injetadas por token no módulo Nest (`{ provide: RECURRING_EXPENSE_REPOSITORY, useClass: TypeormRecurringExpenseRepository }`).
- Uma feature não acessa o repositório de outra: usa o caso de uso / porta pública exportada pelo módulo dela.

## Arquitetura do front-end (apps/web)

Também **por feature**:

```
apps/web/src/
├─ features/
│  ├─ summary/
│  │  ├─ api/          # funções que chamam a API (fetch tipado)
│  │  ├─ hooks/        # hooks do TanStack Query (useTodaySummary...)
│  │  ├─ components/   # componentes da feature
│  │  └─ pages/        # página ligada à rota
│  ├─ transactions/
│  ├─ budget/
│  ├─ forecast/
│  ├─ recurring/
│  ├─ categories/
│  └─ settings/
├─ shared/
│  ├─ ui/              # componentes visuais reutilizáveis (Card, Chip, ProgressBar, BottomSheet, BottomNav...)
│  ├─ lib/             # formatação de dinheiro/data, cliente http
│  └─ styles/
├─ app/                # router, providers (QueryClient), layout
└─ main.tsx
```

- Página = composição. Lógica de dados fica em hooks; formatação em `shared/lib`; componentes de UI não fazem fetch.
- Modais "de baixo pra cima" usam um único componente `BottomSheet` em `shared/ui`. Com a prop `header`, o título e o header ficam fixos e só o corpo da folha rola.
- **Layout mobile first:** o app é uma coluna de celular (`max-w-md`, centralizada em telas largas) com a altura da tela (`h-dvh`). **Cabeçalho e navegação inferior ficam sempre visíveis; só o corpo rola.** O BottomSheet é a única coisa que cobre os dois.
- Toda página usa o componente **`Page`** de `shared/ui`: `<Page title="Categorias" backTo={{ to: '/settings', label: 'Ajustes' }}>…corpo…</Page>`. Ele desenha o cabeçalho fixo (voltar + título) e o `<main>` com rolagem. Telas de primeiro nível (as da navegação inferior) não têm `backTo`.
- Textos da interface em pt-BR; valores formatados com `Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })`.

### Tokens do design (Tailwind `@theme`)

Classes geradas: `bg-ground`, `bg-surface`, `border-border`, `text-ink`, `text-muted`, `bg-primary`, `bg-primary-soft`, `bg-primary-muted`, `text-warning`, `text-danger`, `bg-danger-soft`, `text-success`, `bg-success-soft`, `font-sans` (Inter), `font-display` (Space Grotesk), `rounded-card`, `rounded-chip`, `rounded-sheet`.

| Token | Valor |
|---|---|
| ground (fundo) | `#F5F6F3` |
| surface (cards) | `#FFFFFF` |
| border | `#E3E6E0` |
| divider | `#EEF0EC` |
| ink (texto) | `#17211C` |
| muted (texto secundário) | `#5E6863` |
| primary | `#0F5E54` |
| primary-soft | `#E2EFEC` |
| primary-muted (recorrentes fixas em Próximos meses) | `#7FB3A9` |
| warning (perto do limite) | `#D9772B` |
| danger (estourou / revisar) | `#9A3412` |
| danger-soft | `#FBEADF` |
| success | `#1B6B47` / soft `#E1F1E8` |
| Fonte do texto | Inter |
| Fonte de títulos e números | Space Grotesk (números com `tabular-nums`) |
| Raio | cards 16px, chips 17px, sheets 24px no topo |

Alvos de toque com no mínimo 44px.

**Campos de digitar sempre com texto de 16px** (regra única em `theme.css`, fora de qualquer `@layer`): com menos que isso o Safari do iPhone dá zoom na tela ao focar o campo. Não use classe de tamanho de texto em `input`, `select` ou `textarea`, nem bloqueie o zoom no `viewport`.

## Regras de domínio

### Dinheiro
- **Sempre inteiro em centavos** (`R$ 22,50` = `2250`). Nunca `float` para dinheiro.
- Value object `Money` em `shared/domain` (soma, subtração, comparação, formatação delegada).
- No Postgres: `integer`/`bigint` em colunas `*_cents`.

### Datas e meses
- Fuso: `America/Sao_Paulo`.
- Mês de referência como value object `YearMonth` (`"2026-12"`), com **uma única implementação em `packages/shared`** (TS puro), usada pelo domínio da API e pela web.
- Use um `Clock` injetado (porta) para "hoje"; nunca `new Date()` direto em domínio ou caso de uso, para os testes serem determinísticos.

### Compras (transactions)
- Origem: Pluggy. A chave de idempotência é o **id da transação na Pluggy** — sincronizar duas vezes nunca duplica.
- Campos: valor, data, descrição/estabelecimento, conta/cartão (Nubank ou Mercado Pago), parcela (n de N, quando houver), categoria, status da classificação (`unclassified`, `auto`, `needs_review`, `manual`).
- Compra nova entra **`unclassified`, sem categoria**; a classificação (fase 3) processa as que estiverem assim. Um sync que traz fatos novos (valor, data, descrição, status da Pluggy, parcela) **nunca** mexe na categoria nem no status de classificação.
- **O que entra:** compras no cartão (valor positivo), débitos da conta (Pix, boleto, débito, gravados positivos) e **estornos** do cartão (gravados negativos, abatem o gasto). **Fica de fora:** crédito na conta, pagamento de fatura (`operationType` `PAGAMENTO_FATURA` ou categoria "Credit card payment"), transferência para conta do mesmo titular (documento do recebedor = `taxNumber` da conta) e o **débito da conta que pagou uma fatura de cartão**: mesmo valor de um pagamento listado em `bill.payments` de qualquer cartão sincronizado, até **2 dias** de diferença, cada pagamento explicando um débito só (`BillPaymentMatcher` em `features/sync/domain`). Com as contas reais, o pagamento da fatura pela conta vem sem nenhuma marca (Nubank: "Pagamento de fatura", operação `OUTROS`, categoria "Transfers"; Mercado Pago: Pix para o CNPJ do Mercado Pago), por isso o casamento com os pagamentos da fatura. Como o débito de um banco pode pagar o cartão de outro, o sync **busca todos os Items antes de importar**. Regras puras em `features/sync/domain/importable-amount.ts` e `bill-payment-matcher.ts`. Se o débito já tinha sido gravado (a fatura ainda não listava o pagamento), o sync o marca como **ignorado** (`IgnoreBillPaymentsUseCase`), sem apagar.
- **Data da compra:** `date` da Pluggy convertida para `America/Sao_Paulo` (`occurred_on`, tipo `date`). Compra no exterior usa `amountInAccountCurrency`.
- **Nome exibido:** `merchant.name` quando houver, senão `description` (os dois são gravados).
- Parcela "1 de 1" é compra à vista; parcela inconsistente é ignorada em vez de falhar o sync.
- **Ignorar compra:** coluna `transaction.spending` (`counted` | `ignored_by_user` | `counted_by_user` | `ignored_as_bill_payment`). A compra ignorada **continua na lista** de Compras e Hoje (cinza e riscada), mas sai de **todo total**: total do mês e dos dias, gasto do dia em Hoje, Orçamento, Próximos meses (sai da fatura como as compras que pagaram uma conta) e candidatas de "Pago com uma compra". O sync só ignora pagamento de fatura e nunca desfaz uma escolha do usuário. API: `POST /api/transactions/:id/ignore` e `/unignore` → 204; `TransactionResponse.ignored`. Tela: botão "Ignorar nos gastos" / "Voltar a contar" na folha da compra.
- Compra que a Pluggy manda de volta com outro id é reconhecida pela impressão digital e mantém o que o app sabia dela (ver "Faturas de cartão e parcelas").
- **Detalhes do banco:** `transaction.bank_details` (`jsonb`, nula; tipo `BankDetails` em `transactions/domain`), só para exibir: hora da compra, final do cartão, loja (razão social, CNPJ, MCC), forma (`pix` | `boleto` | `transfer` | `debit_card`), quem recebeu e valor em moeda estrangeira. Fazem parte dos fatos do sync, mas ficam fora da impressão digital, da chave da loja e da classificação. Compra que o sync não relê (mais de 90 dias) fica com `details: null`.
  - Regras em `sync/infrastructure/pluggy/pluggy-transaction-details.ts`. A hora vem de `creditCardMetadata.transactionDateTime` (cartão) ou de `date` (conta); **meia-noite em São Paulo = hora desconhecida**. Na parcela, a hora é a da compra original ("Compra feita em"). **CPF é mascarado antes de gravar** (`***.456.789-**`); CNPJ fica inteiro. `descriptionRaw` e `paymentData.reason` não trazem nada novo nas contas reais.
  - Tela: tocar numa compra (também nas de revisão) abre a `TransactionSheet` com os detalhes; "Trocar" leva às categorias na mesma folha. O ramo vem do MCC, traduzido em `transactions/lib/merchant-category.ts` ("Código 1234" quando falta tradução).
- API: `GET /api/transactions?month=YYYY-MM` (mês **obrigatório**) → `TransactionListResponse`. Tela: mês na URL (`?month=`), chips por banco (filtro no cliente), grupos por dia.

### Categorias
- Seed inicial (idempotente) na primeira execução: Mercado, Restaurantes, Transporte, Moradia, Contas da casa, Saúde, Lazer, Compras, Assinaturas, Educação, Outros. Editáveis depois em Ajustes › Categorias.
- Os nomes do seed valem sobre os do design (o design mostra Alimentação, Casa e Pets só como exemplo).
- **Categoria nunca é excluída, só arquivada.** Arquivada some das opções de classificação e de novas recorrentes, mas continua nas compras, lançamentos e orçamentos que já a usam.
- Cada categoria tem uma **cor** (escolhida no seletor de cor do formulário de criação). O avatar mostra a **inicial do nome** sobre essa cor; a letra não é guardada no banco, é derivada do nome.
- Cores padrão do seed (texto branco por cima, contraste ≥ 4,5:1; o Hitalo pode trocar depois em produção): Mercado `#2A5F96`, Restaurantes `#A4541A`, Transporte `#5B4B98`, Moradia `#0F5E54`, Contas da casa `#4D6B1F`, Saúde `#B23A48`, Lazer `#B8417A`, Compras `#7A5F17`, Assinaturas `#1F6F8B`, Educação `#6B4E2E`, Outros `#5E6863`.
- O seletor de cor oferece **só essas 11 cores** (`CATEGORY_COLORS` em `packages/shared`); a API valida apenas o formato `#RRGGBB`.
- O avatar usa a **inicial branca sobre a cor cheia** (não o fundo suave do design).
- Seed: `SeedDefaultCategoriesUseCase` roda no `OnApplicationBootstrap` e **só insere se não houver nenhuma categoria** (renomear ou arquivar um padrão nunca o recria).
- Nome: obrigatório, aparado, **até 40 caracteres**, **único ignorando maiúsculas e acentos**, inclusive contra arquivadas (coluna `normalized_name` com unique). Lista em **ordem alfabética pt-BR**.
- Tela: tocar numa categoria abre um **BottomSheet de edição** (nome, cor, Arquivar/Reativar). Arquivadas ficam num card **"Arquivadas"** embaixo e podem ser **reativadas**. A linha não tem subtítulo por enquanto (limite e lojas aprendidas entram nas fases 3 e 5).
- Ajustes mostra o card **Cadastros**: "Categorias N ›" (N = ativas) e "Despesas recorrentes ›".
- API: `GET /api/categories` (todas, com `archived`), `POST /api/categories` `{ name, color }`, `PATCH /api/categories/:id` `{ name?, color? }`, `POST /api/categories/:id/archive` e `/unarchive`. Resposta: `CategoryResponse` de `packages/shared`.
- Outras features usam o `ListCategoriesUseCase` exportado pelo `CategoriesModule`.

### Classificação
1. Se existe **regra aprendida** para o estabelecimento → usa a categoria da regra.
2. Senão → pede ao **Claude Haiku** (via Claude Agent SDK) escolher entre as categorias existentes, retornando categoria + confiança.
3. Confiança **abaixo de 80%** → status `needs_review` (aparece em "Revisar" na tela de Despesas).
4. Quando o usuário corrige e marca "usar sempre", cria/atualiza a regra do estabelecimento.
- A classificação fica atrás de uma porta (`TransactionClassifier`), para trocar a implementação e testar com fake.
- **Quando roda:** em segundo plano depois de cada sync com sucesso (manual ou cron, pela porta `SyncCompletedListener` do sync, implementada em `classification/infrastructure/sync`) e pelo botão **"Classificar agora"** em Ajustes › Conexões. Uma trava impede duas execuções juntas (`ClassificationAlreadyRunningError` → 409). Só processa compras `unclassified`.
- **Chave da loja** (`merchant_key`, função `toMerchantKey` em `shared/domain`): nome exibido sem diferença de maiúsculas e acentos, espaços repetidos colapsados e pontuação/espaços aparados nas pontas; **os números ficam**, menos o contador de parcela no fim do nome (`"Airbnb * Hmrpx9m3e2 2/6"` → `airbnb * hmrpx9m3e2`), que o Nubank põe em toda parcela. Tabela `merchant_rule` (`merchant_key` único → `category_id`).
- Regra que aponta para categoria **arquivada é ignorada** (a compra vai para o Haiku); volta a valer se a categoria for reativada. Compra classificada por regra fica `auto`.
- **Haiku:** lotes de até **20** compras por chamada (`CLASSIFICATION_BATCH_SIZE`). Lote que falha fica `unclassified` para a próxima execução. Devolve categoria + até 2 alternativas + confiança (0–1), por saída estruturada (JSON schema). Modelo `claude-haiku-5-5`, sem ferramentas, sem carregar settings/CLAUDE.md, com o login do Claude da máquina. Sugestão com categoria fora das ativas é descartada. Os testes nunca chamam o Claude (o `createTestApp` troca o classificador por um fake).
- **Revisão:** confiança abaixo de 0,8 → `needs_review` com o palpite em `category_id` (já conta no orçamento) e as sugestões em `suggested_category_ids` (palpite + alternativas). Na tela: chip **"Revisar · N"** (só quando N > 0), avatar "?", subtítulo "Sem certeza da categoria", chips com as sugestões + "Outra…" e "Usar sempre" **marcado**.
- **Correção manual:** tocar em qualquer compra abre os detalhes dela, e "Trocar" mostra as categorias ativas; a compra vira `manual` e "Usar sempre" vem **desmarcado**. Categoria arquivada → `InactiveCategoryError` (422).
- Criar/atualizar uma regra **reclassifica na hora** as compras da loja que estejam `unclassified`, `needs_review` ou `auto`; **nunca mexe nas `manual`**.
- A linha da categoria mostra **"N lojas aprendidas"**. Não há tela de gerenciar regras por enquanto.
- API: `POST /api/classification/run` (espera terminar, devolve `{ classified, needsReview, failed }`; `classified` não inclui as que foram para revisão), `POST /api/transactions/:id/category` `{ categoryId, rememberMerchant }` → 204 (controller na feature classification) e `GET /api/classification/learned-merchants` → `[{ categoryId, count }]`.
- **Validar em produção:** a qualidade da classificação com as lojas reais de Nubank e Mercado Pago e se o limite de 0,8 deixa poucas compras em revisão.

### Recorrentes (versionadas — lançamentos antigos nunca mudam)
- `recurring_expense`: nome, tipo (`fixed` | `estimated`), categoria, dia de vencimento, mês de início, mês de fim (opcional).
- `recurring_value_version`: recorrente, valor, `effective_from` (YearMonth). **Reajuste = nova versão**, nunca editar a anterior.
- `monthly_entry`: recorrente, mês, `expected_cents` (copiado na geração), `actual_cents` (opcional), status.
- Cada mês gera seu próprio lançamento com o valor **copiado** da versão vigente naquele mês. Meses já gerados não mudam quando entra um reajuste.
- **Estimada**: o valor esperado é a média dos `actual_cents` dos últimos meses. O usuário acerta o valor real **na tela Despesas › Contas do mês**, e isso altera **só o lançamento daquele mês**.
- A média usa os **últimos 6 meses** com valor real: até os 6 lançamentos acertados mais recentes **de meses anteriores** ao mês, arredondada ao centavo (meio para cima). Sem nenhum acertado → usa o **valor médio inicial**, gravado como a primeira `recurring_value_version`.
- **Cadastro:** nome obrigatório, aparado, até **40** caracteres, sem unicidade. Dia de vencimento 1–31; em mês mais curto vale o último dia (31 → 28/02). Categoria precisa estar **ativa** ao criar/editar (`GetActiveCategoryUseCase` exportado pelo `CategoriesModule`; arquivada → `InactiveCategoryError`, 422). **Excluir** (`DeleteRecurringExpenseUseCase`) só vale para cadastro errado: recorrente **sem nenhum lançamento acertado**, mesmo já encerrada; os lançamentos em aberto somem junto. Se já teve conta paga → `RecurringExpenseHasSettledEntriesError` (409) e só dá para encerrar (ou desfazer o pagamento antes); o botão "Excluir recorrente" nem aparece.
- **Editar cadastro:** só nome, categoria, dia de vencimento e cartão (valem para todos os lançamentos, lidos do cadastro). Tipo, início e valor não mudam.
- **Reajuste** (só fixas): `effective_from` precisa ser **depois do mês atual**, depois da última versão e até o mês de fim.
- **Encerrar:** `end_month` = mês atual (último mês com lançamento). Encerrar uma recorrente que ainda não começou → 422.
- **Geração preguiçosa:** ao pedir as contas de um mês **até o mês atual**, o app cria os `monthly_entry` que faltam (idempotente: unique `(recurring_expense_id, month)` + insert com `ON CONFLICT DO NOTHING`). **Meses futuros não são gravados**: a API devolve a projeção (`projected: true`, `id: null`) e a tela fica só leitura.
- **Status** `open` | `settled`. **Fixa:** "Marcar como pago" → `actual_cents = expected_cents` (sem trocar valor; valor só muda por reajuste). **Estimada:** "Acertar" com o valor real; dá para trocar o valor depois. As duas podem ser desfeitas (voltam a `open`).
- Tela: "Para acertar" = lançamentos `open` do mês; "Já definidas" = `settled`. **Bolinha laranja** na aba "Contas do mês" quando o mês tem `open`. A lista de Recorrentes mostra o valor vigente (fixa) ou a média do mês atual (estimada) e os últimos 3 acertados.
- **Compra que pagou a conta (resolve a duplicidade da fase 4):** a compra do banco que pagou um lançamento (ex.: o Pix do aluguel) é **vinculada** a ele (`monthly_entry.paid_by_transaction_id`, único, FK para `transaction` com `RESTRICT`; relação 1:1). A compra vinculada **sai do gasto do Orçamento**, que conta pelo lançamento, mas **continua** na lista e no total de Compras, com o subtítulo **"Paga: Aluguel"**.
  - **Candidatas:** compras com valor positivo, não ignoradas e ainda não vinculadas, dentro de um **filtro de período e valor** (limites inclusivos; valor `null` = sem limite), ordenadas pela distância do valor esperado e depois pelos dias até o vencimento, cortadas em **30** (`PAYMENT_CANDIDATE_LIMIT`). O filtro abre com o mês do lançamento **± 1 mês** e o valor esperado **± 30%** (`defaultPaymentCandidateFilter` em `packages/shared`, com o mesmo `AMOUNT_TOLERANCE_PERCENTAGE` do vínculo automático); o usuário pode mudar para **qualquer período e valor**, e a escolha não é salva. Regras puras em `recurring/domain` (`payment-filter.ts`, `payment-purchase.ts`, `select-payment-candidates.ts`, `pay-entry-with-purchase.ts`).
  - **Vincular** acerta o lançamento se estiver `open`: a fixa sem cartão fica com o valor esperado; a estimada (e qualquer uma com cartão) grava o valor da compra como valor real (dá para trocar depois). Uma conta já definida pode vincular, trocar ou remover a compra; **remover o vínculo** mantém a conta `settled`; **Desfazer** (reopen) também remove o vínculo.
  - Erros: `PaymentPurchaseNotFoundError` (404), `PurchaseAlreadyPaysAnotherBillError` (409), `PaymentPurchaseNotEligibleError` (422: valor ≤ 0; a data não importa), `InvalidPaymentFilterError` (422: período ou valores invertidos).
  - O recurring lê as compras pela porta `PaymentPurchaseReader`, implementada em `recurring/infrastructure/transactions` com os casos de uso exportados pelo `TransactionsModule` (`ListMonthTransactionsUseCase`, `ListPeriodTransactionsUseCase`, `ListTransactionsByIdsUseCase`). O vínculo mora no recurring porque transactions não pode importar recurring (ciclo); por isso Compras lê os nomes por `GET /api/bill-payments`.
  - Tela: "Pago com uma compra…" no card da conta aberta; na folha da conta definida, "Paga com" com "Trocar compra" e "Remover vínculo", ou "Vincular compra". A folha das candidatas tem o header fixo (X para fechar sem alterar e o resumo do filtro, "01/11 a 31/01" e "R$ 84,00 a R$ 156,00"); "Mudar" abre os campos, que só valem em "Buscar", e "Voltar ao padrão" refaz a busca inicial.
- **Recorrente no cartão (assinaturas):** a recorrente pode ter um cartão (`recurring_expense.card_account_id`) e a loja que cobra (`charge_merchant_name`, comparada pelo `toMerchantKey`). A loja vem de uma **compra anterior escolhida no cadastro** ou, sem ela, do **primeiro vínculo manual** com uma compra daquele cartão. Vincular à mão uma compra de outra loja no mesmo cartão atualiza a loja; trocar de cartão mantém a loja; tirar o cartão a apaga.
  - **Vínculo automático** (`LinkCardChargesUseCase`, regra pura `match-card-charges.ts`): mesmo cartão, mesma loja (`isSameMerchant`: chave igual ou uma sendo o começo da outra), valor positivo, sem parcela, não ignorada, ainda sem vínculo, até **30%** do valor esperado e até **10 dias** da data de cobrança (`CHARGE_WINDOW_DAYS`). Mais de um par: valor mais próximo, depois data mais próxima; cada compra paga uma conta só. Olha o mês atual e os 3 anteriores.
  - **Quando roda:** no fim de cada sync (porta `CardChargeLinker` do sync; falha só gera log), ao criar/editar uma recorrente com cartão e quando um vínculo manual ensina a loja.
  - **Valor:** com cartão, o lançamento fica com o **valor cobrado**, mesmo na fixa; o esperado dos próximos meses só muda por reajuste. Conta marcada como paga à mão, sem compra, também recebe o vínculo e passa ao valor cobrado.
  - **A escolha do usuário vence:** remover o vínculo ou desfazer uma conta vinculada grava `monthly_entry.auto_link_blocked`, e aquele lançamento só é vinculado à mão. Desfazer uma conta sem compra não bloqueia.
  - **Aguardando no cartão** (`awaitingCharge`, regra `is-awaiting-charge.ts`): conta aberta esperando a cobrança, até 10 dias depois da data; sem loja conhecida, só até a data. Fica em grupo próprio, sem bolinha e fora do `openCount`; depois vai para "Para acertar" ("não caiu no Nubank em 05/12").
  - Erros: `RecurringCardNotFoundError` (404) e `ChargePurchaseNotOnCardError` (422).
  - API: `GET /api/cards` → `CardResponse[]` (transactions), `GET /api/recurring/card-charges?cardAccountId=` → a compra mais recente de cada loja do cartão. `POST`/`PATCH /api/recurring` aceitam `cardAccountId?` (`null` tira o cartão) e `chargeTransactionId?`; `RecurringExpenseResponse.card` e `MonthlyEntryResponse.card`/`awaitingCharge`.
  - **Validar em produção:** se o nome da loja se mantém estável entre os meses e se 30% e 10 dias bastam para as assinaturas reais (inclusive as em dólar).
- API: `GET /api/recurring`, `POST /api/recurring` `{ name, kind, categoryId, dueDay, startMonth, endMonth?, amountCents }` → `{ id }`, `PATCH /api/recurring/:id` `{ name?, categoryId?, dueDay? }`, `POST /api/recurring/:id/value-versions` `{ amountCents, effectiveFrom }`, `POST /api/recurring/:id/end`, `DELETE /api/recurring/:id` → 204, `GET /api/monthly-entries?month=YYYY-MM` → `MonthlyEntryListResponse`, `POST /api/monthly-entries/:id/settle` `{ actualCents? }` (obrigatório na estimada, proibido na fixa) e `POST /api/monthly-entries/:id/reopen`. Vínculo da compra: `GET /api/monthly-entries/:id/payment-candidates?from=YYYY-MM-DD&to=YYYY-MM-DD&minCents=&maxCents=` (datas obrigatórias) → `PaymentCandidateResponse[]`, `PUT /api/monthly-entries/:id/payment` `{ transactionId }` → 204, `DELETE /api/monthly-entries/:id/payment` → 204, `GET /api/bill-payments?month=YYYY-MM` → `[{ transactionId, monthlyEntryId, name }]` (compras daquele mês); `MonthlyEntryResponse.payment` traz a compra vinculada ou `null`. Contratos em `packages/shared/src/recurring.ts`.
- Web: `MonthSwitcher` e `ExpensesNav` (as duas abas de Despesas) ficam em `shared/ui`, `useSelectedMonth` e `parseMoneyInput`/`formatMoneyInput` (campo de dinheiro "1.950,00" ↔ centavos) em `shared/lib`.

### Faturas de cartão e parcelas (modelo aprovado)

Como a Pluggy entrega os dados:
- Compra recente vem `PENDING` e **sem `billId`**; depois que a fatura vence vem `POSTED` **com `billId`**.
- A fatura (`/bills`) traz `dueDate`, `totalAmount`, `minimumPaymentAmount`, `financeCharges` e `payments`.
- Cada parcela é uma transação própria (`creditCardMetadata.installmentNumber` / `totalInstallments`). Em alguns bancos as parcelas futuras só aparecem mês a mês; **Nubank e Mercado Pago mandam todas de uma vez**, com data futura (pendentes), e o Nubank põe "n/N" na descrição. A 1ª parcela pode ter 1 centavo a mais e o `billForecastDate` das parcelas futuras é irregular (pode pular um mês). Toda parcela traz `creditCardMetadata.purchaseDate`, igual em todas as parcelas da compra (gravado em `transaction.installment_purchased_on`).
- Não existe id que agrupe as parcelas de uma mesma compra.
- Uma transação que some por 1–3 dias volta com **outro id**.
- Encargos (juros, IOF) também aparecem como transações: **nunca** criar lançamentos a partir de `financeCharges`.

Modelo:
- `card_bill`: cartão, mês de referência, vencimento, `total_cents`, status (`open` | `closed` | `paid`), id da Pluggy quando existir. A fatura aberta é criada pelo app e confirmada quando a Pluggy entrega a fatura.
- Compra **sem `billId`** entra na fatura aberta pela data da compra e pelo dia de fechamento do cartão; quando o `billId` chega, é religada à fatura real.
- `installment_plan`: agrupa as parcelas de uma compra (estabelecimento + total de parcelas + valor) e **projeta as parcelas futuras** para Próximos meses. Quando a parcela real chega, ela substitui a projeção daquele mês.
- Deduplicação: primeiro pelo id da Pluggy; se não achar, por impressão digital (cartão, data, valor, descrição, nº da parcela).
- Dia de fechamento e vencimento do cartão: usar o que a Pluggy fornecer; se não fornecer, cadastro manual em Ajustes.

Como ficou (fase 7, só back-end + API; a tela é a fase 8):
- Feature **`features/card-bills`**. Transactions não sabe de faturas: card-bills lê compras e contas pelas portas `CardPurchaseReader` e `CardAccountReader`, implementadas em `card-bills/infrastructure/transactions` com casos de uso exportados pelo `TransactionsModule` (`ListTransactionsByIdsUseCase`, `ListTransactionsByPluggyIdsUseCase`, `ListAccountsByIdsUseCase`, `ListAccountsByPluggyIdsUseCase`).
- **Mês da fatura = mês do vencimento** (fatura de janeiro fecha em dezembro e vence em janeiro).
- **Ciclo do cartão** (`card_billing_cycle`): dia de fechamento, dia de vencimento e meses entre os dois (0 ou 1), tirados de `creditData.balanceCloseDate`/`balanceDueDate` da conta (datas lidas como dia de calendário, sem converter para São Paulo). Dia que não existe no mês cai no último dia. Ciclo impossível (vencimento antes do fechamento ou mais de 1 mês depois) é ignorado e vale o último ciclo salvo. **Nubank e Mercado Pago não mandam `balanceCloseDate`** (vem `null`): sem ciclo na conta, vale o da **fatura confirmada mais recente** (`billClosingDate` + `dueDate` de `/bills`); sem nenhuma das duas, fica o ciclo salvo.
- **Fatura de cada compra do cartão** (`billMonthOfPurchase`): `billId` de uma fatura conhecida → `billForecastDate` (`YYYY-MM`, Open Finance) → data da compra × ciclo. **Compra no dia do fechamento já vai para a próxima fatura.** Sem nenhum dos três, a compra fica sem fatura. Débito em conta nunca entra em fatura.
- **Parcelas em meses seguidos** (`alignInstallmentMonths`): na compra feita **no dia do fechamento**, o `billForecastDate` das parcelas futuras vem errado (jan, jan, fev, abr: duas parcelas numa fatura e nenhuma na outra). Por isso o mês da parcela ainda sem fatura fechada é contado, um por mês, a partir da última parcela já lançada (`billId` conhecido) ou, sem nenhuma, da primeira que veio no sync. Parcela já lançada nunca se move; sem a data da compra, vale o mês que o banco mandou. Limite conhecido: parcela antecipada no banco fica no mês original até vir com `billId`.
- `card_bill`: unique `(account_id, month)` e `pluggy_bill_id`; `closing_date`/`due_date` nulos quando o ciclo é desconhecido; `total_cents`/`paid_cents` só depois que a Pluggy entrega a fatura. Fatura aberta segue o ciclo novo; confirmada fica com as datas do banco (`closingDate` nulo da Pluggy mantém o do ciclo).
- **Status derivado, não gravado:** `paid` se confirmada e pagamentos ≥ total; `closed` se confirmada ou se o fechamento já chegou (Clock); senão `open`.
- `card_bill_transaction`: uma fatura por compra (`transaction_id` PK); o sync religa a compra quando a fatura muda.
- **Total:** confirmada = `totalAmount` da Pluggy; aberta = compras (estornos abatem) + parcelas projetadas do mês. `financeCharges` nunca soma.
- **Plano de parcelas** (`installment_plan` + `installment_plan_transaction`): chave = conta + total de parcelas + **data da compra** (`purchased_on`) + valor da parcela (diferença menor, em centavos, que o número de parcelas: a sobra da divisão) + loja, em que um `merchant_key` pode ser o **começo do outro** (o Mercado Pago corta o nome de um jeito em cada parcela: `mercadolivre*merc`, `mercadolivre*mercadoli`), quando o banco manda a data; sem a data, `merchant_key` igual + valor da parcela + **mês da 1ª parcela** (mês da fatura da parcela n − (n − 1)), o que separa duas compras iguais de meses diferentes. Dois índices únicos parciais seguem essas duas chaves. Projeta toda parcela do plano sem transação real (antes e depois das vistas). A parcela que muda de fatura sai do plano antigo; plano sem nenhuma parcela real não projeta nada.
- **Compra que volta com outro id:** a importação procura a compra gravada com a mesma impressão digital (conta, data, valor, descrição, nº da parcela) que **não veio neste sync**, troca o `pluggy_transaction_id` e mantém categoria, classificação e vínculo com conta paga (regra pura `matchReappearedTransactions` em transactions).
- **Sync:** busca `/bills` (paginado) só das contas de cartão; o `BankDataImporter` do sync importa as compras e depois chama o `RecordCardBillingUseCase` (exportado pelo `CardBillsModule`). Idempotente: dois syncs iguais não duplicam fatura nem plano.
- **Leitura do mês** (`GetMonthCardBillsUseCase`, exportado para a fase 8): para cada cartão, a fatura gravada ou, **do mês atual em diante**, uma fatura projetada só com as parcelas (`projected: true`, `id: null`, datas pelo ciclo). Fatura confirmada lista só as parcelas reais; aberta lista reais + projetadas. Ordem: banco e nome da conta (pt-BR).
- API: `GET /api/card-bills?month=YYYY-MM` (mês obrigatório) → `CardBillListResponse` (`packages/shared/src/card-bills.ts`).
- **Validar em produção** (o Hitalo vai testar com a conta real): se Nubank e Mercado Pago retornam `/bills` pelo Meu Pluggy; se `creditData` traz fechamento e vencimento e `billForecastDate` vem nas compras pendentes; se a compra feita no dia do fechamento cai mesmo na fatura seguinte; se a troca de id por impressão digital acha as compras que voltam. Se algo não bater, avise e pergunte antes de mudar o modelo. O cadastro manual de fechamento/vencimento em Ajustes só entra se nem a conta nem as faturas trouxerem as datas.

### Orçamento
- Limite mensal por categoria. Gasto = compras (menos as vinculadas a um lançamento) + lançamentos de recorrentes da categoria no mês. Lançamento `open` conta pelo valor esperado (`amountToCount`).
- **Limite versionado por mês** (tabela `category_budget_limit`, PK composta `(category_id, effective_from)`, `amount_cents` nulo = sem limite). Mudar o limite grava a versão do **mês atual**; mudar de novo no mesmo mês **substitui** essa versão (upsert). Meses passados nunca mudam. O limite vigente num mês é a última versão com `effective_from ≤ mês`.
- Limite só para categoria **ativa** (`InactiveCategoryError`, 422); valor inteiro ≥ 0 ou `null`.
- Estados (`budgetStatusOf`): **perto do limite a partir de 80%** (`NEAR_LIMIT_PERCENTAGE`, exatamente 100% ainda é perto), estourou acima de 100%. Limite 0 com gasto > 0 = estourou; gasto ≤ 0 (só estornos) = normal.
- Resumo: **Planejado** = soma dos limites; **Gasto = tudo do mês** (inclusive categorias sem limite e compras sem categoria); **Livre** = Planejado − Gasto (negativo em danger).
- Grupos: **"Com limite"** (toda categoria ativa com limite, mesmo sem gasto) e **"Sem limite"** (só as que tiveram gasto, mostrando só o valor), ordenados pelo gasto (maior primeiro; empate pelo nome pt-BR). Arquivada só aparece no mês em que teve gasto, com o limite vigente dela se houver. Compras sem categoria viram a linha **"Sem categoria"**.
- Tela `/budget`: mês na URL com o `MonthSwitcher`; mês futuro mostra limites vigentes + projeção dos recorrentes, sem compras. A lista das contas do mês **não** entra no Orçamento (fica em Despesas › Contas do mês). O link **"Editar limites ›"** leva a Ajustes › Categorias.
- O limite é editado no campo **"Limite mensal"** da folha de edição da categoria (vazio = sem limite; escondido em arquivadas; "Vale a partir deste mês."). A linha da categoria mostra "Limite R$ X · N lojas aprendidas" ou "Sem limite · …".
- **Lançamentos de uma categoria:** tocar numa linha do Orçamento abre a página dela, com as contas do mês e as compras que formam o total. A soma é sempre a da linha do Orçamento, porque as duas leem o `MonthSpendingCollector.findSources` (sem compras ignoradas nem as que pagaram uma conta). Tocar numa conta leva a Contas do mês. API: `GET /api/budget/categories/:categoryId?month=` e `GET /api/budget/uncategorized?month=` → `CategorySpendingResponse` (`GetCategorySpendingUseCase`).
- As mutações que mexem no gasto (acertar/reabrir/vincular lançamento, categorizar compra, sync, classificação, categorias) invalidam a query `['budget']`.
- Back-end: `features/budget` (domínio puro `budget-status`, `category-limit`, `sum-spending-by-category`, `month-budget`; casos de uso `SetCategoryLimitUseCase`, `ListCurrentLimitsUseCase`, `GetMonthBudgetUseCase` com o `MonthSpendingCollector`). O `BudgetModule` importa Categories, Transactions e Recurring (que exporta `ListMonthlyEntriesUseCase` e `ListBillPaymentsUseCase`).
- API: `GET /api/budget?month=YYYY-MM` → `MonthBudgetResponse`, `GET /api/budget/limits` → limites vigentes no mês atual `[{ categoryId, amountCents }]`, `PUT /api/budget/limits/:categoryId` `{ amountCents: number | null }` → 204. Contratos em `packages/shared/src/budget.ts`.
- **Validar em produção:** se a lista de candidatas acha com facilidade o Pix do aluguel e os boletos das contas da casa.

### Próximos meses (forecast)
- Para cada mês futuro: faturas dos cartões (com parcelas já contratadas) + recorrentes fixas (versão vigente) + estimadas (média).
- **12 meses a partir do próximo** (`FORECAST_MONTH_COUNT`); o mês atual fica com o Orçamento. Mês atual pelo `Clock` em São Paulo.
- **Cartões** = a fatura de cada cartão no mês (`GetMonthCardBillsUseCase`: gravada ou projetada só com parcelas) **menos as compras dela que pagaram um lançamento** (`ListBillPaymentsUseCase`): a recorrente paga no cartão conta só pelo lançamento, como no Orçamento. As compras **ignoradas** também saem. A linha de cada fatura mostra o **total cheio**, igual ao do banco, e os descontos aparecem em linhas próprias (`cards.paidByRecurring` e `cards.ignored`, com valor e quantidade); `cards.totalCents`, o Previsto, a barra e o mês fechado usam o valor já descontado. Compra ignorada e vinculada conta só como ignorada. Por isso a `MonthCardBill` expõe `purchases` (`transactionId` + valor).
- **Fatura já paga entra normalmente:** a previsão mostra quanto o mês custa, não quanto falta pagar.
- **Fixas e estimadas** = o `amountToCount` de cada lançamento do mês (`ListMonthlyEntriesUseCase`: projeção nos meses futuros), agrupados por tipo, nomes pela data de vencimento.
- **Planejado** = o Planejado do Orçamento daquele mês (`GetMonthBudgetUseCase`); `null` quando nenhuma categoria tem limite.
- Back-end: `features/forecast` (domínio puro `forecast-months`, `card-charge`, `recurring-charges`, `month-forecast`, com tipos de entrada próprios em `forecast-sources`; `GetForecastUseCase` + `MonthForecastSourcesCollector`). Portas `ForecastCardBillReader`, `ForecastRecurringReader`, `BillPaymentReader` e `PlannedBudgetReader`, implementadas em `forecast/infrastructure/{card-bills,recurring,budget}` com os casos de uso exportados por `CardBillsModule`, `RecurringModule` e `BudgetModule`.
- API: `GET /api/forecast` → `ForecastResponse` (`packages/shared/src/forecast.ts`).
- Tela `/forecast` (sem `MonthSwitcher`): **sanfona**, o 1º mês vem aberto; tocar em outro abre esse e fecha o anterior; tocar no aberto fecha.
  - Os 12 meses ficam num **único card**, com divisórias, e uma **legenda** em cima (só as partes que algum mês tem). Cada mês, aberto ou fechado, tem uma **barra empilhada** (cartões `primary`, fixas `primary-muted`, estimadas `warning`) com comprimento **proporcional ao mês mais caro** (`scaledCompositionOf`), para comparar os meses de relance; o `aria-label` descreve a composição do próprio mês.
  - Mês aberto: nome do mês ("Janeiro 2027"), "Orçamento planejado R$ X" (some sem limites), "Previsto", a barra e **blocos com subtotal** (cabeçalho em caixa alta com a cor): **Cartões** = `cards.totalCents` (já descontado), com as linhas "Fatura Nubank" (com o nome do cartão quando o banco tem mais de um) e "Fecha 03/01 · vence 10/01" / "Vence 10/01" / "Datas ainda desconhecidas", os descontos recuados em cinza "Já contadas nas recorrentes" e "Compras ignoradas" ("12 compras no cartão", "− R$ 986,97"; somem sem desconto), e as parcelas **recolhidas** em "28 parcelas · R$ 3.368,60 ›" (tocar expande no lugar; nome sem o "1/6" que o banco repete, `withoutInstallmentCounter`). **Fixas** e **Estimadas**: recolhidas do mesmo jeito (`FoldedList`), com "N contas" (estimadas com ", pela média" e "≈") e até 3 nomes + "e mais N"; tocar abre a lista de cada conta com o valor na frente (estimadas com "≈", a média). Por isso o grupo da API traz `charges: [{ name, amountCents }]` (o `amountToCount` do lançamento), em vez de só os nomes. Bloco vazio some; mês sem nada: "Nada previsto para este mês.".
  - Mês fechado: total em reais inteiros, a barra e a linha "Cartões 1.641 · fixas 1.950 · estimadas 325" ("Parcelas …" quando todas as faturas são só projeção; parte zerada some; "Nada previsto").
  - As mutações de recorrentes (inclusive acertar e vincular compra), o sync e as de categorias (limite, arquivar) invalidam a query `['forecast']`.
- Web: `formatWholeReais`/`formatWholeNumber` em `shared/lib/money.ts` e `formatLongMonthLabel` em `shared/lib/dates.ts`.
- **Validar em produção:** se o total da fatura aberta do próximo mês bate com o app do banco e se as recorrentes pagas no cartão (vinculadas) deixam de contar duas vezes.

### Sync
- Cron diário + endpoint para sincronização manual.
- O horário do cron é **configurável pelo usuário na tela de Ajustes** (salvo no banco, não em variável de ambiente), com padrão **07:00**. O agendamento é recriado quando o horário muda. O campo fica em **Ajustes › Conexões · Meu Pluggy** ("Buscar dados todo dia às"), com a próxima busca mostrada embaixo.
- Registra a última sincronização por conexão (para a tela de Ajustes).
- **Cada sync com sucesso** (cron ou manual) grava um `sync_run` (início, fim, `updated`) com as compras que criou em `sync_run_transaction` (o `ImportTransactionsUseCase` devolve os ids criados). Conexões e `sync_run` ficam no **`SyncHistoryModule`** (`features/sync/sync-history.module.ts`), separado do `SyncModule` para quem o sync avisa (o daily-report) poder ler sem importar o `SyncModule` de volta. Exporta `ListConnectionsUseCase` e `GetLastSyncRunUseCase`.
- O cron avisa a porta `ScheduledSyncListener` (`onScheduledSyncSucceeded` / `onScheduledSyncFailed`; o sync manual não avisa; `SyncAlreadyRunningError` não conta como falha). O job usa `waitForCompletion`.
- Credenciais da Pluggy só em variáveis de ambiente. No Meu Pluggy cada banco é **um Item**: `PLUGGY_ITEM_IDS` lista `<item id>:<nome do banco>` separados por vírgula (ex.: `a665…:Mercado Pago,01d4…:Nubank`). O nome configurado vale para a conexão e as contas; sem nome, vale o `item.connector.name`, que nos Items do Meu Pluggy é sempre **"MeuPluggy"** (confirmado com as contas reais).
- Sem webhooks (acesso só pela VPN): todo sync, inclusive o primeiro, lê os **últimos 90 dias** (`fetchAllTransactions` com `dateFrom`, API por cursor `/v2`) e faz upsert pelo id da Pluggy.
- `POST /api/sync` **espera terminar** e devolve `{ created, updated, syncedAt }`; um sync em andamento (cron ou manual) faz o outro responder **409** (`SyncAlreadyRunningError`). Falha no cron é só logada.
- `GET /api/sync/connections` (status `active` | `needs_action` | `outdated`, último sync, vencimento do consentimento) e `GET`/`PUT /api/sync/schedule` `{ time: "HH:mm" }`.
- **Validar em produção:** se as datas convertidas para São Paulo batem com o app do banco. Se não bater, avise e pergunte antes de mudar.

### Resumo diário (tela Hoje)
- Um caso de uso gera o resumo do dia (`GetTodaySummaryUseCase` em `features/summary`, sem tabela própria): compras de **hoje e de ontem** (a Pluggy atualiza 1x por dia, então hoje costuma estar vazio), o mês × orçamento e as categorias perto do limite.
- O resumo serve a tela Hoje; o relatório do Telegram lê o mês e os limites por ele (`SummaryModule` exporta o `GetTodaySummaryUseCase`).
- **Gasto do dia = igual a Compras:** todas as compras do dia (data em São Paulo), estornos abatendo e compras que pagaram uma conta incluídas.
- **Mês = os mesmos números do Orçamento** (`GetMonthBudgetUseCase`, exportado pelo `BudgetModule`): Gasto, Planejado e Livre. Dias restantes = dias **depois** de hoje até o fim do mês (`CalendarDate.daysLeftInMonth`).
- **Limites do mês:** **todas** as categorias com limite, estouradas primeiro e depois pela % do limite usada (`sortByLimitUsage`), com o que ainda dá para gastar (`allowanceOf`, em `summary/domain`): disponível = limite − gasto; por dia = disponível ÷ dias restantes **contando hoje**; por semana = 7 dias, ou o disponível inteiro se faltarem menos de 7. Arredonda para baixo; sem nada disponível, dia e semana são zero. Seção some quando nenhuma categoria tem limite.
- API: `GET /api/summary/today` → `TodaySummaryResponse` (`packages/shared/src/summary.ts`); reaproveita os presenters de transactions e budget.
- Tela:
  - Cabeçalho com a data acima do título (prop `eyebrow` do `Page`, "Quinta, 17 de dezembro") e "Sincronizado às 06:02" / "ontem às…" / "em 15/12 às…" / "Ainda não sincronizado", lido do `GET /api/sync/connections` (sync mais recente).
  - Card principal: "Gasto hoje", "N compras · bancos" e a linha "Ontem: R$ X · N compras". Mês: "R$ gasto de R$ planejado", barra e "Restam R$ X para os próximos N dias" ("para o próximo dia", "até o fim do mês"); livre negativo → "Passou R$ X do planejado" num selo danger. Sem nenhum limite: só "R$ X gastos", sem barra nem frase.
  - Limites do mês: uso em reais inteiros ("R$ 432 / 400") com selo "Estourou", barra, "Disponível R$ 330,00" e "R$ 210,00 por semana · R$ 30,00 por dia", ou "Passou R$ 32,00 do limite". Tocar abre a página da categoria; link "Ver orçamento".
  - Seções "Compras de hoje" (link "Ver todas") e "Compras de ontem" com o `TransactionRow` de Compras (tocar abre os detalhes da compra). Seção vazia: "Nenhuma compra ainda."; as duas vazias: só "Nenhuma compra hoje nem ontem."
  - As mutações que invalidam `['budget']` também invalidam `['summary']`.

### Relatório diário no Telegram
- Feature **`features/daily-report`**. Mensagem em HTML (`parse_mode: HTML`), pt-BR:
  1. Cabeçalho "🏠 Nestly · Segunda, 21 de dezembro".
  2. **Compras novas do último sync** (o `sync_run` mais recente): "🛒 3 compras novas · sincronizado às 07:02" ("ontem às…", "em 18/12 às…"), até **10** (`REPORT_PURCHASE_LIMIT`) e "… e mais N", mais novas primeiro. Linha: nome · valor · categoria (ou "Sem categoria"; "❓" antes quando `needs_review`, com "❓ N com a categoria para revisar" no fim) · banco. Parcelada aparece **uma vez** ("6x R$ 150,00"; "parcela 2 de 6 · R$ 300,00" quando a 1ª não veio no sync), agrupada por conta + loja + total de parcelas + data da compra (sem a data: valor da parcela). Estorno "− R$ 39,90", ignorada riscada (`<s>`). Sem compras: "🛒 Nenhuma compra nova · sincronizado…"; antes do 1º sync: "🛒 Ainda não sincronizado".
  3. **Mês atual:** "📅 Dezembro: R$ 4.320" (só o Gasto do Orçamento, reais inteiros) e **todas as categorias com limite**, na ordem da tela Hoje, com os mesmos números: "🟠 Mercado R$ 850 / 1.000" e, recuado, "Disponível R$ 150,00 · R$ 105,00 por semana · R$ 15,00 por dia" ou "Passou R$ 32,00 do limite" (🔴 estourou, 🟠 perto, 🟢 normal). Planejado, Livre, faturas e contas para acertar **não** entram.
  4. **Próximos 3 meses** (`REPORT_FORECAST_MONTH_COUNT`, do `GetForecastUseCase`, que o `ForecastModule` exporta): "Jan R$ 6.120 · cartões 3.200 · fixas 2.500 · estimadas 420" (parte zerada some; "Jan · Nada previsto").
  5. Link "Abrir o Nestly" para https://nestly.taila538fd.ts.net.
  - Mensagem acima de 4.096 caracteres vira mais de uma, sem cortar uma linha (ou um limite) ao meio.
- **Envio automático:** depois do sync do **cron**, **esperando a classificação** que o sync começou (`BackgroundClassificationTrigger.whenIdle`), e **só quando o sync trouxe compras novas** (`SendDailyReportAfterSyncUseCase`). Sync do cron com falha → aviso curto "⚠️ Não consegui sincronizar hoje." com as conexões que não estão ativas ("• Mercado Pago · Rever"). Tudo em segundo plano (`DailyReportOnScheduledSync`, que implementa o `ScheduledSyncListener`); falha só gera log.
- **Envio manual:** `POST /api/daily-report/send` → `{ sentTo, failedTo }` (sempre envia, mesmo sem compras novas); sem Telegram configurado → `ReportChannelNotConfiguredError` (422). `GET /api/daily-report/status` → `{ configured, chatCount }`. Contratos em `packages/shared/src/daily-report.ts`.
- **Descobrir o id do chat:** `node scripts/telegram-chat-ids.mjs` lê o `TELEGRAM_NESTLY_BOT_TOKEN` do `.env`, fica ouvindo o bot (`getUpdates`) e mostra o id de cada chat que mandar mensagem (Ctrl+C para sair).
- **Telegram:** `TELEGRAM_NESTLY_BOT_TOKEN` e `TELEGRAM_CHAT_IDS` (ids separados por vírgula), **opcionais**: sem eles o app sobe, o automático não envia nada e o manual responde 422. Cliente próprio com o `fetch` nativo (`TelegramBotApi`, só `sendMessage`, sem prévia de links); o erro nunca leva a URL, que tem o token. Um chat que falha é logado e não impede os outros. Os testes trocam o `TELEGRAM_MESSAGE_SENDER` por um `RecordingTelegramSender` (o `createTestApp` já faz isso).
- Portas: `ReportChannel` (implementada por `TelegramReportChannel`), `SyncedPurchasesReader`, `MonthLimitsReader`, `ForecastMonthsReader` e `ConnectionsNeedingAttentionReader`, implementadas em `daily-report/infrastructure/{transactions,summary,forecast,sync}` com os casos de uso exportados por cada módulo.
- Tela: card **"Telegram"** em Ajustes, com "Relatório diário", quando é enviado e para quantos chats, e o botão **"Enviar relatório agora"** ("Enviado para 2 chats", "Enviado para 1 de 2 chats" ou o erro; desabilitado sem configuração).
- **Validar em produção:** se o relatório chega depois do cron com as categorias já classificadas e se a mensagem fica legível no celular.

## SOLID — como aplicar aqui

- **S (responsabilidade única):** um caso de uso por arquivo e por classe (`AdjustRecurringValueUseCase`). Controller só traduz HTTP; repositório só persiste; mapper só converte.
- **O (aberto/fechado):** novas fontes de dados ou novos destinos de resumo entram como novas implementações de uma porta, sem mexer nos casos de uso.
- **L (substituição de Liskov):** qualquer implementação de uma porta (TypeORM, in-memory de teste) precisa respeitar o mesmo contrato; os testes de contrato rodam contra todas.
- **I (segregação de interfaces):** portas pequenas e específicas (`TransactionReader`, `TransactionWriter`), não um repositório gigante.
- **D (inversão de dependência):** casos de uso dependem de interfaces; o módulo Nest liga a implementação concreta.

## Código limpo — regras obrigatórias

- **Uma função = uma responsabilidade.** Se dá pra descrever o que ela faz usando "e", divida em funções novas.
- Prefira **criar uma função nova com nome claro** a adicionar um bloco a uma função existente.
- Funções curtas. Se uma função passou de ~20 linhas, provavelmente faz mais de uma coisa.
- Nomes que revelam intenção (`calculateEstimatedAverage`, não `calc`). Sem abreviações obscuras.
- Sem parâmetro booleano que muda o comportamento da função: crie duas funções.
- No máximo 3 parâmetros; acima disso, use um objeto tipado.
- Retorno antecipado (guard clauses) em vez de `if` aninhado.
- Sem números ou strings mágicas: constantes nomeadas.
- Sem `any`. TypeScript em modo `strict`.
- Comentário explica **por quê**, nunca **o quê**. Se precisa explicar o quê, renomeie ou extraia uma função.
- Erros de domínio como classes próprias (`RecurringExpenseNotFoundError`), traduzidos para HTTP na camada de apresentação.
- Sem código morto, sem `console.log` esquecido.

## Testes (TDD)

- **Domínio:** testes de unidade puros, sem banco e sem Nest. Toda regra de dinheiro, média, versão de valor e orçamento tem teste.
- **Casos de uso:** testes de unidade com portas falsas (in-memory) e `Clock` falso.
- **Infraestrutura:** testes de integração dos repositórios contra um Postgres real via Testcontainers; clientes externos (Pluggy, Claude, Telegram) testados com respostas gravadas/fakes.
- **Front:** hooks e componentes com Testing Library; páginas testadas pelo comportamento visível (o que o usuário vê e clica).
- Nome do teste descreve o comportamento: `it('keeps past monthly entries unchanged when the rent is adjusted')`.

## Variáveis de ambiente (nunca commitar valores)

```
DATABASE_URL=
PLUGGY_CLIENT_ID=
PLUGGY_CLIENT_SECRET=
PLUGGY_ITEM_IDS=   # um Item por banco no Meu Pluggy: <item id>:<nome do banco>, separados por vírgula
TELEGRAM_NESTLY_BOT_TOKEN=   # opcional: sem ele, o relatório diário não é enviado
TELEGRAM_CHAT_IDS=    # ids dos chats, separados por vírgula
TZ=America/Sao_Paulo
PORT=3000          # opcional, padrão 3000
```

No homelab o `.env` é outro (`deploy/homelab/.env.example`): sem `DATABASE_URL`/`PORT`/`TZ` (o compose define), com `POSTGRES_PASSWORD` (gerada pelo deploy) e `NESTLY_TAG` (opcional).

Mantenha um `.env.example` com as chaves vazias. `.env` no `.gitignore`.

## Deploy

Docker Compose no homelab com **dois serviços: Postgres e API**. A API (NestJS) **serve o build estático da web** na mesma origem (sem CORS). Acesso só pela VPN.

- **Imagem** (`Dockerfile` na raiz): multi-stage em `node:22.24.0-bookworm-slim` (glibc, porque o Agent SDK usa o CLI nativo `claude-agent-sdk-linux-x64`). O `pnpm deploy --prod --legacy` copia só as dependências de produção da API com o `@nestly/shared` (que por isso tem `"files": ["dist"]`); a web vai para `/app/apps/web/dist`, o mesmo caminho relativo que o `ServeStaticModule` espera. Roda como usuário não-root, com `HEALTHCHECK` no `/api/health` (via `node`, a imagem não tem curl). As migrações rodam no boot (`migrationsRun`).
- **Segue o padrão `~/services` do homelab** (`~/services/README.md` lá; CLI `./svc`): o serviço `nestly` mora em `~/services/nestly/` com `compose.yml` (`name: svc-nestly`, rótulos `svc.name`/`svc.always` em todo container), `service.env` (`PORT=9070`, `EXPOSE=tailnet`) e `.env` (chmod 600). O gateway do homelab publica **https://nestly.taila538fd.ts.net** (Tailscale, com HTTPS). Sem `SLEEP_AFTER`: o cron diário do sync precisa do app no ar.
- Os arquivos do serviço ficam no repo em `deploy/homelab/` e são **copiados pelo deploy** (não edite no homelab). A api publica só em `127.0.0.1:9070`; o Postgres não publica porta e grava em `./data/postgres` (bind mount, é o que entra no backup). `init: true` e `stop_grace_period`, porque o Agent SDK abre processos filhos.
- **Registry:** **GHCR público** (`ghcr.io/hitaloose/nestly`). O homelab é **amd64**: a imagem é buildada no Mac com `buildx --platform linux/amd64` e o homelab só dá `pull`.
- **Login do Claude:** o `~/.claude` do homelab é **montado** em `/home/node/.claude` (leitura e escrita, porque o CLI renova o token); o uid 1000 do usuário `node` da imagem é o mesmo do usuário do homelab.
- **`pnpm run deploy`** (`scripts/deploy-homelab.sh`; `pnpm deploy` sem `run` é um comando do próprio pnpm): exige a árvore limpa → `pnpm check` (pula com `-- --skip-check`) → publica `latest` e o commit curto no GHCR (precisa de `docker login ghcr.io` no Mac) → cria o `.env` no homelab se faltar (com senha nova do Postgres; nunca sobrescreve) e para se a Pluggy estiver vazia → copia `compose.yml` e `service.env` → `docker compose pull` + `./svc up nestly` (+ `./svc sync` no primeiro deploy) → espera o `/api/health`.
- **Voltar a uma versão:** `NESTLY_TAG=<commit>` no `.env` do homelab e `./svc up nestly`.
- **Validar em produção:** se o Claude autentica pelo `~/.claude` montado ("Classificar agora" em Ajustes classifica compras; se falhar, só gera log e as compras ficam `unclassified`) e se o PWA instala pelo endereço da tailnet. Se algo não bater, avise e pergunte antes de mudar.

## Ordem das entregas (fatias verticais, uma por vez)

0. Base do monorepo · 1. Categorias · 2. Sync + Compras · 3. Classificação · 4. Recorrentes · 5. Orçamento · 6. Hoje · 7. Faturas e parcelas · 8. Próximos meses · 9. Deploy · 10. Relatório diário no Telegram.

## Ambiente local

No PATH desta máquina, o `bin` do Node 24 vem antes dos shims do asdf. Rode os comandos com `export PATH="$HOME/.asdf/shims:$PATH"` para usar as versões do `.tool-versions`.

- **`pnpm dev`** (na raiz): sobe o Postgres do `docker-compose.yml` (`docker compose up -d --wait postgres`), builda o `packages/shared` e roda em paralelo a API (`nest start --watch`) e a web (Vite em http://localhost:5173, com proxy de `/api` para a API).
- **Um único `.env` na raiz** (copie do `.env.example`). A API lê esse arquivo (`envFilePath` no `ConfigModule`; variáveis já definidas no processo têm prioridade) e o Vite lê dele só o `PORT`, para apontar o proxy (padrão 3000). Para o Postgres do compose: `DATABASE_URL=postgres://nestly:nestly@localhost:5432/nestly`.
- Nesta máquina as portas 3000 e 3001 estão ocupadas por outros projetos, por isso o `.env` local usa `PORT=3100`.
- `pnpm check` roda lint, Prettier, type-check e todos os testes (o deploy roda antes de publicar).

## Tarefas futuras (não implementar agora)

- Backup automático do Postgres (por enquanto o volume fica só no host).
