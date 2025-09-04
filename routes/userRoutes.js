const express = require("express");
const {
  listarUsuarios,
  crearUsuario,
  editarUsuario,
  eliminarUsuario,
  verUsuario,
} = require("../controllers/userController");
const authMiddleware = require("../middlewares/authMiddleware");

const router = express.Router();

// Rutas protegidas para administradores
router.get("/", authMiddleware(["admin"]), listarUsuarios); // Listar usuarios
router.post("/", authMiddleware(["admin"]), crearUsuario); // Crear usuario
router.patch("/:id", authMiddleware(["admin"]), editarUsuario); // Editar usuario
router.delete("/:id", authMiddleware(["admin"]), eliminarUsuario); // Eliminar usuario
router.get("/:id", authMiddleware(["admin"]), verUsuario); // Ver un usuario específico

module.exports = router;
