const express = require('express');
const tripController = require('../controllers/Trips');
const authController = require('../controllers/authentication');

const router = express.Router();

router.get('/', tripController.getAllTrips);
router.get('/:id', tripController.getTrip);

router.use(
  authController.protect,
  authController.restrictTo('admin')
);

router.post('/', tripController.createTrip);
router.patch('/:id', tripController.updateTrip);
router.delete('/:id', tripController.deleteTrip);

module.exports = router;