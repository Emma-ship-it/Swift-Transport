const Trip = require('../models/tripModel');
const Booking = require('../models/bookingModel');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/appError');

exports.getAllTrips = catchAsync(async (req, res, next) => {
  const trips = await Trip.find().sort({ startDate: 1 });

  res.status(200).json({
    status: 'success',
    results: trips.length,
    data: {
      trips
    }
  });
});

exports.getTrip = catchAsync(async (req, res, next) => {
  const trip = await Trip.findById(req.params.id);

  if (!trip) {
    return next(new AppError('Trip not found', 404));
  }

  res.status(200).json({
    status: 'success',
    data: {
      trip
    }
  });
});

// CREATE TRIP
exports.createTrip = catchAsync(async (req, res, next) => {
  const allowedFields = [
    'name',
    'description',
    'destination',
    'price',
    'duration',
    'startDate',
    'maxGroupSize',
    'image'
  ];

  const tripData = {};

  allowedFields.forEach(field => {
    if (req.body[field] !== undefined) {
      tripData[field] = req.body[field];
    }
  });

  const trip = await Trip.create(tripData);

  res.status(201).json({
    status: 'success',
    data: {
      trip
    }
  });
});

// UPDATE TRIP
exports.updateTrip = catchAsync(async (req, res, next) => {
  const allowedFields = [
    'name',
    'description',
    'destination',
    'price',
    'duration',
    'startDate',
    'maxGroupSize',
    'image'
  ];

  const updates = {};

  allowedFields.forEach(field => {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  });

  const trip = await Trip.findByIdAndUpdate(
    req.params.id,
    updates,
    {
      new: true,
      runValidators: true
    }
  );

  if (!trip) {
    return next(new AppError('Trip not found', 404));
  }

  res.status(200).json({
    status: 'success',
    data: {
      trip
    }
  });
});

exports.deleteTrip = catchAsync(async (req, res, next) => {
  const existingBooking = await Booking.exists({
    trip: req.params.id,
    status: { $ne: 'cancelled' }
  });

  if (existingBooking) {
    return next(
      new AppError(
        'Cannot delete a trip with active bookings',
        409
      )
    );
  }

  const trip = await Trip.findByIdAndDelete(req.params.id);

  if (!trip) {
    return next(new AppError('Trip not found', 404));
  }

  res.status(204).send();
});