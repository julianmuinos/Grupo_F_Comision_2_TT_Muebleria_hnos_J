/**
 * Middleware de autorización por rol (RBAC).
 * Debe ejecutarse después de `authMiddleware`.
 * Verifica que el usuario autenticado tenga rol 'admin'.
 */
const requireAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      status: 401,
      message: 'Acceso no autorizado. Iniciá sesión para continuar.',
    });
  }

  if (req.user.rol !== 'admin') {
    return res.status(403).json({
      success: false,
      status: 403,
      message: 'Acceso denegado. Se requieren permisos de administrador.',
    });
  }

  return next();
};

module.exports = requireAdmin;
