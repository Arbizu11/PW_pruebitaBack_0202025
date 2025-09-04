// Lista de roles permitidos en la aplicación
const ROLES = {
    USUARIO: "usuario",
    OPERADOR: "operador",
    ADMINISTRADOR: "admin",
  };
  
  // Función para verificar si un rol es válido
  const esRolValido = (rol) => {
    return Object.values(ROLES).includes(rol);
  };
  
  // Función para verificar permisos
  const tienePermiso = (rolUsuario, rolesPermitidos = []) => {
    // Si la lista de roles permitidos está vacía, todos tienen acceso
    if (rolesPermitidos.length === 0) return true;
  
    // Verifica si el rol del usuario está en los roles permitidos
    return rolesPermitidos.includes(rolUsuario);
  };
  
  module.exports = { ROLES, esRolValido, tienePermiso };
  