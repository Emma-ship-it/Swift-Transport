const express = require('express');
const bookingController = require('../controllers/bookings');
const authController = require('../controllers/authentication');

const router = express.Router();

// ALL BOOKING ROUTES REQUIRE LOGIN
router.use(authController.protect);

router.post('/', bookingController.createBooking);

router.get(
  '/my-bookings',
  bookingController.getMyBookings
);

router.get(
  '/',
  authController.restrictTo('admin'),
  bookingController.getAllBookings
);

router.get('/:id', bookingController.getBooking);

router.patch(
  '/:id/cancel',
  bookingController.cancelBooking
);

router.patch(
  '/:id/confirm',
  authController.restrictTo('admin'),
  bookingController.confirmBooking
);

module.exports = router;