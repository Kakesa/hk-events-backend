const paymentService = require('./payment.service');

const initiatePayment = async (req, res, next) => {
  try {
    const { amount, plan, currency } = req.body;
    const result = await paymentService.initiatePayment(req.user.id, {
      amount,
      plan,
      currency,
    });

    res.json({
      success: true,
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

const verifyPayment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const payment = await paymentService.verifyPayment(id);

    res.json({
      success: true,
      data: payment,
    });
  } catch (err) {
    next(err);
  }
};

const handleWebhook = async (req, res, next) => {
  try {
    const webhookSecret = process.env.PAYMENT_WEBHOOK_SECRET;
    const providedSecret =
      req.headers['x-webhook-secret'] ||
      req.headers['x-payment-secret'] ||
      req.body?.secret;

    if (!webhookSecret) {
      if (process.env.NODE_ENV === 'production') {
        return res.status(503).json({
          success: false,
          message: 'Webhook paiement non configuré',
        });
      }
    } else if (providedSecret !== webhookSecret) {
      return res.status(401).json({
        success: false,
        message: 'Signature webhook invalide',
      });
    }

    const { transaction_id, status } = req.body;

    if (!transaction_id) {
      return res.status(400).json({
        success: false,
        message: 'transaction_id requis',
      });
    }

    const normalizedStatus = status === 'approved' || status === 'successful'
      ? 'successful'
      : 'failed';

    await paymentService.processWebhook(transaction_id, normalizedStatus);

    res.status(200).send('Webhook received');
  } catch (err) {
    next(err);
  }
};

const getAllPayments = async (req, res, next) => {
  try {
    const payments = await paymentService.getAllPayments();
    res.json({
      success: true,
      data: payments,
    });
  } catch (err) {
    next(err);
  }
};

const simulateSuccess = async (req, res, next) => {
  try {
    if (
      process.env.NODE_ENV === 'production' &&
      process.env.ALLOW_PAYMENT_SIMULATION !== 'true'
    ) {
      return res.status(403).json({
        success: false,
        message: 'Simulation de paiement désactivée en production',
      });
    }

    const { id } = req.params;
    const payment = await paymentService.simulateSuccess(id);

    res.json({
      success: true,
      data: payment,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  initiatePayment,
  verifyPayment,
  handleWebhook,
  getAllPayments,
  simulateSuccess,
};
