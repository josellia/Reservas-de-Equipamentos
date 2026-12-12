import {
  createReservation,
  getReservationConfirmation,
  listReservations,
  updateReservationStatus
} from "../services/reservation.service.js";

export async function create(req, res) {
  const result = await createReservation({
    equipmentId: req.params.equipmentId,
    dataUso: req.body.data_uso,
    periodo: req.body.periodo,
    quantidade: req.body.quantidade,
    espacoId: req.body.espaco_id
  });
  res.render("reservations/confirmation", {
    title: "Reserva realizada",
    ...result
  });
}

export async function confirmation(req, res) {
  const result = await getReservationConfirmation(req.params.id);
  res.render("reservations/confirmation", { title: "Reserva", ...result });
}

export async function index(req, res) {
  const { reservations, spaces } = await listReservations();
  res.render("reservations/index", {
    title: "Gerenciamento de reservas",
    reservations,
    spaces,
    hasReservations: reservations.length > 0
  });
}

export async function changeStatus(req, res) {
  await updateReservationStatus(req.params.id, req.body.status);
  res.redirect("/reservas");
}
