const express = require('express');
const router = express.Router();
const { sendContactMessage } = require('./contact.controller');
const { contactValidation } = require('./contact.validation');
const { validate } = require('../../middlewares/validate.middleware');
const { contactLimiter } = require('../../middlewares/rateLimit.middleware');

router.post('/', contactLimiter, contactValidation, validate, sendContactMessage);

module.exports = router;
