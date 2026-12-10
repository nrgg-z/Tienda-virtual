// verificarAdmin.js — Middleware que se encadena DESPUÉS de verificarToken.
// verificarToken pone req.usuario en la request; este middleware revisa el rol.
// Analogía: verificarToken es el guardia de seguridad en la puerta,
//           verificarAdmin es el lector de credenciales dentro.

const verificarAdmin = (req, res, next) => {
  if (!req.usuario || req.usuario.rol !== 'admin') {
    return res.status(403).json({
      mensaje: 'Acceso denegado: se requiere rol de administrador',
    });
  }
  next();
};

module.exports = verificarAdmin;
