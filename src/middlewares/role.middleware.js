const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        message: 'Non authentifié',
      });
    }

    // Superadmin uniquement : accès total
    if (req.user.role === 'superadmin') {
      return next();
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: 'Accès refusé (droits insuffisants)',
      });
    }

    next();
  };
};

module.exports = { restrictTo };
