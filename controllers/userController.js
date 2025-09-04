const User = require("../models/User");
const { ROLES, esRolValido } = require("../config/roles");
const bcrypt = require("bcryptjs");

// 1. Listar usuarios
const listarUsuarios = async (req, res, next) => {
  try {
    let { page = 1, limit = 10, role } = req.query;
    page = Number(page);
    limit = Number(limit);

    if (isNaN(page) || isNaN(limit) || page < 1 || limit < 1 || limit > 100) {
      const error = new Error("Los valores de página o límite no son válidos (máximo 100).");
      error.statusCode = 400; // Bad Request
      throw error;
    }

    const filtro = role ? { role } : {};
    const skip = (page - 1) * limit;

    const usuarios = await User.find(filtro, "-password") // Excluir la contraseña de la respuesta
      .skip(skip)
      .limit(limit);
    const total = await User.countDocuments(filtro);

    res.status(200).json({
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      usuarios,
    });
  } catch (err) {
    next(err);
  }
};

// 2. Crear usuario
const crearUsuario = async (req, res, next) => {
  try {
    const { email, password, role } = req.body;

    // Validar campos obligatorios
    if (!email || !password || !role) {
      const error = new Error("El campo email, contraseña y rol son obligatorios.");
      error.statusCode = 400; // Bad Request
      throw error;
    }

    // Validar formato de correo electrónico
    const emailRegex = /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/;
    if (!emailRegex.test(email)) {
      const error = new Error("El formato del correo electrónico no es válido.");
      error.statusCode = 400; // Bad Request
      throw error;
    }

    // Validar rol
    if (!esRolValido(role)) {
      const error = new Error(`El rol proporcionado no es válido. Roles permitidos: ${Object.values(ROLES).join(", ")}`);
      error.statusCode = 400;
      throw error;
    }

    // Verificar si ya existe un usuario con ese correo
    const existeUsuario = await User.findOne({ email });
    if (existeUsuario) {
      const error = new Error("El correo electrónico ya está registrado.");
      error.statusCode = 400; // Bad Request
      throw error;
    }

    // Hash de la contraseña
    const hashedPassword = await bcrypt.hash(password, 10);

    // Crear el nuevo usuario
    const nuevoUsuario = await User.create({ email, password: hashedPassword, role });

    res.status(201).json({
      message: "Usuario creado exitosamente.",
      usuario: {
        id: nuevoUsuario._id,
        email: nuevoUsuario.email,
        role: nuevoUsuario.role,
      },
    });
  } catch (err) {
    next(err);
  }
};

// 3. Editar usuario
const editarUsuario = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { email, password, role, isActive } = req.body;

    // Validar rol si se proporciona
    if (role && !esRolValido(role)) {
      const error = new Error(`El rol proporcionado no es válido. Roles permitidos: ${Object.values(ROLES).join(", ")}`);
      error.statusCode = 400; // Bad Request
      throw error;
    }

    // Validar formato de correo electrónico si se proporciona
    if (email) {
      const emailRegex = /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/;
      if (!emailRegex.test(email)) {
        const error = new Error("El formato del correo electrónico no es válido.");
        error.statusCode = 400; // Bad Request
        throw error;
      }
    }

    // Hash de la contraseña si se proporciona
    let hashedPassword = null;
    if (password) {
      hashedPassword = await bcrypt.hash(password, 10);
    }

    const usuarioActualizado = await User.findByIdAndUpdate(
      id,
      { email, password: hashedPassword, role, isActive },
      { new: true } // Retorna el usuario actualizado
    );

    if (!usuarioActualizado) {
      const error = new Error("Usuario no encontrado.");
      error.statusCode = 404; // Not Found
      throw error;
    }

    res.status(200).json({ message: "Usuario actualizado exitosamente.", usuario: usuarioActualizado });
  } catch (err) {
    next(err);
  }
};

// 4. Eliminar usuario
const eliminarUsuario = async (req, res, next) => {
  try {
    const { id } = req.params;

    const usuarioEliminado = await User.findByIdAndDelete(id);
    if (!usuarioEliminado) {
      const error = new Error("Usuario no encontrado.");
      error.statusCode = 404; // Not Found
      throw error;
    }

    res.status(200).json({ message: "Usuario eliminado exitosamente." });
  } catch (err) {
    next(err);
  }
};

// 5. Ver un usuario específico
const verUsuario = async (req, res, next) => {
  try {
    const { id } = req.params;
    const usuario = await User.findById(id, "-password"); // Excluir contraseña de la respuesta

    if (!usuario) {
      const error = new Error("Usuario no encontrado.");
      error.statusCode = 404; // Not Found
      throw error;
    }

    res.status(200).json(usuario);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  listarUsuarios,
  crearUsuario,
  editarUsuario,
  eliminarUsuario,
  verUsuario,
};
