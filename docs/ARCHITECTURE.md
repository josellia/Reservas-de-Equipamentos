# Arquitetura da Aplicação

## Visão geral

A aplicação **Reservas de Equipamentos** é uma aplicação web Fullstack desenvolvida com Node.js, Express, Bootstrap, Sequelize, Mongoose e Handlebars.

Ela utiliza dois bancos de dados independentes:

- **PostgreSQL:** dados relacionais de participantes, espaços e reservas;
- **MongoDB:** dados flexíveis dos equipamentos e seus detalhes;

A arquitetura segue o padrão MVC, com uma camada adicional de serviços para concentrar regras de negócio e integrações entre os bancos.

```mermaid
flowchart LR
    Browser[Usuário / Navegador] --> Express[Express + Handlebars]
    Express --> Routes[Routes]
    Routes --> Controllers[Controllers]
    Controllers --> Services[Services]

    Services --> Sequelize[Sequelize]
    Services --> Mongoose[Mongoose]

    Sequelize --> PostgreSQL[(PostgreSQL)]
    Mongoose --> MongoDB[(MongoDB)]

    PostgreSQL --> Relational[Participantes, Espaços e Reservas]
    MongoDB --> Documents[Equipamentos]
```

## Estrutura de pastas

```text
src/
  app.js                 Configuração da aplicação Express
  server.js              Inicialização e encerramento dos serviços

  config/
    env.js               Variáveis de ambiente
    sequelize.js         Conexão PostgreSQL
    mongoose.js          Conexão MongoDB

  models/
    relational/          Participante, Espaço, Reserva e relações Sequelize
    document/            Equipamento e schema Mongoose

  routes/
    index.js             Definição das rotas HTTP

  controllers/
    home.controller.js
    equipment.controller.js
    reservation.controller.js
    dashboard.controller.js
    seed.controller.js

  services/
    equipment.service.js
    reservation.service.js

  middlewares/
    error.middleware.js
    not-found.middleware.js

  views/                 Templates Handlebars
  public/                Bootstrap e arquivos estáticos

  scripts/
    sync-database.js     Criação/sincronização das tabelas
    reset-databases.js   Limpeza dos dados
    seed.js              Povoamento dos bancos
```

## Fluxo de uma requisição

1. O navegador envia uma requisição HTTP.
2. A rota em `routes/index.js` encaminha a requisição ao controller correspondente.
3. O controller valida os dados básicos da requisição e chama a camada de serviços.
4. A camada de serviços aplica as regras de negócio.
5. Serviços de equipamento consultam MongoDB pelo Mongoose.
6. Serviços de participante, espaço e reserva consultam PostgreSQL pelo Sequelize.
7. O controller renderiza uma view Handlebars ou redireciona o usuário.
8. O middleware de erro trata erros HTTP e exceções da aplicação.

## Arquitetura dos dados

### PostgreSQL com Sequelize

Os dados relacionais são armazenados no PostgreSQL:

- `Participante`: usuários simulados;
- `Espaco`: locais disponíveis para reservas;
- `Reserva`: vínculos entre participante, espaço e equipamento;
- `equipamento_mongodb_id`: identificador textual do equipamento armazenado no MongoDB.

Relacionamentos:

- Um participante possui muitas reservas;
- Um participante pertence obrigatoriamente a uma reserva;
- Um espaço possui muitas reservas;
- Um espaço pertence obrigatoriamente a uma reserva.

Os modelos são definidos em `src/models/relational/` e seus relacionamentos são registrados em `index.js`.

### MongoDB com Mongoose

Os equipamentos são armazenados no MongoDB como documentos:

- `nome`;
- `categoria`;
- `quantidade_disponivel`;
- `detalhes`, utilizando `Mixed` para permitir estruturas diferentes por equipamento;
- timestamps personalizados `created_at` e `updated_at`.

O campo `nome` possui índice textual para permitir pesquisa com `$text`.

## Inicialização da aplicação

O fluxo de inicialização ocorre em `src/server.js`:

