import { Sequelize } from "sequelize";
import { env } from "./env.js";

const commonOptions = {
  dialect: "postgres",
  logging: false,
  pool: {
    max: 10,
    min: 0,
    acquire: 30000,
    idle: 10000
  },
  define: {
    freezeTableName: true,
    schema: env.sql.schema,
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at"
  }
};

const sequelize = env.sql.databaseUrl
  ? new Sequelize(env.sql.databaseUrl, commonOptions)
  : new Sequelize(
      env.sql.database,
      env.sql.username,
      env.sql.password,
      {
        ...commonOptions,
        host: env.sql.host,
        port: env.sql.port
      }
    );

export default sequelize;
