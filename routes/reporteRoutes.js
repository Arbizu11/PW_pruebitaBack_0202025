const express = require("express");
const { generarInformeReservas, consultarDisponibilidadLaboratorios } = require("../controllers/reporteController");
const authMiddleware = require("../middlewares/authMiddleware");

const router = express.Router();

// Ruta protegida: Solo "operador" y "administrador" pueden acceder
router.get("/reservas", authMiddleware(["operador", "admin"]), generarInformeReservas);
router.get("/disponibilidad", authMiddleware(), consultarDisponibilidadLaboratorios);

module.exports = router;
