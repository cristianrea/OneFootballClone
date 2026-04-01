const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token;

  // 1. Obtener el token del encabezado Authorization: Bearer
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  // Verificar si no hay token
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'No autorizado para acceder a esta ruta: No hay token',
    });
  }

  try {
    // 2. Verificar el token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secreto');

    // 3. Buscar al usuario en la DB
    const currentUser = await User.findById(decoded.id || decoded.userId);

    // 4. Verificar si el usuario aún existe
    if (!currentUser) {
      return res.status(401).json({
        success: false,
        message: 'El usuario que pertenece a este token ya no existe',
      });
    }

    // Guardar el usuario en el objeto request para uso posterior
    req.user = currentUser;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Token no válido o expirado',
      error: error.message,
    });
  }
};

module.exports = { protect };
