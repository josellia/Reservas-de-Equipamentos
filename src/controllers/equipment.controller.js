import {
  getEquipmentById,
  updateEquipmentQuantity
} from "../services/equipment.service.js";
import { getReservationFormData } from "../services/reservation.service.js";

export async function details(req, res) {
  const equipment = await getEquipmentById(req.params.id);
  const detailEntries = Object.entries(equipment.detalhes ?? {});
  res.render("equipments/details", {
    title: equipment.nome,
    equipment,
    detailEntries,
    hasDetails: detailEntries.length > 0
  });
}

export async function editQuantity(req, res) {
  const equipment = await getEquipmentById(req.params.id, "_id nome quantidade_disponivel");
  res.render("equipments/edit-quantity", { title: "Alterar quantidade", equipment });
}

export async function saveQuantity(req, res) {
  const quantity = Number(req.body.quantidade_disponivel);
  await updateEquipmentQuantity(req.params.id, quantity);
  res.redirect(`/equipamentos/${req.params.id}`);
}

export async function reservationForm(req, res) {
  const { equipment, spaces } = await getReservationFormData(req.params.id);
  res.render("reservations/new", {
    title: "Reservar equipamento",
    equipment,
    spaces,
    available: equipment.quantidade_disponivel > 0,
    hasSpaces: spaces.length > 0,
    today: new Date().toISOString().slice(0, 10)
  });
}
