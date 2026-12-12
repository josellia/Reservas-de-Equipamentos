import app from "./app.js";
import sequelize from "./config/sequelize.js";
import { connectMongo, disconnectMongo } from "./config/mongoose.js";
import { env } from "./config/env.js";
import "./models/relational/index.js";

let server;

async function start() {
  await Promise.all([sequelize.authenticate(), connectMongo()]);
  console.log("PostgreSQL conectado.");

  server = app.listen(env.port, () => {
    console.log(`Servidor disponível em http://localhost:${env.port}`);
  });
}

async function shutdown(signal) {
  console.log(`${signal} recebido. Encerrando aplicação...`);
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await Promise.allSettled([sequelize.close(), disconnectMongo()]);
  process.exit(0);
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

start().catch(async (error) => {
  console.error("Falha ao iniciar a aplicação:", error);
  await Promise.allSettled([sequelize.close(), disconnectMongo()]);
  process.exit(1);
});
