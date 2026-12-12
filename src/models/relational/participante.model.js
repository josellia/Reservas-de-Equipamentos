import { DataTypes } from "sequelize";
import sequelize from "../../config/sequelize.js";

const Participante = sequelize.define("Participante", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nome: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, allowNull: false, unique: true, validate: { isEmail: true } },
  telefone: { type: DataTypes.STRING, allowNull: true }
}, { tableName: "participantes" });

export default Participante;
