const Laboratorio = require("../models/Laboratorio");

// 1. Listar laboratorios
const listarLaboratorios = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, estado, tipo } = req.query; // Paginación y filtros opcionales
    const filtro = {};

    if (estado) filtro.estado = estado; // Filtro por estado
    if (tipo) filtro.tipo = tipo; // Filtro por tipo

    const skip = (page - 1) * limit;

    const laboratorios = await Laboratorio.find(filtro)
      .skip(skip) // Saltar registros
      .limit(Number(limit)); // Limitar el número de registros

    const total = await Laboratorio.countDocuments(filtro); // Total de laboratorios filtrados

    res.status(200).json({
      page: Number(page),
      limit: Number(limit),
      total,
      totalPages: Math.ceil(total / limit),
      laboratorios,
    });
  } catch (err) {
    next(err);
  }
};


// 2. Crear laboratorio
const crearLaboratorio = async (req, res) => {
  try {
    const { nombre, tipo, capacidad } = req.body;

    // Validar datos requeridos
    if (!nombre || !tipo || !capacidad) {
      return res.status(400).json({ message: "Todos los campos son obligatorios." });
    }

    const nuevoLaboratorio = new Laboratorio({ nombre, tipo, capacidad });
    await nuevoLaboratorio.save();
    res.status(201).json({ message: "Laboratorio creado exitosamente.", laboratorio: nuevoLaboratorio });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error al crear laboratorio." });
  }
};

// 3. Editar laboratorio
const editarLaboratorio = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, tipo, capacidad } = req.body;

    const laboratorioActualizado = await Laboratorio.findByIdAndUpdate(
      id,
      { nombre, tipo, capacidad },
      { new: true } // Devuelve el laboratorio actualizado
    );

    if (!laboratorioActualizado) {
      return res.status(404).json({ message: "Laboratorio no encontrado." });
    }

    res.status(200).json({ message: "Laboratorio actualizado exitosamente.", laboratorio: laboratorioActualizado });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error al actualizar laboratorio." });
  }
};

// 4. Habilitar/deshabilitar laboratorio
const cambiarEstadoLaboratorio = async (req, res) => {
  try {
    const { id } = req.params;
    const { estado } = req.body;

    if (!["habilitado", "deshabilitado"].includes(estado)) {
      return res.status(400).json({ message: "Estado inválido. Use 'habilitado' o 'deshabilitado'." });
    }

    const laboratorio = await Laboratorio.findByIdAndUpdate(id, { estado }, { new: true });

    if (!laboratorio) {
      return res.status(404).json({ message: "Laboratorio no encontrado." });
    }

    res.status(200).json({ message: `Laboratorio ${estado} exitosamente.`, laboratorio });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error al cambiar el estado del laboratorio." });
  }
};

// 5. Eliminar laboratorio
const eliminarLaboratorio = async (req, res) => {
  try {
    const { id } = req.params;

    const laboratorioEliminado = await Laboratorio.findByIdAndDelete(id);

    if (!laboratorioEliminado) {
      return res.status(404).json({ message: "Laboratorio no encontrado." });
    }

    res.status(200).json({ message: "Laboratorio eliminado exitosamente." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error al eliminar laboratorio." });
  }
};

module.exports = {
  listarLaboratorios,
  crearLaboratorio,
  editarLaboratorio,
  cambiarEstadoLaboratorio,
  eliminarLaboratorio,
};
