import Equipamento from "../models/document/equipamento.model.js";
import { HttpError } from "../utils/http-error.js";
import { isValidObjectId } from "../utils/format.js";

const CARD_FIELDS = "_id nome categoria quantidade_disponivel";

export async function listEquipment(searchTerm = "") {
  const term = searchTerm.trim();
  const filter = term ? { $text: { $search: term } } : {};
  return Equipamento.find(filter)
    .select(CARD_FIELDS)
    .sort({ nome: 1 })
    .limit(6)
    .lean();
}

export async function getEquipmentById(id, projection = null) {
  if (!isValidObjectId(id)) throw new HttpError(404, "Equipamento não encontrado.");
  let query = Equipamento.findById(id);
  if (projection) query = query.select(projection);
  const equipment = await query.lean();
  if (!equipment) throw new HttpError(404, "Equipamento não encontrado.");
  return equipment;
}

export async function updateEquipmentQuantity(id, quantity) {
  if (!isValidObjectId(id)) throw new HttpError(404, "Equipamento não encontrado.");
  if (!Number.isInteger(quantity) || quantity < 0) {
    throw new HttpError(400, "Informe uma quantidade inteira maior ou igual a zero.");
  }

  const equipment = await Equipamento.findByIdAndUpdate(
    id,
    { $set: { quantidade_disponivel: quantity } },
    { new: true, runValidators: true, projection: CARD_FIELDS }
  ).lean();

  if (!equipment) throw new HttpError(404, "Equipamento não encontrado.");
  return equipment;
}

export async function getEquipmentDashboard() {
  const [
    total,
    indisponiveis,
    baixaDisponibilidade,
    boaDisponibilidade,
    audio,
    video,
    informatica
  ] = await Promise.all([
    Equipamento.countDocuments(),
    Equipamento.countDocuments({ quantidade_disponivel: 0 }),
    Equipamento.countDocuments({ quantidade_disponivel: { $gt: 0, $lt: 3 } }),
    Equipamento.countDocuments({ quantidade_disponivel: { $gte: 3 } }),
    Equipamento.countDocuments({ categoria: "AUDIO" }),
    Equipamento.countDocuments({ categoria: "VIDEO" }),
    Equipamento.countDocuments({ categoria: "INFORMATICA" })
  ]);

  return {
    total,
    indisponiveis,
    baixaDisponibilidade,
    boaDisponibilidade,
    categorias: [
      { nome: "AUDIO", quantidade: audio },
      { nome: "VIDEO", quantidade: video },
      { nome: "INFORMATICA", quantidade: informatica }
    ]
  };
}
