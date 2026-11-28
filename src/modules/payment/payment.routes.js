const express = require('express');
const router = express.Router();
const paymentController = require('./payment.controller');
const { initiatePaymentValidation } = require('./payment.validation');
const { validate } = require('../../middlewares/validate.middleware');
const { protect } = require('../../middlewares/auth.middleware');
const { restrictTo } = require('../../middlewares/role.middleware');

// Routes protégées (Organisateurs)
router.post('/initiate', protect, initiatePaymentValidation, validate, paymentController.initiatePayment);
router.get('/verify/:id', protect, paymentController.verifyPayment);

// ✨ SUPERADMIN ONLY
router.get('/all', protect, restrictTo('superadmin'), paymentController.getAllPayments);
router.post(
  '/simulate-success/:id',
  protect,
  restrictTo('superadmin'),
  paymentController.simulateSuccess
);

// Route publique (Webhook) — signature obligatoire si PAYMENT_WEBHOOK_SECRET est défini
router.post('/webhook', paymentController.handleWebhook);

module.exports = router;
