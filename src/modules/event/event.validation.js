const { body } = require('express-validator');
const { isRichTextEmpty } = require('../../utils/sanitizeHtml');

exports.createEventValidation = [
  body('title').notEmpty().withMessage('Titre requis'),
  body('type').notEmpty().withMessage('Type requis'),
  body('date').notEmpty().withMessage('Date requise').isISO8601().toDate(),
  body('location')
    .custom((value) => !isRichTextEmpty(value))
    .withMessage('Lieu requis'),
];
