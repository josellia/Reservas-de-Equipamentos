import { Router } from "express";
import { asyncHandler } from "../utils/async-handler.js";
import * as homeController from "../controllers/home.controller.js";
import * as equipmentController from "../controllers/equipment.controller.js";
import * as reservationController from "../controllers/reservation.controller.js";
import * as dashboardController from "../controllers/dashboard.controller.js";
import * as seedController from "../controllers/seed.controller.js";

const router = Router();

router.get("/health", (req, res) => res.json({ application: "Reservas de Equipamentos", status: "healthy", timestamp: new Date().toISOString() }));
router.get("/", asyncHandler(homeController.index));
router.post("/povoar", asyncHandler(seedController.seed));

router.get("/equipamentos/:id/editar-quantidade", asyncHandler(equipmentController.editQuantity));
router.post("/equipamentos/:id/quantidade", asyncHandler(equipmentController.saveQuantity));
router.get("/equipamentos/:id/reservar", asyncHandler(equipmentController.reservationForm));
router.post("/equipamentos/:equipmentId/reservas", asyncHandler(reservationController.create));
router.get("/equipamentos/:id", asyncHandler(equipmentController.details));

router.get("/reservas", asyncHandler(reservationController.index));
router.get("/reservas/:id/confirmacao", asyncHandler(reservationController.confirmation));
router.post("/reservas/:id/status", asyncHandler(reservationController.changeStatus));

router.get("/dashboard", asyncHandler(dashboardController.index));

export default router;
