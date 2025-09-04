const jwt = require("jsonwebtoken");

// Middleware para verificar el token JWT y roles
const authMiddleware = (roles = []) => {
  return (req, res, next) => {
    const token = req.headers["authorization"]?.split(" ")[1];
    if (!token || req.headers["authorization"]?.split(" ")[0] !== "Bearer") {
      const error = new Error("Formato del token inválido. Use 'Bearer <token>'.");
      error.statusCode = 400; // Bad Request
      return next(error);
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = decoded;

      if (roles.length && !roles.includes(req.user.role)) {
        const error = new Error("Acceso denegado. No tiene los permisos necesarios.");
        error.statusCode = 403; // Forbidden
        throw error;
      }

      next();
    } catch (err) {
      if (err.name === "JsonWebTokenError") {
        err.message = "Token inválido.";
        err.statusCode = 401; // Unauthorized
      } else if (err.name === "TokenExpiredError") {
        err.message = "Token expirado.";
        err.statusCode = 401;
      }
      next(err);
    }
  };
};

module.exports = authMiddleware;

