import { DataTypes } from "sequelize";
import sequelize from "../../config/sequelize.js";

const Reserva = sequelize.define("Reserva", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  data_uso: { type: DataTypes.DATEONLY, allowNull: false },
  periodo: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: { isIn: [["MANHA", "TARDE", "NOITE"]] }
  },
  quantidade: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1 } },
  status: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: "PENDENTE",
    validate: { isIn: [["PENDENTE", "CONFIRMADA", "CANCELADA"]] }
  },
  equipamento_mongodb_id: { type: DataTypes.STRING, allowNull: false }
}, { tableName: "reservas" });

export default Reserva;
