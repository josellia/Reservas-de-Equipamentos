import dotenv from "dotenv";

dotenv.config();

const required = ["MONGO_URI"];
for (const key of required) {
  if (!process.env[key]) {
    throw new Error(`Variável de ambiente obrigatória não configurada: ${key}`);
  }
}

const databaseUrl = process.env.DATABASE_URL;
const hasSeparateSqlConfig =
  process.env.SQL_DATABASE &&
  process.env.SQL_USERNAME &&
  process.env.SQL_PASSWORD;

if (!databaseUrl && !hasSeparateSqlConfig) {
  throw new Error("Configure DATABASE_URL ou SQL_DATABASE, SQL_USERNAME e SQL_PASSWORD.");
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: Number(process.env.PORT ?? 3000),
  sql: {
    databaseUrl,
    host: process.env.SQL_HOST ?? "localhost",
    port: Number(process.env.SQL_PORT ?? 5432),
    database: process.env.SQL_DATABASE,
    username: process.env.SQL_USERNAME,
    password: process.env.SQL_PASSWORD,
    schema: process.env.SQL_SCHEMA ?? "reservas_equipamentos"
  },
  mongoUri: process.env.MONGO_URI,
  seedParticipantEmail: process.env.SEED_PARTICIPANT_EMAIL ?? "joao.silva@exemplo.com"
};
