const fs = require("fs").promises; // Módulo para manejar archivos
const path = require("path"); // Para manejar rutas
const Reserva = require("../models/Reserva");
const Laboratorio = require("../models/Laboratorio");

const generarInformeReservas = async (req, res, next) => {
  try {
    const { fechaInicio, fechaFin } = req.query;
    const match = {};

    // Validar las fechas si están presentes
    if (fechaInicio && fechaFin) {
      const startDate = new Date(fechaInicio);
      const endDate = new Date(fechaFin);

      if (isNaN(startDate) || isNaN(endDate)) {
        const error = new Error("Las fechas proporcionadas no tienen un formato válido.");
        error.statusCode = 400; // Bad Request
        throw error;
      }

      if (startDate > endDate) {
        const error = new Error("La fecha de inicio no puede ser posterior a la fecha de fin.");
        error.statusCode = 400; // Bad Request
        throw error;
      }

      match.fechaInicio = { $gte: startDate, $lte: endDate };
    }

    // Consultar datos agregados
    const reservas = await Reserva.aggregate([
      { $match: match }, // Filtrar por rango de fechas
      {
        $group: {
          _id: "$laboratorioId",
          totalReservas: { $sum: 1 },
          totalAsistencias: { $sum: { $cond: ["$asistencia", 1, 0] } },
        },
      },
      {
        $lookup: {
          from: "laboratorios",
          localField: "_id",
          foreignField: "_id",
          as: "laboratorio",
        },
      },
      { $unwind: "$laboratorio" },
      {
        $project: {
          laboratorio: "$laboratorio.nombre",
          totalReservas: 1,
          totalAsistencias: 1,
        },
      },
    ]);

    if (reservas.length === 0) {
      const error = new Error("No se encontraron reservas en el rango de fechas proporcionado.");
      error.statusCode = 404; // Not Found
      throw error;
    }

    // Generar contenido del informe
    let contenidoTXT = "Informe de Reservas\n\n";
    contenidoTXT += `Rango de Fechas: ${fechaInicio || "Sin especificar"} a ${fechaFin || "Sin especificar"}\n\n`;

    reservas.forEach((reserva) => {
      contenidoTXT += `Laboratorio: ${reserva.laboratorio}\n`;
      contenidoTXT += `Total Reservas: ${reserva.totalReservas}\n`;
      contenidoTXT += `Total Asistencias: ${reserva.totalAsistencias}\n\n`;
    });

    // Crear la carpeta si no existe
    const directorio = path.join(__dirname, "../informes");
    await fs.mkdir(directorio, { recursive: true });

    // Guardar el informe como un archivo TXT
    const fileName = `informe_reservas_${Date.now()}.txt`;
    const filePath = path.join(directorio, fileName);
    await fs.writeFile(filePath, contenidoTXT);

    res.status(201).json({ message: "Informe generado exitosamente.", filePath });
  } catch (err) {
    next(err); // Pasar el error al middleware del errorHandler
  }
};

const consultarDisponibilidadLaboratorios = async (req, res, next) => {
  try {
    // Obtener todos los laboratorios
    const laboratorios = await Laboratorio.find({ estado: "habilitado" });

    // Verificar la disponibilidad de los laboratorios
    const disponibilidad = await Promise.all(
      laboratorios.map(async (laboratorio) => {
        // Buscar reservas del laboratorio y verificar si hay alguna en el futuro
        const reservasFuturas = await Reserva.find({
          laboratorioId: laboratorio._id,
          estado: "aprobada", // Solo consideramos las reservas aprobadas
          fechaFin: { $gte: new Date() }, // Solo las reservas que no han terminado
        });

        return {
          laboratorio,
          disponible: reservasFuturas.length === 0, // Si no hay reservas futuras, está disponible
        };
      })
    );

    res.status(200).json({
      success: true,
      data: disponibilidad,
    });
  } catch (err) {
    next(err); // Pasar el error al `errorHandler`
  }
};

module.exports = { generarInformeReservas, consultarDisponibilidadLaboratorios };
