const mongoose = require("mongoose");

const LaboratorioSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  tipo: { type: String, required: true },
  capacidad: { type: Number, required: true },
  estado: { type: String, enum: ["habilitado", "deshabilitado"], default: "habilitado" }
});

module.exports = mongoose.model("Laboratorio", LaboratorioSchema);
