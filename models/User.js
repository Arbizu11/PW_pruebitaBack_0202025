const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    validate: {
      validator: function (v) {
        // Expresión regular para validar correos
        return /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/.test(v);
      },
      message: (props) => `${props.value} no es un correo válido.`,
    },
  },
  password: { type: String, required: true }, // Campo para almacenar contraseñas
  role: { type: String, enum: ["admin", "operador", "usuario"], required: true }
});

module.exports = mongoose.model("User", UserSchema);