1. Carrega as variáveis de ambiente;
2. Testa a conexão PostgreSQL;
3. Conecta ao MongoDB;
4. Inicia o servidor Express na porta configurada;
5. Registra encerramento seguro das conexões ao receber `SIGINT` ou `SIGTERM`.

A configuração HTTP está em `src/app.js`, incluindo:

- formulários URL-encoded e JSON;
- engine Handlebars;
- diretórios de layouts, partials e views;
- arquivos estáticos;
- rotas da aplicação;
- middleware de rota não encontrada;
- middleware de tratamento de erros.

## Camada de apresentação

As views Handlebars ficam em `src/views/`:

- `home.hbs`: listagem e pesquisa;
- `equipments/`: detalhes e alteração de quantidade;
- `reservations/`: criação, confirmação e gerenciamento;
- `dashboard/`: indicadores dos equipamentos;
- `partials/`: navbar compartilhada;
- `layouts/`: layout principal;
- `errors/`: páginas de erro.

O Bootstrap é instalado como dependência do projeto e copiado para `src/public/vendor/bootstrap` durante o `postinstall`, permitindo uso offline.

## Povoamento e limpeza

Os bancos são povoados pelo script `npm run seed` e podem ser reiniciados com:

```bash
npm run db:reset
npm run seed
```

`db:reset` remove equipamentos, reservas, espaços e participantes dos bancos. `seed` cria:

- 3 participantes;
- 3 espaços;
- 10 equipamentos;
- 3 reservas com os status PENDENTE, CONFIRMADA e CANCELADA.

O povoamento somente é permitido enquanto os bancos estão vazios.

## Operações principais

### Pesquisa de equipamentos

1. A navbar envia o termo no parâmetro `q`.
2. `home.controller` recebe o termo.
3. `equipment.service` usa busca textual no Mongoose ou consulta vazia para listar tudo.
4. O resultado é ordenado por nome e limitado a seis registros.

### Reserva de equipamento

1. O usuário seleciona um equipamento.
2. A aplicação consulta o equipamento no MongoDB e os espaços no PostgreSQL.
3. O participante é localizado pelo e-mail configurado em `SEED_PARTICIPANT_EMAIL`.
4. Uma reserva é criada no PostgreSQL com status PENDENTE.
5. O identificador MongoDB do equipamento é armazenado como texto na reserva.

Não existe transação distribuída: PostgreSQL e MongoDB são atualizados independentemente.

### Alteração de quantidade

A alteração modifica exclusivamente `quantidade_disponivel` no MongoDB.

A criação, confirmação ou cancelamento de reservas não altera esse campo.

### Dashboard

O dashboard utiliza consultas `countDocuments` no MongoDB para calcular:

- total;
- indisponíveis;
- baixa disponibilidade;
- boa disponibilidade;
- quantidade por categoria.

### Gerenciamento de reservas

O gerenciamento combina dados dos dois bancos:

- reservas, participantes e espaços vêm do PostgreSQL;
- nomes dos equipamentos são obtidos no MongoDB pelo `equipamento_mongodb_id`.

As reservas são ordenadas pela data de criação em ordem decrescente. A contagem por espaço inclui espaços sem reservas.

## Tratamento de erros

A aplicação utiliza:

- `HttpError` para erros HTTP com código e mensagem;
- `asyncHandler` para encaminhar exceções assíncronas ao middleware de erro;
- middleware `not-found` para rotas inexistentes;
- middleware `error` para renderizar a página de erro ou retornar uma resposta adequada.

## Configuração

As variáveis principais são configuradas no arquivo `.env`:

- `PORT`;
- `DATABASE_URL`;
- `SQL_HOST`, `SQL_PORT`, `SQL_DATABASE`, `SQL_USERNAME`, `SQL_PASSWORD`, `SQL_SCHEMA`;
- `MONGO_URI`;
- `SEED_PARTICIPANT_EMAIL`.

O arquivo `.env` não deve ser versionado. A configuração segura de exemplo deve permanecer no `.env.example`.
