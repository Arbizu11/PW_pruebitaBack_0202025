const express = require("express");
const {
  listarLaboratorios,
  crearLaboratorio,
  editarLaboratorio,
  cambiarEstadoLaboratorio,
  eliminarLaboratorio,
} = require("../controllers/laboratorioController");
const authMiddleware = require("../middlewares/authMiddleware");

const router = express.Router();

// Rutas protegidas para administradores
router.get("/", authMiddleware(["admin"]), listarLaboratorios); // Listar laboratorios
router.post("/", authMiddleware(["admin"]), crearLaboratorio); // Crear laboratorio
router.patch("/:id", authMiddleware(["admin"]), editarLaboratorio); // Editar laboratorio
router.patch("/:id/estado", authMiddleware(["admin"]), cambiarEstadoLaboratorio); // Cambiar estado
router.delete("/:id", authMiddleware(["admin"]), eliminarLaboratorio); // Eliminar laboratorio

module.exports = router;
