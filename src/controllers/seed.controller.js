import { seedDatabases } from "../services/reservation.service.js";

export async function seed(req, res) {
  await seedDatabases();
  res.redirect("/?povoado=1");
}
