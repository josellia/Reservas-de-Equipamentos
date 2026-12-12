import sequelize from "../config/sequelize.js";
import "../models/relational/index.js";

try {
  await sequelize.authenticate();
  await sequelize.sync();
  console.log("Tabelas relacionais sincronizadas com sucesso.");
} catch (error) {
  console.error("Erro ao sincronizar tabelas:", error);
  process.exitCode = 1;
} finally {
  await sequelize.close();
}
