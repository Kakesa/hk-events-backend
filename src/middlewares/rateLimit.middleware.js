const rateLimit = require('express-rate-limit');

const createLimiter = ({ windowMs, max, message }) =>
  rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message,
    },
  });

/** Limite globale API */
const globalLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: 400,
  message: 'Trop de requêtes. Réessayez plus tard.',
});

/** Auth (login / register / forgot) */
const authLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: 'Trop de tentatives d’authentification. Réessayez dans 15 minutes.',
});

/** Contact / démo */
const contactLimiter = createLimiter({
  windowMs: 60 * 60 * 1000,
  max: 10,
  message: 'Trop de messages envoyés. Réessayez dans une heure.',
});

/** Routes publiques RSVP / guestbook */
const publicWriteLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: 60,
  message: 'Trop de soumissions. Réessayez plus tard.',
});

module.exports = {
  globalLimiter,
  authLimiter,
  contactLimiter,
  publicWriteLimiter,
};
