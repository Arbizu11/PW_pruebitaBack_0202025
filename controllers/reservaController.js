const Reserva = require("../models/Reserva");
const Laboratorio = require("../models/Laboratorio");

// 1. Listar reservas con paginación
const listarReservas = async (req, res, next) => {
  try {
    const { userId, laboratorioId, estado, page = 1, limit = 10 } = req.query; // Parámetros de paginación y filtros
    const filtro = {};

    if (userId) filtro.userId = userId;
    if (laboratorioId) filtro.laboratorioId = laboratorioId;
    if (estado) filtro.estado = estado;

    const skip = (page - 1) * limit; // Calcular saltos para la paginación

    const reservas = await Reserva.find(filtro)
      .populate("userId", "email role") // Incluye datos del usuario
      .populate("laboratorioId", "nombre tipo capacidad estado") // Incluye datos del laboratorio
      .skip(skip) // Saltar registros
      .limit(Number(limit)); // Limitar el número de registros

    const total = await Reserva.countDocuments(filtro); // Total de reservas filtradas

    res.status(200).json({
      page: Number(page),
      limit: Number(limit),
      total,
      totalPages: Math.ceil(total / limit),
      reservas,
    });
  } catch (err) {
    next(err); // Pasar el error al middleware del errorHandler
  }
};

// 2. Crear reserva
const crearReserva = async (req, res, next) => {
  try {
    const { userId, laboratorioId, fechaInicio, fechaFin } = req.body;

    // Validar que todos los datos estén presentes
    if (!userId || !laboratorioId || !fechaInicio || !fechaFin) {
      const error = new Error("Todos los campos son obligatorios.");
      error.statusCode = 400; // Bad Request
      throw error;
    }

    // Verificar que el laboratorio esté habilitado
    const laboratorio = await Laboratorio.findById(laboratorioId);
    if (!laboratorio || laboratorio.estado !== "habilitado") {
      const error = new Error("El laboratorio no está disponible.");
      error.statusCode = 400;
      throw error;
    }

    // Verificar si hay conflictos de horario
    const conflictos = await Reserva.find({
      laboratorioId,
      estado: { $ne: "cancelada" }, // Ignorar reservas canceladas
      $or: [
        { fechaInicio: { $lt: fechaFin, $gte: fechaInicio } },
        { fechaFin: { $gt: fechaInicio, $lte: fechaFin } },
      ],
    });

    if (conflictos.length > 0) {
      const error = new Error("El laboratorio no está disponible en este horario.");
      error.statusCode = 400;
      throw error;
    }

    // Crear la reserva
    const nuevaReserva = new Reserva({ userId, laboratorioId, fechaInicio, fechaFin });
    await nuevaReserva.save();

    res.status(201).json({ message: "Reserva creada exitosamente.", reserva: nuevaReserva });
  } catch (err) {
    next(err);
  }
};

// 3. Editar reserva
const editarReserva = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { fechaInicio, fechaFin } = req.body;

    // Verificar y actualizar la reserva
    const reservaActualizada = await Reserva.findByIdAndUpdate(
      id,
      { fechaInicio, fechaFin },
      { new: true }
    );

    if (!reservaActualizada) {
      const error = new Error("Reserva no encontrada.");
      error.statusCode = 404; // Not Found
      throw error;
    }

    res.status(200).json({ message: "Reserva actualizada exitosamente.", reserva: reservaActualizada });
  } catch (err) {
    next(err);
  }
};

// 4. Cancelar reserva
const cancelarReserva = async (req, res, next) => {
  try {
    const { id } = req.params;

    const reservaCancelada = await Reserva.findByIdAndUpdate(
      id,
      { estado: "cancelada" },
      { new: true }
    );

    if (!reservaCancelada) {
      const error = new Error("Reserva no encontrada.");
      error.statusCode = 404; // Not Found
      throw error;
    }

    res.status(200).json({ message: "Reserva cancelada exitosamente.", reserva: reservaCancelada });
  } catch (err) {
    next(err);
  }
};

// 5. Marcar asistencia
const marcarAsistencia = async (req, res, next) => {
  try {
    const { id } = req.params;

    const reserva = await Reserva.findByIdAndUpdate(
      id,
      { asistencia: true },
      { new: true }
    );

    if (!reserva) {
      const error = new Error("Reserva no encontrada.");
      error.statusCode = 404; // Not Found
      throw error;
    }

    res.status(200).json({ message: "Asistencia marcada exitosamente.", reserva });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  listarReservas,
  crearReserva,
  editarReserva,
  cancelarReserva,
  marcarAsistencia,
};
