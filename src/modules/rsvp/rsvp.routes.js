const express = require('express');
const router = express.Router();
const rsvpController = require('./rsvp.controller');
const { publicWriteLimiter } = require('../../middlewares/rateLimit.middleware');


// Public RSVP routes (NO AUTH)
router.get('/events/:id', rsvpController.getPublicEvent);
router.get('/rsvp/:eventId/:guestId', rsvpController.getPublicRSVP);
router.post('/rsvp/:guestId', publicWriteLimiter, rsvpController.submitRSVP);
router.post('/rsvp/:guestId/generate-qr', publicWriteLimiter, rsvpController.generateGuestQr);
router.get("/checkin/:qrCode", publicWriteLimiter, rsvpController.checkInByQR);
router.get("/stats/:eventId", rsvpController.getLiveStats);
router.post('/register/:eventId', publicWriteLimiter, rsvpController.registerPublicGuest);

module.exports = router;
