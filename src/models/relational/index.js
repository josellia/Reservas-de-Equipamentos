import Participante from "./participante.model.js";
import Espaco from "./espaco.model.js";
import Reserva from "./reserva.model.js";

Participante.hasMany(Reserva, { foreignKey: { name: "participante_id", allowNull: false }, as: "reservas" });
Reserva.belongsTo(Participante, { foreignKey: { name: "participante_id", allowNull: false }, as: "participante" });

Espaco.hasMany(Reserva, { foreignKey: { name: "espaco_id", allowNull: false }, as: "reservas" });
Reserva.belongsTo(Espaco, { foreignKey: { name: "espaco_id", allowNull: false }, as: "espaco" });

export { Participante, Espaco, Reserva };
