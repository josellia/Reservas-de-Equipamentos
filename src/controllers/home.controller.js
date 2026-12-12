import { listEquipment } from "../services/equipment.service.js";

export async function index(req, res) {
  const searchTerm = String(req.query.q ?? "").trim();
  const equipment = await listEquipment(searchTerm);
  res.render("home", {
    title: searchTerm ? `Pesquisa: ${searchTerm}` : "Equipamentos",
    equipment,
    searchTerm,
    hasEquipment: equipment.length > 0,
    isSearch: Boolean(searchTerm),
    flashMessage: req.query.povoado === "1"
      ? "Povoamento concluído: 3 participantes, 3 espaços, 10 equipamentos e 3 reservas."
      : null
  });
}
