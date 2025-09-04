const mongoose = require("mongoose");

const ReservaSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  laboratorioId: { type: mongoose.Schema.Types.ObjectId, ref: "Laboratorio", required: true },
  fechaInicio: { type: Date, required: true },
  fechaFin: { type: Date, required: true },
  periodicidad: { type: String, enum: ["ninguna", "semanal", "mensual"], default: "ninguna" },
  estado: { type: String, enum: ["pendiente", "aprobada", "cancelada"], default: "pendiente" },
  asistencia: { type: Boolean, default: false }, // Indica si el usuario asistió
});

module.exports = mongoose.model("Reserva", ReservaSchema);
