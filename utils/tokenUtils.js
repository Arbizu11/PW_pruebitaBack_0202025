const jwt = require("jsonwebtoken");

const generarToken = (user) => {
  // Genera un JWT con la información relevante del usuario
  return jwt.sign(
    {
      id: user._id,
      email: user.email,
      role: user.role, // Incluye el rol del usuario
    },
    process.env.JWT_SECRET, // Llave secreta definida en .env
    { expiresIn: "1h" } // Tiempo de expiración del token
  );
};

const verificarToken = (token) => {
  try {
    // Verifica el token y devuelve los datos decodificados
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    throw new Error("Token inválido o expirado");
  }
};

module.exports = { generarToken, verificarToken };
