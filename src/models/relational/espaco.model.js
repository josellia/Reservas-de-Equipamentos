import { DataTypes } from "sequelize";
import sequelize from "../../config/sequelize.js";

const Espaco = sequelize.define("Espaco", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nome: { type: DataTypes.STRING, allowNull: false },
  localizacao: { type: DataTypes.STRING, allowNull: false },
  capacidade_pessoas: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1 } }
}, { tableName: "espacos" });

export default Espaco;
