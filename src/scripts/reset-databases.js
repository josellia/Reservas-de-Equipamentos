import sequelize from "../config/sequelize.js";
import { env } from "../config/env.js";
import { connectMongo, disconnectMongo } from "../config/mongoose.js";
import Equipamento from "../models/document/equipamento.model.js";

try {
  await Promise.all([sequelize.authenticate(), connectMongo()]);

  const schema = env.sql.schema;
  await sequelize.query(
    `TRUNCATE TABLE "${schema}"."reservas", "${schema}"."espacos", "${schema}"."participantes" RESTART IDENTITY CASCADE`
  );
  await Equipamento.deleteMany({});

  console.log("Bancos limpos. Execute npm run seed para povoar novamente.");
} catch (error) {
  console.error("Falha ao limpar os bancos:", error.message);
  process.exitCode = 1;
} finally {
  await Promise.allSettled([sequelize.close(), disconnectMongo()]);
}
