const express = require("express");
const {
  listarReservas,
  crearReserva,
  editarReserva,
  cancelarReserva,
  marcarAsistencia,
} = require("../controllers/reservaController");
const authMiddleware = require("../middlewares/authMiddleware");
const { ROLES } = require("../config/roles");


const router = express.Router();

// Rutas protegidas
router.get("/", authMiddleware(["admin", "operador"]), listarReservas); // Listar reservas
router.post("/", authMiddleware(["usuario", "admin"]), crearReserva); // Crear reserva
router.patch("/:id", authMiddleware(["usuario", "admin"]), editarReserva); // Editar reserva
router.patch("/:id/cancelar", authMiddleware(["usuario", "admin"]), cancelarReserva); // Cancelar reserva
router.patch("/:id/asistencia", authMiddleware(["operador", "admin"]), marcarAsistencia); // Marcar asistencia

module.exports = router;
