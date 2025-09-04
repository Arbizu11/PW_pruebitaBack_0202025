const express = require("express");
const dotenv = require("dotenv");
const connectDB = require("./config/db"); // Importar la función de conexión a MongoDB
const reservaRoutes = require("./routes/reservaRoutes");
const laboratorioRoutes = require("./routes/laboratorioRoutes");
const userRoutes = require("./routes/userRoutes");
const authRoutes = require("./routes/authRoutes");
const errorHandler = require("./middlewares/errorHandler");
const seedUsers = require("./config/seedUsers");

// Configurar variables de entorno
dotenv.config();

// Conectar a la base de datos
connectDB();

// Inicializar la aplicación
const app = express();

// Middleware para parsear JSON
app.use(express.json());

// Rutas de la aplicación
app.use("/api/reservas", reservaRoutes);
app.use("/api/laboratorios", laboratorioRoutes);
app.use("/api/users", userRoutes);
app.use("/api/auth", authRoutes);

// Ruta base
app.get("/", (req, res) => {
  res.send("Servidor funcionando correctamente.");
});

// Manejo de errores para rutas no encontradas
app.use((req, res, next) => {
  const error = new Error("Ruta no encontrada");
  error.statusCode = 404;
  next(error);
});

// Middleware de manejo de errores
app.use(errorHandler);

// Iniciar el servidor
const startServer = async () => {
  try {
    // Cargar datos iniciales (seed)
    await seedUsers();

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
      console.log(`Servidor corriendo en el puerto ${PORT}`);
    });
  } catch (error) {
    console.error(`Error al iniciar el servidor: ${error.message}`);
    process.exit(1); // Detener la aplicación si hay un error crítico
  }
};

startServer();
