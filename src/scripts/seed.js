import sequelize from "../config/sequelize.js";
import { connectMongo, disconnectMongo } from "../config/mongoose.js";
import "../models/relational/index.js";
import { seedDatabases } from "../services/reservation.service.js";

try {
  await Promise.all([sequelize.authenticate(), connectMongo()]);
  await sequelize.sync();
  const result = await seedDatabases();
  console.log("Povoamento concluído:", result);
} catch (error) {
  console.error("Falha no povoamento:", error.message);
  process.exitCode = 1;
} finally {
  await Promise.allSettled([sequelize.close(), disconnectMongo()]);
}
