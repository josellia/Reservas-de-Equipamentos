import { getEquipmentDashboard } from "../services/equipment.service.js";

export async function index(req, res) {
  const dashboard = await getEquipmentDashboard();
  res.render("dashboard/index", { title: "Dashboard de equipamentos", dashboard });
}
