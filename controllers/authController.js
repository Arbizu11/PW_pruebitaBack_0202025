const { generarToken } = require("../utils/tokenUtils");
const User = require("../models/User");

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    
    // Verificar si el usuario existe
    const user = await User.findOne({ email });
    if (!user || user.password !== password) {
      const error = new Error("Credenciales incorrectas.");
      error.statusCode = 401;
      throw error;
    }

    // Generar el token JWT
    const token = generarToken(user);

    res.status(200).json({
      success: true,
      message: "Login exitoso",
      token,
    });
  } catch (err) {
    next(err); // Pasar el error al `errorHandler`
  }
};

module.exports = { login };
