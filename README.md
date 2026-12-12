# Reservas de Equipamentos

Aplicação Fullstack para gerenciamento de reservas de equipamentos de um Centro de Atividades.

## Tecnologias

- Node.js + Express
- Handlebars (`express-handlebars`)
- Bootstrap 5 local/offline
- PostgreSQL + Sequelize
- MongoDB + Mongoose

## Arquitetura

O projeto utiliza uma organização MVC com uma camada de serviços para concentrar regras de negócio e integrações entre os bancos.

```text
src/
  config/          Conexões independentes dos bancos
  models/
    relational/    Modelos e associações Sequelize
    document/      Modelo Mongoose
  controllers/     Recebem requisições e preparam respostas
  services/        Regras de negócio e integração entre bancos
  routes/          Definição das rotas HTTP
  middlewares/     Tratamento de erros e rotas inexistentes
  views/           Templates Handlebars
  public/          Arquivos estáticos e Bootstrap local
  scripts/         Sincronização, povoamento e cópia do Bootstrap
```

A documentação detalhada está em [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Pré-requisitos

- Node.js 20 ou superior
- PostgreSQL
- MongoDB Community Server
- npm

## 1. Criar usuário e banco PostgreSQL

Entre no `psql` como administrador e execute:

```sql
CREATE USER fullstack WITH PASSWORD 'senha_fullstack';
CREATE DATABASE reservas_equipamentos OWNER fullstack;
```

Se o usuário ou banco já existirem, não execute novamente os comandos correspondentes. O usuário `fullstack` precisa ter permissão para criar tabelas no banco.

> O enunciado informa o schema `reservas_equipamentos`. Nesta implementação, ele é também o nome do banco PostgreSQL e as tabelas são criadas no schema padrão `public`, como normalmente ocorre nos exemplos Sequelize. Se o professor exigir um schema PostgreSQL literal com esse nome, ajuste `SQL_SCHEMA` e a configuração Sequelize conforme o padrão ensinado em aula.

## 2. Configurar variáveis

Copie `.env.example` para `.env` e ajuste os dados de conexão, se necessário.

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

## 3. Instalar dependências

```bash
npm install
```

O script `postinstall` copia os arquivos do Bootstrap instalado em `node_modules` para `src/public/vendor/bootstrap`. Assim, a interface utiliza arquivos locais e funciona sem CDN.

Se precisar repetir a cópia:

```bash
npm run copy:bootstrap
```

## 4. Iniciar MongoDB

Confirme que o serviço do MongoDB está ativo e que a URI do `.env` aponta para ele.

## 5. Criar as tabelas relacionais

```bash
npm run db:sync
```

O comando sincroniza os modelos Sequelize. Em um projeto real com dados importantes, prefira migrations em vez de `sync({ alter: true })`.

## 6. Executar a aplicação

```bash
npm run dev
```

Acesse: http://localhost:3000

## 7. Povoar os bancos

Na navbar, clique em **Povoar bancos**. A operação cadastra:

- 3 participantes;
- 3 espaços;
- 10 equipamentos, com as três categorias e faixas de disponibilidade;
- 3 reservas de exemplo, uma para cada status.

O povoamento é planejado para execução única com os bancos inicialmente vazios. A aplicação verifica se já existem registros antes de iniciar. Não execute novamente sem limpar os dados.

Também é possível executar pelo terminal:

```bash
npm run seed
```

## Regras implementadas

- Listagem por nome crescente, projeção de campos e limite de 6 equipamentos.
- Pesquisa textual MongoDB usando índice `text`.
- Detalhes dinâmicos do campo `detalhes` (`Mixed`).
- Alteração exclusiva de `quantidade_disponivel`.
- Reserva com status inicial `PENDENTE`.
- Participante da reserva localizado por e-mail configurado no `.env`.
- A quantidade disponível não é decrementada ao reservar ou mudar status.
- Dashboard com filtros MongoDB e faixas exclusivas.
- Gerenciamento com relacionamentos Sequelize e consulta dos equipamentos no MongoDB.
- Contagem de reservas por espaço, incluindo espaços sem reservas.

## Observações acadêmicas

1. Não há autenticação, conforme permitido no enunciado.
2. Não há validação de conflitos de agenda, conforme permitido no enunciado.
3. A quantidade disponível representa o total informado no cadastro; não é um saldo decrementado pelas reservas.
4. As conexões PostgreSQL e MongoDB são independentes. Não existe transação distribuída entre os dois bancos.
5. O participante simulado é encontrado pelo e-mail `SEED_PARTICIPANT_EMAIL`, sem ID fixo no controller.
